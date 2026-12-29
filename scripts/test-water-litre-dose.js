#!/usr/bin/env node
// test-water-litre-dose.js (field lane C21, 2026-12-28): one dose per litre of
// unboiled water for everyone. Steve picked "One dose per litre for
// everyone, about 0.10, judged by a run." game.js unboiledDose is that rule;
// the bearer's bottle (drinkWater -> riskyWaterDose), the bearer's cup at the
// cistern (drinkCisternCreek) and a resident's day (villageDrinks ->
// villageSicknessTick, their own litres) all read it.
// Control: against the old code (a bottle 0.3 a drink, the cup 0.10 a 2 L
// day, a resident dosed by the village's flag) the parity claims fail.
// Usage: node scripts/test-water-litre-dose.js [seed]
'use strict';
const path = require('path');
const { loadGame, setupGame, quietLog } = require(path.join(__dirname, 'sim-harness.js'));
let pass = 0, fail = 0;
const ok = (name, cond, extra) => { if (cond) { pass++; console.log('ok - ' + name); } else { fail++; console.log('FAIL - ' + name + (extra ? ' :: ' + extra : '')); } };
const near = (a, b) => Math.abs(a - b) < 1e-9;
(async () => {
  const { Game: G } = await loadGame({ seed: Number(process.argv[2]) || 7 });
  await quietLog(() => setupGame(G, 'Columbus, Ohio'));
  const v = G.state.village, s = G.state.scholar;
  const load = who => (G.bodyLoad(who, 'water') || {}).load || 0;
  // a fresh load starts part full (bodyLoad), so each scene starts at zero
  const reset = who => { G.clearBodyLoad(who, 'water'); G.bodyLoad(who, 'water').load = 0; };
  ok('scene: the litre dose is 0.10', G.UNBOILED_LITRE_DOSE === 0.10, String(G.UNBOILED_LITRE_DOSE));
  // 1. The bearer's bottle: one litre, one dose.
  reset('scholar'); s.hydration = 0;
  s.water = [{ liters: 1, quality: 'risky', source: 'test' }];
  await quietLog(() => G.drinkWater());
  const bottle = load('scholar');
  ok('a risky bottle (one litre) loads 0.10', near(bottle, 0.10), String(bottle));
  // 2. The bearer's cup at the cistern: each litre the same.
  G.playerAtHaven = () => true; G.pantryInReach = () => true;
  if (G.favorHomePoint) { const h = G.favorHomePoint(); if (h) { G.map.px = h.x; G.map.py = h.y; } }
  G.havenFuelLogs = () => 0;
  v.water = { clean: 0, dirty: 50 }; reset('scholar'); s.hydration = 60; s.water = [];
  const r1 = await quietLog(() => G.drinkCisternCreek());
  const cup1 = load('scholar');
  ok('scene: one litre from the cistern\'s creek side', r1 && r1.litres === 1, JSON.stringify(r1));
  ok('a litre at the cistern loads what a litre from a bottle loads', near(cup1, bottle), cup1 + ' vs ' + bottle);
  s.hydration = 0;
  const r2 = await quietLog(() => G.drinkCisternCreek());
  ok('two more litres load two more doses', r2 && r2.litres === 2 && near(load('scholar') - cup1, 0.20), String(load('scholar') - cup1));
  // 3. A resident: their own litres through villageDrinks and the sickness tick.
  const res = (v.roster || []).filter(id => id !== G.villagerId && G.getPerson(id) && !(G.vpOf(id) || {}).dead);
  const [a, b] = res;
  v.sick = {}; v.health = v.health || {}; for (const id of res) { v.health[id] = 100; reset(id); }
  delete v.triageHygiene; if (v.warded) for (const id of res) delete v.warded[id];
  const need = 2 * res.length;
  v.water = { clean: need - 2, dirty: 50 };
  await quietLog(() => G.villageDrinks());
  const dl = Object.assign({}, v.dirtyLitres || {});
  const drank = Object.keys(dl);
  ok('scene: clean runs out, so exactly one resident drinks 2 L of creek water', drank.length === 1 && dl[drank[0]] === 2, JSON.stringify(dl));
  await quietLog(() => G.villageSicknessTick());
  const who = drank[0], other = res.find(id => id !== who);
  ok('the resident who drank 2 L of creek water loads 0.20: 0.10 a litre, like the bearer', near(load(who), 0.20), String(load(who)));
  ok('a resident who drank clean water that day takes no dose', near(load(other), 0), String(load(other)));
  ok('the count is consumed by the tick', v.dirtyLitres == null);
  // 4. A full load sickens through the same path, cup or bottle.
  reset('scholar'); G.bodyLoad('scholar', 'water').load = 0.95; s.hydration = 0;
  s.water = [{ liters: 1, quality: 'risky', source: 'test' }];
  const hp0 = s.health;
  await quietLog(() => G.drinkWater());
  ok('a bottle that fills the load sickens (gut rot)', G.hasStatus('scholar', 'gutrot') && s.health <= hp0 - 5);
  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
