#!/usr/bin/env node
// The body drains through the day (early stakes, Steve 2027-01-01: "Your
// body drains through the day as you walk and work, so a long trip costs
// food and water while you're out, the thirst clock on every trip. ...
// Total food burned stays the same"). calories.js bills the day's
// dailyNeed and hydrationBurn as its ticks pass (game.js bodyDrainTick),
// and the night (resolveDay, opts.paid) bills only the rest.
//   1. the engine: a day drained tick by tick and settled at night leaves
//      the body exactly where the old night-only bill left it (fed,
//      starving, thirsty, and a night whose sky differs from the day's);
//   2. the runtime: the belly falls while the day passes, by the day's
//      share, and the day's drain plus the night's bill is one dailyNeed;
//   3. the reach lines read the same drain the clock bills (no double
//      count): bodyDrainAhead over some ticks is what tickAction then takes.
// Failing controls: a night that ignores what the day paid bills it twice;
// a day with no drain leaves the belly full at dusk.
// Usage: node scripts/test-body-drain.js
'use strict';
const K = require('./godpath/lib');
const T = K.reporter('body-drain');

(async () => {
  const G = await K.load({ seed: Number(process.env.TEST_SEED || 7), narration: true });
  K.newRun(G);
  const C = globalThis.Scattering.calories, DAY = G.TIME.TICKS_PER_DAY;
  T.ok('the engine bills a day as it passes', typeof C.dayDrainDue === 'function' && typeof C.drainToward === 'function');
  T.ok('the game drains the bearer\'s body', typeof G.bodyDrainTick === 'function' && typeof G.bodyDrainAhead === 'function');

  T.section('1. the engine: the day\'s total is unchanged');
  const body = (kcal, hydration) => ({ kcal, hydration, health: 80, energy: 80, injuries: [], day: 3, villagerId: 'x', _hungerVid: 'x', hungerNights: 0 });
  const PARTS = { parts: DAY / G.TIME.TICKS_PER_PART, from: 0 };
  const dayOf = (b, dayWeather, nightWeather, step, o) => {
    const paid = { kcal: 0, hyd: 0 };
    const need = C.dailyNeed(b), hb = C.hydrationBurn(b, { weather: dayWeather, dayTicks: 0 });
    for (let t = step; t <= DAY; t += step) C.drainToward(b, paid, C.dayDrainDue(need, t, DAY, o), C.dayDrainDue(hb, t, DAY, o));
    const res = C.resolveDay(b, null, { weather: nightWeather, dayTicks: 0, paid });
    return { b, res, paid };
  };
  const cases = [[2400, 100, 'clear', 'clear'], [2200, 60, 'rain', 'rain'], [900, 30, 'clear', 'clear'], [0, 100, 'cold', 'cold'], [1500, 20, 'clear', 'cold'], [2400, 100, 'cold', 'clear'], [300, 0, 'rain', 'clear']];
  for (const [k, h, dw, nw, o] of cases.map(c => c.concat([PARTS])).concat(cases.slice(0, 2).map(c => c.concat([null]))).concat([[1800, 70, 'clear', 'clear', { parts: 4, from: 192 }]])) {
    const a = dayOf(body(k, h), dw, nw, 32, o);
    const old = body(k, h);
    const oldRes = C.resolveDay(old, null, { weather: nw, dayTicks: 0 });
    const same = a.b.kcal === old.kcal && a.b.hydration === old.hydration && a.b.health === old.health && a.b.energy === old.energy && JSON.stringify(a.res.warnings) === JSON.stringify(oldRes.warnings) && a.res.killedBy === oldRes.killedBy;
    T.ok(`belly ${k}, water ${h}, ${dw} day, ${nw} night, ${o ? 'by the part, from tick ' + o.from : 'by the tick'}: drained by day, settled at night = the old night bill`, same, JSON.stringify({ drained: a.b, old }));
  }
  // FAILING CONTROL: a night that does not read what the day paid bills it twice.
  {
    const b = body(2400, 100), paid = { kcal: 0, hyd: 0 }, need = C.dailyNeed(b), hb = C.hydrationBurn(b, { weather: 'clear', dayTicks: 0 });
    C.drainToward(b, paid, C.dayDrainDue(need, DAY / 2, DAY, PARTS), C.dayDrainDue(hb, DAY / 2, DAY, PARTS));
    C.resolveDay(b, null, { weather: 'clear', dayTicks: 0 });
    const old = body(2400, 100); C.resolveDay(old, null, { weather: 'clear', dayTicks: 0 });
    T.ok('control: ignoring the day\'s drain at night bills it twice (the check can fail)', b.kcal !== old.kcal && paid.kcal > 0, JSON.stringify({ b: b.kcal, old: old.kcal }));
  }
  // A body at 0 is not driven below it by day: what it cannot pay waits.
  {
    const b = body(100, 5), paid = { kcal: 0, hyd: 0 };
    C.drainToward(b, paid, 1500, 30);
    T.ok('a body at the bottom is not driven below 0 by day; the rest waits for the night', b.kcal === 0 && b.hydration === 0 && paid.kcal === 100 && paid.hyd === 5, JSON.stringify({ b, paid }));
  }

  T.section('2. the runtime: the belly falls as the day passes');
  // Away from Haven (no hall meal), a full belly, at dawn.
  K.standWild(G);
  const s = G.state.scholar;
  G.dayPart = 0; s.dayTicks = 0; s.actionClock = 0; s.dayDrain = null;
  s.kcal = 2400; s.hydration = 100; s.injuries = [];
  const need = C.dailyNeed(s), hb = C.hydrationBurn(s, { weather: G.state.weather, dayTicks: 0 });
  const k0 = s.kcal, h0 = s.hydration;
  G.tickAction(DAY / 2);
  const midK = s.kcal, midH = s.hydration;
  T.ok('by the turn to the afternoon the belly has paid half the day\'s food and water, a share at each part\'s turn', midK === k0 - C.dayDrainDue(need, DAY / 2, DAY, PARTS) && midH === h0 - C.dayDrainDue(hb, DAY / 2, DAY, PARTS) && midK === k0 - need / 2, JSON.stringify({ k0, midK, h0, midH, need, hb }));
  // Within a part nothing is billed; the turn of the part bills its share.
  const kIn = s.kcal; G.tickAction(64);
  T.ok('inside a part the body holds; the share comes at the turn', s.kcal === kIn, JSON.stringify({ kIn, k: s.kcal }));
  G.tickAction(64);
  T.ok('at the turn into the night part, the third share', s.kcal === kIn - C.dayDrainDue(need, 3 * DAY / 4, DAY, PARTS) + C.dayDrainDue(need, DAY / 2, DAY, PARTS), JSON.stringify({ kIn, k: s.kcal }));
  T.ok('the status the screen reads shows it', G.status().kcal === undefined || Math.round(G.status().kcal) === Math.round(s.kcal), JSON.stringify({ st: G.status().kcal, k: s.kcal }));
  // The night: capture what resolveDay bills.
  const orig = C.resolveDay;
  let seen = null;
  C.resolveDay = function (sch, v, opts) { const before = sch.kcal; const r = orig.apply(this, arguments); seen = { before, after: sch.kcal, paid: opts && opts.paid ? { ...opts.paid } : null }; return r; };
  const dayBefore = s.day;
  try { while (s.day === dayBefore && !G.over) G.tickAction(64); } finally { C.resolveDay = orig; }
  T.ok('the night ran', !!seen && s.day === dayBefore + 1, JSON.stringify(seen));
  if (seen) {
    const night = seen.before - seen.after;
    T.ok('the day drained the whole day\'s share by its end', seen.paid && seen.paid.kcal === need, JSON.stringify(seen));
    T.ok('the day\'s drain and the night\'s bill are one dailyNeed: the day\'s total is unchanged', seen.paid && seen.paid.kcal + night === need, JSON.stringify({ paid: seen.paid, night, need }));
  }
  T.ok('a new day drains from its own dawn', !s.dayDrain || (s.dayDrain.day === s.day && (s.dayDrain.kcal || 0) <= C.dayDrainDue(need, s.dayTicks || 0, DAY, PARTS)), JSON.stringify(s.dayDrain));

  T.section('3. the reach lines read the clock\'s own drain');
  K.standWild(G);
  G.dayPart = 0; s.dayTicks = 0; s.actionClock = 0; s.dayDrain = null; s.kcal = 2400; s.hydration = 100;
  G.tickAction(40);
  const ahead = G.bodyDrainAhead(150);
  const kA = s.kcal, hA = s.hydration;
  G.tickAction(150);
  T.ok('bodyDrainAhead over 150 ticks is what the clock then takes', kA - s.kcal === ahead.kcal && hA - s.hydration === ahead.hyd && ahead.kcal > 0, JSON.stringify({ ahead, took: { kcal: kA - s.kcal, hyd: hA - s.hydration } }));
  // tripReach's kcal for d tiles is its steps plus bodyDrainAhead, once.
  const tr = G.tripReach(), step = G.walkStepKcal();
  if (tr.tiles > 0) {
    const ticks = 2 * tr.tiles * 8, dr = G.bodyDrainAhead(ticks);
    T.ok('the trip line prices its ticks by the same drain, counted once', tr.needKcal === ticks * step + dr.kcal && tr.needHyd === dr.hyd, JSON.stringify({ tr, dr }));
  } else T.ok('the trip line reaches some way', false, JSON.stringify(tr));
  // FAILING CONTROL: with no daytime drain (the old night-only bill), the
  // belly at dusk is still full, the flat day the lead measured.
  {
    const keep = G.bodyDrainTick;
    G.bodyDrainTick = function () { return null; };
    try {
      s.dayTicks = 0; G.dayPart = 0; s.actionClock = 0; s.dayDrain = null; s.kcal = 2400;
      G.tickAction(3 * 128);
      T.ok('control: without the drain the belly is full at dusk (the check can fail)', s.kcal === 2400, s.kcal);
    } finally { G.bodyDrainTick = keep; }
  }
  T.section('4. sleep and the hunger lesson read the day as the old night did');
  {
    // The sleeping body's saving (30% of what the night burned) reads the
    // belly as the night found it before the drain: at bed plus what the
    // day already paid of tonight's bill.
    K.standWild(G);
    const said = K.captureSays(G);
    G.dayPart = 2; s.dayTicks = 300; s.actionClock = 0; s.kcal = 2400; s.hydration = 100; s.health = 100; s.injuries = [];
    s.dayDrain = { day: s.day, vid: G.villagerId, from: 0, kcal: 0, hyd: 0 };
    G.bodyDrainTick(300);
    const bedPaid = s.dayDrain.kcal, start = s.kcal;
    said.length = 0;
    G.sleep();
    const line = said.find(l => /kcal conserved/.test(l)) || '';
    const m = line.match(/(\d[\d,]*) kcal conserved/);
    const N = m ? Number(m[1].replace(/,/g, '')) : null;
    const pre = s.kcal - (N || 0);
    T.ok('asleep after two parts drained, the saving is 30% of the whole night as before the drain', N != null && bedPaid === need / 2 && N === Math.round((start + bedPaid - pre) * 0.3) && N > Math.round((start - pre) * 0.3), JSON.stringify({ N, start, bedPaid, pre, line }));
    // The hunger lesson: a fed body drained by the day is not hungry.
    G.dayPart = 0; s.dayTicks = 0; s.actionClock = 0; s.dayDrain = null; s.kcal = 2300; s._hungerNoted = null;
    said.length = 0;
    G.tickAction(3 * 128);
    T.ok('a body drained to ' + s.kcal + ' by the day\'s own burn hears no hunger lesson', s.kcal < 1200 && !said.some(l => /Hunger gnaws|stomach is a fist/.test(l)), JSON.stringify({ k: s.kcal, said: said.filter(l => /Hunger|stomach/.test(l)) }));
    s.dayTicks = 0; G.dayPart = 0; s.dayDrain = null; s.kcal = 1000; s._hungerNoted = null; said.length = 0;
    G.tickAction(8);
    T.ok('a body short of food hears it (control)', said.some(l => /Hunger gnaws/.test(l)), said.slice(-3));
    said.restore();
  }
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
