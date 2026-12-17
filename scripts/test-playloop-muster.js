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
// was stood down is mustered again.
//
// Two parts: the rule on a stand-in card, then the real game (shared
// harness): a real wave-4 monster at Haven, the real muster, the bot's own
// eveningAsks on the real surface.
const { loadGame, setupGame, quietLog } = require('./sim-harness.js');
const { table, field } = require('./policies/playloop.js');

let pass = 0, fail = 0;
function ok(cond, msg) { if (cond) { pass++; console.log('  ok   ' + msg); } else { fail++; console.log('  FAIL ' + msg); } }

function stand(choices, pantryDays) {
  const pressed = [];
  const P = {
    over: () => false, inCombat: () => false,
    havenAsks: () => [{ id: 'shelter', kind: 'shelter', choices }],
    status: () => ({ pantryDays }),
    st: () => ({ scholar: {} }),
    havenAnswer: (a, c) => { pressed.push(c); return { ok: true }; },
  };
  const ctx = {};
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
