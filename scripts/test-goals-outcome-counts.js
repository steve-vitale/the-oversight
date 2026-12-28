#!/usr/bin/env node
// test-goals-outcome-counts.js: abilities-make-or-break counts the outcome
// of the run too (2026-12-28, Steve's pick in the question UI, C15: "Count
// the outcome too (the Table won or lost). The pass mark and seeds stay; old
// and new scores are shown.").
//
// A pair is also read by its end: tableMore is the pairs the full arm won at
// the Table and the stripped arm did not, minus the reverse, held to the
// Havens-lost mark (lostMoreMin). The failing control is the reading on
// people kept alone (metPeople) on the same made-up pairs: equal people,
// different Tables, no effect.
// Usage: node scripts/test-goals-outcome-counts.js
'use strict';
const E = require('./goals-eval.js');
const SPEC = require('./goals.json');
let pass = 0, fail = 0;
const ok = (c, m, d) => { if (c) { pass++; console.log('ok - ' + m); } else { fail++; console.log('FAIL - ' + m + (d ? ' -- ' + d : '')); } };
const G = id => SPEC.goals.find(g => g.id === id);
const DAYS = 90;
const runOf = (xs, end) => ({
  alive: end === 'fell' ? 0 : xs[xs.length - 1], communityLost: end === 'fell', over: !!end, won: end === 'won',
  runEnd: end === 'won' ? 'table-won' : end === 'fell' ? 'village-lost:scattered' : null,
  days: DAYS, sampleDays: xs.length, residentsByDay: xs.slice(), residentDays: xs.reduce((a, b) => a + b, 0),
});
const days = (n, k) => Array(k).fill(n);
// k pairs where the full arm wins the Table on sampled day 60 with 20 people
// and the stripped arm keeps the same 20 for all 90 days without winning;
// the rest of 8 pairs are identical, neither winning.
function pairs(k, arm, reverse) {
  const none = [], cut = [];
  for (let i = 0; i < 8; i++) {
    const won = runOf(days(20, 60), 'won'), kept = runOf(days(20, 90), null);
    if (i < k) { none.push(reverse ? kept : won); cut.push(reverse ? won : kept); }
    else { none.push(runOf(days(20, 90), null)); cut.push(runOf(days(20, 90), null)); }
  }
  return { none, [arm]: cut };
}
const g = G('abilities-make-or-break'), t = g.threshold;

// 1. Three lost Tables, people kept the same.
{
  const m = E.MEASURE['abilities-make-or-break'](pairs(3, 'abilities'), g);
  ok(m.metrics.metPeople === false && Math.abs(m.metrics.residentDaysLoss) < 1e-9 && m.metrics.lostMore === 0,
    'control: on people kept alone, three lost Tables read as no effect (metPeople false)', JSON.stringify(m.metrics));
  ok(m.metrics.tableMore === 3 && m.met === true, 'three lost Tables -> tableMore 3 = lostMoreMin -> met', JSON.stringify(m.metrics));
}
// 2. The mark stays: two lost Tables are not enough.
{
  const m = E.MEASURE['abilities-make-or-break'](pairs(t.lostMoreMin - 1, 'abilities'), g);
  ok(m.metrics.tableMore === t.lostMoreMin - 1 && m.met === false, `the mark stays: ${t.lostMoreMin - 1} lost Tables -> not met`, JSON.stringify(m.metrics));
}
// 3. The stripped arm winning more counts against it.
{
  const m = E.MEASURE['abilities-make-or-break'](pairs(4, 'abilities', true), g);
  ok(m.metrics.tableMore === -4 && m.met === false, 'stripped arm wins more -> tableMore -4 -> not met', JSON.stringify(m.metrics));
}
// 4. Only abilities-make-or-break counts the outcome (Steve's pick names it):
// skills and synergies read people kept alone, as before.
for (const [id, arm] of [['skills-make-or-break', 'skills'], ['synergies-make-or-break', 'synergies']]) {
  const m = E.MEASURE[id](pairs(5, arm), G(id));
  ok(m.met === false && m.metrics.tableMore === undefined && m.metrics.metPeople === undefined, `${id} is unchanged: no outcome reading`, JSON.stringify(m.metrics));
}
// 5. The marks did not move.
ok(t.residentDaysLossMin === 0.1 && t.lostMoreMin === 3, 'the pass marks are unchanged (0.1, 3)', JSON.stringify(t));
console.log(`\ngoals-outcome-counts: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
