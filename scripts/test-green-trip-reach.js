#!/usr/bin/env node
// Trip range that grows over the run (the agreed sketch, Steve 2026-12-27:
// trip length "Grows over the run"). Game.tripReach() says how many tiles
// out from Haven a round trip starting now reaches on what the bearer
// carries: each tile out and each tile back is a journeys.js leg (8 ticks,
// 8 walking steps' kcal), and each night the trip crosses costs a night's
// eating and drinking at the same overnight rates as the walk home.
// Usage: node scripts/test-green-trip-reach.js
'use strict';
const K = require('./godpath/lib');
const T = K.reporter('green-trip-reach');

(async () => {
  const G = await K.load({ seed: Number(process.env.TEST_SEED || 7) });
  K.newRun(G);
  T.ok('the field can say how far a trip reaches', typeof G.tripReach === 'function');
  if (typeof G.tripReach !== 'function') return T.done();
  const s = G.state.scholar, C = globalThis.Scattering.calories, DAY = G.TIME.TICKS_PER_DAY;
  const step = G.walkStepKcal(), LEG = 8;
  // Independent of greenField: the overnight rates calories.js charges.
  const nightKcal = C.dailyNeed(s) + G.metabolicDaily();
  const nightHyd = C.hydrationBurn(s, { weather: G.state.weather, dayTicks: DAY });
  // The reference: the largest d whose 2d legs, plus the nights they cross, fit.
  const expect = (dayTicks, haveKcal, haveHyd) => {
    let best = 0;
    for (let d = 1; d <= 40; d++) {
      const ticks = 2 * d * LEG, nights = Math.floor((dayTicks + ticks) / DAY);
      if (haveKcal < ticks * step + nights * nightKcal) break;
      if (nights > 0 && !(haveHyd > nights * nightHyd)) break;
      best = d;
    }
    return best;
  };

  T.section('on the belly alone, at dawn');
  s.inventory = []; s.water = []; s.kcal = 2200; s.hydration = 100; s.dayTicks = 0;
  const dawn = G.tripReach();
  T.ok('a trip reaches some way', dawn.tiles >= 1, JSON.stringify(dawn));
  T.ok('each tile out and back is a journey leg of 8 ticks and 8 steps', dawn.tiles === expect(0, 2200, 100) && dawn.needKcal === 2 * dawn.tiles * LEG * step, JSON.stringify(dawn));
  T.ok('a belly that cannot also pay a night stops the trip before dark', dawn.nights === 0 && 2 * (dawn.tiles + 1) * LEG >= DAY && 2200 < nightKcal + 2 * (dawn.tiles + 1) * LEG * step, JSON.stringify({ dawn, nightKcal }));

  T.section('late in the day');
  s.dayTicks = 400;
  const late = G.tripReach();
  T.ok('late in the day the same belly reaches less far', late.tiles < dawn.tiles && late.tiles === expect(400, 2200, 100), JSON.stringify(late));

  T.section('what you carry');
  s.dayTicks = 0;
  s.inventory = [{ name: 'Smoked meat', kcalEach: 500, units: 12, edible: true }];
  s.water = [{ liters: 1 }, { liters: 1 }];
  const fed = G.tripReach();
  T.ok('carried food and water are counted', fed.foodKcal === 6000 && fed.waterL === 2, JSON.stringify(fed));
  T.ok('carrying more makes the trip reach further', fed.tiles > dawn.tiles, JSON.stringify({ dawn: dawn.tiles, fed: fed.tiles }));
  T.ok('a trip that crosses a night pays the night at the walk home\'s overnight rates', fed.nights >= 1 && fed.needKcal === 2 * fed.tiles * LEG * step + fed.nights * nightKcal && fed.needHyd === fed.nights * nightHyd, JSON.stringify({ fed, nightKcal, nightHyd }));
  T.ok('the reach is the largest trip that fits', fed.tiles === expect(0, 2200 + 6000, 100 + 100), JSON.stringify(fed));
  s.water = [];
  const dry = G.tripReach();
  T.ok('without water the same food does not carry you through a night you cannot drink', dry.tiles === expect(0, 8200, 100) && dry.tiles <= fed.tiles, JSON.stringify(dry));

  T.section('the night costs the same as on the walk home');
  T.ok('homeReach and tripReach price a night the same', G.greenNightCost().nightKcal === nightKcal && G.greenNightCost().nightHyd === nightHyd);
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
