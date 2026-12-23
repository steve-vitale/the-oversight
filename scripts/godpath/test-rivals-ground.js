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

  T.section('2. their foragers strip their ground');
  fresh();
  crew(ov, 2);
  const calls = [];
  const drt = G.depleteRandomTile;
  G.depleteRandomTile = function (n, x, y, o) { calls.push({ n, x, y, by: o && o.byVillage }); return drt.apply(this, arguments); };
  const s0 = stockNear(ov);
  tick();
  const mine = calls.filter(c => c.by === ov);
  T.ok('two foragers: one take of 2 x forageStock from their fire, as their hands', mine.length === 1 && mine[0].n === 2 * R0.forageStock && mine[0].x === ov.x && mine[0].y === ov.y, JSON.stringify(mine.map(c => c.n)));
  T.ok('the standing stock near them falls by that much', s0 - stockNear(ov) === 2 * R0.forageStock, `${s0} -> ${stockNear(ov)}`);
  calls.length = 0;
  ov.commons = { deal: 'tribute', depleteMult: 0.5 };
  tick();
  T.ok('a tribute deal halves their take (the commons path)', calls.filter(c => c.by === ov)[0].n === R0.forageStock);
  delete ov.commons;
  calls.length = 0;
  crew(ov, 0);
  tick();
  T.ok('CONTROL: cooks strip nothing', !calls.some(c => c.by === ov));
  G.depleteRandomTile = drt;
  crew(ov, 0);

  T.section('3. their hunters take real game');
  fresh();
  // Put one plain animal on the tile at their fire's edge, nothing nearer.
  const reach = R0.groundReach;
  const spots = [];
  for (let dy = -reach; dy <= reach; dy++) for (let dx = -reach; dx <= reach; dx++) {
    const t = G.tileAt(ov.x + dx, ov.y + dy);
    if (t) { G.backfillWildlife(t, ov.x + dx, ov.y + dy); t.wildlife = {}; spots.push({ t, dx, dy }); }
  }
  const far = spots.find(s => Math.max(Math.abs(s.dx), Math.abs(s.dy)) === reach && s.t.type !== 'haven');
  const near = spots.find(s => Math.max(Math.abs(s.dx), Math.abs(s.dy)) === 1 && s.t.type !== 'haven');
  far.t.wildlife = { deer: 3 };
  near.t.wildlife = { rabbit: 1, chub: 5 };
  crew(ov, 1, 'bold');
  tick();
  T.ok('the nearest tile with prey loses one animal (not its fish)', near.t.wildlife.rabbit === 0 && near.t.wildlife.chub === 5 && far.t.wildlife.deer === 3, JSON.stringify([near.t.wildlife, far.t.wildlife]));
  T.ok('they know the animal they took', ov.knowledgeProfile.animals && ov.knowledgeProfile.animals.rabbit && ov.knowledgeProfile.animals.rabbit.level === 1);
  tick();
  T.ok('then the next tile with prey: its most plentiful kind', far.t.wildlife.deer === 2);
  far.t.wildlife = {};
  const h0 = G.rivalsState().v[ov.id].hunted;
  tick();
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

  T.done();
})().catch(e => { console.error(e); process.exit(1); });
