#!/usr/bin/env node
// test-goals-win-holds.js: the make-or-break goals count the outcome of the
// run (2026-12-28, the lead's call on evidence/2026-12-28/c15-why).
//
// The 2026-12-23 reading cut each pair at its first win, so a win counted
// for nothing: stripping System abilities cost 10 of 11 Table wins on
// 9501-9516 and read -0.007. Now a won run counts as surviving to its
// partner's end, holding the people it had at the win.
// The failing control is the old cut (residentDaysLossCut) on the same
// made-up pairs: it calls the lost Table no effect.
// Usage: node scripts/test-goals-win-holds.js
'use strict';
const E = require('./goals-eval.js');
const SPEC = require('./goals.json');
let pass = 0, fail = 0;
const ok = (c, m, d) => { if (c) { pass++; console.log('ok - ' + m); } else { fail++; console.log('FAIL - ' + m + (d ? ' -- ' + d : '')); } };
const G = id => SPEC.goals.find(g => g.id === id);
const DAYS = 90;
// A run from a list of residents per sampled day; end 'won', 'fell' or null.
const runOf = (xs, end) => ({
  alive: end === 'fell' ? 0 : xs[xs.length - 1], communityLost: end === 'fell', over: !!end, won: end === 'won',
  runEnd: end === 'won' ? 'table-won' : end === 'fell' ? 'village-lost:scattered' : null,
  days: DAYS, sampleDays: xs.length, residentsByDay: xs.slice(), residentDays: xs.reduce((a, b) => a + b, 0),
});
const days = (n, k) => Array(k).fill(n);
const many = (k, f) => Array.from({ length: k }, (_, i) => f(i));
const goals = [['abilities-make-or-break', 'abilities'], ['skills-make-or-break', 'skills'], ['synergies-make-or-break', 'synergies']];

// 1. The c15-why shape: with everything, Haven wins the Table on sampled day
// 60 with 20 people. Stripped, it never wins: the same 20 up to day 60, then
// deaths bring it to 12 for the 70 days it goes on playing.
for (const [id, arm] of goals) {
  const g = G(id);
  const R = { none: many(8, () => runOf(days(20, 60), 'won')), [arm]: many(8, () => runOf(days(20, 60).concat(days(12, 70)), null)) };
  const m = E.MEASURE[id](R, g);
  ok(Math.abs(m.metrics.residentDaysLossCut) < 1e-9 && !(m.metrics.residentDaysLossCut >= g.threshold.residentDaysLossMin) && m.metrics.lostMore < g.threshold.lostMoreMin,
    `${id} control: the old cut reads the lost Table as no effect`, JSON.stringify(m.metrics));
  const want = 1 - (20 * 60 + 12 * 70) / (20 * 130);
  ok(m.met && Math.abs(m.metrics.residentDaysLoss - want) < 0.002, `${id}: the win holds 20 people to day 130 -> ${want.toFixed(3)} lost -> met`, JSON.stringify(m.metrics));
  ok(m.metrics.wonNone === 8 && m.metrics.wonCut === 0, `${id}: the wins of each arm are shown`, JSON.stringify(m.metrics));
}
// 1b. food-limits reads the fed arm against none the same way: fed, Haven
// wins the Table on sampled day 60 with 20 people; unfed it never wins, the
// same 20 to day 60 and then 12 for the 70 days it goes on playing.
{
  const g = G('food-limits');
  const none = many(8, () => Object.assign(runOf(days(20, 60).concat(days(12, 70)), null), { hungry: 300 }));
  const fed = many(8, () => Object.assign(runOf(days(20, 60), 'won'), { hungry: 0 }));
  const m = E.MEASURE['food-limits']({ none, fed }, g);
  ok(Math.abs(m.metrics.residentDaysGainCut) < 1e-9 && m.metrics.lostSaved < g.threshold.lostSavedMin && !(m.metrics.residentDaysGainCut >= g.threshold.residentDaysGainMin),
    'food-limits control: the old cut reads the fed win as no gain', JSON.stringify(m.metrics));
  const want = (20 * 130) / (20 * 60 + 12 * 70) - 1; // fed against none: 2600 / 2040 - 1
  ok(m.met && Math.abs(m.metrics.residentDaysGain - want) < 0.002,
    `food-limits: the fed win holds 20 people to day 130 -> gain ${want.toFixed(3)} -> met`, JSON.stringify(m.metrics));
  ok(m.metrics.wonNone === 0 && m.metrics.wonFed === 8, 'food-limits: the wins of each arm are shown', JSON.stringify(m.metrics));
}
// 2. The stripped run falls on day 100 (zero people after): the window runs
// to its last day, the won run holding its count throughout.
{
  const a = runOf(days(20, 60), 'won'), b = runOf(days(20, 60).concat(days(15, 40)), 'fell');
  ok(E.pairWindowHeld(a, b) === DAYS && E.pairWindowHeld(b, a) === DAYS, 'a fallen partner: the window is its whole horizon');
  const rd = E.pairRdHeld([a], [b]);
  ok(Math.abs(rd.loss - (1 - (20 * 60 + 15 * 30) / (20 * 90))) < 1e-9, 'a fallen partner read over its horizon, the win holding 20 throughout', JSON.stringify(rd));
}
// 3. Both won: cut at the first win, as before (no one is credited days).
{
  const a = runOf(days(20, 60), 'won'), b = runOf(days(18, 80), 'won');
  ok(E.pairWindowHeld(a, b) === 60 && E.pairRdHeld([a], [b]).loss === E.pairRd([a], [b]).loss, 'both won: the old cut at the first win');
}
// 4. The stripped run wins and the full one does not: the win holds for the
// stripped side, so a cost of having the power reads as a gain.
{
  const a = runOf(days(20, 100), null), b = runOf(days(20, 50), 'won');
  const rd = E.pairRdHeld([a], [b]);
  ok(E.pairWindowHeld(a, b) === 100 && Math.abs(rd.loss) < 1e-9 && E.pairRd([a], [b]).loss === 0, 'a win on the stripped side holds as well (no loss where both kept 20)', JSON.stringify(rd));
}
// 5. No win in a pair: the new reading equals the old.
{
  const a = runOf(days(20, 90), null), b = runOf(days(16, 90), null);
  ok(E.pairRdHeld([a], [b]).loss === E.pairRd([a], [b]).loss, 'no win: old equals new');
}
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
