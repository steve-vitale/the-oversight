#!/usr/bin/env node
// The body's own ledgers stay inside their limits (w14, 2026-12-18). The
// broken-build search's detector caught three, and each is reproduced here on
// the real engine:
// - a field cost (the forage sweep, a thorn scratch, a cupboard pried open)
//   spends what the belly holds and stops at empty: a patch worked at 10 kcal
//   used to leave the bar at -50 (the search saw -17 after fieldDo:patch).
//   Control: on a fed belly the sweep still costs its kcal;
// - letting Survivor go (+10 max health) through the real replace path holds
//   health to the new maximum: it used to read 110 of 100. Control: while
//   Survivor is held, 110 stands;
// - letting Deep Reserves go (the belly's cap x5) keeps the food already in
//   the belly (Steve: "go for realism without eing annoying"; the lead's call
//   2026-12-18): nothing is burned away, the over-cap kcal are said aloud,
//   metabolism burns them down, and no meal adds to a belly while it is over
//   its cap (it used to read 12,000 kcal on a 2,400 cap and keep eating).
//   Controls: under the cap a meal still adds; while Deep Reserves is held,
//   12,000 stands; gaining an ability (no cap lost) never trims a body.
// - caps that fall outside the ability set: a bonded Come Home relic (+10 max
//   health) unequipped stays in the pack and keeps its +10 (no overflow);
//   Molt, by hand or cheating death, heals to the maximum of the skin that
//   wears nothing (it read 110 of 100); a relic gone by any other road is
//   settled at the next action. No status and no feast surge moves a cap,
//   so no buff's expiry can leave the body over one.
// Usage: node scripts/test-food-body-caps.js [seed]
'use strict';
const path = require('path');
const H = require(path.join(__dirname, 'sim-harness.js'));
const K = require(path.join(__dirname, 'godpath', 'lib.js'));

const seed = Number(process.argv[2] || 9601);
const R = K.reporter('food-body-caps');
const FILL = ['purify', 'lifeline', 'the_touch', 'mending_hands', 'translator', 'rage'];

async function fresh() {
  const { Game } = await H.quietLog(() => H.loadGame({ seed }));
  await H.quietLog(() => H.setupGame(Game, 'Columbus, Ohio'));
  K.openSlots(Game, 6);
  return Game;
}
// Fill the slots, then take a level-up offer that replaces `out` (the real
// chooseAbility replace path a player walks).
function replace(G, out) {
  const s = G.state.scholar;
  for (let i = 0; s.abilities.length < G.abilitySlots() && i < FILL.length; i++) K.giveAbility(G, FILL[i], { force: true });
  s.abilityChoices = [{ id: 'battlefield_grace', name: 'Battlefield Grace', description: 'test offer', src: 'level_up:test' }];
  G.chooseAbility('battlefield_grace', out);
  return !K.abilityIds(G).includes(out);
}
// A plant cell on a walkable tile: stand on it and work it, as fieldDo patch does.
function workPatch(G, kcal) {
  const s = G.state.scholar;
  for (let ty = 0; ty < 9; ty++) for (let tx = 0; tx < 9; tx++) {
    const t = G.tileAt(tx, ty);
    if (!t || /haven|creek|pond|ruin|building|cache|wetland/.test(t.type)) continue;
    const d = G.genDetail(tx, ty);
    for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) {
      if (!/^(plant|bush)$/.test(d[y][x])) continue;
      G.map.px = tx; G.map.py = ty; s.mx = x; s.my = y;
      s.kcal = kcal;
      const r = G.cellInteract(x, y);
      if (r != null) return { worked: true, kcal: s.kcal };
    }
  }
  return { worked: false, kcal: s.kcal };
}

(async () => {
  R.section('field costs stop at empty');
  {
    const G = await fresh();
    const lean = workPatch(G, 10);
    R.ok('a plant patch is worked on the real engine', lean.worked);
    R.ok('working it at 10 kcal leaves the belly at 0, not below', lean.kcal >= 0, 'kcal ' + lean.kcal);
  }
  {
    const G = await fresh();
    const fed = workPatch(G, 1500);
    R.ok('control: on a fed belly the sweep still costs its kcal', fed.worked && fed.kcal <= 1500 - 60, 'kcal ' + fed.kcal);
  }

  R.section('health holds to the maximum it has');
  {
    const G = await fresh(), s = G.state.scholar;
    K.giveAbility(G, 'survivor', { force: true });
    s.health = G.maxHealth();
    G.recomputeActiveSynergies();
    R.ok('control: with Survivor held, health stands at 110 of 110', s.health === 110 && G.maxHealth() === 110, s.health + '/' + G.maxHealth());
    R.ok('Survivor is let go through the real replace path', replace(G, 'survivor'));
    R.ok('health is held to the new maximum (100)', s.health <= G.maxHealth() && G.maxHealth() === 100, s.health + '/' + G.maxHealth());
  }

  R.section('the belly keeps what it holds; no meal adds past the cap');
  {
    const G = await fresh(), s = G.state.scholar;
    K.giveAbility(G, 'deep_reserves', { force: true });
    s.kcal = G.kcalCap();
    const held = s.kcal;
    G.recomputeActiveSynergies();
    R.ok('control: with Deep Reserves held, the belly keeps its banked 12,000', held >= 12000 && s.kcal === held, s.kcal + '/' + G.kcalCap());
    const says = K.captureSays(G);
    R.ok('Deep Reserves is let go through the real replace path', replace(G, 'deep_reserves'));
    R.ok('the cap fell and the food in the belly stays (nothing burned away)', G.kcalCap() < held && s.kcal === held, s.kcal + '/' + G.kcalCap());
    R.ok('and the over-cap food is said aloud', says.some(m => /still holds [\d,]+ over that/.test(m)));
    s.inventory.push({ id: 'caps-rations', name: 'Rations', units: 4, kcalEach: 500, spoilDay: 9999 });
    const before = s.kcal;
    G.eat();
    const idx = s.inventory.findIndex(i => i.id === 'caps-rations');
    if (idx >= 0) G.eatOne(idx);
    R.ok('no meal adds to a belly over its cap, and none burns it down (eat and eat-one)', s.kcal === before, before + ' -> ' + s.kcal);
    R.ok('...and the rations are still in the pack', idx >= 0 && s.inventory[idx].units === 4);
    G.prepStash().push({ id: 'caps-cake', name: 'Seed cake', units: 1, kcalEach: 400, foodState: 'cooked', spoilDay: 9999 });
    const preBite = s.kcal;
    G.eatStashOne(G.prepStash().length - 1);
    R.ok('a bite off the counter (no full-check of its own) adds nothing past the cap either', s.kcal === preBite, preBite + ' -> ' + s.kcal);
    const pre = s.kcal;
    await H.quietLog(() => G.endDay());
    R.ok('metabolism burns the excess down', s.kcal < pre, pre + ' -> ' + s.kcal);
  }
  {
    const G = await fresh(), s = G.state.scholar;
    s.kcal = 1000;
    s.inventory.push({ id: 'caps-rations', name: 'Rations', units: 4, kcalEach: 500, spoilDay: 9999 });
    G.eat();
    R.ok('control: under the cap a meal still adds, up to the cap', s.kcal > 1000 && s.kcal <= G.kcalCap(), '1000 -> ' + s.kcal + '/' + G.kcalCap());
    s.kcal = 1000;
    G.prepStash().push({ id: 'caps-cake', name: 'Seed cake', units: 1, kcalEach: 400, foodState: 'cooked', spoilDay: 9999 });
    G.eatStashOne(G.prepStash().length - 1);
    R.ok('control: under the cap a bite off the counter adds its 400', s.kcal === 1400, '1000 -> ' + s.kcal);
  }
  {
    // Only a cap that shrank holds the body down: taking an ability (no cap
    // lost) leaves a belly already past its cap, and health past its max, as
    // they were (a feast, a god's table and the tests' own set-ups do this).
    const G = await fresh(), s = G.state.scholar;
    G.recomputeActiveSynergies();
    s.kcal = 5000; s.health = 130;
    K.giveAbility(G, 'purify', { force: true });
    G.recomputeActiveSynergies();
    R.ok('control: gaining an ability leaves 5,000 kcal and 130 health untouched', s.kcal === 5000 && s.health === 130, s.kcal + ' kcal, ' + s.health + ' hp');
  }
  R.section('caps that fall outside the ability set');
  // A bonded relic with the Come Home enhancement is +10 max health, worn or
  // in the pack (modifiers.js collectModifiers reads both).
  const relic = () => ({ itemId: 'porch_photo', name: 'Porch-light photo', units: 1, bonded: true, bond: 5, enhancements: ['come_home'], accessory: true });
  const wear = async () => {
    const G = await fresh(), s = G.state.scholar;
    s.equipped = s.equipped || {};
    s.equipped.acc1 = relic();
    G.tickAction(1);
    s.health = G.maxHealth();
    return G;
  };
  {
    const G = await wear(), s = G.state.scholar;
    R.ok('control: a worn Come Home relic is 110 max health', G.maxHealth() === 110 && s.health === 110, s.health + '/' + G.maxHealth());
    G.unequip('acc1');
    R.ok('unequipped, it rides in the pack and keeps the +10: no overflow', G.maxHealth() === 110 && s.health <= G.maxHealth(), s.health + '/' + G.maxHealth());
  }
  {
    const G = await wear(), s = G.state.scholar;
    K.giveAbility(G, 'molt', { force: true });
    G.tickAction(1);
    s.health = 50;
    const says = K.captureSays(G);
    G.useAbility('molt', 'shed_skin');
    R.ok('Molt (the camp action) leaves the relic in the old skin: whole means 100 of 100', s.health === 100 && G.maxHealth() === 100, s.health + '/' + G.maxHealth());
    R.ok('...healed to it directly, not overfilled to 110 and settled after', !says.some(m => /Your body settles/.test(m)), JSON.stringify(says.filter(m => /settles/.test(m))));
  }
  {
    const G = await wear(), s = G.state.scholar;
    K.giveAbility(G, 'molt', { force: true });
    G.tickAction(1);
    s.health = 0;
    const says = K.captureSays(G);
    const cheated = G.maybeCheatDeath('test');
    R.ok('Molt cheating death does the same: 100 of 100', cheated && s.health === 100 && G.maxHealth() === 100, s.health + '/' + G.maxHealth());
    R.ok('...healed to it directly, not overfilled and settled after', !says.some(m => /Your body settles/.test(m)), JSON.stringify(says.filter(m => /settles/.test(m))));
  }
  {
    // Any other road the relic leaves by (the Audit already recomputes; a
    // road not yet written): the next action settles it.
    const G = await wear(), s = G.state.scholar;
    delete s.equipped.acc1;
    R.ok('control: the moment a relic is gone, nothing has settled yet (110 of 100)', s.health === 110 && G.maxHealth() === 100, s.health + '/' + G.maxHealth());
    G.tickAction(1);
    R.ok('the next action holds health to the fallen maximum', s.health === 100, s.health + '/' + G.maxHealth());
  }
  {
    // A buff expiring cannot drop a cap: no status and no feast surge moves
    // max health or the belly's cap (their only sources are abilities,
    // evolutions, synergies and relics, all settled above).
    const G = await fresh(), s = G.state.scholar;
    const mh0 = G.maxHealth(), cap0 = G.kcalCap();
    const moved = [];
    const statuses = Object.keys((G.data.statusEffects || {}).statuses || require(path.join(__dirname, '..', 'src', 'data', 'statusEffects.json')).statuses);
    for (const id of statuses) {
      G.applyStatus('scholar', id, { source: 'test', silent: true });
      if (G.maxHealth() !== mh0 || G.kcalCap() !== cap0) moved.push(id);
    }
    s.kcal = G.kcalCap();
    G.grantFeastBuff({ quality: 1, surge: 1.5 });
    const feasted = G.feastedActive();
    if (G.maxHealth() !== mh0 || G.kcalCap() !== cap0) moved.push('feast');
    R.ok(statuses.length + ' statuses and the feast surge leave both caps where they were', statuses.length > 20 && feasted && !moved.length, JSON.stringify({ moved, feasted }));
  }
  R.done();
})().catch(e => { console.error(e && e.stack || e); process.exit(1); });
