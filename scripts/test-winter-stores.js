#!/usr/bin/env node
// Winter on the stores line (early stakes, Steve 2027-01-01: "The stores
// line shows the winter you're preparing for, e.g. 'Winter in 30 days: you
// have 4 of 20 nights put by'"). Game.winterStores() reads the game's own
// systems: the lean season (villagePressure.js isLeanSeason, the dawn's
// lean warning leanWarnedFor), what is put by (foodStore.js
// pantryPreservedKcal) in nights of what Haven eats (winterPutByShort's
// measure) of the winter-first gate's leanReserveDays. It shows only when
// the bearer could know it ("If you don't know, it doesn't show."):
//   1. a new run, no lean season near: nothing
//   2. a lean season 8 days out that nobody has said: nothing (the control
//      the knowledge gate has to pass)
//   3. the dawn's own warning (pressureDaily) said: 8 days, put by of 20
//   4. the nights put by follow the preserved food and Haven's eating
//   5. the season here: everyone sees it
//   6. a land Haven has lived a lean season on: known up to leanKnownDays
//      ahead, not past it
//   7. the winter-first gate reads the same figure: short below 20 nights
// The words on the home line are proved by trusted touch in
// scripts/tile-day-browser.js --winter (docs/PHONE-FRAME.md).
// Usage: node scripts/test-winter-stores.js
'use strict';
const K = require('./godpath/lib');
const T = K.reporter('winter-stores');

(async () => {
  const G = await K.load({ seed: Number(process.env.TEST_SEED || 7) });
  K.newRun(G);
  const s = G.state.scholar, v = G.state.village;
  T.ok('the stores line can read the winter', typeof G.winterStores === 'function');
  if (typeof G.winterStores !== 'function') return T.done();
  const F = G.data.tracks.feed;

  T.section('1. a new run');
  T.ok('a new run knows of no winter', G.winterStores() === null, JSON.stringify(G.winterStores()));

  let L = null;
  for (let d = s.day; d < s.day + 400 && L == null; d++) if (G.isLeanSeason(d)) L = d;
  T.ok('the landing has a lean season', L != null, L);
  if (L == null) return T.done();

  T.section('2. a lean season nobody has said');
  s.day = L - 8; v.leanWarnedFor = null; v.leanLived = {}; v.putByCall = null; v.putByDeclined = null;
  T.ok('8 days out, unsaid, unlived, the evening\'s ask only due: nothing shows (If you don\'t know, it doesn\'t show)', G.winterStores() === null, JSON.stringify({ w: G.winterStores(), ask: G.putByAskDue() }));
  // The bearer tells the hall to put food by (answerPutBy): now they know.
  G.answerPutBy('putby');
  T.ok('told the hall to put food by: the line knows', !!G.winterStores() && G.winterStores().why === 'told' && G.winterStores().inDays === 8, JSON.stringify(G.winterStores()));
  v.putByCall = null;

  T.section('3. the dawn says it');
  const said = K.captureSays(G);
  const p = G.pressureDaily();
  said.restore();
  T.ok('the dawn\'s own lean warning is said', !!(p && p.leanWarned) && said.some(l => /is 8 days out/.test(l)), said.filter(l => /days out/.test(l)));
  let w = G.winterStores();
  T.ok('now the line knows: 8 days out, against the winter-first gate\'s 20 nights', !!w && w.inDays === 8 && w.nightsNeed === F.leanReserveDays && w.why === 'warned', JSON.stringify(w));
  T.ok('the season is named as the land names it', !!w && (w.season === 'winter' || w.season === 'lean') && (w.season === 'winter') === (G.seasonAbundance(L).season === 'winter'), JSON.stringify({ w, season: G.seasonAbundance(L).season }));

  T.section('4. the nights put by');
  v.eatHistory = [20000, 20000, 20000];
  v.pantry = [];
  T.ok('nothing put by: 0 nights', G.winterStores().nightsPut === 0, JSON.stringify(G.winterStores()));
  G.stockPantry(80000, 'Smoked venison', { pieceKcal: 500 });
  for (const it of v.pantry) { it.foodState = 'preserved'; it.spoilDay = s.day + 200; }
  T.ok('80,000 kcal smoked at 20,000 a day: 4 of 20 nights', G.winterStores().nightsPut === 4 && G.pantryPreservedKcal() === 80000, JSON.stringify({ w: G.winterStores(), kept: G.pantryPreservedKcal() }));
  G.stockPantry(100000, 'Fresh greens', { pieceKcal: 500 });
  T.ok('fresh food is not put by: still 4', G.winterStores().nightsPut === 4, JSON.stringify(G.winterStores()));
  v.eatHistory = [40000, 40000, 40000];
  T.ok('a Haven that eats twice as much: 2 nights', G.winterStores().nightsPut === 2, JSON.stringify(G.winterStores()));

  T.section('7. the winter-first gate reads the same figure');
  v.eatHistory = [20000, 20000, 20000];
  T.ok('4 of 20 nights put by is short for the gate too', G.winterPutByShort() === true && G.winterStores().nightsPut < G.winterStores().nightsNeed);
  G.stockPantry(400000, 'Pemmican', { pieceKcal: 500 });
  for (const it of v.pantry) if (it.name === 'Pemmican') { it.foodKind = 'pemmican'; it.spoilDay = s.day + 200; }
  w = G.winterStores();
  T.ok('24 nights put by: the gate is met and the line says so', G.winterPutByShort() === false && w.nightsPut >= w.nightsNeed, JSON.stringify(w));

  T.section('5. the season is here');
  s.day = L;
  w = G.winterStores();
  T.ok('on the first lean day everyone sees it: here', !!w && w.inDays === 0 && w.why === 'here', JSON.stringify(w));

  T.section('6. a land Haven has lived a lean season on');
  // After the season: the next lean stretch a year on.
  let E = null; for (let d = L; d < L + 400 && E == null; d++) if (!G.isLeanSeason(d)) E = d;
  let L2 = null; for (let d = (E || L) + 1; d < L + 800 && L2 == null; d++) if (G.isLeanSeason(d)) L2 = d;
  T.ok('the land turns lean again', E != null && L2 != null, { E, L2 });
  if (L2 != null) {
    v.leanWarnedFor = L; v.putByCall = null; v.putByDeclined = null;
    v.leanLived = { [String(G.homeRegion || 'here')]: L };
    const look = F.leanKnownDays || 30;
    s.day = L2 - look;
    w = G.winterStores();
    T.ok(`lived here: known ${look} days ahead`, !!w && w.inDays === look && w.why === 'lived', JSON.stringify(w));
    s.day = L2 - look - 1;
    T.ok(`and not ${look + 1} days ahead`, G.winterStores() === null, JSON.stringify(G.winterStores()));
    // CONTROL: the same day without having lived it shows nothing.
    v.leanLived = {};
    s.day = L2 - look;
    T.ok('the same day on a land never lived through: nothing (control)', G.winterStores() === null, JSON.stringify(G.winterStores()));
  }
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
