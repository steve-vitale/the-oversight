// test-far-season.js — a neighbour off-screen lives the same year Haven does
// (coordinator 2026-12-17: "The far sim gets the same season and difficulty
// curve as Haven. Off-screen neighbours shouldn't live in a kinder world than
// on-screen ones.").
//
// Proves, on the shared kit (scripts/godpath/lib.js):
//   1. farLandFactor(day) is the difficulty curve's production times the
//      season's food for that world day, the factors villagerMealDay applies
//      to Haven's own people; late in the run it is under 1
//   2. simVillageDay (the far record's lived day) takes in what its people's
//      food trips bring, and Haven's season cuts those trips as it cuts
//      Haven's own (P2 foraging, 2026-12-29)
//   3. _linkedVillageWeek (a linked village's week) is the daily life every
//      village lives, so it lives the same year as the rest (P2, 2026-12-29:
//      it was a light abstract week, the old foraging stand-in's second copy)
//
// Run: node scripts/godpath/test-far-season.js
'use strict';
const K = require('./lib');
const T = K.reporter('test-far-season');

(async () => {
  const G = await K.load({ seed: 61905 });
  K.newRun(G);

  T.section('1. the land factor is Haven\'s');
  const days = [1, 45, 70, 90];
  const same = days.every(d => Math.abs(G.farLandFactor(d) - G.curveAt(d).production * G.seasonFoodFactor(d)) < 1e-9);
  T.ok('curve production times season food, per world day', same, JSON.stringify(days.map(d => [d, +G.farLandFactor(d).toFixed(3)])));
  T.ok('late in the year the land gives less than the old flat 1', G.farLandFactor(90) < 1 && G.farLandFactor(90) < G.farLandFactor(1));

  T.section('2. the far record\'s day');
  // P2 foraging (2026-12-29), updated on purpose: their food is their
  // people's food trips (foodTripCatch), which read Haven's own season and
  // curve (seasonFoodFactor, curveValue production), not a separate land
  // factor over a turf formula.
  const ov = (G.state.otherVillages || []).find(o => o && o.population > 4);
  G.catchUpSim(ov); // profile and roster
  const sff0 = G.seasonFoodFactor;
  const day = (o, season) => {
    const v = JSON.parse(JSON.stringify(o));
    const real = G.state.otherVillages.indexOf(o);
    G.state.otherVillages[real] = v;
    // ((c) step 1, 2026-12-29, on purpose: water now competes for their hands;
    // a full cistern has no room for a run, so this food fixture weighs food alone)
    v.pantryKcal = 0; v.commons = null; v.water = { clean: v.waterCapL || 40, dirty: 0 };
    const snap = []; for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) { const t = G.tileAt(x, y); if (t) snap.push([t, t.stock, t.vigor]); }
    let trips = 0, sum = 0;
    const ftc = G.foodTripCatch;
    G.foodTripCatch = function () { const r = ftc.apply(this, arguments); trips++; sum += r.kcal; return r; };
    if (season != null) G.seasonFoodFactor = () => season;
    try { G.simVillageDay(v); } finally { G.foodTripCatch = ftc; G.seasonFoodFactor = sff0; G.state.otherVillages[real] = o; for (const [t, st, vg] of snap) { t.stock = st; t.vigor = vg; } }
    return { v, trips, sum };
  };
  const full = day(ov, 1), lean = day(ov, 0.3);
  T.ok('a hungry fire\'s people go out, and what they bring is their food', full.trips > 0 && Math.abs(full.sum - (full.v.pantryKcal + full.v.population * 2000)) <= 1, JSON.stringify({ trips: full.trips, sum: full.sum }));
  T.ok('the season cuts their trips as it cuts Haven\'s people\'s', lean.trips === full.trips && Math.abs(lean.sum - full.sum * 0.3) <= full.trips * 2, JSON.stringify({ full: full.sum, lean: lean.sum }));

  T.section('3. a linked village\'s week');
  // UPDATED ON PURPOSE 2026-12-29 (world P2, linked week): the week is no
  // longer its own abstract production (farLandFactor a day, 1500 + a roll
  // a head); it is the village's daily life, simVillageDay, a day at a time.
  const lv = (G.state.otherVillages || []).find(o => o && o !== ov && o.population > 2) || ov;
  const today = (G.state.scholar.day | 0);
  lv.day = today - 8; // it last lived eight nights ago: seven are owed
  const d0 = lv.day;
  let seen = [], draws = 0;
  const svd = G.simVillageDay, mr = Math.random;
  G.simVillageDay = function (v) { if (v === lv) seen.push(v.day); return svd.apply(this, arguments); };
  try {
    Math.random = function () { draws++; return mr(); };
    G._linkedVillageWeek(lv.id);
    Math.random = mr;
    T.ok('each of its seven owed days is lived by the daily rule, in order, once', seen.length === 7 && seen.every((d, i) => d === d0 + i), JSON.stringify({ d0, seen }));
    T.ok('it lives to the last night and no further', lv.day === today - 1, JSON.stringify({ day: lv.day, today }));
    T.ok('its week draws nothing from the shared dice (each day is its own stream)', draws === 0, 'draws=' + draws);
    seen = [];
    G._linkedVillageWeek(lv.id);
    T.ok('a second week call the same day lives no day again', seen.length === 0, JSON.stringify(seen));
  } finally { G.simVillageDay = svd; Math.random = mr; }
  T.done();
})().catch(e => { console.error(e && e.stack || e); process.exit(1); });
