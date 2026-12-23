// test-rivals-ground.js — rivals work real ground and learn by Haven's rules
// (lead 2026-12-21, from Steve's "Same XP rules as Haven (parity)" and
// "Ground is contested"; docs/PRESSURE-PROPOSAL.md part B).
//
// Proves, on the shared kit, through rivalsDaily (endDay runs it; see
// test-rivals section 10):
//   1. what their people forage and find they look at; three looks at a
//      plant that grows on their ground learn it (Haven's field notes); a
//      fire whose people only cook learns nothing
//   2. their foragers strip their ground (forageStock each), through the
//      commons path; tribute halves it; cooks strip nothing
//   3. their hunters take a real animal from the nearest tile of their
//      ground with prey, and know the animal they took
//   4. a day their people worked is not stripped twice, nor taught at
//      random, by the catch-up sim; a day they did not work still is
//   5. a cooperative rival above Haven courts Haven's ally whose regard has
//      fallen; not one still fond of Haven, not a dominating rival, not one
//      ranked no higher than Haven, not one that does not know the ally
//
// Run: node scripts/godpath/test-rivals-ground.js
'use strict';
const K = require('./lib');
const T = K.reporter('test-rivals-ground');

(async () => {
  const G = await K.load({ seed: 64302 });
  K.newRun(G);
  const S = G.state;
  const R0 = G.data.migration.rivals;
  const ovs = (S.otherVillages || []).filter(o => o && !o.extinct);
  for (const o of ovs) if (!Array.isArray(o.roster)) G.genVillageRoster(o);
  const day = () => (S.scholar || {}).day || 0;
  const tick = () => { G.rivalsDaily(); S.scholar.day = day() + 1; };
  const adults = o => o.roster.filter(p => p && p.alive !== false && (p.age || 20) >= 16);
  const lead = (o, t) => { G.ensureFaces(o); o.faces.leaderTemper = t; };
  const fresh = () => { delete S.rivals; for (const o of ovs) { o.famine = false; o.pantryKcal = (o.population | 0) * 6000; } };
  const ov = ovs[0];
  for (const o of ovs) lead(o, 'steady');
  // Everyone cooks but `n` foragers (or the given temperament).
  const crew = (o, n, t) => { adults(o).forEach((p, i) => { p.temperament = i < n ? (t || 'steady') : 'warm'; }); };
  for (const o of ovs) crew(o, 0);
  const stockNear = o => { let s = 0; for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) { const t = G.tileAt(x, y); if (t && Math.abs(x - o.x) + Math.abs(y - o.y) <= 4) s += (t.stock || 0); } return s; };

  T.section('1. three looks at a plant of their ground learn it');
  fresh();
  ov.knowledgeProfile = G.genVillageKnowledgeProfile(ov);
  const known0 = Object.keys(ov.knowledgeProfile.plants).length;
  crew(ov, 1);
  tick(); tick();
  const r = G.rivalsState().v[ov.id];
  const watched = Object.keys(r.looks || {});
  T.ok('two days of foraging: one plant watched twice, not yet learned', watched.length === 1 && r.looks[watched[0]] === 2 && Object.keys(ov.knowledgeProfile.plants).length === known0, JSON.stringify(r.looks));
  tick();
  const pid = watched[0];
  const pl = G.data.plants.find(p => p.id === pid);
  T.ok('the third look learns it, at level 1, in their profile and codex', ov.knowledgeProfile.plants[pid] && ov.knowledgeProfile.plants[pid].level === 1 && ov.codex.plants[pid], JSON.stringify(ov.knowledgeProfile.plants[pid]));
  const ground = G._rivalGroundTypes(ov);
  T.ok('the plant grows on their own ground', pl && (pl.tileAffinity || []).some(t => ground[t]), JSON.stringify(pl && pl.tileAffinity) + ' vs ' + Object.keys(ground));
  T.ok('the rival ladder counts it: breadth grew by one', G.rivalLadder(ov).breadth >= known0 + 1);
  crew(ov, 0);
  const k1 = Object.keys(ov.knowledgeProfile.plants).length;
  for (let i = 0; i < 6; i++) tick();
  T.ok('CONTROL: a fire whose people only cook learns no plant', Object.keys(ov.knowledgeProfile.plants).length === k1);
  // Bare ground (no tile type any plant grows on): looking finds nothing.
  const gt = G._rivalGroundTypes;
  G._rivalGroundTypes = () => ({ nowhere: true });
  crew(ov, 1);
  delete G.rivalsState().v[ov.id].looks;
  for (let i = 0; i < 6; i++) tick();
  G._rivalGroundTypes = gt;
  T.ok('CONTROL: on ground where none of them grow, no plant is watched or learned', Object.keys(ov.knowledgeProfile.plants).length === k1 && !Object.keys(G.rivalsState().v[ov.id].looks || {}).length);
  crew(ov, 0);

  T.section('2. what they take is what they eat, from their own ground first');
  // Their own ground: within groundReach of their fire and nearer it than Haven.
  const tilesOf = (o, mineOnly) => { const out = []; for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) { const t = G.tileAt(x, y); if (!t || t.type === 'haven' || t.type === 'ruin') continue; const dO = Math.abs(x - o.x) + Math.abs(y - o.y); if (dO > R0.shareReach) continue; const own = dO <= R0.groundReach && G._rivalOwnTile(o, x, y); if (mineOnly === own) out.push({ t, x, y }); } return out; };
  const sum = L => L.reduce((n, e) => n + (e.t.stock || 0), 0);
  fresh();
  delete ov.commons;
  for (const e of tilesOf(ov, true)) { e.t.stock = 5; e.t.vigor = 100; }
  for (const e of tilesOf(ov, false)) { e.t.stock = 5; e.t.vigor = 100; }
  crew(ov, 2);
  const own0 = sum(tilesOf(ov, true)), sh0 = sum(tilesOf(ov, false)), p0 = ov.pantryKcal;
  const drt = G.depleteRandomTile;
  let rand = 0;
  G.depleteRandomTile = function (n, x, y, o) { if (o && o.byVillage === ov) rand++; return drt.apply(this, arguments); };
  tick();
  const rr2 = G.rivalsState().v[ov.id];
  T.ok('two foragers take 2 x forageStock, all from their own ground while it has stock', own0 - sum(tilesOf(ov, true)) === 2 * R0.forageStock && sum(tilesOf(ov, false)) === sh0, `own ${own0}->${sum(tilesOf(ov, true))} shared ${sh0}->${sum(tilesOf(ov, false))}`);
  const want = 2 * Math.round(R0.forageKcal * G.vigorYieldMult(100));
  T.ok('each brings home a Haven forager\'s haul, into their stores', rr2.fed === want && ov.pantryKcal - p0 === want, `fed ${rr2.fed} want ${want} pantry +${ov.pantryKcal - p0}`);
  T.ok('no draw: the take is not depleteRandomTile', rand === 0);
  ov.commons = { deal: 'tribute', depleteMult: 0.5 };
  const own1 = sum(tilesOf(ov, true));
  tick();
  T.ok('a tribute deal halves each forager\'s take', own1 - sum(tilesOf(ov, true)) === 2 * Math.max(1, Math.round(R0.forageStock * 0.5)));
  delete ov.commons;
  // Their own ground bare: they come onto shared ground, as commons strain.
  for (const e of tilesOf(ov, true)) e.t.stock = 0;
  const st0 = ((ov.commons || {}).strainUs) | 0, sh1 = sum(tilesOf(ov, false));
  const before = tilesOf(ov, false).map(e => [e, e.t.stock || 0]);
  tick();
  // Strain is the commons' own rule: a take on ground Haven uses too (within 4 of Haven).
  const onHavens = before.reduce((n, [e, s0]) => n + (Math.abs(e.x - 4) + Math.abs(e.y - 4) <= 4 ? s0 - (e.t.stock || 0) : 0), 0);
  T.ok('their own ground bare, they take from shared ground', sh1 - sum(tilesOf(ov, false)) === 2 * R0.forageStock && G.rivalsState().v[ov.id].sharedTakes >= 2 * R0.forageStock);
  T.ok('and each shared take is commons strain on their record (what Haven hears)', onHavens > 0 && ((ov.commons || {}).strainUs | 0) - st0 === onHavens, `${onHavens} on Haven's ground, strain +${((ov.commons || {}).strainUs | 0) - st0}`);
  ov.commons = Object.assign({ strainUs: 0, strainThem: 0, tension: 0, depleteMult: 1, strainTiles: [], rumorStage: 0 }, ov.commons || {}, { deal: 'split' });
  const nearHaven = tilesOf(ov, false).filter(e => Math.abs(e.x - 4) + Math.abs(e.y - 4) <= 3);
  const nh0 = sum(nearHaven);
  tick();
  T.ok('a split deal keeps them off Haven\'s side even then', sum(nearHaven) === nh0);
  delete ov.commons;
  for (const e of tilesOf(ov, false)) e.t.stock = 0;
  tick();
  T.ok('nothing left anywhere: a Haven forager\'s scraps', G.rivalsState().v[ov.id].fed === 2 * Math.round(R0.forageKcal * R0.scrapsFrac), String(G.rivalsState().v[ov.id].fed));
  for (const e of tilesOf(ov, true)) e.t.stock = 5;
  crew(ov, 0);
  const own2 = sum(tilesOf(ov, true));
  tick();
  T.ok('CONTROL: cooks strip nothing and bring nothing home', sum(tilesOf(ov, true)) === own2 && G.rivalsState().v[ov.id].fed === 0);
  G.depleteRandomTile = drt;

  T.section('3. their hunters stalk real game, as Haven\'s do');
  fresh();
  const reach = R0.groundReach;
  const spots = [];
  for (let dy = -reach; dy <= reach; dy++) for (let dx = -reach; dx <= reach; dx++) {
    const x = ov.x + dx, y = ov.y + dy;
    const t = G.tileAt(x, y);
    if (t) { G.backfillWildlife(t, x, y); t.wildlife = {}; spots.push({ t, dx, dy, own: G._rivalOwnTile(ov, x, y) }); }
  }
  const ok = s => s.t.type !== 'haven';
  const ring = n => s => Math.max(Math.abs(s.dx), Math.abs(s.dy)) === n;
  const nearOwn = spots.find(s => ok(s) && ring(1)(s) && s.own);
  const farOwn = spots.find(s => ok(s) && ring(reach)(s) && s.own);
  const sharedSpot = spots.find(s => ok(s) && !s.own);
  nearOwn.t.wildlife = { cottontail_rabbit: 1, chub: 5 };
  farOwn.t.wildlife = { white_tailed_deer: 3 };
  if (sharedSpot) sharedSpot.t.wildlife = { cottontail_rabbit: 4 };
  crew(ov, 1, 'bold');
  const ph = ov.pantryKcal;
  tick();
  T.ok('day one: a stalk of 0.7 (an easy animal) takes nothing yet', nearOwn.t.wildlife.cottontail_rabbit === 1 && !G.rivalsState().v[ov.id].hunted);
  tick();
  const rab = G.data.animals.find(a => a.id === 'cottontail_rabbit');
  T.ok('day two the stalk makes a whole animal: the nearest of their own ground loses it (not its fish)', nearOwn.t.wildlife.cottontail_rabbit === 0 && nearOwn.t.wildlife.chub === 5 && farOwn.t.wildlife.white_tailed_deer === 3, JSON.stringify([nearOwn.t.wildlife, farOwn.t.wildlife]));
  T.ok('its calories times Haven\'s duty dressing go into their stores', ov.pantryKcal - ph === Math.round(rab.calories * R0.dressFrac), String(ov.pantryKcal - ph));
  T.ok('they know the animal they took', ov.knowledgeProfile.animals && ov.knowledgeProfile.animals.cottontail_rabbit && ov.knowledgeProfile.animals.cottontail_rabbit.level === 1);
  for (let i = 0; i < 7; i++) tick();
  T.ok('then their own ground\'s next prey, a hard one (0.15 a day): one deer in seven days; shared ground untouched', farOwn.t.wildlife.white_tailed_deer === 2 && (!sharedSpot || sharedSpot.t.wildlife.cottontail_rabbit === 4), JSON.stringify([farOwn.t.wildlife, sharedSpot && sharedSpot.t.wildlife]));
  for (const s of spots) if (s.own) s.t.wildlife = {};
  if (sharedSpot) {
    const st1 = ((ov.commons || {}).strainUs) | 0;
    for (let i = 0; i < 2; i++) tick();
    T.ok('their own ground hunted out, they hunt shared ground, as commons strain', sharedSpot.t.wildlife.cottontail_rabbit < 4 && ((ov.commons || {}).strainUs | 0) > st1);
  }
  for (const s of spots) s.t.wildlife = {};
  const h0 = G.rivalsState().v[ov.id].hunted;
  for (let i = 0; i < 3; i++) tick();
  T.ok('CONTROL: no prey on their ground, no game taken', G.rivalsState().v[ov.id].hunted === h0);
  crew(ov, 0);

  T.section('4. the catch-up sim does not work their day twice');
  const other = ovs.find(o => o !== ov);
  let learnCalls = 0, stripCalls = 0;
  const vl = G.villageLearn;
  G.villageLearn = function () { learnCalls++; return vl.apply(this, arguments); };
  G.depleteRandomTile = function (n, x, y, o) { if (o && o.byVillage) stripCalls++; return drt.apply(this, arguments); };
  const rr = G.rivalsState().v[ov.id];
  ov.day = rr.workedFrom;
  const mr = Math.random;
  Math.random = () => 0.1; // the catch-up's own draws all say "learn"
  try { G.simVillageDay(ov); } finally { Math.random = mr; }
  T.ok('a worked day: the catch-up strips nothing and rolls no lesson', stripCalls === 0 && learnCalls === 0, `${stripCalls}/${learnCalls}`);
  ov.day = rr.workedFrom - 1;
  Math.random = () => 0.1;
  try { G.simVillageDay(ov); } finally { Math.random = mr; }
  T.ok('CONTROL: a day before they worked, the catch-up strips and learns as before', stripCalls === 1 && learnCalls === 1, `${stripCalls}/${learnCalls}`);
  G.villageLearn = vl; G.depleteRandomTile = drt;
  // What they took is what they eat: a worked day adds no abstract turf or ranging.
  const mouths = ov.population | 0;
  const need = mouths * 2000;
  ov.day = rr.workedFrom; ov.pantryKcal = need * 2;
  G.simVillageDay(ov);
  T.ok('a worked day: the catch-up adds no abstract forage (they eat their need from what they brought)', ov.pantryKcal === need, `${ov.pantryKcal} vs ${need}`);
  ov.day = rr.workedFrom - 1; ov.pantryKcal = need * 2;
  G.simVillageDay(ov);
  T.ok('CONTROL: a day before they worked, the abstract forage still feeds them', ov.pantryKcal > need, String(ov.pantryKcal));
  ov.generated = false; ov.pantryKcal = need * 3;
  G._vaSimInner(ov);
  T.ok('an unapproached fire at work eats its whole need', ov.pantryKcal === need * 3 - mouths * 2000, String(ov.pantryKcal));
  const idle = ovs.find(o => o !== ov && o !== other) || other;
  const kept = S.rivals.v[idle.id];
  delete S.rivals.v[idle.id];
  idle.generated = false; idle.pantryKcal = 50000;
  G._vaSimInner(idle);
  T.ok('CONTROL: a fire whose people do not work their own days burns the old 120 net a mouth', idle.pantryKcal === 50000 - (idle.population || 8) * 120, String(idle.pantryKcal));
  if (kept) S.rivals.v[idle.id] = kept;
  T.ok('rivalsWorked reads the record', G.rivalsWorked({ id: ov.id, day: rr.workedFrom }) && !G.rivalsWorked({ id: 'nobody', day: 99 }));

  T.section('5. courting Haven\'s allies');
  const ms = G.mshipState();
  const kvv = G.villageKnowsVillage, hp = G.ladderPeakStage;
  const court = (o) => { const x = {}; for (const p of adults(o)) x[p.id] = { field: 1000, craft: 1000, combat: 1000 }; G._rivalOf(o).xp = x; };
  const setup = (opts) => {
    fresh();
    S.systemArrived = true;
    for (const o of ovs) lead(o, 'steady');
    lead(ov, opts.lead || 'steady');
    court(ov);
    ms.allies = [other.id];
    other.allies = ['haven'];
    ov.allies = [];
    other.opinion = opts.opinion == null ? 5 : opts.opinion;
    G.ladderPeakStage = () => (opts.havenPeak || 0);
    G.villageKnowsVillage = function (a, b) { if (a === ov.id && b === other.id) return opts.knows !== false; return kvv.call(this, a, b); };
    tick();
    G.villageKnowsVillage = kvv; G.ladderPeakStage = hp;
  };
  setup({});
  T.ok('a cooperative rival above Haven wins the ally that thinks little of Haven', ms.allies.indexOf(other.id) < 0 && other.allies.indexOf('haven') < 0 && other.allies.indexOf(ov.id) >= 0 && ov.allies.indexOf(other.id) >= 0, JSON.stringify([ms.allies, other.allies, ov.allies]));
  T.ok('it is in the rivals log', G.rivalsState().log.some(l => l.kind === 'courted' && l.village === other.id && l.by === ov.id));
  T.ok('the ally is no longer Haven\'s (isAllied)', !G.isAllied('haven', other.id));
  setup({ opinion: R0.courtOpinion });
  T.ok('CONTROL: an ally still fond of Haven stays', ms.allies.indexOf(other.id) >= 0);
  setup({ lead: 'hotheaded' });
  T.ok('CONTROL: a dominating rival courts no one', ms.allies.indexOf(other.id) >= 0);
  setup({ havenPeak: 3 });
  T.ok('CONTROL: a rival ranked no higher than Haven courts no one', ms.allies.indexOf(other.id) >= 0);
  setup({ knows: false });
  T.ok('CONTROL: a rival that does not know the ally courts no one', ms.allies.indexOf(other.id) >= 0);

  T.section('6. a prepared scene: courting through the game\'s own day');
  // Real conditions, no stubs: Haven allied with a fire that thinks little of
  // it; a cooperative rival above Haven that knows that fire; endDay.
  fresh();
  S.systemArrived = true;
  for (const o of ovs) lead(o, 'steady');
  court(ov);
  ms.allies = []; other.allies = []; ov.allies = [];
  G.formAlliance(other.id);
  other.opinion = 5;
  G.recordVillageLore('village:' + ov.id, other.id, { how: 'visit' });
  const said6 = [];
  const shn = G.sayHavenNews;
  G.sayHavenNews = function (t) { said6.push(String(t)); return shn.apply(this, arguments); };
  T.ok('the scene: Haven and the fire are allies, and the rival knows the fire', G.isAllied('haven', other.id) && G.villageKnowsVillage(ov.id, other.id) && G.ladderPeakStage() < G.rivalLadder(ov).stage);
  await (K.quietDay ? K.quietDay(G) : G.endDay());
  G.sayHavenNews = shn;
  T.ok('the day runs: the rival courts the fire away from Haven', !G.isAllied('haven', other.id) && (other.allies || []).indexOf(ov.id) >= 0 && G.rivalsState().log.some(l => l.kind === 'courted'), JSON.stringify([ms.allies, other.allies]));
  T.ok('Haven hears it', said6.some(t => /left Haven's alliance/.test(t)), said6.join(' | '));

  T.done();
})().catch(e => { console.error(e); process.exit(1); });
