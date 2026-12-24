#!/usr/bin/env node
// test-reasons-to-join.js: why a neighbour leaves for Haven, and what they
// say (w10 2026-12-24, the lead's conditions on reasons to join). On the real
// engine (membership.js applicantMotives, villageTroubleFor,
// villageKnowsHavenByContact, applicantResolveTick, genApplicant,
// tallySource; comms.js foreignCrisisTick's record; villageAgency.js
// succession and split):
// 1. Haven's name counts only where the village knows Haven by contact
//    (met at its fire, or a sworn bond); a rumor, a tie or a broadcast does
//    not carry it.
// 2. A village's own crisis is trouble: a monster or a raid touches
//    everyone, for roads.json plunder.disarrayDays from its start and not a
//    day more once it has cleared.
// 3. A succession touches its losers, not its winner or bystanders; a split
//    touches those who walked, not those who stayed (hardliners apart); a
//    death in a crisis touches the partner left behind.
// 4. Trouble alone, over that length, carries the restless over the line
//    and not the anxious (the leaky resolve).
// 5. At most tieMax ties push.
// 6. Each applicant gives their own reason: the winner's name, the tie's
//    name, the ones buried, how their village met Haven.
// 7. Tribute is tallied by source; joins are not (the join log keeps them).
// Failing controls (in the same game, each undone after): the same village
// with a rumor in place of a visit gives no name push, with the visit it
// does; the crisis one day past its length gives no trouble.
// Mutants: join-name-hearsay, join-trouble-everyone, join-trouble-lasts,
// join-ties-uncapped, join-reason-generic (scripts/mutants.json).
// Usage: node scripts/godpath/test-reasons-to-join.js [seed]
'use strict';
const K = require('./lib');

(async () => {
  const seed = Number(process.argv[2]) || 7;
  const T = K.reporter('reasons-to-join');
  const G = await K.load({ seed });
  await K.newRun(G);
  G.say = () => {};
  const A = K.readJSON('src/data/migration.json').apply;
  const D = K.readJSON('src/data/roads.json').plunder.disarrayDays;
  const ovs = (G.state.otherVillages || []).filter(o => o && !o.extinct);
  for (const ov of ovs) if (!Array.isArray(ov.roster) && G.genVillageRoster) G.genVillageRoster(ov);
  const adultsOf = ov => (ov.roster || []).filter(p => p && p.alive !== false && !p.left && (p.age | 0) >= 18);
  const ov = ovs.find(o => adultsOf(o).length >= 4);
  if (!ov) { T.ok('a neighbour with four adults', false); return T.done(); }
  const day = () => G.state.scholar.day;
  const clean = o => { o.crisis = null; o.inner = o.inner || {}; o.inner.lastCrisis = null; o.inner.lastSuccession = null; o.inner.crisis = null; o.disarray = null; o.famine = false; };
  clean(ov);
  const [a, b, c, d] = adultsOf(ov);
  for (const p of [a, b, c, d]) p.temperament = 'reckless';
  const ctx = (o, x) => Object.assign({ known: G.villageKnowsHavenByContact(o.id), regard: o.opinion || 0, famine: false, ties: 0, trouble: q => G.villageTroubleFor(o, q) }, x || {});
  T.ok('the disorder length is read from roads.json (plunder.disarrayDays = ' + D + ')', D > 0);

  // 1. knowing by contact
  const lore = G.villageLoreOf('village:' + ov.id);
  delete lore.haven;
  ov.opinion = 80;
  const v = G.state.village; v.cameFrom = v.cameFrom || {};
  const tieId = (v.roster || []).find(id => id !== G.villagerId) || (v.roster || [])[0];
  v.cameFrom[tieId] = ov.id;
  G.havenViewership = () => 999;
  T.ok('a village that never met Haven, with a tie and Haven loud on the broadcast, gives no push from Haven\'s name',
    G.applicantMotives(ov, a, ctx(ov, { ties: 1 })).name === 0, JSON.stringify(G.applicantMotives(ov, a, ctx(ov, { ties: 1 }))));
  lore.haven = { how: 'rumor', day: day(), toldBy: 'traveler-anonymous', secondhand: true };
  const rumorName = G.applicantMotives(ov, a, ctx(ov)).name;
  lore.haven = { how: 'visit', day: day() };
  const visitName = G.applicantMotives(ov, a, ctx(ov)).name;
  T.ok('control: a rumor of Haven gives no push from its name; a visit to their fire does (0.15 x 80/100 x restless)',
    rumorName === 0 && Math.abs(visitName - A.name * 0.8 * A.restless.reckless) < 1e-9, JSON.stringify({ rumorName, visitName }));
  lore.haven = { how: 'link', day: day() };
  T.ok('a sworn bond is contact too', G.villageKnowsHavenByContact(ov.id) === true);
  delete v.cameFrom[tieId];

  // 5. ties capped
  const tiesPush = G.applicantMotives(ov, a, ctx(ov, { ties: 6 })).ties;
  T.ok('six ties push as ' + A.tieMax + ', not six', Math.abs(tiesPush - A.tie * A.tieMax * A.restless.reckless) < 1e-9, String(tiesPush));

  // 2. a village's own crisis
  T.ok('a village at peace: no trouble', G.villageTroubleFor(ov, a) === null);
  ov.crisis = { kind: 'monster', since: day() };
  T.ok('a monster at their door: everyone feels it', ['monster'].every(k => [a, b, c].every(p => (G.villageTroubleFor(ov, p) || {}).kind === k)));
  ov.crisis = null; ov.inner.lastCrisis = { kind: 'raid', since: day() - (D - 1) };
  T.ok('a raid that has cleared still counts on its last day (' + (D - 1) + ' days after)', (G.villageTroubleFor(ov, a) || {}).kind === 'raid');
  ov.inner.lastCrisis = { kind: 'raid', since: day() - D };
  T.ok('control: ' + D + ' days after, it no longer does', G.villageTroubleFor(ov, a) === null);
  ov.inner.lastCrisis = { kind: 'hunger', since: day() };
  T.ok('hunger is not trouble (famine has its own push)', G.villageTroubleFor(ov, a) === null);
  // the record comes from the real crisis tick
  clean(ov);
  G.knowsVillage = () => true;
  G.foreignCrisisVitals = () => ({ parts: { door: 0, raid: 5, hunger: 0, grief: 0 }, push: 5 });
  ov.inner.crisisDay = -1; ov.inner.crisisPress = 0;
  G.foreignCrisisTick();
  T.ok('the crisis tick keeps what began and when (inner.lastCrisis)', ov.crisis && ov.inner.lastCrisis && ov.inner.lastCrisis.kind === 'raid' && ov.inner.lastCrisis.since === day(), JSON.stringify(ov.inner.lastCrisis));
  delete G.foreignCrisisVitals;
  clean(ov);

  // 3. succession: losers, not the winner or bystanders
  const faces = G.ensureFaces(ov);
  faces.leader = { name: 'Zzleader' };
  G._vaStartSuccession(ov, 'quarrel');
  const cl = ov.inner.crisis;
  T.ok('a succession records who claims the fire by id', cl && (cl.claimantIds || []).length >= 2 && cl.claimantIds.every(Boolean), JSON.stringify(cl && cl.claimantIds));
  const winner = G._vaResolveSuccession(ov, 0);
  const winP = ov.roster.find(p => p.id === cl.claimantIds[0]);
  const loseP = ov.roster.find(p => p.id === cl.claimantIds[1]);
  const bystander = adultsOf(ov).find(p => cl.claimantIds.indexOf(p.id) < 0);
  T.ok('the claimant who lost the fire feels it, and names who took it', (G.villageTroubleFor(ov, loseP) || {}).kind === 'lost-fire' && G.villageTroubleFor(ov, loseP).winner === winner);
  T.ok('the winner does not, nor a bystander whose side no record holds', G.villageTroubleFor(ov, winP) === null && (!bystander || G.villageTroubleFor(ov, bystander) === null),
    JSON.stringify([G.villageTroubleFor(ov, winP), bystander && G.villageTroubleFor(ov, bystander)]));
  // the bereaved: a partner who died while their village was in crisis
  const pair = adultsOf(ov).filter(p => cl.claimantIds.indexOf(p.id) < 0 && p.partner);
  const widow = pair[0], gone = widow && ov.roster.find(p => p.id === widow.partner);
  if (gone) { gone.alive = false; gone.deathDay = ov.day | 0; gone.cause = 'hunger'; }
  T.ok('one whose partner died in the crisis feels it', !!gone && (G.villageTroubleFor(ov, widow) || {}).kind === 'bereaved', JSON.stringify(gone && G.villageTroubleFor(ov, widow)));
  ov.inner.lastSuccession.day = day() - D;
  T.ok('control: with no crisis in ' + D + ' days, a death alone is no trouble', !!gone && G.villageTroubleFor(ov, widow) === null);
  const lostReason = (ov.inner.lastSuccession.day = day(), G.applicantOwnReason(ov, loseP, 'trouble'));
  T.ok('the loser says it in their own words, naming the winner', lostReason.indexOf(winner) >= 0 && /fire/.test(lostReason), lostReason);
  const widowReason = G.applicantOwnReason(ov, widow, 'trouble');
  T.ok('the bereaved names who they buried', !!gone && widowReason.indexOf(String(gone.name).split(' ')[0]) >= 0, widowReason);
  if (gone) gone.alive = true;
  clean(ov);

  // a split: those who walked, not those who stayed
  ov.population = Math.max(ov.population | 0, 12);
  const sp = G.fireSplinter(ov.id, 'peaceful');
  const nv = sp && sp.newVillage;
  if (nv && !Array.isArray(nv.roster)) G.genVillageRoster(nv);
  const walker = nv && adultsOf(nv)[0];
  const stayer = adultsOf(ov)[0];
  T.ok('a split: the ones who walked feel it, and say where from', !!walker && (G.villageTroubleFor(nv, walker) || {}).kind === 'walked' && G.applicantOwnReason(nv, walker, 'trouble').indexOf(ov.name) >= 0,
    JSON.stringify(walker && [G.villageTroubleFor(nv, walker), G.applicantOwnReason(nv, walker, 'trouble')]));
  T.ok('the ones who stayed do not', !!stayer && G.villageTroubleFor(ov, stayer) === null);
  const hard = G.fireSplinter(ov.id, 'hardline');
  const hv = hard && hard.newVillage;
  if (hv && !Array.isArray(hv.roster)) G.genVillageRoster(hv);
  T.ok('hardliners who walked for blood are not pushed toward Haven', !hv || G.villageTroubleFor(hv, adultsOf(hv)[0]) === null);

  // 4. trouble alone over the length: the restless go, the anxious do not
  clean(ov);
  const reach = temper => {
    let res = 0, days = null;
    for (let i = 0; i < D; i++) {
      const mo = G.applicantMotives(ov, Object.assign({}, a, { temperament: temper }), ctx(ov, { known: false }));
      res = res * (1 - A.fade) + mo.trouble;
      if (days == null && res >= A.threshold) days = i + 1;
    }
    return days;
  };
  ov.crisis = { kind: 'monster', since: day() };
  const rk = reach('reckless'), hh = reach('hotheaded'), ax = reach('anxious');
  T.ok('trouble alone carries the reckless over the line inside ' + D + ' days (day ' + rk + '), the hotheaded too (day ' + hh + '), never the anxious',
    rk != null && rk <= D && hh != null && hh <= D && ax === null, JSON.stringify({ rk, hh, ax }));
  ov.crisis = null;

  // 6. reasons in their own words
  v.cameFrom[tieId] = ov.id;
  const tieReason = G.applicantOwnReason(ov, a, 'ties');
  T.ok('a tie names the one of theirs at Haven', tieReason.indexOf(String(G.displayName(tieId)).split(' ')[0]) >= 0, tieReason);
  delete v.cameFrom[tieId];
  lore.haven = { how: 'visit', day: day() };
  T.ok('Haven\'s name says how their village met Haven', /came to our fire/.test(G.applicantOwnReason(ov, a, 'name')));
  const dead = adultsOf(ov).find(p => p.id !== a.id && p.id !== b.id);
  dead.alive = false; dead.cause = 'hunger'; dead.deathDay = ov.day | 0;
  const famReason = G.applicantOwnReason(ov, a, 'famine');
  T.ok('a hungry applicant names who they buried to hunger', famReason.indexOf(String(dead.name).split(' ')[0]) >= 0, famReason);
  const app = G.genApplicant({ ov, face: a, cause: 'famine' });
  T.ok('the card carries that reason', app && app.reason === famReason, app && app.reason);
  dead.alive = true;

  // 7. tribute by source (joins are the join log's, the lead's joining f)
  G.state.sourceTally = {};
  const m = G.mshipState();
  const rosterBefore = (G.state.village.roster || []).length;
  const app2 = G.genApplicant({ ov, face: b, cause: 'trouble' });
  app2.arriveDay = day(); m.arrivals.push(app2);
  G.arrivalTick();
  T.ok('a join no longer goes in the source tally; the join log keeps it', !G.state.sourceTally.join && (G.state.village.roster || []).length === rosterBefore + 1, JSON.stringify(G.state.sourceTally));
  G.tallySource('tribute', 'yoke', 500);
  T.ok('tribute is tallied in kcal by source', G.state.sourceTally.tribute.yoke === 500);
  T.ok('every tribute deposit names its source in code', ['plunder', 'yoke', 'yoke-back-paid', 'raid-spoils', 'favor-repaid', 'extort'].every(s =>
    ['src/js/roads.js', 'src/js/hierarchy.js', 'src/js/membership.js', 'src/js/villageAgency.js'].some(f => K.readSrc(f).indexOf("tallySource('tribute', '" + s + "'") >= 0)));
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
