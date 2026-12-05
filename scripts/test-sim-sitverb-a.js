// test-sim-sitverb-a.js — proof for competent take-seat verb
// (arm sim-sitverb-a). Flags both legs, verb fixtures (off
// no-read, deliver-first order/payable, sit-first-ready, drain
// carve-outs, guards), analyzer + pilot/verdict bars per clause,
// overwrite refusal. BEFORE+AFTER corpus.
'use strict';
const path = require('path');
const fs = require('fs');
const assert = require('assert');
const { spawnSync } = require('child_process');
const AN = require(path.join(__dirname, 'sitverb-analyze-20261205'));
const DRV = require(path.join(__dirname, 'sitverb-driver-20261205'));
const POL = require(path.join(__dirname, 'policies', 'competent'));
let pass = 0;
function ok(n, f) { f(); pass++; console.log('ok ' + pass + ' - ' + n); }

ok('flags off: substrate pinned, SITVERB=0 explicit', () => {
  process.env.SITVERB = '1'; DRV.setFlags('off');
  assert.strictEqual(process.env.SITVERB, '0');
  assert.strictEqual(process.env.COURT_ANSWER, '1');
  assert.strictEqual(process.env.COURT_SHAPE, 'host');
  assert.strictEqual(process.env.COUNTER_ANSWER, '1');
  assert.strictEqual(process.env.COMPETENT_TALK, '1');
  assert.strictEqual(process.env.RAISER_SEAT, undefined);
});
ok('flags armed: SITVERB=1, substrate identical', () => {
  DRV.setFlags('armed');
  assert.strictEqual(process.env.SITVERB, '1');
  assert.strictEqual(process.env.COURT_SHAPE, 'host');
  process.env.SITVERB = '0';
});
ok('seeds are prereg band 151001-151016', () => {
  assert.deepStrictEqual(AN.SEEDS, [151001,151002,151003,151004,151005,151006,151007,151008,
    151009,151010,151011,151012,151013,151014,151015,151016]);
});

// ---- verb fixtures ----
function fakeGame(mut) {
  const calls = [];
  const G = { over: false, villagerId: 'me', tbfight: null,
    state: { scholar: { day: 95, tableChoices: null } },
    progState: () => ({ tableDone: false }),
    tablePreview: () => { calls.push('preview'); return { seat: 'lesser', ready: true }; },
    tableTakeSeat: () => { calls.push('sit'); return { ok: true }; },
    deedGateReady: () => { calls.push('deed'); return { ok: false }; },
    ladderCapstoneDelivered: () => null,
    ladderCapstoneReady: k => { calls.push('ready:' + k); return { ready: false }; },
    ladderDeliverCapstone: k => { calls.push('deliver:' + k); return { ok: true, kind: k }; },
    chooseTableOption: id => { calls.push('choose:' + id);
      G.state.scholar.tableChoices = null; },
    _calls: calls };
  if (mut) mut(G, calls);
  return G;
}
ok('verb OFF (unset and =0): zero Game reads', () => {
  delete process.env.SITVERB;
  const G = fakeGame(); const ctx = {};
  assert.strictEqual(POL.takeSeatVerb(G, ctx), null);
  assert.deepStrictEqual(G._calls, []);
  process.env.SITVERB = '0';
  assert.strictEqual(POL.takeSeatVerb(G, ctx), null);
  assert.deepStrictEqual(G._calls, []);
  assert.deepStrictEqual(ctx, {});
});
ok('armed lesser, deed not ok: sits first ready dawn, no deliver read', () => {
  process.env.SITVERB = '1';
  const G = fakeGame(); const ctx = {};
  assert.strictEqual(POL.takeSeatVerb(G, ctx), 'lesser');
  assert.deepStrictEqual(G._calls, ['preview', 'deed', 'sit']);
  assert.strictEqual(ctx.sitverbSeatKind, 'lesser');
  assert.strictEqual(ctx.sitverbSeatDay, 95);
});
ok('armed deed ok + tribute payable: delivers first, re-reads, sits full', () => {
  process.env.SITVERB = '1';
  let delivered = false;
  const G = fakeGame((g, calls) => {
    g.tablePreview = () => { calls.push('preview'); return { seat: delivered ? 'full' : 'lesser', ready: true }; };
    g.deedGateReady = () => ({ ok: true });
    g.ladderCapstoneReady = k => ({ ready: k === 'military_tribute', payable: 2 });
    g.ladderDeliverCapstone = k => { calls.push('deliver:' + k); delivered = true; return { ok: true, kind: k }; };
  });
  const ctx = {};
  assert.strictEqual(POL.takeSeatVerb(G, ctx), 'full');
  assert.deepStrictEqual(G._calls, ['preview', 'deliver:military_tribute', 'preview', 'sit']);
  assert.strictEqual(ctx.sitverbDelivered, 'military_tribute');
});
ok('tribute ready but payable 1: skipped, charter delivered', () => {
  process.env.SITVERB = '1';
  const G = fakeGame((g) => {
    g.deedGateReady = () => ({ ok: true });
    g.ladderCapstoneReady = k => k === 'military_tribute'
      ? { ready: true, payable: 1 } : { ready: k === 'trade_charter' };
  });
  const ctx = {};
  POL.takeSeatVerb(G, ctx);
  assert.strictEqual(ctx.sitverbDelivered, 'trade_charter');
});
ok('deliver refusal: one attempt, still sits lesser', () => {
  process.env.SITVERB = '1';
  const G = fakeGame((g, calls) => {
    g.deedGateReady = () => ({ ok: true });
    g.ladderCapstoneReady = k => ({ ready: true, payable: 2 });
    g.ladderDeliverCapstone = k => { calls.push('deliver:' + k); return { ok: false, kind: k, reason: 'veterans-short' }; };
  });
  const ctx = {};
  assert.strictEqual(POL.takeSeatVerb(G, ctx), 'lesser');
  assert.strictEqual(G._calls.filter(c => c.indexOf('deliver:') === 0).length, 1);
  assert.strictEqual(ctx.sitverbDeliverFailed, 1);
});
ok('guards: preview null / not ready / tableDone -> no sit', () => {
  process.env.SITVERB = '1';
  let G = fakeGame(g => { g.tablePreview = () => null; });
  assert.strictEqual(POL.takeSeatVerb(G, {}), null);
  assert.ok(!G._calls.includes('sit'));
  G = fakeGame(g => { g.tablePreview = () => ({ seat: 'lesser', ready: false, why: 'away' }); });
  assert.strictEqual(POL.takeSeatVerb(G, {}), null);
  assert.ok(!G._calls.includes('sit'));
  G = fakeGame(g => { g.progState = () => ({ tableDone: true }); });
  assert.strictEqual(POL.takeSeatVerb(G, {}), null);
  assert.ok(!G._calls.includes('sit'));
});
ok('drain carve-outs: conscript no, trial skipped, seat own id, path recorded', () => {
  process.env.SITVERB = '1';
  const pick = POL.sitVerbPickOption;
  const G = fakeGame();
  assert.strictEqual(pick({ options: [{ id: 'conscript:yes' }, { id: 'conscript:no' }] }, G).id, 'conscript:no');
  assert.strictEqual(pick({ options: [{ id: 'conscript:yes' }] }, G), null);
  assert.strictEqual(pick({ options: [{ id: 'beat:trial' }, { id: 'beat:mercy' }] }, G).id, 'beat:mercy');
  assert.strictEqual(pick({ options: [{ id: 'beat:trial' }] }, G), null);
  assert.strictEqual(pick({ options: [{ id: 'seat:other' }, { id: 'seat:me' }] }, G).id, 'seat:me');
  assert.strictEqual(pick({ options: [{ id: 'path:feared' }, { id: 'path:beloved' }] }, G).id, 'path:feared');
  // drain through a modal sequence
  const seq = [{ frame: 'paths', options: [{ id: 'path:feared' }] },
               { frame: 'beat', options: [{ id: 'beat:hold' }] }];
  const G2 = fakeGame(g => {
    g.state.scholar.tableChoices = seq[0];
    g.chooseTableOption = id => { g._calls.push('choose:' + id);
      g.state.scholar.tableChoices = seq.shift() === seq[0] ? null : (seq.length ? seq[0] : null);
      if (id === 'path:feared') g.state.scholar.tableChoices = { frame: 'beat', options: [{ id: 'beat:hold' }] };
      else g.state.scholar.tableChoices = null; };
    g.tablePreview = () => null;
  });
  const ctx = {};
  POL.takeSeatVerb(G2, ctx);
  assert.deepStrictEqual(G2._calls, ['choose:path:feared', 'choose:beat:hold']);
  assert.strictEqual(ctx.sitverbPath, 'feared');
  assert.strictEqual(ctx.sitverbAnswers, 2);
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
function satWin(j) {
  j.won = true; j.tableDone = true; j.gameDays = 96; j.endReason = 'won';
  j.daily[0].pg.tableDone = true;
  j.calls.tableTakeSeat = [{ day: 95, args: [], ret: 'obj' }];
  j.calls.chooseTableOption = [{ day: 95, args: ['path:feared'], ret: null }];
  j.ctx = { sitverbSeatKind: 'lesser', sitverbSeatDay: 95, sitverbPath: 'feared' };
}
ok('classify: off preview-ready unsat; armed sat+won path; vp excludes monsters', () => {
  const off = AN.classifySeed(fixture('off', j => {
    j.deaths = [{ kind: 'monster', cause: 'combat' }, { kind: 'villager', cause: 'starvation' },
      { kind: 'person', cause: 'combat' }, { kind: 'villager', cause: 'combat', player: true }];
  }));
  assert.strictEqual(off.previewReadyDays, 1);
  assert.strictEqual(off.satEver, false);
  assert.strictEqual(off.vpDeaths, 3);
  assert.strictEqual(off.starv, 1);
  const armed = AN.classifySeed(fixture('armed', satWin));
  assert.strictEqual(armed.satEver, true);
  assert.strictEqual(armed.won, true);
  assert.strictEqual(armed.path, 'feared');
  assert.strictEqual(armed.seatKind, 'lesser');
});
function rows16() {
  const off = Array.from({ length: 16 }, (_, i) => AN.classifySeed(fixture('off', j => { j.seed = i + 1; })));
  const armed = Array.from({ length: 16 }, (_, i) => AN.classifySeed(fixture('armed', j => {
    j.seed = i + 1; if (i < 13) satWin(j); if (i < 8) j.won = true; else if (i < 13) j.won = false;
  })));
  return [off, armed];
}
ok('pilot gate: armed sat>=6/8 + off 0 -> extend; else stop', () => {
  const [off, armed] = rows16();
  assert.strictEqual(AN.pilotGate(off.slice(0, 8), armed.slice(0, 8)).extend, true);
  const few = armed.slice(0, 8).map((r, i) => i < 5 ? r : Object.assign({}, r, { satEver: false }));
  assert.strictEqual(AN.pilotGate(off.slice(0, 8), few).extend, false);
});
ok('verdict: all bars pass -> GO (panel clean)', () => {
  const [off, armed] = rows16();
  const v = AN.verdict(off, armed, false);
  assert.strictEqual(v.gate, true); assert.strictEqual(v.primary.pass, true);
  assert.strictEqual(v.secondary.pass, true); assert.strictEqual(v.go, true);
});
ok('verdict: sat 11/16 fails primary alone', () => {
  const [off, armed] = rows16();
  armed.forEach((r, i) => { if (i >= 11) r.satEver = false; });
  const v = AN.verdict(off, armed, false);
  assert.strictEqual(v.primary.satPass, false); assert.strictEqual(v.go, false);
});
ok('verdict: wins 5/16 fails primary alone', () => {
  const [off, armed] = rows16();
  armed.forEach((r, i) => { if (i >= 5) r.won = false; });
  assert.strictEqual(AN.verdict(off, armed, false).primary.winsPass, false);
});
ok('verdict: off sat nonzero fails primary; gate needs preview-ready>=8', () => {
  const [off, armed] = rows16();
  off[0].satEver = true;
  assert.strictEqual(AN.verdict(off, armed, false).primary.offClean, false);
  const [off2, armed2] = rows16();
  off2.forEach((r, i) => { if (i >= 7) r.previewReadyDays = 0; });
  assert.strictEqual(AN.verdict(off2, armed2, false).gate, false);
});
ok('verdict: vp guardrail breach alone -> NO-GO', () => {
  const [off, armed] = rows16();
  armed.forEach(r => { r.vpDeaths = 10; }); // ~6.7/100d vs 0
  const v = AN.verdict(off, armed, false);
  assert.strictEqual(v.guardrails.vpPass, false); assert.strictEqual(v.go, false);
});
ok('verdict: villages-lost + starvation + panel guardrails', () => {
  const [off, armed] = rows16();
  armed[0].villageLost = true; armed[1].villageLost = true;
  assert.strictEqual(AN.verdict(off, armed, false).guardrails.lostPass, false);
  const [off2, armed2] = rows16();
  armed2.forEach(r => { r.starv = 1; });
  assert.strictEqual(AN.verdict(off2, armed2, false).guardrails.starvPass, false);
  const [off3, armed3] = rows16();
  assert.strictEqual(AN.verdict(off3, armed3, true).go, false);
  assert.strictEqual(AN.verdict(off3, armed3, null).go, false);
});
ok('verdict: secondary delivery rate clause', () => {
  const [off, armed] = rows16();
  armed.forEach((r, i) => { if (i < 4) { r.deedOkPayableAtSit = true; r.deliveredBeforeSit = i < 2; } });
  const v = AN.verdict(off, armed, false);
  assert.strictEqual(v.secondary.denom, 4);
  assert.strictEqual(v.secondary.pass, false);
  armed.forEach((r, i) => { if (i < 4) r.deliveredBeforeSit = i < 3; });
  assert.strictEqual(AN.verdict(off, armed, false).secondary.pass, true);
});
ok('driver refuses overwrite of existing perseed file', () => {
  const dir = path.join(__dirname, '..', 'evidence', '2026-12-05', 'perseed-sitverb-a');
  fs.mkdirSync(dir, { recursive: true });
  const f = path.join(dir, 'sitverb-off-s999999.json');
  const existed = fs.existsSync(f);
  if (!existed) fs.writeFileSync(f, '{}\n');
  try {
    const r = spawnSync(process.execPath,
      [path.join(__dirname, 'sitverb-driver-20261205.js')],
      { env: Object.assign({}, process.env, { LEG: 'off', SEEDS: '999999', DAYS: '150' }),
        encoding: 'utf8', timeout: 60000 });
    assert.strictEqual(r.status, 3, r.stdout + r.stderr);
    assert.ok(/refusing overwrite/.test(r.stderr));
  } finally { if (!existed) fs.unlinkSync(f); }
});
console.log('test-sim-sitverb-a: ' + pass + '/' + pass + ' pass');
