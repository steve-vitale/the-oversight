// test-tradecontact-b.js — arm sim-tradecontact-b proof:
// contact-verified selection logic (prereg S2/S5). The
// TRADEGIVEUP mechanism itself is proven by
// scripts/test-tradegiveup-b.js (66/66, inherited, re-run
// pre-corpus); this suite proves the NEW instrument surface:
// screen census selects exactly max-declines>=6 control seeds,
// per-person+verb grain (declines split across people/verbs do
// not sum), and the firing bar refuses a vacuous density pass.
'use strict';
const { screenCensus, tradeCensus } = require('./analyze-tradecontact-b');
let pass = 0, fail = 0;
function t(name, cond) {
  if (cond) { pass++; } else { fail++; console.log('FAIL: ' + name); }
}
function ev(choiceId, day, vid) {
  return { channel: 'convoTurn', choiceId, day, vid,
    trade: { offeredTradeIds: [], pendingKind: null, pendingKindAfter: null } };
}
function declines(n, vid, verb, startDay) {
  const out = [];
  for (let i = 0; i < n; i++) out.push(ev(verb + '_no', (startDay || 10) + 3 * i, vid));
  return out;
}
// threshold exactness
let scr = screenCensus([
  { seed: 1, secondlinkEvents: declines(6, 'a', 'hawker') },
  { seed: 2, secondlinkEvents: declines(5, 'a', 'hawker') },
  { seed: 3, secondlinkEvents: [] },
  { seed: 4, secondlinkEvents: declines(22, 'a', 'hawker') },
]);
t('6 declines selected', scr[0].selected === true && scr[0].maxDeclinesPerPersonVerb === 6);
t('5 declines not selected', scr[1].selected === false && scr[1].maxDeclinesPerPersonVerb === 5);
t('0 declines not selected', scr[2].selected === false && scr[2].maxDeclinesPerPersonVerb === 0);
t('22 declines selected', scr[3].selected === true && scr[3].maxDeclinesPerPersonVerb === 22);
// grain: split across people does not sum
scr = screenCensus([{ seed: 5, secondlinkEvents:
  declines(4, 'a', 'hawker').concat(declines(4, 'b', 'hawker')) }]);
t('4+4 across people not selected', scr[0].selected === false && scr[0].maxDeclinesPerPersonVerb === 4);
// grain: split across verbs does not sum
scr = screenCensus([{ seed: 6, secondlinkEvents:
  declines(4, 'a', 'hawker').concat(declines(4, 'a', 'trade')) }]);
t('4+4 across verbs not selected', scr[0].selected === false && scr[0].maxDeclinesPerPersonVerb === 4);
// trade-verb spam also counts as contact
scr = screenCensus([{ seed: 7, secondlinkEvents: declines(7, 'a', 'trade') }]);
t('trade-verb 7 selected', scr[0].selected === true && scr[0].tradeNo === 7);
// screen census reports deal pool fields for the pool bar
t('screen fields present', scr[0].terms === 0 && scr[0].accepted === 0 &&
  scr[0].successful === 0 && Array.isArray(scr[0].repeatTop));
// firing census: 3 consecutive declines = 1 trigger; 2 = 0
let c = tradeCensus([{ seed: 8, secondlinkEvents: declines(3, 'a', 'hawker') }]);
t('3 consecutive declines fire once', c.giveUpTriggers === 1);
c = tradeCensus([{ seed: 9, secondlinkEvents: declines(2, 'a', 'hawker') }]);
t('2 declines do not fire', c.giveUpTriggers === 0);
// density cap arithmetic: 3 declines in 30d = density 3 (pass),
// 4 in 30d = density 4 (fail) — the bar the treatment must meet
c = tradeCensus([{ seed: 10, secondlinkEvents:
  [ev('hawker_no', 10, 'a'), ev('hawker_no', 13, 'a'), ev('hawker_no', 16, 'a')] }]);
t('density 3 at cap', c.maxDeclineDensity30 === 3);
c = tradeCensus([{ seed: 11, secondlinkEvents:
  [ev('hawker_no', 10, 'a'), ev('hawker_no', 13, 'a'),
   ev('hawker_no', 16, 'a'), ev('hawker_no', 19, 'a')] }]);
t('density 4 over cap', c.maxDeclineDensity30 === 4);
// rest gap: terms 30d after 3rd decline = no violation; 10d = violation
function termsEv(day, vid) {
  return { channel: 'convoTurn', choiceId: 'hawker', day, vid,
    trade: { offeredTradeIds: ['hawker'], pendingKindAfter: 'hawker' } };
}
c = tradeCensus([{ seed: 12, secondlinkEvents:
  declines(3, 'a', 'hawker', 10).concat([termsEv(46, 'a')]) }]);
t('terms after 30d rest: no gap violation', c.giveUpGapViolations === 0 && c.minGiveUpGap === 30);
c = tradeCensus([{ seed: 13, secondlinkEvents:
  declines(3, 'a', 'hawker', 10).concat([termsEv(26, 'a')]) }]);
t('terms 10d after 3rd decline: gap violation', c.giveUpGapViolations === 1 && c.minGiveUpGap === 10);
console.log('test-tradecontact-b ' + pass + '/' + (pass + fail));
process.exitCode = fail ? 1 : 0;
