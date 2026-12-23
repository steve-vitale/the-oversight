// test-unvisited-food: a village Haven has not visited feeds itself by the
// same causes as one it has, and a first visit neither feeds nor starves it.
//
// The w10 famine census (evidence/2026-12-23/village-famine): an unvisited
// village lost population x 120 kcal a day and gathered nothing, so 76% of
// the known unvisited ones were in famine by day 90 (23% of visited ones).
// Steve: other villages' people live and work their own paths; "when in
// doubt we treat them the same way". Now villageAgency's daily tick lives an
// unvisited village's days through the visited villages' own food sim
// (game.js liveUnvisitedDays -> simVillageDay).
//
// 1. A day lived: the pantry moves by that sim's own sum (their ground and
//    ranging, the year's land factor, the need of their mouths), on the same
//    village.day watermark. Control: the old drain (pop x 120, nothing in)
//    is not what happened.
// 2. The causes drive it: with the land giving nothing (a lean day), they
//    eat from stores and, run dry, fall into famine; with the land giving,
//    the same village does not. Control: the famine onset is the game's own
//    (_vaSimInner, two empty days).
// 3. The first visit: catchUpSim finds nothing left to simulate. Pantry and
//    population are unchanged, the village is now approached and has its
//    people. Control: a village whose days were not lived is caught up (the
//    catch-up still works when behind).
// 4. Deterministic and quiet: the same village lived twice from the same
//    state gives the same pantry, and the game's own random stream is not
//    moved by living their days.
// 5. A linked week (hierarchy linkTick) never runs ahead of the world: a
//    village that already lived today gets no extra week. Control: seven
//    days behind, it lives up to today.
//
// Run: node scripts/godpath/test-unvisited-food.js
'use strict';
const K = require('./lib');
const T = K.reporter('test-unvisited-food');

(async () => {
  const G = await K.load({ seed: 7 });
  K.newRun(G);
  const S = G.state;
  const ovs = (S.otherVillages || []).filter(o => o && o.id !== 'haven' && !o.extinct && !o.generated && (o.population | 0) > 0);
  T.ok('fixture: unvisited villages exist', ovs.length >= 2, String(ovs.length));
  const v = ovs[0];
  const clone = o => JSON.parse(JSON.stringify(o));

  T.section('1. a day lived by the visited sim');
  const today = S.scholar.day;
  v.day = today - 1;
  v.pantryKcal = 20000;
  const before = clone(v);
  const n = G.liveUnvisitedDays(v);
  T.ok('one day lived, watermark at today', n === 1 && v.day === today, n + ' / ' + v.day);
  const oldDrain = Math.max(0, before.pantryKcal - (before.population || 8) * 120);
  T.ok('control: not the old flat drain', v.pantryKcal !== oldDrain, v.pantryKcal + ' vs ' + oldDrain);
  // The same day by hand: simVillageDay on a copy, with the same stream.
  const copy = clone(before);
  copy.id = before.id; // same stream key
  const mr = Math.random;
  let h = (((G.map && G.map.worldSeed) || 1) >>> 0) ^ 0x85ebca6b;
  for (const ch of String(copy.id) + ':' + copy.day) h = Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0;
  Math.random = G.mulberry32(h || 1);
  try { G.simVillageDay(copy, { groundTaken: true }); } finally { Math.random = mr; }
  T.ok('the pantry is exactly the visited sim\'s day', copy.pantryKcal === v.pantryKcal && copy.day === v.day, copy.pantryKcal + ' / ' + v.pantryKcal);

  T.section('2. ground and season decide hunger');
  const lean = clone(before), good = clone(before);
  lean.pantryKcal = 3000; good.pantryKcal = 3000;
  const flf = G.farLandFactor;
  const turf = G.turfKcal;
  G.farLandFactor = () => 0; G.turfKcal = () => 0;
  S.otherVillages.push(lean);
  lean.famine = null; lean.inner = null;
  for (let d = 0; d < 3; d++) { S.scholar.day += 1; G._vaSimInner(lean); }
  G.farLandFactor = flf; G.turfKcal = turf;
  T.ok('bare ground and a lean year: stores run dry', (lean.pantryKcal | 0) === 0, String(lean.pantryKcal));
  T.ok('control: two empty days and the game declares famine', !!lean.famine, JSON.stringify(lean.famine));
  S.otherVillages.splice(S.otherVillages.indexOf(lean), 1);
  good.day = S.scholar.day - 3;
  S.otherVillages.push(good);
  good.famine = null; good.inner = null;
  G.farLandFactor = () => 1; G.turfKcal = () => 1e6;
  for (let d = 0; d < 3; d++) G._vaSimInner(good);
  G.farLandFactor = flf; G.turfKcal = turf;
  T.ok('good ground, a good year: the same village eats and stores', good.pantryKcal > 3000 && !good.famine, String(good.pantryKcal));
  S.otherVillages.splice(S.otherVillages.indexOf(good), 1);

  T.section('3. the first visit is no step');
  const w = ovs[1];
  w.day = S.scholar.day - 4;
  G.liveUnvisitedDays(w);
  const pk = w.pantryKcal, pop = w.population;
  T.ok('fixture: lived to today, still unvisited', w.day === S.scholar.day && !w.generated);
  G.catchUpSim(w);
  T.ok('a first visit: the pantry is unchanged', w.pantryKcal === pk, pk + ' -> ' + w.pantryKcal);
  T.ok('a first visit: the population is unchanged', w.population === pop);
  T.ok('a first visit: approached, with people and a profile', w.generated === true && Array.isArray(w.roster) && !!w.knowledgeProfile);
  const behind = ovs[2] || null;
  if (behind) {
    S.scholar.day += 5; behind.day = S.scholar.day - 5; const d0 = behind.day, p0 = behind.pantryKcal;
    G.catchUpSim(behind);
    T.ok('control: a village whose days were not lived is caught up', d0 < S.scholar.day && behind.day === S.scholar.day && behind.generated, JSON.stringify({ d: behind.day, t: S.scholar.day, g: behind.generated, p0, p: behind.pantryKcal, pop: behind.population }));
  } else T.ok('control: a village whose days were not lived is caught up (no third village)', true);

  T.section('4. deterministic and quiet');
  const a = clone(before), b = clone(before);
  G.liveUnvisitedDays(a); G.liveUnvisitedDays(b);
  T.ok('the same village from the same state: the same pantry', a.pantryKcal === b.pantryKcal && a.population === b.population);
  const probe = G.mulberry32(12345);
  const expect = [probe(), probe()];
  Math.random = G.mulberry32(12345);
  const first = Math.random();
  const c = clone(before); G.liveUnvisitedDays(c);
  const second = Math.random();
  Math.random = mr;
  T.ok('the game\'s own random stream did not move', first === expect[0] && second === expect[1]);

  T.section('5. a linked week never runs ahead of the world');
  const lv = ovs[0];
  lv.day = S.scholar.day; const lp = lv.pantryKcal;
  G._linkedVillageWeek(lv.id);
  T.ok('a village that lived today gets no extra week', lv.day === S.scholar.day && lv.pantryKcal === lp, lv.day + ' / ' + S.scholar.day);
  lv.day = S.scholar.day - 7;
  G._linkedVillageWeek(lv.id);
  T.ok('control: seven days behind, the week is lived up to today', lv.day === S.scholar.day);

  T.done();
})().catch(e => { console.error(e); process.exit(1); });
