// test-foreign-chores.js — (c) step 3: a foreign fire keeps its own upkeep
// (mending, the water carriers, the cistern) by Haven's own rule (the lead
// 2026-12-29: "Cistern growth belongs to step 3 (building chores)"; "one
// shared weighing function, lifted unchanged from objPick and havenWork,
// called by both sides").
//
// Proves, on the shared kit:
//   1. upkeepJobsFor is havenUpkeepDay's job list: wood first when short or
//      cold, a day's mending once a day's worth has worn, the next carrier
//      and the cistern only when the fire is fed; CONTROLS for each
//   2. Haven's own day plans through upkeepJobsFor and wears through
//      upkeepWearDay (spied), and Haven's hunger is fireHungerLevel
//   3. a fed foreign fire too small for its cistern works it, and after
//      the stage's days it holds stageL more; CONTROL: a hungry fire does
//      not touch it
//   4. a fire big enough for a yoke builds one from its own wood
//   5. a foreign fire's tools wear by the upkeep curve, and a mender takes
//      the wear down; CONTROL: no mending is owed with no wear
//   6. an upkeep worker makes no food trip or water run that day
//
// Run: node scripts/godpath/test-foreign-chores.js
'use strict';
const K = require('./lib');
const T = K.reporter('test-foreign-chores');

(async () => {
  const G = await K.load({ seed: 64529 });
  K.newRun(G);
  const S = G.state;
  const hw = G.data.havenWork || {};
  const cis = hw.cistern || {}, mend = hw.mend || {}, kit = hw.kit || {};
  const ovs = (S.otherVillages || []).filter(o => o && !o.extinct);
  for (const o of ovs) G._villageEnsure(o);
  const living = o => o.roster.filter(p => p.alive !== false);
  const grown = o => living(o).filter(p => (p.age | 0) >= 16);
  const A = ovs.slice().sort((a, b) => grown(b).length - grown(a).length)[0];
  const base = G.havenUpkeepBase();

  T.section('1. one upkeep job list');
  {
    const f = { woodJobs: 1, wear: 0, living: 10, extra: 4, woodFirst: false, hungry: false, kit: 'buckets', cap: 40 };
    const a = G.upkeepJobsFor(f);
    T.ok('fed, worn nothing, wood owed: the wood, the yoke, the cistern', JSON.stringify(a.jobs) === '["wood","kit","cistern"]' && a.kitNext === 'yoke', JSON.stringify(a.jobs));
    const b = G.upkeepJobsFor(Object.assign({}, f, { wear: (mend.perWorkerDay || 14) * 2 }));
    T.ok('two days of wear: two days of mending, ahead of the wood', JSON.stringify(b.jobs) === '["mend","mend","wood","kit","cistern"]', JSON.stringify(b.jobs));
    const c = G.upkeepJobsFor(Object.assign({}, f, { wear: (mend.perWorkerDay || 14) * 2, woodFirst: true }));
    T.ok('short of wood or cold: the wood goes ahead of the mending', JSON.stringify(c.jobs) === '["wood","mend","mend","kit","cistern"]', JSON.stringify(c.jobs));
    const d = G.upkeepJobsFor(Object.assign({}, f, { hungry: true }));
    T.ok('CONTROL: a hungry fire leaves the carrier and the cistern', JSON.stringify(d.jobs) === '["wood"]', JSON.stringify(d.jobs));
    const e = G.upkeepJobsFor(Object.assign({}, f, { cap: 2 * 10 * (cis.targetDays || 3) }));
    T.ok('CONTROL: a cistern that holds targetDays is not worked', !e.jobs.includes('cistern'), JSON.stringify(e.jobs));
    const g = G.upkeepJobsFor(Object.assign({}, f, { living: (kit.yoke || {}).minPeople - 1 }));
    T.ok('CONTROL: a fire smaller than the yoke\'s minPeople builds none', !g.jobs.includes('kit'), JSON.stringify(g.jobs));
    const h = G.upkeepJobsFor(Object.assign({}, f, { wear: 11, living: 10 }));
    T.ok('wear past slackPerHead a head, short of a day: one mending', h.mendJobs === 1, JSON.stringify(h));
  }

  T.section('2. Haven plans through the same rule');
  {
    const day = S.scholar.day | 0;
    let plans = 0, wears = 0, wornBy = null;
    const uj = G.upkeepJobsFor, uw = G.upkeepWearDay;
    G.upkeepJobsFor = function () { plans++; return uj.apply(this, arguments); };
    G.upkeepWearDay = function (hwH, n) { wears++; wornBy = n; return uw.apply(this, arguments); };
    try { G.havenUpkeepDay(day); } finally { G.upkeepJobsFor = uj; G.upkeepWearDay = uw; }
    T.ok('havenUpkeepDay plans through upkeepJobsFor and wears through upkeepWearDay', plans === 1 && wears === 1, JSON.stringify({ plans, wears }));
    T.ok('Haven wears by its own people', wornBy === G.npcIds().length, JSON.stringify({ wornBy, n: G.npcIds().length }));
    const v = S.village;
    const pk = (v.pantry || []).reduce((t, i) => t + (i.kcalEach || 0) * (i.units || 0), 0);
    const hist = (v.eatHistory || []).filter(x => x > 0).slice(-3);
    const perDay = hist.length ? hist.reduce((a, b) => a + b, 0) / hist.length : Math.max(1, (v.roster || []).length) * 2000;
    T.ok('Haven\'s hunger is fireHungerLevel on its own pantry', G.havenHungerLevel() === G.fireHungerLevel(pk, perDay, v.hungryDays || 0));
    T.ok('fireHungerLevel: below lowDays of eating is low; CONTROL: a full store is fed', G.fireHungerLevel(1000, 2000, 0) > 0 && G.fireHungerLevel(1e6, 2000, 0) === 0);
  }

  // One foreign day with spies: the upkeep jobs worked, and who weighed food or water.
  const live = (o, opts) => {
    const d0 = o.day;
    o.wood = opts.wood; o.water = { clean: o.waterCapL || 40, dirty: 0 }; o.hearth = { cold: false, owed: 0 };
    if (opts.pantry != null) o.pantryKcal = opts.pantry;
    for (const p of living(o)) p.health = 100;
    const jobs = [];
    let picks = 0;
    const bj = G.upkeepBookJob, td = G.vbrainTop3Draw, fb = G.famineBodyDay, nf = G.nightFreezes;
    G.upkeepBookJob = function (job, id, books) { if (books === o) jobs.push(job); return bj.apply(this, arguments); };
    G.vbrainTop3Draw = function () { picks++; return td.apply(this, arguments); };
    G.famineBodyDay = function () {};
    G.nightFreezes = () => false;
    try { G._villageSeeded(o, 'test:' + JSON.stringify(opts), () => G.simVillageDay(o)); }
    finally { G.upkeepBookJob = bj; G.vbrainTop3Draw = td; G.famineBodyDay = fb; G.nightFreezes = nf; o.day = d0; }
    return { jobs, picks };
  };
  const fed = n => n * 2000 * 10;

  T.section('3. the cistern grows');
  {
    const n = living(A).length;
    T.ok('the test fire is bigger than the upkeep base, with fit hands', n > base && grown(A).length >= 2, JSON.stringify({ n, base, grown: grown(A).length }));
    A.waterCapL = 40; A.stone = 0; A.havenWork = { wear: 0 };
    let worked = 0;
    for (let i = 0; i < (cis.stageWorkNoStone || 3); i++) worked += live(A, { wood: 500, pantry: fed(n) }).jobs.filter(j => j === 'cistern').length;
    T.ok('fed, and a full cistern under targetDays: they work it, a day a day', worked === (cis.stageWorkNoStone || 3), JSON.stringify({ worked }));
    T.ok('after the stage\'s days without stone it holds stageL more', A.waterCapL === 40 + (cis.stageL || 120), JSON.stringify({ cap: A.waterCapL }));
    T.ok('and their cistern room reads it', G.cisternRoomL(A) === A.waterCapL - (A.water.clean || 0) - (A.water.dirty || 0));
    A.waterCapL = 40; A.havenWork = { wear: 0 };
    const h = live(A, { wood: 500, pantry: 0 });
    T.ok('CONTROL: a hungry fire leaves its cistern', !h.jobs.includes('cistern') && !h.jobs.includes('kit') && A.waterCapL === 40, JSON.stringify(h.jobs));
  }

  T.section('4. the yoke');
  {
    const n = living(A).length, minP = (kit.yoke || {}).minPeople || 8;
    if (n >= minP) {
      A.waterKit = 'buckets'; A.havenWork = { wear: 0 };
      const r = live(A, { wood: 500, pantry: fed(n) });
      T.ok('a fire of minPeople builds its yoke from its own wood', r.jobs.includes('kit') && A.waterKit === 'yoke' && G.waterKit(A) === 'yoke', JSON.stringify({ jobs: r.jobs, kit: A.waterKit }));
      T.ok('and its water runs carry the yoke\'s load', G.waterCarryL(grown(A)[0].id, 1, A) >= (kit.yoke.carry || [18])[0] * 0.5);
    } else T.ok('the test fire is big enough for a yoke', false, JSON.stringify({ n, minP }));
  }

  T.section('5. wear and mending');
  {
    const n = living(A).length;
    const hwA = { wear: 0 };
    const sc = G.upkeepScale;
    G.upkeepScale = () => 1;
    let add;
    try { add = G.upkeepWearDay(hwA, n, A.day); } finally { G.upkeepScale = sc; }
    T.ok('a day wears their tools by the heads above the upkeep base', Math.abs(add - (n - base) * (mend.wearPerHead || 1) * G.havenWeatherWear()) < 1e-9 && hwA.wear === add, JSON.stringify({ add, n, base }));
    A.havenWork = { wear: 0 };
    G.upkeepScale = () => 1;
    try { live(A, { wood: 500, pantry: fed(n) }); } finally { G.upkeepScale = sc; }
    T.ok('their own day wears their tools so', Math.abs(A.havenWork.wear - add) < 1e-9, JSON.stringify({ wear: A.havenWork.wear, add }));
    A.havenWork = { wear: (mend.perWorkerDay || 14) * 2 };
    const w0 = A.havenWork.wear;
    const r = live(A, { wood: 500, pantry: fed(n) });
    T.ok('two days of wear: two menders, and the wear comes down', r.jobs.filter(j => j === 'mend').length === 2 && A.havenWork.wear < w0, JSON.stringify({ jobs: r.jobs, wear: A.havenWork.wear }));
    A.havenWork = { wear: 0 };
    const c = live(A, { wood: 500, pantry: fed(n) });
    T.ok('CONTROL: with no wear nobody mends', !c.jobs.includes('mend'), JSON.stringify(c.jobs));
  }

  T.section('6. an upkeep worker\'s day is the fire\'s');
  {
    const n = grown(A).length;
    A.waterCapL = 40; A.waterKit = 'buckets'; A.havenWork = { wear: (mend.perWorkerDay || 14) };
    const r = live(A, { wood: 500, pantry: fed(living(A).length) });
    T.ok('upkeep workers at most half the hands', r.jobs.length > 0 && r.jobs.length <= Math.max(1, Math.floor(n * (hw.maxShare || 0.5))), JSON.stringify({ jobs: r.jobs, n }));
    T.ok('they make no food trip or water run', r.picks <= n - r.jobs.length, JSON.stringify({ picks: r.picks, n, jobs: r.jobs.length }));
  }

  T.done();
})().catch(e => { console.error(e); process.exit(1); });
