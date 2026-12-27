#!/usr/bin/env node
// test-seed-saving.js (w5 2026-12-27, agent decision, the lead's): someone who
// knows seed saving holds a little of a harvest back as dry seed, and it can be
// sown when the plant is out of season. The seed packet and the seed vaults sow
// too. Real game throughout (sim-harness): the garden duty, harvestGarden, the
// village codex, sowPlot, the crisis choice.
// Usage: node scripts/godpath/test-seed-saving.js [seed]
'use strict';
const path = require('path');
const { loadGame, setupGame, quietLog } = require(path.join(__dirname, '..', 'sim-harness.js'));
let pass = 0, fail = 0;
const ok = (name, cond, extra) => { if (cond) { pass++; console.log('ok - ' + name); } else { fail++; console.log('FAIL - ' + name + (extra ? ' :: ' + extra : '')); } };

(async () => {
  const { Game: G } = await loadGame({ seed: Number(process.argv[2]) || 7 });
  await quietLog(() => setupGame(G, 'Columbus, Ohio'));
  const s = G.state.scholar, v = G.state.village, pid = 'dandelion', crop = G.data.plants.find(p => p.id === pid);
  const say = []; const say0 = G.say; G.say = function (t) { say.push(String(t)); return say0.apply(this, arguments); };
  const people = (v.roster || []).filter(id => id !== G.villagerId), hand = people[0], plain = people[1];
  const trade = (id, occ) => { for (const r of [G.getPerson(id), (G.data.villagers || []).find(q => q.id === id)]) if (r) r.formerOccupation = occ; };
  const me0 = String((G.getPerson(G.villagerId) || {}).formerOccupation || '');
  trade(hand, 'gardener'); trade(plain, 'accountant'); trade(G.villagerId, 'accountant');
  G.state.codex.plants[pid] = { level: 1 };
  // A warm day with no cold for a season, and a cold one.
  let warm = null, cold = null;
  for (let d = 1; d < 700; d++) { if (warm == null && G.gardenPastFrost(pid, d)) warm = d; if (cold == null && G.gardenColdDay(d)) cold = d; }
  ok('the calendar has a day past the frost, and a cold day', warm != null && cold != null, JSON.stringify({ warm, cold }));
  const bed = () => { const pl = G.gardenPlots(); pl.length = 0; pl.push({ pid: null, plantedDay: 0, lastTend: 0, lastHarvest: 0, weeds: 0, dead: false }); return pl[0]; };
  const ripeBed = () => { const p = bed(); G.gardenPlant(p, pid, s.day, plain); p.growthAt = s.day; p.magicGrowth = 999; p.lastTend = s.day; return p; };
  const gardenFood = () => (v.pantry || []).reduce((t, i) => t + (i.name === 'Garden harvest' ? (i.kcalEach || 0) * (i.units || 0) : 0), 0);
  const fresh = () => { v.pantry = []; v.pantryKcal = 0; v.seedStore = {}; v.ownStores = {}; say.length = 0; };
  s.day = warm;

  // 1. Who knows it.
  ok('someone who worked with plants knows seed saving', G.knowsSeedSaving(hand));
  ok('an accountant does not', !G.knowsSeedSaving(plain) && !G.knowsSeedSaving());

  // 2. A resident's harvest: the seed comes out of the food.
  fresh(); let p = ripeBed(); ok('the bed is ripe', G.plotRipe(p, s.day));
  const units = G.gardenHarvestUnits(p), each = crop.caloriesPerUnit;
  await quietLog(() => G.resolveOneAssignment(plain, { task: 'garden' }));
  const all = gardenFood();
  ok('without the knowledge the whole harvest is food', !v.seedStore[pid] && Math.abs(all - units * each) <= 5, JSON.stringify({ all, want: units * each, store: v.seedStore }));
  fresh(); ripeBed(); const p2units = G.gardenHarvestUnits(G.gardenPlots()[0]);
  await quietLog(() => G.resolveOneAssignment(hand, { task: 'garden' }));
  ok('a knower holds 2 back', v.seedStore[pid] === 2, JSON.stringify(v.seedStore));
  ok('and the food is short by exactly those 2', Math.abs(gardenFood() - (p2units - 2) * each) <= 5, JSON.stringify({ food: gardenFood(), want: (p2units - 2) * each }));
  ok('the harvest line says so', say.some(t => /held back to dry for seed/.test(t)), say.join(' | ').slice(0, 300));
  const food0 = G.pantryKcal(), nights0 = G.pantryDaysEstimate();
  ripeBed(); await quietLog(() => G.resolveOneAssignment(hand, { task: 'garden' }));
  ok('Haven never holds more than 2 of a crop', v.seedStore[pid] === 2, JSON.stringify(v.seedStore));

  // 3. Dry seed is not food and does not spoil.
  fresh(); v.pantry = [{ name: 'Smoked fish', kcalEach: 500, units: 20, foodState: 'cooked', spoilDay: s.day + 900, safe: true, edible: true, kg: 0.2 }];
  const k = G.pantryKcal(), n = G.pantryDaysEstimate(); v.seedStore = { [pid]: 2 };
  ok('dry seed adds nothing to the pantry or its nights', G.pantryKcal() === k && G.pantryDaysEstimate() === n);
  s.day = warm + 400;
  const wild0 = G.gardenGrowsWildHere; G.gardenGrowsWildHere = () => false;
  ok('a year on it is still there to sow', (G.gardenSeedFor(plain, pid) || {}).how === 'dry', JSON.stringify(G.gardenSeedFor(plain, pid)));
  s.day = warm;

  // 4. A resident sows it out of season; without it nothing.
  fresh(); ok('no wild plant, no store: no seed', G.gardenSeedFor(hand, pid) == null);
  v.seedStore = { [pid]: 2 }; const got = G.gardenSeedFor(hand, pid);
  ok('with dry seed there is', got && got.how === 'dry', JSON.stringify(got));
  ok('and sowing takes it', G.gardenTakeSeed(hand, pid, got) === 2 && !v.seedStore[pid], JSON.stringify(v.seedStore));
  G.gardenGrowsWildHere = () => true;
  const inSeason0 = G.gardenInSeason; G.gardenInSeason = () => true; v.seedStore = { [pid]: 2 };
  ok('seed growing wild now is used first', G.gardenSeedFor(hand, pid).how === 'gathered');
  G.gardenGrowsWildHere = wild0; G.gardenInSeason = inSeason0;

  // 5. The bearer: learns it from a farming village's codex, the real way.
  const ov = { id: 'test_farm', name: 'Millbrook', x: G.map.px, y: G.map.py, trust: 20, codex: { plants: {}, recipes: {}, animals: {}, techniques: { seed_saving: { level: 1, strategy: 'farmer' } } }, knowledgeProfile: { focus: 'farmer' } };
  G.state.otherVillages = (G.state.otherVillages || []).concat([ov]);
  const kept0 = G.knowsTechnique('shell'), t0 = JSON.stringify(G.techniques());
  await quietLog(() => G.studyVillageCodex('test_farm'));
  ok("studying a farming village's codex teaches it", G.knowsSeedSaving(), JSON.stringify(G.state.codex.techniques));
  ok('and what they knew of food is kept', G.knowsTechnique('shell') === kept0 && Object.entries(JSON.parse(t0)).every(([a, b]) => !b || G.techniques()[a]));
  s.day = warm; s.insideHaven = false; const hv = G.gardenHome(); G.map.px = hv.x; G.map.py = hv.y;
  fresh(); s.inventory = []; const p5 = ripeBed(), u5 = G.gardenHarvestUnits(p5);
  await quietLog(() => G.harvestGarden());
  const packed = s.inventory.filter(i => i.plantId === pid).reduce((t, i) => t + i.units, 0) + (v.pantry || []).filter(i => i.plantId === pid).reduce((t, i) => t + (i.units || 0), 0) + (p5.pickedUnits ? G.gardenHarvestUnits(p5) : 0);
  ok('the bearer holds 2 back out of the harvest', v.seedStore[pid] === 2 && packed === u5 - 2, JSON.stringify({ store: v.seedStore, packed, u5 }));
  ok('and is told', say.some(t => /hold back 2 .* to dry for seed/.test(t)), say.join(' | ').slice(0, 300));

  // 6. The bearer sows it, and the button says whose seed it is.
  fresh(); s.inventory = []; const b6 = bed(); s.day = warm; v.seedStore = { [pid]: 2 };
  const o6 = G.sowOptions().find(o => o.pid === pid);
  ok('dry seed is offered', o6 && o6.from === 'dry' && /Haven's dry seed/.test(G.gardenSeedNote(o6, 2)), JSON.stringify(o6));
  await quietLog(() => G.sowPlot(pid));
  ok('sowing it spends it', b6.pid === pid && !v.seedStore[pid], JSON.stringify({ bed: b6.pid, store: v.seedStore }));
  // Food of the same plant in the pack: one button, and the dry seed goes first.
  { bed(); v.seedStore = { [pid]: 2 }; s.inventory = [{ name: crop.name, plantId: pid, units: 5, kcalEach: each, foodKind: 'plant', foodState: 'fresh', spoilDay: s.day + 9, safe: true, edible: true, kg: 0.1 }];
    const same = G.sowOptions().filter(o => o.pid === pid);
    ok('with that crop in the pack too: one button, the dry seed', same.length === 1 && same[0].from === 'dry', JSON.stringify(same));
    await quietLog(() => G.sowPlot(pid));
    ok('and the food in the pack is left alone', G.gardenPlots()[0].pid === pid && s.inventory.filter(i => i.plantId === pid).reduce((t, i) => t + i.units, 0) === 5 && !v.seedStore[pid]);
    s.inventory = []; bed(); }
  // A small harvest is eaten, not kept; a pack that takes part of a bed leaves the right number in it.
  ok('nothing is held back from 2 units, 1 from 3, 2 from 4', [2, 3, 4].map(n => { v.seedStore = {}; return G.gardenSeedWanted(hand, pid, n); }).join() === '0,1,2');
  { fresh(); const p = ripeBed(), all = G.gardenHarvestUnits(p), cap0 = G.pantryCapKcal, carry0 = G.canCarry; s.inventory = [];
    G.pantryCapKcal = () => 0; G.canCarry = () => false; // staged: a full pantry and a bed heavier than the pack
    const kgEach = G.foodForageItem(crop, true, 1, each, s.day).kg || 0.1, pw = G.packWeight; G.packWeight = () => G.packCapacity() - kgEach * 5.5;
    await quietLog(() => G.harvestGarden());
    G.pantryCapKcal = cap0; G.canCarry = carry0; G.packWeight = pw;
    const got = s.inventory.filter(i => i.plantId === pid).reduce((t, i) => t + i.units, 0);
    ok('part of a bed: pack, seed and what still stands add up to the bed', got > 0 && v.seedStore[pid] === 2 && got + 2 + G.gardenHarvestUnits(p) === all, JSON.stringify({ got, seed: v.seedStore, left: G.gardenHarvestUnits(p), all }));
    s.inventory = []; bed(); }
  delete G.state.codex.plants[pid]; v.seedStore = { [pid]: 2 };
  ok('seed of a plant the bearer does not know is not shown', !G.sowOptions().some(o => o.from === 'dry'));
  G.state.codex.plants[pid] = { level: 1 }; v.seedStore = {};
  // The cold rule covers it: Steve, "Garden magic is the only way to cultivate in winter."
  s.day = cold; bed(); v.seedStore = { [pid]: 2 };
  await quietLog(() => G.sowPlot(pid));
  ok('dry seed does not get round the cold', !G.gardenPlots()[0].pid && v.seedStore[pid] === 2);
  ok('for a resident either', !G.gardenSowSeasonGate(hand).ok && G.gardenSowChoice(hand) == null);

  // On one warm day, with nothing wild and only dry seed: the choice is made of
  // dry seed, and the cold rule (its answer staged as no) is what stops it.
  s.day = warm; bed(); v.seedStore = { [pid]: 2 }; G.gardenGrowsWildHere = () => false; const gate0 = G.gardenSowSeasonGate;
  // staged: they know the plant, and Haven has garden magic (without it a
  // bed must pay better than foraging, an older rule this does not touch)
  const know0 = G.villagerKnowsPlants, magic0 = G.gardenMagicAtHaven; G.villagerKnowsPlants = () => [pid]; G.gardenMagicAtHaven = () => true;
  const free = G.gardenSowChoice(hand); G.gardenSowSeasonGate = () => ({ ok: false, reason: 'staged cold' }); const held = G.gardenSowChoice(hand);
  ok('a resident would sow the dry seed, and the cold rule stops them', !!free && free.seed.how === 'dry' && held == null, JSON.stringify({ free, held }));
  G.gardenSowSeasonGate = gate0; G.gardenGrowsWildHere = wild0; G.villagerKnowsPlants = know0; G.gardenMagicAtHaven = magic0;

  // 7. The seed packet: after last frost, one bed, once.
  fresh(); s.inventory = [{ id: 'seed_packet', itemId: 'seed_packet', name: 'Seed packet', units: 1 }]; s.day = warm; let b7 = bed();
  ok('the packet is offered after the last frost', G.sowOptions().some(o => o.from === 'packet'));
  // Not known: nothing says what it is or what it feeds, garden magic or not.
  { delete G.state.codex.plants[pid]; const w0 = G.gardenBedWorth;
    G.gardenBedWorth = () => ({ forageDay: 1000, magic: { ripeIn: 7, kcal: 500, self: true, vid: G.villagerId } }); // staged: garden magic of your own
    const o = G.sowOptions().find(x => x.from === 'packet'), note = o ? G.gardenSeedNote(o, o.units) : '';
    ok('a packet of something you do not know never says what it feeds', o && /with .*magic/.test(note) && !/forag|kcal/i.test(note) && !o.name.toLowerCase().includes('dandelion'), JSON.stringify({ o, note }));
    G.state.codex.plants[pid] = { level: 1 }; const o2 = G.sowOptions().find(x => x.from === 'packet');
    ok('one you know does', o2 && /forag/i.test(G.gardenSeedNote(o2, o2.units)), o2 && G.gardenSeedNote(o2, o2.units));
    G.gardenBedWorth = w0; }
  let late = null; for (let d = 1; d < 700; d++) if (!G.gardenColdDay(d) && G.gardenColdDay(d + 3)) { late = d; break; }
  s.day = late; ok('not with the cold about to come', late != null && !G.sowOptions().some(o => o.from === 'packet'), String(late));
  ok('and the button says why', /after last frost/.test(G.gardenGate('sow').reason || ''), JSON.stringify(G.gardenGate('sow')));
  s.day = warm; await quietLog(() => G.sowPlot(pid)); b7 = G.gardenPlots()[0];
  ok('it sows a bed, and you still have the packet', b7.pid === pid && G.hasItem('seed_packet'));
  bed(); ok('only once', !G.sowOptions().some(o => o.from === 'packet'));

  // 8. The vault: each crop once, until the seed is eaten.
  s.inventory = [{ id: 'seed_vault', itemId: 'seed_vault', name: 'Seed Vault', units: 1 }]; s.day = warm; bed();
  ok('a seed vault offers a crop you know', G.sowOptions().some(o => o.from === 'vault' && o.pid === pid), JSON.stringify(G.sowOptions().map(o => [o.pid, o.from])));
  await quietLog(() => G.sowPlot(pid)); bed();
  ok('each crop once', G.gardenPlots()[0].pid == null && !G.sowOptions().some(o => o.pid === pid));
  s.heldSeed = {};
  let opt = null;
  JSON.parse(require('fs').readFileSync(path.join(__dirname, '..', '..', 'src', 'data', 'challenge-options.json'), 'utf8'), (k, x) => { if (x && x.id === 'gear_winter_seeds') opt = x; return x; });
  ok('the hunger winter still offers to eat it', !!opt);
  if (opt) await quietLog(() => G.challengeApplyDo(opt.option.do, { why: 'test' }));
  ok('and eaten seed cannot be sown', !G.sowOptions().some(o => o.from === 'vault'), JSON.stringify(s.heldSeed));

  // 9. A save keeps it.
  v.seedStore = { [pid]: 2 }; const back = JSON.parse(JSON.stringify(G.state));
  ok('it is in the save', back.village.seedStore[pid] === 2 && back.scholar.heldSeed.seed_vault.eaten === true);
  void me0; void food0; void nights0; void all;
  console.log(`seed-saving: ${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
