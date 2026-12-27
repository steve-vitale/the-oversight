// vnobs.js <root> <policy> <seed> <days> <outdir>: read-only observer for the
// vile-need panel (w10 2026-12-27). Arms differ only by VILENEED in the env.
// Per run: roster at each day's end (resident-days, shared window), the end,
// deaths, the days the bearer held thief / grave_robber / scarecrow, every
// press of their actions (useAbility, ok or refused), the pantry food a lift
// took, and the village's mean trust at the end. Wraps only; draws nothing.
'use strict';
const path = require('path'), fs = require('fs');
const [ROOT, POL, SEED, DAYS, OUT] = process.argv.slice(2);
const { loadGame, setupGame, quietLog, runDays } = require(path.join(ROOT, 'scripts/sim-harness.js'));
const KEYS = { thief: 'steal_pantry', grave_robber: 'rob_grave', scarecrow: 'stage_injury' };
(async () => {
  const pmod = require(path.join(ROOT, 'scripts/policies/' + POL + '.js'));
  const policy = pmod[POL] || pmod;
  const { Game: G } = await loadGame({ seed: Number(SEED), landing: 'varied' });
  await quietLog(() => setupGame(G, 'Columbus, Ohio'));
  const ctx = {}; const w = Object.assign({}, policy); if (policy.setup) { w.setup = policy.setup.bind(policy); w.setup(G, ctx); }
  const day = () => G.state.scholar.day;
  const pantry = () => ((G.state.village || {}).pantry || []).reduce((t, it) => t + (it.kcalEach || 0) * (it.units || 0), 0);
  const out = { seed: +SEED, policy: POL, arm: process.env.VILENEED === '1' ? 'on' : 'off', roster: [], deaths: 0, heldDays: {}, presses: {}, liftedKcal: 0 };
  { const o = G.useAbility; G.useAbility = function (aid, act) {
    const watch = KEYS[aid] === act; const p0 = watch && aid === 'thief' ? pantry() : 0;
    const r = o.apply(this, arguments);
    try { if (watch) { const ok = r === true || (r && r.ok === true); const k = aid + (ok ? '' : ':refused'); out.presses[k] = (out.presses[k] || 0) + 1; if (ok && aid === 'thief') out.liftedKcal += Math.max(0, Math.round(p0 - pantry())); } } catch (e) { console.warn('[vnobs] press', e.message); }
    return r; }; }
  { const o = G.endDay; G.endDay = function () { try { out.roster.push([day(), ((G.state.village || {}).roster || []).length]); for (const id of Object.keys(KEYS)) if (G.hasAbility(id)) out.heldDays[id] = (out.heldDays[id] || 0) + 1; } catch (e) { console.warn('[vnobs] day', e.message); } return o.apply(this, arguments); }; }
  { const o = G.winPlanOnVillagerDeath; if (typeof o === 'function') G.winPlanOnVillagerDeath = function () { out.deaths++; return o.apply(this, arguments); }; }
  const D = Number(DAYS); let last = -1, stalls = 0;
  while (day() < D && !G.over) {
    await quietLog(async () => { await runDays(G, w, { days: Math.min(10, D - day()), ctx }); });
    if (day() === last) { if (++stalls > 8) break; } else { stalls = 0; last = day(); }
  }
  try { const v = G.state.village || {}, t = v.trust || {}, ids = (v.roster || []).filter(id => id !== G.villagerId); out.trustMean = ids.length ? Math.round(ids.reduce((a, id) => a + (t[id] || 0), 0) / ids.length * 10) / 10 : null; } catch (e) { console.warn('[vnobs] trust', e.message); }
  out.botCounts = {}; for (const k of Object.keys(ctx)) if (/^plSkill_(thief|grave_robber|scarecrow)/.test(k)) out.botCounts[k] = ctx[k];
  if (ctx.vileNeed) out.botCounts.vileNeed = ctx.vileNeed;
  out.end = { day: day(), over: !!G.over, won: !!G.won, lost: !!G.villageLost, roster: ((G.state.village || {}).roster || []).length, reason: (G.state.runEnd || {}).reason || null };
  fs.mkdirSync(OUT, { recursive: true });
  fs.writeFileSync(path.join(OUT, POL + '-' + SEED + '.json'), JSON.stringify(out));
  console.log(POL, SEED, out.arm, JSON.stringify(out.end), JSON.stringify(out.presses), JSON.stringify(out.heldDays));
})().catch(e => { console.error(e.stack || e); process.exit(1); });
