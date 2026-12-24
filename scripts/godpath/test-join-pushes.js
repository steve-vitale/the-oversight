// test-join-pushes.js: what pushes a neighbour toward Haven, beyond the
// reasons in test-reasons-to-join.js (w10 2026-12-25, the lead's joining
// a-f). On the real engine (membership.js applicantMotives,
// applicantResolveTick, villageShort, genApplicant):
// b. A real shortage at home, short of famine: the village's own stores
//    under one day's food a head push at the shortage rate (half famine);
//    a day's food a head or more does not, and famine pushes as famine,
//    never both. The applicant says it in their own words.
// Failing controls (in the same game, each undone after): the same village
// with a day's food a head gives no shortage push; in famine, no shortage.
// Mutants: join-shortage-silent (scripts/mutants.json).
// Usage: node scripts/godpath/test-join-pushes.js [seed]
'use strict';
const K = require('./lib');

(async () => {
  const seed = Number(process.argv[2]) || 7;
  const T = K.reporter('join-pushes');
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

  T.done();
})().catch(e => { console.error(e); process.exit(1); });
