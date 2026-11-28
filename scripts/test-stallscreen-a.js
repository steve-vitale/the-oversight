// test-stallscreen-a.js — proof test for the counter-stall SCREEN
// (arm sim-stallscreen-a, run fleshout-20261128T1615Z).
//
// Legs: (a) driver flag units — talk-only sets TALK=1 and unsets
// COUNTER, explicit so ambient env cannot leak a counter answer into
// the screen; the driver refuses any mode but talkonly; (b) live
// harness miniature (12d, seed 150299 — OUTSIDE the screen band, so
// the proof can never plant on a judged cell): real held turns, zero
// instrument errors, deterministic; (c) analyzer fixtures —
// propose-judgment banding (accept >= 55 / counter 35-54 / decline
// < 35, sweeten re-judgments kept separate, null scores unknown),
// max-consecutive-pending-days, stall classification, and the frozen
// screen verdict thresholds (0 fresh -> INSUFFICIENT-DATA, 1 ->
// SINGLE-SEED-CLASS, 2+ -> GO). The screen measures; it does not
// answer counters, so there is no counter-answer proof here — the
// talk-only leg leaving a counter pending is already proven by the
// talkpair proof's talk-only leg.
// Usage: node scripts/test-stallscreen-a.js
'use strict';
const path = require('path');
const fs = require('fs');
const assert = require('assert');
const { spawnSync } = require('child_process');
const AN = require(path.join(__dirname, 'stallscreen-analyze-20261128'));
const TCA = require(path.join(__dirname, 'talkturn-confirm-analyze-20261110'));
const DRV = require(path.join(__dirname, 'stallscreen-driver-20261128'));
const TDRV = require(path.join(__dirname, 'talkturn-driver-20261110'));
const CINST = require(path.join(__dirname, 'counterclose-instrument-20261110'));
const { loadGame, setupGame, runDays, quietLog } = require(path.join(__dirname, 'sim-harness'));
const COMP = require(path.join(__dirname, 'policies', 'competent'));
const { competent, talkOn, counterAnswerOn } = COMP;

let pass = 0;
function ok(name, fn) { fn(); pass++; console.log('ok ' + pass + ' - ' + name); }
async function aok(name, fn) { await fn(); pass++; console.log('ok ' + pass + ' - ' + name); }

// --- Driver flag units. ---
ok('driver: setTalkonlyFlags sets TALK=1 and unsets COUNTER, explicit per run', function () {
  process.env.COUNTER_ANSWER = '1'; // ambient leak attempt
  DRV.setTalkonlyFlags();
  assert.strictEqual(process.env.COMPETENT_TALK, '1');
  assert.strictEqual(process.env.COUNTER_ANSWER, undefined, 'talk-only screen clears ambient COUNTER_ANSWER');
  assert.strictEqual(talkOn(), true);
  assert.strictEqual(counterAnswerOn(), false);
  delete process.env.COMPETENT_TALK;
  delete process.env.COUNTER_ANSWER;
});

ok('driver: source points at the screen corpus dir and RUN, talk-only only, talkpair say-wrap unchanged', function () {
  const src = fs.readFileSync(path.join(__dirname, 'stallscreen-driver-20261128.js'), 'utf8');
  assert.ok(src.indexOf('perseed-stallscreen-a') !== -1, 'screen outDir present');
  assert.ok(src.indexOf("RUN = 'stallscreen'") !== -1, 'screen RUN default present');
  assert.ok(src.indexOf('stallscreen-s') !== -1, 'screen file prefix present');
  assert.ok(src.indexOf('perseed-talkpair-a') === -1, 'pair outDir must not appear');
  assert.ok(src.indexOf("RUN = 'talkpair'") === -1, 'pair RUN default must not appear');
  assert.ok(src.indexOf('counter|sweeten|table is set') !== -1, 'talkpair say-wrap carried unchanged (no #2809 fix)');
  assert.ok(src.indexOf('STALLSCREEN_MODE must be talkonly') !== -1, 'paired-mode refusal present');
  assert.ok(src.indexOf('process.env.RAISER_SEAT') === -1, 'no RAISER_SEAT env access');
  assert.ok(src.indexOf('COUNTER_ANSWER = ') === -1, 'driver never sets COUNTER_ANSWER');
});

ok('driver: refuses to overwrite an existing per-seed file (live spawn)', function () {
  // Plant seed 150299 — OUTSIDE the screen band — so the planted
  // file can never collide with a judged corpus cell.
  const repo = path.join(__dirname, '..');
  const dir = path.join(repo, 'evidence', '2026-11-28', 'perseed-stallscreen-a');
  const file = path.join(dir, 'stallscreen-s150299-stallscreen-talkonly.json');
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(file, '{}\n');
  try {
    const r = spawnSync(process.execPath, [path.join(__dirname, 'stallscreen-driver-20261128.js')], {
      cwd: repo,
      env: Object.assign({}, process.env, { SEEDS: '150299', RUN: 'stallscreen', DAYS: '150' }),
      encoding: 'utf8',
      timeout: 60000,
    });
    assert.strictEqual(r.status, 3, 'refuse exit code 3, got ' + r.status + ' stderr=' + (r.stderr || ''));
    assert.ok((r.stderr || '').indexOf('refusing to overwrite') !== -1, 'refuse message present: ' + (r.stderr || ''));
    assert.strictEqual(fs.readFileSync(file, 'utf8'), '{}\n', 'planted file untouched');
  } finally {
    try { fs.unlinkSync(file); } catch (e) {}
    try { fs.rmdirSync(dir); } catch (e) {}
  }
});

ok('driver: refuses paired mode without running any seed (live spawn)', function () {
  const repo = path.join(__dirname, '..');
  const dir = path.join(repo, 'evidence', '2026-11-28', 'perseed-stallscreen-a');
  const r = spawnSync(process.execPath, [path.join(__dirname, 'stallscreen-driver-20261128.js')], {
    cwd: repo,
    env: Object.assign({}, process.env, { SEEDS: '150299', RUN: 'stallscreen', STALLSCREEN_MODE: 'paired', DAYS: '150' }),
    encoding: 'utf8',
    timeout: 60000,
  });
  assert.strictEqual(r.status, 2, 'paired refusal exit code 2, got ' + r.status + ' stderr=' + (r.stderr || ''));
  assert.ok((r.stderr || '').indexOf('talk-only') !== -1, 'refusal message present: ' + (r.stderr || ''));
  assert.ok(!fs.existsSync(path.join(dir, 'stallscreen-s150299-stallscreen-talkonly.json')), 'no seed file written on refusal');
});

// --- Analyzer fixtures. ---
function fakeDaily(pendingDays) {
  const days = [];
  for (let d = 1; d <= 150; d++) days.push({ day: d, pending: { counter: pendingDays.indexOf(d) !== -1 } });
  return days;
}

ok('analyzer: judgmentBands — accept/counter/decline bands, sweeten kept separate, null is unknown', function () {
  const j = {
    counter: {
      judgments: [
        { day: 10, score: 80, caller: 'proposeLink' },
        { day: 12, score: 55, caller: 'proposeLink' },
        { day: 14, score: 54, caller: 'proposeLink' },
        { day: 16, score: 35, caller: 'proposeLink' },
        { day: 18, score: 34, caller: 'proposeLink' },
        { day: 20, score: 0, caller: 'proposeLink' },
        { day: 22, score: null, caller: 'proposeLink' },
        { day: 24, score: 90, caller: 'answerCounter-sweeten' },
        { day: 26, score: 40, caller: 'answerCounter-sweeten' },
      ],
    },
  };
  const b = AN.judgmentBands(j);
  assert.deepStrictEqual(b.propose, { accept: 2, counter: 2, decline: 2, unknown: 1, total: 7 }, '55 is accept, 54/35 counter, 34/0 decline, null unknown');
  assert.deepStrictEqual(b.sweetenRejudge, { accept: 1, counter: 1, decline: 0, unknown: 0, total: 2 }, 'sweeten re-judgments never mixed into propose bands');
  assert.strictEqual(b.proposeScores.length, 7);
});

ok('analyzer: maxConsecutivePendingDays — one 133-day stretch reads 133; two stretches take the longest', function () {
  const long = [];
  for (let d = 17; d <= 149; d++) long.push(d); // the 150245 shape: 133 days
  assert.strictEqual(AN.maxConsecutivePendingDays({ daily: fakeDaily(long) }), 133);
  const two = [];
  for (let d = 10; d <= 25; d++) two.push(d);
  for (let d = 60; d <= 80; d++) two.push(d);
  assert.strictEqual(AN.maxConsecutivePendingDays({ daily: fakeDaily(two) }), 21, 'second stretch 60-80 is 21 days');
  assert.strictEqual(AN.maxConsecutivePendingDays({ daily: fakeDaily([]) }), 0, 'no counter at all');
});

ok('analyzer: stall classification — pending counter at end is stalled; answered counter is not', function () {
  const stalled = { daily: fakeDaily([10, 11, 12]), proposeCalls: [{ day: 10, outcome: 'counter' }] };
  stalled.daily = stalled.daily.map(function (d) { return d.day >= 10 ? { day: d.day, pending: { counter: true } } : d; });
  const r1 = TCA.counterOf(stalled);
  assert.strictEqual(r1.stalledAtEnd, true);
  assert.strictEqual(r1.fresh, 1);
  const answered = { daily: fakeDaily([10, 11]), proposeCalls: [{ day: 10, outcome: 'counter' }] };
  const r2 = TCA.counterOf(answered);
  assert.strictEqual(r2.stalledAtEnd, false, 'counter answered by day 12: last snapshot clear');
  assert.strictEqual(r2.fresh, 1);
  assert.strictEqual(r2.pendingCounterDays, 2);
});

ok('analyzer: screenVerdict thresholds — 0 INSUFFICIENT-DATA, 1 SINGLE-SEED-CLASS, 2+ GO', function () {
  const v0 = AN.screenVerdict(0);
  assert.strictEqual(v0.verdict, 'INSUFFICIENT-DATA');
  assert.strictEqual(v0.go, false);
  assert.strictEqual(v0.insufficientData, true);
  const v1 = AN.screenVerdict(1);
  assert.strictEqual(v1.verdict, 'SINGLE-SEED-CLASS');
  assert.strictEqual(v1.go, false, 'exactly one fresh counter is NOT a GO');
  assert.strictEqual(v1.singleSeedClass, true);
  assert.strictEqual(AN.screenVerdict(2).verdict, 'GO');
  assert.strictEqual(AN.screenVerdict(2).go, true);
  assert.strictEqual(AN.screenVerdict(5).verdict, 'GO');
});

(async function () {
  await aok('live: talk-only leg 12d on seed 150299 takes real held turns, zero errors, deterministic', async function () {
    async function shortRun() {
      DRV.setTalkonlyFlags();
      const { Game } = await loadGame({ seed: 150299, mode: 'competent-stallscreen-test', fullTelemetry: false });
      await setupGame(Game);
      const cinst = CINST.install(Game);
      const rec = TDRV.createTalkRecorder(Game);
      rec.install();
      let lastCtx = null;
      const wrapped = Object.assign({}, competent, {
        daily: function (Gm, ctx) { lastCtx = ctx; try { return competent.daily(Gm, ctx); } finally { cinst.snapshotDay(); } },
      });
      let result = null;
      await quietLog(async function () { result = await runDays(Game, wrapped, { days: 12, manifest: undefined, sampleEvery: 30 }); });
      rec.uninstall();
      cinst.uninstall();
      let standing = null;
      try { standing = Game.villageStandingTotal ? Game.villageStandingTotal() : null; } catch (e) {}
      return {
        days: result.days, standing: standing,
        deepTurns: (lastCtx && lastCtx.deepTurns) || 0, talks: rec.t.talks, turns: rec.t.turns,
        errors: rec.t.errors.length + cinst.t.instrumentErrors.length,
        counterAnswers: (cinst.t.answers || []).length,
      };
    }
    const a = await shortRun();
    const b = await shortRun();
    delete process.env.COMPETENT_TALK;
    delete process.env.COUNTER_ANSWER;
    assert.strictEqual(a.errors, 0, 'instrument errors: ' + a.errors);
    assert.ok(a.deepTurns > 0, 'held turns taken, deepTurns=' + a.deepTurns);
    assert.strictEqual(a.counterAnswers, 0, 'talk-only screen answers no counter in 12d');
    assert.deepStrictEqual(a, b, 'talk-only 12d deterministic: ' + JSON.stringify(a) + ' vs ' + JSON.stringify(b));
    console.log('    (12d talk-only x2: ' + JSON.stringify(a) + ')');
  });

  console.log('PASS ' + pass + '/' + pass);
})().catch(function (e) { console.error(e.stack); process.exitCode = 1; });
