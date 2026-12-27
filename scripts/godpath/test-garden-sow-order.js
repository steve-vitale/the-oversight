#!/usr/bin/env node
// test-garden-sow-order.js (w5 2026-12-27): gardenSowChoice looks for seed
// before it works out the seasons ahead, and gardenWorkDue asks once for all
// empty beds. Both are speed only: the answers must be the old ones. The old
// order is written out below and asked beside the real one over prepared beds:
// no seed, seed in their own store, in the pantry, growing wild now, in winter
// with and without glass and magic, with one, three and mixed beds.
// Real game (sim-harness). PREPARED: what grows wild, the magic at Haven and
// the season are set by the scene.
// Usage: node scripts/godpath/test-garden-sow-order.js [seed]
'use strict';
const path = require('path');
const { loadGame, setupGame, quietLog } = require(path.join(__dirname, '..', 'sim-harness.js'));
let pass = 0, fail = 0;
const ok = (name, cond, extra) => { if (cond) { pass++; console.log('ok - ' + name); } else { fail++; console.log('FAIL - ' + name + (extra ? ' :: ' + extra : '')); } };

(async () => {
  const { Game: G } = await loadGame({ seed: Number(process.argv[2]) || 7 });
  await quietLog(() => setupGame(G, 'Columbus, Ohio'));
  const s = G.state.scholar, v = G.state.village;
  // The old order: every plant they know has its seasons worked out first.
  const oldChoice = vid => {
    if (!G.gardenMaySow(vid) || !G.gardenSowSeasonGate(vid).ok) return null;
    const magicHere = G.gardenMagicAtHaven(), forageDay = G.data.characterGen.workFood.kcalPerPart * 3;
    let best = null;
    for (const pid of G.villagerKnowsPlants(vid) || []) {
      const plant = G.data.plants.find(p => p.id === pid);
      if (!plant || !['shoots', 'berries', 'roots'].includes(plant.form)) continue;
      if (!['safe', 'cook'].includes(plant.edibility) || !(plant.caloriesPerUnit > 0)) continue;
      const val = G.gardenSowValue(pid, plant.form, vid);
      if (val.ripeDay == null || val.perDay <= 0) continue;
      const seed = G.gardenSeedFor(vid, pid);
      if (!seed) continue;
      const labour = (val.laborDays || 0) + (seed.labourDays || 0);
      if (!magicHere && !(labour > 0 && val.kcalHarvest / labour >= forageDay)) continue;
      if (!best || val.perDay > best.val.perDay) best = { pid, plant, val, seed };
    }
    return best;
  };
  // The old work-due, for beds that are empty, ripe or dead (the rest of the
  // rule is not touched and is kept out of the scene).
  const oldDue = vid => G.gardenPlots().some(p => p.dead || (!p.pid ? !!oldChoice(vid) : G.plotRipe(p, s.day)))
    || !!(G.gardenMagicPlan(vid) && G.gardenMagicGate(vid).ok) || !!G.gardenGlazeDue(vid);

  const people = (v.roster || []).filter(id => id !== G.villagerId).slice(0, 3);
  const jobs = ['gardener', 'farmer', 'accountant'];
  people.forEach((id, i) => { for (const r of [G.getPerson(id), G.data.villagers.find(q => q.id === id)]) if (r) r.formerOccupation = jobs[i]; });
  const crops = G.data.plants.filter(p => ['shoots', 'berries', 'roots'].includes(p.form) && ['safe', 'cook'].includes(p.edibility) && p.caloriesPerUnit > 0).map(p => p.id);
  const known = crops.slice(0, 8); G.villagerKnowsPlants = () => known;
  const row = (pid, units) => ({ name: pid, plantId: pid, units, kcalEach: 40, spoilDay: 99999, safe: true, edible: true, kg: 0.1 });
  const empty = () => ({ pid: null, plantedDay: 0, lastTend: 0, lastHarvest: 0, weeds: 0, dead: false });
  const ripe = () => { const p = empty(); G.gardenPlant(p, 'dandelion', s.day, people[0]); p.growthAt = s.day; p.magicGrowth = 999; p.lastTend = s.day; return p; };
  const dead = () => Object.assign(empty(), { dead: true });
  const beds = { 'one empty bed': [empty], 'three empty beds': [empty, empty, empty], 'an empty bed, then a ripe one': [empty, ripe], 'empty beds, then a dead one': [empty, empty, dead] };
  const season0 = G.season, wild0 = G.gardenGrowsWildHere, magic0 = G.gardenMagicAtHaven;
  const stores = {
    'no seed': () => {}, 'seed in their own store': () => { for (const id of people) v.ownStores[id] = known.slice(2, 6).map(p => row(p, 3)); },
    'seed in the pantry': () => { v.pantry.push(...known.slice(5, 9).map(p => row(p, 4))); }, 'seed growing wild': () => { G.gardenGrowsWildHere = () => true; },
  };
  const seasons = { 'the day as it is': () => {}, winter: () => { G.season = d => Object.assign({}, season0.call(G, d), { id: 'winter', temp: 'cold' }); },
    'winter under glass': () => { G.season = d => Object.assign({}, season0.call(G, d), { id: 'winter', temp: 'cold' }); v.greenhouse = Object.assign({}, v.greenhouse, { lights: 3 }); } };
  const name = c => (c ? c.pid + '/' + c.seed.how + '/' + c.val.perDay : null);
  let asked = 0, chosen = 0, none = 0, due = 0, idle = 0, wrong = [];
  let warm = 1; for (let d = 1; d < 400; d++) if (!G.gardenColdDay(d) && !G.gardenColdDay(d + 60)) { warm = d; break; }
  s.day = warm;
  const stage = (st, se, magic) => { v.ownStores = {}; v.pantry = []; G.stockPantry(100000, 'scene stores', { pieceKcal: 500 }); G.gardenGrowsWildHere = () => false; G.season = season0; if (v.greenhouse) v.greenhouse.lights = 0; G.gardenMagicAtHaven = () => magic; stores[st](); seasons[se](); };
  for (const st of Object.keys(stores)) for (const se of Object.keys(seasons)) for (const magic of [true, false]) for (const b of Object.keys(beds)) {
    stage(st, se, magic);
    const pl = G.gardenPlots(); pl.length = 0; for (const f of beds[b]) pl.push(f());
    for (const vid of people) {
      const at = [st, se, magic ? 'magic' : 'no magic', b, G.getPerson(vid).formerOccupation].join(', ');
      const a = name(oldChoice(vid)), z = name(G.gardenSowChoice(vid)); asked++; if (z) chosen++; else none++;
      if (a !== z) wrong.push(`${at}: choice was ${a}, is ${z}`);
      const da = oldDue(vid), dz = !!G.gardenWorkDue(vid); if (dz) due++; else idle++;
      if (da !== dz) wrong.push(`${at}: due was ${da}, is ${dz}`);
    }
  }
  ok('the choice and the work due are the old ones over every prepared garden', !wrong.length, wrong.length + ': ' + wrong.slice(0, 4).join(' | '));
  ok('the scenes hold both answers of each', chosen > 20 && none > 20 && due > 20 && idle > 20, JSON.stringify({ asked, chosen, none, due, idle }));

  // The speed itself: no seed, no look at the seasons; one ask for three beds.
  stage('no seed', 'the day as it is', true);
  { const pl = G.gardenPlots(); pl.length = 0; pl.push(empty(), empty(), empty()); }
  let looks = 0, asks = 0; const val0 = G.gardenSowValue, ch0 = G.gardenSowChoice;
  G.gardenSowValue = function () { looks++; return val0.apply(this, arguments); }; G.gardenSowChoice = function () { asks++; return ch0.apply(this, arguments); };
  G.gardenWorkDue(people[0]);
  ok('with no seed to hand the seasons are never worked out', looks === 0, String(looks));
  ok('three empty beds are one question', asks === 1, String(asks));
  G.gardenSowValue = val0; G.gardenSowChoice = ch0; G.season = season0; G.gardenGrowsWildHere = wild0; G.gardenMagicAtHaven = magic0;
  console.log(`garden-sow-order: ${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
