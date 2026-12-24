// test-far-season.js — a neighbour off-screen lives the same year Haven does
// (coordinator 2026-12-17: "The far sim gets the same season and difficulty
// curve as Haven. Off-screen neighbours shouldn't live in a kinder world than
// on-screen ones.").
//
// Proves, on the shared kit (scripts/godpath/lib.js):
//   1. farLandFactor(day) is the difficulty curve's production times the
//      season's food for that world day, the factors villagerMealDay applies
//      to Haven's own people; late in the run it is under 1
//   2. simVillageDay (the far record's lived day) takes in what its hands
//      make times that factor, and its ranging is cut the same way; the day
//      read is the village's own world day (catch-up days each get their own)
//   3. _linkedVillageWeek (a linked village's light week) lives the same year,
//      the week that has passed and never days ahead of today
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
  const ov = (G.state.otherVillages || []).find(o => o && o.population > 4);
  G.catchUpSim(ov); // profile and roster
  const rand0 = Math.random, turf0 = G.turfKcal, land0 = G.farLandFactor;
  // fixed dice and an unstripped turf, so only the land factor moves
  const day = (o, landStub) => {
    const v = JSON.parse(JSON.stringify(o));
    v.day = 70; v.pantryKcal = 30000; v.population = 8; v.commons = null;
    if (landStub != null) G.farLandFactor = () => landStub;
    Math.random = () => 0.5;
    try { G.simVillageDay(v); } finally { Math.random = rand0; G.farLandFactor = land0; }
    return v;
  };
  G.turfKcal = () => 1e9;
  let seen = [];
  try {
    const flat = day(ov, 1);
    const need = 8 * 2000;
    const made1 = flat.pantryKcal - 30000 + need; // all from their hands: 8 people x perPerson x strategy
    T.ok('at a land factor of 1 their hands feed them (no ranging needed)', made1 >= need, String(made1));
    const L = 0.3; // hands short of need, ranging capped by the land
    const lean = day(ov, L);
    const handsL = made1 * L, rangedL = Math.min(Math.max(0, need - handsL), need * 0.6 * L);
    const expectL = 30000 + handsL + rangedL - need;
    T.ok('at 0.3 their hands make 0.3 of it and ranging covers at most 0.6 of need times 0.3', Math.abs(lean.pantryKcal - expectL) < 1, JSON.stringify({ got: Math.round(lean.pantryKcal), expect: Math.round(expectL) }));
    G.farLandFactor = function (d) { seen.push(d); return land0.call(this, d); };
    const real = day(ov, null);
    G.farLandFactor = land0;
    const handsR = made1 * G.farLandFactor(70), rangedR = Math.min(Math.max(0, need - handsR), need * 0.6 * G.farLandFactor(70));
    T.ok('unstubbed, it reads the village\'s own world day', seen[0] === 70, JSON.stringify(seen));
    T.ok('and lives by that day\'s factor', Math.abs(real.pantryKcal - (30000 + handsR + rangedR - need)) < 1, JSON.stringify({ got: Math.round(real.pantryKcal), land: +G.farLandFactor(70).toFixed(3) }));
  } finally { G.turfKcal = turf0; Math.random = rand0; G.farLandFactor = land0; }

  T.section('3. a linked village\'s week');
  seen = [];
  const lv = (G.state.otherVillages || []).find(o => o && o !== ov && o.population > 2) || ov;
  // The week is the one that has passed: the village is a week behind the
  // world (a linked week never lives days ahead of today; w10 2026-12-23).
  const s0 = G.state.scholar.day, d0 = lv.day || 0;
  G.state.scholar.day = d0 + 7;
  G.farLandFactor = function (d) { seen.push(d); return land0.call(this, d); };
  try { G._linkedVillageWeek(lv.id); } finally { G.farLandFactor = land0; }
  T.ok('each of its seven days reads that day\'s land', seen.length === 7 && seen.every((d, i) => d === d0 + i), JSON.stringify({ d0, seen }));
  seen = [];
  G.farLandFactor = function (d) { seen.push(d); return land0.call(this, d); };
  try { G._linkedVillageWeek(lv.id); } finally { G.farLandFactor = land0; G.state.scholar.day = s0; }
  T.ok('a village that has lived to today lives no days ahead of it', seen.length === 0 && lv.day === d0 + 7, JSON.stringify({ seen, day: lv.day, today: d0 + 7 }));
  T.done();
})().catch(e => { console.error(e && e.stack || e); process.exit(1); });
