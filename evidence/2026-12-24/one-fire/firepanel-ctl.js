// firepanel.js <root> <seed> <policy> <days> -> one JSON line (@@...) on stdout.
// Same observer for both roots (one fire, w13 2026-12-24). Counts, at the
// village fire (pantryDraw cook:true): pieces eaten that needed cooking and
// carried raw-food disease (no rawKcal), the kcal of them, and how many of
// those draws still exposed the diner; meal sicknesses whose note is the
// needs-cooking risk; person deaths (registerDeath, people only) with
// causes; resident-days; whether the run won.
const path = require('path');
const root = process.argv[2], seed = +process.argv[3], pol = process.argv[4], days = +(process.argv[5] || 120);
const { loadGame, setupGame, runDays, quietLog } = require(path.join(root, 'scripts/sim-harness'));
const policy = require(path.join(root, 'scripts/policies', pol))[pol];
(async () => {
  const { Game } = await loadGame({ seed, mode: 'firepanel', landing: 'varied' });
  const c = { mcPieces: 0, mcKcal: 0, mcDraws: 0, mcExposed: 0, mcSick: 0, mealSick: 0, mcInPantryDays: 0, kcalGainIfCooked: 0 };
  const pdeaths = [];
  let residentDays = 0, res;
  await quietLog(async () => {
    await setupGame(Game);
    const oDraw = Game.pantryDraw;
    Game.pantryDraw = function (v, want, opts) {
      const ex = opts && opts.exposure; const raw0 = ex ? (ex.raw || []).length : 0;
      const d = oDraw.apply(this, arguments);
      try {
        if (opts && opts.cook && d && d.items) {
          let hit = false;
          for (const e of d.items) {
            const it = e.item || {};
            if (it.needsCooking && it.diseaseRisk && !it.rawKcal) { c.mcPieces += e.units; c.mcKcal += e.units * (e.effectiveKcal || 0); hit = true; }
            // what your own fire's cooking math would add (read only; not applied)
            if (it.needsCooking && !it.rawKcal && Game.cookTransform) {
              const t = Game.cookTransform(it, { knows: true, outcome: { key: 'perfect', mult: 1.0 } });
              if (t && Number.isFinite(t.kcalEach)) c.kcalGainIfCooked += e.units * (t.kcalEach - (e.effectiveKcal || 0));
            }
          }
          if (hit) { c.mcDraws++; if (ex && (ex.raw || []).slice(raw0).some(r => /needed cooking/.test(r.note || ''))) c.mcExposed++; }
        }
      } catch (e) { console.error('[firepanel] draw', e.message); }
      return d;
    };
    const oFP = Game.villagerFoodPoisoning;
    Game.villagerFoodPoisoning = function (v, vid, exposure) {
      const before = v && v.sick && v.sick[vid] ? v.sick[vid].name : null;
      const r = oFP.apply(this, arguments);
      try {
        const s = v && v.sick && v.sick[vid];
        if (r && s && s.name !== before) { c.mealSick++; if (/needed cooking/.test(s.name)) c.mcSick++; }
      } catch (e) { console.error('[firepanel] sick', e.message); }
      return r;
    };
    const oRD = Game.registerDeath;
    Game.registerDeath = function (o) {
      try {
        if (o && (o.kind === 'person' || o.kind === 'villager') && o.villagerId && o.villagerId !== 'player')
          pdeaths.push([Game.state.scholar.day | 0, String(o.cause || ''), String(o.killer || '')]);
      } catch (e) { console.error('[firepanel] death', e.message); }
      return oRD.apply(this, arguments);
    };
    const pol2 = Object.assign({}, policy, {
      daily(G, ctx) {
        try {
          residentDays += ((G.state.village || {}).roster || []).length;
          if (!c._ctl && G.state.village && G.state.village.pantry) { c._ctl = 1;
            G.depositPantryPieces(G.state.village, { name: 'Control tuber', plantId: 'ctl', kcalEach: 200, units: 6, spoilDay: 9999, unit: 'root', safe: false, kg: 0.2,
              foodKind: 'plant', foodState: 'raw', needsCooking: true, diseaseRisk: { p: 0.25, dmg: 8, note: 'raw (it needed cooking)' } }, 500);
            const V = G.state.village, keep = V.pantry; V.pantry = keep.filter(i => i.plantId === 'ctl'); V.pantry.forEach(i => keep.splice(keep.indexOf(i), 1));
            const ex = { raw: [], unsafe: [], poison: [], monster: [] };
            G.pantryDraw(V, 400, { cook: true, exposure: ex });
            process.stderr.write('CTLEX ' + JSON.stringify(ex.raw) + '\n');
            V.pantry = keep.concat(V.pantry); }
          if (((G.state.village || {}).pantry || []).some(i => i.needsCooking && i.diseaseRisk && !i.rawKcal)) c.mcInPantryDays++;
        } catch (e) { console.error('[firepanel] day', e.message); }
        return policy.daily ? policy.daily.apply(policy, arguments) : undefined;
      } });
    res = await runDays(Game, pol2, { days });
  });
  const sickDeaths = pdeaths.filter(d => /sick|poison|fever|disease|food/i.test(d[1])).length;
  console.log('@@' + JSON.stringify({ seed, pol, root: path.basename(root), ...c, residentDays, personDeaths: pdeaths.length, sickDeaths,
    deathCauses: pdeaths.reduce((m, d) => { m[d[1]] = (m[d[1]] || 0) + 1; return m; }, {}),
    won: Game.won ? 1 : 0, gameDays: Game.state.scholar.day | 0, endReason: res.endReason }));
})().catch(e => { console.error(e.stack); process.exit(1); });
