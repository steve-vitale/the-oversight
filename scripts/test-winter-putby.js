#!/usr/bin/env node
// test-winter-putby.js: the winter put-by (agent decision 2026-12-16, the
// coordinator's famine fix; Steve: "Food should be one of the biggest
// limiters to success and survival of a haven."). On the real engine:
// 1. With a hard season coming and less than leanReserveDays put by,
//    winterPutByOpen() is true and the plenty throttle does not engage
//    (food workers keep bringing food in) even with many fresh days.
// 2. Without a hard season, or once enough is put by, the throttle engages
//    at more than 4 fresh days as before.
// 3. The racks hold characterGen.json racks.kcalPerHeadShelfDay x residents x
//    (shelf - 2): at the old 125 a cook stops at the racks-full line; with
//    larger racks the same cook keeps smoking the about-to-spoil surplus.
// (pressure D, 2026-12-18, changed on purpose: a season still ahead opens
// the put-by only once Haven knows it is coming, foodStore.js
// havenKnowsLean; scene 1 now has the bearer's word, and a claim holds that
// untold it stays closed. scripts/test-putby-known.js holds the rest.)
// Each claim is broken by a mutant in scripts/mutants.json (winter-putby-*).
// Usage: node scripts/test-winter-putby.js [seed]
'use strict';
const path = require('path');
const { loadGame, setupGame, quietLog } = require(path.join(__dirname, 'sim-harness.js'));
let pass = 0, fail = 0;
const ok = (name, cond, extra) => { if (cond) { pass++; console.log('ok - ' + name); } else { fail++; console.log('FAIL - ' + name + (extra ? ' :: ' + extra : '')); } };

(async () => {
  const seed = Number(process.argv[2]) || 7;
  const { Game: G } = await loadGame({ seed });
  await quietLog(() => setupGame(G, 'Columbus, Ohio'));
  const s = G.state.scholar, v = G.state.village, F = G.data.tracks.feed;
  const day = () => s.day || 0;
  const n = (v.roster || []).length;
  v.eatHistory = [2000 * n, 2000 * n, 2000 * n];
  const perDay = 2000 * n;
  const fresh = (kcal, spoilIn) => ({ name: 'Foraged food', kcalEach: 500, units: Math.round(kcal / 500), spoilDay: day() + spoilIn, safe: true, edible: true, foodState: 'fresh', foodKind: 'greens', kg: 0.3 });
  const preserved = (kcal) => ({ name: 'Smoked meat', kcalEach: 500, units: Math.round(kcal / 500), spoilDay: day() + 60, safe: true, edible: true, foodState: 'preserved', foodKind: 'meat', kg: 0.2 });
  const winter = () => { G.hardSeasonAhead = () => ({ inDays: 5, food: 0.86, from: 1.35 }); };
  const noWinter = () => { G.hardSeasonAhead = () => null; };

  // 1. a hard season coming, little put by, a full fresh pantry
  v.pantry = [fresh(perDay * 8, 6), preserved(perDay * 2)];
  winter();
  v.putByCall = null; v.leanLived = {};
  ok('untold, a season still ahead leaves the put-by closed', G.winterPutByOpen() === false);
  v.putByCall = { day: day(), until: day() + 5 };
  ok('told, the put-by is open with a hard season near and 2 of ' + F.leanReserveDays + ' days put by', G.winterPutByOpen() === true);
  ok('and the plenty throttle does not engage at 8 fresh days', G.pantryFreshDays() > 4 && G.prodThrottleEngaged() === false, JSON.stringify({ fd: G.pantryFreshDays() }));

  // 2. no hard season: the throttle engages as before
  noWinter();
  ok('without a hard season the put-by is closed', G.winterPutByOpen() === false);
  ok('and the throttle engages at more than 4 fresh days', G.prodThrottleEngaged() === true);
  // enough put by: closed again
  winter();
  v.pantry = [fresh(perDay * 8, 6), preserved(perDay * (F.leanReserveDays + 1))];
  ok('with the lean reserve put by the put-by closes', G.winterPutByOpen() === false);
  ok('and the throttle engages again', G.prodThrottleEngaged() === true);

  // 3. the cook's racks past the racks-full line
  const cook = v.roster[0];
  const R = G.data.characterGen.racks, per0 = R.kcalPerHeadShelfDay;
  const rackRun = async (per) => {
    noWinter(); R.kcalPerHeadShelfDay = per;
    // more put by than the racks-full line (125 x roster x 13), less than the reserve
    v.pantry = [preserved(125 * n * 13 + 5000), fresh(perDay * 3, 1)];
    const pre0 = G.pantryPreservedKcal();
    v.assignments = v.assignments || {};
    const a = { task: 'cook', since: day() };
    v.assignments[cook] = a;
    await quietLog(() => G.resolveOneAssignment(cook, a));
    return G.pantryPreservedKcal() - pre0;
  };
  const closed = await rackRun(125);
  const open = await rackRun(125 * 4);
  R.kcalPerHeadShelfDay = per0;
  ok('racks are data', per0 > 0);
  ok('at 125 the racks-full line stops the smoking', closed <= 0, JSON.stringify({ closed }));
  ok('with larger racks the cook smokes the about-to-spoil surplus', open > 0, JSON.stringify({ open }));

  console.log(`\nwinter put-by: ${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
