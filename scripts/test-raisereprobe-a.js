// test-raisereprobe-a.js — proof test for the raiser-seat re-probe DIAG
// (arm sim-raisereprobe-a, run fleshout-20261128T1615Z). Proves the
// re-probe instrument, which is the only change this arm makes
// (zero src/js, zero policy change — the +35 signal is already on
// master, env-gated):
//   (a) driver flag matrix for comparison R ONLY: armed sets
//       COMPETENT_TALK=1 + RAISER_SEAT=1 and deletes COUNTER_ANSWER;
//       control sets COMPETENT_TALK=1 and deletes both RAISER_SEAT
//       and COUNTER_ANSWER; COMPARISON=S is refused at the CLI.
//   (b) analyzer counter split (ported from counterclose): synthetic
//       per-seed JSON with fresh counters, blocked re-knocks, formed
//       links and a stalled end reads the split separately; absent
//       j.counter (pre-split corpora) the split reads zeros.
//   (c) revised cost bar reuse on synthetic data (same bar as round 2).
//   (d) corpus identity: the driver writes to
//       evidence/2026-11-28/perseed-raisereprobe-a/ under
//       RUN=raisereprobe-R, and the analyzer loads from there.
//   (e) live wiring miniature (12d, seed 150208): the counterclose
//       instrument installs alongside the secondlink instrument on
//       the PARTYSTART substrate, records daily counter snapshots
//       with zero instrument errors, and the run is deterministic.
// The existing test-raiserseat-a.js is re-run UNCHANGED alongside
// this file; its leg 17 (live 150206 paired observable effect) is
// NOT a gate for this diag and is NOT edited — its result is recorded
// as a diag finding in the evidence file.
// Usage: node scripts/test-raisereprobe-a.js
'use strict';
const path = require('path');
const fs = require('fs');
const assert = require('assert');
const { execSync } = require('child_process');
const AN = require(path.join(__dirname, 'raisereprobe-analyze-20261128'));
const DRV = require(path.join(__dirname, 'raisereprobe-driver-20261128'));
const TDRV = require(path.join(__dirname, 'talkturn-driver-20261110'));
const INST = require(path.join(__dirname, 'secondlink-instrument-20261110'));
const CINST = require(path.join(__dirname, 'counterclose-instrument-20261110'));
const { loadGame, setupGame, runDays, quietLog } = require(path.join(__dirname, 'sim-harness'));
const { competent } = require(path.join(__dirname, 'policies', 'competent'));

let pass = 0;
function ok(name, fn) { fn(); pass++; console.log('ok ' + pass + ' - ' + name); }
async function aok(name, fn) { await fn(); pass++; console.log('ok ' + pass + ' - ' + name); }

function cleanEnv() {
  delete process.env.COMPETENT_TALK;
  delete process.env.RAISER_SEAT;
  delete process.env.COUNTER_ANSWER;
}

ok('driver: setLegFlags comparison R — armed seats the raiser, counter off; control talk-only, counter off', function () {
  DRV.setLegFlags('R', 'armed');
  assert.strictEqual(process.env.COMPETENT_TALK, '1');
  assert.strictEqual(process.env.RAISER_SEAT, '1');
  assert.strictEqual(process.env.COUNTER_ANSWER, undefined);
  DRV.setLegFlags('R', 'control');
  assert.strictEqual(process.env.COMPETENT_TALK, '1');
  assert.strictEqual(process.env.RAISER_SEAT, undefined);
  assert.strictEqual(process.env.COUNTER_ANSWER, undefined);
  // Ambient COUNTER_ANSWER must not leak across legs: set it, then
  // re-apply the control leg and it must be gone.
  process.env.COUNTER_ANSWER = '1';
  DRV.setLegFlags('R', 'control');
  assert.strictEqual(process.env.COUNTER_ANSWER, undefined, 'ambient counter flag deleted on control leg');
  process.env.COUNTER_ANSWER = '1';
  DRV.setLegFlags('R', 'armed');
  assert.strictEqual(process.env.COUNTER_ANSWER, undefined, 'ambient counter flag deleted on armed leg too');
  cleanEnv();
});

ok('driver: setProbeFlags alias matches setLegFlags(R, mode)', function () {
  DRV.setProbeFlags('armed');
  assert.strictEqual(process.env.RAISER_SEAT, '1');
  assert.strictEqual(process.env.COMPETENT_TALK, '1');
  DRV.setProbeFlags('control');
  assert.strictEqual(process.env.RAISER_SEAT, undefined);
  cleanEnv();
});

ok('driver: COMPARISON=S is refused at the CLI (this diag runs R only)', function () {
  let out = '';
  try {
    execSync('node scripts/raisereprobe-driver-20261128.js', {
      cwd: path.join(__dirname, '..'),
      env: Object.assign({}, process.env, { SEEDS: '150201', COMPARISON: 'S', RUN: 'raisereprobe-R', RAISERSEAT_MODE: 'armed' }),
      encoding: 'utf8',
    });
    assert.fail('driver should have exited non-zero for COMPARISON=S');
  } catch (e) {
    out = (e.stdout || '') + (e.stderr || '');
    assert.ok(out.indexOf('RAISEREPROBE STOP') !== -1, 'refusal names the diag: ' + out.slice(0, 200));
    assert.ok(out.indexOf('R only') !== -1 || out.indexOf('must be R') !== -1, 'refusal says R only: ' + out.slice(0, 200));
  }
});

// --- Analyzer fixtures (same synthetic corpus shape as test-raiserseat-a) ---
function fakeSeed(opts) {
  const base = {
    seed: 150208, days: 150, gameDays: 150, endReason: 'survived', won: false,
    scaleRank: 'regional', maxWave: 5, standing: 595,
    instrumentErrors: [], bondEvents: [], stageCalls: [], acceptCalls: [],
    declineCalls: [], proposeCalls: [], linkTickCalls: 0, daily: [],
    raiseDays: [],
    talk: { talks: 100, turns: 200, linkPicks: 11, bondPicks: 0, talksWithRaiserPending: 10, deepConvos: 5, deepTurns: 200 },
    deaths: [],
  };
  return Object.assign(base, opts || {});
}
function fakeDay(day, extra) {
  return Object.assign({
    day: day, scholarId: 'scholar1', standing: 595, scaleRank: 'regional',
    polity: null, pending: { counter: false, accord: false, national: false, global: false },
    pendingRaises: [], raiseState: [], links: [], linkTotal: 2,
    villages: [{ id: 'thornfield', name: 'Thornfield', opinion: 10, linked: false }],
    scholarLore: ['thornfield'], linkTickRoll: 0.7,
    raisers: [{ vid: 'amina', alive: true, isScholar: false, trust: 25, buildStanding: 1,
      lore: ['thornfield'], unlinkedKnown: ['thornfield'], cooldown: [], hasPending: false,
      talkBlocked: false, gates: [], eligible: true }],
    eligibleRaisers: 1,
  }, extra || {});
}
function fakeCounter(opts) {
  return Object.assign({
    propose: [
      { day: 10, villageId: 'thornfield', outcome: 'counter', kind: 'fresh-counter', pendingBefore: false, opinion: 10, targetName: 'Thornfield', repStanding: 100, repId: 'amina', allied: false, ourStanding: 100, theirStanding: 50, alreadyLinked: false },
      { day: 11, villageId: 'thornfield', outcome: 'counter', kind: 'blocked-reknock', pendingBefore: true, opinion: 10, targetName: 'Thornfield', repStanding: 100, repId: 'amina', allied: false, ourStanding: 100, theirStanding: 50, alreadyLinked: false },
      { day: 12, villageId: 'thornfield', outcome: 'counter', kind: 'blocked-reknock', pendingBefore: true, opinion: 10, targetName: 'Thornfield', repStanding: 100, repId: 'amina', allied: false, ourStanding: 100, theirStanding: 50, alreadyLinked: false },
      { day: 20, villageId: 'emberhold', outcome: 'formed', kind: 'formed', pendingBefore: false, opinion: 20, targetName: 'Emberhold', repStanding: 110, repId: 'amina', allied: false, ourStanding: 110, theirStanding: 60, alreadyLinked: false },
    ],
    judgments: [
      { day: 10, targetId: 'thornfield', score: 55, reasons: ['opinion'], caller: 'proposeLink' },
    ],
    answers: [],
    counterDays: [
      { day: 10, pendingCounter: { targetId: 'thornfield', asSubordinate: false, tributeKcalPerWeek: 5000, day: 10, kind: 'link', terms: 'they take Haven' }, pantryKcal: 9000 },
      { day: 150, pendingCounter: { targetId: 'thornfield', asSubordinate: false, tributeKcalPerWeek: 5000, day: 10, kind: 'link', terms: 'they take Haven' }, pantryKcal: 9000 },
    ],
    ctx: { counterSweetened: 0, counterSweetenFormed: 0, counterSweetenFailed: 0, counterSweetenHeld: 0, counterWalked: 0, counterSweetenKcal: 0, counterAnswerErr: null },
  }, opts || {});
}

ok('analyzer: counter split reads fresh vs blocked separately (round-2 150208 shape)', function () {
  const j = fakeSeed({ daily: [fakeDay(6), fakeDay(150)], counter: fakeCounter() });
  const r = AN.analyzeSeedRaiserseat(j);
  assert.strictEqual(r.counter.fresh, 1, 'one fresh counter');
  assert.strictEqual(r.counter.blocked, 2, 'two blocked re-knocks');
  assert.strictEqual(r.counter.formed, 1, 'one formed link');
  assert.strictEqual(r.counter.firstFreshDay, 10, 'first fresh counter day 10');
  assert.strictEqual(r.counter.firstFreshTarget, 'thornfield');
  assert.strictEqual(r.counter.firstFreshScore, 55, 'first fresh judgment score read off proposeLink');
  assert.strictEqual(r.counter.stalledAtEnd, true, 'counter still pending on the last snapshot');
  assert.strictEqual(r.counter.stalledTarget, 'thornfield');
  assert.strictEqual(r.counter.stalledSinceDay, 10);
  assert.strictEqual(r.counter.pendingCounterDays, 2);
  assert.strictEqual(r.counter.answerCalls, 0, 'no counter answers on this leg');
});

ok('analyzer: counter split reads zeros on a pre-split corpus (no j.counter)', function () {
  const j = fakeSeed({ daily: [fakeDay(6), fakeDay(150)] });
  delete j.counter;
  const r = AN.analyzeSeedRaiserseat(j);
  assert.strictEqual(r.counter.fresh, 0);
  assert.strictEqual(r.counter.blocked, 0);
  assert.strictEqual(r.counter.formed, 0);
  assert.strictEqual(r.counter.stalledAtEnd, false);
  assert.strictEqual(r.counter.firstFreshDay, null);
});

ok('analyzer: counter split reads zeros when no counter ever stages (talk-only shape)', function () {
  const j = fakeSeed({ daily: [fakeDay(6), fakeDay(150)], counter: fakeCounter({ propose: [], judgments: [], counterDays: [{ day: 150, pendingCounter: null, pantryKcal: 9000 }] }) });
  const r = AN.analyzeSeedRaiserseat(j);
  assert.strictEqual(r.counter.fresh, 0);
  assert.strictEqual(r.counter.blocked, 0);
  assert.strictEqual(r.counter.stalledAtEnd, false);
  assert.strictEqual(r.counter.pendingCounterDays, 0);
});

ok('analyzer: revised cost bar reuse — per-day pass/fail, arm-only, starvation, median', function () {
  const ctrl = { starvation: 1, deathsPer100: 57.39, median: 150 };
  const okArm = { starvation: 1, armOnlyStarvation: 0, deathsPer100: 55.67, median: 150 };
  const badStarve = { starvation: 4, armOnlyStarvation: 3, deathsPer100: 55.67, median: 150 };
  assert.strictEqual(AN.costBarRevised(okArm, ctrl).pass, true);
  // Round-2's actual numbers: starvation 4 > 1+2 fails; arm-only 3 > 1 fails.
  const round2 = AN.costBarRevised(badStarve, ctrl);
  assert.strictEqual(round2.pass, false, 'round-2 cost bar fails on the starvation clauses');
  assert.ok(round2.reasons.some(function (x) { return x.indexOf('starvation 4') !== -1; }), 'starvation reason named: ' + round2.reasons.join('; '));
  assert.ok(round2.reasons.some(function (x) { return x.indexOf('arm-only starvation 3') !== -1; }), 'arm-only reason named: ' + round2.reasons.join('; '));
});

ok('corpus identity: analyzer loads from perseed-raisereprobe-a (empty dir reads empty, no throw)', function () {
  const dir = path.join(__dirname, '..', 'evidence', '2026-11-28', 'perseed-raisereprobe-a');
  fs.mkdirSync(dir, { recursive: true });
  const loaded = AN.load('armed');
  assert.deepStrictEqual(loaded, {}, 'no armed-leg files yet — empty load, no throw');
  assert.ok(fs.existsSync(dir), 're-probe corpus dir exists');
});

(async function () {
  await aok('live wiring: counterclose instrument installs on the PARTYSTART substrate, snapshots daily, zero errors, deterministic', async function () {
    async function shortRun() {
      DRV.setProbeFlags('armed');
      const { Game } = await loadGame({ seed: 150208, mode: 'competent-raisereprobe-test', fullTelemetry: false });
      await setupGame(Game);
      const inst = INST.install(Game);
      const cinst = CINST.install(Game);
      const rec = TDRV.createTalkRecorder(Game);
      rec.install();
      let lastCtx = null;
      let lastSnapDay = -1;
      const wrapped = Object.assign({}, competent, {
        daily: function (Gm, ctx) {
          lastCtx = ctx;
          try { return competent.daily(Gm, ctx); } finally {
            try {
              inst.installTeleLazy();
              rec.snapshotDay();
              const d = ((Game.state || {}).scholar || {}).day || 0;
              if (d !== lastSnapDay) { lastSnapDay = d; inst.snapshot(); cinst.snapshotDay(); }
            } catch (e) {}
          }
        },
      });
      let result = null;
      await quietLog(async function () { result = await runDays(Game, wrapped, { days: 12, manifest: undefined, sampleEvery: 30 }); });
      try { inst.snapshot(); cinst.snapshotDay(); } catch (e) {}
      const errs = inst.t.instrumentErrors.concat(cinst.t.instrumentErrors).concat(rec.t.errors);
      try { cinst.uninstall(); } catch (e) {}
      try { inst.uninstall(); } catch (e) {}
      try { rec.uninstall(); } catch (e) {}
      let standing = null;
      try { standing = Game.villageStandingTotal ? Game.villageStandingTotal() : null; } catch (e) {}
      return {
        days: result.days, standing: standing, deepTurns: (lastCtx && lastCtx.deepTurns) || 0,
        talks: rec.t.talks, counterDays: cinst.t.counterDays.length,
        proposeCalls: cinst.t.propose.length, errors: errs.length,
      };
    }
    const a = await shortRun();
    const b = await shortRun();
    cleanEnv();
    assert.strictEqual(a.errors, 0, 'instrument errors: ' + a.errors);
    assert.ok(a.counterDays > 0, 'daily counter snapshots recorded, counterDays=' + a.counterDays);
    assert.ok(a.deepTurns > 0, 'held turns taken, deepTurns=' + a.deepTurns);
    assert.deepStrictEqual(a, b, 'flag-on 12d deterministic: ' + JSON.stringify(a) + ' vs ' + JSON.stringify(b));
    console.log('    (12d 150208 armed x2: ' + JSON.stringify(a) + ')');
  });

  console.log('PASS ' + pass + '/' + pass);
})().catch(function (e) { console.error(e.stack); process.exitCode = 1; });
