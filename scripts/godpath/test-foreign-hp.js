// test-foreign-hp.js — a foreign person's body (P2, 2026-12-29: "every person
// on a foreign roster (ov.roster) gets real HP and Haven's own mending rule,
// and is hurt through the same path Haven's people are").
//
// Proves, on the shared kit:
//   1. foreignPerson finds a living person on another fire's roster, never
//      one of Haven's own
//   2. hurtVillager on a foreign person hurts their own pool (p.health),
//      never Haven's v.health
//   3. a sealed receipt is spent once; the caller's floor holds
//   4. a lethal hurt is a named death at their own fire
//   5. a bare pantry costs each of them 4 a day (Haven's famine rule),
//      unmitigated, through hurtVillager; at six or fewer it stops at 1
//   6. a fed day mends 3, up to the ceiling
//   7. hunger kills by the body, not by a roll; the game's own day runs it
//   9. it is Haven's own rule: famineBodyDay is what Haven's people live by
//  10. their stores hold what Haven's do (pantryCapKcal), not 4 days a head;
//      their years do not kill them in a run, as Haven's do not
//
// Run: node scripts/godpath/test-foreign-hp.js
'use strict';
const K = require('./lib');
const T = K.reporter('test-foreign-hp');

(async () => {
  const G = await K.load({ seed: 64065 });
  K.newRun(G);
  const S = G.state;
  const ovs = (S.otherVillages || []).filter(o => o && !o.extinct);
  for (const o of ovs) G._villageEnsure(o);
  const A = ovs[0];
  const living = o => o.roster.filter(p => p.alive !== false);
  const hp = p => p.health ?? 100;

  T.section('1. who is foreign');
  const p0 = living(A)[0];
  const fp = G.foreignPerson(p0.id);
  T.ok('a person on another fire\'s roster is found with their fire', !!fp && fp.p === p0 && fp.ov === A);
  const havenId = (S.village.roster || []).find(id => id !== G.villagerId);
  T.ok('CONTROL: none of Haven\'s own is foreign', !G.foreignPerson(havenId) && !G.foreignPerson(G.villagerId));

  T.section('2. the same door, their own pool');
  S.village.health = S.village.health || {};
  G.hurtVillager(p0.id, 10, 'test');
  T.ok('hurtVillager takes 10 from their own health', hp(p0) === 90, hp(p0));
  T.ok('CONTROL: Haven\'s health book never holds them', S.village.health[p0.id] === undefined);
  const hh = S.village.health[havenId] ?? 100;
  G.hurtVillager(havenId, 5, 'test');
  T.ok('CONTROL: Haven\'s own are still hurt in Haven\'s book', (S.village.health[havenId] ?? 100) === hh - 5);

  T.section('3. receipts and floors');
  const seal = G.sealDamageResult({}, [[p0.id, 7]]);
  G.hurtVillager(p0.id, 7, 'test', seal, { nonviolent: true });
  T.ok('a sealed hurt lands once', hp(p0) === 83, hp(p0));
  G.hurtVillager(p0.id, 7, 'test', seal, { nonviolent: true });
  T.ok('a spent receipt is refused', hp(p0) === 83, hp(p0));
  G.hurtVillager(p0.id, 200, 'test', null, { minHealth: 5 });
  T.ok('the caller\'s floor holds', hp(p0) === 5 && p0.alive !== false, hp(p0));

  T.section('4. a named death');
  const pop0 = A.population | 0, news0 = (A.news || []).length;
  G.hurtVillager(p0.id, 50, 'injuries');
  T.ok('a lethal hurt kills them at their own fire', p0.alive === false && p0.cause === 'injuries' && p0.deathDay === A.day);
  T.ok('their fire is one fewer and says who', (A.population | 0) === pop0 - 1 && (A.news || []).length === Math.min(20, news0 + 1));
  T.ok('the dead are not found again', !G.foreignPerson(p0.id));

  T.section('5. famine, Haven\'s rule');
  // a bare day: their trips bring nothing home (P2 foraging: their food is
  // their food trips, foodTripCatch); a fed day: their stores are full
  const flf = G.foodTripCatch;
  const empty = function () { return { kcal: 0, kind: 'greens', role: 'gather', what: null, at: null, bare: true }; };
  const starve = () => { G.foodTripCatch = empty; A.pantryKcal = 0; };
  const fed = () => { G.foodTripCatch = flf; A.pantryKcal = (A.population | 0) * 2000 * 4; };
  for (const p of living(A)) p.health = 100;
  while ((A.population | 0) < 9) { const q = A.roster.find(x => x.alive === false); if (!q) break; q.alive = true; q.health = 100; A.population++; }
  T.ok('prepared scene: more than six living', living(A).length > 6 && (A.population | 0) > 6, living(A).length + '/' + A.population);
  let hurt = 0;
  const hv = G.hurtVillager;
  G.hurtVillager = function (id, d, c, s, x) { if (G.foreignPerson(id)) hurt++; return hv.apply(this, arguments); };
  starve(); G.simVillageDay(A);
  G.hurtVillager = hv;
  T.ok('a bare day costs every one of them 4', living(A).every(p => hp(p) === 96), living(A).map(hp).join(','));
  T.ok('through hurtVillager, once each', hurt === living(A).length, hurt);
  T.ok('nobody dies of one lean day', living(A).length > 6);

  T.section('6. a fed day mends');
  fed(); G.simVillageDay(A);
  T.ok('a fed day mends 3', living(A).every(p => hp(p) === 99), living(A).map(hp).join(','));
  fed(); G.simVillageDay(A);
  T.ok('never past the ceiling', living(A).every(p => hp(p) === 100), living(A).map(hp).join(','));

  T.section('7. hunger kills by the body');
  for (const p of living(A)) p.health = 100;
  living(A)[0].health = 8;
  const n0 = living(A).length;
  starve(); G.simVillageDay(A);
  T.ok('nobody but the weakest is near death after a day', living(A).length === n0 && hp(living(A).find(p => p.health < 10)) === 4);
  starve(); G.simVillageDay(A);
  const dead = A.roster.find(p => p.alive === false && p.cause === 'hunger' && p.deathDay === A.day - 1);
  T.ok('the weakest dies of hunger when their body gives out', !!dead && living(A).length === n0 - 1, n0 + ' -> ' + living(A).length);
  for (let d = 0; d < 40; d++) { starve(); G.simVillageDay(A); }
  T.ok('a long famine takes them down to six, no further', living(A).length === 6 && (A.population | 0) === 6, living(A).length + '/' + A.population);
  T.ok('the six left are held at 1', living(A).every(p => hp(p) === 1), living(A).map(hp).join(','));
  G.foodTripCatch = flf;

  T.section('8. the game\'s own day runs it');
  let ran = 0;
  const hf = G.hurtForeign;
  G.hurtForeign = function () { ran++; return hf.apply(this, arguments); };
  for (const p of living(A)) p.health = 50;
  A.pantryKcal = 0; G.foodTripCatch = empty;
  await (K.quietDay ? K.quietDay(G) : G.endDay());
  G.foodTripCatch = flf; G.hurtForeign = hf;
  T.ok('endDay lives their day through the body', ran > 0, ran);

  T.section('9. one rule, Haven\'s');
  const hid = (S.village.roster || []).find(id => id !== G.villagerId && (S.village.health[id] ?? 100) > 20);
  S.village.health[hid] = 50;
  G.famineBodyDay(hid, false);
  T.ok('a fed day mends one of Haven\'s by the same 3', S.village.health[hid] === 53, S.village.health[hid]);
  G.famineBodyDay(hid, true);
  T.ok('a bare day costs one of Haven\'s the same 4', S.village.health[hid] === 49, S.village.health[hid]);
  let havenRule = 0;
  const fb = G.famineBodyDay;
  G.famineBodyDay = function (id) { if ((S.village.roster || []).includes(id)) havenRule++; return fb.apply(this, arguments); };
  await (K.quietDay ? K.quietDay(G) : G.endDay());
  G.famineBodyDay = fb;
  T.ok('Haven\'s own day runs its people through famineBodyDay', havenRule > 0, havenRule);

  T.section('10. stores and years, Haven\'s rules');
  const B = ovs[1];
  for (const p of living(B)) p.health = 100;
  G.foodTripCatch = flf;
  B.pantryKcal = 10000000;
  G.simVillageDay(B);
  const mouthsB = B.population | 0;
  T.ok('a full store holds what Haven\'s holds', B.pantryKcal === G.pantryCapKcal(B), B.pantryKcal + ' vs ' + G.pantryCapKcal(B));
  T.ok('CONTROL: that is more than the old 4 days a head', G.pantryCapKcal(B) > mouthsB * 8000, mouthsB);
  for (const p of living(B)) p.age = 90;
  const n1 = living(B).length, mr2 = Math.random;
  B.pantryKcal = G.pantryCapKcal(B);
  Math.random = () => 0;
  try { G.simVillageDay(B); } finally { Math.random = mr2; }
  T.ok('nobody dies of their years, however the dice fall', living(B).length === n1 && !B.roster.some(p => p.cause === 'old age'), n1 + ' -> ' + living(B).length);

  T.done();
})().catch(e => { console.error(e); process.exit(1); });
