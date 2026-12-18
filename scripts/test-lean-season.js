#!/usr/bin/env node
// test-lean-season.js: a temperate winter is a lean season (villagePressure.js
// isLeanSeason). w5's measurement (evidence/2026-12-17/landing-endings): with
// lean judged on the early-softened food value and a strict <, winter in
// eastern woodland, temperate Europe and east Asia sat just above
// pressure.leanBelow, so 576 fixed-landing runs saw 0 lean days. Lean is now
// the land's own season (region x season, before seasonSeverity softens how
// hard it bites) at or under leanBelow. On the real engine:
// 1. A winter whose land food is exactly leanBelow is lean (the boundary).
// 2. A winter just under the line is lean on day 1, while the curve softens
//    the food it gives above leanBelow (fixture data for 1-2).
// 3. The real data: eastern-woodland, temperate-Europe and east-Asian winters are lean.
// 4. Fall and summer are not lean; a region's plenty is not lean.
// 5. The wiring reads it: the lean warning looks ahead into winter, and the
//    winter put-by (hardSeasonAhead) sees winter as here.
// Each claim is broken by a mutant in scripts/mutants.json (lean-season-*).
// Usage: node scripts/test-lean-season.js [seed]
'use strict';
const path = require('path');
const { loadGame, setupGame, quietLog } = require(path.join(__dirname, 'sim-harness.js'));
let pass = 0, fail = 0;
const ok = (name, cond, extra) => { if (cond) { pass++; console.log('ok - ' + name); } else { fail++; console.log('FAIL - ' + name + (extra ? ' :: ' + extra : '')); } };

(async () => {
  const seed = Number(process.argv[2]) || 7;
  const { Game: G } = await loadGame({ seed });
  await quietLog(() => setupGame(G, 'Columbus, Ohio'));
  const P = G.data.difficultyCurve ? G.data.difficultyCurve.pressure : null;
  const below = (P && P.leanBelow) || 0.85;
  let region = 'na_eastern_woodlands', season = 'winter';
  G.activeRegion = () => ({ id: region });
  G.season = () => ({ id: season, temp: season === 'winter' ? 'cold' : 'mild' });
  const at = (r, s, d) => { region = r; season = s; const a = G.seasonAbundance(d || 1); return { lean: G.isLeanSeason(d || 1), food: +a.food.toFixed(3), land: +(a.landFood || 0).toFixed(3) }; };

  const R = P.abundance.regions;
  const realWinter = {}; for (const r of ['na_eastern_woodlands', 'eu_temperate', 'east_asia']) realWinter[r] = R[r].seasons.winter.food;
  // 1. the boundary: a land whose winter gives exactly leanBelow is lean
  R.na_eastern_woodlands.seasons.winter.food = below / ((R.na_eastern_woodlands.base || {}).food || 1);
  const ew = at('na_eastern_woodlands', 'winter');
  ok('a winter whose land food is exactly at the lean line is lean', ew.lean && Math.abs(ew.land - below) < 1e-6, JSON.stringify(ew));
  // 2. the softened value does not hide winter: land just under the line,
  // softened on day 1 to above it
  R.na_eastern_woodlands.seasons.winter.food = (below - 0.05) / ((R.na_eastern_woodlands.base || {}).food || 1);
  const soft = at('na_eastern_woodlands', 'winter');
  ok('a winter under the line is lean on day 1 though the curve softens its food above the line', soft.lean && soft.food > below && soft.land < below, JSON.stringify(soft));
  for (const r in realWinter) R[r].seasons.winter.food = realWinter[r];
  // 3. the real data: every temperate winter is lean
  const real = ['na_eastern_woodlands', 'eu_temperate', 'east_asia'].map(r => Object.assign({ r }, at(r, 'winter')));
  ok('eastern-woodland, temperate-Europe and east-Asian winters are lean', real.every(x => x.lean), JSON.stringify(real));
  // 4. not lean
  const notLean = [['na_eastern_woodlands', 'fall'], ['na_eastern_woodlands', 'summer'], ['eu_temperate', 'summer'], ['east_asia', 'fall'], ['sa_amazon', 'dry']].map(([r, s]) => Object.assign({ r, s }, at(r, s)));
  ok('fall, summer and a region\'s plenty are not lean', notLean.every(x => !x.lean), JSON.stringify(notLean));

  // 5. wiring: the lean warning and the winter put-by read it
  region = 'na_eastern_woodlands';
  G.season = (d) => ({ id: d >= 6 ? 'winter' : 'fall', temp: d >= 6 ? 'cold' : 'mild' });
  const ahead = G.leanSeasonAhead(1);
  ok('the lean warning looks ahead into the coming winter', !!ahead && ahead.season === 'winter' && ahead.inDays === 5, JSON.stringify(ahead));
  G.season = () => ({ id: 'winter', temp: 'cold' });
  const hs = G.hardSeasonAhead ? G.hardSeasonAhead() : null;
  ok('the winter put-by sees winter as here', !!hs && hs.inDays === 0, JSON.stringify(hs));

  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
