// test-sim-waitfull-a.js — proof for bounded wait-for-full
// (arm sim-waitfull-a). Flags both legs, off zero-read, wait
// fixtures (closable/hopeless/bound/hard-stop/deterioration/
// deliver-first/full), analyzer + pilot/verdict bars per
// clause, overwrite refusal. BEFORE+AFTER corpus.
'use strict';
const path = require('path');
const fs = require('fs');
const assert = require('assert');
const { spawnSync } = require('child_process');
const AN = require(path.join(__dirname, 'waitfull-analyze-20261205'));
const DRV = require(path.join(__dirname, 'waitfull-driver-20261205'));
const POL = require(path.join(__dirname, 'policies', 'competent'));
let pass = 0;
function ok(n, f) { f(); pass++; console.log('ok ' + pass + ' - ' + n); }

ok('flags control: substrate pinned, SITVERB=1, WAITFULL=0 explicit', () => {
  DRV.setFlags('control');
  assert.strictEqual(process.env.SITVERB, '1');
  assert.strictEqual(process.env.WAITFULL, '0');
  assert.strictEqual(process.env.COURT_ANSWER, '1');
  assert.strictEqual(process.env.COURT_SHAPE, 'host');
  assert.strictEqual(process.env.COUNTER_ANSWER, '1');
  assert.strictEqual(process.env.COMPETENT_TALK, '1');
  assert.strictEqual(process.env.PARTYSTART, '1');
  assert.strictEqual(process.env.TIERSTRIKE, '1');
  assert.strictEqual(process.env.RAISER_SEAT, undefined);
  assert.strictEqual(process.env.ANSWERMAIL_DRIVE, undefined);
});
ok('flags armed: WAITFULL=1, substrate identical', () => {
  DRV.setFlags('armed');
  assert.strictEqual(process.env.WAITFULL, '1');
  assert.strictEqual(process.env.SITVERB, '1');
  assert.strictEqual(process.env.COURT_SHAPE, 'host');
  process.env.WAITFULL = '0';
});
ok('seeds are prereg band 152101-152116', () => {
  assert.deepStrictEqual(AN.SEEDS, [152101,152102,152103,152104,152105,152106,152107,152108,
    152109,152110,152111,152112,152113,152114,152115,152116]);
});
ok('waitFullOn: only =1 arms', () => {
  delete process.env.WAITFULL; assert.strictEqual(POL.waitFullOn(), false);
  process.env.WAITFULL = '0'; assert.strictEqual(POL.waitFullOn(), false);
  process.env.WAITFULL = 'yes'; assert.strictEqual(POL.waitFullOn(), false);
  process.env.WAITFULL = '1'; assert.strictEqual(POL.waitFullOn(), true);
  process.env.WAITFULL = '0';
});

// ---- verb fixtures ----
// Closable modal village: w5-distinct short-2, all else met,
// ladder peak 3, tribute payable. D = 2.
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
ok('OFF (unset and =0): zero wait reads, exact sit-first sequence', () => {
  for (const v of [null, '0']) {
    if (v === null) delete process.env.WAITFULL; else process.env.WAITFULL = v;
    process.env.SITVERB = '1';
    const G = fakeGame(); const ctx = {};
    assert.strictEqual(POL.takeSeatVerb(G, ctx), 'lesser');
    // preview + deliver-first deed read + sit; no capstone-ready
    // reads (deed not ok), no second deed read from the wait rule.
    assert.deepStrictEqual(G._calls, ['preview', 'deed', 'sit']);
    assert.strictEqual(ctx.waitfullWaitDawns, undefined);
    assert.strictEqual(ctx.waitfullStartDay, undefined);
  }
});
ok('armed closable D=2: waits, no sit, counters set', () => {
  process.env.WAITFULL = '1'; process.env.SITVERB = '1';
  const G = fakeGame(); const ctx = {};
  assert.strictEqual(POL.takeSeatVerb(G, ctx), 'waiting');
  assert.ok(!G._calls.includes('sit'));
  assert.strictEqual(ctx.waitfullWaitDawns, 1);
  assert.strictEqual(ctx.waitfullStartDay, 90);
  assert.strictEqual(ctx.waitfullStartDistance, 2);
  assert.strictEqual(ctx.waitfullLastDistance, 2);
  assert.strictEqual(ctx.waitfullStartLiving, 9);
  // second dawn waits again, start fields frozen
  G.state.scholar.day = 91;
  assert.strictEqual(POL.takeSeatVerb(G, ctx), 'waiting');
  assert.strictEqual(ctx.waitfullWaitDawns, 2);
  assert.strictEqual(ctx.waitfullStartDay, 90);
});
ok('distance arithmetic: legs sum as preregistered', () => {
  process.env.WAITFULL = '1';
  const pv = { ladder: { peakStage: 3, counted: 66, capstone: null } };
  // regional (+1) + w5 short-2 + capstone deliverable (0) = 3
  let G = fakeGame(g => { g.deedGateReady = () => ({ ok: false, scale: false,
    stageOk: true, foodDeeds: true, w1: 9, w2: 9, w3: 9, w4: 9, w5: 0,
    contestsN: 9, crisesN: 9 }); });
  assert.strictEqual(POL.waitFullDistance(G, pv), 3);
  // capstone short (+1) on top = 4
  G = fakeGame(g => { g.deedGateReady = () => ({ ok: false, scale: false,
    stageOk: true, foodDeeds: true, w1: 9, w2: 9, w3: 9, w4: 9, w5: 0,
    contestsN: 9, crisesN: 9 });
    g.ladderCapstoneReady = () => ({ ready: false }); });
  assert.strictEqual(POL.waitFullDistance(G, pv), 4);
  // ladder peak 2 counted 35 (+1), deed otherwise complete,
  // capstone delivered (0) = 1
  G = fakeGame(g => { g.deedGateReady = () => ({ ok: true, scale: true,
    stageOk: true, foodDeeds: true, w1: 9, w2: 9, w3: 9, w4: 9, w5: 9,
    contestsN: 9, crisesN: 9 });
    g.ladderCapstoneDelivered = () => 'military_tribute'; });
  assert.strictEqual(POL.waitFullDistance(G,
    { ladder: { peakStage: 2, counted: 35, capstone: 'military_tribute' } }), 1);
  // ladder peak 1 counted 10 (+2)
  assert.strictEqual(POL.waitFullDistance(G,
    { ladder: { peakStage: 1, counted: 10, capstone: 'military_tribute' } }), 2);
  // unreadable deed -> null (sit, honest)
  G = fakeGame(g => { delete g.deedGateReady; });
  assert.strictEqual(POL.waitFullDistance(G, pv), null);
});
ok('armed hopeless D>3: sits lesser at once, reason hopeless', () => {
  process.env.WAITFULL = '1';
  const G = fakeGame(g => { g.deedGateReady = () => ({ ok: false, scale: false,
    stageOk: true, foodDeeds: true, w1: 9, w2: 9, w3: 9, w4: 1, w5: 0,
    contestsN: 9, crisesN: 1 }); });
  const ctx = {};
  assert.strictEqual(POL.takeSeatVerb(G, ctx), 'lesser');
  assert.strictEqual(ctx.waitfullEndReason, 'hopeless');
  assert.strictEqual(ctx.waitfullWaitDawns, undefined);
});
ok('bound expiry: 42 waited dawns then sits lesser', () => {
  process.env.WAITFULL = '1';
  const G = fakeGame(); G.state.scholar.day = 132;
  const ctx = { waitfullStartDay: 90, waitfullStartLiving: 9,
    waitfullStartDistance: 2, waitfullWaitDawns: 42 };
  assert.strictEqual(POL.takeSeatVerb(G, ctx), 'lesser');
  assert.strictEqual(ctx.waitfullEndReason, 'bound');
});
ok('hard stop: day 140 sits even if closable and bound open', () => {
  process.env.WAITFULL = '1';
  const G = fakeGame(); G.state.scholar.day = 140;
  const ctx = { waitfullStartDay: 111, waitfullStartLiving: 9, waitfullWaitDawns: 20 };
  assert.strictEqual(POL.takeSeatVerb(G, ctx), 'lesser');
  assert.strictEqual(ctx.waitfullEndReason, 'hard-stop');
});
ok('deterioration guard: living floor / drop / pantry / scholar hp', () => {
  process.env.WAITFULL = '1';
  // living floor <=4
  let G = fakeGame(g => { g.state.village.roster = ['me','a','b','c']; });
  let ctx = {};
  assert.strictEqual(POL.takeSeatVerb(G, ctx), 'lesser');
  assert.strictEqual(ctx.waitfullEndReason, 'deterioration-living-floor');
  // living drop >=3 from wait start (9 -> 6)
  G = fakeGame(g => { g.state.village.roster = ['me','a','b','c','d','e']; });
  ctx = { waitfullStartDay: 90, waitfullStartLiving: 9, waitfullWaitDawns: 5 };
  assert.strictEqual(POL.takeSeatVerb(G, ctx), 'lesser');
  assert.strictEqual(ctx.waitfullEndReason, 'deterioration-living-drop');
  // pantry empty
  G = fakeGame(g => { g.state.village.pantry = []; });
  ctx = {};
  assert.strictEqual(POL.takeSeatVerb(G, ctx), 'lesser');
  assert.strictEqual(ctx.waitfullEndReason, 'deterioration-pantry');
  // scholar hp <=25%
  G = fakeGame(g => { g.state.scholar.hp = 25; });
  ctx = {};
  assert.strictEqual(POL.takeSeatVerb(G, ctx), 'lesser');
  assert.strictEqual(ctx.waitfullEndReason, 'deterioration-scholar-hp');
});
ok('deed ok + payable armed: deliver-first unchanged, sits full, no wait', () => {
  process.env.WAITFULL = '1';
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
  assert.strictEqual(ctx.waitfullWaitDawns, 10);
  assert.strictEqual(ctx.waitfullEndReason, 'converted-full');
});
ok('seat already full armed: sits at once, wait rule never read', () => {
  process.env.WAITFULL = '1';
  const G = fakeGame((g, calls) => {
    g.tablePreview = () => { calls.push('preview');
      return { seat: 'full', ready: true, ladder: { peakStage: 3, counted: 66 } }; };
  });
  const ctx = {};
  assert.strictEqual(POL.takeSeatVerb(G, ctx), 'full');
  assert.deepStrictEqual(G._calls, ['preview', 'sit']);
  assert.strictEqual(ctx.waitfullStartDay, undefined);
});
ok('conversion mid-wait: D closes, deliver+sits full, reason kept', () => {
  process.env.WAITFULL = '1';
  const G = fakeGame(); const ctx = {};
  assert.strictEqual(POL.takeSeatVerb(G, ctx), 'waiting');
  // deed closes overnight
  let delivered = false;
  G.deedGateReady = () => ({ ok: true });
  G.tablePreview = () => ({ seat: delivered ? 'full' : 'lesser', ready: true,
    ladder: { peakStage: 3, counted: 66, capstone: null } });
  G.ladderDeliverCapstone = k => { delivered = true; return { ok: true, kind: k }; };
  G.state.scholar.day = 100;
  assert.strictEqual(POL.takeSeatVerb(G, ctx), 'full');
  assert.strictEqual(ctx.waitfullEndReason, 'converted-full');
  assert.strictEqual(ctx.waitfullWaitDawns, 1);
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
    j.seed = 152101 + i; if (i < 15) satWin(j, i === 0 ? 'full' : 'lesser', 90);
  })));
  const armed = Array.from({ length: 16 }, (_, i) => AN.classifySeed(fixture('armed', j => {
    j.seed = 152101 + i;
    if (i < 15) satWin(j, i < 5 ? 'full' : 'lesser', i < 10 ? 120 : 90);
    if (i < 10) Object.assign(j.ctx, { waitfullWaitDawns: 20, waitfullStartDay: 90,
      waitfullStartDistance: 2, waitfullLastDistance: i < 5 ? 0 : 2,
      waitfullEndReason: i < 5 ? 'converted-full' : 'bound' });
  })));
  return [control, armed];
}
ok('classify: wait fields, died-waiting, vp excludes monsters', () => {
  const r = AN.classifySeed(fixture('armed', j => {
    j.villageLost = true; j.endReason = 'village-lost';
    j.ctx = { waitfullWaitDawns: 12, waitfullStartDay: 90, waitfullStartDistance: 3,
      waitfullLastDistance: 3 };
    j.deaths = [{ kind: 'monster', cause: 'combat' },
      { kind: 'villager', cause: 'starvation' }, { kind: 'person', cause: 'combat' }];
  }));
  assert.strictEqual(r.waited, true); assert.strictEqual(r.waitDawns, 12);
  assert.strictEqual(r.diedWaiting, true);
  assert.strictEqual(r.vpDeaths, 2); assert.strictEqual(r.starv, 1);
});
ok('pilot gate: waited>=4 + full delta>=1 + wins held -> extend; else stop', () => {
  const [c, a] = rows16();
  assert.strictEqual(AN.pilotGate(c.slice(0, 8), a.slice(0, 8)).extend, true);
  const noFull = a.slice(0, 8).map(r => Object.assign({}, r, { seatKind: 'lesser' }));
  // summarize reads seatKind via satFull
  assert.strictEqual(AN.pilotGate(c.slice(0, 8), noFull).extend, false);
  const noWait = a.slice(0, 8).map(r => Object.assign({}, r, { waited: false, waitDawns: 0 }));
  assert.strictEqual(AN.pilotGate(c.slice(0, 8), noWait).extend, false);
});
ok('verdict: all bars pass -> GO, conversions named', () => {
  const [c, a] = rows16();
  const v = AN.verdict(c, a);
  assert.strictEqual(v.gate, true); assert.strictEqual(v.mechanism, true);
  assert.strictEqual(v.primary.pass, true); assert.strictEqual(v.secondary.pass, true);
  assert.strictEqual(v.guardrails.pass, true); assert.strictEqual(v.go, true);
  assert.deepStrictEqual(v.conversions, [152102, 152103, 152104, 152105]);
});
ok('verdict: primary full delta short alone -> NO-GO', () => {
  const [c, a] = rows16();
  a.forEach((r, i) => { if (i >= 3) r.seatKind = 'lesser'; }); // full 3 vs control 1
  const v = AN.verdict(c, a);
  assert.strictEqual(v.primary.pass, false); assert.strictEqual(v.go, false);
});
ok('verdict: mechanism / gate / secondary clauses', () => {
  const [c, a] = rows16();
  a.forEach((r, i) => { if (i >= 5) { r.waited = false; r.waitDawns = 0; } });
  assert.strictEqual(AN.verdict(c, a).mechanism, false);
  const [c2, a2] = rows16();
  c2.forEach((r, i) => { if (i >= 7) r.satEver = false; });
  assert.strictEqual(AN.verdict(c2, a2).gate, false);
  const [c3, a3] = rows16();
  a3.forEach((r, i) => { if (i >= 13) r.won = false; }); // wins 13 vs 15
  assert.strictEqual(AN.verdict(c3, a3).secondary.pass, false);
});
ok('verdict: pooled guardrails (starvation/vp/lost/per-seed)', () => {
  const [c, a] = rows16();
  a[0].starv = 3; // pooled +3 > +2
  assert.strictEqual(AN.verdict(c, a).guardrails.starvPass, false);
  const [c2, a2] = rows16();
  a2.forEach(r => { r.vpDeaths = 5; }); // pooled 80 > +60
  assert.strictEqual(AN.verdict(c2, a2).guardrails.vpPass, false);
  const [c3, a3] = rows16();
  a3[0].villageLost = true; a3[1].villageLost = true;
  assert.strictEqual(AN.verdict(c3, a3).guardrails.lostPass, false);
  const [c4, a4] = rows16();
  // per-seed: 3 seeds starv +2 each but pooled offset by control starv
  c4.forEach((r, i) => { if (i >= 3) r.starv = 1; });
  a4.forEach((r, i) => { if (i < 3) r.starv = 2; });
  const v4 = AN.verdict(c4, a4);
  assert.strictEqual(v4.guardrails.starvPass, true);
  assert.strictEqual(v4.guardrails.starvPerSeedPass, false);
});
ok('driver refuses overwrite of existing perseed file', () => {
  const dir = path.join(__dirname, '..', 'evidence', '2026-12-05', 'perseed-waitfull-a');
  fs.mkdirSync(dir, { recursive: true });
  const f = path.join(dir, 'waitfull-control-s999999.json');
  const existed = fs.existsSync(f);
  if (!existed) fs.writeFileSync(f, '{}\n');
  try {
    const r = spawnSync(process.execPath,
      [path.join(__dirname, 'waitfull-driver-20261205.js')],
      { env: Object.assign({}, process.env, { LEG: 'control', SEEDS: '999999', DAYS: '150' }),
        encoding: 'utf8', timeout: 60000 });
    assert.strictEqual(r.status, 3, r.stdout + r.stderr);
    assert.ok(/refusing overwrite/.test(r.stderr));
  } finally { if (!existed) fs.unlinkSync(f); }
});
console.log('test-sim-waitfull-a: ' + pass + '/' + pass + ' pass');
