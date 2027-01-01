#!/usr/bin/env node
// Can I get home (the agreed sketch's home line; the lead's list of what the
// real game lacked: "a check that you carry enough to get home").
// Game.homeReach() weighs what the bearer carries against the walk back:
// the game's own way home (journeyHomePlan: its legs, ticks and walking
// kcal) and the body's drain while it walks (early stakes, Steve 2027-01-01:
// the day drains calories.js dailyNeed and hydrationBurn as its ticks pass,
// the night settles the rest, each night adding metabolicDaily), against
// the belly and the food carried, and hydration plus 50 a carried litre.
// Design changed on purpose (2027-01-01): a walk inside the day costs the
// body's burn on the way as well as its steps; the night's water is the
// night's own bill (resolveDay runs with the day's ticks reset).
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

  const DAY = G.TIME.TICKS_PER_DAY, need = C.dailyNeed(s), met = G.metabolicDaily();
  const hb = () => C.hydrationBurn(s, { weather: G.state.weather, dayTicks: 0 });
  const PARTS = { parts: DAY / G.TIME.TICKS_PER_PART, from: 0 };
  const due = (x, t) => C.dayDrainDue(x, t, DAY, PARTS); // billed at the turn of each part
  // A body that has paid the day's drain up to tick t, as the clock bills it.
  const paidTo = t => { s.dayTicks = t; s.dayDrain = { day: s.day, vid: G.villagerId, from: 0, kcal: due(need, t), hyd: due(hb(), t) }; };
  // The body's bill from t0 over ticks (the reference, apart from greenField).
  const drain = (t0, ticks) => {
    const end = t0 + ticks, n = Math.floor(end / DAY), h = hb();
    if (!n) return { kcal: due(need, end) - due(need, t0), hyd: due(h, end) - due(h, t0) };
    const tail = end - n * DAY;
    return { kcal: (need - due(need, t0)) + (n - 1) * need + due(need, tail) + n * met, hyd: (h - due(h, t0)) + (n - 1) * h + due(h, tail) };
  };
  T.section('a walk inside the day');
  paidTo(0);
  let r = G.homeReach();
  T.ok('the walk back is the way home the game plans', r.legs === plan.legs && r.ticks === plan.ticks, JSON.stringify(r));
  // The walk costs its kcal (walkStepKcal carries the load's moveMult, so the
  // plan's kcal already does) and its own water (hydrationBurn over its ticks).
  const C0 = globalThis.Scattering.calories, bt = () => C0.burdenTier(G.packWeight(), G.packCapacity());
  T.ok('inside the day there is no night out: the walk costs its kcal under the load and the body\'s burn on the way', r.nights === 0 && r.needKcal === plan.kcal + drain(0, plan.ticks).kcal && r.needHyd === drain(0, plan.ticks).hyd, JSON.stringify(r));
  // A walk that runs across the turn of a part pays that part's share.
  paidTo(G.TIME.TICKS_PER_PART - 1);
  { const rx = G.homeReach();
    T.ok('a walk across the turn of a part pays the body\'s share for it', rx.needKcal === plan.kcal + drain(G.TIME.TICKS_PER_PART - 1, plan.ticks).kcal && rx.needKcal - plan.kcal === need / 4, JSON.stringify(rx)); }
  paidTo(0);

  T.section('a short walk home at night');
  // Dark, but the walk ends before the day's 512th tick: no night on the
  // road, only the walking (tickAction ends the day at 512, not before).
  const t1 = DAY - plan.ticks - 1;
  paidTo(t1);
  { const keep0 = { kcal: s.kcal, inv: s.inventory, water: s.water, hyd: s.hydration };
    const dr = drain(t1, plan.ticks);
    s.inventory = []; s.water = []; s.kcal = plan.kcal + dr.kcal; s.hydration = dr.hyd + 1;
    const r0 = G.homeReach();
    T.ok('home just before the day ends: no night, the walk and its burn, and a thin belly is enough', r0.nights === 0 && r0.dark && r0.needKcal === plan.kcal + dr.kcal && r0.needHyd === dr.hyd && r0.verdict === 'enough', JSON.stringify(r0));
    s.hydration = Math.max(0, dr.hyd - 1);
    const rt = G.homeReach();
    T.ok('with less water in you than the walk burns, it is not enough, and says thirsty', rt.verdict === 'short' && rt.thirsty, JSON.stringify(rt));
    s.hydration = dr.hyd + 1;
    paidTo(DAY - plan.ticks);
    const r1 = G.homeReach();
    // The day has paid its own burn (paidTo), so the night on the road costs
    // the day's rest and the price; with no night's food to spare it is tight.
    T.ok('arriving on the 512th tick: the day ends on the road, one night, no night to spare', r1.nights === 1 && r1.verdict !== 'enough' && r1.needKcal === plan.kcal + drain(DAY - plan.ticks, plan.ticks).kcal, JSON.stringify(r1));
    Object.assign(s, { kcal: keep0.kcal, inventory: keep0.inv, water: keep0.water, hydration: keep0.hyd }); }

  T.section('a walk that crosses the night');
  paidTo(DAY - 1);
  r = G.homeReach();
  const nightKcal = need + met, nightHyd = hb();
  T.ok('setting out at the day\'s last tick, the walk is a night out', r.nights === 1, r.nights);
  T.ok('a night out costs the rest of the day\'s bill, the price and the next day\'s burn on the way', r.needKcal === plan.kcal + drain(DAY - 1, plan.ticks).kcal && r.needHyd === drain(DAY - 1, plan.ticks).hyd, JSON.stringify({ r, d: drain(DAY - 1, plan.ticks) }));
  T.ok('the night\'s price is the whole day\'s bill, as greenNightCost says', G.greenNightCost().nightKcal === nightKcal && G.greenNightCost().nightHyd === nightHyd, JSON.stringify(G.greenNightCost()));

  // Empty pack, empty bottles, a thin belly: short.
  const keep = { kcal: s.kcal, hyd: s.hydration, inv: s.inventory, water: s.water };
  s.inventory = []; s.water = []; s.kcal = r.needKcal - 1; s.hydration = 20;
  r = G.homeReach();
  T.ok('with nothing carried and a belly one short of the way, not enough', r.verdict === 'short' && r.foodKcal === 0 && r.waterL === 0, JSON.stringify(r));
  // Exactly the night's food, water one above the night's burn: just enough.
  s.kcal = r.needKcal; s.hydration = r.needHyd + 1;
  r = G.homeReach();
  T.ok('with exactly what the night takes, just enough', r.verdict === 'tight', JSON.stringify(r));
  // Water exactly the night's burn: resolveDay dehydrates at 0, so not enough.
  s.hydration = r.needHyd;
  r = G.homeReach();
  T.ok('water that runs out exactly at the night is not enough (resolveDay dehydrates at 0)', r.verdict === 'short', JSON.stringify(r));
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
