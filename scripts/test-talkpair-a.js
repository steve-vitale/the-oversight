// test-talkpair-a.js — proof test for the talk+counter PAIRING pilot
// (arm sim-talkpair-a, run fleshout-20261128T1315Z).
//
// Legs: (a) driver flag units — paired sets TALK=1 + COUNTER=1,
// talk-only sets TALK=1 and unsets COUNTER, both explicit per leg so
// ambient env cannot leak; (b) live harness miniatures (12d, seed
// 150299 — OUTSIDE the pilot band 150249–150256, so the proof can
// never plant on a judged cell) on both legs: real held turns, zero
// instrument errors, deterministic; (c) real-engine counter-answer
// proof — the OBSERVABLE effect: a fabricated pendingCounter on a
// loaded game, staged fixture (fat pantry >= 12,000 kcal, the
// average state of a village that has survived to the counter stage,
// not a fresh village). Paired leg answers the table: the counter is
// cleared and exactly 1,500 kcal leaves the pantry, and the next
// proposeLink is a fresh judgment, not a blocked re-knock.
// Talk-only leg leaves the counter sitting and the next proposeLink
// still returns 'counter' from its guard (blocked re-knock); (d)
// analyzer fixtures — max-consecutive-pending-days, stall
// classification, the three-clause pair cost bar.
// Usage: node scripts/test-talkpair-a.js
'use strict';
const path = require('path');
const fs = require('fs');
const assert = require('assert');
const { spawnSync } = require('child_process');
const AN = require(path.join(__dirname, 'talkpair-analyze-20261128'));
const TCA = require(path.join(__dirname, 'talkturn-confirm-analyze-20261110'));
const DRV = require(path.join(__dirname, 'talkpair-driver-20261128'));
const TDRV = require(path.join(__dirname, 'talkturn-driver-20261110'));
const CINST = require(path.join(__dirname, 'counterclose-instrument-20261110'));
const { loadGame, setupGame, runDays, quietLog } = require(path.join(__dirname, 'sim-harness'));
const COMP = require(path.join(__dirname, 'policies', 'competent'));
const { competent, talkOn, counterAnswerOn, answerPendingCounter, COUNTER_SWEETEN_PANTRY_MIN, COUNTER_SWEETEN_KCAL } = COMP;

let pass = 0;
function ok(name, fn) { fn(); pass++; console.log('ok ' + pass + ' - ' + name); }
async function aok(name, fn) { await fn(); pass++; console.log('ok ' + pass + ' - ' + name); }

function withEnv(env, fn) {
  const prev = { talk: process.env.COMPETENT_TALK, counter: process.env.COUNTER_ANSWER };
  try {
    if (env.talk == null) delete process.env.COMPETENT_TALK; else process.env.COMPETENT_TALK = env.talk;
    if (env.counter == null) delete process.env.COUNTER_ANSWER; else process.env.COUNTER_ANSWER = env.counter;
    return fn();
  } finally {
    if (prev.talk == null) delete process.env.COMPETENT_TALK; else process.env.COMPETENT_TALK = prev.talk;
    if (prev.counter == null) delete process.env.COUNTER_ANSWER; else process.env.COUNTER_ANSWER = prev.counter;
  }
}

// --- Driver flag units. ---
ok('driver: setPairFlags paired sets TALK=1 + COUNTER=1; talk-only sets TALK=1, COUNTER unset', function () {
  DRV.setPairFlags('paired');
  assert.strictEqual(process.env.COMPETENT_TALK, '1');
  assert.strictEqual(process.env.COUNTER_ANSWER, '1');
  assert.strictEqual(talkOn(), true);
  assert.strictEqual(counterAnswerOn(), true);
  DRV.setPairFlags('talkonly');
  assert.strictEqual(process.env.COMPETENT_TALK, '1');
  assert.strictEqual(process.env.COUNTER_ANSWER, undefined);
  assert.strictEqual(talkOn(), true);
  assert.strictEqual(counterAnswerOn(), false);
  delete process.env.COMPETENT_TALK;
  delete process.env.COUNTER_ANSWER;
});

ok('driver: setPairFlags is explicit per leg — ambient COUNTER_ANSWER cannot leak into talk-only', function () {
  process.env.COUNTER_ANSWER = '1'; // ambient leak attempt
  DRV.setPairFlags('talkonly');
  assert.strictEqual(process.env.COUNTER_ANSWER, undefined, 'talk-only leg clears ambient COUNTER_ANSWER');
  delete process.env.COMPETENT_TALK;
  delete process.env.COUNTER_ANSWER;
});

// --- Analyzer fixtures. ---
function fakeDaily(pendingDays) {
  // pendingDays: array of day numbers with a counter pending.
  const days = [];
  for (let d = 1; d <= 150; d++) days.push({ day: d, pending: { counter: pendingDays.indexOf(d) !== -1 } });
  return days;
}

ok('analyzer: maxConsecutivePendingDays — one 133-day stretch reads 133; two stretches take the longest', function () {
  const long = [];
  for (let d = 17; d <= 149; d++) long.push(d); // the 150245 shape: 133 days
  assert.strictEqual(AN.maxConsecutivePendingDays({ daily: fakeDaily(long) }), 133);
  const two = [];
  for (let d = 10; d <= 25; d++) two.push(d);
  for (let d = 60; d <= 80; d++) two.push(d);
  assert.strictEqual(AN.maxConsecutivePendingDays({ daily: fakeDaily(two) }), 21, 'second stretch 60-80 is 21 days');
  assert.strictEqual(AN.maxConsecutivePendingDays({ daily: fakeDaily([]) }), 0, 'no counter at all');
  const answeredFast = [];
  for (let d = 10; d <= 11; d++) answeredFast.push(d);
  assert.strictEqual(AN.maxConsecutivePendingDays({ daily: fakeDaily(answeredFast) }), 2, 'answered next day: 2 pending days');
});

ok('analyzer: stall classification — pending counter at end is stalled; answered counter is not', function () {
  const stalled = { daily: fakeDaily([10, 11, 12]), proposeCalls: [{ day: 10, outcome: 'counter' }] };
  // TCA.counterOf reads the last snapshot's pending.counter; build a
  // last snapshot with the counter still open.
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

ok('analyzer: pair cost bar — three clauses, per-day form (no arm-only clause)', function () {
  const talkonly = { starvation: 2, deathsPer100Days: 70.0, median: 120 };
  const okPair = { starvation: 2, deathsPer100Days: 70.0, median: 130 };
  const badRate = { starvation: 2, deathsPer100Days: 77.1, median: 130 };
  const badStarve = { starvation: 5, deathsPer100Days: 70.0, median: 130 };
  const badMedian = { starvation: 2, deathsPer100Days: 70.0, median: 95 };
  assert.strictEqual(AN.costBarPair(okPair, talkonly).pass, true);
  assert.strictEqual(AN.costBarPair(badRate, talkonly).pass, false, 'rate 77.1 > 70.0*1.1=77.0');
  assert.strictEqual(AN.costBarPair(badStarve, talkonly).pass, false, 'starvation 5 > 2+2');
  assert.strictEqual(AN.costBarPair(badMedian, talkonly).pass, false, 'median 95 < 0.8*120=96');
  assert.strictEqual(AN.costBarPair(okPair, talkonly).reasons.length, 0);
});

ok('analyzer: answerSummary counts sweeten/walk by result class', function () {
  const j = {
    counter: {
      answers: [
        { day: 7, how: 'sweeten', result: 'formed-link' },
        { day: 20, how: 'sweeten', result: 'held-counter' },
        { day: 30, how: 'walk', result: 'refused-null' },
      ],
      ctx: { counterSweetened: 2, counterSweetenFormed: 1, counterWalked: 1, counterSweetenKcal: 3000 },
    },
  };
  const s = AN.answerSummary(j);
  assert.strictEqual(s.answerCalls, 3);
  assert.strictEqual(s.sweeten, 2);
  assert.strictEqual(s.sweetenFormed, 1);
  assert.strictEqual(s.sweetenHeld, 1);
  assert.strictEqual(s.walked, 1);
  assert.strictEqual(s.ctxSweetenKcal, 3000);
});

ok('driver: pair driver points at the pair corpus dir and RUN, not the confirm ones', function () {
  const src = fs.readFileSync(path.join(__dirname, 'talkpair-driver-20261128.js'), 'utf8');
  assert.ok(src.indexOf('perseed-talkpair-a') !== -1, 'pair outDir present');
  assert.ok(src.indexOf("RUN = 'talkpair'") !== -1, 'pair RUN default present');
  assert.ok(src.indexOf('talkpair-s') !== -1, 'pair file prefix present');
  assert.ok(src.indexOf('perseed-talkturn-confirm-b') === -1, 'confirm outDir must not appear');
  assert.ok(src.indexOf("RUN = 'talkturn-confirm'") === -1, 'confirm RUN default must not appear');
  assert.ok(src.indexOf('counter|sweeten|table is set') !== -1, 'counterconfirm say-wrap carried');
  assert.ok(src.indexOf('process.env.RAISER_SEAT') === -1, 'no RAISER_SEAT env access on either leg');
});

ok('driver: refuses to overwrite an existing per-seed file (live spawn)', function () {
  // Plant seed 150299 — OUTSIDE the pilot band (150249–150256) — so
  // the planted file can never collide with a judged corpus cell.
  const repo = path.join(__dirname, '..');
  const dir = path.join(repo, 'evidence', '2026-11-28', 'perseed-talkpair-a');
  const file = path.join(dir, 'talkpair-s150299-talkpair-paired.json');
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(file, '{}\n');
  try {
    const r = spawnSync(process.execPath, [path.join(__dirname, 'talkpair-driver-20261128.js')], {
      cwd: repo,
      env: Object.assign({}, process.env, { SEEDS: '150299', RUN: 'talkpair', TALKPAIR_MODE: 'paired', DAYS: '150' }),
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

(async function () {
  await aok('live: paired leg (TALK+COUNTER) 12d on seed 150299 takes real held turns, zero errors, deterministic', async function () {
    async function shortRun() {
      DRV.setPairFlags('paired');
      const { Game } = await loadGame({ seed: 150299, mode: 'competent-talkpair-test', fullTelemetry: false });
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
    assert.deepStrictEqual(a, b, 'paired 12d deterministic: ' + JSON.stringify(a) + ' vs ' + JSON.stringify(b));
    console.log('    (12d paired x2: ' + JSON.stringify(a) + ')');
  });

  await aok('live: talk-only leg (TALK, no COUNTER) 12d on seed 150299 takes held turns, zero errors', async function () {
    DRV.setPairFlags('talkonly');
    const { Game } = await loadGame({ seed: 150299, mode: 'competent-talkpair-test', fullTelemetry: false });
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
    delete process.env.COMPETENT_TALK;
    delete process.env.COUNTER_ANSWER;
    assert.strictEqual(rec.t.errors.length + cinst.t.instrumentErrors.length, 0);
    assert.ok(((lastCtx && lastCtx.deepTurns) || 0) > 0, 'held turns taken');
    console.log('    (12d talk-only: days=' + result.days + ' deepTurns=' + ((lastCtx && lastCtx.deepTurns) || 0) + ')');
  });

  await aok('live: real-engine counter answer — the observable pair effect (paired clears the table, talk-only leaves it sitting)', async function () {
    // Staged fixture: a village that has survived to the counter
    // stage — fat pantry (>= 12,000 kcal, the sweeten bar), a
    // fabricated pendingCounter. Same staging on both legs; the ONLY
    // difference is the COUNTER_ANSWER flag.
    async function stageGame() {
      const { Game } = await loadGame({ seed: 150299, mode: 'competent-talkpair-test', fullTelemetry: false });
      await setupGame(Game);
      const ovs = ((Game.state || {}).otherVillages || []);
      assert.ok(ovs.length > 1, 'at least two other villages exist');
      const target = ovs[0].id;
      const other = ovs[1].id;
      // Knowledge, the engine's own way: at setup the scholar knows no
      // village yet (contact lands over the first days), and a village
      // that has reached the counter stage has necessarily heard of
      // its neighbours — deliver village rumors for both targets, the
      // path knowsVillage itself reads ("rumor flag + delivered rumor").
      const sch = Game.state.scholar || (Game.state.scholar = {});
      sch.rumors = sch.rumors || [];
      // The rumor branch of knowsVillage also requires the village's
      // own rumored flag — set it, as the engine does when a rumor
      // about that village first circulates.
      ovs[0].rumored = true;
      ovs[1].rumored = true;
      sch.rumors.push({ type: 'village', villageId: target, delivered: true });
      sch.rumors.push({ type: 'village', villageId: other, delivered: true });
      assert.strictEqual(Game.knowsVillage(ovs[0]), true, 'counter target known via delivered rumor');
      assert.strictEqual(Game.knowsVillage(ovs[1]), true, 'second village known via delivered rumor');
      Game.state.village.pantry = Game.state.village.pantry || [];
      Game.state.village.pantry.push({ kcalEach: 5000, units: 4 });
      const before = ((Game.state.village.pantry || []).reduce(function (t, i) { return t + (i.kcalEach || 0) * (i.units || 1); }, 0));
      assert.ok(before >= 12000, 'fat pantry before answer: ' + before);
      Game.state.pendingCounter = { targetId: target, asSubordinate: true, tributeKcalPerWeek: 5000, day: 1 };
      return { Game: Game, target: target, other: other, before: before };
    }
    // Paired leg: the table gets answered.
    const p = await stageGame();
    const cinstP = CINST.install(p.Game);
    const ctxP = {};
    withEnv({ talk: '1', counter: '1' }, function () { answerPendingCounter(p.Game, ctxP); });
    const afterP = ((p.Game.state.village.pantry || []).reduce(function (t, i) { return t + (i.kcalEach || 0) * (i.units || 1); }, 0));
    assert.strictEqual(p.Game.state.pendingCounter, null, 'paired: counter cleared');
    assert.strictEqual(ctxP.counterSweetened, 1, 'paired: sweeten counted');
    assert.strictEqual(p.before - afterP, 1500, 'paired: exactly the 1500 kcal sweetener left the pantry (' + p.before + ' -> ' + afterP + ')');
    assert.strictEqual((ctxP.counterSweetenFormed || 0) + (ctxP.counterSweetenFailed || 0), 1, 'paired: exactly one sweeten outcome (formed XOR failed)');
    // The next propose is a fresh judgment, not a blocked re-knock:
    // ask a DIFFERENT known village, so the already-linked check on
    // the counter's own target cannot mask the judgment.
    const rP = p.Game.proposeLink(p.other);
    const lastProposeP = cinstP.t.propose[cinstP.t.propose.length - 1];
    assert.ok(lastProposeP, 'paired: propose recorded');
    assert.strictEqual(lastProposeP.villageId, p.other, 'paired: propose went to the second village');
    assert.strictEqual(lastProposeP.pendingBefore, false, 'paired: propose runs with no counter pending');
    assert.notStrictEqual(lastProposeP.kind, 'blocked-reknock', 'paired: not a blocked re-knock (kind=' + lastProposeP.kind + ', result=' + (rP === 'counter' ? 'counter' : (rP && typeof rP === 'object' ? 'formed' : String(rP))) + ')');
    cinstP.uninstall();
    console.log('    (paired: pantry ' + p.before + ' -> ' + afterP + ', formed=' + (ctxP.counterSweetenFormed || 0) + ' failed=' + (ctxP.counterSweetenFailed || 0) + ', next propose kind=' + lastProposeP.kind + ')');
    // Talk-only leg: the counter sits, the next propose is blocked.
    const t = await stageGame();
    const cinstT = CINST.install(t.Game);
    const ctxT = {};
    withEnv({ talk: '1', counter: undefined }, function () { answerPendingCounter(t.Game, ctxT); });
    assert.notStrictEqual(t.Game.state.pendingCounter, null, 'talk-only: counter still pending');
    assert.strictEqual(ctxT.counterSweetened, undefined, 'talk-only: no sweeten counted');
    assert.strictEqual(ctxT.counterWalked, undefined, 'talk-only: no walk counted');
    const rT = t.Game.proposeLink(t.other);
    assert.strictEqual(rT, 'counter', 'talk-only: proposeLink still returns counter from its guard');
    const lastProposeT = cinstT.t.propose[cinstT.t.propose.length - 1];
    assert.strictEqual(lastProposeT.kind, 'blocked-reknock', 'talk-only: the re-knock is blocked, not fresh');
    assert.strictEqual(lastProposeT.pendingBefore, true);
    cinstT.uninstall();
    console.log('    (talk-only: counter still pending, propose kind=' + lastProposeT.kind + ')');
    delete process.env.COMPETENT_TALK;
    delete process.env.COUNTER_ANSWER;
  });

  console.log('PASS ' + pass + '/' + pass);
})().catch(function (e) { console.error(e.stack); process.exitCode = 1; });

