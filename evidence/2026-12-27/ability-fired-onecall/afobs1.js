// afobs1.js <root> <policy> <seed> <days> <outdir>: the ability-fired panel's
// observer (afobs.js, evidence/2026-12-27/ability-fired-panel) run as one bot
// plays it (w10 2026-12-27). The only changes from afobs.js:
// - ONE runDays call of <days> loop-days, as sweep-compare and the balance
//   panel run a bot. afobs.js called runDays in 10-day chunks until game day
//   <days>; each call made a fresh ctx and ran the policy's setup again, so
//   bot memory kept in ctx reset every 10 days. Here the policy's setup runs
//   once, by the harness, on the one ctx it keeps all run.
// - A sample every 10 game days, taken from the policy's own daily hook
//   (the hook the harness already calls once a loop-day): game day, roster,
//   pantry kcal. The per-day roster (endDay) is read as before.
// - A loop-day is not a game day (a trial: 12 loop-days reached game day 17),
//   so runDays runs <days> loop-days and the run is read at game day <days>:
//   presses, learnings and deaths carry their game day, and `atD` is the
//   state at the first daily hook on or after game day <days> (or the end, if
//   the game ends first). The summary cuts everything at game day <days>.
// Wraps only; draws nothing; writes one JSON per run to <outdir>.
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
  const day = () => G.state.scholar.day;
  const out = { seed: +SEED, policy: POL, roster: [], every10: [], pressLog: [], learnLog: [], deathDays: [], atD: null };
  // The game's own wraps (witness, foodPower) are on from load; the policy's
  // setup runs inside runDays, after these.
  { const o = G.activateAbility; G.activateAbility = function (id) {
    const legacy = LEGACY.includes(String(id)); const k0 = legacy ? (G.state.scholar || {}).kcal : 0;
    const r = o.apply(this, arguments);
    try { if (legacy) out.pressLog.push([day(), String(id), r === true ? 'true' : r === false ? 'false' : 'null', Math.round(((G.state.scholar || {}).kcal || 0) - (k0 || 0))]); } catch (e) { console.warn('[afobs1] press', e.message); }
    return r; }; }
  { const o = G.npcLearnAbility; if (typeof o === 'function') G.npcLearnAbility = function (vid, id, level, source) {
    const r = o.apply(this, arguments);
    try { if (r && /^witnessed:/.test(String(source || ''))) out.learnLog.push([day(), LEGACY.includes(String(id)) ? String(id) : null]); } catch (e) { console.warn('[afobs1] learn', e.message); }
    return r; }; }
  { const o = G.endDay; G.endDay = function () { try { out.roster.push([day(), ((G.state.village || {}).roster || []).length]); } catch (e) { console.warn('[afobs1] day', e.message); } return o.apply(this, arguments); }; }
  { const o = G.winPlanOnVillagerDeath; if (typeof o === 'function') G.winPlanOnVillagerDeath = function () { try { out.deathDays.push(day()); } catch (e) { console.warn('[afobs1] death', e.message); } return o.apply(this, arguments); }; }
  // The state read at game day D (or at the end): what villagers know of the
  // legacy abilities (npcKnow >= 2), and the end flags.
  function snapshot() {
    const knowLegacy = {}; try { for (const k of Object.values((G.state.village || {}).npcKnow || {})) for (const id of LEGACY) if ((k[id] || 0) >= 2) knowLegacy[id] = (knowLegacy[id] || 0) + 1; } catch (e) { console.warn('[afobs1] know', e.message); }
    return { day: day(), over: !!G.over, won: !!G.won, lost: !!G.villageLost, roster: ((G.state.village || {}).roster || []).length, reason: (G.state.runEnd || {}).reason || null, knowLegacy };
  }
  // Every 10 game days, from the policy's daily hook (before the bot acts);
  // the same hook takes the day-D snapshot.
  const pantry = () => ((G.state.village || {}).pantry || []).reduce((t, it) => t + (it.kcalEach || 0) * (it.units || 0), 0);
  let nextSample = 10;
  const D = Number(DAYS);
  const w = Object.assign({}, policy);
  if (typeof policy.daily === 'function') w.daily = function (g, ctx) {
    try { if (!out.atD && day() >= D) out.atD = snapshot(); } catch (e) { console.warn('[afobs1] atD', e.message); }
    try { while (day() >= nextSample) { out.every10.push([day(), ((G.state.village || {}).roster || []).length, Math.round(pantry())]); nextSample += 10; } } catch (e) { console.warn('[afobs1] sample', e.message); }
    return policy.daily.apply(policy, arguments);
  };
  const res = await quietLog(() => runDays(G, w, { days: D }));
  out.loopDays = res && res.days; out.gameDays = res && res.gameDays;
  if (!out.atD) out.atD = snapshot();
  out.end = snapshot();
  fs.mkdirSync(OUT, { recursive: true });
  fs.writeFileSync(path.join(OUT, POL + '-' + SEED + '.json'), JSON.stringify(out));
  console.log(POL, SEED, JSON.stringify(out.atD), out.loopDays, out.gameDays);
})().catch(e => { console.error(e.stack || e); process.exit(1); });
