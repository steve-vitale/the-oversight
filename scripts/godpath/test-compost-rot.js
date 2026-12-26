#!/usr/bin/env node
// Compost King buries what has gone bad, never a good meal (2026-12-25). It
// used to bury the first food in the pack. Rot was thrown out at dawn before
// anybody could bury it, so its holder now keeps it. The ground pays from the
// next gather on. Gathering does the burying, a villager with it carries
// Haven's rot out, and fed ground pays in the live gather, which it never did
// (only engine/forage.js read it, and the game never calls that).
// Usage: node scripts/godpath/test-compost-rot.js [seed]
'use strict';
const K = require('./lib'), T = K.reporter('compost-rot');
const seed = Number(process.argv.slice(2).find(a => /^\d+$/.test(a))) || 12;
(async () => {
  const G = await K.load({ seed }), CK = 'compost_king';
  let s; const said = [];
  const say = G.say; G.say = function (m) { said.push(String(m)); return say.apply(this, arguments); };
  const food = o => Object.assign({ name: 'Venison', kcalEach: 300, units: 2, unit: 'cut', kg: 0.3, spoilDay: 900, edible: true }, o);
  const bad = o => food(Object.assign({ name: 'Old venison', spoilDay: 30 }, o));
  function fresh(held, inv) {
    G.over = false; G.tbfight = null; K.newRun(G); s = G.state.scholar; G.state.systemArrived = true;
    s.day = 60; s.health = 90; s.kcal = 500; s.backgroundAbilities = held ? [{ id: CK, level: 1, xp: 0 }] : []; s.abilities = []; s.inventory = inv;
    delete G.playerTile().compost; said.length = 0;
  }
  const offers = () => [G.activatableAbilities().filter(a => a.id === CK || a.abilityId === CK)].flat();
  const units = n => (s.inventory.find(i => i.name === n) || {}).units || 0;

  T.section('what it buries');
  fresh(true, [food(), bad()]); const rot0 = offers();
  T.ok('it is offered when you carry something spoiled', rot0.length > 0 && rot0.every(a => a.available), JSON.stringify(rot0));
  G._activateAbilityInner(CK);
  T.ok('it takes the spoiled food and leaves the good, though the good comes first', units('Venison') === 2 && units('Old venison') === 1 && G.playerTile().compost === true, JSON.stringify(s.inventory.map(i => i.name + i.units)));
  T.ok('and says the ground gives more from now on', said.some(l => /gives more from now on/.test(l)));
  const again = G._activateAbilityInner(CK);
  T.ok('ground already fed takes no more, and the offer says so', again === false && units('Old venison') === 1 && offers().every(a => !a.available && /already fed/.test(a.why)));
  fresh(true, [food()]);
  T.ok('with nothing spoiled it buries nothing', G._activateAbilityInner(CK) === false && units('Venison') === 2 && !G.playerTile().compost);
  T.ok('and is not offered', offers().every(a => !a.available && /gone bad/.test(a.why)), JSON.stringify(offers()));
  fresh(true, [{ name: 'Rope', kcalEach: 0, units: 1, spoilDay: 1 }, bad({ bonded: true, name: 'Relic' })]);
  T.ok('gear and bonded things are never rot', G.rotToBury() === -1);

  T.section('the rot is there to bury');
  fresh(true, [food(), bad()]); const weighed = G.packWeight(); G.sweepSpoiled();
  T.ok('at dawn the holder keeps it, and hears so', units('Spoiled old venison') === 2 && said.some(l => /went bad\. You keep it/.test(l)) && !said.some(l => /flies/.test(l)), said.join('|'));
  said.length = 0; G.sweepSpoiled();
  T.ok('told once, not every dawn', !said.some(l => /You keep/.test(l)) && units('Spoiled old venison') === 2);
  T.ok('it weighs what it weighed, and holds no food at all', Math.abs(G.packWeight() - weighed) < 1e-9 && weighed >= 1.2 && s.inventory.filter(i => i.rot).every(i => !i.kcalEach && i.edible === false && !i.foodKind), G.packWeight());
  T.ok('it is marked spoiled by its name, and can\'t be given to the pantry', !!s.inventory.find(i => /^Spoiled/.test(i.name)) && !G.donateToPantry(s.inventory.findIndex(i => i.rot)) && units('Spoiled old venison') === 2);
  G.eat();
  T.ok('a meal neither eats it nor throws it out', units('Spoiled old venison') === 2 && !s.inventory.some(i => i.name === 'Venison'), said.join('|'));
  said.length = 0; G.eatOne(s.inventory.findIndex(i => i.rot));
  T.ok('and it can\'t be eaten', units('Spoiled old venison') === 2);
  s.day += 4; G.sweepSpoiled(); const four = units('Spoiled old venison'); s.day++; G.sweepSpoiled();
  T.ok('five days unburied and it is gone, not carried for good', four === 2 && !s.inventory.some(i => i.rot) && said.some(l => /shake out the spoiled old venison/.test(l)), JSON.stringify([four, said]));
  fresh(true, [bad()]); G.eat();
  T.ok('food that turns between dawns is kept by a meal too', units('Spoiled old venison') === 2);
  fresh(false, [food(), bad()]); G.sweepSpoiled();
  T.ok('control: anybody else leaves it for the flies', units('Old venison') === 0 && said.some(l => /flies/.test(l)));

  T.section('gathering does it');
  const fixed = fn => { const r = Math.random; Math.random = () => 0.5; try { return fn(); } finally { Math.random = r; } };
  const D = 'dandelion', got = () => s.inventory.reduce((n, i) => n + (i.plantId === D ? i.units || 0 : 0), 0);
  let t;
  const patch = () => { t.detail = Array.from({ length: 9 }, () => Array(9).fill('grass')); for (const [y, x] of [[3, 3], [3, 4], [4, 3], [4, 4], [5, 5]]) t.detail[y][x] = 'plant'; t.plantSpecies = Object.fromEntries(['3,3', '4,3', '3,4', '4,4', '5,5'].map(k => [k, D])); t.detailRegrow = {}; t.stock = 1000; t.vigor = 100; };
  function field(held, inv) {
    fresh(held, inv); s.insideHaven = false; s.day = 60; s.kcal = 9000; G.seasonFoodFactor = () => 1; G.curveValue = (k, d) => d; G.modTarget = (k, d) => d; G.hasItem = () => false; G.bountyFor = () => null;
    G.state.codex.plants[D] = { level: 1, identifiedDay: 1 }; G.map.px = 3; G.map.py = 3; t = G.playerTile(); t.type = 'meadow'; delete t.compost; delete t.compostOwed; G.map.mx = 4; G.map.my = 4;
  }
  const gather = () => { patch(); const b = got(); fixed(() => G.doAction('forage')); return got() - b; };
  const mods = ['seasonFoodFactor', 'curveValue', 'modTarget', 'hasItem', 'bountyFor'].map(k => [k, G[k]]);
  field(true, [G.asRot(bad())]);
  const g1 = gather(), dug = t.compost && units('Spoiled old venison') === 1, line = said.some(l => /dig the spoiled old venison in as you go/.test(l));
  T.ok('one press of gathering also buries a piece, and says so', g1 > 0 && dug && line, JSON.stringify([g1, dug, said.slice(-2)]));
  const g2 = gather(), g3 = gather();
  T.ok('from the next gather that ground gives a tenth more, to the piece', Math.abs(g2 + g3 - Math.floor(2 * g1 * 1.1 + 1e-9)) < 1e-9 && g2 > g1, JSON.stringify([g1, g2, g3]));
  T.ok('and takes no second piece', units('Spoiled old venison') === 1);
  field(true, []); const p1 = gather(), p2 = gather();
  T.ok('control: ground nobody fed gives the same again', p1 === p2 && !t.compost && p1 === g1, JSON.stringify([p1, p2]));
  field(false, [G.asRot(bad())]); G.state.codex.skills = {}; // (a day's gathering can teach the skill)
  const deed = G.noteDeed; G.noteDeed = () => null; gather(); G.noteDeed = deed;
  T.ok('control: without the skill nothing goes in', !t.compost);
  for (const [k, f] of mods) G[k] = f;

  T.section('a villager with it');
  let v, id;
  const camp = held => { fresh(false, []); v = G.state.village; id = v.roster.find(x => x !== G.villagerId && G.npcAge(x) >= 18); v.npcSkills = held ? { [id]: ['foraging'] } : {}; v.npcAbilities = {}; delete v.rotHeap; delete v.rotHeapTold; for (const row of G.map.tiles) for (const q of row) if (q) delete q.compost; v.pantry = [food({ units: 3 }), bad({ units: 6 })]; const n = G.npcNeeds(id); n.hunger = 0; G.sweepSpoiled(); };
  const fedGround = () => G.map.tiles.flat().filter(q => q && q.compost).length;
  camp(true);
  T.ok('Haven\'s spoiled food is put by for them, and is not in the pantry', v.rotHeap === 6 && v.pantry.length === 1 && v.pantryKcal === 900, JSON.stringify([v.rotHeap, v.pantryKcal]));
  // asked to forage, they work one patch a day as on a trip of their own (foodStore.js dutyFood)
  const near = () => { const h = G.state.village; for (const q of G.map.tiles.flat()) if (q) { q.stock = 50; q.maxStock = 50; q.vigor = 100; } G.dayPart = 0; h.dutyTrip = {}; h.away = {}; h.workedToday = {}; return fixed(() => G.dutyFood(id, 'gather')); };
  const day1 = near();
  T.ok('asked to forage, they dig a piece into the ground they work', !!day1 && day1.kcal > 0 && fedGround() === 1 && v.rotHeap === 5 && !!G.tileAt(day1.at.x, day1.at.y).compost, JSON.stringify([day1, fedGround(), v.rotHeap]));
  const day2 = near();
  T.ok('and the next day that ground gives them a tenth more, and takes no second piece', day2.at.x === day1.at.x && day2.at.y === day1.at.y && Math.abs(day2.kcal / day1.kcal - 1.1) < 0.01 && v.rotHeap === 5, JSON.stringify([day1.kcal, day2, v.rotHeap]));
  const trip = fed => { const q = G.tileAt(2, 2); q.stock = 50; q.maxStock = 50; q.vigor = 100; if (fed) q.compost = true; else delete q.compost; v.rotHeap = 0; return fixed(() => G.foodTripCatch(id, { role: 'gather', nx: 2, ny: 2 }, 2, 0.5)).kcal; };
  const bare = trip(false), rich = trip(true);
  T.ok('and so does a trip there', Math.abs(rich / bare - 1.1) < 0.01, JSON.stringify([bare, rich]));
  trip(false); v.rotHeap = 1; fixed(() => G.foodTripCatch(id, { role: 'gather', nx: 2, ny: 2 }, 2, 0.5));
  T.ok('which feeds the ground they walked to', G.tileAt(2, 2).compost === true && v.rotHeap === 0);
  camp(false); near();
  T.ok('control: with nobody to carry it, Haven throws it out', !v.rotHeap && !fedGround());

  T.section('what the card says');
  const card = G.data.abilities.find(a => a.id === CK).description;
  T.ok('it names spoiled food, when it pays, and that each ground takes it once', /goes bad/.test(card) && /from then on/.test(card) && /Once for each/.test(card) && /Where you gather/.test(card) && !/next season/.test(card), card);
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
