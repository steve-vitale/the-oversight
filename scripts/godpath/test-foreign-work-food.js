// test-foreign-work-food.js — a foreign fire eats what its people's work
// brings (P2 foraging, 2026-12-29; the lead's call: "Use foodWorkPick weights
// against Haven's 0.05 threshold. foodTripCatch on rivalStrip ground, one take
// per trip, with workerBody reading their own body. Remove the hands-out roll
// and the 60% ranged food.").
//
// Proves, on the shared kit:
//   1. who goes is Haven's rule: a fire short of targetDays sends its grown
//      people out (foodWorkPick past 0.05); a full store sends nobody
//   2. each goer is one food trip on their ground (rivalStrip, one take),
//      and the day's food is what those trips brought, no draw
//   3. their body is their own: their health, not Haven's rally
//   4. their lean is their own temperament; what they know is their fire's
//   5. a tribute deal halves their trips
//
// Run: node scripts/godpath/test-foreign-work-food.js
'use strict';
const K = require('./lib');
const T = K.reporter('test-foreign-work-food');

(async () => {
  const G = await K.load({ seed: 64196 });
  K.newRun(G);
  const S = G.state;
  const ovs = (S.otherVillages || []).filter(o => o && !o.extinct && (o.population | 0) > 4);
  for (const o of ovs) G._villageEnsure(o);
  const A = ovs[0];
  const grown = o => o.roster.filter(p => p.alive !== false && (p.age | 0) >= 16);
  const snap = []; for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) { const t = G.tileAt(x, y); if (t) snap.push([t, t.stock, t.vigor]); }
  const restore = () => { for (const [t, st, vg] of snap) { t.stock = st; t.vigor = vg; } };
  const spy = () => {
    const out = { trips: 0, kcal: 0, strips: 0, takes: 0 };
    const ftc = G.foodTripCatch, rs = G.rivalStrip;
    G.foodTripCatch = function () { const r = ftc.apply(this, arguments); out.trips++; out.kcal += r.kcal; return r; };
    G.rivalStrip = function (o, n, take) { out.strips++; if (take) out.takes++; return rs.apply(this, arguments); };
    out.done = () => { G.foodTripCatch = ftc; G.rivalStrip = rs; };
    return out;
  };
  // ((c) step 1, 2026-12-29, on purpose: water now competes for their hands;
  // a full cistern has no room for a run, so this food fixture weighs food alone)
  const live = (o, pk) => { o.pantryKcal = pk; o.commons = null; o.water = { clean: o.waterCapL || 40, dirty: 0 }; const s = spy(); let draws = 0; const mr = Math.random; Math.random = function () { draws++; return mr(); }; try { G.simVillageDay(o); } finally { Math.random = mr; s.done(); } s.draws = draws; return s; };

  T.section('1. who goes');
  restore();
  let s = live(A, 0);
  T.ok('a fire with nothing in store sends every grown person out', s.trips === grown(A).length && s.trips > 0, s.trips + '/' + grown(A).length);
  restore();
  s = live(A, G.pantryCapKcal(A));
  T.ok('CONTROL: a full store sends nobody', s.trips === 0, s.trips);
  restore();
  const six = (A.population | 0) * 2000 * 6;
  s = live(A, six);
  T.ok('a store at targetDays sends nobody either (Haven\'s need is zero there)', s.trips === 0, s.trips);

  T.section('2. one trip, one take, their food');
  restore();
  const pop = A.population | 0;
  s = live(A, 0);
  T.ok('each trip is one take of their ground (rivalStrip with the trip as its work)', s.strips === s.trips && s.takes === s.trips);
  T.ok('the day\'s food is what the trips brought, less what they ate', Math.abs(A.pantryKcal - Math.max(0, s.kcal - pop * 2000)) <= 1 || (A.pantryKcal === 0 && s.kcal < pop * 2000), JSON.stringify({ pk: A.pantryKcal, kcal: s.kcal, need: pop * 2000 }));
  T.ok('no draw in the day\'s food', s.draws === 0, s.draws);

  T.section('3. their own body');
  const p = grown(A)[0];
  p.health = 100;
  const b100 = G.workerBody(p.id);
  p.health = 50;
  T.ok('a hurt person works at their health', Math.abs(G.workerBody(p.id) - b100 / 2) < 1e-9, [b100, G.workerBody(p.id)].join(' '));
  p.health = 100;
  S.village.rally = { until: 99999 };
  T.ok('Haven\'s rally is Haven\'s', Math.abs(G.workerBody(p.id) - b100) < 1e-9);
  const hid = (S.village.roster || []).find(id => id !== G.villagerId);
  const hb = G.workerBody(hid);
  delete S.village.rally;
  T.ok('CONTROL: Haven\'s own work harder in a rally', hb > G.workerBody(hid) * 1.4, [hb, G.workerBody(hid)].join(' '));

  T.section('4. their own lean, their fire\'s knowledge');
  p.temperament = 'bold';
  const lb = G.foodRoleLean(p.id).gather;
  p.temperament = 'anxious';
  const la = G.foodRoleLean(p.id).gather;
  T.ok('their temperament moves their lean, as at Haven (temperLean)', lb > la, lb + ' vs ' + la);
  const known = Object.keys((A.knowledgeProfile || {}).plants || {});
  T.ok('they know what their fire knows', JSON.stringify(G.plantsKnownBy(p.id)) === JSON.stringify(known) && known.length > 0, known.length);
  // (foreign gifts, 2026-12-30, on purpose: what their trips were worth is
  // now kept on their own fire's books, as Haven's is on Haven's, so they read
  // their own history; Haven's is still not theirs)
  S.village.foodReturns = {};
  const own = JSON.stringify(G.foodReturnExpect(p.id));
  S.village.foodReturns = { _haven: { gather: 1, hunt: 5000, fish: 1 } };
  const ex = G.foodReturnExpect(p.id);
  T.ok('Haven\'s history is not theirs to read', JSON.stringify(ex) === own && ex.hunt !== 5000 && ex.gather !== 1, JSON.stringify(ex));
  delete S.village.foodReturns;

  T.section('5. a tribute deal');
  restore();
  A.pantryKcal = 0; A.water = { clean: A.waterCapL || 40, dirty: 0 }; // a full cistern, as in live() above
  A.commons = { deal: 'tribute', depleteMult: 0.5, strainUs: 0, strainThem: 0, tension: 0, strainTiles: [], rumorStage: 0 };
  const s5 = spy();
  try { G.simVillageDay(A); } finally { s5.done(); }
  T.ok('tribute halves their trips', s5.trips === Math.round(grown(A).length * 0.5), s5.trips + ' of ' + grown(A).length);
  A.commons = null;

  T.done();
})().catch(e => { console.error(e); process.exit(1); });
