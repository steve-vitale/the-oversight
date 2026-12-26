// test-join-pushes.js: what pushes a neighbour toward Haven, beyond the
// reasons in test-reasons-to-join.js (w10 2026-12-25, the lead's joining
// a-f). On the real engine (membership.js applicantMotives,
// applicantResolveTick, villageShort, genApplicant):
// a. Deeds the village saw or was told of move each adult's resolve once,
//    through one path (applicantDeed): Haven's food reaching their pot
//    (ledger fedVillage), the feast sealing an understanding (the real
//    proposeAlliance), Haven's people sent when their war-pact calls (the
//    real answerDefenseCall), Haven's hands sent when their trade route asks
//    (answerTradeCall), a trade charter sworn (_formPeerLink) toward Haven, a begging speaker turned away (the
//    real answerBeg) away from it; the same deed the same day never twice;
//    a bad deed leaves resolve below nothing and the daily tick keeps it.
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
// Failing controls for a: the same food the next day pushes again (a new
// deed); a village Haven never touched does not move.
// Mutants: join-deed-feast-silent, join-deed-defended-silent, join-deed-twice, join-deed-bad-clamped, join-deed-fed-silent, join-shortage-silent, join-visitor-asks, join-ties-per-head (scripts/mutants.json).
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

  // a. deeds
  const D = A.deeds || {};
  const b = adultsOf(ov).find(p => p !== a);
  b.temperament = 'stoic';
  const other = ovs.find(o => o !== ov && adultsOf(o).length);
  const oP = other && adultsOf(other)[0];
  for (const o of ovs) for (const q of (o.roster || [])) if (q) q.leaveResolve = 0;
  T.ok('deed sizes are read from migration.json apply.deeds (fed ' + D.fed + ', begRefused ' + D.begRefused + ')', D.fed > 0 && D.begRefused < 0 && D.raid < 0 && D.plunder < 0 && D.turnedAway < 0);
  G.fedVillage(ov.id, 1500);
  T.ok('Haven\'s food in their pot moves each adult once, by fed x restless (reckless ' + a.leaveResolve + ', stoic ' + b.leaveResolve + ')',
    Math.abs(a.leaveResolve - D.fed * A.restless.reckless) < 1e-4 && Math.abs(b.leaveResolve - D.fed * A.restless.stoic) < 1e-4);
  T.ok('control: a village Haven never touched does not move', !oP || (oP.leaveResolve || 0) === 0, oP && String(oP.leaveResolve));
  G.fedVillage(ov.id, 500);
  T.ok('a second basket the same day is the same deed: no second push', Math.abs(a.leaveResolve - D.fed * A.restless.reckless) < 1e-4, String(a.leaveResolve));
  G.state.scholar.day++;
  G.fedVillage(ov.id, 500);
  T.ok('control: food the next day is a new deed and pushes again', Math.abs(a.leaveResolve - 2 * D.fed * A.restless.reckless) < 1e-4, String(a.leaveResolve));
  for (const q of ov.roster) if (q) q.leaveResolve = 0;
  G.state.scholar.day++;
  G._vaStageBeg(ov);
  G.answerBeg('refuse');
  T.ok('their speaker turned away hungry at Haven\'s fire: everyone is pushed the other way (' + a.leaveResolve + ')', Math.abs(a.leaveResolve - D.begRefused * A.restless.reckless) < 1e-4 && b.leaveResolve < 0, JSON.stringify([a.leaveResolve, b.leaveResolve]));
  const neg = a.leaveResolve;
  G.applicantResolveTick();
  T.ok('the daily tick keeps a resolve below nothing and lets it leak back', a.leaveResolve < 0 && a.leaveResolve > neg, String(a.leaveResolve));
  T.ok('a raid and a plunder push the same path the other way', (() => { const r0 = a.leaveResolve; G.state.scholar.day++; G.applicantDeed(ov.id, 'raid'); return a.leaveResolve < r0 - 0.5 * A.restless.reckless; })(), String(a.leaveResolve));
  // a, good deeds beyond food, each through its own real verb
  const good = (label, kind, run) => {
    for (const q of ov.roster) if (q) q.leaveResolve = 0;
    G.state.scholar.day++;
    let ret = null;
    try { ret = run(); } catch (e) { console.error(e); }
    T.ok(label + ' moves them toward Haven by ' + kind + ' (' + a.leaveResolve + ')', Math.abs(a.leaveResolve - D[kind] * A.restless.reckless) < 1e-4, JSON.stringify({ ret, r: a.leaveResolve }));
  };
  G.knowsVillage = () => true;
  ov.opinion = 60;
  G.state.village.pantry = [{ id: 'grain', name: 'Grain', kcalEach: 30000, units: 1, foodState: 'preserved' }];
  good('the feast that seals an understanding', 'feast', () => G.proposeAlliance(ov.id));
  const links = G.hierarchyState();
  const covL = { id: 'link_tcov', kind: 'covenant', a: 'haven', b: ov.id, status: 'active', trust: 30, history: [], pendingDefense: { day: G.state.scholar.day } };
  links.push(covL);
  G._musterAway = () => [G.state.village.roster.find(id => id !== G.villagerId)];
  G._sendAwayParty = () => true;
  good('Haven\'s people sent when their war-pact calls', 'defended', () => G.answerDefenseCall('link_tcov', 'send'));
  covL.kind = 'trade'; covL.pendingTradeCall = { day: G.state.scholar.day };
  good('Haven\'s hands sent when their trade route asks', 'helped', () => G.answerTradeCall('link_tcov', 'send'));
  links.splice(links.indexOf(covL), 1);
  delete G._musterAway; delete G._sendAwayParty;
  good('a trade charter sworn with them', 'trade', () => G._formPeerLink(ov.id, { kind: 'trade' }));
  T.ok('control: a war-pact (covenant) sworn is not a trade deed', (() => { for (const q of ov.roster) if (q) q.leaveResolve = 0; G.state.scholar.day++; const L = G.hierarchyState(); for (let i = L.length - 1; i >= 0; i--) if (L[i].b === ov.id || L[i].a === ov.id) L.splice(i, 1); G._formPeerLink(ov.id, { kind: 'covenant' }); return (a.leaveResolve || 0) === 0; })(), String(a.leaveResolve));
  { const L = G.hierarchyState(); for (let i = L.length - 1; i >= 0; i--) if (L[i].b === ov.id || L[i].a === ov.id) L.splice(i, 1); }
  delete G.knowsVillage;
  ov.opinion = 0; // the bond made Haven known by contact; no name push in what follows
  T.ok('fixture: the raid, plunder, refused-beg and turned-away hooks are in the game code', /applicantDeed\(pr\.target, 'raid'\)/.test(K.readSrc('src/js/hierarchy.js')) && /applicantDeed\(pr\.target, 'plunder'\)/.test(K.readSrc('src/js/roads.js')) && /applicantDeed\(beg\.villageId, 'begRefused'\)/.test(K.readSrc('src/js/safetynets.js')) && /applicantDeed\(pet\.originVillage, 'turnedAway'\)/.test(K.readSrc('src/js/villageAgency.js')));
  for (const o of ovs) for (const q of (o.roster || [])) if (q) q.leaveResolve = 0;
  delete ov.deedsSeen;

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
  // DESIGN CHANGE ON PURPOSE (lead/next 12b2eed1e9, w16's save-failed: a save
  // that cannot be read says so, and an earlier copy can bring the run back):
  // the control is that the save with no scholar never loads as the run;
  // what loads, if anything, is a whole run from a copy with its scholar.
  const S = G.state; delete S.scholar; const wroteBad = G.save(); S.scholar = sch;
  const loadedBack = G.load(key);
  T.ok('control: a save with no scholar never loads as the run', (loadedBack === false || (G.state !== S && !!(G.state && G.state.scholar))), JSON.stringify({ wroteBad, loadedBack, scholar: !!(G.state && G.state.scholar) }));
  G.state = raw; G.save();

  T.done();
})().catch(e => { console.error(e); process.exit(1); });
