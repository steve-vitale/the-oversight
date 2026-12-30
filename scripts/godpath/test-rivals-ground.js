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
//   3. a fire Haven has not approached lives on its ground every night, as
//      a met one does (P1 2026-12-29); seeing them lives no day twice;
//      their hunters take no game
//   4. a day their people worked is not taught at random by the catch-up
//   5. a fire with a real tie (alliance, pact, a visit) to a hungrier ally of
//      Haven and food to spare courts it with a gift (R6/R7): Haven is warned
//      that day, the ally leaves after answerDays if it thinks better of the
//      suitor than of Haven (a gift from Haven keeps it); not without food
//      to spare, not thinking ill of the ally, not without a tie, not
//      by a yoke; who leads and rank play no part
//   6. a prepared scene: courting fires through the game's own endDay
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
  // ((c) step 1, 2026-12-29, on purpose: water now competes for their hands;
  // a full cistern has no room for a run, so this food fixture weighs food alone)
  const pantryRun = (mutate) => { const sv = JSON.stringify([ov.pantryKcal, ov.day]); const out = []; const mr = Math.random; let i = 0; Math.random = () => [0.1, 0.5, 0.3, 0.7, 0.2][i++ % 5]; try { ov.water = { clean: ov.waterCapL || 40, dirty: 0 }; mutate(); G.simVillageDay(ov); } finally { Math.random = mr; } return out; };
  ov.day = 0; G.rivalsState().v[ov.id] = G.rivalsState().v[ov.id] || {}; delete G.rivalsState().v[ov.id].stripThrough;
  const snap = []; for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) { const t = G.tileAt(x, y); if (t) snap.push([t, t.stock, t.vigor]); }
  const restore = () => { for (const [t, st, vg] of snap) { t.stock = st; t.vigor = vg; } };
  const pk0 = ov.pantryKcal = 20000;
  pantryRun(() => {});
  const fed1 = ov.pantryKcal;
  // P2 foraging (2026-12-29), updated on purpose: each person who goes for
  // food takes one patch of their ground (a food trip), no hands-out roll.
  const goersNow = ov.roster.filter(p => p.alive !== false && (p.age | 0) >= 16 && (G.foodWorkPick(p.id, pk0, { village: ov }) || []).some(o => o.kind === 'FORAGE')).length;
  T.ok('the catch-up takes through their ground, one take for each who went for food', goersNow > 0 && calls.length === goersNow && calls.every(c => c[0] === 'strip' && c[2] === 1), JSON.stringify({ goersNow, calls: calls.length }));
  R0.enabled = false;
  calls.length = 0; ov.day = 0; ov.pantryKcal = pk0;
  restore();
  pantryRun(() => {});
  R0.enabled = true;
  // (within 5%: the first run's trips left the ground remembered, which the
  // second run's trips read; the ground's stock is restored, memory is not)
  T.ok('with rivals off they eat the same way: their work on their ground', Math.abs(ov.pantryKcal - fed1) <= fed1 * 0.05 && calls.length === goersNow && calls.every(c => c[0] === 'strip'), `${fed1} vs ${ov.pantryKcal}, ${calls.length}`);
  T.ok('CONTROL: no random take is left', !calls.some(c => c[0] === 'random'));
  // An older save's day the old strip already took is lived, not worked again.
  calls.length = 0; ov.day = 5; ov.pantryKcal = pk0;
  G.rivalsState().v[ov.id].stripThrough = 5;
  pantryRun(() => {});
  T.ok('an older save\'s day already taken is not worked again', calls.length === 0 && ov.pantryKcal === pk0, JSON.stringify({ calls: calls.length, pk: ov.pantryKcal }));
  delete G.rivalsState().v[ov.id].stripThrough;
  G.rivalStrip = rs; G.depleteRandomTile = drt;

  T.section('3. a fire Haven has not approached lives on its ground');
  // Every fire lives its own day each night, met or not (game.js
  // tickJoinedVillage, P1 2026-12-29; Steve 2026-12-29: "Rivals need to play
  // the game like any other village."); the old daily strip for an
  // unapproached fire (stripUnapproached) is gone with the gate. Updated
  // with P1, on purpose.
  fresh();
  const gen0 = ovs.map(o => o.generated);
  ov.generated = false;
  for (const e of tilesOf(ov, true)) e.t.stock = 9;
  crew(ov, 0);
  const night = () => { tick(); G.tickJoinedVillage(); };
  ov.day = day() - 1;
  const o0 = sum(tilesOf(ov, true));
  for (let i = 0; i < 10; i++) night();
  T.ok('unmet, ten nights take their ground in their own days', o0 - sum(tilesOf(ov, true)) > 0 && !ov.generated && (ov.day | 0) === day(), `${o0 - sum(tilesOf(ov, true))} taken, day ${ov.day}`);
  T.ok('the old strip for an unmet fire is gone', G.rivalsState().v[ov.id].stripThrough == null);
  // Seeing them lives nothing their nights already lived; a day not lived is lived.
  let caught = 0;
  const rs3 = G.rivalStrip;
  G.rivalStrip = function () { caught++; return rs3.apply(this, arguments); };
  G.catchUpSim(ov, { how: 'seen-nearby' });
  T.ok('seeing them takes no day their nights took', caught === 0);
  ov.day = (ov.day | 0) - 2;
  // (foreign gifts, 2026-12-30, on purpose: their own gifts now work their
  // gathering, and ten good nights can fill their store past the line where
  // nobody goes out; the control's two days start from fresh()'s store)
  ov.pantryKcal = (ov.population | 0) * 6000;
  G.catchUpSim(ov, { how: 'seen-nearby' });
  T.ok('CONTROL: a day they had not lived is lived, and takes', caught >= 1, caught);
  G.rivalStrip = rs3;
  for (const e of tilesOf(ov, true)) e.t.stock = 9;
  const o1 = sum(tilesOf(ov, true));
  for (let i = 0; i < 3; i++) night();
  T.ok('met, their nights go on taking the same way', sum(tilesOf(ov, true)) < o1 && ov.generated);
  ovs.forEach((o, i) => { o.generated = gen0[i]; });
  ov.generated = true;
  // No game is taken: their hunting is not yet food (STAND-INS R2).
  let wl0 = 0; const wlSum = () => { let n = 0; for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) { const t = G.tileAt(x, y); if (t && t.wildlife) for (const k in t.wildlife) n += t.wildlife[k] || 0; } return n; };
  for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) { const t = G.tileAt(x, y); if (t && t.type !== 'haven') { G.backfillWildlife(t, x, y); t.wildlife = Object.assign({ cottontail_rabbit: 3 }, t.wildlife); } }
  crew(ov, adults(ov).length, 'bold');
  wl0 = wlSum();
  for (let i = 0; i < 5; i++) tick();
  T.ok('their hunters take no game from the land', wlSum() === wl0);
  crew(ov, 0);

  T.section('4. their day teaches only by their work (P2: the 30% lesson roll is gone)');
  const other = ovs.find(o => o !== ov);
  const rr = G.rivalsState().v[ov.id];
  const mr = Math.random;
  const known = () => Object.keys((ov.knowledgeProfile || {}).plants || {}).length;
  ov.day = rr.workedFrom;
  let k0 = known();
  Math.random = () => 0.1;
  try { G.simVillageDay(ov); } finally { Math.random = mr; }
  T.ok('a worked day: the catch-up rolls no lesson', known() === k0, k0 + ' -> ' + known());
  ov.day = rr.workedFrom - 1;
  k0 = known();
  Math.random = () => 0.1;
  try { G.simVillageDay(ov); } finally { Math.random = mr; }
  T.ok('a day nobody worked teaches nothing, however the dice fall (the old roll taught one)', known() === k0, k0 + ' -> ' + known());

  T.section('5. courting Haven\'s allies: what the ally needs, what the suitor can spare (R6/R7)');
  const ms = G.mshipState();
  const wait = R0.answerDays;
  const RA = G.data.migration.raids;
  const said = [];
  const shn = G.sayHavenNews;
  G.sayHavenNews = function (t) { said.push(String(t)); return shn.apply(this, arguments); };
  // setup: Haven allied with 'other' (hungry); 'ov' the suitor (fed); tie as asked.
  const setup = (opts) => {
    fresh();
    for (const o of ovs) { lead(o, 'steady'); o.allies = []; o.regard = {}; }
    lead(ov, opts.lead || 'steady');
    ms.allies = [other.id];
    other.allies = ['haven'];
    other.opinion = opts.opinion == null ? 5 : opts.opinion;
    // Four days a head is all a village keeps (game.js simVillageDay).
    ov.pantryKcal = Math.max(1, ov.population | 0) * 2000 * (opts.suitorDays == null ? 4 : opts.suitorDays);
    other.pantryKcal = Math.max(1, other.population | 0) * 2000 * (opts.allyDays == null ? 0.25 : opts.allyDays);
    S.foreignPolities = [];
    for (const x of ovs) for (const y of ovs) if (x !== y) { const m = G.villageLoreOf('village:' + x.id); delete m[y.id]; }
    if (opts.tie === 'alliance') { ov.allies = [other.id]; other.allies.push(ov.id); }
    if (opts.tie === 'pact') S.foreignPolities = [{ primary: ov.id, subs: [other.id], day: 0 }];
    if (opts.tie === 'visit') G.recordVillageLore('village:' + ov.id, other.id, { how: 'visit' });
    if (opts.tie === 'yoke') { G.rivalsState(); G._rivalOf(other).yoked = { by: ov.id, day: day() }; }
    if (opts.hostile) ov.regard = { [other.id]: -1 };
    said.length = 0;
  };
  const courting = () => (G.rivalsState().courts || {})[other.id];
  setup({ tie: 'alliance' });
  const give = Math.round(Math.min(ov.pantryKcal - ov.population * 2000 * RA.feedDays, other.population * 2000 * RA.feedDays));
  const theirs0 = other.pantryKcal;
  tick();
  T.ok('day one: a fed fire allied with Haven\'s hungry ally courts it; the ally is still Haven\'s', give > 0 && courting() && courting().by === ov.id && G.isAllied('haven', other.id), JSON.stringify(courting()));
  T.ok('it courts with food: what it can spare above feedDays for its own, up to feedDays for the ally\'s people', other.pantryKcal - theirs0 === give && courting().gift === give, JSON.stringify({ give, got: other.pantryKcal - theirs0 }));
  T.ok('the ally thinks feedOpinion better of it; the gift is a deed of cooperation', G.villageRegard(other.id, ov.id) === RA.feedOpinion && G.rivalRoad(ov).road === 'cooperation');
  T.ok('Haven is warned the same day: who courts whom, with what, and what keeps them', said.some(t => t.indexOf(ov.name) >= 0 && t.indexOf(other.name) >= 0 && /kcal of food/.test(t) && /Gifts, aid or trade/.test(t)), said.join(' | '));
  for (let k = 1; k < wait; k++) tick();
  T.ok('inside the answer window the ally stays', G.isAllied('haven', other.id));
  tick();
  T.ok('answerDays on, it thinks better of its suitor than of Haven: it leaves for the suitor', !G.isAllied('haven', other.id) && (other.allies || []).indexOf(ov.id) >= 0 && G.rivalsState().log.some(l => l.kind === 'courted' && l.village === other.id && l.by === ov.id), JSON.stringify(G.rivalsState().log.slice(-3)));
  T.ok('and Haven hears it', said.some(t => /left Haven's alliance/.test(t)));
  setup({ tie: 'alliance' });
  tick();
  G._nudgeOpinion(other.id, 30, 'gift');
  for (let k = 0; k < wait + 1; k++) tick();
  T.ok('CONTROL: a gift from Haven inside the window lifts its regard of Haven: the ally stays', G.isAllied('haven', other.id) && G.rivalsState().log.some(l => l.kind === 'court-kept' && l.village === other.id), JSON.stringify(other.opinion));
  T.ok('and Haven hears that it stays', said.some(t => /stays with Haven/.test(t)));
  for (const t of ['pact', 'visit']) {
    setup({ tie: t });
    for (let k = 0; k <= wait; k++) tick();
    T.ok(`a ${t} is a real tie: courted and gone after the window`, !G.isAllied('haven', other.id));
  }
  const stays = (opts, why) => { setup(opts); for (let k = 0; k <= wait + 1; k++) tick(); T.ok('CONTROL: ' + why, G.isAllied('haven', other.id) && !G.rivalsState().log.some(l => l.kind === 'courted' && l.village === other.id)); };
  stays({ tie: 'alliance', opinion: RA.feedOpinion }, 'an ally that thinks as well of Haven as one gift buys stays');
  stays({ tie: 'alliance', suitorDays: RA.feedDays }, 'a suitor with no more than feedDays for its own has nothing to court with');
  stays({ tie: 'alliance', allyDays: R0.hungryDays }, 'an ally not in need (hungryDays a head, no famine) is not courted');
  stays({ tie: 'alliance', hostile: true }, 'a suitor that thinks ill of the ally courts no one');
  setup({ tie: 'alliance', lead: 'hotheaded' });
  tick();
  T.ok('who leads plays no part: a hotheaded suitor with food to spare courts', courting() && courting().by === ov.id);
  stays({}, 'a fire with no tie to the ally courts no one');
  stays({ tie: 'yoke' }, 'a yoke is force, not a tie: no courting');
  // No rank: a rival ranked far below Haven still courts through a tie.
  setup({ tie: 'alliance' });
  S.systemArrived = true;
  const hp0 = G.ladderPeakStage; G.ladderPeakStage = () => 3;
  for (let k = 0; k <= wait; k++) tick();
  G.ladderPeakStage = hp0;
  T.ok('rank plays no part: a rival below a Haven at the top rung still courts', !G.isAllied('haven', other.id));
  G.sayHavenNews = shn;

  T.section('6. a prepared scene: courting through the game\'s own day');
  // Real conditions, no stubs: a real alliance, a real visit between the two
  // fires, a starving ally that thinks little of Haven, a fed suitor; the
  // game's own endDay, answerDays + 1 times.
  fresh();
  for (const o of ovs) { lead(o, 'steady'); o.allies = []; o.regard = {}; }
  ms.allies = [];
  S.foreignPolities = [];
  G.formAlliance(other.id);
  other.opinion = 5;
  G.recordVillageLore('village:' + other.id, ov.id, { how: 'visit' });
  const said6 = [];
  G.sayHavenNews = function (t) { said6.push(String(t)); return shn.apply(this, arguments); };
  T.ok('the scene: Haven and the fire are allies, and it has visited the suitor', G.isAllied('haven', other.id) && G._courtTie(ov, other) === 'visit');
  // Prepared: both fires have lived up to today (the sections above moved
  // the clock without their days), so tonight is one day for each.
  ov.day = other.day = day() - 1;
  for (let k = 0; k <= wait; k++) {
    other.opinion = Math.min(other.opinion, 5);
    if (k === 0) { ov.pantryKcal = Math.max(1, ov.population | 0) * 2000 * 4; other.pantryKcal = 0; other.famine = true; }
    await (K.quietDay ? K.quietDay(G) : G.endDay());
  }
  G.sayHavenNews = shn;
  T.ok('the days run: warned, then the fire leaves Haven for the suitor', !G.isAllied('haven', other.id) && (other.allies || []).indexOf(ov.id) >= 0 && said6.some(t => /is courting/.test(t)) && said6.some(t => /left Haven's alliance/.test(t)), said6.join(' | '));

  T.done();
})().catch(e => { console.error(e); process.exit(1); });
