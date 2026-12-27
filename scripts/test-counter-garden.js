#!/usr/bin/env node
// The counter and the garden in the play loop (ledger C14). Steve 2026-12-15:
// "We can't get away from having actual items that add weight and go in an
// inventory, to be processed back at home. Food should be one of the biggest
// limiters to success and survival of a haven."
// Proves on the real engine:
// - every choice the classic counter offers (app.js's data-stash-* handlers)
//   has the same engine call in Game.counterDo, so nothing is dropped;
// - an unknown bag on the counter offers sort/test/nibble/rush/watch, and a
//   press changes the counter;
// - a carcass carried home is cleaned at the counter into meat;
// - the garden's choices are the classic panel's, gated the same way: a new
//   bed, sowing refused with its reason until you hold seed stock, then sown.
// Usage: node scripts/test-counter-garden.js [seed]
'use strict';
const fs = require('fs');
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

  // 1. Parity with the classic counter, by source.
  const app = fs.readFileSync(path.join(ROOT, 'src', 'js', 'app.js'), 'utf8').replace(/\r\n/g, '\n');
  const a = app.indexOf('// PREP STASH: the kitchen counter.');
  const b = app.indexOf("slot.querySelectorAll('[data-equip-w]')", a);
  const classic = [...new Set([...app.slice(a, b).matchAll(/\[data-stash-([a-z]+)\]/g)].map(m => m[1]))];
  const RENAMED = { experiment: 'nibble', food: 'packfood' };
  const jsrc = fs.readFileSync(path.join(ROOT, 'src', 'js', 'journeys.js'), 'utf8');
  const doSrc = jsrc.slice(jsrc.indexOf('counterDo(verb, i, vid) {'), jsrc.indexOf('// Walk on: one leg'));
  const missing = classic.filter(v => !new RegExp(`case '${RENAMED[v] || v}':`).test(doSrc));
  ok('every classic counter choice has its engine call in counterDo', a > 0 && b > a && classic.length >= 20 && !missing.length, `classic ${classic.length}; missing ${missing.join(', ')}`);

  const { Game } = await loadGame({ seed });
  await quietLog(() => setupGame(Game, 'Columbus, Ohio'));
  const s = Game.state.scholar;
  ok('at Haven the counter is reachable', Game.atCamp());

  // 2. An unknown bag: the testing choices, and a press changes the counter.
  const plant = (Game.data.plants || []).find(p => ['berries', 'shoots', 'roots'].includes(p.form) && p.caloriesPerUnit && p.edibility !== 'toxic');
  const lump = { name: 'unknown berries', lump: { [plant.id]: 3 }, units: 3, kcalEach: 0, foodKind: 'plant', foodState: 'unknown', spoilDay: s.day + 5 };
  Game.prepStash().push(lump);
  const c1 = Game.counterOptions();
  const verbs = (c1 && c1.options || []).map(o => o.verb);
  ok('an unknown bag offers test, nibble, rush and watch', c1 && c1.item === lump && ['test', 'nibble', 'rush', 'watch'].every(v => verbs.includes(v)), JSON.stringify(verbs));
  const before = JSON.stringify(Game.prepStash().map(i => [i.name, i.units, i.lump]));
  await quietLog(() => Game.counterDo('test', c1.idx));
  ok('testing it changes the counter', JSON.stringify(Game.prepStash().map(i => [i.name, i.units, i.lump])) !== before);

  // 3. A carcass carried home: cleaned at the counter into meat.
  Game.prepStash().length = 0;
  // The bearer's own cleaning: the counter is left to them (with a skilled
  // resident free, Haven's hands clean it at the turn of the part instead;
  // scripts/godpath/test-counter-hands.js, 2026-12-17).
  Game.counterDo('hands', 'off');
  const animal = (Game.data.animals || []).find(x => x.calories > 1000) || Game.data.animals[0];
  const carcass = Game.foodCarcass(animal, animal.calories, s.day);
  Game.prepStash().push(carcass);
  if (Game.hasCuttingTool && !Game.hasCuttingTool()) s.inventory.push({ id: 'knife', itemId: 'knife', name: 'Knife', units: 1, kg: 0.2, tool: true, cutting: true });
  const c2 = Game.counterOptions();
  const clean = c2 && c2.options.find(o => o.verb === 'clean' || o.verb === 'askclean');
  ok('a carcass offers cleaning', !!clean, JSON.stringify(c2 && c2.options));
  if (clean) {
    await quietLog(() => Game.counterDo(clean.verb, clean.idx, clean.vid));
    const meat = Game.prepStash().filter(i => i && i.foodKind === 'meat' && i.foodState !== 'carcass');
    ok('cleaning turns it into meat on the counter', meat.length > 0 && !Game.prepStash().some(i => i && i.foodState === 'carcass'), JSON.stringify(Game.prepStash().map(i => [i.name, i.foodState])));
    const c3 = Game.counterOptions();
    const v3 = (c3 && c3.options || []).map(o => o.verb);
    ok('meat offers cooking and smoking (gated on a fire)', v3.includes('cook') && v3.includes('smoke'), JSON.stringify(c3 && c3.options));
  }

  // 4. The garden.
  if (s.insideHaven) Game.gardenDo('outside');
  const g0 = Game.gardenChoices();
  const make = g0 && g0.choices.find(c => c.id === 'make');
  ok('the garden offers a new bed', !!make && make.ok, JSON.stringify(g0 && g0.choices));
  s.kcal = Math.max(s.kcal || 0, 1500);
  await quietLog(() => Game.gardenDo('make'));
  // A seed packet is seed (bc4f48aa91, 2026-12-27) and some bearers start with
  // one, so it is put away for the scene of somebody with none.
  const packet = { id: 'seed_packet', itemId: 'seed_packet', name: 'Seed packet', units: 1 };
  s.inventory = s.inventory.filter(i => (i.itemId || i.id) !== 'seed_packet');
  s.inventory.push(packet);
  const gp = Game.gardenChoices(), psow = gp.choices.find(c => c.id === 'sow');
  ok('a seed packet in the pack is seed: sowing is open', gp.status.count === 1 && !!psow && psow.ok, JSON.stringify(gp.choices));
  s.inventory.splice(s.inventory.indexOf(packet), 1);
  const g1 = Game.gardenChoices();
  const sow = g1.choices.find(c => c.id === 'sow');
  ok('a bed is made; sowing without seed stock is refused with its reason', g1.status.count === 1 && sow && !sow.ok && /seed/i.test(sow.reason), JSON.stringify(g1.choices));
  // Seed stock: two units of a plant you know.
  (Game.state.codex = Game.state.codex || {}).plants = Game.state.codex.plants || {};
  Game.state.codex.plants[plant.id] = Object.assign({}, Game.state.codex.plants[plant.id], { level: 2 });
  s.inventory.push({ name: plant.name, plantId: plant.id, units: 2, kcalEach: plant.caloriesPerUnit || 50, foodKind: 'plant', foodState: 'fresh', spoilDay: s.day + 5 });
  // A quicker crop held too: the list leads with it (shoots ~30 days, berries ~180).
  // Held slowest first in the pack (unshift: the berry bush ends up ahead of the shoot), so only a sorted list passes.
  const edible = (Game.data.plants || []).filter(p => p.caloriesPerUnit && p.edibility !== 'toxic' && p.id !== plant.id);
  for (const extra of [edible.find(p => p.form === 'shoots'), edible.find(p => p.form === 'berries')].filter(Boolean)) {
    Game.state.codex.plants[extra.id] = Object.assign({}, Game.state.codex.plants[extra.id], { level: 2 });
    s.inventory.unshift({ name: extra.name, plantId: extra.id, units: 2, kcalEach: extra.caloriesPerUnit, foodKind: 'plant', foodState: 'fresh', spoilDay: s.day + 5 });
  }
  // Since the wild strips long open crops (ef47c6e87c) the slow seeds give
  // nothing and sort last by either rule; a crop as quick as the shoot that
  // gives less (stinging nettle, 35 days like dandelion), held ahead of it,
  // keeps the order by food per bed-day distinguishable from pack order.
  {
    const nettle = (Game.data.plants || []).find(p => p.id === 'stinging_nettle');
    if (nettle && nettle.id !== plant.id) {
      Game.state.codex.plants[nettle.id] = Object.assign({}, Game.state.codex.plants[nettle.id], { level: 2 });
      s.inventory.unshift({ name: nettle.name, plantId: nettle.id, units: 2, kcalEach: nettle.caloriesPerUnit, foodKind: 'plant', foodState: 'fresh', spoilDay: s.day + 5 });
    }
  }
  const g2 = Game.gardenChoices();
  ok('holding seed stock, sowing opens with the seeds you hold', g2.choices.find(c => c.id === 'sow' && c.ok) && g2.seeds.some(o => o.pid === plant.id), JSON.stringify(g2.seeds));
  // Garden revamp (2026-12-15): the seeds are offered by what a bed gives
  // per day over the next season (known plants), each saying the day it
  // ripens and, when known, what a harvest gives. (Was: quickest first.)
  const per = g2.seeds.map(o => o.perDay);
  ok('the seeds are offered most food per bed-day first, each with its ripening day and harvest', g2.seeds.length >= 2 && per.every((d, k) => !k || (per[k - 1] ?? -1) >= (d ?? -1)) && per[0] > per[per.length - 1]
    && g2.seeds.every(o => o.ripeDay === (Game.state.scholar.day || 0) + o.growthDays && (o.guided ? o.kcalHarvest == null
      // DESIGN CHANGED (ef47c6e87c, Steve's season answer: the wild takes an
      // open crop): a crop that stands half a year or more in an open bed is
      // stripped by the wild before it ripens, so its honest harvest can be 0;
      // it then gives nothing a day and is never offered ahead of food.
      : (o.kcalHarvest === Game.gardenExpectedUnits(o.pid, Game.villagerId, o.growthDays) * Math.max(0, (Game.data.plants.find(p => p.id === o.pid) || {}).caloriesPerUnit || 0) && (o.kcalHarvest > 0 || o.perDay === 0))))
    && g2.seeds[0].kcalHarvest > 0, JSON.stringify(g2.seeds.map(o => [o.pid, o.growthDays, o.perDay, o.kcalHarvest, o.ripeDay, o.units, o.guided])));
  await quietLog(() => Game.gardenDo('seed', plant.id));
  ok('sown: the bed grows something', Game.gardenChoices().status.live === 1, JSON.stringify(Game.gardenChoices().status));

  // 5. The way back in, and a caretaker. Outside the hall the pantry is out
  // of reach (havenStoresAccess); the play loop has no door, so the garden
  // offers the way back. A crop outlives days away only with a caretaker.
  const g3 = Game.gardenChoices();
  ok('outside at the beds, the garden offers the way back into the hall', !s.insideHaven && g3.choices.some(c => c.id === 'inside' && c.ok), JSON.stringify(g3.choices.map(c => c.id)));
  await quietLog(() => Game.gardenDo('inside'));
  ok('back inside: the hall and its stores are in reach again', s.insideHaven === true && Game.havenStoresAccess() !== 'none', JSON.stringify({ inside: s.insideHaven, access: Game.havenStoresAccess() }));
  // People are out working by day; a caretaker is asked from those at Haven.
  // Garden revamp: with beds and nobody named, a resident may already have
  // taken the garden up as their own work (gardenVolunteer).
  let g4 = Game.gardenChoices();
  if (g4.keeper) ok('a resident took up the garden on their own, and the card names them', (Game.state.village.roster || []).includes(g4.keeper) && g4.choices.some(c => c.id === 'keeper' && c.ok && c.label.includes(Game.displayName(g4.keeper))), JSON.stringify({ keeper: g4.keeper }));
  let kc = g4.choices.find(c => c.id === 'keeper');
  if (kc && !kc.ok) {
    ok('with everyone out working, asking a caretaker is refused with its reason', /Nobody at Haven/.test(kc.reason), JSON.stringify(kc));
    await quietLog(() => Game.fireEvening());
    g4 = Game.gardenChoices();
    kc = g4.choices.find(c => c.id === 'keeper');
  }
  // Villagers work the tiles around Haven till night (seed 42: nobody home
  // at dusk either); then the refusal above is the honest answer.
  if (kc && !kc.ok && /Nobody at Haven/.test(kc.reason)) ok('a caretaker (skipped: nobody home at dusk on this seed; refused with its reason)', true);
  else ok('at Haven with people home, a caretaker can be asked (or one already keeps it)', !!kc && kc.ok && (g4.keepers.length > 0 || !!g4.keeper), JSON.stringify({ kc, keepers: g4.keepers.length, keeper: g4.keeper, part: Game.dayPart }));
  if (kc && g4.keepers.length) {
    const who = g4.keepers[0].vid;
    await quietLog(() => Game.gardenDo('keeper', who));
    ok('the caretaker is set and named on the garden', Game.gardenChoices().keeper === who && Game.state.village.gardenKeeper === who);
  }

  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
