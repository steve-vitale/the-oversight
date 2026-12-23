#!/usr/bin/env node
// test-playloop-new-cards.js: the play loop judges the new evening cards
// (w6 r6). Before, a rival's envoy, fewer mouths and a merit claim were
// answered by the card's first choice: a weekly tribute paid down to the
// last of the stores, and every hungry mouth fed whatever the scattering
// clock said. The put-by was always taken, even with the woodpile out.
// The cards are havenLife.js's own (their text and choices as the card
// draws them); the Haven view is a stub. The control is PL_NEWCARDS=old.
// Usage: node scripts/test-playloop-new-cards.js
'use strict';
const path = require('path');
const PL = require(path.join(path.resolve(__dirname, '..'), 'scripts', 'policies', 'playloop.js'));
let pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; process.stdout.write('ok - ' + name + '\n'); }
  else { fail++; process.stdout.write('FAIL - ' + name + (extra ? ' :: ' + extra : '') + '\n'); }
}
function withEnv(k, v, fn) { const was = process.env[k]; if (v == null) delete process.env[k]; else process.env[k] = v; try { return fn(); } finally { if (was == null) delete process.env[k]; else process.env[k] = was; } }
// A Haven: pantry days and kcal, people at home, the scattering clock, the
// header's wood and water days.
function haven(o) {
  const people = Array.from({ length: o.people || 0 }, (_, i) => ({ vid: 'v' + i, name: 'P' + i, acts: [] }));
  return {
    status: () => ({ pantryDays: o.days, rosterCount: o.people }),
    havenPeople: () => people,
    view: { pantryKcal: () => o.kcal },
    st: () => ({ scholar: { health: 90, day: 40 }, village: {} }),
    reserve: () => o.reserve || null,
    havenStoresDays: () => o.stores || null,
  };
}
const ch = (id, label, ok) => ({ id, label, ok: ok !== false });
const tribute = (kcal, can) => ({ kind: 'tribute', text: `Ashford ranks above Haven now and wants ~${kcal.toLocaleString('en-US')} kcal a week.`, choices: [ch('pay', 'Pay it', can), ch('refuse', 'Send them home')] });
const mouths = (eats, brings) => ({ kind: 'mouths', text: `Ana says Haven can't carry Bo through this: "They eat about ${eats.toLocaleString('en-US')} kcal a day${brings > 0 ? ' and bring in about ' + brings.toLocaleString('en-US') : ' and bring in nothing'}."`, choices: [ch('feed', 'Haven feeds everyone'), ch('send', 'Send them away')] });
const merit = { kind: 'merit', text: 'Cy asks to run it.', choices: [ch('give', 'Let them run it'), ch('keep', 'Keep it as it is')] };
const putby = { kind: 'putby', text: 'The land turns lean in 6 days, and little is put by.', choices: [ch('putby', 'Put food by'), ch('later', 'Hands to other work')] };
const pick = (P, a, env, ctx) => withEnv('PL_NEWCARDS', env, () => { const c = PL.sense.askChoice(P, a, ctx || {}); return c && c.id; });

// Tribute.
const deep = haven({ days: 30, kcal: 300000, people: 3 });
ok('tribute the stores barely feel (3k of 300k, 30 days): paid', pick(deep, tribute(3000, true)) === 'pay');
const thin = haven({ days: 6, kcal: 30000, people: 3 });
ok('tribute that leaves under five days (12k of 30k, 6 days) with few at home: refused', pick(thin, tribute(12000, true)) === 'refuse');
ok('control PL_NEWCARDS=old: the first choice pays it', pick(thin, tribute(12000, true), 'old') === 'pay');
const line = haven({ days: 8, kcal: 80000, people: 7 });
ok('tribute with people home to hold a line (7): refused', pick(line, tribute(12000, true)) === 'refuse');
ok('the fight-averse arm pays what it can rather than draw a raid', pick(line, tribute(12000, true), null, { arm: 'fightaverse' }) === 'pay');
ok('tribute Haven cannot pay: refused', pick(deep, tribute(400000, false)) === 'refuse');

// Fewer mouths.
const fed = haven({ days: 1, kcal: 4000, people: 4, reserve: { warning: true, kcal: 0, remaining: 3 } });
ok('a hungry Haven, the scattering three nights off: Haven feeds everyone', pick(fed, mouths(2400, 0)) === 'feed');
const last = haven({ days: 0, kcal: 0, people: 4, reserve: { warning: true, kcal: 0, remaining: 1 } });
const mctx = {};
ok('the last empty night before the scattering, one who brings in nothing: sent away', pick(last, mouths(2400, 0), null, mctx) === 'send' && mctx.plMouthsSent === 1);
ok('control PL_NEWCARDS=old: fed on the last night too', pick(last, mouths(2400, 0), 'old') === 'feed');
ok('the last night, one who brings in more than half what they eat: fed', pick(last, mouths(2400, 1600)) === 'feed');

// Merit.
ok('a better hand asks for the work: they run it', pick(deep, merit) === 'give');
const meritKeep = { kind: 'merit', text: 'Cy asks to run it.', choices: [ch('keep', 'Keep it as it is'), ch('give', 'Let them run it')] };
ok('merit is judged, not the first choice (keep drawn first)', pick(deep, meritKeep) === 'give' && pick(deep, meritKeep, 'old') === 'keep');

// Put food by.
ok('put-by with wood and water in hand: food put by', pick(haven({ days: 10, kcal: 50000, people: 4, stores: { water: 6, wood: 5 } }), putby) === 'putby');
const cold = haven({ days: 10, kcal: 50000, people: 4, stores: { water: 6, wood: 1 } });
const pctx = {};
ok('put-by with one day of wood left: the hands stay on the pile', pick(cold, putby, null, pctx) === 'later' && pctx.plPutByLater === 1);
ok('control PL_NEWCARDS=old: food put by with the woodpile out', pick(cold, putby, 'old') === 'putby');
ok('put-by with the cistern nearly dry: hands to water', pick(haven({ days: 10, kcal: 50000, people: 4, stores: { water: 1, wood: 5 } }), putby) === 'later');
console.log(`${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
