// test-foreign-wood.js — (c) step 1b: a foreign fire cuts and burns wood by
// Haven's own rule (the lead 2026-12-29: "one shared weighing function,
// lifted unchanged from objPick and havenWork, called by both sides").
//
// Proves, on the shared kit:
//   1. hearthBurnFor is Haven's hearth: havenHearthBurn reads through it
//   2. woodJobsFor is havenUpkeepDay's wood rule: logs short of keep days,
//      in worker-days at the cut's midpoint
//   3. a foreign fire short of wood sends fit hands to cut (at most
//      maxShare), and a cutter makes no food trip or water run that day;
//      CONTROL: with wood laid in nobody cuts
//   4. a foreign cutter has their own edge, never Haven's stash
//   5. their hearth burns its logs; short, a night that freezes hurts each
//      of them by fire.coldHurt with the 1 HP floor; CONTROL: a mild night
//      does not
//   6. Haven's cold night goes through the same hearthColdNight
//
// Run: node scripts/godpath/test-foreign-wood.js
'use strict';
const K = require('./lib');
const T = K.reporter('test-foreign-wood');

(async () => {
  const G = await K.load({ seed: 64463 });
  K.newRun(G);
  const S = G.state;
  const ovs = (S.otherVillages || []).filter(o => o && !o.extinct);
  for (const o of ovs) G._villageEnsure(o);
  const A = ovs.find(o => o.roster.filter(p => p.alive !== false && (p.age | 0) >= 16).length >= 6) || ovs[0];
  const living = o => o.roster.filter(p => p.alive !== false);
  const grown = o => living(o).filter(p => (p.age | 0) >= 16);
  const hp = p => p.health ?? 100;
  const fire = ((G.data.havenWork || {}).fire) || {};
  const day = (S.scholar.day | 0);

  T.section('1. one hearth rule');
  {
    const n = G.npcIds().length, tend = G.magicHearth ? G.magicHearth().mult : 1;
    T.ok('havenHearthBurn is hearthBurnFor at Haven\'s people', Math.abs(G.havenHearthBurn(day).logs - G.hearthBurnFor(n, day, tend).logs) < 1e-12);
    T.ok('one hearth for every seatsPerHearth people', G.hearthBurnFor(fire.seatsPerHearth || 12, day).hearths === 1 && G.hearthBurnFor((fire.seatsPerHearth || 12) + 1, day).hearths === 2);
  }

  T.section('2. one wood rule');
  {
    const a = G.woodJobsFor(2, 0, 0, 3), b = G.woodJobsFor(2, 0, 6, 3), c = G.woodJobsFor(2, 4, 0, 3);
    T.ok('2 logs a day, 3 days kept, none in the pile: 6 logs, one worker-day', a.want === 6 && a.jobs === 1, JSON.stringify(a));
    T.ok('CONTROL: the pile holds the 3 days: nothing owed', b.want === 0 && b.jobs === 0, JSON.stringify(b));
    T.ok('the boiling\'s wood is owed too: 10 logs, one worker-day at the 13-log midpoint', c.want === 10 && c.jobs === 1, JSON.stringify(c));
  }

  // One foreign day with spies: who cut, who weighed food or water, and the wood.
  const live = (o, opts) => {
    const d0 = o.day, wood0 = o.wood, nf = G.nightFreezes;
    o.wood = opts.wood; o.water = { clean: o.waterCapL || 40, dirty: 0 }; o.hearth = { cold: false, owed: 0 };
    for (const p of living(o)) p.health = opts.health != null ? opts.health : 100;
    let cuts = 0, picks = 0;
    const hc = G.havenCutLogs, td = G.vbrainTop3Draw;
    G.havenCutLogs = function (id, parts, eff, village) { if (village === o) cuts++; return hc.apply(this, arguments); };
    G.vbrainTop3Draw = function () { picks++; return td.apply(this, arguments); };
    if (opts.freeze != null) G.nightFreezes = () => opts.freeze;
    // the day's mending or famine (famineBodyDay) is held still, so the
    // only hurt read here is the night's cold
    const fb = G.famineBodyDay;
    G.famineBodyDay = function () {};
    const hb = G.hearthColdNight;
    try { G._villageSeeded(o, 'test:' + JSON.stringify(opts), () => G.simVillageDay(o)); }
    finally { G.havenCutLogs = hc; G.vbrainTop3Draw = td; G.nightFreezes = nf; G.hearthColdNight = hb; G.famineBodyDay = fb; o.day = d0; }
    const out = { cuts, picks, wood: o.wood, cold: o.hearth.cold, hp: living(o).map(hp) };
    o.wood = wood0;
    return out;
  };

  T.section('3. the wood comes first');
  {
    const n = grown(A).length;
    const s = live(A, { wood: 0, freeze: false });
    T.ok('short of wood, fit hands go to cut, at most half of them', s.cuts > 0 && s.cuts <= Math.floor(n * 0.5), JSON.stringify({ cuts: s.cuts, grown: n }));
    T.ok('a cutter makes no food trip or water run that day', s.picks <= n - s.cuts, JSON.stringify({ picks: s.picks, grown: n, cuts: s.cuts }));
    T.ok('and the pile holds what they cut, less the night\'s fire', s.wood > 0 && !s.cold, JSON.stringify(s));
    const w = live(A, { wood: 500, freeze: false });
    T.ok('CONTROL: with wood laid in, nobody cuts', w.cuts === 0, JSON.stringify(w));
  }

  T.section('4. their own edge');
  {
    const p = grown(A)[0];
    const st = G.stashState;
    G.stashState = function () { const s0 = st.apply(this, arguments) || {}; return Object.assign({}, s0, { tools: [{ itemId: (G.data.items.find(i => i.tool && i.tool.woodcut === 'fell') || {}).id, units: 1 }] }); };
    let haven, theirs;
    try { haven = G.havenCutTool(p.id).tier; theirs = G.havenCutTool(p.id, A).tier; } finally { G.stashState = st; }
    T.ok('Haven\'s stash axe is never a foreign cutter\'s', theirs !== 'fell', JSON.stringify({ haven, theirs }));
    T.ok('CONTROL: read as Haven\'s, the stash axe counts', haven === 'fell', JSON.stringify({ haven }));
  }

  T.section('5. a cold hearth');
  {
    const c = live(A, { wood: 0, health: 30, freeze: true });
    T.ok('no fit hand and no wood: the hearth goes cold', c.cuts === 0 && c.cold, JSON.stringify(c));
    T.ok('a freezing night costs each of them coldHurt', c.hp.every(h => h === 30 - (fire.coldHurt || 3)), JSON.stringify(c.hp));
    const m = live(A, { wood: 0, health: 30, freeze: false });
    T.ok('CONTROL: a mild night does not hurt', m.cold && m.hp.every(h => h === 30), JSON.stringify(m.hp));
    const f = live(A, { wood: 0, health: 2, freeze: true });
    T.ok('the 1 HP floor holds', f.hp.every(h => h === 1), JSON.stringify(f.hp));
  }

  T.section('6. Haven\'s cold night is the same rule');
  {
    const id = G.npcIds()[0], v = S.village; v.health = v.health || {}; v.health[id] = 50;
    const nf = G.nightFreezes;
    let hit;
    try { G.nightFreezes = () => true; hit = G.hearthColdNight([id], day); } finally { G.nightFreezes = nf; }
    T.ok('Haven\'s person loses coldHurt on a freezing night', hit === true && (v.health[id] ?? 100) === 50 - (fire.coldHurt || 3), v.health[id]);
  }
  T.done();
})().catch(e => { console.error(e && e.stack || e); process.exit(1); });
