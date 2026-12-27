#!/usr/bin/env node
// test-garden-keeper-cover.js: gardeners keep working beds into the lean
// season, through people (round 3, evidence/2026-12-16/food/README.md).
// The census: in lean seasons no capable Haven brought in a single garden
// harvest. The keeper had died or left (and still held the beds by name, so
// nobody volunteered), or was away, sheltering or leading other work, and
// the beds weeded to death around day 60.
// 1. A keeper who left keeps no beds: a volunteer takes them up.
// 2. With the day stand-in on (data switch; ships off): a keeper away for
//    the day leaves a bed that needs a hand to the first free hand
//    (gardenHands order), for the day; the keeper stays.
// 3. No stand-in when no bed needs a hand, when the data switch is off, or
//    when every free hand is a selfish style.
// 4. The gardener's trade decides what a bed they sowed gives in the lean
//    season, through their practices (spacing, seed: gardening.json
//    practices). Changed on purpose (w9 2026-12-18, gardens from real
//    rates): it was a flat 0.8 x villagerCompetence x trust on the harvest,
//    so temperament and trust shrank a crop that had already grown.
// Beds need weeding at care.weedGraceDays (it was any day untended).
// Each claim is broken by a mutant in scripts/mutants.json.
// Usage: node scripts/test-garden-keeper-cover.js [seed]
'use strict';
const path = require('path');
const { loadGame, setupGame, quietLog } = require(path.join(__dirname, 'sim-harness.js'));
let pass = 0, fail = 0;
const ok = (name, cond, extra) => { if (cond) { pass++; console.log('ok - ' + name); } else { fail++; console.log('FAIL - ' + name + (extra ? ' :: ' + extra : '')); } };

(async () => {
  const seed = Number(process.argv[2]) || 7;
  const { Game: G } = await loadGame({ seed });
  await quietLog(() => setupGame(G, 'Columbus, Ohio'));
  const s = G.state.scholar, v = G.state.village, R = G.data.gardening;
  const today = () => s.day || 0;
  const plant = G.data.plants.find(p => p.id === 'dandelion');
  const fresh = () => { const pl = G.gardenPlots(); pl.length = 0; pl.push({ pid: null, plantedDay: 0, lastTend: 0, lastHarvest: 0, weeds: 0, dead: false }); G.gardenPlant(pl[0], plant.id, today()); return pl[0]; };
  const home = (v.roster || []).filter(id => id !== G.villagerId && G.getPerson(id) && !G.getPerson(id).dead).slice(0, 4);
  ok('four residents to work with', home.length === 4, JSON.stringify(v.roster));
  const reset = () => {
    v.taskLeads = {}; v.assignments = {}; v.sheltered = {}; v.gardenKeeperDay = -1; v.gardenKeeperDeclined = false;
    v.npcAbilities = v.npcAbilities || {};
    for (const id of Object.keys(v.npcAbilities)) v.npcAbilities[id] = [];
    for (const id of v.roster || []) if (id !== G.villagerId && !home.includes(id)) G.npcSetNode(id, 0, 0);
    for (const id of home) { G.npcSetNode(id, 4, 4); (v.health = v.health || {})[id] = 100; G.npcNeeds(id).hunger = 10; G.getPerson(id).personality = Object.assign({}, G.getPerson(id).personality, { sharing: 'generous' }); }
  };
  const [a, b, c, d] = home;
  // The day stand-in ships off (gardening.json volunteer.standIn: false; on
  // the 96 holdout seeds it did not beat the keeper replacement alone). Its
  // behaviour is proven with the switch on, and the switch is honoured.
  const shipped = R.volunteer.standIn;
  ok('the day stand-in ships off (set by the holdout)', shipped === false, String(shipped));
  R.volunteer.standIn = true;

  // 1. A keeper who left.
  reset();
  let bed = fresh(); bed.lastTend = today() - R.care.weedGraceDays;
  v.gardenKeeper = a;
  const roster0 = v.roster.slice();
  v.roster = v.roster.filter(id => id !== a);
  await quietLog(() => G.gardenKeeperTurn());
  ok('a keeper who left keeps no beds: someone at Haven takes them up', v.gardenKeeper && v.gardenKeeper !== a && v.roster.includes(v.gardenKeeper), JSON.stringify({ keeper: v.gardenKeeper }));
  ok('and works them that day', bed.lastTend === today() && v.gardenKeeperDay === today(), JSON.stringify(bed));
  v.roster = roster0;

  // 2. A keeper away for the day.
  reset();
  bed = fresh(); bed.lastTend = today() - R.care.weedGraceDays;
  v.gardenKeeper = b; G.npcSetNode(b, 0, 0);
  ok('the keeper away cannot work the beds', !G.gardenKeeperReady(b));
  const standIn = G.gardenStandIn();
  ok('a bed that would weed tonight gets a stand-in, the first free hand', standIn && standIn !== b && standIn === G.gardenHands().find(id => id !== b), JSON.stringify({ standIn, hands: G.gardenHands() }));
  await quietLog(() => G.gardenKeeperTurn());
  ok('who works it for the day', bed.lastTend === today() && v.gardenKeeperDay === today(), JSON.stringify(bed));
  ok('and the keeper stays the keeper', v.gardenKeeper === b, JSON.stringify({ keeper: v.gardenKeeper }));
  // Leading other work is the same as away.
  reset();
  bed = fresh(); bed.lastTend = today() - R.care.weedGraceDays;
  v.gardenKeeper = b; v.taskLeads = { fish: b };
  await quietLog(() => G.gardenKeeperTurn());
  ok('a keeper leading other work today: a stand-in tends the beds', bed.lastTend === today() && v.gardenKeeper === b, JSON.stringify(bed));

  // 3. No stand-in when nothing needs a hand, when off, or among selfish hands.
  reset();
  bed = fresh(); bed.lastTend = today() - 1;
  v.gardenKeeper = b; G.npcSetNode(b, 0, 0);
  ok('a bed tended yesterday, not weedy, not ripe: no stand-in', G.gardenStandIn() == null);
  await quietLog(() => G.gardenKeeperTurn());
  ok('and nobody works it', v.gardenKeeperDay === -1 && bed.lastTend === today() - 1, JSON.stringify(bed));
  reset();
  bed = fresh(); bed.lastTend = today() - R.care.weedGraceDays;
  v.gardenKeeper = b; G.npcSetNode(b, 0, 0);
  R.volunteer.standIn = false;
  ok('with the stand-in rule off (gardening.json volunteer.standIn), nobody covers', G.gardenStandIn() == null);
  R.volunteer.standIn = true;
  for (const id of home) G.getPerson(id).personality.sharing = 'hoarder';
  ok('selfish styles do not stand in for Haven\'s beds', G.gardenStandIn() == null, JSON.stringify(G.gardenHands()));

  R.volunteer.standIn = shipped;
  // 4. Skill and temperament decide what a ripe bed gives in the lean season.
  reset();
  let lean = null;
  const f1 = G.seasonFoodFactor(1);
  for (let dd = 2; dd < 200 && lean == null; dd++) if (G.seasonFoodFactor(dd) < f1 && G.seasonFoodFactor(dd) < 1) lean = dd;
  ok('the season has a lean stretch (the land gives less than a full year)', lean != null, JSON.stringify({ lean, f1, at: lean && G.seasonFoodFactor(lean) }));
  const day0 = s.day; s.day = lean;
  const people = G.data.villagers.concat(G.data.background_survivors || []);
  const rec = id => people.find(x => x.id === id) || G.getPerson(id);
  const setUp = (id, occ, temperament) => { for (const r of [rec(id), G.getPerson(id)]) { if (!r) continue; r.formerOccupation = occ; r.personality = Object.assign({}, r.personality, { temperament }); r.practice = {}; } };
  setUp(c, 'farmer', 'steady'); setUp(d, 'accountant', 'cautious');
  (v.trust = v.trust || {}); const tr = G.trustTaskMult(c); v.trust[d] = v.trust[c];
  const give = async id => {
    const bd = fresh(); G.gardenPlant(bd, plant.id, today(), id); for (let k = 1; k < 800; k++) { bd.plantedDay = today() - k; if (G.gardenGrowthNeed(bd) <= 0) break; } bd.lastTend = today();
    const want = Math.round(G.plotYieldKcal(bd));
    const p0 = G.pantryKcal(); v.seedStore = {};
    await quietLog(() => G.resolveOneAssignment(id, { task: 'garden' }));
    // Seed saving (w5 2026-12-27, the lead's decision): someone who worked
    // with plants holds 2 units back as dry seed, out of the food. What the
    // bed gave is the food and that seed.
    const seed = v.seedStore[plant.id] || 0, food = G.pantryKcal() - p0;
    return { got: food + seed * plant.caloriesPerUnit, food, seed, want, picked: bd.lastHarvest === today() };
  };
  const farmer = await give(c), clerk = await give(d);
  const P = R.practices;
  ok('only the farmer holds seed back, and it comes out of the food', farmer.seed === 2 && clerk.seed === 0 && farmer.food < farmer.want && Math.abs(clerk.food - clerk.want) <= 2, JSON.stringify({ farmer, clerk }));
  ok('a farmer brings in the lean-season harvest of a bed they sowed, spaced and seeded', farmer.picked && Math.abs(farmer.got - farmer.want) <= 2 && G.gardenPractices(c).spacing && G.gardenPractices(c).seed, JSON.stringify({ farmer, tr, prac: G.gardenPractices(c) }));
  ok('a hand with no green past brings in the plain yield from the same crop', clerk.picked && Math.abs(clerk.got - clerk.want) <= 2 && Math.abs(farmer.got / clerk.got - P.spacing * P.seed) < 0.02, JSON.stringify({ clerk, farmer, ratio: farmer.got / clerk.got }));
  s.day = day0;

  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
