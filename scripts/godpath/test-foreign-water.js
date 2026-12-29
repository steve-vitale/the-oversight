// test-foreign-water.js — (c) step 1: water competes for a foreign fire's
// hands by Haven's own weighing, and they drink by Haven's rule (the lead
// 2026-12-29: "one shared weighing function, lifted unchanged from objPick
// and havenWork, called by both sides"; "Use the same top-3 draw on each
// village's own seeded stream"; "Use Haven's rule. A village with no water
// in reach goes thirsty… Don't make a special case.").
//
// Proves, on the shared kit:
//   1. waterRunWeight is objPick's WATER weight: Haven's own pick offers
//      WATER at exactly waterRunWeight(its days of water)
//   2. the top 3 is one function: vbrainScorePick and a foreign day draw by
//      vbrainTop3Draw; a lone candidate wins without a roll
//   3. a foreign fire short of water sends some of its people for water,
//      and their runs fill its cistern; CONTROL: with plenty of water
//      nobody goes and every grown hand on the food list forages
//   4. they drink 2 L a head (1 L rationed) by Haven's rule; a person
//      without a cup loses exactly 5, through hurtVillager, with no floor
//   5. a fire with no water in reach goes thirsty (no special case);
//      CONTROL: the same fire with water in reach does not
//   6. Haven's own drinking is unchanged: its people lose 5 a dry day
//
// Run: node scripts/godpath/test-foreign-water.js
'use strict';
const K = require('./lib');
const T = K.reporter('test-foreign-water');

(async () => {
  const G = await K.load({ seed: 64398 });
  K.newRun(G);
  const S = G.state;
  const ovs = (S.otherVillages || []).filter(o => o && !o.extinct);
  for (const o of ovs) G._villageEnsure(o);
  const A = ovs[0];
  const living = o => o.roster.filter(p => p.alive !== false);
  const hp = p => p.health ?? 100;

  T.section('1. one weight for a water run');
  T.ok('two days of water or more: no run', G.waterRunWeight(2, false) === 0 && G.waterRunWeight(5, false) === 0);
  T.ok('the ramp: 1.5 days -> 4.75, 1 day -> 6, dry -> 8.5', G.waterRunWeight(1.5, false) === 4.75 && G.waterRunWeight(1, false) === 6 && G.waterRunWeight(0, false) === 8.5);
  T.ok('under a day thirst outranks hunger (at least 7)', G.waterRunWeight(0.9, false) >= 7);
  {
    const v = S.village, id = (v.roster || []).find(x => x !== G.villagerId);
    v.water = { clean: 6, dirty: 0 };
    let seen = null;
    // the persistent-goal bias adds to candidates after the core weights
    // (villager-goals.js vgoalBiasCands); read the core weight without it
    const sp = G.vbrainScorePick, gb = G.vgoalBiasCands;
    G.vgoalBiasCands = function () {};
    G.vbrainScorePick = function (vid, cands) { if (vid === id) seen = cands.map(c => ({ kind: c.kind, w: c.w })); return sp.apply(this, arguments); };
    try { G.objPick(id, v.px ?? 4, v.py ?? 4); } finally { G.vbrainScorePick = sp; G.vgoalBiasCands = gb; }
    const wc = (seen || []).find(c => c.kind === 'WATER');
    const liv = (v.roster || []).filter(x => !(G.vpOf(x) || {}).dead).length;
    const days = 6 / (2 * Math.max(1, liv));
    const want = G.waterRunWeight(days, !!G.waterLean(id));
    T.ok('Haven\'s own pick offers WATER at waterRunWeight(its days of water)', !!wc && Math.abs(wc.w - want) < 1e-9, JSON.stringify({ wc, want, days }));
  }

  T.section('2. one top-3 draw');
  {
    const one = G.vbrainTop3Draw([{ k: 'A', s: 2 }], x => x.s, x => x.k, () => { throw new Error('no roll for one'); });
    T.ok('a lone candidate wins without a roll', one.winner && one.winner.k === 'A');
    const r = [{ k: 'A', s: 6 }, { k: 'B', s: 3 }, { k: 'C', s: 1 }];
    const lo = G.vbrainTop3Draw(r, x => x.s, x => x.k, () => 0).winner, hi = G.vbrainTop3Draw(r, x => x.s, x => x.k, () => 0.99).winner;
    T.ok('the roll picks within the pool by score', lo.k === 'A' && hi.k === 'B', JSON.stringify({ lo, hi }));
    T.ok('nothing under the near band of the best is in the pool', G.vbrainTop3Draw(r, x => x.s, x => x.k, () => 0).pool.length === 2);
    let foreignDraws = 0;
    const td = G.vbrainTop3Draw;
    G.vbrainTop3Draw = function () { foreignDraws++; return td.apply(this, arguments); };
    A.water = { clean: 0, dirty: 0 };
    const d0 = A.day;
    try { G._villageSeeded(A, 'test:draw', () => G.simVillageDay(A)); } finally { G.vbrainTop3Draw = td; }
    A.day = d0;
    T.ok('a foreign day draws each grown person\'s pick by it', foreignDraws === living(A).filter(p => (p.age | 0) >= 16).length, 'draws=' + foreignDraws);
  }

  T.section('3. water competes for their hands');
  const day = (o, water, ring) => {
    const d0 = o.day, ring0 = o.waterRing;
    o.water = { clean: water, dirty: 0 };
    if (ring !== undefined) o.waterRing = ring;
    for (const p of living(o)) p.health = 100;
    const kinds = { FORAGE: 0, WATER: 0 };
    const td = G.vbrainTop3Draw;
    G.vbrainTop3Draw = function () { const r = td.apply(this, arguments); if (r.winner) kinds[r.winner.kind]++; return r; };
    let before = null;
    const dc = G.drinkRation;
    G.drinkRation = function (vw) { before = (vw.clean || 0) + (vw.dirty || 0); return dc.apply(this, arguments); };
    try { G._villageSeeded(o, 'test:' + water + ':' + ring, () => G.simVillageDay(o)); }
    finally { G.vbrainTop3Draw = td; G.drinkRation = dc; o.day = d0; o.waterRing = ring0; }
    return { kinds, before, after: (o.water.clean || 0) + (o.water.dirty || 0), hp: living(o).map(hp) };
  };
  const ring = G._villageWaterRing(A);
  T.ok('their ground has water within the wild ring (the fixture)', ring !== null, 'ring=' + ring);
  const dry = day(A, 0, ring);
  T.ok('dry: some of them go for water', dry.kinds.WATER > 0, JSON.stringify(dry.kinds));
  T.ok('and their runs fill the cistern before they drink', dry.before > 0, JSON.stringify(dry));
  const wet = day(A, 39, ring);
  const ld = 39 / (2 * Math.max(1, living(A).length));
  T.ok('CONTROL: with ' + ld.toFixed(2) + ' days of water in a cistern with no room for half a load, nobody goes for water', wet.kinds.WATER === 0 && wet.kinds.FORAGE > 0, JSON.stringify(wet.kinds));

  T.section('4. Haven\'s cup');
  T.ok('a full cup is 2 L; 1 L when the store cannot cover 2 a head', G.drinkRation({ clean: 20, dirty: 0 }, 10).perCap === 2 && G.drinkRation({ clean: 19, dirty: 0 }, 10).perCap === 1);
  {
    const vw = { clean: 1, dirty: 3 }, c = G.drinkCup(vw, 2);
    T.ok('clean first, then dirty', c.clean === 1 && c.dirty === 1 && c.short === 0 && vw.clean === 0 && vw.dirty === 2);
    const e = G.drinkCup({ clean: 0, dirty: 0 }, 2);
    T.ok('an empty store leaves them short', e.short === 2);
  }
  {
    const p = living(A)[0]; p.health = 50;
    let door = 0;
    const hv = G.hurtVillager;
    G.hurtVillager = function (id) { if (id === p.id) door++; return hv.apply(this, arguments); };
    try { G.thirstBodyDay(p.id); } finally { G.hurtVillager = hv; }
    T.ok('a dry day costs a foreign person exactly 5, through hurtVillager', hp(p) === 45 && door === 1, JSON.stringify({ hp: hp(p), door }));
    p.health = 3; G.thirstBodyDay(p.id);
    T.ok('with no floor: thirst kills, a named death at their fire', p.alive === false && p.cause === 'thirst', JSON.stringify({ alive: p.alive, cause: p.cause }));
  }

  T.section('5. no water in reach');
  const B = ovs.find(o => o !== A && living(o).length > 6) || ovs[1];
  const none = day(B, 0, null);
  T.ok('a fire with no water in reach brings none home', none.before === 0, JSON.stringify(none));
  T.ok('and every one of them loses 5', none.hp.every(h => h === 95), JSON.stringify(none.hp));
  const some = day(B, 0, 1);
  T.ok('CONTROL: the same fire with water a ring out is not thirsty', some.before > 0 && some.hp.some(h => h === 100), JSON.stringify(some));

  T.section('6. Haven drinks as before');
  {
    const v = S.village, ids = (v.roster || []).filter(x => x !== G.villagerId && !(G.vpOf(x) || {}).dead);
    v.water = { clean: 0, dirty: 0 }; v.health = v.health || {};
    for (const id of ids) v.health[id] = 80;
    G.villageDrinks();
    T.ok('Haven\'s people lose 5 a dry day', ids.every(id => v.health[id] === 75), JSON.stringify(ids.map(id => v.health[id])));
  }
  T.done();
})().catch(e => { console.error(e && e.stack || e); process.exit(1); });
