#!/usr/bin/env node
// test-goals-pair-window.js: abilities-make-or-break reads each pair of runs
// over the same days (Steve 2026-12-23, verbatim: "Change scoring when
// justified like this.").
//
// A run stops when the game is over. Summed over whole runs, a Haven that
// wins early is scored as losing the days it never played. The failing
// control is the old arithmetic (residentDaysLossOld, whole runs) on the
// same made-up pairs: it calls a win with abilities a loss. The rule now:
// a won run is cut at its win; a fallen run counts zero people after its
// fall (losing the Haven early is the loss being measured), so cutting at
// the earlier end, which would hide it, is the second control.
// The last check is one real probe run (development seed, sim-harness via
// goals-probe.js, its own process): residentsByDay is one count a sampled
// day and sums to residentDays.
// Usage: node scripts/test-goals-pair-window.js
'use strict';
const path = require('path');
const { spawnSync } = require('child_process');
const E = require('./goals-eval.js');
const SPEC = require('./goals.json');
let pass = 0, fail = 0;
const ok = (c, m, d) => { if (c) { pass++; console.log('ok - ' + m); } else { fail++; console.log('FAIL - ' + m + (d ? ' -- ' + d : '')); } };
const G = id => SPEC.goals.find(g => g.id === id);
const DAYS = 90;
// A run of `len` sampled days with `n` residents each day; ends: 'won',
// 'fell' (Haven scattered) or null (played to the end of the horizon).
const runOf = (n, len, end, alive) => ({
  alive: end === 'fell' ? 0 : (alive == null ? n : alive), communityLost: end === 'fell', over: !!end, won: end === 'won',
  runEnd: end === 'won' ? 'table-won' : end === 'fell' ? 'village-lost:scattered' : null,
  days: DAYS, sampleDays: len, residentsByDay: Array(len).fill(n), residentDays: n * len,
});
const g = G('abilities-make-or-break');
const measure = R => E.MEASURE['abilities-make-or-break'](R, g);
const many = (k, f) => Array.from({ length: k }, (_, i) => f(i));

// 1. The win (playloop 80001's shape): with abilities Haven wins on sampled
// day 72 with 30 people; stripped it plays all 90 days with 25.
{
  const R = { none: many(8, () => runOf(30, 72, 'won')), abilities: many(8, () => runOf(25, 90, null)) };
  const m = measure(R);
  ok(m.metrics.residentDaysLossOld < 0, 'control: the old arithmetic reads the early win as abilities worse', JSON.stringify(m.metrics));
  ok(!(m.metrics.residentDaysLossOld >= g.threshold.residentDaysLossMin), 'control: the old arithmetic misses the goal on these pairs');
  ok(Math.abs(m.metrics.residentDaysLoss - (1 - 25 / 30)) < 0.002 && m.met, 'each pair read up to the win: one in six fewer resident-days stripped -> met', JSON.stringify(m.metrics));
  ok(m.metrics.windowedPairs === 8, 'every pair is windowed', JSON.stringify(m.metrics));
  ok(E.pairWindow(runOf(30, 72, 'won'), runOf(25, 90, null)) === 72 && E.pairWindow(runOf(25, 90, null), runOf(30, 50, 'won')) === 50, 'the window ends at the first win, whichever side won');
}
// 1b. skills-make-or-break reads its pairs the same way.
{
  const gs = G('skills-make-or-break');
  const m = E.MEASURE['skills-make-or-break']({ none: many(8, () => runOf(30, 72, 'won')), skills: many(8, () => runOf(25, 90, null)) }, gs);
  ok(m.met && m.metrics.residentDaysLossOld < 0 && Math.abs(m.metrics.residentDaysLoss - (1 - 25 / 30)) < 0.002, 'skills: the early win read up to the win -> met; the old arithmetic read it as a loss', JSON.stringify(m.metrics));
}
// 1c. food-limits reads its fed pairs the same way: fed, Haven wins on
// sampled day 60 with 20 people; unfed it plays on with 20 and hungry days.
{
  const gf = G('food-limits');
  const none = many(8, () => Object.assign(runOf(20, 90, null), { hungry: 200 })), fed = many(8, () => runOf(20, 60, 'won'));
  const m = E.MEASURE['food-limits']({ none, fed }, gf);
  ok(m.metrics.residentDaysGainOld < -0.3 && m.metrics.residentDaysGain === 0 && m.metrics.windowedPairs === 8, 'food-limits: the fed win is read up to the win (no gain, no loss); the old arithmetic read a third fewer resident-days', JSON.stringify(m.metrics));
  const none2 = many(8, () => Object.assign(runOf(20, 90, null), { hungry: 200 })), fed2 = many(8, () => runOf(24, 60, 'won'));
  const m2 = E.MEASURE['food-limits']({ none: none2, fed: fed2 }, gf);
  ok(m2.met && Math.abs(m2.metrics.residentDaysGain - 0.2) < 1e-9 && !(m2.metrics.residentDaysGainOld >= gf.threshold.residentDaysGainMin), 'food-limits: fed keeps a fifth more people up to its win -> met; the old arithmetic missed it', JSON.stringify(m2.metrics));
}
// 1d. info-both-ways: per 10 days played, not per 10 days of the horizon. A
// run that wins on sampled day 45 having heard 6 and told 6 talked at 1.33
// per 10 days; over the 90-day horizon it read 0.67.
{
  const gi = G('info-both-ways');
  const m = E.MEASURE['info-both-ways']({ none: many(4, () => Object.assign(runOf(10, 45, 'won'), { heard: 6, told: 6 })) }, gi);
  ok(m.met && m.metrics.runShare === 1 && m.metrics.runShareOld === 0 && Math.abs(m.metrics.heardPer10 - 6 / 4.5) < 0.002, 'info-both-ways: an early win read per day played -> met; per day of the horizon it missed', JSON.stringify(m.metrics));
}
// 2. The fall (capable 80002's shape): stripped, Haven scatters on sampled
// day 9; with abilities it plays all 90 days.
{
  const a = runOf(20, 90, null), b = runOf(20, 9, 'fell');
  ok(E.pairWindow(a, b) === DAYS, 'a fallen run is not cut: the window stays the whole run');
  const R = { none: many(8, () => runOf(20, 90, null)), abilities: many(8, () => runOf(20, 9, 'fell')) };
  const m = measure(R);
  // Control: the other rule, every pair cut at the earlier end of the two.
  const cutAtEarlier = (as, bs) => { let x = 0, y = 0; as.forEach((r, i) => { const T = Math.min(r.residentsByDay.length, bs[i].residentsByDay.length); x += r.residentsByDay.slice(0, T).reduce((t, n) => t + n, 0); y += bs[i].residentsByDay.slice(0, T).reduce((t, n) => t + n, 0); }); return 1 - y / x; };
  const cutLoss = cutAtEarlier(R.none, R.abilities);
  ok(cutLoss === 0 && m.metrics.residentDaysLoss > 0.85 && m.met, 'the fall counts zero people after it (cutting at the earlier end would read 0)', JSON.stringify(m.metrics));
  // A win after the twin's fall: cut at the win, the fallen twin zero after its fall.
  ok(E.pairWindow(runOf(20, 60, 'won'), runOf(20, 9, 'fell')) === 60, 'a win after the twin fell: cut at the win');
  const W = E.pairRd([runOf(20, 60, 'won')], [runOf(20, 9, 'fell')]);
  ok(Math.abs(W.loss - (1 - 180 / 1200)) < 1e-9, 'the fallen twin keeps its nine days of people, zero after', JSON.stringify(W));
}
// 3. Neither ends: the same as before.
{
  const R = { none: many(8, () => runOf(10, 90, null)), abilities: many(8, () => runOf(8, 90, null)) };
  const m = measure(R);
  ok(m.metrics.residentDaysLoss === m.metrics.residentDaysLossOld && Math.abs(m.metrics.residentDaysLoss - 0.2) < 1e-9, 'no win, no fall: the window is the whole run and old equals new', JSON.stringify(m.metrics));
}
// 4. Runs without the daily counts are unknown, never judged, old figure shown.
{
  const strip = r => { const o = Object.assign({}, r); delete o.residentsByDay; return o; };
  const R = { none: many(8, () => strip(runOf(30, 72, 'won'))), abilities: many(8, () => strip(runOf(25, 90, null))) };
  const m = measure(R);
  ok(m.unknown && !m.met && m.metrics.residentDaysLoss === null && m.metrics.residentDaysLossOld != null, 'runs without residentsByDay: unknown, the old figure beside it', JSON.stringify(m));
}
// 5. A real run: residentsByDay is one count a sampled day, summing to residentDays.
{
  const code = `
    const P = require(${JSON.stringify(path.join(__dirname, 'goals-probe.js'))});
    P.probe({ seed: 77003, policyName: 'playloop', days: 8, arm: 'none' }).then(o => {
      process.stdout.write('\\nRESULT ' + JSON.stringify({ rd: o.residentDays, n: o.sampleDays, byDay: o.residentsByDay }) + '\\n');
    }).catch(e => { console.error(e && e.stack || e); process.exit(1); });`;
  const r = spawnSync(process.execPath, ['-e', code], { encoding: 'utf8', cwd: path.join(__dirname, '..'), env: Object.assign({}, process.env, { SIM_LANDING: 'varied' }), timeout: 600000, maxBuffer: 64 << 20 });
  const line = (r.stdout || '').split('\n').find(l => l.startsWith('RESULT '));
  const o = line ? JSON.parse(line.slice(7)) : null;
  ok(o && Array.isArray(o.byDay) && o.byDay.length === o.n && o.n > 0 && o.byDay.reduce((t, x) => t + x, 0) === o.rd && o.rd > 0, 'probe: residentsByDay has one count a sampled day and sums to residentDays', o ? JSON.stringify({ rd: o.rd, n: o.n, len: o.byDay && o.byDay.length }) : (r.stderr || '').slice(-600));
}
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
