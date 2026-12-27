#!/usr/bin/env node
// test-risk-reasons.js (w9 2026-12-24): what the phone says of a known risk,
// and how the day out ranks it. From w8's 79906 and 79915: six bearers in a
// row walked back to the ground where a big cat killed the last; the dawn
// row and the place title said only "Risk high" (the same as a beast merely
// sighted), and the ranking put that ground first while quiet ground was on
// offer, because it never read risk.
// 1. placeRisk(...).say: the reason in a few words, as the one who heard it
//    knows it. A bearer's body brought home names what killed them; a body
//    found names nobody's killer; a death to hunger names no beast; a sight
//    told by someone else is theirs, not yours. Each account keeps who heard
//    it (by).
// Prepared scenes on non-goal seed 64033.
// Usage: node scripts/test-risk-reasons.js
'use strict';
const path = require('path');
const K = require(path.join(__dirname, 'godpath', 'lib.js'));

let pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; process.stdout.write('ok - ' + name + '\n'); }
  else { fail++; process.stdout.write('FAIL - ' + name + (extra ? ' :: ' + extra : '') + '\n'); }
}

(async () => {
  const Game = await K.load({ seed: 64033 });
  K.newRun(Game);
  const kindOf = id => (Game.journeyKinds() || []).find(k => k.id === id);
  const key = p => p.target.x + ',' + p.target.y;
  const hunt0 = kindOf('hunt') && kindOf('hunt').plans.length >= 2 ? 'hunt' : 'forage';
  const k0 = kindOf(hunt0);
  ok('scene: the dawn offers at least two grounds for ' + hunt0, k0 && k0.plans.length >= 2, JSON.stringify((Game.journeyKinds() || []).map(k => [k.id, k.plans.length])));
  if (!k0 || k0.plans.length < 2) { console.log(`\n${pass} passed, ${fail} failed`); process.exit(1); }
  const before = k0.plans.map(key);
  const again = kindOf(hunt0).plans.map(key);
  ok('control: with nothing known of danger, the order is the same each read', JSON.stringify(before) === JSON.stringify(again), JSON.stringify([before, again]));

  // 1. The reason, in a few words.
  const A = k0.plans[0].target, B = k0.plans[1].target;
  Game.placeTell('body', 'corpse_a', A.x, A.y, { who: 'Gina Adams', bearer: true, cause: 'the Jaguar' });
  const rA = Game.placeRisk(A.x, A.y, 'light');
  ok('a bearer brought home names what killed them', rA.level === 'high' && rA.say === 'the Jaguar that killed Gina', JSON.stringify(rA));
  ok('the account keeps who heard it', (Game.placeAccounts(A.x, A.y)[0] || {}).by === Game.villagerId, JSON.stringify(Game.placeAccounts(A.x, A.y)));
  const fA = Game.placeRisk(A.x, A.y, 'light');
  ok('the long reason still reads the death', /fell here/.test(fA.why), fA.why);

  // Other accounts, other words.
  const roster = (Game.state.village.roster || []).filter(id => id !== Game.villagerId);
  Game.placeTell('met', 'hollow_shrike', B.x, B.y, { by: roster[0] });
  const rB = Game.placeRisk(B.x, B.y, 'light');
  ok('a sight told by someone else is theirs, and nothing died', / saw .+ here$/.test(rB.say) && !/^you /.test(rB.say) && !/killed/.test(rB.say), JSON.stringify(rB));
  Game.placeTell('met', 'hollow_shrike_2', B.x + 0, B.y, {});
  const mine = Game.placeAccounts(B.x, B.y).find(a => a.id === 'hollow_shrike_2');
  ok('one the bearer saw is said as theirs', !!mine && mine.by === Game.villagerId, JSON.stringify(mine));

  const C = k0.plans[2] ? k0.plans[2].target : null;
  if (C) {
    Game.placeTell('body', 'corpse_c', C.x, C.y, { who: 'Ivy Moss', bearer: true, cause: 'starvation' });
    const rC = Game.placeRisk(C.x, C.y, 'light');
    ok('a bearer dead of hunger names no beast', rC.say === 'where Ivy fell', JSON.stringify(rC));
  } else ok('scene: a third ground', false);
  const D = { x: A.x, y: A.y };
  const hx = Game.map.px, hy = Game.map.py;
  // A body found, nobody's bearer: nobody's killer is named.
  const E = [[1, 0], [0, 1], [-1, 0], [0, -1]].map(([dx, dy]) => ({ x: hx + dx, y: hy + dy })).find(q => q.x >= 0 && q.y >= 0 && q.x < 9 && q.y < 9 && !(Game.isSafeTile && Game.isSafeTile(q.x, q.y)) && !Game.placeAccounts(q.x, q.y).length && !(q.x === D.x && q.y === D.y));
  if (E) {
    Game.placeTell('body', 'corpse_e', E.x, E.y, { who: 'Ann Lee', cause: 'the Jaguar' });
    const rE = Game.placeRisk(E.x, E.y, 'light');
    ok('a body found names nobody\'s killer', rE.say === 'Ann found dead here', JSON.stringify(rE));
  } else ok('scene: a neighbouring tile with nothing known', false);

  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
