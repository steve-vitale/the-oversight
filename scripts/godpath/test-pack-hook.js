#!/usr/bin/env node
// The pack counter counts what it says it counts (2026-12-26, the lead: a test
// that fails if the supper field stays empty). The one before it had a supper
// field nothing ever wrote, and two 64s reported it as zero. Proves, through
// the game's own supper and packing:
//   - every food field fills, and with the kcal the pack really gave up;
//   - supper at Haven and a meal on the road are told apart;
//   - what is carried over and what is thrown away are told apart;
//   - it changes nothing: the same days, counted and not, end the same;
//   - a build where nobody can eat a pack at home says null, not zero.
// Usage: node scripts/godpath/test-pack-hook.js [seed]
'use strict';
const K = require('./lib'), T = K.reporter('pack-hook'), H = require('../pack-hook');
const seed = Number(process.argv.slice(2).find(a => /^\d+$/.test(a))) || 9;

(async () => {
  const G = await K.load({ seed });
  const ORIG = {}; for (const k of ['packKcal', 'packMeal', 'packEat', 'settleGifts']) ORIG[k] = G[k];
  let s, v, id;
  function fresh() {
    G.over = false; G.won = false; G.tbfight = null; K.newRun(G);
    s = G.state.scholar; v = G.state.village; const me = G.villagerId; id = v.roster.filter(x => x !== me && G.npcAge(x) >= 18)[0];
    s.day = 40; v.roster = [me, id]; v.party = []; v.followers = []; v.health = { [id]: 100 }; v.pack = {}; v.ownStores = {}; v.npcAbilities = {}; v.away = {}; G.vpOf(id).kcalPerDay = 1800;
    v.pantry = [{ name: 'Prepared stores', units: 4000, kcalEach: 500, safe: true, spoilDay: 9999 }];
  }
  const out = () => { v.away = { [id]: { until: 9999, reason: 'fishing' } }; };
  const still = { mealRhythm: () => 'steady', wellFedPlate: () => 1, villagerDayProduction: () => 0 };
  function supper() {
    const was = {}; for (const k in still) { was[k] = G[k]; G[k] = still[k]; }
    try { return G.villagerMealDay(id, G.vpOf(id), v, {}); } finally { Object.assign(G, was); }
  }
  // two days on the road, home for supper with food left over, out again, and a
  // pack that goes off before it is opened
  function days() {
    fresh(); out(); s.day++; supper(); s.day++; supper(); const left = G.packLeft(id);
    v.away = {}; s.day++; supper();
    out(); s.day++; supper(); v.pack[id].goes = s.day; s.day++; const off = v.pack[id].kcal; supper();
    return { left, off, pantry: v.pantry.map(i => [i.name, i.units]), pack: v.pack[id] };
  }
  const plain = JSON.stringify(days());
  const E = H.attach(G), ran = days();
  T.ok('counting changes nothing', JSON.stringify(ran) === plain, plain + ' ' + JSON.stringify(ran));
  T.ok('no errors, nothing missing', E.errs === 0 && !E.missing, JSON.stringify([E.firstErr, E.missing]));
  T.ok('supper at Haven out of a pack is counted, kcal for kcal', ran.left > 0 && E.home && E.home.suppers === 1 && E.home.kcal === ran.left, JSON.stringify([ran.left, E.home]));
  T.ok('meals on the road are counted apart from it', E.away.meals === 4 && E.away.kcal === 4 * 1800, JSON.stringify(E.away));
  T.ok('food carried into the next pack is counted', E.kept > 0, String(E.kept));
  T.ok('food gone off in a pack is counted as lost, and only that', ran.off > 0 && E.lost === ran.off, JSON.stringify([ran.off, E.lost]));
  T.ok('packs, what went into them, and every day of eating', E.packs === 4 && E.drawn > 0 && E.suppers === 5 && E.ate > 0, JSON.stringify([E.packs, E.drawn, E.suppers, E.ate]));
  T.ok('what went in is what came out, was lost, or is still there', Math.abs(E.drawn - (E.away.kcal + E.home.kcal + E.lost + v.pack[id].kcal)) < 1, JSON.stringify(E));

  Object.assign(G, ORIG); G.packEat = undefined;
  const old = H.attach(G);
  T.ok('a build where nobody can eat a pack at home says so, not zero', old.home === null, JSON.stringify(old.home));
  Object.assign(G, ORIG);

  fresh(); const t = H.tableEnd(G);
  T.ok('how the run stood with the Table is read, and says how far short', !t.error && t.day === 40 && t.won === false && typeof t.ready === 'boolean' && t.need > 0 && (t.best === null ? t.short === null : t.short >= 0), JSON.stringify(t));
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
