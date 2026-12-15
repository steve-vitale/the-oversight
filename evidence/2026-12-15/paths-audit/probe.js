// Audit (Steve 2026-12-15): are villagers living their own paths, cooperating
// by personality; are abilities gained and actually used; are gardens worth
// it. One seed, one policy, written once into this folder.
// Env: SEED, POLICY (capable | playloop), DAYS, OUT, STRIP (player | villagers |
// all = System abilities; skills = human skills, player and villagers;
// everything = both): removed at every part of the day, the ablation.
const path = require('path');
const fs = require('fs');
const R = path.join(__dirname, '..', '..', '..', 'scripts');
const { loadGame, setupGame, quietLog, runDays } = require(path.join(R, 'sim-harness.js'));

(async () => {
  const seed = Number(process.env.SEED || 7), days = Number(process.env.DAYS || 60), pol = process.env.POLICY || 'capable';
  const policy = pol === 'playloop' ? require(path.join(R, 'policies', 'playloop.js')).playloop : require(path.join(R, 'policies', pol + '.js'))[pol] || require(path.join(R, 'policies', pol + '.js'));
  const { Game: G } = await loadGame({ seed, fullTelemetry: true });
  await quietLog(() => setupGame(G, 'Columbus, Ohio'));
  const A = { playerUse: {}, playerUseFail: {}, work: {}, gardenHarvestKcal: 0, gardenHarvests: 0, gardenSown: 0, gardenTends: 0, villagerGardenKcal: 0, heldDays: {}, npcHeldDays: {} };
  const use = G.useAbility;
  G.useAbility = function (id, act) { const r = use.apply(this, arguments); const k = id + '.' + act; (r ? A.playerUse : A.playerUseFail)[k] = ((r ? A.playerUse : A.playerUseFail)[k] || 0) + 1; return r; };
  const rec = G.recordWorkHist;
  G.recordWorkHist = function (vid, kcal) { A.work[vid] = (A.work[vid] || 0) + (Math.round(kcal) || 0); return rec.apply(this, arguments); };
  const hg = G.harvestGarden;
  if (hg) G.harvestGarden = function () { const before = (G.state.scholar.inventory || []).reduce((t, i) => t + (i.kcalEach || 0) * (i.units || 0), 0), p0 = G.pantryKcal ? G.pantryKcal() : 0; const r = hg.apply(this, arguments); const after = (G.state.scholar.inventory || []).reduce((t, i) => t + (i.kcalEach || 0) * (i.units || 0), 0), p1 = G.pantryKcal ? G.pantryKcal() : 0; const k = Math.max(0, after - before) + Math.max(0, p1 - p0); if (k > 0) { A.gardenHarvests++; A.gardenHarvestKcal += k; } return r; };
  const say = G.say;
  G.say = function (m) { const s = String(m || ''); const mm = /works the garden[^+]*\+(\d+) kcal/.exec(s); if (mm) A.villagerGardenKcal += +mm[1]; if (/^You sow /.test(s)) A.gardenSown++; return say.apply(this, arguments); };
  const STRIP = process.env.STRIP || '';
  const strip = (Gm) => {
    if (!STRIP) return;
    const abil = STRIP === 'player' || STRIP === 'all' || STRIP === 'everything', vab = STRIP === 'villagers' || STRIP === 'all' || STRIP === 'everything';
    const skills = STRIP === 'skills' || STRIP === 'everything';
    if (abil) Gm.state.scholar.abilities = [];
    if (vab) { const v = Gm.state.village || {}; for (const k of Object.keys(v.npcAbilities || {})) v.npcAbilities[k] = []; }
    if (skills) { Gm.state.scholar.backgroundAbilities = []; Gm.skillLaneEntries = () => []; const v = Gm.state.village || {}; for (const k of Object.keys(v.npcSkills || {})) v.npcSkills[k] = []; }
  };
  // held-days, sampled at each day's end
  const pdaily = policy.daily, pup = policy.upkeep;
  const wrapped = Object.assign({}, policy, {
    upkeep(Gm, ctx) { strip(Gm); const r = pup ? pup.call(policy, Gm, ctx) : undefined; strip(Gm); return r; },
    daily(Gm, ctx) {
      strip(Gm);
      const r = pdaily ? pdaily.call(policy, Gm, ctx) : undefined;
      strip(Gm);
      try {
        for (const a of (Gm.state.scholar.abilities || [])) { const id = a && (a.id || a); A.heldDays[id] = (A.heldDays[id] || 0) + 1; }
        const na = (Gm.state.village || {}).npcAbilities || {};
        for (const [vid, list] of Object.entries(na)) { const p = Gm.getPerson && Gm.getPerson(vid); if (!p || p.dead) continue; for (const a of (list || [])) { const id = a && (a.id || a); A.npcHeldDays[id] = (A.npcHeldDays[id] || 0) + 1; } }
      } catch (e) { console.warn('[audit] held', e.message); }
      return r;
    },
  });
  if (policy.setup) wrapped.setup = policy.setup.bind(policy);
  const ctx = {};
  try { if (wrapped.setup) wrapped.setup(G, ctx); } catch (e) { console.warn('[audit] setup', e.message); }
  await quietLog(() => runDays(G, wrapped, { days, ctx }));
  // ---- read the end state ----
  const v = G.state.village || {}, tel = G.state.telemetry || [];
  const count = (pred, key) => { const c = {}; for (const e of tel) if (pred(e)) { const k = key(e); c[k] = (c[k] || 0) + 1; } return c; };
  const dead = (G.state.village.roster || []).filter(id => { const p = G.getPerson && G.getPerson(id); return !p || p.dead; }).length;
  const out = { seed, policy: pol, strip: STRIP || null, days,
    outcome: { pantryEnd: Math.round(G.pantryKcal ? G.pantryKcal() : 0), alive: (G.state.village.roster || []).length - dead, health: Math.round(G.state.scholar.health || 0),
      deaths: tel.filter(e => e.type === 'death').length, combat: count(e => e.type === 'combat_end', e => String(e.result)), bearerChanges: tel.filter(e => e.type === 'mantle_become').length }, day: G.state.scholar.day, over: !!G.over, won: !!G.state.won,
    tele: count(() => true, e => e.type),
    playerGranted: tel.filter(e => e.type === 'ability_granted' && e.who === 'player').map(e => e.id),
    villagerGranted: count(e => e.type === 'villager_grant' || (e.type === 'ability_granted' && String(e.who || '').startsWith('villager:')), e => e.ability || e.id),
    villagerCombatCasts: count(e => e.type === 'combat_brain_cast', e => e.ability),
    villagerAbilityUses: tel.filter(e => e.type === 'villager_ability_use').length,
    godVerbs: count(e => e.type === 'godpath_verb' || e.type === 'god_verb', e => (e.who && e.who !== G.villagerId ? 'npc:' : 'you:') + (e.ability || e.verb || '?')),
    playerUse: A.playerUse, playerUseFail: A.playerUseFail, heldDays: A.heldDays, npcHeldDays: A.npcHeldDays,
    playerAbilities: (G.state.scholar.abilities || []).map(a => a && (a.id || a)),
    playerTracks: (() => { try { return G.playerTracks ? G.playerTracks() : null; } catch (e) { return null; } })(),
    garden: { harvests: A.gardenHarvests, harvestKcal: A.gardenHarvestKcal, sown: A.gardenSown, villagerKcal: A.villagerGardenKcal, plots: (() => { try { return G.gardenPlots().map(p => ({ pid: p.pid, planted: p.plantedDay, dead: !!p.dead, last: p.lastHarvest })); } catch (e) { return null; } })() },
    villagers: [],
  };
  for (const vid of Object.keys(Object.assign({}, v.npcXp || {}, A.work, v.npcAbilities || {}))) {
    if (vid === G.villagerId) continue;
    const p = G.getPerson ? G.getPerson(vid) : null;
    const pers = (p && p.personality) || {};
    const xp = (v.npcXp || {})[vid] || {};
    const lv = Object.assign({}, xp.granted || {}); const xpn = {}; for (const [k, t] of Object.entries(xp)) if (typeof t === 'number') xpn[k] = t;
    let goal = null; try { const st = G.vgoalState ? G.vgoalState(vid) : null; goal = st && (st.top || st.current || st.goal) || null; } catch (e) { goal = null; }
    out.villagers.push({ vid, alive: !!(p && !p.dead), sharing: pers.sharing || null, temper: pers.temperament || null, npcGoal: G.npcGoal ? G.npcGoal(vid) : null, goal,
      work: A.work[vid] || 0, levels: lv, xp: xpn, abilities: ((v.npcAbilities || {})[vid] || []).map(a => a && (a.id || a)),
      calling: (() => { try { const c = G.villagerCalling ? G.villagerCalling(vid) : null; return c && c.path; } catch (e) { return null; } })() });
  }
  fs.writeFileSync(process.env.OUT, JSON.stringify(out, null, 1));
  console.log('wrote', process.env.OUT);
})().catch(e => { console.error(e); process.exit(1); });
