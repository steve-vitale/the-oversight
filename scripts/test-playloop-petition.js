#!/usr/bin/env node
'use strict';
// The play-loop bot hears petitioners as a player does
// (scripts/policies/playloop.js petitionAnswer). Petitioners at the fire
// (villageAgency.js openPetition) can be asked up to three questions, then
// the moot is called and Haven votes. The bot pressed whatever the card
// offered first, a question, one per evening, so petitions expired before
// any moot (review 2026-12-17: 21 merge asks, almost no votes). Now it asks
// at most one question, then calls the moot the same evening, and votes when
// the moot hands the vote to it.
// Two parts: the rule on a stand-in card, then a real petition in the real
// game (shared harness) through the bot's own eveningAsks.
const { loadGame, setupGame, quietLog, mulberry32 } = require('./sim-harness.js');
const { table, field } = require('./policies/playloop.js');

let pass = 0, fail = 0;
function ok(cond, msg) { if (cond) { pass++; console.log('  ok   ' + msg); } else { fail++; console.log('  FAIL ' + msg); } }

function stand(choices, text, kcal, days) {
  const pressed = [];
  const P = {
    over: () => false, inCombat: () => false,
    havenAsks: () => [{ id: 'pet', kind: 'pet', choices: choices.filter(c => !pressed.includes(c.id)), text: text || '' }],
    status: () => ({ pantryDays: days == null ? 9 : days }),
    view: { pantryKcal: () => kcal || 0 },
    st: () => ({ scholar: {} }),
    havenAnswer: (a, c) => { pressed.push(c); return { ok: true }; },
  };
  const ctx = {};
  table.eveningAsks(P, ctx);
  return { pressed, ctx };
}

async function main() {
  delete process.env.PL_PET; delete process.env.PL_ASKS; delete process.env.PL_ASK_SKIP;
  const { Game: G } = await loadGame({ seed: 7, mode: 'test-playloop-petition' });
  await quietLog(() => setupGame(G));
  global.__policyRandom = mulberry32(77); // the policy's seeded RNG (runDays sets it in a run)
  console.log('The petition card, on a stand-in');
  const q = ['why', 'bring', 'cause', 'origin'].map(id => ({ id: 'q:' + id }));
  const tail = [{ id: 'moot' }, { id: 'vote:reject' }];
  let r = stand(q.concat(tail));
  ok(r.pressed.length === 2 && /^q:/.test(r.pressed[0]) && r.pressed[1] === 'moot', `no question asked yet: one question, then the moot (${r.pressed.join(' ')})`);
  r = stand(q.slice(1).concat(tail));
  ok(r.pressed.join() === 'moot', 'a question already asked: straight to the moot');
  r = stand(tail);
  ok(r.pressed.join() === 'moot', 'no questions left: the moot');
  r = stand([{ id: 'vote:accept' }, { id: 'vote:reject' }]);
  ok(r.pressed.length === 1 && /^vote:/.test(r.pressed[0]), 'the moot hands the vote over: the bot votes');
  // The vote reads the stores with them in (the lead 2026-12-24): the
  // card's names, each a full day's food on the draw behind today's nights.
  // 90,000 kcal over 10 nights is a 9,000 draw: one more holds 8 nights,
  // five more hold 4 (under the bot's 5).
  const vote = [{ id: 'vote:accept' }, { id: 'vote:reject' }];
  const five = 'Ana Bell, Cy Dunn, Edda Fox, Gil Hart, Ivo Jun (collapse). The stores hold 10 nights as things stand.';
  r = stand(vote, 'Ana Bell (famine-flight).', 90000, 10);
  ok(r.pressed.join() === 'vote:accept', 'one more on 10 nights: 8 with them in, taken in (' + r.pressed.join() + ')');
  r = stand(vote, five, 90000, 10);
  ok(r.pressed.join() === 'vote:reject', 'five more on 10 nights: 4 with them in, turned away (' + r.pressed.join() + ')');
  process.env.PL_PETFOOD = 'old';
  r = stand(vote, five, 90000, 10);
  delete process.env.PL_PETFOOD;
  ok(r.pressed.join() === 'vote:accept', 'control: the old vote on today\'s nights alone takes all five in (' + r.pressed.join() + ')');

  console.log('A real petition (seed 7)');
  G.openPetition({ petitioners: [{ name: 'Rafe Okoye', age: 34, occupation: 'carpenter', temperament: 'steady', corruption: 0 }], cause: 'famine-flight', originVillage: null, originName: 'the hills' });
  const pet = G.state.pendingPetition;
  G.havenRoom = () => 3; // beds to vote on (room is not this test's claim)
  ok(!!pet, 'a petition waits at the fire');
  const P = field.surface(G);
  const only = Object.assign(Object.create(P), { havenAsks: () => (P.havenAsks() || []).filter(a => a.kind === 'pet') });
  ok(only.havenAsks().length === 1, 'the evening shows the petition card');
  const ctx = {};
  table.eveningAsks(only, ctx);
  ok((pet.interviews || []).length === 1, `one question asked (${(pet.interviews || []).join()})`);
  ok(ctx.plPetMoot === 1 && (pet.vote || pet.awaitingPlayerVote || G.state.pendingPetition !== pet), 'the moot was called the same evening');
  if (G.state.pendingPetition === pet && pet.awaitingPlayerVote) {
    table.eveningAsks(only, ctx);
    ok(G.state.pendingPetition !== pet, 'the next evening the bot casts the vote and the petition is settled');
  } else ok(true, 'the moot settled it without a player vote');

  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
}
main().catch(e => { console.error(e); process.exit(1); });
