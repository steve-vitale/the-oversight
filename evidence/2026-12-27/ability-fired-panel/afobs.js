// afobs.js <root> <policy> <seed> <days> <outdir>: read-only observer for the
// ability-fired panel (w10 2026-12-27). Per run: resident-days by day (for
// the shared window), the end (won, lost Haven, day), every legacy press
// (calls, the food it moved, and its return), and every ability a villager
// learned by watching (npcLearnAbility with a 'witnessed:' source), legacy
// ones apart. Wraps only; draws nothing; writes one JSON per run to <outdir>.
'use strict';
const path = require('path'), fs = require('fs');
const [ROOT, POL, SEED, DAYS, OUT] = process.argv.slice(2);
const { loadGame, setupGame, quietLog, runDays } = require(path.join(ROOT, 'scripts/sim-harness.js'));
const LEGACY = ['blood_magic', 'cannibal_frenzy', 'compost_king', 'dowsing', 'echo_location', 'field_medicine', 'herbal_remedy', 'purify', 'time_skip'];
(async () => {
  const pmod = require(path.join(ROOT, 'scripts/policies/' + POL + '.js'));
  const policy = pmod[POL] || pmod;
  const { Game: G } = await loadGame({ seed: Number(SEED), landing: 'varied' });
  await quietLog(() => setupGame(G, 'Columbus, Ohio'));
  const ctx = {}; const w = Object.assign({}, policy); if (policy.setup) { w.setup = policy.setup.bind(policy); w.setup(G, ctx); }
  const day = () => G.state.scholar.day;
  const out = { seed: +SEED, policy: POL, roster: [], presses: {}, witnessed: { legacy: {}, other: 0 }, deaths: 0 };
  // Installed after setup: the witness wrap and foodPower's wrap are already on.
  { const o = G.activateAbility; G.activateAbility = function (id) {
    const legacy = LEGACY.includes(String(id)); const k0 = legacy ? (G.state.scholar || {}).kcal : 0;
    const r = o.apply(this, arguments);
    try { if (legacy) { const p = out.presses[id] = out.presses[id] || { calls: 0, retTrue: 0, retFalse: 0, retNull: 0, kcalNet: 0, kcalDown: 0 }; p.calls++; if (r === true) p.retTrue++; else if (r === false) p.retFalse++; else p.retNull++; const d = ((G.state.scholar || {}).kcal || 0) - (k0 || 0); p.kcalNet += Math.round(d); if (d < 0) p.kcalDown++; } } catch (e) { console.warn('[afobs] press', e.message); }
    return r; }; }
  { const o = G.npcLearnAbility; if (typeof o === 'function') G.npcLearnAbility = function (vid, id, level, source) {
    const r = o.apply(this, arguments);
    try { if (r && /^witnessed:/.test(String(source || ''))) { if (LEGACY.includes(String(id))) out.witnessed.legacy[id] = (out.witnessed.legacy[id] || 0) + 1; else out.witnessed.other++; } } catch (e) { console.warn('[afobs] learn', e.message); }
    return r; }; }
  { const o = G.endDay; G.endDay = function () { try { out.roster.push([day(), ((G.state.village || {}).roster || []).length]); } catch (e) { console.warn('[afobs] day', e.message); } return o.apply(this, arguments); }; }
  { const o = G.winPlanOnVillagerDeath; if (typeof o === 'function') G.winPlanOnVillagerDeath = function () { out.deaths++; return o.apply(this, arguments); }; }
  const D = Number(DAYS); let last = -1, stalls = 0;
  while (day() < D && !G.over) {
    await quietLog(async () => { await runDays(G, w, { days: Math.min(10, D - day()), ctx }); });
    if (day() === last) { if (++stalls > 8) break; } else { stalls = 0; last = day(); }
  }
  // What villagers know of the legacy abilities at the end (npcKnow >= 2).
  out.knowLegacy = {}; try { for (const k of Object.values((G.state.village || {}).npcKnow || {})) for (const id of LEGACY) if ((k[id] || 0) >= 2) out.knowLegacy[id] = (out.knowLegacy[id] || 0) + 1; } catch (e) { console.warn('[afobs] know', e.message); }
  out.end = { day: day(), over: !!G.over, won: !!G.won, lost: !!G.villageLost, roster: ((G.state.village || {}).roster || []).length, reason: (G.state.runEnd || {}).reason || null };
  fs.mkdirSync(OUT, { recursive: true });
  fs.writeFileSync(path.join(OUT, POL + '-' + SEED + '.json'), JSON.stringify(out));
  console.log(POL, SEED, JSON.stringify(out.end), JSON.stringify(out.witnessed));
})().catch(e => { console.error(e.stack || e); process.exit(1); });
