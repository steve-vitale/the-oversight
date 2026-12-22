#!/usr/bin/env node
// Haven's fire probe (w11 agent/w11-fire): wood asks and wood presses a day,
// the hearth's cold days and their causes, famine and loss. Read-only on the
// tree it loads. Env: ROOT, SEED, POLICY, DAYS, OUT.
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = process.env.ROOT;
const { loadGame, setupGame, quietLog, runDays } = require(path.join(ROOT, 'scripts/sim-harness.js'));
const SEED = Number(process.env.SEED), DAYS = Number(process.env.DAYS || 90), POLICY = process.env.POLICY || 'capable';
(async () => {
  const pmod = require(path.join(ROOT, 'scripts/policies', POLICY + '.js'));
  const policy = pmod[POLICY] || pmod;
  const { Game: G } = await loadGame({ seed: SEED });
  await quietLog(() => setupGame(G, 'Columbus, Ohio'));
  const V = () => G.state.village || {};
  const day = () => (G.state.scholar || {}).day || 0;
  const R = { seed: SEED, policy: POLICY, days: 0, asks: 0, askRefused: 0, presses: {}, coldDays: 0, causes: {}, coldNightsOld: 0, cookBlocked: 0, racksCold: 0, bearerColdNights: 0, workerDays: 0, woodWorkerDays: 0, cut: 0, burned: 0, errors: [], trace: [] };
  const err = (w, e) => { if (R.errors.length < 20) R.errors.push(w + ': ' + (e && e.message || e)); };
  const at = G.assignTask;
  G.assignTask = function (vid, task) { const r = at.apply(this, arguments); if (task === 'wood') { R.asks++; if (!r || r.ok === false) R.askRefused++; } return r; };
  for (const fn of ['cutTree', 'pruneBranches', 'gatherFallen', 'clearBrush', 'takeWood', 'feedFuel', 'makeFire', 'buildFire', 'lightFire']) {
    const f = G[fn]; if (typeof f !== 'function') continue;
    G[fn] = function () { R.presses[fn] = (R.presses[fn] || 0) + 1; return f.apply(this, arguments); };
  }
  const ad = G.areaDo;
  if (typeof ad === 'function') G.areaDo = function (cx, cy, label) { if (/wood|branch|log|fell|chop|prune|kindle|fuel|stoke/i.test(String(label || ''))) { const k = 'area:' + String(label).slice(0, 30); R.presses[k] = (R.presses[k] || 0) + 1; } return ad.apply(this, arguments); };
  const dm = G.donateMaterial;
  G.donateMaterial = function (mat) { if (mat === 'wood' || mat === 'branch') R.presses.donateWood = (R.presses.donateWood || 0) + 1; return dm.apply(this, arguments); };
  const hu = G.havenUpkeepDay;
  G.havenUpkeepDay = function () {
    const r = hu.apply(this, arguments);
    try {
      const v = V();
      const lit = typeof G.havenHearthLit === 'function' ? !!G.havenHearthLit() : !(r && r.cold);
      R.days++;
      if (r) { R.workerDays += (r.workers || []).length; R.cut += r.cut || 0; R.burned += r.burned || 0; if (r.cold) R.coldNightsOld++; R.woodWorkerDays += r.woodWorkers || 0; }
      let cause = '';
      const cs = G.havenColdNow ? !!G.havenColdNow(day()) : false;
      if (r && r.cold && cs) R.coldSeasonCold = (R.coldSeasonCold || 0) + 1;
      if (!lit) { R.coldDays++; cause = ((v.hearth || {}).cause) || (r && r.cold ? 'cold-night' : 'unknown'); R.causes[cause] = (R.causes[cause] || 0) + 1; }
      const fuel = G.havenFuelLogs ? G.havenFuelLogs() : (v.wood || 0);
      R.trace.push([day(), lit ? 1 : 0, cause, fuel, r ? (r.cut || 0) : 0, r ? (r.burned || 0) : 0, v.shelterMustered ? (G.havenWoodlotOpen && !G.havenWoodlotOpen() ? 'S' : 'M') : '-', (G.npcIds ? G.npcIds().length : 0)]);
    } catch (e) { err('upkeep', e); }
    return r;
  };
  const wrapped = Object.assign({}, policy);
  if (policy.setup) wrapped.setup = policy.setup.bind(policy);
  const ctx = {};
  if (wrapped.setup) wrapped.setup(G, ctx);
  await quietLog(async () => { await runDays(G, wrapped, { days: DAYS, ctx }); });
  const v = V();
  R.endDay = day(); R.villageLost = !!G.villageLost; R.over = !!G.over; R.runEnd = G.state.runEnd || null;
  R.hearthLog = (v.hearthLog || []).slice(0, 200);
  R.bearerColdNights = ((v.hearth || {}).bearerColdNights) || 0;
  R.racksCold = ((v.hearth || {}).racksCold) || 0;
  fs.writeFileSync(process.env.OUT, JSON.stringify(R));
  console.log(`${POLICY} ${SEED} days ${R.days} asks ${R.asks} presses ${JSON.stringify(R.presses)} cold ${R.coldDays} ${JSON.stringify(R.causes)} end ${R.endDay} ${R.runEnd && (R.runEnd.why || R.runEnd.reason) || ''}`);
})().catch(e => { console.error(e.stack || e); process.exit(1); });
