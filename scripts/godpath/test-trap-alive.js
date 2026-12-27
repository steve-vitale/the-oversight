#!/usr/bin/env node
// test-trap-alive.js (w5 2026-12-27, agent decision, the lead's order): what a
// catch still alive in your trap does to you is what it is and how you came to
// it (its close defense against your guard), never a roll. Real game
// (sim-harness): checkTraps and the trap's own catch, health read off the bearer.
// PREPARED: one trap ready to close, one kind on its ground, the bearer's state.
// Usage: node scripts/godpath/test-trap-alive.js [seed]
'use strict';
const path = require('path');
const { loadGame, setupGame, quietLog } = require(path.join(__dirname, '..', 'sim-harness.js'));
let pass = 0, fail = 0;
const ok = (name, cond, extra) => { if (cond) { pass++; console.log('ok - ' + name); } else { fail++; console.log('FAIL - ' + name + (extra ? ' :: ' + extra : '')); } };

(async () => {
  const { Game: G } = await loadGame({ seed: Number(process.argv[2]) || 7 });
  await quietLog(() => setupGame(G, 'Columbus, Ohio'));
  const s = G.state.scholar, tiles = G.map.tiles, T = tiles[2][2], R = Math.random;
  G.state.otherVillages = []; s.insideHaven = false;
  G.villagerCompetence = () => 1; G.vpOf(G.villagerId).personality = { temperament: 'steady' };
  G.season = () => ({ id: 'summer' });
  const said = []; const say0 = G.say; G.say = function (m) { said.push(String(m)); return say0.apply(this, arguments); };
  let bonus = 0, party = []; G.weaponBonus = () => bonus; G.partyMembers = () => party;
  const meet = async (trap, animal, o) => {
    o = o || {};
    for (const row of tiles) for (const t of row) { t.traps = []; t.nets = []; t.trapShy = {}; t.wildlife = {}; }
    Object.assign(s, { inventory: [], health: 100, energy: 90, kcal: 2000, poisons: [], equipped: {} }, o.s || {}); G.cureStatus('scholar', 'poison', 'test');
    bonus = o.bonus || 0; party = o.party || [];
    G.state.codex.recipes[trap] = { level: o.level || 1 };
    T.wildlife = { [animal]: 2 }; T.traps = [{ recipeId: trap, setDay: s.day - 1, uses: 5, mx: 4, my: 4, near: 1 }];
    said.length = 0; let draws = 0; const h0 = s.health, own = G.trapMeet;
    // draws at the meeting itself (a big carcass left on the ground draws for its place in the grass)
    G.trapMeet = function () { Math.random = () => { draws++; return R(); }; try { return own.apply(this, arguments); } finally { Math.random = R; } };
    try { await quietLog(() => G.checkTraps()); } finally { G.trapMeet = own; }
    s.day++;
    return { lost: h0 - s.health, text: said.join(' '), draws, caught: T.wildlife[animal] === 1, sick: G.hasStatus ? !!G.hasStatus('scholar', 'poison') : (s.poisons || []).length > 0 };
  };

  // ---- the boar in the pit ----
  const down = await meet('pit_trap', 'wild_boar');
  ok('climb down to a live boar and it opens you up, with the cause said and no draw', down.caught && down.lost >= 10 && down.draws === 0 && /climb down/.test(down.text) && /alone and unarmed/.test(down.text) && /tusk/.test(down.text) && /from above next time/i.test(down.text), JSON.stringify(down));
  const above = await meet('pit_trap', 'wild_boar', { level: 3, bonus: 20 });
  ok('know the pit and bring a weapon: finished from above, not a scratch', above.caught && above.lost === 0 && above.draws === 0 && /from above, like the recipe says/.test(above.text), JSON.stringify(above));
  const same = await meet('pit_trap', 'wild_boar');
  ok('the same boar met the same way costs the same', same.lost === down.lost, [down.lost, same.lost].join());
  const worn = await meet('pit_trap', 'wild_boar', { level: 3, bonus: 20, s: { energy: 10 } });
  ok('know it but worn out, and it reaches you', worn.lost > 0 && worn.lost < down.lost && /but you are alone and worn out/.test(worn.text), JSON.stringify(worn));
  const starved = await meet('pit_trap', 'wild_boar', { level: 3, bonus: 20, s: { kcal: 100 } });
  ok('an empty belly slows you as much, and is said as hunger', starved.lost === worn.lost && /but you are alone and hungry/.test(starved.text), JSON.stringify([worn.lost, starved]));
  const bled = await meet('pit_trap', 'wild_boar', { level: 3, bonus: 20, s: { health: 40 } });
  ok('already hurt tells against you too', bled.lost > 0 && /already hurt/.test(bled.text), JSON.stringify(bled));
  const pair = await meet('pit_trap', 'wild_boar', { party: ['x'] });
  ok('somebody with you makes it lighter', pair.lost < down.lost && !/alone/.test(pair.text), [pair.lost, down.lost].join());
  const buck = await meet('pit_trap', 'white_tailed_deer');
  ok('any animal that fights back does, not only the boar: a deer\'s antlers', buck.lost > 0 && /antler/i.test(buck.text) && buck.lost < down.lost, JSON.stringify(buck));

  // ---- the snake in the box ----
  const reach = await meet('box_trap', 'timber_rattlesnake');
  ok('reach in on a rattlesnake: bitten, and really poisoned', reach.lost >= 10 && reach.draws === 0 && /venom is in/.test(reach.text) && (s.poisons || []).length > 0, JSON.stringify([reach, s.poisons]));
  const pin = await meet('box_trap', 'timber_rattlesnake', { level: 3 });
  ok('pin it as the recipe says: no bite, no venom', pin.lost === 0 && /forked stick/.test(pin.text) && !(s.poisons || []).length, JSON.stringify(pin));
  const coon = await meet('box_trap', 'raccoon');
  ok('control: a raccoon has no answer, so nothing is said or lost', coon.caught && coon.lost === 0 && !/is alive in/.test(coon.text), JSON.stringify(coon));
  const poss = await meet('box_trap', 'opossum');
  ok('small teeth are not worth a line', poss.caught && poss.lost === 0 && !/is alive in/.test(poss.text), JSON.stringify(poss));

  // ---- the turtle, and a trap that kills ----
  const turtle = await meet('fish_weir', 'snapping_turtle');
  ok('a snapping turtle in the weir has your fingers, as the recipe warns', turtle.lost > 0 && /into the weir/.test(turtle.text), JSON.stringify(turtle));
  const crushed = await meet('deadfall', 'white_tailed_deer');
  ok('control: a deadfall kills, so the same deer costs nothing', crushed.caught && crushed.lost === 0 && !/is alive in/.test(crushed.text), JSON.stringify(crushed));

  // ---- what you wake to, and what it says killed you ----
  await meet('pit_trap', 'wild_boar');
  const told = (G.state.nightWord.items || []).filter(i => i.kind === 'trap');
  ok('at first light the boar is told first, before the weight of it', told.length > 1 && /is alive in the pit trap/.test(told[0].text) && told[0].mine, JSON.stringify(told));
  const at = [G.map.px, G.map.py]; G.map.px = 2; G.map.py = 2;
  const rites = []; const die0 = G.bearerDies; G.bearerDies = function (c) { rites.push(c); this.over = true; };
  const care = { trapMeet: G.trapMeet }; G.trapMeet = function (r, a) { this.state.scholar.health = 12; return care.trapMeet.call(this, r, a); };
  const cheat0 = G.maybeCheatDeath; G.maybeCheatDeath = () => false;
  T.wildlife = { wild_boar: 3 }; T.trapShy = {}; T.traps = [{ recipeId: 'pit_trap', setDay: s.day - 1, uses: 5, mx: 4, my: 4, near: 1 }]; G.state.codex.recipes.pit_trap = { level: 1 };
  Object.assign(s, { health: 100, kcal: 2000, hydration: 90, energy: 90 }); G.simEcology = () => {};
  await quietLog(() => G.endDay());
  G.trapMeet = care.trapMeet; G.bearerDies = die0; G.maybeCheatDeath = cheat0; G.over = false; s.health = 100; [G.map.px, G.map.py] = at;
  ok('killed by a boar in your own pit, you did not die of hunger', rites[0] === 'injuries', JSON.stringify(rites));

  // ---- failing control: without the meeting, the careless climb is free ----
  const meet0 = G.trapMeet; G.trapMeet = () => null;
  const free = await meet('pit_trap', 'wild_boar'); G.trapMeet = meet0;
  ok('failing control: take the meeting out and the boar costs nothing', free.caught && free.lost === 0, JSON.stringify(free));

  console.log(`${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
