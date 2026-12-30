// test-world-causes.js — other villages' fates and arrivals follow causes,
// not rolls (Steve 2026-12-17: "ver few things in this should be 'dice3
// driven"; coordinator 2026-12-17, w5's dice census items 5 and 6: "A
// village's crisis comes from its real state: food, winter, the people it's
// lost, raids it suffered. A leader dies of something that happened to them."
// "Arrivals come from real people with real reasons").
//
// Proves, on the shared kit (scripts/godpath/lib.js):
//   1. a neighbour's crisis: a quiet, fed village never has one; a beast at
//      its door brings one (a wave-1 animal alone does not) and it eases
//      when the beast is gone; a raid with the dead brings one
//   2. a leader dies of a cause: a fed, calm village keeps its leader; a long
//      famine starves them, a festering quarrel kills them
//   3. a haven goes after a held place when it has made up its mind: never
//      without two who would go, sooner when bolder
//   4. visitors are real people with reasons: word builds before anyone
//      comes; a village in famine sends someone fleeing, one of its own (not
//      its leader); invited, that very person leaves that village; hostile
//      only from a hard temper in a village that hates Haven
//   5. a hostile visitor acts only while Haven is thin at home, and the
//      desperate steal
//   6. a follower makes up their mind: the bold sooner than the anxious,
//      never under the trust line
//   7. an invitation is answered by the person's reasons: the same reasons,
//      the same answer
//   8. a Haven villager under the trust bar walks out when their mind is
//      made: the lower the trust, the sooner
//   9. kin find Haven sooner when it is talked about
//  10. a fold offer waits for the word to build; a humble dying village asks
//      to merge before a proud one
//  11. a commons raid is warned by torches first; a hungry village takes
//      food, a fed one tramples
//  12. a feud's bolder side raids more (the one drive between fires, R6/R7); a defender dies only when outnumbered
//  13. Haven's strike and plunder: who stands for the village decides who
//      falls on both sides; the spoils are what the living carry, out of
//      the village's own stores
//  14. a sown lie is caught at a fire whose leader checks a story and does
//      not trust the envoy; otherwise it takes
//  15. a System favor comes due on its term, not before
//  16. a quarrel simmers when both are at home: hotter tempers and hunger
//      faster, apart not at all
//  17. a stranger's theft: someone awake sees and nothing is taken; nobody
//      awake, they take what one person can carry
//  (13-17: the rolls w8 left out in round 7, converted 2026-12-18.)
//
// Run: node scripts/godpath/test-world-causes.js
'use strict';
const K = require('./lib');
const T = K.reporter('test-world-causes');

(async () => {
  const G = await K.load({ seed: 64217 });
  K.newRun(G);
  const v = G.state.village;
  const day = () => (G.state.scholar || {}).day || 0;
  const nextDay = () => { G.state.scholar.day = day() + 1; };
  const ovs = (G.state.otherVillages || []).filter(o => o && !o.extinct);
  for (const o of ovs) if (!Array.isArray(o.roster) || !o.roster.length) G.genVillageRoster(o);
  const mons = G.data.monsters || [];
  const waveDef = w => mons.find(d => (d.wave | 0) === w && !d.titan);
  const clearAround = (x, y) => { for (const m of G.worldMonsters().slice()) if (m && Math.max(Math.abs(m.tx - x), Math.abs(m.ty - y)) <= 2) G.removeWorldMonster(m); };
  const said = [];
  const _say = G.say;
  G.say = function (t) { said.push(String(t)); return _say.apply(this, arguments); };
  const news = [];
  G.sayHavenNews = (t) => { news.push(String(t)); };

  // ---------------------------------------------------------------- 1
  T.section('1. a neighbour\'s crisis comes from its state');
  const cv = ovs.find(o => o.x != null && o.y != null);
  G.knowsVillage = () => true;
  const fed = (o) => { o.famine = null; o.population = Math.max(5, o.population | 0); o.pantryKcal = o.population * 2000 * 6; o.raidedDay = null; o.crisis = null; o.inner = o.inner || {}; o.inner.crisisPress = 0; o.inner.popSeen = o.population; };
  fed(cv);
  clearAround(cv.x, cv.y);
  let quiet = false;
  for (let i = 0; i < 60; i++) { nextDay(); cv.pantryKcal = cv.population * 2000 * 6; G.foreignCrisisTick(); if (cv.crisis) quiet = true; }
  T.ok('a fed, quiet village has no crisis in sixty days', !quiet);
  const w1 = waveDef(1), w2 = waveDef(2) || waveDef(3);
  const small = G.spawnWorldMonster(w1, cv.x, cv.y, {}); small.tx = cv.x; small.ty = cv.y;
  let smallCrisis = false;
  for (let i = 0; i < 20; i++) { nextDay(); G.foreignCrisisTick(); if (cv.crisis) smallCrisis = true; }
  T.ok('CONTROL: a wave-1 animal alone at their door brings no crisis', !smallCrisis, String(cv.inner.crisisPress));
  G.removeWorldMonster(small);
  const beast = G.spawnWorldMonster(w2, cv.x, cv.y, {}); beast.tx = cv.x; beast.ty = cv.y;
  let doorDay = null;
  for (let i = 0; i < 10 && doorDay == null; i++) { nextDay(); G.foreignCrisisTick(); if (cv.crisis) doorDay = i + 1; }
  T.ok('a beast standing at their door brings a crisis within days, named for it', doorDay != null && doorDay >= 2 && cv.crisis.kind === 'monster', doorDay + ' ' + JSON.stringify(cv.crisis));
  G.removeWorldMonster(beast);
  let eased = null;
  for (let i = 0; i < 20 && eased == null; i++) { nextDay(); G.foreignCrisisTick(); if (!cv.crisis) eased = i + 1; }
  T.ok('when it is gone the crisis eases', eased != null, String(eased));
  fed(cv);
  nextDay(); G.foreignCrisisTick();
  cv.raidedDay = day() + 1; cv.population -= 3;
  let raidCrisis = null;
  for (let i = 0; i < 6 && !raidCrisis; i++) { nextDay(); G.foreignCrisisTick(); raidCrisis = cv.crisis; }
  T.ok('a raid that killed three of theirs brings a crisis', !!raidCrisis && (raidCrisis.kind === 'raid' || raidCrisis.kind === 'grief'), JSON.stringify(raidCrisis));
  fed(cv);
  const holder = G.spawnWorldMonster(w2, cv.x, cv.y, {}); holder.tx = cv.x; holder.ty = cv.y; holder.holds = 'held_test';
  let heldCrisis = false;
  for (let i = 0; i < 20; i++) { nextDay(); G.foreignCrisisTick(); if (cv.crisis) heldCrisis = true; }
  T.ok('a held place\'s holder beside them keeps its own ground: no crisis', !heldCrisis, String(cv.inner.crisisPress));
  G.removeWorldMonster(holder);
  fed(cv);
  // A den beside them (a head on claimed ground and its brood) keeps its own
  // ground too; one of it out on a raid, off its ground, is at their door.
  const denCrisis = (away) => {
    fed(cv);
    const head = G.spawnWorldMonster(w2, cv.x, cv.y, {}); head.tx = cv.x; head.ty = cv.y; head.claimsGround = { x: cv.x, y: cv.y, day: day(), key: 'denT' };
    const pup = G.spawnWorldMonster(w2, cv.x, cv.y, {}); pup.tx = cv.x; pup.ty = cv.y; pup.broodOf = 'denT';
    pup.raidHome = away ? { x: cv.x + 5, y: cv.y + 5, key: 'denT' } : { x: cv.x, y: cv.y, key: 'denT' };
    let c = false;
    for (let i = 0; i < 20; i++) { nextDay(); G.foreignCrisisTick(); if (cv.crisis) c = true; }
    G.removeWorldMonster(head); G.removeWorldMonster(pup);
    return c;
  };
  const denHome = denCrisis(false), denAway = denCrisis(true);
  T.ok('a den on its own ground beside them, back from its raid, is no crisis; one of it off its ground at their door is', !denHome && denAway, denHome + ' / ' + denAway);
  fed(cv);

  // ---------------------------------------------------------------- 2
  T.section('2. a leader dies of something that happened to them');
  const lv = ovs.find(o => o !== cv && !o.generated) || ovs.find(o => o !== cv);
  const inner = G._vaInner(lv);
  inner.crisis = null; lv.famine = null; lv.crisis = null;
  let died = false;
  for (let i = 0; i < 60; i++) { nextDay(); lv.pantryKcal = 1e6; inner.tension = 20; G._vaSimInner(lv); if (inner.crisis) died = true; }
  T.ok('a fed, calm village keeps its leader for sixty days', !died);
  let famineDay = null;
  for (let i = 0; i < 40 && famineDay == null; i++) { nextDay(); lv.pantryKcal = 0; inner.tension = 20; G._vaSimInner(lv); if (inner.crisis) famineDay = i + 1; }
  const LD = G.data.migration.leaderDeath;
  T.ok('a famine long enough starves the leader, and not before', famineDay != null && famineDay >= LD.starveDays && inner.crisis.cause === 'famine', famineDay + ' ' + (inner.crisis && inner.crisis.cause));
  inner.crisis = null; lv.famine = null; inner.famineDays = 0; inner.leaderHungry = 0;
  let quarrelDay = null;
  for (let i = 0; i < 20 && quarrelDay == null; i++) { nextDay(); lv.pantryKcal = 1e6; inner.tension = 95; G._vaSimInner(lv); if (inner.crisis) quarrelDay = i + 1; }
  T.ok('a quarrel that festers kills the leader after coupDays', quarrelDay === LD.coupDays && inner.crisis.cause === 'quarrel', String(quarrelDay));
  T.ok('the succession lasts two days a claimant', inner.crisis && inner.crisis.resolveIn === 2 + 2 * inner.crisis.claimants.length);
  inner.crisis = null; inner.tension = 20;

  // ---------------------------------------------------------------- 3
  T.section('3. a haven goes after a held place when it has made up its mind');
  const hv = ovs.find(o => o.generated && Array.isArray(o.roster) && o.roster.length >= 3) || ovs[0];
  hv.pantryKcal = 1e6; hv.famine = null;
  const party0 = G.villageRaidParty(hv).length;
  const saveRoster = hv.roster.slice();
  hv.roster = hv.roster.slice(0, 1);
  const lone = G.heldHavenTryPush(hv);
  hv.roster = saveRoster;
  T.ok('a haven without two who would go never tries', lone === 0 && party0 >= 2, party0 + ' ' + lone);
  const pushAs = (temper) => { const keep = hv.roster.map(p => p.temperament); hv.roster.forEach(p => { p.temperament = temper; }); delete hv.inner.mind; hv.faces = null; const r = G.heldHavenTryPush(hv); hv.roster.forEach((p, i) => { p.temperament = keep[i]; }); delete hv.inner.mind; hv.faces = null; return r; };
  const pb = pushAs('bold'), pc = pushAs('cautious');
  T.ok('a bold haven makes up its mind sooner than a cautious one', pb > pc && pc > 0, pb + ' > ' + pc);

  // ---------------------------------------------------------------- 4
  T.section('4. visitors are real people with reasons');
  v.visitors = [];
  G.villageNotability = () => 60; // sp 0.25: a visit's worth of word every 4 days
  G.villageKnowsVillage = (a, b) => b === 'haven';
  for (const o of ovs) { o.famine = null; o.crisis = null; o.opinion = 0; o.lastVisitDay = null; for (const p of o.roster) delete p.visitedHaven; }
  v.strangerWord = 0;
  const fv = ovs.find(o => o.roster.filter(p => p && p.alive !== false && (p.age | 0) >= 18).length >= 3);
  fv.famine = { since: day(), severity: 1 };
  const arrivals = [];
  for (let i = 0; i < 4; i++) { v.visitors = []; const r = G.considerStrangers(); arrivals.push(!!r); }
  T.ok('word builds before anyone comes: one visitor on the fourth day, none before', arrivals.join() === 'false,false,false,true', arrivals.join());
  const vis = v.visitors[0];
  const leader0 = String(((G.ensureFaces(fv) || {}).leader || {}).name || '').split(' ')[0];
  const face = vis && fv.roster.find(p => p && p.id === vis.faceId);
  T.ok('the village in famine sends someone fleeing, one of its own, not its leader', !!vis && vis.type === 'fleeing' && vis.fromVillage === fv.id && !!face && face.name === vis.name && String(face.name).split(' ')[0] !== leader0, vis && JSON.stringify({ t: vis.type, f: vis.fromVillage, n: vis.name }));
  T.ok('they are desperate because their village is hungry', !!vis && vis.desperate === true);
  const before = fv.roster.filter(p => p && p.alive !== false).map(p => p.id);
  G.visitorInteract(vis.id, 'invite');
  const after = fv.roster.filter(p => p && p.alive !== false).map(p => p.id);
  T.ok('invited to stay, that very person leaves that village', before.length - after.length === 1 && after.indexOf(face.id) < 0, before.length + ' -> ' + after.length);
  // One errand from a fire at a time: with fv still in famine and just
  // visited, the next visitor comes from another village.
  v.visitors = []; v.strangerWord = 1;
  const next = G.considerStrangers();
  T.ok('a village whose people just came sends nobody yet; another fire\'s people come', !!next && next.fromVillage && next.fromVillage !== fv.id, next && next.fromVillage);
  {
    // Even when it is the only fire that knows Haven, and still starving.
    const knowsAll = G.villageKnowsVillage;
    G.villageKnowsVillage = (a, b) => b === 'haven' && a === fv.id;
    v.visitors = []; v.strangerWord = 1;
    const only = G.considerStrangers();
    G.villageKnowsVillage = knowsAll;
    T.ok('the only fire that knows Haven, its people just come, sends nobody else yet', !only || only.fromVillage !== fv.id, only && JSON.stringify({ f: only.fromVillage, road: only.road }));
  }
  fv.famine = null;
  const hostileOf = (op) => {
    for (const o of ovs) { o.opinion = 0; o.lastVisitDay = 999; }
    fv.opinion = op; fv.lastVisitDay = null;
    const keep = fv.roster.map(p => p.temperament);
    fv.roster.forEach(p => { p.temperament = 'hotheaded'; delete p.visitedHaven; });
    v.visitors = []; v.strangerWord = 1;
    const realKnows = G.villageKnowsVillage;
    G.villageKnowsVillage = (a, b) => b === 'haven' && a === fv.id;
    const r = G.considerStrangers();
    G.villageKnowsVillage = realKnows;
    fv.roster.forEach((p, i) => { p.temperament = keep[i]; });
    return r;
  };
  const hot = hostileOf(-60), warm0 = hostileOf(0);
  T.ok('a hard temper from a village that hates Haven comes hostile', !!hot && hot.hostile === true && hot.fromVillage === fv.id, hot && JSON.stringify({ h: hot.hostile, f: hot.fromVillage }));
  T.ok('CONTROL: the same people, from a village that does not, do not', !!warm0 && warm0.hostile === false);
  // Villages take turns: the one whose people have not come in longest sends
  // next, for its own reason, even while another is hungrier.
  {
    const quiet = ovs.find(o => o !== fv && o.roster.filter(p => p && p.alive !== false && (p.age | 0) >= 18).length >= 2);
    for (const o of ovs) { o.opinion = 0; o.lastVisitDay = 999; o.famine = null; o.crisis = null; }
    fv.famine = { since: day(), severity: 1 }; fv.lastVisitDay = day() - 30;
    quiet.lastVisitDay = day() - 60;
    for (const p of quiet.roster) delete p.visitedHaven;
    v.visitors = []; v.strangerWord = 1;
    const turn = G.considerStrangers();
    T.ok('the village longest without sending anyone sends next, for its own reason, before a hungrier one', !!turn && turn.fromVillage === quiet.id && turn.type !== 'fleeing', turn && JSON.stringify({ f: turn.fromVillage, t: turn.type }));
    quiet.lastVisitDay = day() - 10;
    v.visitors = []; v.strangerWord = 1;
    const turn2 = G.considerStrangers();
    T.ok('CONTROL: once it has sent someone more lately, the hungry village\'s people come, fleeing', !!turn2 && turn2.fromVillage === fv.id && turn2.type === 'fleeing', turn2 && JSON.stringify({ f: turn2.fromVillage, t: turn2.type }));
    fv.famine = null;
  }
  // With nothing pressing, the one who has not come yet comes, as who they
  // are: a dealing temperament to trade while Haven has stores, anyone
  // else curious.
  {
    const tv = ovs.find(o => o.roster.filter(p => p && p.alive !== false && (p.age | 0) >= 18).length >= 3);
    for (const o of ovs) { o.opinion = 0; o.lastVisitDay = 999; o.famine = null; o.crisis = null; }
    tv.lastVisitDay = null;
    const leaderT = String(((G.ensureFaces(tv) || {}).leader || {}).name || '').split(' ')[0];
    const ad = tv.roster.filter(p => p && p.alive !== false && (p.age | 0) >= 18 && String(p.name || '').split(' ')[0] !== leaderT);
    const keepT = ad.map(p => p.temperament);
    const realPantry = v.pantryKcal, realLive = G.pantryKcalLive;
    G.pantryKcalLive = () => 999999;
    ad.forEach((p, i) => { p.temperament = 'warm'; p.visitedHaven = 10 + i; });
    ad[ad.length - 1].visitedHaven = null; ad[ad.length - 1].temperament = 'anxious';
    v.visitors = []; v.strangerWord = 1;
    const c1 = G.considerStrangers();
    T.ok('the one who has not come yet comes; not a dealer, they come curious, though their village has dealers', !!c1 && c1.faceId === ad[ad.length - 1].id && c1.type === 'curious', c1 && JSON.stringify({ t: c1.type, who: c1.faceId === ad[ad.length - 1].id }));
    tv.lastVisitDay = null;
    v.visitors = []; v.strangerWord = 1;
    const c2 = G.considerStrangers();
    T.ok('next, the one who came longest ago, a dealer, comes to trade', !!c2 && c2.faceId === ad[0].id && c2.type === 'trader', c2 && JSON.stringify({ t: c2.type, who: c2.faceId === ad[0].id }));
    ad.forEach((p, i) => { p.temperament = keepT[i]; });
    G.pantryKcalLive = realLive; v.pantryKcal = realPantry;
  }

  // ---------------------------------------------------------------- 5
  T.section('5. a hostile visitor acts only while Haven is thin at home');
  const crimes = [];
  G.recordCrime = (k, o) => { crimes.push(k); };
  const hostileVis = { id: 'vis_h', type: 'curious', name: 'a stranger', hostile: true, shady: true, desperate: true, temperament: 'hotheaded', day: day(), leavesDay: day() + 1 };
  v.visitors = [hostileVis];
  const realSeen = G.havenAsSeen.bind(G);
  G.havenAsSeen = () => Object.assign(realSeen(), { able: 6 });
  for (let i = 0; i < 5; i++) G.hostileVisitorTick();
  T.ok('with Haven well manned they only lurk', !hostileVis._hostileActed && crimes.length === 0);
  G.havenAsSeen = () => Object.assign(realSeen(), { able: 1 });
  G.hostileVisitorTick();
  T.ok('with Haven thin at home they act, and the desperate steal', hostileVis._hostileActed === true && crimes[0] === 'theft', crimes.join());
  G.havenAsSeen = realSeen;
  v.visitors = [];

  // ---------------------------------------------------------------- 6
  T.section('6. a follower makes up their mind');
  const ps = G.partyState();
  const wasArrived = G.state.systemArrived;
  G.state.systemArrived = false;
  const ids = (v.roster || []).filter(id => id !== G.villagerId).slice(0, 3);
  const [ba, an, lo] = ids;
  ps.followers = []; ps.followMind = {};
  v.trust = v.trust || {};
  v.trust[ba] = 50; v.trust[an] = 50; v.trust[lo] = 49;
  for (const id of (v.roster || [])) if (ids.indexOf(id) < 0 && id !== G.villagerId) v.trust[id] = 0;
  const realTemper = G.npcTemper, realGoal = G.npcGoal, realInParty = G.inParty;
  G.npcTemper = (id) => id === ba ? 'bold' : id === an ? 'anxious' : 'steady';
  G.npcGoal = () => 'belong';
  G.inParty = () => false;
  const joined = {};
  for (let d = 1; d <= 30; d++) { G.followerCheck(); for (const id of ps.followers) if (joined[id] == null) joined[id] = d; }
  T.ok('nobody volunteers on the first day', !(Object.values(joined).indexOf(1) >= 0));
  T.ok('the bold one comes along before the anxious one', joined[ba] != null && joined[an] != null && joined[ba] < joined[an], JSON.stringify(joined));
  T.ok('CONTROL: one under the trust line never does', joined[lo] == null);
  G.npcTemper = realTemper; G.npcGoal = realGoal; G.inParty = realInParty; G.state.systemArrived = wasArrived;
  ps.followers = [];

  // ---------------------------------------------------------------- 7
  T.section('7. an invitation is answered by the person\'s reasons');
  const iv = ids[0];
  G.npcTemper = () => 'prickly'; G.npcGoal = () => null;
  v.trust[iv] = 10;
  const no = []; for (let i = 0; i < 20; i++) no.push(G.npcInviteDecision(iv, G.villagerId, { kind: 'party' }));
  T.ok('more reasons no than yes: they decline, every time', no.every(d => !d.accept && d.chance < 50), no[0].chance + ' ' + no.filter(d => d.accept).length);
  G.npcTemper = () => 'warm'; G.npcGoal = () => 'belong';
  v.trust[iv] = 80;
  const yes = []; for (let i = 0; i < 20; i++) yes.push(G.npcInviteDecision(iv, G.villagerId, { kind: 'party' }));
  T.ok('when their trust and temper say yes, they come, every time', yes.every(d => d.accept && d.chance >= 50), yes[0].chance + ' ' + yes.filter(d => d.accept).length);
  G.npcTemper = realTemper; G.npcGoal = realGoal;

  // ---------------------------------------------------------------- 8
  T.section('8. a Haven villager walks out when their mind is made up');
  const L = G.data.migration.leave;
  const leavers = (v.roster || []).filter(id => id !== G.villagerId).slice(0, 3);
  const [hi, zero, ok15] = leavers;
  v.arrivedDay = v.arrivedDay || {};
  for (const id of v.roster) { v.arrivedDay[id] = -100; v.trust[id] = 60; }
  v.trust[hi] = L.trustBelow - 1; v.trust[zero] = 0; v.trust[ok15] = L.trustBelow + 3;
  v.away = {}; v.leaveMind = {};
  // the nearly-trusting one stands first in the roster: with trust read, the
  // one at nothing still goes first
  v.roster = [hi].concat(v.roster.filter(id => id !== hi));
  const realStrain = G._havenStrain, realRemove = G.removeVillager, realFam = G.familyArrivalTick, realMerge = G.collapseMergeTick, realGrow = G.villageGrowthTick, realPointer = G.havenPointerTick, realFold = G.foldOfferTick;
  G._havenStrain = () => ({ crowded: false, hungry: false });
  const left = [];
  G.removeVillager = (id) => { left.push([id, day()]); v.roster = v.roster.filter(x => x !== id); return true; };
  G.familyArrivalTick = () => null; G.collapseMergeTick = () => null; G.villageGrowthTick = () => null; G.havenPointerTick = () => null; G.foldOfferTick = () => null;
  const d0 = day();
  for (let i = 0; i < 40; i++) { nextDay(); G.migrationDaily(); }
  const firstLeft = left[0];
  T.ok('the one Haven never earned at all goes first, not on the first day', !!firstLeft && firstLeft[0] === zero && firstLeft[1] - d0 >= Math.floor(1 / (2 * L.dailyChance)), JSON.stringify(left.map(x => [x[0] === zero ? 'zero' : x[0] === hi ? 'hi' : 'other', x[1] - d0])));
  T.ok('CONTROL: one above the bar stays', !left.some(x => x[0] === ok15));
  G._havenStrain = realStrain; G.removeVillager = realRemove; G.familyArrivalTick = realFam; G.collapseMergeTick = realMerge; G.villageGrowthTick = realGrow; G.havenPointerTick = realPointer; G.foldOfferTick = realFold;

  // ---------------------------------------------------------------- 9
  T.section('9. kin walk to Haven: from nearer, and to a Haven talked about, sooner');
  const realRegion = G.state.region;
  G.state.region = 'na_eastern_woodlands';
  const kinDays = (loud, region, room) => {
    G.state.world = G.state.world || {};
    const owner = v.roster.find(id => id !== G.villagerId);
    G.state.world.kin = [{ owner, name: 'Ada Kin', relation: 'sister', fate: 'scattered', region }];
    G.villageNotability = () => loud;
    const realGS = G.growthStatus;
    let rm = room;
    G.growthStatus = () => ({ room: typeof rm === 'function' ? rm() : rm });
    const F = G.data.migration.family, hd = F.hopDays;
    F.hopDays = 2;
    let n = null, i = 0;
    for (i = 1; i <= 60 && n == null; i++) { const r = G.familyArrivalTick(); if (r) n = i; }
    F.hopDays = hd; G.growthStatus = realGS;
    v.roster = v.roster.filter(id => !/^kin_/.test(id));
    return n;
  };
  const quietKin = kinDays(0, 'sa_amazon', 3), loudKin = kinDays(100, 'sa_amazon', 3);
  T.ok('a relative finds a Haven that is talked about sooner, and none on the first day', loudKin != null && quietKin != null && loudKin < quietKin && loudKin > 1, quietKin + ' vs ' + loudKin);
  const nearKin = kinDays(0, 'na_plains', 3), farKin = kinDays(0, 'africa_sahel_savanna', 3);
  T.ok('one scattered to the next region over comes before one from across the world', nearKin != null && farKin != null && nearKin < quietKin && quietKin < farKin, nearKin + ' < ' + quietKin + ' < ' + farKin);
  let day0 = 0;
  const waited = kinDays(0, 'na_plains', () => (++day0 > 20 ? 1 : 0));
  T.ok('with no room they keep walking and wait at the edge: in on the first day there is room', waited === 21 && nearKin < 21, waited + ' (near alone ' + nearKin + ')');
  G.state.region = realRegion;

  // ---------------------------------------------------------------- 10
  T.section('10. a fold offer waits for the word; the humble ask to merge first');
  const realFailing = G.havenFailing;
  G.havenFailing = () => true;
  G.state.pendingFold = null; G.state.foldWord = 0; G.state.foldDeclinedUntil = 0;
  const host = ovs.find(o => o.roster.length >= 4) || ovs[0];
  for (const o of ovs) { o.opinion = -50; }
  host.opinion = 40; host.population = Math.max(6, host.population | 0); host.extinct = false;
  host.inner = host.inner || {}; host.inner.mind = { bold: 0.3, giving: 0.6, proud: 0.3, from: 'test' };
  const offerDays = [];
  for (let i = 1; i <= 6 && !G.state.pendingFold; i++) { G.foldOfferTick(); if (G.state.pendingFold) offerDays.push(i); }
  T.ok('no offer on the first day the trouble is heard; it comes once the word has built', offerDays.length === 1 && offerDays[0] >= 2 && G.state.pendingFold.villageId === host.id, JSON.stringify(offerDays));
  G.state.pendingFold = null;
  G.havenFailing = realFailing;
  const m1 = ovs[0], m2 = ovs[1];
  const realPet = G.openPetition;
  const asked = [];
  G.openPetition = (pet) => { asked.push(pet.originVillage); };
  for (const o of ovs) { o.mergeAsked = true; }
  for (const [o, proud] of [[m1, 0.65], [m2, 0.1]]) { o.mergeAsked = null; o.mergeMind = 0; o.population = 3; o.extinct = false; o.opinion = 0; o.inner = o.inner || {}; o.inner.mind = { bold: 0.3, giving: 0.6, proud, from: 'test' }; }
  G.state.pendingPetition = null;
  for (let i = 0; i < 30 && asked.length < 2; i++) G.collapseMergeTick();
  T.ok('a dying village asks to merge; the humble one before the proud one', asked[0] === m2.id && asked[1] === m1.id, JSON.stringify(asked));
  G.openPetition = realPet;

  // ---------------------------------------------------------------- 11
  T.section('11. a commons raid is warned first and takes what they need');
  const co = ovs.find(o => o.x != null) || ovs[0];
  for (const o of ovs) if (o !== co) o.commons = null;
  co.commons = { tension: 85, rumorStage: 3, strainUs: 50, strainThem: 0, complained: true, deal: null };
  co.trust = 0;
  const realRaid = G.commonsRaid;
  let raidAt = null, torchAt = null;
  news.length = 0;
  G.commonsRaid = () => { raidAt = raidAt == null ? day() : raidAt; };
  G.state.village.raidWatchUntil = 0;
  for (let i = 0; i < 60 && raidAt == null; i++) { nextDay(); G.commonsTick(); if (torchAt == null && news.some(t => /Torches gather/.test(t))) torchAt = day(); }
  T.ok('torches are seen at the treeline before they come', torchAt != null && raidAt != null && torchAt < raidAt, torchAt + ' < ' + raidAt);
  G.commonsRaid = realRaid;
  const plots = G.gardenPlots(); plots.length = 0;
  const plant = G.data.plants.find(p => p.id === 'dandelion');
  for (let i = 0; i < 2; i++) { plots.push({ pid: null, plantedDay: 0, lastTend: 0, lastHarvest: 0, weeds: 0, dead: false }); G.gardenPlant(plots[i], plant.id, day() - 10); plots[i].plantedDay = day() - 10; }
  const realDraw = G.pantryDraw;
  let drew = 0;
  G.pantryDraw = (vv, k) => { drew = k; return { taken: k }; };
  const hungry = { name: 'Hungry', x: 0, y: 0, trust: 5, population: 4, pantryKcal: 0, commons: { tension: 80 } };
  G.commonsRaid(hungry);
  T.ok('a hungry village carries off food, its shortfall', drew === 1500 && plots.every(p => !p.trampledDay), String(drew));
  drew = 0;
  const fedV = { name: 'Fed', x: 0, y: 0, trust: 5, population: 4, pantryKcal: 4 * 2000 * 10, commons: { tension: 80 } };
  G.commonsRaid(fedV);
  T.ok('a fed village tramples the beds instead', drew === 0 && plots.every(p => p.trampledDay === day()), String(drew));
  G.pantryDraw = realDraw;

  // ---------------------------------------------------------------- 12
  T.section('12. a feud: the hungry side raids, the bolder sooner; a defender dies only when outnumbered');
  // DESIGN CHANGE ON PURPOSE (R6/R7, 2026-12-29): a feud has no weekly
  // resolve of its own; raids between two fires come from the one drive
  // (villageDriveToward: hunger, grudge, greed, who they are, how weak the
  // other looks), daily (rivals.js _rivalPairsDaily), settled by
  // villageRaidsVillage. A hungry fire facing a strong one may never come
  // (the drive weighs how weak the other looks), so the gentle hungry side
  // raids less, not necessarily at all.
  const fa = ovs[0], fb = ovs[1];
  const rs = G.roadsState();
  const setTemper = (o, t) => { o.roster.forEach(p => { p.temperament = t; }); if (o.inner) delete o.inner.mind; o.faces = null; };
  // Each run starts from the same people (a defender who fell in one run
  // stands again in the next).
  const keepA = fa.roster.slice(), keepB = fb.roster.slice();
  const aliveA = keepA.map(p => p.alive), aliveB = keepB.map(p => p.alive);
  const runFeud = (ta, tb) => {
    fa.roster = keepA.slice(); fb.roster = keepB.slice();
    keepA.forEach((p, i) => { p.alive = aliveA[i]; }); keepB.forEach((p, i) => { p.alive = aliveB[i]; });
    setTemper(fa, ta); setTemper(fb, tb);
    fa.extinct = false; fb.extinct = false; fa.famine = null; fb.famine = null;
    fa.population = 50; fb.population = 50;
    rs.feuds = [{ a: fa.id, b: fb.id, day: day(), until: day() + 400, raids: 0 }];
    fa.regard = {}; fb.regard = {}; fa.lostTo = {}; fb.lostTo = {};
    const RV = G.rivalsState(); RV.pairs = {};
    const out = { a: 0, b: 0 };
    for (let w = 0; w < 30 * 7; w++) {
      G.state.scholar.day = day() + 1;
      fa.famine = true; fa.pantryKcal = 0; fb.pantryKcal = 4000 * fb.population;
      const ra = fa.raidedDay, rb = fb.raidedDay;
      G._rivalPairsDaily([fa, fb], day());
      if (fb.raidedDay !== rb) out.a++;
      if (fa.raidedDay !== ra) out.b++;
    }
    out.popA = fa.population; out.popB = fb.population;
    return out;
  };
  // The two know each other (this file's earlier stub has every fire know only Haven).
  const kvW = G.villageKnowsVillage;
  G.villageKnowsVillage = (a, b) => (a === fa.id && b === fb.id) || (a === fb.id && b === fa.id) || kvW.call(G, a, b);
  const boldHungry = runFeud('bold', 'gentle'), gentleHungry = runFeud('gentle', 'bold');
  G.villageKnowsVillage = kvW;
  T.ok('the hungry side raids the fed one; a fed fire nobody wronged does not raid', boldHungry.a > 0 && gentleHungry.b === 0, JSON.stringify([boldHungry, gentleHungry]));
  T.ok('a bold hungry village raids sooner and more often than a gentle hungry one', boldHungry.a > gentleHungry.a, boldHungry.a + ' vs ' + gentleHungry.a);
  T.ok('the gentle defenders stood fewer spears than came and lost people; the bold stood more than came and lost no one', boldHungry.popB < 50 && gentleHungry.popB === 50, boldHungry.popB + ' / ' + gentleHungry.popB);

  // ---------------------------------------------------------------- 13
  T.section('13. Haven\'s strike and plunder: a real fight with the people who stand; the spoils come out of their stores');
  // DESIGN CHANGE ON PURPOSE (F1 2026-12-29; Steve: "Rivals need to play the
  // game like any other village. You keep describing cheap mechanics instead
  // of a living world competing against you."): the headcount rule (the met
  // are wounded, the outnumbered die, the hurt one dies) is gone. Haven's war
  // party now fights the village's people blow by blow (villageAgency
  // _raidLineFight through fieldFight, as a raid on Haven is fought). Its
  // wounds are village.health and mend; who died, died in it; if their people
  // outlast Haven's line, nothing is taken. The old "no roll" check went with
  // the headcount: the blows are the fight engine's, the same as every fight.
  {
    const tv = ovs[2] || ovs[0];
    if (!Array.isArray(tv.roster) || !tv.roster.length) G.genVillageRoster(tv);
    const keep = tv.roster.slice(), keepAlive = keep.map(p => p.alive);
    const reset = (t, pantry) => {
      tv.roster = keep.slice(); keep.forEach((p, i) => { p.alive = keepAlive[i]; });
      setTemper(tv, t); tv.extinct = false; tv.population = 50; tv.pantryKcal = pantry; tv.disarray = null;
    };
    const carry = G.data.migration.raids.spoilsCarry;
    v.health = v.health || {};
    const livingNow = () => G.npcIds().filter(id => !(G.getPerson(id) || {}).dead && !(v.away || {})[id] && (v.roster || []).includes(id));
    const four = livingNow().slice(0, 4);
    four.forEach(id => { v.health[id] = 100; });
    reset('gentle', 100000);
    const gStood = G.villageRaidParty(tv);
    reset('bold', 100000);
    const bStood = G.villageRaidParty(tv);
    T.ok('who stands is the village\'s own: a gentle one stands its leader and champion, a bold one everyone grown', gStood.length >= 1 && gStood.length < 4 && bStood.length > 4, gStood.length + ' / ' + bStood.length);
    // The bookkeeping around the fight, with the fight's tally prepared.
    const lf0 = G._raidLineFight;
    let seen = null, tally = null;
    G._raidLineFight = function (ov, foes, muster, o) { seen = { ov, foes, muster: muster.slice(), o }; return tally; };
    reset('gentle', 100000);
    v.health[four[3]] = 60;
    tally = { dead: [four[0]], wounded: [four[2]], fled: [four[1]], theirDead: 1, theirFled: 0, fallenFoes: [gStood[0].id], standing: gStood.length - 1, left: 2 };
    const m1 = G.strikeMeet(four, tv);
    T.ok('the fight is the line fight: their standing people against our fighters, the hale first, a raid that may fall back', seen && seen.ov === tv && seen.foes.length === gStood.length && seen.muster.length === 4 && seen.muster[3] === four[3] && seen.o && seen.o.cause === 'raid' && seen.o.cornered === false, JSON.stringify(seen && { f: seen.foes.length, m: seen.muster, o: seen.o }));
    T.ok('the dead, the hurt and those who fell back are the fight\'s', m1.dead[0] === four[0] && m1.wounded[0] === four[2] && m1.fled[0] === four[1] && !m1.failed, JSON.stringify(m1.failed));
    T.ok('their fallen are the ones the fight felled', m1.theirFallen.length === 1 && m1.theirFallen[0].id === gStood[0].id, JSON.stringify(m1.theirFallen.map(p => p.id)));
    T.ok('the spoils are what the living who stayed carry', m1.loot === 2 * carry, String(m1.loot));
    reset('gentle', 500);
    T.ok('a thin larder: the spoils are what is there, no more', G.strikeMeet(four, tv).loot === 500);
    reset('gentle', 100000);
    tally = { dead: [four[0]], wounded: [], fled: [four[1]], theirDead: 0, theirFled: 0, fallenFoes: [], standing: 3, left: 2 };
    const m2 = G.strikeMeet(four, tv);
    T.ok('when their people outlast our line the strike fails and carries nothing', m2.failed === true && m2.loot === 0, JSON.stringify({ failed: m2.failed, loot: m2.loot }));
    G._raidLineFight = lf0;
    // A real fight: health, not a flag; deaths only from the fight.
    const rd0 = G.registerDeath, causes = [];
    G.registerDeath = function (o) { causes.push(o && o.cause); return rd0.apply(this, arguments); };
    const realOnce = (n, pantry) => {
      reset('gentle', pantry);
      const us = livingNow().slice(0, n);
      us.forEach(id => { v.health[id] = 100; });
      const wu0 = JSON.stringify(G.mshipState().woundedUntil || {});
      causes.length = 0;
      const m = G.strikeMeet(us, tv);
      return { us, m, wu0 };
    };
    const r = realOnce(4, 100000);
    const hurtNow = r.us.filter(id => !(G.getPerson(id) || {}).dead && (v.health[id] == null ? 100 : v.health[id]) < 100);
    const deadNow = r.us.filter(id => (G.getPerson(id) || {}).dead);
    T.ok('a real fight: the hurt are those whose health fell; no week-long flag is written', JSON.stringify(hurtNow.slice().sort()) === JSON.stringify(r.m.wounded.slice().sort()) && JSON.stringify(G.mshipState().woundedUntil || {}) === r.wu0, JSON.stringify({ hurt: hurtNow, w: r.m.wounded }));
    T.ok('a real fight: those who died were killed in it, as a raid', JSON.stringify(deadNow.slice().sort()) === JSON.stringify(r.m.dead.slice().sort()) && causes.length === deadNow.length && causes.every(c => c === 'raid'), JSON.stringify({ dead: deadNow, causes }));
    T.ok('a real fight: what is carried follows who is left standing', r.m.loot === (r.m.failed ? 0 : Math.min(100000, (4 - r.m.dead.length - r.m.fled.length) * carry)), JSON.stringify({ loot: r.m.loot, d: r.m.dead.length, f: r.m.fled.length, failed: r.m.failed }));
    G.registerDeath = rd0;
    // Through the live strike: their stores pay the spoils, once.
    const meet0 = G.strikeMeet;
    let want = null;
    G.strikeMeet = function () { want = meet0.apply(this, arguments); return want; };
    reset('gentle', 100000);
    const three = livingNow().slice(0, 3);
    three.forEach(id => { v.health[id] = 100; });
    const hk0 = G.pantryKcalLive(v);
    G.state.pendingRaid = { target: tv.id, fighters: three.slice(), day: day() };
    const sr = G.answerRaid('strike');
    const spoilRows = (v.pantry || []).filter(it => /Raid spoils/.test(it.name || ''));
    const spoilSum = spoilRows.reduce((t, it) => t + (it.kcalEach || 0) * (it.units || 1), 0);
    T.ok('the strike takes its spoils out of their stores and into Haven\'s (nothing if repulsed)', want && (want.failed ? sr === 'repulsed' && tv.pantryKcal === 100000 && !spoilRows.length
      : tv.pantryKcal === 100000 - want.loot && spoilSum === want.loot && spoilRows.every(it => it.kcalEach <= 500) && G.pantryKcalLive(v) - hk0 === want.loot), JSON.stringify({ sr: typeof sr, failed: want && want.failed, left: tv.pantryKcal, loot: want && want.loot }));
    T.ok('their fallen (and any captives) leave their count', tv.population <= 50 - want.theirFallen.length, tv.population + ' vs ' + want.theirFallen.length);
    // The plunder: their fallen, then the fire takes its share of what is left.
    G.breakLink && G.linkWith && G.linkWith(tv.id) && G.breakLink(G.linkWith(tv.id).id, 'test');
    reset('gentle', 100000);
    const threeP = livingNow().slice(0, 3);
    threeP.forEach(id => { v.health[id] = 100; });
    G.state.pendingRaid = { target: tv.id, fighters: threeP.slice(), day: day() };
    want = null;
    const pl = G.roadsPlunder(G.state.pendingRaid);
    G.strikeMeet = meet0;
    const burnShare = G.roadsCfg().plunder.theirPantryLoss;
    T.ok('the plunder: their dead are the fight\'s, the spoils what our living carry, then the fire takes its share', want && (want.failed ? pl.failed === true && tv.pantryKcal === 100000
      : pl.theirDead === want.theirFallen.length && pl.loot === want.loot && pl.burned === Math.round((100000 - want.loot) * burnShare) && pl.dead === want.dead.length), JSON.stringify(pl));
    tv.roster = keep.slice(); keep.forEach((p, i) => { p.alive = keepAlive[i]; }); tv.disarray = null;
  }

  // ---------------------------------------------------------------- 14
  T.section('14. a sown lie is caught by a careful leader who does not trust the envoy');
  {
    fa.roster = keepA.slice(); fb.roster = keepB.slice();
    keepA.forEach((p, i) => { p.alive = aliveA[i]; }); keepB.forEach((p, i) => { p.alive = aliveB[i]; });
    fa.extinct = false; fb.extinct = false;
    const FD = G.roadsCfg().feud;
    const sow = (ta, tb, opA) => {
      rs.feuds = [];
      setTemper(fa, ta); setTemper(fb, tb);
      fa.opinion = opA; fb.opinion = 0;
      v.pantry = []; G.stockPantry(20000, 'test stores');
      return G.sowFeud(fa.id, fb.id) || {};
    };
    const careful = FD.checkTempers[0];
    T.ok('the leader is who the roster says', (setTemper(fa, careful), G.villageLeaderTemper(fa)) === careful);
    const c1 = sow(careful, 'bold', 0), c2 = sow('bold', careful, 0), t1 = sow('bold', 'bold', 0), t2 = sow(careful, 'bold', FD.trustedOpinion + 5);
    T.ok('caught at a careful fire that does not trust Haven (either side)', c1.caught === true && c2.caught === true, JSON.stringify([c1, c2]));
    T.ok('bold leaders take the gifts at their word: the feud takes', t1.ok === true);
    T.ok('a careful leader who trusts the envoy believes it', t2.ok === true);
    const rnd = Math.random; Math.random = () => 0.999; const again = sow(careful, 'bold', 0); Math.random = rnd;
    T.ok('no roll: the same leaders, the same end', again.caught === true);
    rs.feuds = [];
  }

  // ---------------------------------------------------------------- 15
  T.section('15. a System favor comes due on its term');
  {
    G.state.systemFavorsOwed = 1; G.state.pendingSystemFavor = null; G.state.systemFavorSince = null;
    const d0 = day(), got = [];
    for (let i = 0; i < 12; i++) { G.state.scholar.day = d0 + i; got.push(!!G.collectSystemFavor()); }
    const first = got.indexOf(true);
    T.ok('nothing the first days; the demand comes once, on its term', first >= 3 && first <= 10 && got.filter(Boolean).length === 1, JSON.stringify(got));
    G.state.systemFavorsOwed = 2; G.state.pendingSystemFavor = null; G.state.systemFavorSince = null;
    const g2 = [];
    for (let i = 0; i < 2 * first + 1; i++) { G.state.scholar.day = d0 + 20 + i; const r = G.collectSystemFavor(); g2.push(!!r); if (r) G.answerSystemFavor('refuse'); }
    T.ok('two owed: the second comes a term after the first was asked', g2.indexOf(true) === first && g2.lastIndexOf(true) === 2 * first && g2.filter(Boolean).length === 2, JSON.stringify(g2));
    G.state.systemFavorsOwed = 0; G.state.pendingSystemFavor = null; G.state.systemFavorSince = null;
    G.state.scholar.day = d0;
  }

  // ---------------------------------------------------------------- 16
  T.section('16. a quarrel simmers when both are at home');
  {
    const ids = G.npcIds().filter(id => !(G.getPerson(id) || {}).dead);
    const pa = ids[0], pb = ids[1];
    const temperOf = G.npcTemper, conf0 = v.conflicts, away0 = v.away, hd0 = v.hungryDays;
    const simmer = (ta, tb, apart, hungry) => {
      G.npcTemper = id => (id === pa ? ta : id === pb ? tb : temperOf.call(G, id));
      v.away = apart ? { [pb]: { day: day() } } : {};
      v.hungryDays = hungry ? 3 : 0;
      const c = { a: pa, b: pb, tension: 40, resolved: false };
      v.conflicts = [c];
      for (let i = 0; i < 30; i++) G.conflictSimmer();
      G.npcTemper = temperOf;
      return c.tension - 40;
    };
    const hot = simmer('prickly', 'intense'), mild = simmer('gentle', 'warm'), apart = simmer('prickly', 'intense', true), starving = simmer('gentle', 'warm', false, true);
    T.ok('hot tempers rub each other raw faster than mild ones, and both do', hot > mild && mild > 0, hot + ' vs ' + mild);
    T.ok('apart, nothing builds', apart === 0);
    T.ok('hunger frays them faster', starving > mild, starving + ' vs ' + mild);
    T.ok('an ordinary pair builds about as the old 10%-a-day coin did (+2 x 0.1 a day)', Math.abs(simmer('steady', 'dry') - 0.2 * 30 * 0.9) <= 2, String(simmer('steady', 'dry')));
    v.conflicts = conf0; v.away = away0; v.hungryDays = hd0;
  }

  // ---------------------------------------------------------------- 17
  T.section('17. a stranger\'s theft: who is awake sees');
  {
    const crimes2 = [];
    G.recordCrime = (k, o) => { crimes2.push(Object.assign({ k }, o)); };
    const temperOf = G.npcTemper, asg0 = v.assignments, sick0 = v.sick, seen0 = G.havenAsSeen;
    G.havenAsSeen = () => Object.assign(seen0.call(G), { able: 1 });
    v.sick = {}; v.away = {};
    const carry = G.data.migration.scatter.carryKcal;
    const night = (watcher) => {
      v.pantry = []; G.stockPantry(50000, 'test stores');
      G.npcTemper = () => 'steady';
      v.assignments = watcher ? { [watcher]: { task: 'patrol' } } : {};
      v.visitors = [{ id: 'vis_t' + crimes2.length, type: 'fleeing', name: 'a stranger', hostile: true, desperate: true, temperament: 'bold', day: day(), leavesDay: day() + 1 }];
      const k0 = G.pantryKcalLive(v);
      G.hostileVisitorTick();
      G.npcTemper = temperOf;
      return k0 - G.pantryKcalLive(v);
    };
    const nobody = night(null);
    T.ok('nobody awake: they take what one person can carry, and nobody saw', nobody === carry && crimes2[0] && crimes2[0].witnessed === false, nobody + ' / ' + JSON.stringify(crimes2[0]));
    const watcher = G.npcIds().find(id => !(G.getPerson(id) || {}).dead);
    const seen = night(watcher);
    T.ok('a watch posted: seen at the stores, nothing taken, and the one who saw is named', seen === 0 && crimes2[1] && crimes2[1].witnessed === true && crimes2[1].by === watcher, seen + ' / ' + JSON.stringify(crimes2[1]));
    G.npcTemper = () => 'restless'; v.assignments = {};
    T.ok('a light sleeper at home is awake too', G.strangerTheft(null, G.nightWakers(null)).took === 0);
    G.npcTemper = temperOf;
    v.pantry = []; G.stockPantry(3000, 'test stores');
    T.ok('never more than the stores hold', G.strangerTheft(null, []).took === 3000);
    v.assignments = asg0; v.sick = sick0; G.havenAsSeen = seen0; v.visitors = [];
  }

  G.say = _say;
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
