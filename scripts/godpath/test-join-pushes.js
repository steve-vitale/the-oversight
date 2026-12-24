// test-join-pushes.js: what pushes a neighbour toward Haven, beyond the
// reasons in test-reasons-to-join.js (w10 2026-12-25, the lead's joining
// a-f). On the real engine (membership.js applicantMotives,
// applicantResolveTick, villageShort, genApplicant):
// b. A real shortage at home, short of famine: the village's own stores
//    under one day's food a head push at the shortage rate (half famine);
//    a day's food a head or more does not, and famine pushes as famine,
//    never both. The applicant says it in their own words.
// e. Their own people at Haven count once per village, however many; and
//    someone standing at Haven's gate as a visitor does not also send word.
// f. Joins are not tallied in state.sourceTally (the join log keeps them);
//    an old save that still carries sourceTally.join loads and plays on.
// Failing controls (in the same game, each undone after): the same village
// with a day's food a head gives no shortage push; in famine, no shortage;
// the same applicant off the gate is picked; a save with no scholar does
// not load (the load check is real).
// Mutants: join-shortage-silent, join-visitor-asks, join-ties-per-head (scripts/mutants.json).
// Usage: node scripts/godpath/test-join-pushes.js [seed]
'use strict';
const K = require('./lib');

(async () => {
  const seed = Number(process.argv[2]) || 7;
  const T = K.reporter('join-pushes');
  // an in-memory store, so the save and load are real (as test-apex-deed)
  const saves = new Map();
  global.localStorage = { getItem: k => saves.has(String(k)) ? saves.get(String(k)) : null, setItem: (k, v) => saves.set(String(k), String(v)), removeItem: k => saves.delete(String(k)), key: i => [...saves.keys()][i] || null, get length() { return saves.size; } };
  const G = await K.load({ seed });
  await K.newRun(G);
  G.say = () => {};
  const A = K.readJSON('src/data/migration.json').apply;
  const ovs = (G.state.otherVillages || []).filter(o => o && !o.extinct);
  for (const o of ovs) if (!Array.isArray(o.roster) && G.genVillageRoster) G.genVillageRoster(o);
  const adultsOf = o => (o.roster || []).filter(p => p && p.alive !== false && !p.left && (p.age | 0) >= 18);
  const ov = ovs.find(o => adultsOf(o).length >= 4);
  if (!ov) { T.ok('a neighbour with four adults', false); return T.done(); }
  const clean = o => { o.crisis = null; o.inner = o.inner || {}; o.inner.lastCrisis = null; o.inner.lastSuccession = null; o.inner.crisis = null; o.disarray = null; o.famine = false; };
  clean(ov);
  const [a] = adultsOf(ov);
  a.temperament = 'reckless';
  const ctxOf = o => ({ known: false, regard: 0, famine: !!o.famine, short: G.villageShort(o), ties: 0, trouble: () => null });

  // b. a real shortage at home
  T.ok('the shortage rate is half the famine rate (migration.json apply.shortage = ' + A.shortage + ')', A.shortage > 0 && Math.abs(A.shortage - A.famine / 2) < 1e-9);
  const pop = ov.population | 0;
  ov.pantryKcal = pop * 2000 - 1;
  const mShort = G.applicantMotives(ov, a, ctxOf(ov));
  T.ok('stores under a day a head (' + ov.pantryKcal + ' kcal for ' + pop + '): a shortage push of shortage x restless',
    G.villageShort(ov) === true && Math.abs(mShort.shortage - A.shortage * A.restless.reckless) < 1e-9 && mShort.famine === 0, JSON.stringify(mShort));
  ov.pantryKcal = pop * 2000;
  const mFed = G.applicantMotives(ov, a, ctxOf(ov));
  T.ok('control: a day a head exactly: no shortage push', G.villageShort(ov) === false && mFed.shortage === 0, JSON.stringify(mFed));
  ov.pantryKcal = 0; ov.famine = true;
  const mFam = G.applicantMotives(ov, a, ctxOf(ov));
  T.ok('control: in famine, famine pushes and shortage does not (never both)', mFam.famine > 0 && mFam.shortage === 0, JSON.stringify(mFam));
  ov.famine = false; ov.pantryKcal = pop * 2000 - 1;
  T.ok('the push reaches the resolve tick: their resolve grows by it', (() => {
    a.leaveResolve = 0; G.applicantResolveTick();
    return Math.abs((a.leaveResolve || 0) - A.shortage * A.restless.reckless) < 1e-4;
  })(), String(a.leaveResolve));
  const app = G.genApplicant({ ov, face: a, cause: 'shortage' });
  T.ok('a shortage applicant says it in their own words, naming home', app && /stores at /.test(app.reason) && app.reason.indexOf(ov.name) >= 0 && !/Word of Haven/.test(app.reason), app && app.reason);
  ov.pantryKcal = pop * 8000;
  a.leaveResolve = 0;

  // e. ties once per village; a visitor does not also ask
  T.ok('ties are counted once per village (migration.json apply.tieMax = ' + A.tieMax + ')', A.tieMax === 1);
  const one = G.applicantMotives(ov, a, Object.assign(ctxOf(ov), { ties: 1 })).ties;
  const three = G.applicantMotives(ov, a, Object.assign(ctxOf(ov), { ties: 3 })).ties;
  T.ok('three of their own at Haven push as one', one > 0 && Math.abs(three - one) < 1e-12, JSON.stringify({ one, three }));
  // a real pick: famine at home and a drawn village, so 'a' goes past the line
  ov.famine = true; ov.pantryKcal = 0;
  const drawnOrig = G.migrantDrawn;
  G.migrantDrawn = () => [{ id: ov.id }];
  for (const o of ovs) for (const q of (o.roster || [])) if (q) q.leaveResolve = 0;
  a.leaveResolve = 5;
  const v = G.state.village;
  const visSave = v.visitors;
  v.visitors = [];
  const pick0 = G.applicantResolveTick({ peek: true });
  a.leaveResolve = 5;
  T.ok('control: off the gate, the one most set on going is picked', pick0 && pick0.face === a, pick0 && pick0.face && pick0.face.id);
  v.visitors = [{ id: 'vis_t', type: 'curious', faceId: a.id, fromVillage: ov.id }];
  const pick1 = G.applicantResolveTick({ peek: true });
  T.ok('standing at the gate as a visitor, they do not also send word', !pick1 || pick1.face !== a, pick1 && pick1.face && pick1.face.id);
  v.visitors = visSave;
  G.migrantDrawn = drawnOrig;
  ov.famine = false;
  for (const o of ovs) for (const q of (o.roster || [])) if (q) q.leaveResolve = 0;

  // f. an old save with the join tally loads
  G.state.sourceTally = { join: { 'applicant:famine': 3, family: 2 }, tribute: { yoke: 500 } };
  G.save();
  const key = G.state.runKey;
  const wrote = G.save();
  T.ok('an old save with sourceTally.join loads', wrote === true && G.load(key) === true && G.state.sourceTally.join.family === 2, JSON.stringify(G.state.sourceTally));
  let dayOk = true;
  try { G.tallySource('tribute', 'yoke', 100); G.considerApplications(); G.arrivalTick(); } catch (e) { dayOk = false; console.error(e); }
  T.ok('and plays on: tribute still tallies, applications and arrivals still run, the old join count untouched', dayOk && G.state.sourceTally.tribute.yoke === 600 && G.state.sourceTally.join['applicant:famine'] === 3);
  const raw = G.state; const sch = raw.scholar;
  const S = G.state; delete S.scholar; G.save(); S.scholar = sch;
  T.ok('control: a save with no scholar does not load', G.load(key) === false);
  G.state = raw; G.save();

  T.done();
})().catch(e => { console.error(e); process.exit(1); });
