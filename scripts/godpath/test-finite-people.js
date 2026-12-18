#!/usr/bin/env node
'use strict';
// test-finite-people.js — PEOPLE ARE FINITE, AND MOVING IS NOT COOPERATIVE.
// Steve 2026-11-17: "People are finite. They must come from another
// village." / "It's not necessarily cooperative. I think you built that
// mechanic wrong." (he picked: they choose to leave, taken by force, both
// directions). On the live runtime (shared kit, seeded harness):
//  - a newcomer leaves a real village, which is not asked, resents it and
//    can be emptied;
//  - a Haven strike carries people off; an overrunning raid carries Haven's
//    people off;
//  - Haven's own people walk out at low trust, and whoever leaves alive
//    lands in a real village, so the region's head-count is conserved;
//  - a village that lost people to Haven and holds a grudge raids.
// Failing controls: a takeMigrant that says yes without moving anyone
// leaves the region's head-count up by one (the old leak); with the
// removeVillager landing removed, a leaver vanishes from the region.
// Never writes into the repo.
const K = require('./lib'), T = K.reporter('finite-people');

(async () => {
  const G = await K.load({ seed: Number(process.env.SEED || 7) });
  K.newRun(G);
  const said = [];
  const say0 = G.say; G.say = (m) => { said.push(String(m)); };
  const ovs = () => G.state.otherVillages || [];
  const others = () => ovs().reduce((n, v) => n + (v.population | 0), 0);
  const haven = () => (G.state.village.roster || []).length;
  const region = () => others() + haven();
  const R = G.data.migration;
  // Kin from other regions and collapse merges (2026-11-18) are proven in
  // test-village-character.js; held off here so the head-count checks see
  // only the region's own people.
  R.family.dailyChance = 0; R.merge.dailyChance = 0;
  T.ok('setup: other villages with people, and the migration rules load from data', ovs().length >= 3 && others() > 0 && R && R.lossOpinion < 0, ovs().map(v => v.population).join('/'));

  T.section('they choose Haven only when it looks better than home');
  const m = G.mshipState();
  m.housing = 12; // the founding twelve fill it
  T.ok('a full Haven draws no one', G.migrantDrawn().length === 0 && G.genApplicant() === null, 'room ' + G.growthStatus().room);
  m.housing = 40;
  const std0 = G.villageStandingOf, reg0 = G.regionalStanding;
  G.regionalStanding = function (vv) { return vv ? reg0.call(this, vv) : 0; }; // Haven unheard-of
  G.villageStandingOf = () => 50;
  T.ok('homes that stand higher than Haven send no one', G.migrantDrawn().length === 0);
  ovs()[0].famine = { day: 1 };
  T.ok('a home in famine sends word anyway, and pulls harder', G.migrantDrawn().length === 1 && G.migrantDrawn()[0].id === ovs()[0].id && G.migrantDrawn()[0].weight === R.draw.faminePull);
  delete ovs()[0].famine;
  G.regionalStanding = reg0; G.villageStandingOf = () => -1;
  const fs0 = G.foodSupports;
  G.foodSupports = () => ({ ok: false, shortfall: 3000, pantryDays: 1 });
  T.ok('a hungry Haven draws no one', G.migrantDrawn().length === 0);
  G.foodSupports = fs0;
  T.ok('room, food and a lower home: they are drawn', G.migrantDrawn().length === G.migrantSources().length);

  T.section('they choose to leave: an accepted application');
  // DESIGN CHANGE ON PURPOSE (2026-12-17, applications by cause): an
  // application is a real person in a drawn village whose own reasons
  // (famine, trouble, kin, Haven's name) carried them over the line
  // (applicantResolveTick), never a daily draw; genApplicant writes up that
  // person. The pick here is a famine leaver from the first drawn village.
  const pickOf = (cause) => {
    const ov = ovs().find(v => v.id === G.migrantDrawn()[0].id);
    if (!ov.roster) G.genVillageRoster(ov);
    const face = ov.roster.find(p => p && p.alive !== false && p.age >= 18);
    return { ov, face, cause };
  };
  const pk = pickOf('famine');
  const app = G.genApplicant(pk);
  T.ok('the applicant is that village\'s own person', !!app && app.faceId === pk.face.id && app.name === pk.face.name && app.cause === 'famine');
  T.ok('the applicant names the village they live in', !!app && ovs().some(v => v.id === app.fromVillage), JSON.stringify(app && { from: app.fromVillage, name: app.name }));
  const src = ovs().find(v => v.id === app.fromVillage);
  const pop0 = src.population, faces0 = src.roster.length, region0 = region(), op0 = src.opinion || 0;
  app.arriveDay = 0; m.arrivals.push(app);
  G.arrivalTick();
  T.ok('they join Haven and the region keeps its head-count', haven() > 0 && G.state.village.roster.includes(app.charId || app.id) && region() === region0, `${region0} -> ${region()}`);
  T.ok('their village loses them (population and face)', src.population === pop0 - 1 && src.roster.length === faces0 - 1 && !src.roster.some(p => p.name === app.name));
  // (2026-11-18: resentment scales with the village's pride, lossOpinion x (0.5 + proud))
  // DESIGN CHANGE ON PURPOSE (2026-11-18): a person who CHOSE Haven costs
  // their village's regard at chosenFactor (0.5); force still costs double.
  T.ok('their village resents it (lossOpinion x chosenFactor, scaled by its pride)', (src.opinion || 0) === op0 + Math.round(R.lossOpinion * R.chosenFactor * (0.5 + G.vaCharacter(src).proud)) && src.lostToHaven === 1, `${op0} -> ${src.opinion}`);
  T.ok('the arrival line names where they came from', said.some(l => l.includes('walks in from ' + src.name)));

  T.section('FAILING CONTROL: a gate that moves nobody');
  {
    const real = G.takeMigrant;
    G.takeMigrant = (id) => ({ ok: true, id, name: 'nowhere' });
    const a2 = Object.assign(G.genApplicant(pickOf('name')), { arriveDay: 0 });
    const before = region();
    m.arrivals.push(a2); G.arrivalTick();
    T.ok('CONTROL: the region gains a person from nowhere (the old leak)', region() === before + 1);
    G.takeMigrant = real;
    G.removeVillager(a2.charId || a2.id, 'killed'); // undo the leak for the rest
  }

  // DESIGN CHANGE ON PURPOSE (2026-11-18 census): with no floor, Haven drew
  // every neighbour empty by day 43-90 in every run. A village keeps its
  // core (migration.json keep.atLeast) against people choosing to leave; a
  // famine, force or a merge can still empty it.
  T.section('a village keeps its core; famine can still empty it');
  const small = ovs()[1];
  small.population = R.keep.atLeast; small.famine = null; delete small.roster;
  T.ok('a village at its core is not a source for people choosing to leave', !G.migrantSources().some(s => s.id === small.id));
  const r0 = G.takeMigrant(small.id, 'someone');
  T.ok('asked for someone from there, the newcomer comes from elsewhere', small.population === R.keep.atLeast && (!r0.ok || r0.id !== small.id), JSON.stringify(r0));
  small.population = 1; small.famine = { day: 1 };
  T.ok('CONTROL: in famine, even the last of them may go', G.migrantSources().some(s => s.id === small.id));
  const r1 = G.takeMigrant(small.id, 'the last one');
  T.ok('the last person leaves a starving village', r1.ok && small.population === 0 && small.extinct === true, JSON.stringify(r1));
  T.ok('Haven hears it', said.some(l => l.includes(small.name + ' is empty now')));
  T.ok('an emptied village sends no one more', G.takeMigrant(small.id, null, { taken: true }).ok === false && !G.migrantSources().some(s => s.id === small.id));

  T.section('taken by force: a Haven strike carries people off');
  const tgt = ovs()[2];
  tgt.population = 8;
  const h1 = haven(), g1 = region();
  const caps = G.takeCaptives(tgt.id);
  T.ok('1-2 captives join Haven, their village loses them, the region is conserved', caps.length >= R.strikeCaptives.min && caps.length <= R.strikeCaptives.max && haven() === h1 + caps.length && tgt.population === 8 - caps.length && region() === g1, JSON.stringify({ caps, pop: tgt.population }));
  T.ok('captives start at captive trust and remember home', caps.every(id => G.state.village.trust[id] === R.strikeCaptives.trust && G.state.village.homeOf[id] === tgt.id));
  T.ok('being taken stings twice as much as a leaving', (tgt.opinion || 0) <= Math.round(2 * R.lossOpinion * (0.5 + G.vaCharacter(tgt).proud)) * caps.length + 1, String(tgt.opinion));
  T.ok('a strike in the conquest road calls it', /takeCaptives\(pr\.target\)/.test(K.readSrc('src/js/hierarchy.js')));

  T.section('both directions: Haven\'s people walk out at low trust');
  const cap = caps[0];
  T.ok('a fresh captive is not gone overnight (grace)', (() => { for (let d = 0; d < 50; d++) G.migrationDaily(); return G.state.village.roster.includes(cap); })());
  G.state.scholar.day += R.leave.graceDays + 1;
  const t = G.state.village.trust;
  for (const id of G.state.village.roster) if (id !== cap) t[id] = 80;
  // DESIGN CHANGE ON PURPOSE (w8 2026-12-17, world causes): scattered kin
  // now walk toward Haven while it has no room and wait at the edge, so the
  // day the captive's place frees, a waiting relative walks in from another
  // region. This section is about the captive's own leaving and the
  // region's head-count, so it runs with no kin on the roads.
  if (G.state.world) G.state.world.kin = [];
  const tp0 = tgt.population, g2 = region();
  let left = false;
  for (let d = 0; d < 400 && !left; d++) { G.migrationDaily(); left = !G.state.village.roster.includes(cap); }
  T.ok('a captive at trust 0 walks out, back to their own village', left && tgt.population === tp0 + 1 && region() === g2, JSON.stringify({ left, pop: tgt.population }));
  T.ok('the trusted stay', G.state.village.roster.length >= 2 && G.state.village.roster.every(id => t[id] >= R.leave.trustBelow || id === G.villagerId));
  T.ok('their village hears they came home', (tgt.news || []).some(n => /came from Haven/.test(n)));

  T.section('taken by force: an overrunning raid carries Haven\'s people off');
  const raider = ovs()[0];
  const h3 = haven(), rp3 = raider.population, g3 = region();
  const taken = G.carryOff(raider.id, R.overrunTakes);
  T.ok('one of Haven\'s people is carried to the raiders\' village', taken.length === R.overrunTakes && haven() === h3 - 1 && raider.population === rp3 + 1 && region() === g3);
  T.ok('never the bearer', G.state.village.roster.includes(G.villagerId));
  T.ok('the overrun branch calls it', /this\.carryOff\(pr\.villageId/.test(K.readSrc('src/js/villageAgency.js')));

  T.section('FAILING CONTROL: without the landing, a leaver vanishes');
  {
    const realLands = G.migrantLands;
    G.migrantLands = () => null;
    const victim = G.state.village.roster.find(id => id !== G.villagerId);
    const g4 = region();
    G.removeVillager(victim, 'fled');
    T.ok('CONTROL: the region loses a living person', region() === g4 - 1);
    G.migrantLands = realLands;
    const v2 = G.state.village.roster.find(id => id !== G.villagerId);
    const g5 = region();
    G.removeVillager(v2, 'exiled');
    T.ok('with the landing, an exile lands in a village (head-count conserved)', region() === g5);
  }

  T.section('a grudge raids');
  raider.lostToHaven = 3; raider.opinion = -60; raider.population = 6;
  for (const ov of ovs()) if (ov !== raider) ov.lostToHaven = 0; // only the raider has a grudge (2026-11-18: the growth roll reordered which grudge rolled first)
  raider.inner = raider.inner || {}; raider.inner.mind = { bold: 0.9, giving: 0.2, proud: 0.5, from: 'their people' }; // a warlike neighbour (2026-11-18)
  G.state.pendingRaidDefense = null; G.state.pendingBeg = null;
  if (G.state.village) G.state.village.raidCooldownUntil = 0;
  const young = G._raidCooldownYoung; G._raidCooldownYoung = () => false;
  // DESIGN CHANGE ON PURPOSE (Steve 2026-12-17, raid-sources): the grudge
  // raid is no daily roll. The grudge grows the village's intent
  // (raidSources.js villageRaidDrive), weighed by its leader's and its
  // people's temperaments against how Haven looks; word reaches Haven
  // first, then the spears. The village knows where Haven is (lore stub).
  const knew = G.villageKnowsVillage; G.villageKnowsVillage = (a, b) => a === raider.id || knew.call(G, a, b);
  if (!raider.roster) G.genVillageRoster(raider);
  raider.roster.forEach(p => { if (p && p.age >= 18) p.temperament = 'bold'; });
  const mood0 = G.raidSourcesDaily && G.villageRaidDrive(raider);
  const runDays = (n, stop) => { for (let d = 0; d < n && !stop(); d++) { G.state.scholar.day++; G.raidSourcesDaily(); } };
  let raided = false, wordFirst = false;
  runDays(120, () => { const s = G.raidState().villages[raider.id]; if (s && s.stage >= 1 && !G.state.pendingRaidDefense) wordFirst = true; raided = !!G.state.pendingRaidDefense; return raided; });
  T.ok('a village that lost people to Haven and hates it stages a raid', raided && G.state.pendingRaidDefense.villageId === raider.id && raider.grudgeRaids >= 1, JSON.stringify(mood0));
  T.ok('and Haven heard it was coming first', wordFirst && said.some(l => l.includes(raider.name) && /talks about Haven/.test(l)));
  G.state.pendingRaidDefense = null;
  raider.opinion = 10; for (const ov of ovs()) if (ov !== raider) ov.lostToHaven = 0; let raided2 = false;
  G.state.scholar.day += 30;
  runDays(120, () => (raided2 = !!G.state.pendingRaidDefense));
  T.ok('CONTROL: the same village without the grudge does not', !raided2);
  G.villageKnowsVillage = knew;
  G._raidCooldownYoung = young;

  T.section('a crowded Haven pushes its doubters out');
  {
    const v = G.state.village;
    const doubter = v.roster.find(id => id !== G.villagerId);
    for (const id of v.roster) v.trust[id] = 80;
    v.trust[doubter] = 30; // above the plain bar, below the strained one
    m.housing = 40;
    let gone = false;
    for (let d = 0; d < 300 && !gone; d++) { G.migrationDaily(); gone = !v.roster.includes(doubter); }
    T.ok('CONTROL: with room and food, a lukewarm villager stays', !gone);
    const gs0 = G.growthStatus;
    G.growthStatus = function () { return Object.assign(gs0.call(this), { room: -3 }); }; // over its housing
    T.ok('setup: Haven reads crowded', G._havenStrain().crowded === true);
    for (let d = 0; d < 400 && !gone; d++) { G.migrationDaily(); gone = !v.roster.includes(doubter); }
    T.ok('crowded: the lukewarm villager walks out', gone);
    G.growthStatus = gs0;
  }
  G.villageStandingOf = std0;

  T.section('wayfarers: the take-in button');
  const ws = G.wayfarerState();
  ws.active = [{ id: 'wf_t1', arch: 'hungry_stranger', day: 5, leavesDay: 6, people: [{ id: 'wf_p1', name: 'Ana Ruiz', occ: 'cook' }] }];
  G.mshipState().housing = 60;
  const ti = () => (G.wayfarerChoices('wf_t1') || []).find(c => c.id === 'takein');
  T.ok('people left somewhere: take-in is on', ti() && ti().ok === true, JSON.stringify(ti()));
  for (const v of ovs()) { v.population = 0; v.extinct = true; }
  // (2026-11-18: a hungry stranger is a road person; the road outlasts the villages)
  T.ok('every village emptied: a road person can still be taken in', ti() && ti().ok === true, JSON.stringify(ti()));
  G._roads().nomads = 0;
  T.ok('villages emptied and nobody left on the road: take-in is off, and says why', ti() && ti().ok === false && /passing through/.test(ti().why), JSON.stringify(ti()));
  T.ok('an emptied world: no applicant is invented', G.applicantResolveTick() === null && G.genApplicant(G.applicantResolveTick()) === null);

  // DESIGN CHANGE ON PURPOSE (2026-12-17, Steve: people come from
  // somewhere): a thinned village refills from the road, one settler per
  // growth.everyDays, never from a daily chance.
  T.section('villages refill from the road, back toward their own size');
  {
    const v = ovs()[0], rd = G._roads(), dd = () => G.state.scholar.day;
    v.extinct = false; v.famine = null; v.homePop = 9; v.population = 5;
    for (const o of ovs()) if (o !== v) o.lastSettlerDay = dd();
    rd.nomads = 3; v.lastSettlerDay = dd() - R.growth.everyDays;
    G.villageGrowthTick();
    T.ok('a fed village below its size takes in one from the road', v.population === 6 && rd.nomads === 2);
    G.villageGrowthTick();
    T.ok('one settler per interval, not one a day', v.population === 6);
    v.population = 9; v.lastSettlerDay = dd() - R.growth.everyDays; G.villageGrowthTick();
    T.ok('never past the size it began at (people stay finite)', v.population === 9);
    v.population = 5; v.famine = { day: 1 }; G.villageGrowthTick();
    T.ok('CONTROL: a starving village takes no one in', v.population === 5);
    v.famine = null; rd.nomads = 0; G.villageGrowthTick();
    T.ok('CONTROL: nobody on the road, nobody settles', v.population === 5);
    T.ok('the day calls it', /this\.villageGrowthTick\(\)/.test(K.readSrc('src/js/membership.js')));
  }

  G.say = say0;
  T.done();
})().catch(e => { console.error(e.stack); process.exitCode = 1; });
