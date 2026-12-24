// test-well-fed: A FULL PLATE (foodStore.js wellFedPlate, wellFedGrow).
//
//   1. an old save with no pantry record keeps the plate shut, saying nothing
//   2. the pantry record and the eating record are the same day-ends: with
//      nothing coming in, intake reads 0 over real day-ends (CONTROL: a day-off
//      sum is far from 0)
//   3. the plate opens only on food that keeps coming in, with a cushion, no
//      hunger stretch, no ration vote and no hard season unprovided for; off
//      means shut
//   4. it has a price: a bigger plate draws more from the pantry, and a Haven
//      that overreaches closes it by itself
//   5. past a full plate the day's practice grows; no deed, no growth; the
//      bearer and a resident grow alike; it never adds deeds
//   6. the bearer's practised System ability grows when that was their day
//   7. felt, not named; no roll
//
// Run: node scripts/godpath/test-well-fed.js
'use strict';
const K = require('./lib');
const T = K.reporter('test-well-fed');

(async () => {
  const G = await K.load({ seed: 85479 });
  K.newRun(G);
  let v = G.state.village, s = G.state.scholar;
  const WF = G.data.tracks.wellFed;
  const DEF_PLATE = WF.plate;
  // the arithmetic below uses a round plate; the default is checked on its own
  const set = o => Object.assign(WF, { on: true, plate: 1.25, growSlope: 4 }, o || {});
  const day = () => s.day || 0;
  const ids = (v.roster || []).filter(id => id && id !== G.villagerId && G.getPerson(id) && !G.getPerson(id).dead);
  // a two-meal eater: a gorger may choose to fast
  const a = ids.find(id => G.mealRhythm(id) !== 'gorge') || ids[0];
  const fresh = () => { delete v._wellFedRead; v.hungryDays = 0; delete v.rationing; };
  const fill = kcal => { v.pantry = []; G.stockPantry(kcal, 'Test stores', { pieceKcal: 100, keepDays: 999 }); };
  set();

  T.section('1. an old save keeps the plate shut');
  fresh(); fill(200000); v.pantryHist = []; v.eatHistory = [20000, 20000, 20000, 20000, 20000, 20000, 20000];
  const lg1 = G.log.length;
  T.ok('no pantry record: an ordinary plate', G.wellFedPlate() === 1);
  T.ok('and nothing is said about it', G.log.length === lg1, G.log.slice(lg1).map(String).join(' | '));
  fresh(); v.pantryHist = [1, 2, 3, 4, 5, 6, 7];
  T.ok('seven day-ends are not enough for a seven-day window', G.wellFedIntake() === null);

  T.section('2. both records are the same day-ends');
  {
    set({ on: false });
    fill(300000); v.pantryHist = []; v.eatHistory = [];
    G.villagerDayProduction = () => 0;
    G.playerAtHaven = () => false;
    v.away = {};
    for (let d = 0; d < 9; d++) { G.villageEats(); s.day = (s.day || 0) + 1; }
    set({ on: true });
    const I = G.wellFedIntake();
    const h = v.pantryHist, e = v.eatHistory;
    const off = (h[h.length - 2] - h[0]) + e.slice(-7).reduce((t, x) => t + x, 0);
    T.ok('nothing came in: intake over real day-ends reads 0', I && I.eaten > 0 && Math.abs(I.in) <= I.eaten * 0.01, JSON.stringify(I));
    T.ok('CONTROL: the sum taken a day off does not', I && Math.abs(off) > I.eaten * 0.05, String(off));
  }

  T.section('3. the plate opens on food that keeps coming');
  const hist = (eat, perDayIn, pk) => { const e = [], h = [pk - 7 * (perDayIn - eat)]; for (let i = 0; i < 7; i++) { e.push(eat); h.push(h[h.length - 1] + perDayIn - eat); } v.eatHistory = e; v.pantryHist = h; fill(Math.max(0, pk)); };
  const plate = () => { delete v._wellFedRead; return G.wellFedPlate(); };
  fresh(); hist(20000, 23000, 120000);
  T.ok('in at 1.15x what Haven eats, a cushion: the plate opens', plate() === 1.25, String(plate()));
  fresh(); hist(20000, 21000, 120000);
  T.ok('CONTROL: in at 1.05x: shut', plate() === 1);
  fresh(); set({ cushionDays: 3 }); hist(20000, 23000, 50000);
  T.ok('less than the cushion in the pantry: shut', plate() === 1);
  fresh(); set({ cushionDays: 2 }); hist(20000, 23000, 50000);
  T.ok('CONTROL: the same pantry over a smaller cushion: open', plate() === 1.25);
  fresh(); hist(20000, 23000, 120000); v.hungryDays = 1;
  T.ok('a hunger stretch: shut', plate() === 1);
  fresh(); hist(20000, 23000, 120000); v.rationing = { until: day() + 2 };
  T.ok('a ration vote: shut', plate() === 1);
  fresh(); hist(20000, 23000, 120000);
  { const h1 = G.hardSeasonAhead, w1 = G.winterPutByShort; G.hardSeasonAhead = () => ({ inDays: 5 }); G.winterPutByShort = () => true;
    T.ok('a hard season coming, unprovided for: shut', plate() === 1);
    G.winterPutByShort = () => false;
    T.ok('a hard season coming, provided for: open', plate() === 1.25);
    G.hardSeasonAhead = h1; G.winterPutByShort = w1; }
  fresh(); hist(20000, 23000, 120000); set({ on: false });
  T.ok('off: shut', plate() === 1);
  set({ on: true });
  fresh(); v.eatHistory = [20000, 20000, 20000, 20000, 20000, 20000, 20000]; v.pantryHist = [100000, 60000, 60000, 60000, 60000, 60000, 60000, 60000]; fill(60000);
  v.pantryHist[7] = 60000 + 200000; fill(260000);
  T.ok('a big gift received opens it too: food is food', plate() === 1.25);

  T.section('4. the bigger plate has a price');
  const drawFor = p => { fill(200000); const was = G.wellFedPlate; G.wellFedPlate = () => p; v.health = v.health || {}; v.health[a] = 100; const r = G.villagerMealDay(a, G.getPerson(a), v, {}); G.wellFedPlate = was; return r.drawn || 0; };
  const d1 = drawFor(1), d125 = drawFor(1.25);
  T.ok('the bigger plate draws about a quarter more from the pantry', d125 > d1 * 1.15, JSON.stringify({ d1, d125 }));
  {
    // a Haven bringing in 1.15x its ordinary eating, then eating the bigger
    // plate: the plate closes by itself
    fresh(); hist(20000, 23000, 120000);
    let open = 0, closedOn = null, pk = 120000;
    for (let d = 0; d < 21; d++) {
      const p = plate();
      if (p > 1) open++; else if (closedOn == null) closedOn = d;
      const ate = 20000 * p; pk += 23000 - ate;
      v.eatHistory = v.eatHistory.concat([ate]).slice(-7); v.pantryHist = v.pantryHist.concat([pk]).slice(-8); fill(pk); s.day = (s.day || 0) + 1;
    }
    T.ok('overreaching closes the plate by itself', closedOn != null && closedOn <= 8, JSON.stringify({ open, closedOn }));
  }

  T.section('5. past a full plate the day\'s practice grows');
  const fx = id => (G.npcXp(id) || {}).field || 0;
  const px = () => (G.playerTracks().field || {}).xp || 0;
  {
    v.wellFedCarry = {};
    const b0 = fx(a);
    T.ok('no deed today: no growth', G.wellFedGrow(a, 1.25, day()) === 0 && fx(a) === b0);
    G.creditDeed(a, 'foraging');
    const b1 = fx(a), dd = JSON.stringify(((v.npcDeedDay || {})[a] || {}).foraging);
    const g = G.wellFedGrow(a, 1.25, day());
    T.ok('a forager on a full plate grows on field', g === 1 && fx(a) === b1 + 1, JSON.stringify({ g, b1, now: fx(a) }));
    T.ok('it adds no deed', JSON.stringify(((v.npcDeedDay || {})[a] || {}).foraging) === dd);
    T.ok('CONTROL: an ordinary plate grows nothing', G.wellFedGrow(a, 1.0, day()) === 0);
    T.ok('past the plate counts only to the plate', G.wellFedGrow(a, 3, day()) === 1);
    s.deedDay = {};
    G.creditDeed('player', 'foraging');
    const p1 = px(); const gp = G.wellFedGrow('player', 1.25, day());
    T.ok('the bearer grows by the same rule, the same amount', gp === 1 && px() === p1 + 1, JSON.stringify({ gp, p1, now: px() }));
    set({ on: false });
    T.ok('off: no growth', G.wellFedGrow(a, 1.25, day()) === 0);
    set({ on: true });
    v.wellFedCarry = {};
    T.ok('a little past full carries: 1.1 grows on the third night', [G.wellFedGrow(a, 1.1, day()), G.wellFedGrow(a, 1.1, day()), G.wellFedGrow(a, 1.1, day())].join() === '0,0,1');
  }

  {
    // through the real meal and the real night
    v.wellFedCarry = {};
    const was = G.wellFedPlate; G.wellFedPlate = () => 1.25;
    fill(200000); v.health[a] = 100; G.creditDeed(a, 'foraging');
    v.wellFedCarry = { [a]: 0.5 };
    const m0 = fx(a); G.villagerMealDay(a, G.getPerson(a), v, {});
    T.ok('a real Haven meal on the bigger plate grows the forager', fx(a) > m0, JSON.stringify({ m0, now: fx(a) }));
    K.newRun(G); set(); G.wellFedPlate = () => 1.25; G.playerAtHaven = () => true;
    const s2 = G.state.scholar; s2.day = 2; s2.dayTicks = 384; G.dayPart = 3; s2.health = 100; s2.hydration = 100; s2.deedDay = {};
    G.creditDeed('player', 'foraging');
    const C = globalThis.Scattering.calories; const n0 = (G.playerTracks().field || {}).xp || 0;
    G.state.village.wellFedCarry = { player: 0.5 };
    const rd = C.resolveDay; let bedR = null;
    C.resolveDay = function (sc) { bedR = (sc.kcal || 0) / C.dailyNeed(sc); return rd.apply(this, arguments); };
    s2.kcal = Math.round(C.dailyNeed(s2) * 1.25);
    try { G.sleep(); } finally { C.resolveDay = rd; G.wellFedPlate = was; }
    v = G.state.village; s = G.state.scholar;
    const n1 = (G.playerTracks().field || {}).xp || 0;
    T.ok('a real night on a full plate grows the bearer', bedR != null && n1 > n0, JSON.stringify({ n0, n1, bedR }));
  }

  {
    // the bearer's own Haven meal is the same bigger plate
    K.newRun(G); set(); v = G.state.village; s = G.state.scholar;
    G.map.px = 4; G.map.py = 4; s.insideHaven = true; G.location = 'haven';
    v.trust = v.trust || {}; v.trust[s.villagerId] = 70;
    const meal = p => { fill(200000); s.kcal = 0; const was = G.wellFedPlate; G.wellFedPlate = () => p; G.villageMeal(); G.wellFedPlate = was; return v.lastPlayerMeal || 0; };
    const m1 = meal(1), mP = meal(DEF_PLATE);
    T.ok('the bearer\'s Haven meal is the same bigger plate', m1 > 0 && mP > m1 && mP <= G.kcalCap(), JSON.stringify({ m1, mP, cap: G.kcalCap() }));
  }

  T.section('6. the bearer\'s practised ability grows');
  {
    s.deedDay = {}; v.wellFedCarry = {};
    s.abilities = s.abilities || [];
    let ab = s.abilities.find(x => x && (x.level || 1) < 3);
    if (!ab) { ab = { id: 'test_ability', name: 'Test', level: 1, xp: 0 }; s.abilities.push(ab); }
    ab.level = 1; ab.xp = 0;
    s.abilityUseLog = [{ id: ab.id, day: day(), part: 1 }, { id: ab.id, day: day(), part: 2 }];
    G.creditDeed('player', 'foraging');
    const g = G.wellFedGrow('player', 1.25, day());
    T.ok('two casts beat one deed: the ability gets the practice', g === 1 && ab.xp === 1, JSON.stringify({ g, xp: ab.xp }));
    s.abilityUseLog = [1, 2, 3, 4, 5].map(p => ({ id: ab.id, day: day() - 1, part: p }));
    const f0 = px(); G.wellFedGrow('player', 1.25, day());
    T.ok('a cast yesterday is not today\'s practice', ab.xp === 1 && px() === f0 + 1);
  }

  T.section('6b. one stomach for everyone');
  {
    K.newRun(G); const s3 = G.state.scholar; const need3 = globalThis.Scattering.calories.dailyNeed(s3);
    T.ok('the default plate fits what the bearer\'s base stomach holds', DEF_PLATE > 1 && DEF_PLATE * need3 <= G.kcalCap(), JSON.stringify({ DEF_PLATE, need3, cap: G.kcalCap() }));
    v = G.state.village; s = G.state.scholar;
  }

  T.section('7. felt, not named; no roll');
  const all = (WF.lines || []).concat(WF.playerLines || []);
  T.ok('no number or percentage in what is said', all.length > 0 && all.every(l => !/[0-9%]/.test(l)));
  {
    const mr = Math.random; let draws = 0; Math.random = function () { draws++; return mr(); };
    fresh(); hist(20000, 23000, 120000); plate(); G.creditDeed(a, 'foraging'); G.wellFedGrow(a, 1.25, day());
    Math.random = mr;
    T.ok('the plate and its growth draw no random number', draws === 0, String(draws));
  }
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
