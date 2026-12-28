// test-rivals-knowledge.js — a rival's knowledge grows daily on its own
// (Steve's pick in the question UI, 2026-12-28, of the lead's option "their
// knowledge grows daily"; docs/PRESSURE-PROPOSAL.md part B "race you up the
// rungs"). Work item C24.
//
// Proves, on the shared kit, through rivalsDaily:
//   1. their hunters learn the animals of this land that live on their
//      ground: three hunts at one animal learn it at level 1 in their codex;
//      two do not; cooks learn no animal (control)
//   2. only this land's animals (regionAnimalPool) and only what lives on
//      their ground; nothing already known is looked at again
//   3. a fire Haven has never approached learns too (on its own)
//   4. their Explore counts their codex as Haven's codexBreadth does: the
//      animals they know, their recipes and techniques, beside their plants
//   5. nothing is taken from the land and no draw is made
//
// Run: node scripts/godpath/test-rivals-knowledge.js
'use strict';
const K = require('./lib');
const T = K.reporter('test-rivals-knowledge');

(async () => {
  const G = await K.load({ seed: 64302 });
  K.newRun(G);
  const S = G.state;
  const ovs = (S.otherVillages || []).filter(o => o && !o.extinct);
  for (const o of ovs) if (!Array.isArray(o.roster)) G.genVillageRoster(o);
  const day = () => (S.scholar || {}).day || 0;
  const tick = () => { G.rivalsDaily(); S.scholar.day = day() + 1; };
  const adults = o => o.roster.filter(p => p && p.alive !== false && (p.age || 20) >= 16);
  for (const o of ovs) { G.ensureFaces(o); o.faces.leaderTemper = 'steady'; }
  const crew = (o, n, t) => { adults(o).forEach((p, i) => { p.temperament = i < n ? t : 'warm'; }); };
  // Their profile is made first (it seeds a codex of its own); each test
  // then starts their codex empty.
  for (const o of ovs) G._rivalProfile(o);
  const fresh = () => { delete S.rivals; for (const o of ovs) { o.famine = false; o.pantryKcal = (o.population | 0) * 6000; crew(o, 0); } };
  const ov = ovs[0];
  const pool = G.regionAnimalPool();
  T.ok('the land has animals (setup)', pool && pool.size > 0, pool && pool.size);
  const ground = G._rivalGroundTypes(ov);
  const lives = a => (!pool || pool.has(a.id)) && (a.biomes || []).some(t => ground[t]);

  T.section('1. three hunts at an animal of their land learn it');
  fresh();
  ov.codex = { plants: {}, animals: {}, recipes: {}, techniques: {} };
  crew(ov, 1, 'bold');
  tick(); tick();
  const r = G.rivalsState().v[ov.id];
  const watched = Object.keys(r.hunted || {});
  T.ok('two days of one hunter: one animal watched twice, not yet known', watched.length === 1 && r.hunted[watched[0]] === 2 && Object.keys(ov.codex.animals).length === 0, JSON.stringify(r.hunted));
  tick();
  const aid = watched[0];
  const an = G.data.animals.find(a => a.id === aid);
  T.ok('the third hunt learns it at level 1, on the day', ov.codex.animals[aid] && ov.codex.animals[aid].level === 1 && ov.codex.animals[aid].learnedDay === day() - 1, JSON.stringify(ov.codex.animals[aid]));
  T.ok('it is an animal of this land that lives on their ground', !!an && lives(an), aid);
  T.ok('the watch is cleared once learned', !(r.hunted || {})[aid]);
  tick(); tick(); tick();
  T.ok('the next three hunts learn a different animal', Object.keys(ov.codex.animals).length === 2, Object.keys(ov.codex.animals).join(','));

  fresh();
  ov.codex = { plants: {}, animals: {}, recipes: {}, techniques: {} };
  for (let i = 0; i < 6; i++) tick();
  T.ok('control: a fire of cooks learns no animal', Object.keys(ov.codex.animals).length === 0 && !Object.keys((G.rivalsState().v[ov.id] || {}).hunted || {}).length);

  T.section('2. only this land, only their ground, nothing twice');
  fresh();
  ov.codex = { plants: {}, animals: {}, recipes: {}, techniques: {} };
  crew(ov, adults(ov).length, 'bold');
  for (let i = 0; i < 30; i++) tick();
  const learned = Object.keys(ov.codex.animals);
  const all = G.data.animals.filter(lives).map(a => a.id);
  T.ok('every hunter for 30 days: they learn animals', learned.length > 0, learned.length);
  T.ok('every one learned is of this land and lives on their ground', learned.every(id => all.includes(id)), learned.filter(id => !all.includes(id)).join(','));
  T.ok('no more than the land holds for them', learned.length <= all.length, learned.length + ' of ' + all.length);
  const foreign = G.data.animals.find(a => pool && !pool.has(a.id) && (a.biomes || []).some(t => ground[t]));
  T.ok('an animal of another land that would fit their ground is never learned', !foreign || !ov.codex.animals[foreign.id], foreign && foreign.id);
  const lvl = {}; for (const id of learned) lvl[id] = ov.codex.animals[id].level;
  ov.codex.animals[learned[0]].level = 3;
  for (let i = 0; i < 3; i++) tick();
  T.ok('what they know already is not looked at again (a deeper level stays)', ov.codex.animals[learned[0]].level === 3 && !((G.rivalsState().v[ov.id].hunted || {})[learned[0]]));

  T.section('3. a fire Haven never approached learns on its own');
  const far = ovs.find(o => !o.generated && o !== ov) || ovs.find(o => o !== ov);
  fresh();
  far.codex = { plants: {}, animals: {}, recipes: {}, techniques: {} };
  crew(far, 1, 'hotheaded');
  T.ok('setup: Haven has not approached it', !far.generated, far.id);
  for (let i = 0; i < 3; i++) tick();
  T.ok('three days of its hunter: it knows an animal', Object.keys(far.codex.animals).length === 1, JSON.stringify(far.codex.animals));

  T.section('4. their Explore counts their codex as Haven does');
  fresh();
  ov.codex = { plants: {}, animals: {}, recipes: {}, techniques: {} };
  const b0 = G.rivalLadder(ov).breadth;
  ov.codex.animals.x1 = { level: 1, learnedDay: 0 };
  T.ok('a known animal adds one to their breadth', G.rivalLadder(ov).breadth === b0 + 1, b0 + ' -> ' + G.rivalLadder(ov).breadth);
  ov.codex.animals.x2 = { level: 0 };
  T.ok('a glimpsed one (level 0) adds nothing', G.rivalLadder(ov).breadth === b0 + 1);
  ov.codex.recipes.r1 = { known: true, learnedDay: 0 };
  ov.codex.techniques.t1 = { level: 1, learnedDay: 0 };
  T.ok('a recipe and a technique add one each', G.rivalLadder(ov).breadth === b0 + 3, G.rivalLadder(ov).breadth);
  const ov2 = ovs[1];
  delete ov2.codex; delete ov2.knowledgeProfile;
  const fresh2 = G.genVillageKnowledgeProfile(ov2); ov2.knowledgeProfile = fresh2;
  const cx = ov2.codex;
  const expect = Object.keys(fresh2.plants).length + Object.keys(cx.animals || {}).length + Object.keys(cx.recipes || {}).length + Object.keys(cx.techniques || {}).length;
  T.ok('a new fire\'s breadth is its plants, animals, recipes and techniques', G.rivalLadder(ov2).breadth === expect, G.rivalLadder(ov2).breadth + ' vs ' + expect);

  T.section('5. no draw, nothing taken');
  fresh();
  ov.codex = { plants: {}, animals: {}, recipes: {}, techniques: {} };
  crew(ov, 2, 'bold');
  const mr = Math.random; let draws = 0;
  Math.random = function () { draws++; return mr(); };
  const stock0 = JSON.stringify(S.wildlife || null);
  try { G._rivalGround(ov, G._rivalOf(ov), { looks: 0, hunts: 2 }, day()); } finally { Math.random = mr; }
  T.ok('a day of hunting looks draws nothing', draws === 0, draws);
  T.ok('and takes no animal from the land', JSON.stringify(S.wildlife || null) === stock0);

  T.done();
})().catch(e => { console.error(e); process.exit(1); });
