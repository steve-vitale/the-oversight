// test-journey-backby: a day plan's "back by" says what is true ("Back by
// midday", Steve's call 2026-12-23; lead: change the wording to what is
// true, leave the clock alone). It used to add a guessed 96 ticks of work,
// so a plan said "back by midday" and the bearer came home at First light.
// Now it names the walk there and back; night and the day's end still say
// so. Run: node scripts/godpath/test-journey-backby.js
'use strict';
const K = require('./lib');
const T = K.reporter('test-journey-backby');
(async () => {
  const G = await K.load({ seed: 7 });
  K.newRun(G);
  const s = G.state.scholar, part = G.TIME.TICKS_PER_PART;
  const p = G.journeyPlan('forage', 0);
  T.ok('a forage plan at first light', !!p && G.dayPart === 0, JSON.stringify(p && { legs: p.legs, backBy: p.backBy }));
  T.ok('one leg is a short walk, not "by midday"', p && p.legs === 1 && p.backBy === 'a short walk', p && p.backBy);
  G.journeyStart(p);
  G.journeyWalk(false);
  G.journeyWalk(true);
  T.ok('the trip there and back leaves the clock at first light, as the plan said', G.dayPart === 0 && s.dayTicks < part, `part ${G.dayPart}, ticks ${s.dayTicks}`);
  if (G.state.journey) G.journeyEnd();
  // The clock is not moved; the same plan late in the day says where it ends.
  s.dayTicks = 3 * part - 4;
  T.ok('a walk that reaches night says after dark', G.journeyPlan('forage', 0).backBy === 'after dark', G.journeyPlan('forage', 0).backBy);
  s.dayTicks = 4 * part - 4;
  T.ok('a walk past the day\'s end says not tonight', G.journeyPlan('forage', 0).backBy === 'not tonight', G.journeyPlan('forage', 0).backBy);
  s.dayTicks = 0;
  const pl = K.readSrc('src/js/playloop.js');
  T.ok('the plan card prints the walk, and night and the next day in the words people use when they leave (late tonight)',
    /const backTxt = \{ 'after dark': 'home late tonight', 'not tonight': 'not home until tomorrow' \}\[plan && plan\.backBy\] \|\| \(plan && plan\.backBy\);/.test(pl) && !/\}back \$\{esc\(plan\.backBy\)\}/.test(pl));
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
