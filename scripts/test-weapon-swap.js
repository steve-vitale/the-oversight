#!/usr/bin/env node
// Weapon swap in fights (Steve 2026-12-15: "Obviously allow weapon swapping
// in fights"). Proves on the real engine: a bearer holding an empty bow can
// put it down and fight with fists, or draw a weapon from the pack; the
// swap is free (no move, no action) and only on your turn; with a melee and
// a ranged weapon worn you can choose the bow; the choice lasts the fight.
// Usage: node scripts/test-weapon-swap.js [seed]
const path = require('path');
const ROOT = path.join(__dirname, '..');
const { loadGame, setupGame, quietLog } = require(path.join(ROOT, 'scripts', 'sim-harness.js'));

let pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; console.log('ok - ' + name); }
  else { fail++; console.log('FAIL - ' + name + (extra ? ' :: ' + extra : '')); }
}

(async () => {
  const seed = Number(process.argv[2]) || 7;
  const { Game } = await loadGame({ seed });
  await quietLog(() => setupGame(Game, 'Columbus, Ohio'));
  const s = Game.state.scholar;
  ok('swap is part of the engine', typeof Game.tbSwapWeapon === 'function' && typeof Game.weaponChoices === 'function');

  // Off Haven, so a fight is a plain field fight.
  for (const [dx, dy] of [[0, -1], [1, 0], [-1, 0], [0, 1]]) {
    const x = Game.map.px + dx, y = Game.map.py + dy;
    if (Game.tileAt(x, y) && !Game.isSafeTile(x, y)) { await quietLog(() => Game.travelTo(x, y)); break; }
  }
  const def = (id) => Game.data.items.find(i => i.id === id);
  const carry = (id) => s.inventory.push({ itemId: id, name: def(id).name, units: 1, kcalEach: 0, kg: 0.5 });
  // An empty bow worn, a knife in the pack, no arrows anywhere.
  s.equipped = {};
  s.inventory = (s.inventory || []).filter(i => !['arrow', 'stone', 'bolt'].includes(i.material || i.itemId || i.id) && !(def(i.itemId || i.id) || {}).weapon);
  carry('crude_bow');
  await quietLog(() => Game.equip(s.inventory.length - 1, 'ranged'));
  carry('stone_knife');
  s.health = Game.maxHealth ? Game.maxHealth() : 100;

  const begin = async (id) => {
    let m; while ((m = Game.playerMonster())) Game.removeWorldMonster(m);
    Game.spawnWorldMonster({ id }, Game.map.px, Game.map.py, { mx: 4, my: 3 });
    s.mx = 4; s.my = 4;
    await quietLog(() => Game.startCombat(id, { unaware: true }));
    const p = Game.tbFighter('p');
    const mon = Game.tbfight.fighters.find(f => f.kind === 'monster');
    mon.mx = p.mx; mon.my = p.my - 1; // beside you
    return { p, mon };
  };
  let { p, mon } = await begin('nevermore');
  ok('in hand: the empty bow', Game.equippedWeapon().name === def('crude_bow').name && Game.ammoCount('arrow') === 0);
  const ch = Game.weaponChoices();
  ok('choices: fists, the worn bow (no arrows), the knife in the pack',
    ch.some(c => c.key === 'hands' && c.ready) && ch.some(c => c.key === 'ranged' && c.held && !c.ready) && ch.some(c => c.from === 'pack' && /knife/i.test(c.name) && c.ready), JSON.stringify(ch));

  const hp0 = mon.hp, mv0 = p.moveLeft, acted0 = !!p.acted;
  await quietLog(() => Game.tbPlayerStrike(mon.key));
  ok('the empty bow cannot strike', mon.hp === hp0 && !p.acted);
  const sw = await quietLog(() => Game.tbSwapWeapon('hands'));
  ok('fists up: free, no move or action spent', sw && Game.equippedWeapon().unarmed && p.moveLeft === mv0 && !!p.acted === acted0);
  ok('the bow is still worn', !!(s.equipped.ranged && s.equipped.ranged.itemId === 'crude_bow'));
  await quietLog(() => Game.tbPlayerStrike(mon.key));
  ok('fists strike', p.acted || mon.hp < hp0, `hp ${hp0}->${mon.hp}`);

  // Not on its turn. 2026-12-22 (w11): a swap to a weapon with no ammo is
  // refused on any turn now, so the bow gets arrows here and only the turn
  // rule can refuse it (control: the same loaded swap on your own turn).
  const arrows = { itemId: 'arrow', material: 'arrow', name: 'Arrow', units: 5, kcalEach: 0, kg: 0.05 };
  s.inventory.push(arrows);
  ok('the bow is loaded for this check', Game.weaponChoices().some(c => c.key === 'ranged' && c.ready));
  const myTurn = Game.tbfight.turnIdx;
  Game.tbfight.turnIdx = Game.tbfight.order.indexOf(mon.key);
  const refused = await quietLog(() => Game.tbSwapWeapon('ranged'));
  ok('no swapping on its turn', !refused && Game.equippedWeapon().unarmed);
  Game.tbfight.turnIdx = myTurn;
  const mine = await quietLog(() => Game.tbSwapWeapon('ranged'));
  ok('control: the same loaded swap on your own turn goes through', mine && Game.equippedWeapon().name === def('crude_bow').name);
  s.inventory = s.inventory.filter(i => i !== arrows);
  await quietLog(() => Game.tbEnd('fled'));
  ok('after the fight, the worn weapon is in hand again', Game.equippedWeapon().name === def('crude_bow').name);

  // Draw from the pack.
  ({ p, mon } = await begin('nevermore'));
  const knifeKey = Game.weaponChoices().find(c => c.from === 'pack').key;
  await quietLog(() => Game.tbSwapWeapon(knifeKey));
  ok('drawn from the pack: the knife is in hand and worn', /knife/i.test(Game.equippedWeapon().name) && s.equipped.melee && s.equipped.melee.itemId === 'stone_knife');
  ok('the knife left the pack', !s.inventory.some(i => (i.itemId || i.id) === 'stone_knife'));
  await quietLog(() => Game.tbEnd('fled'));

  // Both worn: melee comes first, the bow is a choice.
  s.inventory.push({ itemId: 'arrow', material: 'arrow', name: 'Arrow', units: 5, kcalEach: 0, kg: 0.05 });
  ({ p, mon } = await begin('nevermore'));
  ok('both worn: the melee weapon is in hand first', /knife/i.test(Game.equippedWeapon().name));
  await quietLog(() => Game.tbSwapWeapon('ranged'));
  ok('switch to the bow', Game.equippedWeapon().name === def('crude_bow').name && Game.equippedWeapon().range === def('crude_bow').weapon.range);
  await quietLog(() => Game.tbEnd('fled'));

  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
