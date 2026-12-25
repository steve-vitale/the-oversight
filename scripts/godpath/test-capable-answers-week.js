// test-capable-answers-week.js: the capable-answers bot answers the week's
// tribute card (scripts/policies/capable-answers.js answerWeeks; w8
// 2026-12-25, the lead's rule, fidelity only). Before, the bot never
// answered, so every week was silence (the famine-tribute 16's 81202).
//
//   1. Haven keeps 5 nights after paying: it pays the week
//   2. under 3 nights: it sends someone to ask for time
//   3. between: it pays part
//   4. a hard master offers hands, not time: under 3 nights it sends hands
//
// Run: node scripts/godpath/test-capable-answers-week.js
'use strict';
const K = require('./lib');
const T0 = K.reporter('test-capable-answers-week');
const T = Object.assign({}, T0, { ok: (l, c, e) => T0.ok(l, c, e == null || typeof e === 'string' ? e : JSON.stringify(e)) });
const CA = require('../policies/capable-answers.js');

(async () => {
  const G = await K.load({ seed: 7 });
  K.newRun(G);
  const s = G.state.scholar, v = G.state.village;
  T.ok('the rule\'s lines: pay at 5 nights after paying, ask under 3', CA.sense.AFFORD_DAYS === 5 && CA.sense.ASK_UNDER === 3, CA.sense);
  function setup(hk, temper) {
    s.day = 14;
    const ov = { id: 'vm', name: 'Eichenau', population: 10, day: 1, pantryKcal: 60000, opinion: 10, generated: true, roster: [] };
    G.state.otherVillages = [ov];
    const m = G.mshipState(); m.loaned = null; m.lastLinkWeek = null; m.links = [];
    const l = G._formLink('vm', { asSubordinate: true, tributeKcalPerWeek: 5000 }, null);
    G.ensureFaces(ov).leaderTemper = temper || 'steady';
    l.trust = 45; s.day = 21;
    v.pantry = []; G.stockPantry(hk, 'test stores', { pieceKcal: 500 });
    v.burnHistory = [8000]; v.famine = false;
    return l;
  }
  const answered = l => { const a = (l.weekAnswers || {})[G._week()]; return a ? a.how : null; };

  T.section('1. five nights after paying: pay');
  { const l = setup(60000); const ctx = {}; CA.sense.answerWeeks(G, ctx); T.ok('60,000 on the shelf (7.5 nights; 6.9 after paying): it pays', answered(l) === 'pay' && ctx.caWeek_pay === 1, { a: answered(l), ctx }); }
  T.section('2. under three nights: ask for time');
  { const l = setup(16000); const ctx = {}; CA.sense.answerWeeks(G, ctx); T.ok('16,000 (2 nights): it sends someone to ask for time', answered(l) === 'time', { a: answered(l), ctx }); }
  T.section('3. between: part');
  { const l = setup(30000); const ctx = {}; CA.sense.answerWeeks(G, ctx); T.ok('30,000 (3.75 nights; 3.1 after paying): it pays part', answered(l) === 'part', { a: answered(l), ctx }); }
  T.section('4. a hard master offers hands');
  { const l = setup(16000, 'hotheaded'); const ctx = {}; CA.sense.answerWeeks(G, ctx); T.ok('under 3 nights, a hard master: it sends hands', answered(l) === 'hands', { a: answered(l), ctx }); }
  T.done();
})().catch(e => { console.error(e && e.stack || e); process.exit(1); });
