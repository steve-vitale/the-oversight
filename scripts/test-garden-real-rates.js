#!/usr/bin/env node
// test-garden-real-rates.js: gardens from real rates (w9 2026-12-18; Steve:
// "Revamp garden entirely.", "It seems like garden rows/number should
// upgrade with haven size.", "IRL things take too long to grow so we need
// to account for that reality. Gardens are only a little effective without
// a character who has invested in gardening abilities etc.", "Gardens need
// to be worth it if they're going to take that long and require so much
// care."). On the real engine, through the real day hooks:
// 1. Beds grow with Haven's people: one more for each residentsPerBed living
//    residents, up to maxBeds; the dead open none.
// 2. Real seasons: a crop grows by its season's warmth, nothing on a cold
//    day; a tender crop dies in the cold; the sow choice's ripe day walks
//    the winter ahead.
// 3. Practices are causes: a pest-wise hand's weeding keeps the pests down;
//    a dry spell nobody waters through costs the harvest and a water-wise
//    hand keeps it; harvests brought in teach a plain hand spacing.
// 4. Real labour: sowing takes its share of the crop's person-days; a keeper
//    spends a day in the rows only when the beds have work in them (the
//    turn and the dawn candidate).
// 5. Stored harvest: the keeper's harvest keeps as long as the crop keeps;
//    a crop that keeps in the ground waits there while the store is full.
// Each claim is broken by a mutant in scripts/mutants.json.
// Usage: node scripts/test-garden-real-rates.js [seed]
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
  const day0 = s.day;
  const findDay = pred => { for (let d = 1; d < 400; d++) if (pred(G.season(d))) return d; return null; };
  const cold = findDay(x => x.temp === 'cold'), mild = findDay(x => x.temp === 'mild' || x.temp === 'warm' || x.temp === 'hot');
  ok('the landing has a cold season and a growing one', cold != null && mild != null, JSON.stringify({ cold, mild }));
  const bedFor = (pid, sower) => { const pl = G.gardenPlots(); pl.length = 0; pl.push({ pid: null, plantedDay: 0, lastTend: 0, lastHarvest: 0, weeds: 0, dead: false }); G.gardenPlant(pl[0], pid, today(), sower); return pl[0]; };
  const home = (v.roster || []).filter(id => id !== G.villagerId && G.getPerson(id) && !G.getPerson(id).dead);
  ok('residents to work with', home.length >= 4, String(home.length));
  const people = G.data.villagers.concat(G.data.background_survivors || []);
  const setOcc = (id, occ) => { for (const r of [people.find(x => x.id === id), G.getPerson(id)]) if (r) r.formerOccupation = occ; };

  // 1. Beds by people.
  {
    const tier = G.havenTier(), tierCap = R.capacityByTier[Math.max(0, Math.min(3, tier))];
    const living = (v.roster || []).filter(id => G.getPerson(id) && !G.getPerson(id).dead).length;
    const want = tierCap + Math.min(R.maxBeds - tierCap, Math.floor(living / R.residentsPerBed));
    ok('Haven\'s beds are its tier\'s plus one for each residentsPerBed living people', G.gardenCapacity() === want && want > tierCap, JSON.stringify({ cap: G.gardenCapacity(), want, tierCap, living }));
    const dead = home.slice(0, R.residentsPerBed).map(id => G.getPerson(id));
    for (const p of dead) p.dead = true;
    ok('the dead open no beds', G.gardenCapacity() === want - 1, JSON.stringify({ cap: G.gardenCapacity(), want }));
    for (const p of dead) p.dead = false;
    const rpb = R.residentsPerBed; R.residentsPerBed = 1;
    ok('and never more than maxBeds', G.gardenCapacity() === Math.max(tierCap, Math.min(R.maxBeds, tierCap + living)), String(G.gardenCapacity()));
    R.residentsPerBed = rpb;
  }

  // 2. Real seasons.
  {
    s.day = mild;
    let bed = bedFor('burdock');
    const m = G.gardenProfile('burdock').maturityDays;
    ok('a growing day grows the crop by its season\'s warmth', Math.abs((m - G.gardenGrowthNeed(bed, mild + 1)) - G.gardenGrowRate(mild)) < 1e-9 && G.gardenGrowRate(mild) > 0, String(G.gardenGrowthNeed(bed, mild + 1)));
    s.day = cold; bed.plantedDay = cold;
    await quietLog(() => G.gardenTick());
    ok('a cold day grows nothing', G.gardenGrowthNeed(bed, cold + 1) === m && !bed.dead, JSON.stringify(bed));
    s.day = mild;
    bed.lastTend = today() - R.care.weedGraceDays + 1;
    await quietLog(() => G.gardenTick());
    ok('a bed weeded within care.weedGraceDays grows no weeds', (bed.weeds || 0) === 0, JSON.stringify(bed));
    s.day = cold;
    bed = bedFor('sweet_potato');
    await quietLog(() => G.gardenTick());
    ok('a tender crop dies in the cold', bed.dead === true && bed.pid == null, JSON.stringify(bed));
    const coolDay = findDay(x => x.temp === 'cool');
    {
      const green = bedFor('dandelion'); green.plantedDay = coolDay;
      const warm = bedFor('sunchoke'); warm.plantedDay = coolDay;
      const gp = G.gardenProfile('dandelion'), wp = G.gardenProfile('sunchoke');
      ok('a cool-season green grows full in the cool, a warm-season crop at the cool rate', gp.coolSeason && !wp.coolSeason && gp.maturityDays - G.gardenGrowthNeed(green, coolDay + 1) === R.growthCool.cool && wp.maturityDays - G.gardenGrowthNeed(warm, coolDay + 1) === R.growth.cool && R.growthCool.cool > R.growth.cool, JSON.stringify({ coolDay }));
    }
    s.day = cold - 30 > 0 ? cold - 30 : 1;
    const val = G.gardenSowValue('burdock');
    const pr = G.gardenProfile('burdock');
    ok('the ripe day walks the winter ahead: later than maturityDays from now', val.ripeDay > today() + pr.maturityDays && val.ripeDay === today() + G.gardenForecast(pr, pr.maturityDays, today()).days, JSON.stringify({ val, today: today(), m: pr.maturityDays }));
    const sp = G.gardenSowValue('sweet_potato');
    ok('and says when the cold kills a tender crop first', sp.ripeDay == null && sp.frost === true, JSON.stringify(sp));
  }

  // 3. Practices are causes.
  {
    s.day = mild;
    const [farmer, clerk] = home;
    setOcc(farmer, 'farmer'); setOcc(clerk, 'accountant');
    (v.gardenHarvests = v.gardenHarvests || {})[clerk] = 0;
    let bed = bedFor('burdock', clerk);
    const plain = G.gardenBedKcal(bed);
    bed.lastTend = today() - R.care.weedGraceDays;
    G.gardenMaintain(clerk);
    ok('a plain hand\'s weeding: no pest care', !bed.practices.pests && G.gardenBedKcal(bed) === plain, JSON.stringify(bed.practices));
    bed.lastTend = today() - R.care.weedGraceDays;
    G.gardenMaintain(farmer);
    ok('a pest-wise hand\'s weeding keeps the pests down', bed.practices.pests && Math.abs(G.gardenBedKcal(bed) / plain - R.practices.pests) < 1e-9, JSON.stringify({ k: G.gardenBedKcal(bed), plain }));
    // A dry spell: the season's water is under dryBelow.
    const swf = G.seasonWaterFactor;
    G.seasonWaterFactor = () => R.practices.dryBelow / 2;
    bed = bedFor('burdock', clerk);
    for (let i = 0; i < 4; i++) await quietLog(() => G.gardenTick());
    ok('a dry spell nobody waters through costs the harvest', bed.dryDays === 4 && Math.abs(G.gardenCareFactor(bed) - (1 - R.practices.drySpellLoss)) < 1e-9, JSON.stringify(bed));
    bed = bedFor('burdock', clerk);
    for (let i = 0; i < 4; i++) { G.gardenMaintain(farmer); await quietLog(() => G.gardenTick()); }
    ok('a water-wise hand carries water through it', bed.dryDays === 0 && bed.lastWater === today(), JSON.stringify(bed));
    G.seasonWaterFactor = swf;
    // Harvests teach: a plain hand who has brought in byHarvests.spacing
    // harvests spaces the next bed.
    ok('a plain hand does not space a bed', !G.gardenPractices(clerk).spacing);
    for (let i = 0; i < R.practices.byHarvests.spacing; i++) G.gardenNoteHarvest(clerk);
    ok('after the harvests they brought in, they do', G.gardenPractices(clerk).spacing === true && bedFor('burdock', clerk).practices.spacing === true, JSON.stringify(G.gardenPractices(clerk)));
  }

  // 4. Real labour.
  {
    s.day = mild;
    const pid = 'burdock', pl = G.gardenPlots();
    pl.length = 0; pl.push({ pid: null, plantedDay: 0, lastTend: 0, lastHarvest: 0, weeds: 0, dead: false });
    G.state.codex.plants = G.state.codex.plants || {};
    G.state.codex.plants[pid] = Object.assign({}, G.state.codex.plants[pid], { level: 1 });
    const plant = G.data.plants.find(p => p.id === pid);
    s.inventory.push({ name: plant.name, plantId: pid, units: 3, kcalEach: plant.caloriesPerUnit, foodKind: 'plant', foodState: 'fresh', spoilDay: today() + 5 });
    const hx = G.gardenHome(); G.map.px = hx.x; G.map.py = hx.y; s.insideHaven = false;
    const t0 = G._absTick();
    await quietLog(() => G.sowPlot(pid));
    const spent = G._absTick() - t0, want = Math.round(G.gardenLabour(pid, 'sow') * 384);
    ok('sowing a bed takes its share of the crop\'s person-days', pl[0].pid === pid && Math.abs(spent - want) <= 1 && want > 16, JSON.stringify({ spent, want }));
    // The keeper: a bed sown and weeded today has no work in it.
    const keeper = home[2];
    v.gardenKeeper = keeper; v.gardenKeeperNamed = true; /* the player named this keeper: nobody asks for the beds (gardenKeeperOffer) */ v.gardenKeeperDay = -1; v.taskLeads = {}; v.assignments = {};
    G.npcSetNode(keeper, hx.x, hx.y); (v.health = v.health || {})[keeper] = 100;
    v.npcAbilities = v.npcAbilities || {}; v.npcAbilities[keeper] = [];
    pl[0].lastTend = today();
    ok('a bed with no work in it: the keeper has no garden day', !G.gardenWorkDue(keeper));
    await quietLog(() => G.gardenKeeperTurn());
    ok('and the day\'s turn leaves them to other work', v.gardenKeeperDay === -1, String(v.gardenKeeperDay));
    const cands = () => (G.vbrainFeedExtras(keeper, [], hx.x, hx.y) || []).filter(c => c && c.vbrainSrc === 'garden_keeper');
    ok('nor a dawn candidate to stay in the rows', cands().length === 0, JSON.stringify(cands()));
    pl[0].lastTend = today() - R.care.weedGraceDays;
    ok('weeds due: the keeper has a garden day', G.gardenWorkDue(keeper));
    ok('and the dawn candidate to keep them home', cands().length === 1, JSON.stringify(cands()));
    await quietLog(() => G.gardenKeeperTurn());
    ok('and the day\'s turn weeds the bed', v.gardenKeeperDay === today() && pl[0].lastTend === today(), JSON.stringify(pl[0]));
  }

  // 5. Stored harvest.
  {
    s.day = mild;
    const keeper = home[2];
    v.gardenKeeperDay = -1;
    let bed = bedFor('burdock', keeper);
for (let k = 1; k < 800; k++) { bed.plantedDay = today() - k; if (G.gardenGrowthNeed(bed) <= 0) break; }
    const before = new Set((v.pantry || []).filter(i => /Garden harvest/.test(i.name)));
    v.burnHistory = [1, 1, 1]; v.pantry = (v.pantry || []).filter(i => !/Garden harvest/.test(i.name));
    await quietLog(() => G.resolveOneAssignment(keeper, { task: 'garden' }));
    const got = (v.pantry || []).filter(i => /Garden harvest/.test(i.name));
    const bonus = G.granarySpoilBonus ? G.granarySpoilBonus() : 0;
    ok('the keeper\'s harvest keeps as long as the crop keeps', got.length > 0 && got.every(i => i.spoilDay === today() + G.gardenProfile('burdock').keepDays + bonus), JSON.stringify(got.map(i => i.spoilDay)));
    void before;
    // A crop that keeps in the ground waits there while the store is full.
    bed = bedFor('sunchoke', keeper);
for (let k = 1; k < 800; k++) { bed.plantedDay = today() - k; if (G.gardenGrowthNeed(bed) <= 0) break; } bed.ripeOn = today();
    const pte = G.prodThrottleEngaged;
    G.prodThrottleEngaged = () => true;
    ok('a ground-keeping crop waits in the ground while the store is full', G.gardenWaitsInGround(bed) && !G.gardenRipeWaiting(), JSON.stringify(bed));
    bed.ripeOn = today() - G.gardenProfile('sunchoke').groundKeepDays;
    ok('but not past groundKeepDays', !G.gardenWaitsInGround(bed));
    G.prodThrottleEngaged = () => false;
    bed.ripeOn = today();
    ok('and is lifted when the store needs it', !G.gardenWaitsInGround(bed));
    G.prodThrottleEngaged = pte;
    // A real bed is more than a pack: the player carries what fits and the
    // rest stays in the bed, still ripe (unknown food: the store cannot take it).
    bed = bedFor('burdock');
    for (let k = 1; k < 800; k++) { bed.plantedDay = today() - k; if (G.gardenGrowthNeed(bed) <= 0) break; }
    if (G.state.codex.plants) delete G.state.codex.plants.burdock;
    s.inventory = s.inventory.filter(i => i.plantId !== 'burdock');
    const hx = G.gardenHome(); G.map.px = hx.x; G.map.py = hx.y; s.insideHaven = false;
    v.gardenKeeper = null; v.gardenKeeperDeclined = true; // nobody else brings the rest in this part
    const all = G.gardenHarvestUnits(bed);
    await quietLog(() => G.harvestGarden());
    const carried = s.inventory.filter(i => i.plantId === 'burdock').reduce((n, i) => n + (i.units || 0), 0);
    ok('a bed bigger than the pack: carry what fits, the rest stays ripe in the bed', carried > 0 && carried < all && bed.pid === 'burdock' && G.plotRipe(bed, today()) && G.gardenHarvestUnits(bed) === all - carried, JSON.stringify({ all, carried, left: G.gardenHarvestUnits(bed) }));
  }
  s.day = day0;

  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
