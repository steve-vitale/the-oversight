#!/usr/bin/env node
// test-food-store.js: food a villager keeps back is real and stays theirs
// (ledger C14; agent decisions on parked Q25/Q26/Q27, 2026-12-16; Steve
// 2026-12-15: "We can't get away from having actual items that add weight
// and go in an inventory, to be processed back at home." and "To varying
// degree of selfishness depending on personality."). On the real engine:
// 1. How much a person keeps comes from their sharing style and temperament
//    (data), generous keeps nothing, selfish keeps most.
// 2. A keeper's day surplus is split: Haven's share into the pantry, the rest
//    into their own store as dried items; nothing vanishes.
// 3. A keeper with no catch eats from their own store before the pantry.
// 4. A full own store sends the rest home to the pantry.
// 5. The pot's food keeps its kind: a hunter's catch goes in as meat, a
//    forager's as greens, with the taste axis set.
// 6. A raid that tramples the garden sets beds back; the crops live.
// 7. The pulling-weight ledger: on Haven duty a deed is all Haven's; on their
//    own pursuit, only the share they give Haven.
// 8. The brain weighs Haven work by the same personality: a selfish person
//    scores a Haven duty lower than a generous one.
// 9. A hungry keeper holding a meal of their own does not walk to the hall
//    for Haven's pantry (the dawn EAT errand); with their store empty they do.
// Each claim is broken by a mutant in scripts/mutants.json (food-store-*).
// Usage: node scripts/test-food-store.js [seed]
'use strict';
const path = require('path');
const { loadGame, setupGame, quietLog } = require(path.join(__dirname, 'sim-harness.js'));
let pass = 0, fail = 0;
const ok = (name, cond, extra) => { if (cond) { pass++; console.log('ok - ' + name); } else { fail++; console.log('FAIL - ' + name + (extra ? ' :: ' + extra : '')); } };

(async () => {
  const seed = Number(process.argv[2]) || 7;
  const { Game: G } = await loadGame({ seed });
  await quietLog(() => setupGame(G, 'Columbus, Ohio'));
  // WORK FOOD (2026-12-17, design change on purpose): with work food on there is no flat day production; this check is about the flat day path (WORKFOOD off), work food has its own proof in scripts/test-work-food.js.
  G.data.characterGen.workFood.on = false;
  const v = G.state.village;
  const cfg = G.data.characterGen.sharingPot;
  const ids = (v.roster || []).filter(id => id !== G.villagerId && G.getPerson(id) && !G.getPerson(id).dead);
  const vid = ids[0];
  const person = G.getPerson(vid);
  ok('a living resident', !!person);

  // 1. Personality data.
  const withStyle = (sharing, temperament) => ({ personality: { sharing, temperament } });
  ok('generous keeps nothing', G.selfishness(withStyle('generous', 'steady')) === 0);
  ok('selfish keeps what the data says', G.selfishness(withStyle('selfish', 'steady')) === cfg.keep.selfish && cfg.keep.selfish >= 0.5);
  ok('temperament nudges it (prickly keeps more than warm)', G.selfishness(withStyle('fair', 'prickly')) > G.selfishness(withStyle('fair', 'warm')));
  ok('every sharing style has a keep share', (G.data.characterGen.sharingStyles || []).every(s => typeof cfg.keep[s] === 'number'), JSON.stringify(G.data.characterGen.sharingStyles));

  // 2. A keeper's surplus: some to Haven, the rest into their own store.
  const DAY = 3200;
  G.villagerDayProduction = () => DAY;
  v.away = {}; v.health = v.health || {}; v.health[vid] = 100;
  v.trust = v.trust || {}; v.trust[vid] = 80;
  v.ownStores = {}; v.ownRemainder = {};
  person.personality.sharing = 'selfish'; person.personality.temperament = 'steady';
  const pk = () => G.pantryKcal();
  v.pantry = []; v._surplusRemainder = 0; G.stockPantry(3000, 'Stored food');
  const meal = () => quietLog(() => G.villagerMealDay(vid, person, v, { cookId: null }));
  let p0 = pk(); let r = await meal(); let p1 = pk();
  const own1 = G.ownStoreKcal(vid);
  ok('a selfish keeper keeps part of the surplus', r.kept > 0 && own1 > 0, JSON.stringify({ r, own1 }));
  ok('and Haven still gets a share of it', r.gave > 0 && p1 > p0, JSON.stringify({ r, p0, p1 }));
  const st = G.ownStore(vid);
  ok('kept food is real items: dried, theirs, with weight', st.length > 0 && st.every(i => i.keptBy === vid && i.foodState === 'preserved' && i.kg > 0 && i.spoilDay > (G.state.scholar.day || 0)), JSON.stringify(st));
  const unitRem = (v.ownRemainder || {})[vid] || 0;
  ok('nothing vanished: eaten + Haven share + kept = the day\'s catch', r.produced > 0 && Math.abs(r.ate + r.gave + r.kept - r.produced) <= 2, JSON.stringify({ produced: r.produced, ate: r.ate, gave: r.gave, kept: r.kept, unitRem }));
  ok('dried food is worth a little less than fresh (drying loses some)', own1 <= r.kept + unitRem && own1 >= r.kept * 0.6, JSON.stringify({ own1, kept: r.kept }));

  // 3. No catch: the keeper eats from their own store first.
  G.villagerDayProduction = () => 0;
  const ownBefore = G.ownStoreKcal(vid);
  p0 = pk(); r = await meal(); p1 = pk();
  ok('a keeper with no catch eats from their own store', r.storeAte > 0 && G.ownStoreKcal(vid) < ownBefore, JSON.stringify({ r, ownBefore, after: G.ownStoreKcal(vid) }));
  ok('before the pantry', (r.drawn || 0) < (r.ate || 0), JSON.stringify(r));

  // 4. A full store: the rest goes home to the pantry.
  v.ownStores = {}; v.ownRemainder = {};
  const cap = cfg.store.capKcal;
  const over0 = G.ownStoreAdd(vid, cap * 2, G.catchKindNamed('meat'));
  ok('a full own store refuses the rest', over0 > 0 && G.ownStoreKcal(vid) <= cap, JSON.stringify({ over0, kcal: G.ownStoreKcal(vid), cap }));
  G.villagerDayProduction = () => DAY;
  p0 = pk(); r = await meal(); p1 = pk();
  ok('so a full store\'s keep goes to Haven', (r.kept || 0) === 0 && r.gave > 0, JSON.stringify(r));

  // 5. Kinds: a hunter's catch is meat, a forager's greens, both in the
  // pot's share and in a keeper's surplus. What each stocking put in the
  // pantry is read right after it (the eater may eat it straight back).
  const stocked = [];
  const realStock = G.stockSurplus;
  G.stockSurplus = function (vv, give) {
    const before = (vv.pantry || []).map(i => i.units);
    const out = realStock.apply(this, arguments);
    (vv.pantry || []).forEach((i, k) => { if ((i.units || 0) > (before[k] || 0)) stocked.push([i.name, i.foodKind || null]); });
    return out;
  };
  v.ownStores = {};
  person.personality.sharing = cfg.pot[0];
  v.assignments = v.assignments || {};
  const potOnly = () => 900; // under their need: only the pot's share goes in
  G.villagerDayProduction = potOnly;
  v.assignments[vid] = { task: 'hunt' };
  v.pantry = []; v._surplusRemainder = 0; stocked.length = 0;
  G.stockPantry(3000, 'Stored food');
  r = await meal();
  ok('a hunter\'s share in the pot goes in as meat', r.pot && stocked.some(([n, k]) => n === 'Fresh meat' && k === 'meat'), JSON.stringify({ r, stocked }));
  v.assignments[vid] = { task: 'forage' };
  v.pantry = []; v._surplusRemainder = 0; stocked.length = 0;
  G.stockPantry(3000, 'Stored food');
  r = await meal();
  ok('a forager\'s as greens (the plant taste axis)', r.pot && stocked.some(([n, k]) => n === 'Foraged greens' && k === 'plant'), JSON.stringify({ r, stocked }));
  person.personality.sharing = 'selfish';
  G.villagerDayProduction = () => DAY;
  v.assignments[vid] = { task: 'hunt' };
  v.pantry = []; v._surplusRemainder = 0; stocked.length = 0; v.ownStores = {};
  r = await meal();
  ok('a keeper\'s surplus for Haven keeps its kind too', !r.pot && r.gave > 0 && stocked.length > 0 && stocked.every(([n, k]) => n === 'Fresh meat' && k === 'meat'), JSON.stringify({ r, stocked }));
  ok('and what they keep is dried meat', G.ownStore(vid).some(i => i.name === 'Dried meat' && i.foodKind === 'meat'), JSON.stringify(G.ownStore(vid)));
  G.stockSurplus = realStock;
  delete v.assignments[vid];

  // 6. A raid tramples the garden: the beds are set back, not killed.
  const plant = G.data.plants.find(p => p.id === 'dandelion');
  const pl = G.gardenPlots(); pl.length = 0;
  const day = G.state.scholar.day || 0;
  for (let i = 0; i < 2; i++) { pl.push({ pid: null, plantedDay: 0, lastTend: 0, lastHarvest: 0, weeds: 0, dead: false }); G.gardenPlant(pl[i], plant.id, day - 10); pl[i].plantedDay = day - 10; }
  // (2026-12-17, design changed on purpose: no roll decides trample or
  // pantry; a fed village tramples to make its point, a hungry one takes
  // food. This one is fed: five people, 50 days of food.)
  const ov = { name: 'The others', x: 0, y: 0, trust: 40, population: 5, pantryKcal: 500000, commons: { tension: 20 } };
  await quietLog(() => G.commonsRaid(ov));
  ok('a trampled bed lives', pl.every(p => !p.dead && p.pid === plant.id), JSON.stringify(pl));
  ok('but its growing starts over', pl.every(p => p.plantedDay === day && p.trampledDay === day), JSON.stringify(pl));

  // 7. The pulling-weight ledger.
  person.personality.sharing = 'selfish';
  v.assignments[vid] = { task: 'forage' };
  ok('on a Haven duty a deed is all Haven\'s', G.deedForHaven(vid) === 1);
  delete v.assignments[vid];
  if (v.vbrain && v.vbrain.commit) delete v.vbrain.commit[vid];
  const share = G.deedForHaven(vid);
  ok('on their own pursuit only the share they give', Math.abs(share - (1 - G.selfishness(vid))) < 1e-9 && share < 1, String(share));
  ok('the player\'s deeds are all Haven\'s', G.deedForHaven('player') === 1);

  // 8. The brain weighs Haven work by personality.
  const duty = () => ({ kind: 'DUTY', w: 1, dutyTask: 'water' });
  const scoreOf = (sharing) => {
    person.personality.sharing = sharing;
    G.vbrainScorePick(vid, [duty(), { kind: 'EXPLORE', w: 1 }], {});
    const logs = (v.vbrain && v.vbrain.logs) || [];
    const entry = logs[logs.length - 1] || {};
    const c = (entry.candidates || []).find(x => x.kind === 'DUTY');
    return c ? c.score : null;
  };
  const gen = scoreOf('generous'), sel = scoreOf('selfish');
  ok('a selfish person scores a Haven duty lower than a generous one', gen != null && sel != null && sel < gen, JSON.stringify({ gen, sel }));

  // 9. The dawn EAT errand reads a keeper's own food.
  {
    person.personality.sharing = 'hoarder';
    G.npcSetNode(vid, 4, 4); (v.health = v.health || {})[vid] = 100;
    const nd = G.npcNeeds(vid); nd.energy = 90;
    G.stockPantry(20000, 'Test stores');
    (v.ownStores = v.ownStores || {})[vid] = [];
    G.ownStoreAdd(vid, 3000, 'meat');
    const pick = () => { nd.hunger = 80; const o = G.objPick(vid, 4, 4); return o && o.kind; };
    const withFood = pick();
    ok('a hungry keeper with a meal of their own does not walk to the pot', withFood !== 'EAT' && G.ownStoreKcal(vid) > 500, JSON.stringify({ withFood, own: G.ownStoreKcal(vid) }));
    v.ownStores[vid] = [];
    const empty = pick();
    ok('the same keeper with an empty store goes to eat', empty === 'EAT', JSON.stringify({ empty }));
  }

  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
