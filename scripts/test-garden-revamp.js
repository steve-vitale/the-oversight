#!/usr/bin/env node
// test-garden-revamp.js: the garden revamp on the real engine (ledger C14;
// Steve 2026-12-15: "Gardens need to be worth it if they're going to take
// that long and require so much care."; 2026-10-20: "Gardens are only a
// little effective without a character who has invested in gardening
// abilities etc."). Each claim below is broken by a mutant in
// scripts/mutants.json, so it is proven, not just passing.
// 1. Care, not chores: a week of weeds past care.weedGraceDays costs part of
//    the harvest and the crop lives; only care.untendedDeathDays of neglect
//    kills it.
// 2. Yield is the crop's real rate: kgM2 x kcal100g x 10 x the bed's m2
//    (w9 2026-12-18 garden from real rates; it was profile units x
//    yieldScale set by simulation, changed on purpose).
// 3. Every green hand at Haven casts, not only the caretaker, strongest
//    first, paid from their own belly; the caster's practice deepens.
// 4. A resident volunteers to keep beds nobody keeps; a selfish one only for
//    their own magic; "No standing caretaker" is respected.
// 5. The sow choice says the day a crop ripens and, if you know the plant,
//    what a harvest gives; an unknown plant's food stays hidden.
// Usage: node scripts/test-garden-revamp.js [seed]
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

  // 1. Care, not chores.
  let bed = fresh();
  const full = G.gardenHarvestUnits(bed);
  // A bed weeded within care.weedGraceDays loses nothing (real rates,
  // w9 2026-12-18; it was any untended day, changed on purpose).
  bed.lastTend = today() - R.care.weedGraceDays - 1;
  for (let i = 0; i < 7; i++) await quietLog(() => G.gardenTick());
  ok('a week untended: the crop lives', !bed.dead && bed.pid === plant.id, JSON.stringify(bed));
  const weedy = G.gardenHarvestUnits(bed);
  // DESIGN CHANGED (ef47c6e87c, Steve's season answer: the wild takes an
  // open crop): the week standing also lets the wild take its share
  // (gardenWildFactor), so the weeds' cost is measured against the same bed,
  // same days, with no weeds.
  const clean = G.gardenHarvestUnits(Object.assign({}, bed, { weeds: 0 }));
  ok('and gives less, by care.weedLossPerDay a day', weedy < full && weedy < clean && Math.abs(weedy - Math.round(clean * Math.max(R.care.weedFloor, 1 - R.care.weedLossPerDay * bed.weeds))) <= 1, JSON.stringify({ full, clean, weedy, weeds: bed.weeds }));
  for (let i = 0; i < R.care.untendedDeathDays; i++) await quietLog(() => G.gardenTick());
  ok(`${R.care.untendedDeathDays} untended days kill it`, bed.dead === true && bed.pid == null, JSON.stringify(bed));

  // 2. Real rates: a plain hand's bed gives the crop's per-area yield over
  // the bed's area, and twice the area gives twice the food.
  bed = fresh();
  {
    const pr = G.gardenProfile(plant.id), want = Math.round(pr.kgM2 * 10 * pr.kcal100g * R.plot.m2 * R.yieldScale / plant.caloriesPerUnit);
    ok('a new bed\'s harvest is kgM2 x kcal100g x 10 x m2', G.gardenHarvestUnits(bed) === want && G.gardenCareFactor(bed) === 1, JSON.stringify({ units: G.gardenHarvestUnits(bed), want, care: G.gardenCareFactor(bed) }));
    const m0 = R.plot.m2; R.plot.m2 = m0 * 2;
    ok('a bed twice the size gives twice the food', Math.abs(G.gardenHarvestUnits(bed) - 2 * want) <= 1, String(G.gardenHarvestUnits(bed)));
    R.plot.m2 = m0;
  }

  // 3. Every green hand casts. Two residents at Haven hold green magic; the
  // caretaker holds none. The stronger casts first; the beds take one cast
  // a day; the caster pays in hunger and practices.
  const home = (v.roster || []).filter(id => id !== G.villagerId && G.getPerson(id) && !G.getPerson(id).dead).slice(0, 3);
  ok('three residents to work with', home.length === 3, JSON.stringify(v.roster));
  for (const id of home) { G.npcSetNode(id, 4, 4); (v.health = v.health || {})[id] = 100; G.npcNeeds(id).hunger = 10; }
  const [weak, strong, keeper] = home;
  v.npcAbilities = v.npcAbilities || {};
  // The scene's only green hands are these three: other residents' own
  // abilities are set aside so they cannot cast or volunteer here.
  for (const id of Object.keys(v.npcAbilities)) if (!home.includes(id)) v.npcAbilities[id] = [];
  // The game holds a villager's abilities as plain ids; a record with a
  // level is the player's shape, and is read the same way.
  v.npcAbilities[weak] = ['green_thumb'];
  v.npcAbilities[strong] = [{ id: 'green_whisper', level: 2 }];
  v.npcAbilities[keeper] = [];
  v.gardenKeeper = keeper;
  // The player named this caretaker, so no green hand asks for the beds
  // (gardenKeeperOffer): a cast in the day must come from the magic turn,
  // not from a holder who took the beds over and worked them.
  v.gardenKeeperNamed = true;
  bed = fresh();
  const casters = G.gardenMagicCasters().map(c => c.vid);
  ok('both green hands at Haven can cast, strongest first, the caretaker is not one', casters[0] === strong && casters.includes(weak) && !casters.includes(keeper), JSON.stringify(casters));
  const h0 = G.npcNeeds(strong).hunger, lvl0 = v.npcAbilities[strong][0].level, xp0 = JSON.stringify(v.npcAbilities[strong][0]);
  // Through the real day: resolveAssignments runs the magic turn.
  const st0 = G.state.village.assignments; G.state.village.assignments = {};
  await quietLog(() => G.resolveAssignments());
  G.state.village.assignments = st0;
  ok('the named caretaker still keeps the beds: the cast was the magic turn, not a garden day', v.gardenKeeper === keeper, JSON.stringify({ keeper, now: v.gardenKeeper }));
  const cast = bed.magicDay === today() ? 1 : 0;
  ok('a day\'s magic turn (in the real resolveAssignments) casts on the growing bed', cast >= 1 && bed.magicDay === today() && bed.magicGrowth === G.gardenMagicPlan(strong).growth && bed.magicOwner === strong, JSON.stringify({ cast, bed }));
  ok('the caster pays from their own belly', G.npcNeeds(strong).hunger > h0, JSON.stringify({ h0, h1: G.npcNeeds(strong).hunger }));
  ok('casting is practice for their own path', JSON.stringify(v.npcAbilities[strong][0]) !== xp0 || v.npcAbilities[strong][0].level > lvl0, xp0);
  // A plain-id holder casts alone: the plan reads the game's own shape, and
  // the cast is a day's gardening deed on their field track.
  {
    const keep = v.npcAbilities[strong]; v.npcAbilities[strong] = [];
    ok('a villager holding green magic as the game stores it (a plain id) has a plan', !!G.gardenMagicPlan(weak), JSON.stringify(v.npcAbilities[weak]));
    const fx0 = JSON.stringify((v.npcXp || {})[weak] || {}), dd0 = JSON.stringify((v.npcDeedDay || {})[weak] || {});
    const b2 = fresh();
    ok('and casts on a growing bed in the day\'s magic turn', G.gardenMagicTurn() >= 1 && b2.magicOwner === weak, JSON.stringify(b2));
    ok('the cast counts toward their own path (a gardening deed)', JSON.stringify((v.npcXp || {})[weak] || {}) !== fx0 || JSON.stringify((v.npcDeedDay || {})[weak] || {}) !== dd0, JSON.stringify({ xp: (v.npcXp || {})[weak], deed: (v.npcDeedDay || {})[weak] }));
    v.npcAbilities[strong] = keep;
    bed = fresh(); bed.magicDay = today();
  }
  const h1w = G.npcNeeds(weak).hunger;
  ok('a bed takes one cast a day: the weaker hand pays nothing for nothing', G.gardenMagicTurn() === 0 && G.npcNeeds(weak).hunger === h1w);
  G.npcNeeds(strong).hunger = 99; G.npcNeeds(weak).hunger = 99;
  bed.magicDay = -1;
  ok('too hungry to burn food on magic: nobody casts', G.gardenMagicTurn() === 0 && bed.magicDay === -1);

  // 4. Volunteers.
  for (const id of home) G.npcNeeds(id).hunger = 10;
  v.gardenKeeper = null; v.gardenKeeperDeclined = false; v.gardenKeeperDay = -1;
  v.taskLeads = {}; v.assignments = {};
  for (const id of home) G.getPerson(id).personality = Object.assign({}, G.getPerson(id).personality, { sharing: 'hoarder' });
  delete v.npcAbilities[weak]; delete v.npcAbilities[strong];
  const nobodyGreen = G.gardenVolunteer();
  ok('a selfish resident does not volunteer to keep the garden for Haven', nobodyGreen == null || !home.includes(nobodyGreen), JSON.stringify({ nobodyGreen }));
  v.gardenKeeper = null;
  v.npcAbilities[weak] = ['green_thumb'];
  ok('but one with their own green magic does: it is their path', G.gardenVolunteer() === weak, JSON.stringify(v.gardenKeeper));
  v.gardenKeeper = null;
  G.getPerson(keeper).personality.sharing = 'generous';
  delete v.npcAbilities[weak];
  await quietLog(() => G.gardenKeeperTurn());
  ok('with beds and nobody keeping them, the day\'s turn finds a volunteer', !!v.gardenKeeper && (v.roster || []).includes(v.gardenKeeper), JSON.stringify({ keeper: v.gardenKeeper }));
  const px = G.map.px, py = G.map.py; G.map.px = 4; G.map.py = 4;
  await quietLog(() => G.setGardenKeeper(null));
  v.gardenKeeperDay = -1;
  await quietLog(() => G.gardenKeeperTurn());
  ok('"No standing caretaker" is respected: nobody volunteers over it', !v.gardenKeeper && v.gardenKeeperDeclined === true, JSON.stringify({ keeper: v.gardenKeeper }));
  G.map.px = px; G.map.py = py;

  // 5. Honest sowing.
  G.gardenPlots().length = 0;
  G.state.codex.plants = G.state.codex.plants || {};
  G.state.codex.plants[plant.id] = Object.assign({}, G.state.codex.plants[plant.id], { level: 1 });
  s.inventory.push({ name: plant.name, plantId: plant.id, units: 3, kcalEach: plant.caloriesPerUnit, foodKind: 'plant', foodState: 'fresh', spoilDay: today() + 5 });
  const opts = G.sowOptions();
  const o = opts.find(x => x.pid === plant.id);
  const prof = G.gardenProfile(plant.id);
  // Ripe by the seasons ahead (real seasons, w9 2026-12-18; it was today +
  // maturityDays, changed on purpose). What a harvest gives is what the wild
  // leaves after the days it stands to ripen (ef47c6e87c, changed on purpose).
  ok('a known seed says the day it ripens and what a harvest gives', o && o.ripeDay === today() + G.gardenForecast(prof, prof.maturityDays, today()).days && o.kcalHarvest === G.gardenExpectedUnits(plant.id, G.villagerId, G.gardenForecast(prof, prof.maturityDays, today()).days) * plant.caloriesPerUnit && o.kcalHarvest > 0 && o.perDay > 0, JSON.stringify(o));
  const note = G.gardenSeedNote(o, o.units);
  ok('and the line on the card says so', note.includes('ripe on day ' + o.ripeDay) && note.includes(o.kcalHarvest + ' kcal'), note);
  const stranger = G.data.plants.find(p => p.form === 'roots' && p.caloriesPerUnit > 0 && !(G.state.codex.plants[p.id]?.level));
  if (stranger) {
    const gv = (v.roster || []).find(id => id !== G.villagerId);
    v.gardenKeeper = gv; G.npcSetNode(gv, 4, 4);
    const kp = G.villagerKnowsPlants; G.villagerKnowsPlants = id => id === gv ? [stranger.id] : (kp ? kp.call(G, id) : []);
    s.inventory.push({ name: 'roots', plantId: stranger.id, units: 2, kcalEach: 0, foodKind: 'plant', foodState: 'unknown', spoilDay: today() + 5 });
    const u = G.sowOptions().find(x => x.pid === stranger.id);
    ok('a guided seed you do not know: when it ripens, but not what it gives', u && u.guided && u.ripeDay > today() && u.kcalHarvest == null && u.perDay == null && !G.gardenSeedNote(u, 2).includes('kcal'), JSON.stringify(u));
    G.villagerKnowsPlants = kp;
  }

  // 6. A ripe bed does not keep. With the pantry full, garden duty is sent
  // to wood, water or stone, the wild keeps; a ripe bed is still picked.
  {
    const gk = home[2];
    G.npcSetNode(gk, 4, 4); (v.health = v.health || {})[gk] = 100;
    v.burnHistory = [100, 100, 100];
    ok('the pantry reads full: the full-pantry redirect is on', G.prodThrottleEngaged(), String(G.pantryFreshDays()));
    bed = fresh();
    ok('a bed still growing: garden duty goes to other work', !G.gardenRipeWaiting());
    const r0 = v.throttleRedirects || 0;
    await quietLog(() => G.resolveOneAssignment(gk, { task: 'garden' }));
    ok('and is redirected', (v.throttleRedirects || 0) === r0 + 1, JSON.stringify({ r0, r1: v.throttleRedirects }));
    for (let k = 1; k < 800; k++) { bed.plantedDay = today() - k; if (G.gardenGrowthNeed(bed) <= 0) break; }
    ok('a ripe bed is waiting', G.gardenRipeWaiting(), JSON.stringify(bed));
    const p0 = G.pantryKcal(), r1 = v.throttleRedirects || 0;
    await quietLog(() => G.resolveOneAssignment(gk, { task: 'garden' }));
    ok('the caretaker brings it in even with full shelves', (v.throttleRedirects || 0) === r1 && bed.lastHarvest === today() && G.pantryKcal() > p0, JSON.stringify({ bed, p0, p1: G.pantryKcal() }));
  }

  // 9. The calibrated yield scale (gardening.json yieldScale) reaches every
  // bed: today's beds (cultivation version 2, gardenBedKcal) and the beds
  // older saves planted (version 1, gardenHarvestUnits). It is 1 in the data,
  // so a doubled scale is what shows it is read (agent/w10-granary-pieces:
  // garden-yield-unscaled survived only because 1 x anything is the same).
  {
    const sc0 = R.yieldScale;
    const v2 = { pid: plant.id, cultivation: { version: 2, ...G.gardenProfile(plant.id) }, weeds: 0, magicYield: 1, wildDays: 0, practices: {} };
    const v1 = { pid: plant.id, cultivation: { version: 1, units: 6 }, weeds: 0, magicYield: 1 };
    const at = (sc) => { R.yieldScale = sc; try { return [G.gardenHarvestUnits(v2), G.gardenHarvestUnits(v1)]; } finally { R.yieldScale = sc0; } };
    const [a2, a1] = at(1), [b2, b1] = at(2);
    ok('the yield scale reaches today\'s beds (twice the scale, about twice the harvest)', a2 > 0 && Math.abs(b2 - 2 * a2) <= 1, JSON.stringify({ a2, b2 }));
    ok('and the beds older saves planted (cultivation version 1)', a1 > 0 && b1 === 2 * a1, JSON.stringify({ a1, b1 }));
  }

  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
