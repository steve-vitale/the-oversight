#!/usr/bin/env node
// test-refusal-holds.js: a no to someone asking to join holds until
// something real changes (w13 r5, 2026-12-22; w9's count: app:refuse was
// 2,661 of 5,082 answered asks. w13's probe, 6 seeds: 192 refusals of 30
// people, one person 40 times, 141 of 172 returns with nothing changed.
// Steve: "Decisions, not chores." and "We don't want this game to feel like
// a grind."). On the real engine (membership.js considerApplications,
// applicantResolveTick, refuseApplication, applicationHeld):
// 1. a person turned away, whose resolve stays high, does not ask again day
//    after day while nothing changes;
// 2. their home's famine or a new person from their home at Haven lift the
//    hold; Haven's food or roof lift it only when that stood in the way at
//    the no and word has reached their village since (a visit to its fire);
// 3. someone else from that village asking the same thing holds too, but a
//    different ask (a trade Haven needs) is a new question;
// 4. accepting is untouched.
// Failing control (a child process, one harness per process): the same
// probe on the old refusal (nothing remembered) re-asks the same person.
// Mutants: refusal-holds-person, refusal-holds-village, refusal-holds-lifts
// (scripts/mutants.json).
// Usage: node scripts/godpath/test-refusal-holds.js [seed]
'use strict';
const { execFileSync } = require('child_process');
const K = require('./lib');

// a neighbour adult who is set on Haven: high resolve, from a village Haven
// draws (prepared), so considerApplications sends their request on the next day.
async function setup(seed) {
  const G = await K.load({ seed });
  await K.newRun(G);
  G.say = () => {};
  const m = G.mshipState();
  m.applications.length = 0;
  const ovs = (G.state.otherVillages || []).filter(o => o && !o.extinct);
  for (const ov of ovs) if (!Array.isArray(ov.roster) && G.genVillageRoster) G.genVillageRoster(ov);
  const ov = ovs.find(o => Array.isArray(o.roster) && o.roster.filter(p => p && p.alive !== false && (p.age | 0) >= 18).length >= 2) || null;
  // the prepared scene: Haven draws this village (whether Haven draws is
  // migrantDrawn's own rule, not under test here)
  if (ov) G.migrantDrawn = () => [{ id: ov.id, name: ov.name, weight: 1 }];
  return { G, m, ov };
}
// one day's applications, as the daily tick runs them
const day = (G, set) => { if (set) set(); G.considerApplications(); return G.mshipState().applications.slice(); };

async function probe(seed, control) {
  const { G, m, ov } = await setup(seed);
  if (!ov) return { err: 'no drawn village with two adults' };
  if (control) G.applicationHeld = () => false;   // the old refusal: nothing remembered
  const adults = ov.roster.filter(p => p && p.alive !== false && (p.age | 0) >= 18);
  for (const p of ov.roster) if (p) p.leaveResolve = 0;
  const a = adults[0];
  const keepHigh = () => { a.leaveResolve = 1000; };
  const first = day(G, keepHigh);
  const app = first.find(x => x.faceId === a.id);
  if (!app) return { err: 'no first application', apps: first.map(x => x.faceId) };
  G.refuseApplication(app.id);
  const again = [];
  for (let i = 0; i < 6; i++) { const L = day(G, keepHigh); again.push(L.some(x => x.faceId === a.id)); for (const x of L) G.refuseApplication(x.id); }
  return { first: app.faceId, again };
}

(async () => {
  const seed = Number(process.argv[2]) || 7;
  if (process.argv[3] === 'control') { console.log('RESULT ' + JSON.stringify(await probe(seed, true))); return; }
  const T = K.reporter('refusal-holds');

  // 1. the same person, nothing changed
  const p = await probe(seed, false);
  T.ok('a person turned away, still set on coming, does not ask again for six days while nothing changes', !p.err && p.again.length === 6 && p.again.every(x => !x), JSON.stringify(p));
  let c = null;
  try {
    const out = execFileSync(process.execPath, [__filename, String(seed), 'control'], { encoding: 'utf8', maxBuffer: 64 << 20 });
    const mm = /RESULT (.*)/.exec(out); c = mm ? JSON.parse(mm[1]) : null;
  } catch (e) { console.warn('[test] control run', e && e.message); }
  T.ok('failing control: with nothing remembered, the same person asks again the next day', !!c && !c.err && c.again[0] === true, JSON.stringify(c));

  // 2 and 3. what lifts the hold (one fresh game; each change undone after)
  const { G, m, ov } = await setup(seed);
  const adults = ov.roster.filter(q => q && q.alive !== false && (q.age | 0) >= 18);
  const a = adults[0], b = adults[1];
  const mk = face => G.genApplicant({ ov, face, cause: 'name' });
  a.formerOccupation = b.formerOccupation = 'drifter';   // a trade Haven has no need of
  const appA = mk(a); m.applications.push(appA);
  G.refuseApplication(appA.id);
  T.ok('the refusal is remembered for the person and their village', !!(m.turnedAway && m.turnedAway['p:' + a.id] && m.turnedAway['v:' + ov.id]), JSON.stringify(m.turnedAway));
  T.ok('nothing changed: the same request is held', G.applicationHeld(mk(a)) === true);

  const fam = ov.famine; ov.famine = true;
  T.ok('their home goes hungry: the hold lifts', G.applicationHeld(mk(a)) === false);
  ov.famine = fam;
  T.ok('famine over again: held again (nothing else moved)', G.applicationHeld(mk(a)) === true);

  const v = G.state.village; v.cameFrom = v.cameFrom || {};
  const someone = (v.roster || []).find(id => id !== G.villagerId && !v.cameFrom[id]);
  v.cameFrom[someone] = ov.id;
  T.ok('one of their own people is now at Haven: the hold lifts', G.applicationHeld(mk(a)) === false);
  delete v.cameFrom[someone];

  // DESIGN CHANGE ON PURPOSE (the lead 2026-12-25: a person asks again only
  // when something in their own life changed; a Haven change counts by its
  // causes: it was what stood in the way at the no, and word of it has
  // reached their village since, someone from Haven at their fire).
  // PREPARED: the no is recorded with only Haven's food short, then only its
  // roof.
  const S = G.state, life = () => m.turnedAway['p:' + a.id].life;
  const visit = () => { S.scholar.day = (S.scholar.day | 0) + 1; G.catchUpSim(ov, { how: 'visit' }); };
  const fs0 = G.foodSupports, gs0 = G.growthStatus;
  G.foodSupports = function () { const r = fs0.apply(this, arguments); return Object.assign({}, r, { ok: true }); };
  G.growthStatus = function () { const g = gs0.apply(this, arguments); return Object.assign({}, g, { room: 3 }); };
  life().fed = false; life().room = true; life().day = S.scholar.day | 0;
  T.ok("Haven can now feed them, no word has reached their village: still held", G.applicationHeld(mk(a)) === true);
  visit();
  T.ok("someone from Haven at their fire, and food was what stood in the way: the hold lifts", G.applicationHeld(mk(a)) === false);
  life().fed = true; life().room = true; life().day = S.scholar.day | 0; visit();
  T.ok("the same word when nothing at Haven stood in the way: still held", G.applicationHeld(mk(a)) === true);
  life().fed = true; life().room = false; life().day = S.scholar.day | 0;
  T.ok("Haven has a roof now, no word since: still held", G.applicationHeld(mk(a)) === true);
  visit();
  T.ok("word reaches them, and the roof was what stood in the way: the hold lifts", G.applicationHeld(mk(a)) === false);
  G.foodSupports = fs0; G.growthStatus = gs0;
  life().day = S.scholar.day | 0;
  // The stores move (the nights the card counts change) but the answer
  // stays: still held (w10 2026-12-25).
  G.foodSupports = function () { const r = fs0.apply(this, arguments); return Object.assign({}, r, { stores: (r.stores | 0) + 900, nightsShown: (r.nightsShown | 0) + 4, reserveShown: (r.reserveShown | 0) + 3 }); };
  T.ok('the stores move but the card\'s answer does not: still held', G.applicationAsks(mk(a)) !== '' && G.applicationHeld(mk(a)) === true, G.applicationAsks(mk(a)));
  G.foodSupports = fs0;

  const appB = mk(b);
  T.ok('someone else from that village, asking the same thing on nothing new, is held', G.applicationHeld(appB) === true, JSON.stringify({ a: G.applicationAsks(mk(a)), b: G.applicationAsks(appB) }));
  const needOcc = ['nurse', 'medic', 'farmer', 'builder', 'carpenter', 'cook', 'hunter'].find(o => { b.formerOccupation = o; return G.applicationAsks(mk(b)) !== G.applicationAsks(mk(a)); });
  T.ok('someone else from that village bringing a trade Haven needs is a new question', !!needOcc && G.applicationHeld(mk(b)) === false, needOcc);

  const appB2 = mk(b); m.applications.push(appB2); G.refuseApplication(appB2.id);
  T.ok('after someone else from that village is turned away on another ask, the first person is still held', G.applicationHeld(mk(a)) === true && G.applicationHeld(mk(b)) === true);

  // 4. accepting is untouched
  const appC = mk(b); m.applications.push(appC);
  T.ok('accepting still works', G.acceptApplication(appC.id) === true && m.arrivals.some(x => x.id === appC.id));
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
