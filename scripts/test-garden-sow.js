#!/usr/bin/env node
// test-garden-sow.js (w8 2026-12-25, the lead's decisions): who sows, and
// that the seed is real.
//
// WHO SOWS: a resident sows when they work garden magic, have a trade that
// works plants, or have brought in sowing.learnedHarvests harvests at Haven.
// Anyone else weeds and harvests. The player is not gated: sowPlot sows any
// plant they know.
// THE SEED IS REAL: gathered (the plant grows wild here and is in season,
// the gathering charged as labour), carried (their own store), or taken from
// a named pantry row, never when Haven is down to its last night. Sowing
// from a store takes exactly the seed out of it; gathered seed takes nothing
// from any store. No seed, no sowing.
//
// Every scene is staged in the real game (sim-harness), and every sowing
// goes through villagerSowPlot or the real garden day (resolveOneAssignment
// task 'garden'). Usage: node scripts/test-garden-sow.js [seed]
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
  const C = R.sowing || {};
  ok('the sowing rules are data (learnedHarvests, seedUnits)', C.learnedHarvests > 0 && C.seedUnits > 0, JSON.stringify(C));

  // Three residents at Haven, everyone else's abilities set aside.
  const home = (v.roster || []).filter(id => id !== G.villagerId && G.getPerson(id) && !G.getPerson(id).dead).slice(0, 3);
  ok('three residents to work with', home.length === 3, JSON.stringify(v.roster));
  for (const id of home) { G.npcSetNode(id, 4, 4); (v.health = v.health || {})[id] = 100; G.npcNeeds(id).hunger = 10; }
  const [plain, other, caster] = home;
  v.npcAbilities = v.npcAbilities || {};
  for (const id of Object.keys(v.npcAbilities)) v.npcAbilities[id] = [];
  const setOcc = (id, occ) => { G.getPerson(id).formerOccupation = occ; };
  setOcc(plain, 'schoolteacher'); setOcc(other, 'bus driver'); setOcc(caster, 'accountant');
  v.gardenHarvests = {};

  // Plants: a gardenable food crop that grows wild here and is in season,
  // and one that ripens but grows nowhere near Haven.
  const usable = p => ['shoots', 'berries', 'roots'].includes(p.form) && ['safe', 'cook'].includes(p.edibility) && p.caloriesPerUnit > 0
    && G.gardenSowValue(p.id, p.form, plain).ripeDay != null;
  const wild = G.data.plants.find(p => usable(p) && G.gardenGrowsWildHere(p.id) && G.gardenInSeason(p.id));
  const foreign = G.data.plants.find(p => usable(p) && !G.gardenGrowsWildHere(p.id));
  ok('a crop that grows wild here in season, and one that does not grow here', !!wild && !!foreign, JSON.stringify({ wild: wild && wild.id, foreign: foreign && foreign.id }));
  const knows = (id, pids) => { v.plantKnowledge = v.plantKnowledge || {}; v.plantKnowledge[id] = pids.slice(); if (v.familiar) v.familiar[id] = []; if (v.taught) v.taught[id] = []; };
  for (const id of home) knows(id, [wild.id]);

  const beds = () => G.gardenPlots();
  const emptyBeds = n => { const pl = beds(); pl.length = 0; for (let i = 0; i < n; i++) pl.push({ pid: null, plantedDay: 0, lastTend: 0, lastHarvest: 0, weeds: 0, dead: false }); return pl; };
  const pantryStock = kcal => { v.pantry = []; if (kcal > 0) G.stockPantry(kcal, 'scene stores', { pieceKcal: 500 }); };
  const named = (pid, units) => { const pl = G.data.plants.find(p => p.id === pid); v.pantry.push({ name: pl.name, plantId: pid, kcalEach: pl.caloriesPerUnit, units, spoilDay: (s.day || 0) + 30, safe: true, edible: true, kg: 0.1 }); v.pantryKcal = G.pantryKcal(); };
  const say = []; const say0 = G.say; G.say = function (t) { say.push(String(t)); return say0.apply(this, arguments); };

  // 1. WHO SOWS. A schoolteacher with no magic and no harvests: no sowing.
  pantryStock(200000); emptyBeds(1);
  ok('a schoolteacher with no garden magic and no harvests does not sow', G.gardenSowChoice(plain) == null && G.villagerSowPlot(plain) == null && beds()[0].pid == null, JSON.stringify(beds()[0]));
  // The same person with garden magic sows.
  v.npcAbilities[plain] = ['green_thumb'];
  ok('the same schoolteacher with garden magic chooses a crop they know', (G.gardenSowChoice(plain) || {}).pid === wild.id, JSON.stringify(G.gardenSowChoice(plain)));
  let msg = G.villagerSowPlot(plain);
  ok('and sows it in the empty bed', !!msg && beds()[0].pid === wild.id && beds()[0].sownBy === plain, JSON.stringify({ msg, bed: beds()[0] }));
  ok('the line says where the seed came from', /seed gathered from the wild/.test(msg || ''), msg);
  v.npcAbilities[plain] = [];
  // Learned the rows: harvests brought in at Haven, the count from data.
  // Someone else at Haven works garden magic, so a bed is worth a day.
  v.npcAbilities[caster] = ['green_thumb'];
  emptyBeds(1);
  v.gardenHarvests[other] = C.learnedHarvests - 1;
  ok(`one harvest short of ${C.learnedHarvests}: a bus driver still does not sow`, G.gardenSowChoice(other) == null && G.villagerSowPlot(other) == null, JSON.stringify(v.gardenHarvests));
  v.gardenHarvests[other] = C.learnedHarvests;
  msg = G.villagerSowPlot(other);
  ok(`${C.learnedHarvests} harvests brought in: the bus driver has learned the rows and sows`, !!msg && beds()[0].pid === wild.id && beds()[0].sownBy === other, JSON.stringify({ msg, bed: beds()[0] }));
  // A plant trade sows, as before.
  emptyBeds(1); v.gardenHarvests = {};
  setOcc(plain, 'market gardener');
  ok('a market gardener sows, as before', !!G.villagerSowPlot(plain) && beds()[0].pid === wild.id);
  setOcc(plain, 'schoolteacher');
  // The player is not gated: a schoolteacher player sows any plant they know.
  {
    emptyBeds(1);
    const pv = G.getPerson(G.villagerId); const occ0 = pv && pv.formerOccupation; if (pv) pv.formerOccupation = 'schoolteacher';
    G.state.codex.plants = G.state.codex.plants || {};
    G.state.codex.plants[foreign.id] = Object.assign({ level: 1 }, G.state.codex.plants[foreign.id] || {}, { level: Math.max(1, (G.state.codex.plants[foreign.id] || {}).level || 1) });
    s.abilities = (s.abilities || []).filter(a => !/green_/.test((a && a.id) || a));
    s.inventory = (s.inventory || []).filter(i => i.plantId !== foreign.id);
    s.inventory.push(G.foodForageItem(foreign, true, 2, 2 * foreign.caloriesPerUnit, s.day, {}));
    const h = G.gardenHome(); G.map.px = h.x; G.map.py = h.y; s.insideHaven = false;
    const r = await quietLog(() => G.sowPlot(foreign.id));
    ok('the player, a schoolteacher with no garden magic, still sows a plant they know (not gated)', !!r && beds()[0].pid === foreign.id, JSON.stringify({ r: !!r, bed: beds()[0], last: say.slice(-2) }));
    if (pv) pv.formerOccupation = occ0;
  }

  // 1b. EACH REASON ALONE, THROUGH A REAL GARDEN DAY (w8 2026-12-26, the
  // lead's order). Normal play rarely meets a resident who may sow (garden
  // sow 16: 4 to 8 runs of 16 per bot), so the sow is proven here by direct
  // scenes: one resident, one reason, the real day (resolveOneAssignment
  // task 'garden'), and gardenSowReasons names that reason and no other.
  // The control is the old rule (trade only) put back in gardenSowReasons:
  // the magic and learned-rows scenes must then sow nothing, so these checks
  // fail without the new rule.
  {
    v.npcAbilities[plain] = []; v.npcAbilities[other] = []; v.npcAbilities[caster] = [];
    setOcc(plain, 'schoolteacher'); setOcc(other, 'bus driver'); setOcc(caster, 'accountant'); v.gardenHarvests = {};
    const day = async (vid) => { emptyBeds(1); pantryStock(40000); v.assignments = {}; v.taskLeads = {}; v.gardenKeeper = vid; v.gardenKeeperDay = -1;
      await quietLog(() => G.resolveOneAssignment(vid, { task: 'garden' })); return beds()[0]; };
    const scenes = [
      // A trade and learned rows sow only what is worth a day: someone else's
      // magic at Haven makes the bed worth it (the full rule is in section 1).
      ['trade', () => { v.npcAbilities[caster] = ['green_thumb']; setOcc(plain, 'market gardener'); return plain; }, () => setOcc(plain, 'schoolteacher')],
      ['magic', () => { v.npcAbilities[plain] = ['green_thumb']; return plain; }, () => { v.npcAbilities[plain] = []; }],
      // Learned rows, the same way.
      ['learned', () => { v.npcAbilities[caster] = ['green_thumb']; v.gardenHarvests[other] = C.learnedHarvests; return other; }, () => { v.gardenHarvests = {}; }],
    ];
    const results = {};
    for (const [why, set, undo] of scenes) {
      const vid = set();
      const r = G.gardenSowReasons(vid) || {};
      const named = ['trade', 'magic', 'learned'].filter(k => r[k]);
      const bed = await day(vid);
      results[why] = bed.pid != null && bed.sownBy === vid;
      ok(`${why} alone: a real garden day sows the bed, and gardenSowReasons names only ${why}`, results[why] && named.length === 1 && named[0] === why, JSON.stringify({ named, bed: { pid: bed.pid, sownBy: bed.sownBy } }));
      undo();
      const bed2 = await day(vid);
      ok(`${why} taken away (anything else in the scene kept): the same day sows nothing`, bed2.pid == null && !G.gardenMaySow(vid), JSON.stringify({ pid: bed2.pid, reasons: G.gardenSowReasons(vid) }));
      v.npcAbilities[caster] = [];
    }
    ok('the player has no sow reasons (not gated, not counted)', G.gardenSowReasons(G.villagerId) == null);
    // Control: the old rule put back. Magic and learned rows no longer sow;
    // the trade still does.
    const sr = G.gardenSowReasons;
    G.gardenSowReasons = function (vid) { const r = sr.apply(this, arguments); return r && { trade: r.trade, magic: false, learned: false }; };
    const ctl = {};
    try {
      for (const [why, set, undo] of scenes) { const vid = set(); const bed = await day(vid); ctl[why] = bed.pid != null && bed.sownBy === vid; undo(); v.npcAbilities[caster] = []; }
    } finally { G.gardenSowReasons = sr; }
    ok('control, the old trade-only rule: the magic and learned scenes sow nothing, the trade scene still sows', ctl.trade === true && ctl.magic === false && ctl.learned === false, JSON.stringify(ctl));
    setOcc(plain, 'schoolteacher'); setOcc(other, 'bus driver'); setOcc(caster, 'accountant');
  }

  // 2. THE SEED IS REAL. Gathered seed: grows wild here, in season, the
  // gathering costs labour, and no store changes.
  v.npcAbilities[plain] = ['green_thumb'];
  // A fed pantry, not a full one (a full pantry sends the day's hands to
  // other work: the full-pantry rule).
  emptyBeds(1); pantryStock(40000);
  const sd = G.gardenSeedFor(plain, wild.id);
  const forageDay = G.data.characterGen.workFood.kcalPerPart * 3;
  ok('wild and in season: the seed is gathered, its gathering priced as foraging that much of it', sd && sd.how === 'gathered' && Math.abs(sd.labourDays - C.seedUnits * wild.caloriesPerUnit / forageDay) < 1e-9, JSON.stringify({ sd, forageDay }));
  {
    const p0 = G.pantryKcal(), own0 = G.ownStoreKcal(plain);
    v.assignments = {}; v.taskLeads = {}; v.gardenKeeper = plain; v.gardenKeeperDay = -1;
    const n0 = say.length; G.gardenLastSeedWork = 0;
    await quietLog(() => G.resolveOneAssignment(plain, { task: 'garden' }));
    ok('a real garden day sows the bed from gathered seed', beds()[0].pid === wild.id, JSON.stringify(beds()[0]));
    // The dawn screen reads nightWord, not the log (w8 2026-12-26).
    { const nw = G.state.nightWord; ok('the sowing is kept for the next dawn screen, with where the seed came from', !!nw && nw.day === (s.day || 0) + 1 && (nw.items || []).some(i => i.kind === 'garden' && /sowed/.test(i.text) && /seed gathered from the wild/.test(i.text)), JSON.stringify(nw)); }
    ok('and charges the gathering as that day\'s labour', Math.abs((G.gardenLastSeedWork || 0) - sd.labourDays) < 1e-9 && sd.labourDays > 0, String(G.gardenLastSeedWork));
    ok('gathered seed takes nothing from the pantry or the sower\'s store', G.pantryKcal() === p0 && G.ownStoreKcal(plain) === own0, JSON.stringify({ p0, p1: G.pantryKcal() }));
  }
  // The gathering is real work in the day's budget: with seed that takes a
  // whole day to gather, one garden day sows one bed, not two.
  {
    const u0 = C.seedUnits, sowWork = G.gardenLabour(wild.id, 'sow');
    C.seedUnits = Math.ceil(forageDay / wild.caloriesPerUnit) + 1;
    emptyBeds(2); pantryStock(40000); v.gardenKeeperDay = -1; v.assignments = {};
    await quietLog(() => G.resolveOneAssignment(plain, { task: 'garden' }));
    const sownN = beds().filter(b => b.pid).length;
    C.seedUnits = u0;
    emptyBeds(2); pantryStock(40000); v.gardenKeeperDay = -1; v.assignments = {};
    await quietLog(() => G.resolveOneAssignment(plain, { task: 'garden' }));
    const sownN2 = beds().filter(b => b.pid).length;
    ok('a day\'s gathering fills the day: one bed sown, where light seed lets two be sown', sowWork < 0.5 && sownN === 1 && sownN2 === 2, JSON.stringify({ sowWork, heavy: sownN, light: sownN2 }));
  }
  // Out of season: nothing to gather.
  const se0 = G.season;
  {
    const outId = '__none__';
    G.season = function () { const r = se0.apply(this, arguments); return Object.assign({}, r, { id: outId }); };
    emptyBeds(1);
    ok('out of season: no seed to gather', !G.gardenInSeason(wild.id) && G.gardenSeedFor(plain, wild.id) == null, JSON.stringify(wild.seasons));
    ok('and no sowing', G.villagerSowPlot(plain) == null && beds()[0].pid == null);
  }
  // From here the crop is out of season (nothing to gather), so only a
  // store can give seed. The crop that grows nowhere near Haven is checked
  // for wild seed directly (it would not pay a bed here anyway).
  emptyBeds(1); pantryStock(100000);
  ok('a crop that grows nowhere near Haven has no seed in the wild', G.gardenSeedFor(plain, foreign.id) == null);
  const crop = wild;
  // Plain "Foraged food" in the pantry holds no seed.
  v.pantry.push({ name: 'Foraged food', kcalEach: crop.caloriesPerUnit, units: 40, spoilDay: (s.day || 0) + 30, safe: true, edible: true, kg: 0.1 });
  ok('generic foraged food in the pantry is not seed', G.gardenSeedFor(plain, crop.id) == null && G.villagerSowPlot(plain) == null);
  // Named pantry rows the bearer brought home: seed, taken exactly.
  named(crop.id, C.seedUnits + 1);
  {
    const p0 = G.pantryKcal(), u0 = v.pantry.filter(i => i.plantId === crop.id).reduce((t, i) => t + i.units, 0);
    ok('two named units in a fed Haven\'s pantry are seed', (G.gardenSeedFor(plain, crop.id) || {}).how === 'pantry', JSON.stringify({ nights: G.pantryDaysEstimate() }));
    msg = G.villagerSowPlot(plain);
    const u1 = v.pantry.filter(i => i.plantId === crop.id).reduce((t, i) => t + i.units, 0);
    ok('the resident sows from them', !!msg && beds()[0].pid === crop.id && /seed from the pantry/.test(msg), msg);
    ok('exactly seedUnits leave the pantry, and the pantry falls by exactly their food', u0 - u1 === C.seedUnits && Math.abs((p0 - G.pantryKcal()) - C.seedUnits * crop.caloriesPerUnit) < 1e-6, JSON.stringify({ u0, u1, p0, p1: G.pantryKcal() }));
    ok('the bed holds no food until it is harvested', G.plotRipe(beds()[0], s.day || 0) === false);
  }
  // Never the last food of a hungry Haven.
  emptyBeds(1); pantryStock(0); named(crop.id, C.seedUnits);
  ok('Haven down to its last night: the named units are not taken for seed', G.pantryDaysEstimate() <= 1 && G.gardenSeedFor(plain, crop.id) == null && G.villagerSowPlot(plain) == null && v.pantry.some(i => i.plantId === crop.id && i.units === C.seedUnits), JSON.stringify({ nights: G.pantryDaysEstimate() }));
  // Carried: their own store, taken exactly; the pantry untouched.
  emptyBeds(1); pantryStock(0);
  {
    const st = G.ownStore(plain); st.length = 0;
    st.push({ name: crop.name, plantId: crop.id, kcalEach: crop.caloriesPerUnit, units: C.seedUnits, spoilDay: (s.day || 0) + 30, safe: true, edible: true, kg: 0.1 });
    const o0 = G.ownStoreKcal(plain), p0 = G.pantryKcal();
    msg = G.villagerSowPlot(plain);
    ok('seed carried in their own store is sown, even when Haven is hungry (it is theirs)', !!msg && beds()[0].pid === crop.id && /seed from their own store/.test(msg), msg);
    ok('exactly that seed leaves their store, and the pantry is untouched', Math.abs((o0 - G.ownStoreKcal(plain)) - C.seedUnits * crop.caloriesPerUnit) < 1e-6 && G.pantryKcal() === p0, JSON.stringify({ o0, o1: G.ownStoreKcal(plain) }));
  }
  // Spoiled seed is not seed.
  emptyBeds(1); pantryStock(100000); named(crop.id, C.seedUnits); v.pantry[v.pantry.length - 1].spoilDay = (s.day || 0);
  ok('spoiled named units are not seed (a fed Haven, so only the spoiling stops it)', G.pantryDaysEstimate() > 1 && G.gardenSeedFor(plain, crop.id) == null, JSON.stringify({ nights: G.pantryDaysEstimate() }));

  G.season = se0;
  G.say = say0;
  console.log(`test-garden-sow: ${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
