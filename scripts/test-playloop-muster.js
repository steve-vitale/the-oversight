#!/usr/bin/env node
'use strict';
// The play-loop bot answers Haven's muster as a player does
// (scripts/policies/playloop.js shelterAnswer). When a wave-4+ monster hunts
// near Haven the game bars the hall door itself (shelter.js
// shelterMusterCheck), and the evening card offers only "Stand down". The bot
// used to press it most evenings, and the villagers it released died at the
// treeline: about 160 of 340 villager deaths in 32 play-loop runs were
// monster kills under a stood-down threat, none with the evening unanswered
// (evidence/2026-12-17/evening-deeds). Now the door stays barred until the
// game's own all clear, unless Haven has under a day of food; a threat that
// was stood down is mustered again. The partial muster (2026-12-17) gave the
// card a sortie and a call for help: the bot sends for help when it can, and
// sends the sortie once neighbours stand at the door or the trick is known.
//
// Two parts: the rule on a stand-in card, then the real game (shared
// harness): a real wave-4 monster at Haven, the real muster, the bot's own
// eveningAsks on the real surface.
const { loadGame, setupGame, quietLog } = require('./sim-harness.js');
const { table, field } = require('./policies/playloop.js');

let pass = 0, fail = 0;
function ok(cond, msg) { if (cond) { pass++; console.log('  ok   ' + msg); } else { fail++; console.log('  FAIL ' + msg); } }

function stand(choices, pantryDays, text, ctx0) {
  const pressed = [];
  const P = {
    over: () => false, inCombat: () => false,
    havenAsks: () => [{ id: 'shelter', kind: 'shelter', choices, text: text || '' }],
    status: () => ({ pantryDays }),
    st: () => ({ scholar: {} }),
    havenAnswer: (a, c) => { pressed.push(c); return { ok: true }; },
  };
  const ctx = ctx0 || {};
  table.eveningAsks(P, ctx);
  return { pressed, ctx };
}

async function main() {
  delete process.env.PL_SHELTER; delete process.env.PL_ASKS; delete process.env.PL_ASK_SKIP;
  console.log('The muster card, on a stand-in');
  const down = [{ id: 'standdown', label: 'Stand down (release everyone)' }];
  const up = [{ id: 'muster', label: 'Muster everyone inside' }];
  let r = stand(down, 6);
  ok(!r.pressed.length && r.ctx.plShelterHeld === 1, 'mustered with six days of food: the door stays barred, every evening');
  for (let i = 0; i < 20; i++) r = stand(down, 1);
  ok(!r.pressed.length, 'a day of food is still enough to wait out the threat');
  r = stand(down, 0.5);
  ok(r.pressed.join() === 'standdown', 'under a day of food: Haven must work to eat, the bot stands down');
  r = stand(down, null);
  ok(!r.pressed.length, 'no pantry reading: the door stays barred');
  r = stand(up, 6);
  ok(r.pressed.join() === 'muster', 'a stood-down threat: everyone back inside');
  r = stand(up, 0.5);
  ok(r.pressed.join() === 'muster', 'a stood-down threat is mustered even when hungry (the card offers nothing else)');
  const full = (helpOk, sortieOk) => [{ id: 'sortie', ok: sortieOk }, { id: 'help', ok: helpOk }, { id: 'standdown' }];
  r = stand(full(true, true), 6, '9 inside — something hunts the treeline (it feels wrong; nobody knows what works on it yet).');
  ok(r.pressed.join() === 'help', 'a neighbour is linked: the bot sends for help');
  r = stand(full(false, true), 6, '9 inside (it feels wrong; nobody knows what works on it yet; a call for help is out).');
  ok(!r.pressed.length, 'help called, nobody here yet, nothing known: the bot waits');
  r = stand(full(false, true), 6, '9 inside (it feels wrong; nobody knows what works on it yet; 1 party of neighbours at the door).');
  ok(r.pressed.join() === 'sortie', 'neighbours at the door: the sortie goes out');
  r = stand(full(false, true), 6, '9 inside (it feels wrong; what works on it: bright fire).');
  ok(r.pressed.join() === 'sortie', 'the trick is known: the sortie goes out');
  const night = {};
  const atDoor = n => `9 inside (it feels wrong; nobody knows what works on it; ${n} party of neighbours at the door).`;
  r = stand(full(false, true), 6, atDoor(1), night);
  ok(r.pressed.join() === 'sortie', 'evening one, neighbours at the door: the sortie goes out');
  r = stand(full(false, true), 6, atDoor(1), night);
  ok(!r.pressed.length, 'it came back beaten and nothing changed: no second sortie');
  r = stand(full(false, true), 6, atDoor(2), night);
  ok(r.pressed.join() === 'sortie', 'more neighbours came: the sortie goes out again');
  r = stand(full(false, false), 6, '9 inside (it feels wrong; what works on it: bright fire).');
  ok(!r.pressed.length, 'no fit hands for a sortie: the bot waits');
  r = stand(full(true, true), 0.5, '9 inside (what works on it: bright fire).');
  ok(r.pressed.join() === 'standdown', 'under a day of food the bot still stands down first');
  // The aid card the help call opens: one call at a time.
  global.__policyRandom = require('./sim-harness.js').mulberry32(7); // pickChoice's seeded RNG (runDays sets it in a run)
  const aid = (calls) => {
    const pressed = [];
    const P = { over: () => false, inCombat: () => false, status: () => ({ pantryDays: 6 }),
      havenAsks: () => [{ id: 'aid', kind: 'aid', text: 'teeth at the door', choices: [{ id: 'runner' }, { id: 'signal' }, { id: 'system' }] }],
      st: () => ({ scholar: {}, aidCrisis: { calls } }), havenAnswer: (x, c) => { pressed.push(c); return { ok: true }; } };
    table.eveningAsks(P, {});
    return pressed;
  };
  ok(aid([]).length === 1, 'teeth at the door and no call yet: the bot makes one');
  ok(aid([{ tier: 'runner', result: 'sent' }]).length === 0 && aid([{ tier: 'signal' }]).length === 0, 'a call is out: the bot waits for it');
  ok(aid([{ tier: 'runner', result: 'died' }]).length === 1, 'the runner died on the road: the bot calls again');

  console.log('The muster in the real game (seed 7)');
  const { Game: G } = await loadGame({ seed: 7, mode: 'test-playloop-muster' });
  await quietLog(() => setupGame(G));
  const v = G.state.village;
  const w4 = (G.data.monsters || []).find(m => (m.wave || 1) === 4);
  ok(!!w4, 'a wave-4 monster def exists');
  G.state.worldMonsters = [];
  G.spawnWorldMonster(w4, v.px ?? 4, v.py ?? 4, {});
  G.shelterMusterCheck();
  const inside0 = G.shelteredVillagers().length;
  ok(!!v.shelterMustered && inside0 >= 2, `the game mustered Haven itself (${inside0} inside)`);
  const P = field.surface(G);
  // Only the muster card: the other asks of the evening are not this test's.
  const only = Object.assign(Object.create(P), { havenAsks: () => (P.havenAsks() || []).filter(a => a.kind === 'shelter') });
  ok(only.havenAsks().length === 1 && only.havenAsks()[0].choices.some(c => c.id === 'standdown'), 'the evening shows the muster card with Stand down');
  if (G.stockPantry) G.stockPantry(60000, 'test');
  const ctx = {};
  for (let night = 0; night < 3; night++) table.eveningAsks(only, ctx);
  ok(!!v.shelterMustered && G.shelteredVillagers().length === inside0, 'three evenings with food: still mustered, nobody released');
  ok(ctx.plShelterHeld === 3 && !ctx.plAsk_shelter, 'the bot held the card three times and pressed nothing');
  G.shelterStandDown();
  ok(!v.shelterMustered && G.shelteredVillagers().length === 0, 'stood down by hand: everyone out');
  ok(only.havenAsks().length === 0, 'the stand-down answered the card: no shelter ask the same day');
  // The next evening is a later day (an answered ask goes away for the day it
  // was answered: havenLife.js shelter ask, w10 2026-12-23).
  G.state.scholar.day += 1;
  table.eveningAsks(only, ctx);
  ok(!!v.shelterMustered && G.shelteredVillagers().length >= 2, 'the next evening the bot musters them back inside');
  G._removePantryKcal(G.pantryKcal());
  const days = (P.status() || {}).pantryDays;
  table.eveningAsks(only, ctx);
  ok(days != null && days < 1 && !v.shelterMustered && G.shelteredVillagers().length === 0, `an empty pantry (${days} days): the bot stands down so Haven can work`);

  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
}
main().catch(e => { console.error(e); process.exit(1); });
