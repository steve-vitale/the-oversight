#!/usr/bin/env node
// Trip range that grows over the run (the agreed sketch, Steve 2026-12-27:
// trip length "Grows over the run"). Game.tripReach() says how many tiles
// out from Haven a round trip starting now reaches on what the bearer
// carries: each tile out and each tile back is a journeys.js leg (8 ticks,
// 8 walking steps' kcal), and the body's drain over the trip's ticks (early
// stakes, Steve 2027-01-01: the day drains dailyNeed and hydrationBurn as
// it passes, the night settles the rest), each night crossed adding the
// abilities' price, at the same rates as the walk home.
// Design changed on purpose (2027-01-01): a trip inside the day now costs
// the body's burn while it walks, not its steps alone.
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
  // Independent of greenField: the rates calories.js bills. The day's need
  // and the night's water (resolveDay runs with the day's ticks reset).
  const need = C.dailyNeed(s), met = G.metabolicDaily();
  const nightKcal = need + met;
  const nightHyd = C.hydrationBurn(s, { weather: G.state.weather, dayTicks: 0 });
  const PARTS = { parts: DAY / G.TIME.TICKS_PER_PART, from: 0 };
  const due = (x, t) => C.dayDrainDue(x, t, DAY, PARTS); // billed at the turn of each part
  // A body that has paid the day's drain up to tick t, as the clock bills it.
  const paidTo = t => { s.dayTicks = t; s.dayDrain = { day: s.day, vid: G.villagerId, from: 0, kcal: due(need, t), hyd: due(nightHyd, t) }; };
  // The body's bill from tick t0 over ticks: the rest of today's drain when
  // the trip crosses the day's end, whole days after, the share of the day
  // it ends in, and the abilities' price at each night.
  const drain = (t0, ticks) => {
    const end = t0 + ticks, n = Math.floor(end / DAY);
    if (!n) return { kcal: due(need, end) - due(need, t0), hyd: due(nightHyd, end) - due(nightHyd, t0), n };
    const tail = end - n * DAY;
    return { kcal: (need - due(need, t0)) + (n - 1) * need + due(need, tail) + n * met, hyd: (nightHyd - due(nightHyd, t0)) + (n - 1) * nightHyd + due(nightHyd, tail), n };
  };
  // The reference: the largest d whose 2d legs, plus the body's drain, fit.
  const expect = (dayTicks, haveKcal, haveHyd) => {
    let best = 0;
    for (let d = 1; d <= 40; d++) {
      const ticks = 2 * d * LEG, dr = drain(dayTicks, ticks);
      if (haveKcal < ticks * step + dr.kcal) break;
      if (dr.n > 0 && !(haveHyd > dr.hyd)) break;
      best = d;
    }
    return best;
  };

  T.section('on the belly alone, at dawn');
  s.inventory = []; s.water = []; s.kcal = 2200; s.hydration = 100; paidTo(0);
  const dawn = G.tripReach();
  T.ok('a trip reaches some way', dawn.tiles >= 1, JSON.stringify(dawn));
  T.ok('each tile out and back is a journey leg of 8 ticks and 8 steps, and the body burns while it walks', dawn.tiles === expect(0, 2200, 100) && dawn.needKcal === 2 * dawn.tiles * LEG * step + drain(0, 2 * dawn.tiles * LEG).kcal, JSON.stringify(dawn));
  T.ok('the belly alone runs out before dark: the day\'s burn on the way stops the trip, not the light', dawn.nights === 0 && 2 * (dawn.tiles + 1) * LEG < DAY && 2200 < 2 * (dawn.tiles + 1) * LEG * step + drain(0, 2 * (dawn.tiles + 1) * LEG).kcal, JSON.stringify({ dawn }));
  // FAILING CONTROL for the drain: without the body's burn on the way, the
  // same belly would reach farther, to the walk's kcal alone.
  { let walkOnly = 0; for (let d = 1; d <= 40; d++) { const tk = 2 * d * LEG; if (Math.floor(tk / DAY) || 2200 < tk * step) break; walkOnly = d; }
    T.ok('the body\'s burn shortens the trip against the walk alone (control)', walkOnly > dawn.tiles, JSON.stringify({ walkOnly, dawn: dawn.tiles })); }

  T.section('late in the day');
  paidTo(400);
  const late = G.tripReach();
  // The day has drained most of today's bill by tick 400 (paidTo), so the
  // same belly late is a body that has eaten since: the trip now runs into
  // the night, and pays the night's rest and the abilities' price.
  T.ok('late in the day the trip runs into the night and is priced by the same drain', late.tiles === expect(400, 2200, 100) && late.nights >= 1 && late.needKcal === 2 * late.tiles * LEG * step + drain(400, 2 * late.tiles * LEG).kcal, JSON.stringify(late));

  T.section('what you carry');
  paidTo(0);
  s.inventory = [{ name: 'Smoked meat', kcalEach: 500, units: 12, edible: true }];
  s.water = [{ liters: 1 }, { liters: 1 }];
  const fed = G.tripReach();
  T.ok('carried food and water are counted', fed.foodKcal === 6000 && fed.waterL === 2, JSON.stringify(fed));
  T.ok('carrying more makes the trip reach further', fed.tiles > dawn.tiles, JSON.stringify({ dawn: dawn.tiles, fed: fed.tiles }));
  { const dr = drain(0, 2 * fed.tiles * LEG);
    T.ok('a trip that crosses a night pays the body\'s drain, the night\'s rest and the price, at the walk home\'s rates', fed.nights >= 1 && fed.nights === dr.n && fed.needKcal === 2 * fed.tiles * LEG * step + dr.kcal && fed.needHyd === dr.hyd, JSON.stringify({ fed, dr })); }
  T.ok('the reach is the largest trip that fits', fed.tiles === expect(0, 2200 + 6000, 100 + 100), JSON.stringify(fed));
  s.water = [];
  const dry = G.tripReach();
  T.ok('without water the same food does not carry you through a night you cannot drink', dry.tiles === expect(0, 8200, 100) && dry.tiles <= fed.tiles, JSON.stringify(dry));

  T.section('the night costs the same as on the walk home');
  T.ok('homeReach and tripReach price a night the same', G.greenNightCost().nightKcal === nightKcal && G.greenNightCost().nightHyd === nightHyd);
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
