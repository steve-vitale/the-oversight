// test-rivals.js — rivals who grow alongside Haven (docs/PRESSURE-PROPOSAL.md
// part B; Steve 2026-12-18, "Yes, full rivals": "Same XP rules as Haven
// (parity). Their road comes from their leader. They can demand tribute,
// yoke neighbours, court your allies, and take a Table seat first.").
//
// Proves, on the shared kit (scripts/godpath/lib.js), through rivalsDaily
// (the daily tick the game runs from endDay; section 9 proves it does):
//   1. a rival's people earn the deeds of their own work at tracks.json's
//      rates and caps; a hungry fire forages; the boldest drill under a
//      dominating leader
//   2. the road is the leader's: who leads, and whether the fire is hungry
//   3. the System ranks a rival on Haven's ladder: no rung before it has
//      arrived, the per-track cap binds, the rungs are Haven's thresholds
//   4. a rung reached before Haven is a first (rivalFirsts); one Haven
//      already holds is not; a Haven that knows them hears of it
//   5. a rival held at National takes a Table seat first; not once Haven sat
//   6. a dominating rival above Haven that knows Haven asks tribute (the
//      tribute ask); paying moves the food; refusing, or letting it lapse,
//      feeds their warned raid resolve; one that does not know Haven asks
//      nothing
//   7. it yokes a weaker fire it knows nearby, which then pays it each week
//   8. raid deaths carry their killer (registerDeath killerId)
//   9. a raid at the treeline: the one who killed is named on the death and
//      earns the fight deed; the one who fell is the one marked dead
//  10. the game's own day runs it
//
// Run: node scripts/godpath/test-rivals.js
'use strict';
const K = require('./lib');
const T = K.reporter('test-rivals');

(async () => {
  const G = await K.load({ seed: 64301 });
  K.newRun(G);
  const S = G.state;
  const R0 = G.data.migration.rivals;
  const D = G.data.tracks.deeds;
  const ovs = (S.otherVillages || []).filter(o => o && !o.extinct);
  for (const o of ovs) if (!Array.isArray(o.roster)) G.genVillageRoster(o);
  const day = () => (S.scholar || {}).day || 0;
  const tick = () => { G.rivalsDaily(); S.scholar.day = day() + 1; };
  const adults = o => o.roster.filter(p => p && p.alive !== false && (p.age || 20) >= 16);
  // A fixed leader: the test sets who leads, the game reads it.
  const lead = (o, t) => { G.ensureFaces(o); o.faces.leaderTemper = t; };
  const fresh = () => { delete S.rivals; for (const o of ovs) { o.famine = false; o.pantryKcal = (o.population | 0) * 6000; } };

  T.section('1. their people earn their own work, at Haven\'s rates');
  fresh();
  const ov = ovs[0];
  lead(ov, 'steady');
  for (const o of ovs) if (o !== ov) lead(o, 'steady');
  ov.roster.forEach((p, i) => { p.temperament = i % 2 ? 'warm' : 'steady'; });
  tick();
  const r = G.rivalsState().v[ov.id];
  const steady = adults(ov).find(p => p.temperament === 'steady'), warm = adults(ov).find(p => p.temperament === 'warm');
  T.ok('a steady person forages: field XP of one foraging deed', r && r.xp[steady.id] && r.xp[steady.id].field === D.foraging.n && !r.xp[steady.id].craft, JSON.stringify(r && r.xp[steady.id]));
  T.ok('a warm person cooks: craft XP of one cooking deed', r && r.xp[warm.id] && r.xp[warm.id].craft === D.cooking.n, JSON.stringify(r && r.xp[warm.id]));
  T.ok('the work table is the data (rivals.work)', R0.work.steady === 'foraging' && R0.work.warm === 'cooking');
  R0.deedsPerDay = 5;
  tick();
  T.ok('no more than the deed\'s own per-day cap (cooking perDay 1)', r.xp[warm.id].craft === 2 * D.cooking.n, String(r.xp[warm.id].craft));
  R0.deedsPerDay = 1;
  ov.famine = true;
  const before = r.xp[warm.id].field || 0;
  tick();
  T.ok('a fire in famine forages, whoever they are', (r.xp[warm.id].field || 0) === before + D.foraging.n);
  ov.famine = false;

  T.section('2. the road is the leader\'s');
  lead(ov, 'steady');
  T.ok('a steady leader leads toward cooperation', G.rivalRoad(ov).road === 'cooperation');
  lead(ov, 'hotheaded');
  T.ok('a hotheaded leader leads toward domination', G.rivalRoad(ov).road === 'domination', G.rivalRoad(ov).why);
  ov.famine = true;
  T.ok('hungry and led by the bold: chaos', G.rivalRoad(ov).road === 'chaos');
  ov.famine = false;
  lead(ov, 'hotheaded');
  ov.roster.forEach(p => { p.temperament = 'bold'; });
  tick();
  T.ok('under domination the boldest drill (patrol, combat XP)', (r.xp[adults(ov)[0].id].combat || 0) === D.patrol.n && r.road === 'domination');
  T.ok('CONTROL: the same people under cooperation hunt (field), not drill', G.rivalWork(ov, adults(ov)[0], 'cooperation') === 'hunting');

  T.section('3. ranked on Haven\'s ladder');
  fresh();
  const L = G.ladderCfg();
  S.systemArrived = false;
  const big = {}; for (const p of adults(ov)) big[p.id] = { field: 1000, craft: 1000, social: 0, combat: 1000, strange: 0 };
  G._rivalOf(ov).xp = big;
  T.ok('no rung before the System arrives', G.rivalLadder(ov).stage === 0);
  S.systemArrived = true;
  const full = G.rivalLadder(ov);
  T.ok('with the work done, the rungs are Haven\'s thresholds', full.stage === 3 && L.thresholds[2] === 96, JSON.stringify(full.tracks));
  const one = {}; for (const p of adults(ov)) one[p.id] = { field: 1000 };
  G._rivalOf(ov).xp = one;
  const capped = G.rivalLadder(ov);
  T.ok('the per-track cap binds: one track alone takes no rung', capped.stage === 0 && capped.tracks.forage > L.thresholds[2], JSON.stringify(capped.tracks));
  T.ok('the dead count for nothing', (() => { const p = adults(ov)[0]; p.alive = false; const x = G.rivalLadder(ov).xp.field; p.alive = true; return x === G.rivalLadder(ov).xp.field - 1000; })());

  T.section('4. a rung before Haven is a first');
  fresh();
  S.systemArrived = true;
  const said = K.captureSays(G);
  // Village Standing (30) and no more: 16 Forage + 16 Craft points.
  const rung1 = o => { const n = adults(o).length, x = {}; for (const p of adults(o)) x[p.id] = { field: Math.ceil(16 * 12 / n), craft: Math.ceil(16 * 12 / n) }; return x; };
  const xp1 = rung1(ov);
  G._rivalOf(ov).xp = xp1;
  const hp = G.ladderPeakStage;
  G.ladderPeakStage = () => 0;
  G.knowsVillage = (function (k) { return function (o) { return o === ov ? true : k.call(this, o); }; })(G.knowsVillage);
  tick();
  let F = G.rivalFirsts();
  T.ok('rival reaches Village Standing before Haven: a rung first', F.length === 1 && F[0].village === ov.id && F[0].what === 'rung' && F[0].stage === 1 && typeof F[0].day === 'number', JSON.stringify(F));
  T.ok('Haven, knowing them, hears it on the road', said.some(t => /ranked .* before Haven/.test(String(t))));
  F[0].village = 'tamper';
  T.ok('rivalFirsts hands out copies', G.rivalFirsts()[0].village === ov.id);
  const ov2 = ovs[1];
  const xp2 = rung1(ov2);
  G._rivalOf(ov2).xp = xp2;
  tick();
  T.ok('a second fire to the same rung is not first', G.rivalFirsts().length === 1);
  fresh();
  G._rivalOf(ov).xp = xp1;
  G.ladderPeakStage = () => 1;
  tick();
  T.ok('CONTROL: a rung Haven already holds is no first', G.rivalFirsts().length === 0 && G.rivalsState().v[ov.id].peak === 1);

  T.section('5. a Table seat first');
  // The seat follows the lesser seat's wave bar (the lead, 2026-12-28): no
  // rival seat before wave 5 has arrived in the world (unlockedWave).
  let topWave = 5;
  const uw0 = G.unlockedWave;
  G.unlockedWave = () => topWave;
  fresh();
  G.ladderPeakStage = () => 0;
  G._rivalOf(ov).xp = big;
  for (let i = 0; i <= R0.seatDays; i++) tick();
  F = G.rivalFirsts();
  T.ok('held at National for seatDays while Haven has not sat, wave 5 in the world: a seat', F.some(f => f.what === 'seat' && f.village === ov.id), JSON.stringify(F));
  topWave = 4;
  fresh();
  G._rivalOf(ov).xp = big;
  for (let i = 0; i <= R0.seatDays + 10; i++) tick();
  T.ok('held at National well past seatDays, but wave 5 not yet in the world: no seat', !G.rivalFirsts().some(f => f.what === 'seat') && !G.rivalsState().v[ov.id].seat, JSON.stringify(G.rivalFirsts()));
  const R1 = G.data.migration.rivals, sw = R1.seatWave;
  R1.seatWave = 0;
  fresh();
  G._rivalOf(ov).xp = big;
  for (let i = 0; i <= R0.seatDays; i++) tick();
  T.ok('CONTROL: with no wave bar (the old rule) the same rival is seated at seatDays', G.rivalFirsts().some(f => f.what === 'seat'));
  R1.seatWave = sw;
  topWave = 4;
  fresh();
  G._rivalOf(ov).xp = big;
  for (let i = 0; i <= R0.seatDays + 3; i++) tick();
  const heldBefore = G.rivalFirsts().some(f => f.what === 'seat');
  topWave = 5;
  tick();
  T.ok('the day wave 5 arrives, a rival long held at National is seated', !heldBefore && G.rivalFirsts().some(f => f.what === 'seat' && f.village === ov.id), JSON.stringify(G.rivalFirsts()));
  fresh();
  G._rivalOf(ov).xp = big;
  G.progState().tableDone = true;
  for (let i = 0; i <= R0.seatDays; i++) tick();
  T.ok('CONTROL: once Haven has sat, no seat first', !G.rivalFirsts().some(f => f.what === 'seat'));
  G.progState().tableDone = false;
  // No spoilers: until Haven's Table is set, the news does not name one.
  const seatNews = (set) => {
    fresh(); G._rivalOf(ov).xp = big; G.progState().tableAnnounced = set;
    const said = [], n0 = G.sayHavenNews, k0 = G.knowsVillage;
    G.sayHavenNews = m => { said.push(String(m)); }; G.knowsVillage = () => true;
    try { for (let i = 0; i <= R0.seatDays; i++) tick(); } finally { G.sayHavenNews = n0; G.knowsVillage = k0; G.progState().tableAnnounced = false; }
    return said.filter(m => m.includes('taken a seat') || m.includes('raised above'));
  };
  const unset = seatNews(false), known = seatNews(true);
  T.ok('before Haven knows of the Table, the news names neither table nor seat', unset.length === 1 && !/table|seat/i.test(unset[0]), JSON.stringify(unset));
  T.ok('CONTROL: once it is set, the news says so', known.length === 1 && /a seat at the Table/.test(known[0]), JSON.stringify(known));
  G.unlockedWave = uw0;

  T.section('6. tribute');
  fresh();
  G._rivalOf(ov).xp = big;
  lead(ov, 'hotheaded');
  const kvv = G.villageKnowsVillage;
  let knowsHaven = true;
  G.villageKnowsVillage = function (a, b) { if (a === ov.id && b === 'haven') return knowsHaven; return kvv.call(this, a, b); };
  knowsHaven = false;
  tick();
  T.ok('CONTROL: a rival that does not know Haven asks nothing', G.rivalDemands().length === 0);
  knowsHaven = true;
  tick();
  let q = G.rivalDemands()[0];
  T.ok('a dominating rival above Haven asks tribute for each of its people', q && q.villageId === ov.id && q.kcal === R0.tributePerHead * adults(ov).length, JSON.stringify(q));
  const ask = (G.havenAsks() || []).find(a => a.id === 'tribute:' + ov.id);
  T.ok('Haven is asked (the tribute ask), pay or refuse', ask && ask.choices.map(c => c.id).join() === 'pay,refuse');
  G.state.village.pantry = [{ id: 'test_food', kcalEach: 1000, units: 50, spoilDay: 999 }];
  const theirs0 = ov.pantryKcal;
  const paid = G.havenAnswer('tribute:' + ov.id, 'pay');
  T.ok('paying moves the food to them', paid.ok && ov.pantryKcal - theirs0 === q.kcal, JSON.stringify(paid));
  const RS = G.raidState();
  RS.villages[ov.id] = { intent: 0, stage: 0, stageDay: 0, lastRaid: -999 };
  for (let i = 0; i < R0.tributeDays; i++) tick();
  q = G.rivalDemands()[0];
  T.ok('a week on, they ask again', q && q.day > paid.result.day ? true : !!q);
  G.answerRivalDemand(ov.id, 'refuse');
  T.ok('refusing feeds their warned raid resolve (raidSources intent)', RS.villages[ov.id].intent >= R0.refuseIntent - 1e-9, String(RS.villages[ov.id].intent));
  T.ok('a refusal is no raid at once', RS.villages[ov.id].stage === 0);
  RS.villages[ov.id].intent = 0;
  for (let i = 0; i < R0.tributeDays; i++) tick();
  T.ok('asked again', G.rivalDemands().length === 1);
  for (let i = 0; i <= R0.answerDays + 1; i++) tick();
  T.ok('unanswered, it lapses into a refusal', RS.villages[ov.id].intent > 0 && G.rivalsState().log.some(l => l.kind === 'tribute-refused'));
  fresh();
  G._rivalOf(ov).xp = big;
  lead(ov, 'steady');
  tick();
  T.ok('CONTROL: led toward cooperation, no tribute', G.rivalDemands().length === 0);
  G.villageKnowsVillage = kvv;

  T.section('7. yokes');
  fresh();
  lead(ov, 'hotheaded');
  G._rivalOf(ov).xp = big;
  const weak = ovs.find(o => o !== ov);
  weak.population = Math.min(weak.population, (ov.population | 0) - 1);
  weak.x = ov.x; weak.y = ov.y;
  for (const o of ovs) if (o !== ov && o !== weak) { o.x = 0; o.y = 0; if (ov.x < R0.yokeReach + 1) { o.x = 8; o.y = 8; } }
  G.villageKnowsVillage = function (a, b) { if (a === ov.id && b === weak.id) return true; return kvv.call(this, a, b); };
  tick();
  T.ok('a dominating rival yokes a weaker fire it knows nearby', G.rivalsState().v[weak.id].yoked && G.rivalsState().v[weak.id].yoked.by === ov.id);
  weak.pantryKcal = 10000;
  const m0 = ov.pantryKcal;
  for (let i = 0; i < 7; i++) tick();
  T.ok('a yoked fire sends its master a share of its stores each week', ov.pantryKcal > m0 && G.rivalsState().log.some(l => l.kind === 'yoke-paid' && l.village === weak.id));
  fresh();
  lead(ov, 'hotheaded');
  G._rivalOf(ov).xp = big;
  G.villageKnowsVillage = kvv;
  G.villageKnowsVillage = function (a, b) { if (a === ov.id && b === weak.id) return false; return kvv.call(this, a, b); };
  tick();
  T.ok('CONTROL: a fire it does not know is not yoked', !G.rivalsState().v[weak.id].yoked);
  G.villageKnowsVillage = kvv;
  G.ladderPeakStage = hp;

  T.section('8. raid deaths carry their killer');
  const vid = (S.village.roster || []).find(id => id !== G.villagerId);
  G.hurtVillager(vid, 999, 'raid-defense', null, { killerId: adults(ov)[0].id });
  const corpse = (S.corpses || []).find(c => c.villagerId === vid);
  T.ok('the corpse names who killed them', corpse && corpse.killerId === adults(ov)[0].id, JSON.stringify(corpse && corpse.killerId));
  const fallen = (S.village.fallen || []).find(f => f.villagerId === vid);
  T.ok('so does the roll of the fallen', fallen && fallen.killerId === adults(ov)[0].id);
  const vid2 = (S.village.roster || []).find(id => id !== G.villagerId && id !== vid);
  G.hurtVillager(vid2, 999, 'starvation');
  const c2 = (S.corpses || []).find(c => c.villagerId === vid2);
  T.ok('CONTROL: a death with no killer names none', c2 && c2.killerId === null);

  T.section('9. a raid at the treeline');
  fresh();
  const foeA = adults(ov)[0], foeB = adults(ov)[1];
  const first = n => String(n).split(' ')[0];
  S.village.away = {};
  S.pendingRaidDefense = { villageId: ov.id, champion: first(foeA.name), raiders: [first(foeB.name)], party: [{ id: foeB.id, name: foeB.name, temperament: foeB.temperament }], demand: 2000, day: day() };
  const outs = [{ outcome: 'vDie', vTaken: 999 }, { outcome: 'vKill', vTaken: 0 }];
  const ff0 = G.fieldFight;
  let met = [];
  // The fights' outcomes are set; the settlement is sealed as fieldFight
  // seals it (AGENTS.md: already-resolved totals go through sealDamageResult).
  G.fieldFight = function (vid0, mdef) { met.push(mdef.name); const o = Object.assign({}, outs[met.length - 1] || { outcome: 'mFlee', vTaken: 0 }); return this.sealDamageResult(o, [[vid0, o.vTaken]]); };
  const dead0 = new Set((S.corpses || []).map(c => c.villagerId));
  // With the bearer at Haven a raid is fought on the board (raidFight.js,
  // test-raid-board.js); this is the line fighting it without them.
  const px0 = G.map.px; G.map.px = (S.village.px ?? 4) + 1;
  const res = G.answerRaidDefense('fight');
  G.map.px = px0; G.fieldFight = ff0;
  const killed = (S.corpses || []).find(c => !dead0.has(c.villagerId) && c.cause === 'raid-defense');
  T.ok('the champion, found on their roster by name, is named as the killer', killed && killed.killerId === foeA.id, JSON.stringify({ res, met, k: killed && killed.killerId }));
  T.ok('their killer earns the fight deed (fight_won, Haven\'s rate)', ((G.rivalsState().v[ov.id].xp[foeA.id] || {}).combat || 0) === D.fight_won.n);
  T.ok('the one Haven felled is the one marked dead', foeB.alive === false && foeA.alive !== false);

  T.section('10. the game\'s own day runs it');
  const orig = G.rivalsDaily;
  let ran = 0;
  G.rivalsDaily = function () { ran++; return orig.apply(this, arguments); };
  await K.quietDay ? K.quietDay(G) : G.endDay();
  G.rivalsDaily = orig;
  T.ok('endDay runs rivalsDaily once', ran === 1, String(ran));

  T.done();
})().catch(e => { console.error(e); process.exit(1); });
