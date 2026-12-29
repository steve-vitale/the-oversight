// test-rivals-ground.js — rivals work real ground and learn by Haven's rules
// (lead 2026-12-21, from Steve's "Same XP rules as Haven (parity)" and
// "Ground is contested"; docs/PRESSURE-PROPOSAL.md part B).
//
// Proves, on the shared kit, through rivalsDaily (endDay runs it; see
// test-rivals section 10):
//   1. what their people forage and find they look at; three looks at a
//      plant that grows on their ground learn it (Haven's field notes); a
//      fire whose people only cook learns nothing
//   2. the ground their food sim takes (its amount and its food unchanged)
//      comes from their own ground first, the fullest tile, no draw; only
//      bare, from shared ground, as commons strain; a split deal holds
//   3. a fire Haven has not approached takes its ground daily (the mean of
//      that take), the catch-up does not take those days again, it stops
//      once approached, and the switch restores the tip's way; their
//      hunters take no game
//   4. a day their people worked is not taught at random by the catch-up
//   6. a prepared scene: courting fires through the game's own endDay
//   5. a cooperative fire with a real tie (alliance, pact, a visit) to
//      Haven's cooled ally courts it: Haven is warned that day, the ally
//      leaves after answerDays unless its regard recovers (a gift keeps it);
//      not at the line, not a dominating fire, not without a tie, not by a
//      yoke; rank plays no part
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
  {
    // A profile made early moves none of the game's own draws, and is the
    // village's own: the same village gets the same profile.
    const o2 = ovs[ovs.length - 1];
    delete o2.knowledgeProfile;
    const mr0 = Math.random; let n = 0;
    Math.random = function () { n++; return mr0(); };
    const p1 = JSON.stringify(G._rivalProfile(o2));
    Math.random = mr0;
    delete o2.knowledgeProfile;
    const p2 = JSON.stringify(G._rivalProfile(o2));
    T.ok('a rival profile made early draws nothing from the game\'s stream, and is the village\'s own', n === 0 && p1 === p2, `draws ${n}`);
  }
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

  T.section('2. the ground their food sim takes, where their people work');
  const tilesOf = (o, mineOnly) => { const out = []; for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) { const t = G.tileAt(x, y); if (!t || t.type === 'haven' || t.type === 'ruin') continue; const dO = Math.abs(x - o.x) + Math.abs(y - o.y); if (dO > R0.shareReach) continue; const own = dO <= R0.groundReach && G._rivalOwnTile(o, x, y); if (mineOnly === own) out.push({ t, x, y }); } return out; };
  const sum = L => L.reduce((n, e) => n + (e.t.stock || 0), 0);
  const commons0 = () => ({ strainUs: 0, strainThem: 0, tension: 0, deal: null, depleteMult: 1, strainTiles: [], rumorStage: 0 });
  fresh();
  delete ov.commons;
  for (const e of tilesOf(ov, true)) e.t.stock = 5;
  for (const e of tilesOf(ov, false)) e.t.stock = 5;
  const own0 = sum(tilesOf(ov, true)), sh0 = sum(tilesOf(ov, false));
  const mr2 = Math.random;
  let draws = 0;
  Math.random = function () { draws++; return mr2(); };
  const got = G.rivalStrip(ov, 6);
  Math.random = mr2;
  T.ok('a take of 6 comes from their own ground while it has stock', got.takes === 6 && own0 - sum(tilesOf(ov, true)) === 6 && sum(tilesOf(ov, false)) === sh0 && got.shared === 0);
  const ownL = tilesOf(ov, true);
  for (const e of ownL) e.t.stock = 5;
  ownL[ownL.length - 1].t.stock = 9;
  G.rivalStrip(ov, 1);
  T.ok('the fullest tile first, no draw', draws === 0 && ownL[ownL.length - 1].t.stock === 8 && ownL.slice(0, -1).every(e => e.t.stock === 5));
  for (const e of tilesOf(ov, true)) e.t.stock = 0;
  ov.commons = commons0();
  const before = tilesOf(ov, false).map(e => [e, e.t.stock || 0]);
  const g2 = G.rivalStrip(ov, 6);
  const onHavens = before.reduce((n, [e, s0]) => n + (Math.abs(e.x - 4) + Math.abs(e.y - 4) <= 4 ? s0 - (e.t.stock || 0) : 0), 0);
  T.ok('their own ground bare, they take from shared ground', g2.takes === 6 && g2.shared === 6);
  T.ok('each take on ground Haven uses too is commons strain on their record (what Haven hears)', onHavens > 0 && ov.commons.strainUs === onHavens, `${onHavens} vs ${ov.commons.strainUs}`);
  ov.commons = Object.assign(commons0(), { deal: 'split' });
  for (const e of tilesOf(ov, false)) e.t.stock = 5;
  const nearHaven = tilesOf(ov, false).filter(e => Math.abs(e.x - 4) + Math.abs(e.y - 4) <= 3);
  const nh0 = sum(nearHaven);
  G.rivalStrip(ov, 6);
  T.ok('a split deal keeps them off Haven\'s side', nearHaven.length > 0 && sum(nearHaven) === nh0);
  delete ov.commons;
  // The catch-up's own take goes this way, and its amount is unchanged.
  for (const e of tilesOf(ov, true)) e.t.stock = 5;
  const calls = [];
  const rs = G.rivalStrip, drt = G.depleteRandomTile;
  G.rivalStrip = function (o, n) { calls.push(['strip', o.id, n]); return rs.apply(this, arguments); };
  G.depleteRandomTile = function (n, x, y, o) { if (o && o.byVillage) calls.push(['random', o.byVillage.id, n]); return drt.apply(this, arguments); };
  const pantryRun = (mutate) => { const sv = JSON.stringify([ov.pantryKcal, ov.day]); const out = []; const mr = Math.random; let i = 0; Math.random = () => [0.1, 0.5, 0.3, 0.7, 0.2][i++ % 5]; try { mutate(); G.simVillageDay(ov); } finally { Math.random = mr; } return out; };
  ov.day = 0; G.rivalsState().v[ov.id] = G.rivalsState().v[ov.id] || {}; delete G.rivalsState().v[ov.id].stripThrough;
  const snap = []; for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) { const t = G.tileAt(x, y); if (t) snap.push([t, t.stock, t.vigor]); }
  const restore = () => { for (const [t, st, vg] of snap) { t.stock = st; t.vigor = vg; } };
  const pk0 = ov.pantryKcal = 20000;
  pantryRun(() => {});
  const fed1 = ov.pantryKcal;
  T.ok('the catch-up takes its usual amount, through their ground', calls.length === 1 && calls[0][0] === 'strip' && calls[0][2] >= 2 && calls[0][2] <= 8, JSON.stringify(calls));
  R0.enabled = false;
  calls.length = 0; ov.day = 0; ov.pantryKcal = pk0;
  restore();
  pantryRun(() => {});
  R0.enabled = true;
  T.ok('the food it feeds them is the same either way (turf and ranging, unchanged)', ov.pantryKcal === fed1, `${fed1} vs ${ov.pantryKcal}`);
  T.ok('CONTROL: with rivals off, the old random take', calls.length === 1 && calls[0][0] === 'random' && calls[0][2] === calls[0][2]);
  G.rivalStrip = rs; G.depleteRandomTile = drt;

  T.section('3. a fire Haven has not approached lives on its ground');
  fresh();
  // Only this fire is unapproached: the others' takes stay off the count.
  const gen0 = ovs.map(o => o.generated);
  for (const o of ovs) o.generated = true;
  ov.generated = false;
  for (const e of tilesOf(ov, true)) e.t.stock = 9;
  crew(ov, 0);
  const o0 = sum(tilesOf(ov, true));
  for (let i = 0; i < 10; i++) tick();
  const r3 = G.rivalsState().v[ov.id];
  T.ok('ten days take the mean of its food sim\'s visible take (unapproachedTakes), carried, no draw', o0 - sum(tilesOf(ov, true)) === Math.floor(10 * R0.unapproachedTakes + 1e-9) && r3.stripThrough === day() - 1, `${o0 - sum(tilesOf(ov, true))} stripThrough ${r3.stripThrough}`);
  // The catch-up does not take those days again; it takes the days after.
  let caught = 0;
  const rs3 = G.rivalStrip;
  G.rivalStrip = function () { caught++; return rs3.apply(this, arguments); };
  ov.day = r3.stripThrough;
  G.simVillageDay(ov);
  T.ok('the catch-up does not take a day already taken', caught === 0);
  ov.day = r3.stripThrough + 1;
  G.simVillageDay(ov);
  T.ok('CONTROL: a day after, it takes', caught === 1);
  G.rivalStrip = rs3;
  ov.generated = true;
  const o1 = sum(tilesOf(ov, true)), st1 = G.rivalsState().v[ov.id].stripThrough;
  for (let i = 0; i < 3; i++) tick();
  T.ok('once approached, the daily take stops (the catch-up takes their days)', sum(tilesOf(ov, true)) === o1 && G.rivalsState().v[ov.id].stripThrough === st1);
  ov.generated = false;
  R0.stripUnapproached = false;
  const o2 = sum(tilesOf(ov, true));
  for (let i = 0; i < 3; i++) tick();
  T.ok('CONTROL: switched off (the tip\'s way), an unapproached fire takes nothing', sum(tilesOf(ov, true)) === o2);
  R0.stripUnapproached = true;
  ovs.forEach((o, i) => { o.generated = gen0[i]; });
  ov.generated = true;
  // No game is taken: their ranging covers traps and hunts.
  let wl0 = 0; const wlSum = () => { let n = 0; for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) { const t = G.tileAt(x, y); if (t && t.wildlife) for (const k in t.wildlife) n += t.wildlife[k] || 0; } return n; };
  for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) { const t = G.tileAt(x, y); if (t && t.type !== 'haven') { G.backfillWildlife(t, x, y); t.wildlife = Object.assign({ cottontail_rabbit: 3 }, t.wildlife); } }
  crew(ov, adults(ov).length, 'bold');
  wl0 = wlSum();
  for (let i = 0; i < 5; i++) tick();
  T.ok('their hunters take no game from the land', wlSum() === wl0);
  crew(ov, 0);

  T.section('4. the catch-up sim does not teach their day twice');
  const other = ovs.find(o => o !== ov);
  let learnCalls = 0;
  const vl = G.villageLearn;
  G.villageLearn = function () { learnCalls++; return vl.apply(this, arguments); };
  const rr = G.rivalsState().v[ov.id];
  const mr = Math.random;
  ov.day = rr.workedFrom;
  Math.random = () => 0.1;
  try { G.simVillageDay(ov); } finally { Math.random = mr; }
  T.ok('a worked day: the catch-up rolls no lesson', learnCalls === 0, String(learnCalls));
  ov.day = rr.workedFrom - 1;
  Math.random = () => 0.1;
  try { G.simVillageDay(ov); } finally { Math.random = mr; }
  T.ok('CONTROL: a day before they worked, it learns as before', learnCalls === 1, String(learnCalls));
  G.villageLearn = vl;
  T.ok('rivalsWorked reads the record', G.rivalsWorked({ id: ov.id, day: rr.workedFrom }) && !G.rivalsWorked({ id: 'nobody', day: 99 }));

  T.section('5. courting Haven\'s allies through ties already in the world');
  const ms = G.mshipState();
  const wait = R0.answerDays;
  const said = [];
  const shn = G.sayHavenNews;
  G.sayHavenNews = function (t) { said.push(String(t)); return shn.apply(this, arguments); };
  const third = ovs.find(o => o !== ov && o !== other);
  // setup: Haven allied with 'other'; 'ov' the suitor; tie as asked.
  const setup = (opts) => {
    fresh();
    for (const o of ovs) { lead(o, 'steady'); o.allies = []; }
    lead(ov, opts.lead || 'steady');
    ms.allies = [other.id];
    other.allies = ['haven'];
    other.opinion = opts.opinion == null ? 5 : opts.opinion;
    S.foreignPolities = [];
    for (const x of ovs) for (const y of ovs) if (x !== y) { const m = G.villageLoreOf('village:' + x.id); delete m[y.id]; }
    if (opts.tie === 'alliance') { ov.allies = [other.id]; other.allies.push(ov.id); }
    if (opts.tie === 'pact') S.foreignPolities = [{ primary: ov.id, subs: [other.id], day: 0 }];
    if (opts.tie === 'visit') G.recordVillageLore('village:' + ov.id, other.id, { how: 'visit' });
    if (opts.tie === 'yoke') { G.rivalsState(); G._rivalOf(other).yoked = { by: ov.id, day: day() }; }
    said.length = 0;
  };
  const courting = () => (G.rivalsState().courts || {})[other.id];
  setup({ tie: 'alliance' });
  tick();
  T.ok('day one: a cooperative fire allied with Haven\'s cooled ally starts courting it; the ally is still Haven\'s', courting() && courting().by === ov.id && G.isAllied('haven', other.id), JSON.stringify(courting()));
  T.ok('Haven is warned the same day: who courts whom, why, and what keeps them', said.some(t => t.indexOf(ov.name) >= 0 && t.indexOf(other.name) >= 0 && /done little for them/.test(t) && /Gifts, aid or trade/.test(t)), said.join(' | '));
  for (let k = 1; k < wait; k++) tick();
  T.ok('inside the answer window the ally stays', G.isAllied('haven', other.id));
  tick();
  T.ok('answerDays on, its regard still under the line: it leaves Haven for the suitor', !G.isAllied('haven', other.id) && (other.allies || []).indexOf(ov.id) >= 0 && G.rivalsState().log.some(l => l.kind === 'courted' && l.village === other.id && l.by === ov.id));
  T.ok('and Haven hears it', said.some(t => /left Haven's alliance/.test(t)));
  setup({ tie: 'alliance' });
  tick();
  G._nudgeOpinion(other.id, 30, 'gift');
  for (let k = 0; k < wait + 1; k++) tick();
  T.ok('CONTROL: a gift inside the window lifts its regard: the courting ends and the ally stays', G.isAllied('haven', other.id) && !courting() && G.rivalsState().log.some(l => l.kind === 'court-kept' && l.village === other.id), JSON.stringify(other.opinion));
  T.ok('and Haven hears that it stays', said.some(t => /stays with Haven/.test(t)));
  for (const t of ['pact', 'visit']) {
    setup({ tie: t });
    for (let k = 0; k <= wait; k++) tick();
    T.ok(`a ${t} is a real tie: courted and gone after the window`, !G.isAllied('haven', other.id));
  }
  const stays = (opts, why) => { setup(opts); for (let k = 0; k <= wait + 1; k++) tick(); T.ok('CONTROL: ' + why, G.isAllied('haven', other.id) && !G.rivalsState().log.some(l => l.kind === 'courted' || l.kind === 'courting')); };
  stays({ tie: 'alliance', opinion: R0.courtOpinion }, 'an ally whose regard is at the line is not courted');
  // C25 (2026-12-28): the line is where allies' regard really falls. Over 64
  // play-loop runs an ally's regard of Haven was under 20 on 4 of 1,042
  // ally-days, so nobody was ever courted; the lowest quarter is under 29.
  setup({ tie: 'alliance', opinion: 25 });
  for (let k = 0; k <= wait; k++) tick();
  T.ok('an ally at regard 25, a cool one in real play, is courted and gone (C25)', R0.courtOpinion === 29 && !G.isAllied('haven', other.id), JSON.stringify({ line: R0.courtOpinion }));
  { const was = R0.courtOpinion; R0.courtOpinion = 20;
    try { stays({ tie: 'alliance', opinion: 25 }, 'under the old line of 20 the same ally stayed'); } finally { R0.courtOpinion = was; } }
  stays({ tie: 'alliance', lead: 'hotheaded' }, 'a dominating fire courts no one');
  stays({}, 'a fire with no tie to the ally courts no one');
  // (A yoke is force, not a tie; a yoke holds only under a dominating master,
  // who courts no one, so it can never stand in for a tie.)
  stays({ tie: 'yoke' }, 'a yoke is force, not a tie: no courting');
  // No rank: a rival ranked far below Haven still courts through a tie.
  setup({ tie: 'alliance' });
  S.systemArrived = true;
  const hp0 = G.ladderPeakStage; G.ladderPeakStage = () => 3;
  for (let k = 0; k <= wait; k++) tick();
  G.ladderPeakStage = hp0;
  T.ok('rank plays no part: a rival below a Haven at the top rung still courts', !G.isAllied('haven', other.id));
  G.sayHavenNews = shn;
  void third;

  T.section('6. a prepared scene: courting through the game\'s own day');
  // Real conditions, no stubs: a real alliance, a real visit between the two
  // fires, a cooled ally; the game's own endDay, answerDays + 1 times.
  fresh();
  for (const o of ovs) { lead(o, 'steady'); o.allies = []; }
  ms.allies = [];
  S.foreignPolities = [];
  G.formAlliance(other.id);
  other.opinion = 5;
  G.recordVillageLore('village:' + other.id, ov.id, { how: 'visit' });
  const said6 = [];
  G.sayHavenNews = function (t) { said6.push(String(t)); return shn.apply(this, arguments); };
  T.ok('the scene: Haven and the fire are allies, and it has visited the suitor', G.isAllied('haven', other.id) && G._courtTie(ov, other) === 'visit');
  for (let k = 0; k <= wait; k++) { other.opinion = Math.min(other.opinion, 5); await (K.quietDay ? K.quietDay(G) : G.endDay()); }
  G.sayHavenNews = shn;
  T.ok('the days run: warned, then the fire leaves Haven for the suitor', !G.isAllied('haven', other.id) && (other.allies || []).indexOf(ov.id) >= 0 && said6.some(t => /is courting/.test(t)) && said6.some(t => /left Haven's alliance/.test(t)), said6.join(' | '));

  T.done();
})().catch(e => { console.error(e); process.exit(1); });
