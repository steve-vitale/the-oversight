#!/usr/bin/env node
// Can I get home (the agreed sketch's home line; the lead's list of what the
// real game lacked: "a check that you carry enough to get home").
// Game.homeReach() weighs what the bearer carries against the walk back:
// the game's own way home (journeyHomePlan: its legs, ticks and walking
// kcal) and, for every night the walk crosses, the game's own overnight
// costs (calories.js dailyNeed + metabolicDaily, hydrationBurn), against
// the belly and the food carried, and hydration plus 50 a carried litre.
// Usage: node scripts/test-green-home-reach.js
'use strict';
const K = require('./godpath/lib');
const T = K.reporter('green-home-reach');

(async () => {
  const G = await K.load({ seed: Number(process.env.TEST_SEED || 7) });
  K.newRun(G);
  T.ok('the field can say whether you can get home', typeof G.homeReach === 'function');
  if (typeof G.homeReach !== 'function') return T.done();
  const s = G.state.scholar, C = globalThis.Scattering.calories;
  T.ok('at Haven you are home', G.homeReach().home === true);

  // Two world tiles out.
  for (let i = 0; i < 2; i++) {
    const x = G.map.px, y = G.map.py;
    for (const [dx, dy] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) { G.travelTo(x + dx, y + dy); if (G.map.px !== x || G.map.py !== y) break; }
  }
  const plan = G.journeyHomePlan();
  T.ok('the bearer is out, with a way home', plan && plan.legs >= 1, plan && plan.legs);
  if (!plan) return T.done();

  T.section('a walk inside the day');
  s.dayTicks = 0;
  let r = G.homeReach();
  T.ok('the walk back is the way home the game plans', r.legs === plan.legs && r.ticks === plan.ticks, JSON.stringify(r));
  T.ok('inside the day there is no night out, and only the walking costs food', r.nights === 0 && r.needKcal === plan.kcal && r.needHyd === 0, JSON.stringify(r));

  T.section('a walk that crosses the night');
  s.dayTicks = G.TIME.TICKS_PER_DAY - 1;
  r = G.homeReach();
  const nightKcal = C.dailyNeed(s) + G.metabolicDaily(), nightHyd = C.hydrationBurn(s, { weather: G.state.weather, dayTicks: G.TIME.TICKS_PER_DAY });
  T.ok('setting out at the day\'s last tick, the walk is a night out', r.nights === 1, r.nights);
  T.ok('a night out costs a night\'s eating and drinking at the overnight rates', r.needKcal === plan.kcal + nightKcal && r.needHyd === nightHyd, JSON.stringify({ r, nightKcal, nightHyd }));

  // Empty pack, empty bottles, a thin belly: short.
  const keep = { kcal: s.kcal, hyd: s.hydration, inv: s.inventory, water: s.water };
  s.inventory = []; s.water = []; s.kcal = 300; s.hydration = 20;
  r = G.homeReach();
  T.ok('with nothing carried and a thin belly, not enough', r.verdict === 'short' && r.foodKcal === 0 && r.waterL === 0, JSON.stringify(r));
  // Exactly the night's need: just enough.
  s.kcal = r.needKcal; s.hydration = r.needHyd;
  r = G.homeReach();
  T.ok('with exactly what the night takes, just enough', r.verdict === 'tight', JSON.stringify(r));
  // A night spare, from food carried and water carried.
  s.kcal = 0; s.hydration = 0;
  s.inventory = [{ name: 'Smoked meat', kcalEach: 500, units: Math.ceil((r.needKcal + nightKcal) / 500), edible: true }];
  s.water = Array.from({ length: Math.ceil((r.needHyd + nightHyd) / 50) }, () => ({ liters: 1, quality: 'clean' }));
  r = G.homeReach();
  T.ok('carried food and water count, a night to spare is enough', r.verdict === 'enough' && r.foodKcal >= r.needKcal && r.waterL > 0, JSON.stringify(r));
  // Food you cannot eat does not count.
  s.inventory = [{ name: 'Strange root', kcalEach: 5000, units: 1, edible: false }];
  r = G.homeReach();
  T.ok('food not known to be food does not count', r.foodKcal === 0, r.foodKcal);
  Object.assign(s, { kcal: keep.kcal, hydration: keep.hyd, inventory: keep.inv, water: keep.water });
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
