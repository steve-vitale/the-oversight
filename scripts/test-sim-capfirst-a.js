// test-sim-capfirst-a.js — proof for capstone-first inside
// WAITFULL wait (arm sim-capfirst-a). Flags both legs, off
// zero-read/zero-ctx, delivery fixtures (payable-during-wait,
// hopeless/bound/deterioration no-delivery, deed-ok unchanged,
// already-delivered, scholar-split, charter price 0,
// startLiving accounting, refusal+retry), analyzer +
// pilot/verdict bars per clause, overwrite refusal.
// BEFORE+AFTER corpus.
'use strict';
const path = require('path');
const fs = require('fs');
const assert = require('assert');
const { spawnSync } = require('child_process');
const AN = require(path.join(__dirname, 'capfirst-analyze-20261205'));
const DRV = require(path.join(__dirname, 'capfirst-driver-20261205'));
const POL = require(path.join(__dirname, 'policies', 'competent'));
let pass = 0;
function ok(n, f) { f(); pass++; console.log('ok ' + pass + ' - ' + n); }

ok('flags control: WAITFULL=1 CAPFIRST=0 explicit, substrate pinned', () => {
  DRV.setFlags('control');
  assert.strictEqual(process.env.WAITFULL, '1');
  assert.strictEqual(process.env.CAPFIRST, '0');
  assert.strictEqual(process.env.SITVERB, '1');
  assert.strictEqual(process.env.COURT_ANSWER, '1');
  assert.strictEqual(process.env.COURT_SHAPE, 'host');
  assert.strictEqual(process.env.COUNTER_ANSWER, '1');
  assert.strictEqual(process.env.COMPETENT_TALK, '1');
  assert.strictEqual(process.env.PARTYSTART, '1');
  assert.strictEqual(process.env.TIERSTRIKE, '1');
  assert.strictEqual(process.env.RAISER_SEAT, undefined);
  assert.strictEqual(process.env.ANSWERMAIL_DRIVE, undefined);
  assert.strictEqual(process.env.DOORCHOICE, undefined);
  assert.strictEqual(process.env.DOORTIE, undefined);
  assert.strictEqual(process.env.FLEESTAY, undefined);
});
ok('flags armed: WAITFULL=1 CAPFIRST=1, substrate identical', () => {
  DRV.setFlags('armed');
  assert.strictEqual(process.env.WAITFULL, '1');
  assert.strictEqual(process.env.CAPFIRST, '1');
  assert.strictEqual(process.env.SITVERB, '1');
  assert.strictEqual(process.env.COURT_SHAPE, 'host');
});
ok('seeds are prereg band 157101-157116', () => {
  assert.deepStrictEqual(AN.SEEDS, [157101,157102,157103,157104,157105,157106,157107,157108,
    157109,157110,157111,157112,157113,157114,157115,157116]);
});
ok('capFirstOn: only =1 arms', () => {
  delete process.env.CAPFIRST; assert.strictEqual(POL.capFirstOn(), false);
  process.env.CAPFIRST = '0'; assert.strictEqual(POL.capFirstOn(), false);
  process.env.CAPFIRST = 'yes'; assert.strictEqual(POL.capFirstOn(), false);
  process.env.CAPFIRST = '1'; assert.strictEqual(POL.capFirstOn(), true);
  process.env.CAPFIRST = '0';
});

// ---- verb fixtures ----
// Closable modal village: w5 short-2, all else met, ladder
// peak 3, tribute payable. D = 2. Deed NOT ok.
function fakeGame(mut) {
  const calls = [];
  const roster = ['me','a','b','c','d','e','f','g','h'];
  const G = { over: false, villagerId: 'me', tbfight: null,
    state: { scholar: { day: 90, tableChoices: null, hp: 100, maxHp: 100 },
      village: { roster, pantry: [{ kcalEach: 1000, units: 10 }] } },
    getPerson: id => ({ dead: false }),
    progState: () => ({ tableDone: false }),
    tablePreview: () => { calls.push('preview'); return { seat: 'lesser', ready: true,
      ladder: { peakStage: 3, counted: 66, capstone: null } }; },
    tableTakeSeat: () => { calls.push('sit'); return { ok: true }; },
    deedGateReady: () => { calls.push('deed'); return { ok: false, waves: false,
      contests: true, crises: true, scale: true, stageOk: true, foodDeeds: true,
      w1: 16, w2: 12, w3: 4, w4: 4, w5: 0, contestsN: 8, crisesN: 5, rank: 'national' }; },
    ladderCapstoneDelivered: () => null,
    ladderCapstoneReady: k => { calls.push('ready:' + k);
      return k === 'military_tribute' ? { ready: true, payable: 2 } : { ready: false }; },
    ladderDeliverCapstone: k => { calls.push('deliver:' + k); return { ok: true, kind: k }; },
    chooseTableOption: id => { calls.push('choose:' + id);
      G.state.scholar.tableChoices = null; },
    _calls: calls };
  if (mut) mut(G, calls);
  return G;
}
function arm() { process.env.WAITFULL = '1'; process.env.SITVERB = '1'; process.env.CAPFIRST = '1'; }

ok('OFF (unset and =0): zero capfirst reads/ctx, exact WAITFULL sequence', () => {
  for (const v of [null, '0']) {
    process.env.WAITFULL = '1'; process.env.SITVERB = '1';
    if (v === null) delete process.env.CAPFIRST; else process.env.CAPFIRST = v;
    const G = fakeGame(); const ctx = {};
    assert.strictEqual(POL.takeSeatVerb(G, ctx), 'waiting');
    // preview, deliver-first deed, wait deed + capstone-ready
    // reads inside distance (tribute ready stops the loop);
    // NO deliver call, no capfirst ctx.
    assert.deepStrictEqual(G._calls,
      ['preview', 'deed', 'deed', 'ready:military_tribute']);
    assert.strictEqual(ctx.capfirstAttempts, undefined);
    assert.strictEqual(ctx.capfirstDelivered, undefined);
    assert.strictEqual(ctx.waitfullWaitDawns, 1);
    assert.strictEqual(ctx.waitfullStartLiving, 9);
  }
});
ok('armed payable-during-wait: delivers pre-deed, keeps waiting, price accounted', () => {
  arm();
  const G = fakeGame(); const ctx = {};
  assert.strictEqual(POL.takeSeatVerb(G, ctx), 'waiting');
  assert.ok(G._calls.includes('deliver:military_tribute'));
  assert.ok(!G._calls.includes('sit'));
  assert.strictEqual(ctx.capfirstDelivered, 'military_tribute');
  assert.strictEqual(ctx.capfirstDay, 90);
  assert.strictEqual(ctx.capfirstAttempts, 1);
  // startLiving 9 set by wait decision, decremented by price 2
  assert.strictEqual(ctx.waitfullStartLiving, 7);
  assert.strictEqual(ctx.sitverbDelivered, undefined);
});
ok('armed hopeless D>3 payable: sits lesser, NO delivery wasted', () => {
  arm();
  const G = fakeGame(g => { g.deedGateReady = () => ({ ok: false, scale: false,
    stageOk: true, foodDeeds: true, w1: 9, w2: 9, w3: 9, w4: 1, w5: 0,
    contestsN: 9, crisesN: 1 }); });
  const ctx = {};
  assert.strictEqual(POL.takeSeatVerb(G, ctx), 'lesser');
  assert.ok(!G._calls.some(c => c.indexOf('deliver:') === 0));
  assert.strictEqual(ctx.capfirstAttempts, undefined);
  assert.strictEqual(ctx.waitfullEndReason, 'hopeless');
});
ok('armed bound/hard-stop/deterioration dawns: sits, NO delivery', () => {
  arm();
  let G = fakeGame(); G.state.scholar.day = 132;
  let ctx = { waitfullStartDay: 90, waitfullStartLiving: 9, waitfullWaitDawns: 42 };
  assert.strictEqual(POL.takeSeatVerb(G, ctx), 'lesser');
  assert.ok(!G._calls.some(c => c.indexOf('deliver:') === 0));
  G = fakeGame(); G.state.scholar.day = 140;
  ctx = { waitfullStartDay: 111, waitfullStartLiving: 9, waitfullWaitDawns: 20 };
  assert.strictEqual(POL.takeSeatVerb(G, ctx), 'lesser');
  assert.ok(!G._calls.some(c => c.indexOf('deliver:') === 0));
  G = fakeGame(g => { g.state.village.pantry = []; });
  ctx = {};
  assert.strictEqual(POL.takeSeatVerb(G, ctx), 'lesser');
  assert.strictEqual(ctx.waitfullEndReason, 'deterioration-pantry');
  assert.ok(!G._calls.some(c => c.indexOf('deliver:') === 0));
});
ok('deed ok + payable armed: deliver-first unchanged, sits full, no capfirst', () => {
  arm();
  let delivered = false;
  const G = fakeGame((g, calls) => {
    g.tablePreview = () => { calls.push('preview'); return {
      seat: delivered ? 'full' : 'lesser', ready: true,
      ladder: { peakStage: 3, counted: 66, capstone: delivered ? 'military_tribute' : null } }; };
    g.deedGateReady = () => { calls.push('deed'); return { ok: true }; };
    g.ladderDeliverCapstone = k => { calls.push('deliver:' + k); delivered = true;
      return { ok: true, kind: k }; };
  });
  const ctx = { waitfullWaitDawns: 10, waitfullStartDay: 90 };
  assert.strictEqual(POL.takeSeatVerb(G, ctx), 'full');
  assert.strictEqual(ctx.sitverbDelivered, 'military_tribute');
  assert.strictEqual(ctx.capfirstAttempts, undefined);
  assert.strictEqual(ctx.waitfullEndReason, 'converted-full');
});
ok('already delivered armed: waits, no second delivery', () => {
  arm();
  const G = fakeGame(g => { g.ladderCapstoneDelivered = () => 'military_tribute'; });
  const ctx = { capfirstDelivered: 'military_tribute', capfirstDay: 88 };
  assert.strictEqual(POL.takeSeatVerb(G, ctx), 'waiting');
  assert.ok(!G._calls.some(c => c.indexOf('deliver:') === 0));
});
ok('scholar-split payable<2 armed: waits, no delivery attempt', () => {
  arm();
  const G = fakeGame(g => { g.ladderCapstoneReady = k =>
    k === 'military_tribute' ? { ready: true, payable: 1 } : { ready: false }; });
  const ctx = {};
  assert.strictEqual(POL.takeSeatVerb(G, ctx), 'waiting');
  assert.ok(!G._calls.some(c => c.indexOf('deliver:') === 0));
  assert.strictEqual(ctx.capfirstAttempts, undefined);
});
ok('charter ready armed: delivers charter, price 0, baseline untouched', () => {
  arm();
  const G = fakeGame(g => { g.ladderCapstoneReady = k =>
    k === 'trade_charter' ? { ready: true } : { ready: false }; });
  const ctx = {};
  assert.strictEqual(POL.takeSeatVerb(G, ctx), 'waiting');
  assert.strictEqual(ctx.capfirstDelivered, 'trade_charter');
  assert.strictEqual(ctx.waitfullStartLiving, 9);
});
ok('refusal counted, keeps waiting, retries next dawn', () => {
  arm();
  let tries = 0;
  const G = fakeGame(g => { g.ladderDeliverCapstone = k => {
    tries++; return tries === 1 ? { ok: false, kind: k, reason: 'veterans-short' }
      : { ok: true, kind: k }; }; });
  const ctx = {};
  assert.strictEqual(POL.takeSeatVerb(G, ctx), 'waiting');
  assert.strictEqual(ctx.capfirstFailed, 1);
  assert.strictEqual(ctx.capfirstDelivered, undefined);
  G.state.scholar.day = 91;
  assert.strictEqual(POL.takeSeatVerb(G, ctx), 'waiting');
  assert.strictEqual(ctx.capfirstAttempts, 2);
  assert.strictEqual(ctx.capfirstDelivered, 'military_tribute');
  assert.strictEqual(ctx.capfirstDay, 91);
});
ok('mid-wait delivery: baseline decremented once, guard then measures deaths', () => {
  arm();
  const G = fakeGame(g => { g.ladderCapstoneReady = () => ({ ready: false }); });
  const ctx = {};
  assert.strictEqual(POL.takeSeatVerb(G, ctx), 'waiting'); // not payable yet
  assert.strictEqual(ctx.waitfullStartLiving, 9);
  G.ladderCapstoneReady = k => k === 'military_tribute'
    ? { ready: true, payable: 2 } : { ready: false };
  G.state.scholar.day = 95;
  assert.strictEqual(POL.takeSeatVerb(G, ctx), 'waiting'); // delivers
  assert.strictEqual(ctx.waitfullStartLiving, 7);
  // roster now 7 living (2 paid): no deterioration trigger
  G.state.village.roster = ['me','a','b','c','d','e','f'];
  G.ladderCapstoneDelivered = () => 'military_tribute';
  G.state.scholar.day = 96;
  assert.strictEqual(POL.takeSeatVerb(G, ctx), 'waiting');
});
ok('seat already full armed: sits at once, capfirst never read', () => {
  arm();
  const G = fakeGame((g, calls) => {
    g.tablePreview = () => { calls.push('preview');
      return { seat: 'full', ready: true, ladder: { peakStage: 3, counted: 66 } }; };
  });
  const ctx = {};
  assert.strictEqual(POL.takeSeatVerb(G, ctx), 'full');
  assert.deepStrictEqual(G._calls, ['preview', 'sit']);
  assert.strictEqual(ctx.capfirstAttempts, undefined);
});

// ---- analyzer / verdict fixtures ----
function fixture(leg, mut) {
  const j = { seed: 1, leg, days: 150, gameDays: 150, endReason: 'horizon',
    won: false, villageLost: false, maxWave: 5, tableDone: false,
    daily: [{ day: 100, scaleRank: 'national', nationalLive: true, living: 8,
      pantryKcal: 10000, deed: { ok: false }, capstone: {},
      seat: { seat: 'lesser', detail: {} },
      preview: { seat: 'lesser', ready: true, why: '', fullReady: false, doors: [] },
      pg: { tableWaiting: true, tableAnnounced: true, tableDone: false, ladderCapstone: null },
      capstoneDelivered: null }],
    calls: { tableTakeSeat: [], ladderDeliverCapstone: [], chooseTableOption: [] },
    ctx: {}, deaths: [], instrumentErrors: [] };
  if (mut) mut(j);
  return j;
}
function satWin(j, kind, day) {
  j.won = true; j.tableDone = true; j.gameDays = (day || 95) + 1; j.endReason = 'won';
  j.daily[0].pg.tableDone = true;
  j.calls.tableTakeSeat = [{ day: day || 95, args: [], ret: 'obj' }];
  j.calls.chooseTableOption = [{ day: day || 95, args: ['path:feared'], ret: null }];
  j.ctx = Object.assign({}, j.ctx, { sitverbSeatKind: kind || 'lesser',
    sitverbSeatDay: day || 95, sitverbPath: 'feared' });
}
function rows16() {
  const control = Array.from({ length: 16 }, (_, i) => AN.classifySeed(fixture('control', j => {
    j.seed = 157101 + i; if (i < 15) satWin(j, i === 0 ? 'full' : 'lesser', 90);
    if (i < 10) Object.assign(j.ctx, { waitfullWaitDawns: 20 });
  })));
  const armed = Array.from({ length: 16 }, (_, i) => AN.classifySeed(fixture('armed', j => {
    j.seed = 157101 + i;
    if (i < 15) satWin(j, i < 5 ? 'full' : 'lesser', i < 10 ? 120 : 90);
    if (i < 10) Object.assign(j.ctx, { waitfullWaitDawns: 20, waitfullStartDay: 90,
      waitfullStartDistance: 2, waitfullLastDistance: i < 5 ? 0 : 2,
      waitfullEndReason: i < 5 ? 'converted-full' : 'bound' });
    if (i < 6) Object.assign(j.ctx, { capfirstDelivered: 'military_tribute',
      capfirstDay: 95, capfirstAttempts: 1 });
  })));
  return [control, armed];
}
ok('classify: capfirst fields, vp excludes monsters', () => {
  const r = AN.classifySeed(fixture('armed', j => {
    j.ctx = { waitfullWaitDawns: 12, capfirstDelivered: 'military_tribute',
      capfirstDay: 93, capfirstAttempts: 2, capfirstFailed: 1 };
    j.deaths = [{ kind: 'monster', cause: 'combat' },
      { kind: 'villager', cause: 'starvation' }, { kind: 'person', cause: 'combat' }];
  }));
  assert.strictEqual(r.capfirstDelivered, 'military_tribute');
  assert.strictEqual(r.capfirstDay, 93);
  assert.strictEqual(r.capfirstAttempts, 2);
  assert.strictEqual(r.vpDeaths, 2); assert.strictEqual(r.starv, 1);
});
ok('pilot gate: waited>=3 + deliveries>=1 + wins held -> extend; else stop', () => {
  const [c, a] = rows16();
  assert.strictEqual(AN.pilotGate(c.slice(0, 8), a.slice(0, 8)).extend, true);
  const noDeliv = a.slice(0, 8).map(r => Object.assign({}, r, { capfirstDelivered: null }));
  assert.strictEqual(AN.pilotGate(c.slice(0, 8), noDeliv).extend, false);
  const noWait = a.slice(0, 8).map(r => Object.assign({}, r, { waited: false, waitDawns: 0 }));
  assert.strictEqual(AN.pilotGate(c.slice(0, 8), noWait).extend, false);
});
ok('verdict: all bars pass -> GO, conversions named', () => {
  const [c, a] = rows16();
  const v = AN.verdict(c, a);
  assert.strictEqual(v.gate, true); assert.strictEqual(v.mechanism, true);
  assert.strictEqual(v.primary.pass, true); assert.strictEqual(v.secondary.pass, true);
  assert.strictEqual(v.guardrails.pass, true); assert.strictEqual(v.go, true);
  assert.deepStrictEqual(v.conversions, [157102, 157103, 157104, 157105]);
});
ok('verdict: primary delta short alone -> NO-GO', () => {
  const [c, a] = rows16();
  a.forEach((r, i) => { if (i >= 2) r.seatKind = 'lesser'; }); // full 2 vs control 1
  const v = AN.verdict(c, a);
  assert.strictEqual(v.primary.pass, false); assert.strictEqual(v.go, false);
  const [c2, a2] = rows16();
  a2.forEach((r, i) => { if (i >= 3) r.seatKind = 'lesser'; }); // full 3, delta +2 but <4
  assert.strictEqual(AN.verdict(c2, a2).primary.pass, false);
});
ok('verdict: mechanism / gate / secondary clauses', () => {
  const [c, a] = rows16();
  a.forEach((r, i) => { if (i >= 2) r.capfirstDelivered = null; }); // deliveries 2 <3
  assert.strictEqual(AN.verdict(c, a).mechanism, false);
  const [c2, a2] = rows16();
  c2.forEach((r, i) => { if (i >= 7) r.satEver = false; });
  assert.strictEqual(AN.verdict(c2, a2).gate, false);
  const [c3, a3] = rows16();
  a3.forEach((r, i) => { if (i >= 13) r.won = false; });
  assert.strictEqual(AN.verdict(c3, a3).secondary.pass, false);
});
ok('verdict: pooled guardrails (starvation/vp+30/lost/per-seed)', () => {
  const [c, a] = rows16();
  a[0].starv = 3;
  assert.strictEqual(AN.verdict(c, a).guardrails.starvPass, false);
  const [c2, a2] = rows16();
  a2.forEach(r => { r.vpDeaths = 2; }); // pooled 32 > +30
  assert.strictEqual(AN.verdict(c2, a2).guardrails.vpPass, false);
  const [c3, a3] = rows16();
  a3[0].villageLost = true; a3[1].villageLost = true;
  assert.strictEqual(AN.verdict(c3, a3).guardrails.lostPass, false);
  const [c4, a4] = rows16();
  c4.forEach((r, i) => { if (i >= 3) r.starv = 1; });
  a4.forEach((r, i) => { if (i < 3) r.starv = 2; });
  const v4 = AN.verdict(c4, a4);
  assert.strictEqual(v4.guardrails.starvPass, true);
  assert.strictEqual(v4.guardrails.starvPerSeedPass, false);
});
ok('driver refuses overwrite of existing perseed file', () => {
  const dir = path.join(__dirname, '..', 'evidence', '2026-12-05', 'perseed-capfirst-a');
  fs.mkdirSync(dir, { recursive: true });
  const f = path.join(dir, 'capfirst-control-s999999.json');
  const existed = fs.existsSync(f);
  if (!existed) fs.writeFileSync(f, '{}\n');
  try {
    const r = spawnSync(process.execPath,
      [path.join(__dirname, 'capfirst-driver-20261205.js')],
      { env: Object.assign({}, process.env, { LEG: 'control', SEEDS: '999999', DAYS: '150' }),
        encoding: 'utf8', timeout: 60000 });
    assert.strictEqual(r.status, 3, r.stdout + r.stderr);
    assert.ok(/refusing overwrite/.test(r.stderr));
  } finally { if (!existed) fs.unlinkSync(f); }
});
console.log('test-sim-capfirst-a: ' + pass + '/' + pass + ' pass');
