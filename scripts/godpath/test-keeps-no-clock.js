// test-keeps-no-clock: what does not spoil shows no spoil date.
//
// Found on the play loop's counter (w10 2026-12-23, seed 64404 day 88):
// "Shell · spoils in 9911d" and "Bone · spoils in 9911d". Shell, bone and
// stone carry the 9999 "keeps" mark (or no spoilDay at all); the counter's
// clock (food.js stashClock) counted down to it. The pack's own clock
// (spoilClockShort) already stayed silent for them.
//
// 1. A shell (spoilDay 9999) and a stone (no spoilDay): no clock.
// 2. Food that spoils still counts down: in N days, tomorrow, spoiled.
// Control: the edge just under the mark (9998) still counts, so the rule is
// the mark itself, not "far away".
//
// Run: node scripts/godpath/test-keeps-no-clock.js
'use strict';
const K = require('./lib');
const T = K.reporter('test-keeps-no-clock');

(async () => {
  const G = await K.load({ seed: 7 });
  K.newRun(G);
  const day = G.state.scholar.day;
  const bonus = G.spoilBonusDays ? G.spoilBonusDays() : 0;

  T.section('1. what keeps');
  T.ok('a shell (spoilDay 9999): no clock', G.stashClock({ name: 'Shell', kcalEach: 0, units: 1, spoilDay: 9999 }) === '');
  T.ok('a stone (no spoilDay): no clock', G.stashClock({ name: 'Stone', kcalEach: 0, units: 1 }) === '');
  T.ok('a keeps mark plus a bonus (10009): no clock', G.stashClock({ name: 'Bone', kcalEach: 0, units: 1, spoilDay: 10009 }) === '');
  T.ok('agrees with the pack clock', G.spoilClockShort({ name: 'Shell', spoilDay: 9999 }) === '');

  T.section('2. what spoils');
  T.ok('five days left: spoils in 5d', G.stashClock({ name: 'Meat', spoilDay: day + 5 - bonus }) === 'spoils in 5d');
  T.ok('one day left: spoils tomorrow', G.stashClock({ name: 'Meat', spoilDay: day + 1 - bonus }) === 'spoils tomorrow');
  T.ok('none left: spoiled', G.stashClock({ name: 'Meat', spoilDay: day - bonus }) === 'spoiled');
  const edge = G.stashClock({ name: 'Jar', spoilDay: 9998 });
  T.ok('control: just under the keeps mark still counts down', /^spoils in \d+d$/.test(edge), edge);

  T.done();
})().catch(e => { console.error(e); process.exit(1); });
