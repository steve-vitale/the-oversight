// test-pairconfirm2-a.js — proof test for the counter-enriched pair
// CONFIRM (arm sim-pairconfirm2-a, run fleshout-20261204T2015Z).
// Legs: (a) driver flag units — paired TALK=1+COUNTER=1, talk-only
// TALK=1 COUNTER unset, PARTYSTART=1 + RAISER_SEAT unset on BOTH,
// ambient env cannot leak; (b) analyzer verdict fixtures — every
// frozen branch: GO, NO-GO (P1/P2/P3 misses), HELD (guardrail,
// both deaths definitions), VACUOUS on each gate G1/G2/G3;
// (c) live staged-counter observable effect (talkpair proof shape,
// seed 150299 outside judged set, fat-pantry fixture = a village
// that survived to the counter stage): paired clears the table,
// exactly 1,500 kcal leaves, next propose is fresh; talk-only
// leaves it sitting, next propose is a blocked re-knock;
// (d) live miniatures both legs, deterministic, zero errors;
// (e) driver refuses overwrite. Must pass BEFORE and AFTER corpus.
// Usage: node scripts/test-pairconfirm2-a.js
'use strict';
const path = require('path');
const fs = require('fs');
const assert = require('assert');
const { spawnSync } = require('child_process');
const AN = require(path.join(__dirname, 'pairconfirm2-analyze-20261204'));
const DRV = require(path.join(__dirname, 'pairconfirm2-driver-20261204'));
const TDRV = require(path.join(__dirname, 'talkturn-driver-20261110'));
const CINST = require(path.join(__dirname, 'counterclose-instrument-20261110'));
const { loadGame, setupGame, runDays, quietLog } = require(path.join(__dirname, 'sim-harness'));
const COMP = require(path.join(__dirname, 'policies', 'competent'));
const { competent, talkOn, counterAnswerOn, raiserSeatOn, answerPendingCounter } = COMP;

let pass = 0;
function ok(name, fn) { fn(); pass++; console.log('ok ' + pass + ' - ' + name); }
async function aok(name, fn) { await fn(); pass++; console.log('ok ' + pass + ' - ' + name); }
function clearEnv() {
  delete process.env.COMPETENT_TALK; delete process.env.COUNTER_ANSWER;
  delete process.env.PARTYSTART; delete process.env.RAISER_SEAT;
}

// --- Driver flag units. ---
ok('driver: paired sets TALK=1 COUNTER=1 PARTYSTART=1, RAISER_SEAT unset; talk-only unsets COUNTER only', function () {
  process.env.RAISER_SEAT = '1'; // ambient leak attempt
  process.env.PARTYSTART = '0';
  DRV.setPairFlags('paired');
  assert.strictEqual(process.env.COMPETENT_TALK, '1');
  assert.strictEqual(process.env.COUNTER_ANSWER, '1');
  assert.strictEqual(process.env.PARTYSTART, '1');
  assert.strictEqual(process.env.RAISER_SEAT, undefined);
  assert.strictEqual(talkOn(), true);
  assert.strictEqual(counterAnswerOn(), true);
  assert.strictEqual(raiserSeatOn(), true); // talkflip-b: RAISER_SEAT unset now defaults ON (driver deletes it; not rewritten)
  process.env.RAISER_SEAT = '1';
  DRV.setPairFlags('talkonly');
  assert.strictEqual(process.env.COMPETENT_TALK, '1');
  assert.strictEqual(process.env.COUNTER_ANSWER, undefined);
  assert.strictEqual(process.env.PARTYSTART, '1');
  assert.strictEqual(process.env.RAISER_SEAT, undefined);
  assert.strictEqual(counterAnswerOn(), false);
  clearEnv();
});

ok('driver: source — confirm corpus dir, #2809 say-wrap fix (no bare counter term), counterSays bucket', function () {
  const src = fs.readFileSync(path.join(__dirname, 'pairconfirm2-driver-20261204.js'), 'utf8');
  assert.ok(src.indexOf('perseed-pairconfirm2-a') !== -1);
  assert.ok(src.indexOf("RUN = 'pairconfirm2'") !== -1);
  assert.ok(src.indexOf('pairconfirm2-s') !== -1);
  assert.ok(src.indexOf('perseed-talkpair-a') === -1);
  assert.ok(src.indexOf("table is set|won't bow") !== -1, 'negotiation-specific counter pattern');
  assert.ok(src.indexOf('standing|counter|sweeten') === -1, 'bare counter term gone (#2809)');
  assert.ok(src.indexOf('counterSays') !== -1, 'counter bucket present');
  assert.ok(src.indexOf("process.env.PARTYSTART = '1'") !== -1);
  assert.ok(src.indexOf('delete process.env.RAISER_SEAT') !== -1);
});

ok('driver: refuses to overwrite an existing per-seed file (live spawn)', function () {
  const repo = path.join(__dirname, '..');
  const dir = path.join(repo, 'evidence', '2026-12-04', 'perseed-pairconfirm2-a');
  const file = path.join(dir, 'pairconfirm2-s150299-pairconfirm2-paired.json');
  fs.mkdirSync(dir, { recursive: true });
  assert.ok(!fs.existsSync(file), 'proof plant must not collide with a judged cell');
  fs.writeFileSync(file, '{}\n');
  try {
    const r = spawnSync(process.execPath, [path.join(__dirname, 'pairconfirm2-driver-20261204.js')], {
      cwd: repo,
      env: Object.assign({}, process.env, { SEEDS: '150299', RUN: 'pairconfirm2', PAIRCONFIRM2_MODE: 'paired', DAYS: '150' }),
      encoding: 'utf8', timeout: 60000,
    });
    assert.strictEqual(r.status, 3, 'refuse exit 3, got ' + r.status + ' ' + (r.stderr || ''));
    assert.ok((r.stderr || '').indexOf('refusing to overwrite') !== -1);
    assert.strictEqual(fs.readFileSync(file, 'utf8'), '{}\n', 'planted file untouched');
  } finally {
    try { fs.unlinkSync(file); } catch (e) {}
  }
});

// --- Analyzer verdict fixtures. ---
function row(seed, o) {
  o = o || {};
  return {
    seed: seed, days: o.days != null ? o.days : 150,
    secondLinkFormed: !!o.second, secondLinksViaRaise: o.viaRaise || 0,
    maxPendingDays: o.maxPend || 0,
    counter: { fresh: o.fresh || 0, blocked: o.blocked || 0, pendingCounterDays: o.pendDays || 0, stalledAtEnd: !!o.stalled },
    answers: { answerCalls: o.answers || 0 },
    deaths: { total: o.deaths != null ? o.deaths : 100, player: o.playerDeaths || 0, villager: (o.deaths != null ? o.deaths : 100) - (o.playerDeaths || 0), starvation: o.starv || 0 },
  };
}
// 16-seed shape: known 3 stall talk-only (second 1/3, viaRaise 0),
// fresh 1 stalls, rest form second links; paired clears all.
function fixture(mut) {
  const known = AN.KNOWN_SEEDS, fresh = AN.FRESH_SEEDS;
  const talkonly = [], paired = [];
  known.forEach(function (s, i) {
    talkonly.push(row(s, { fresh: 1, maxPend: 140, stalled: true, second: i === 1, viaRaise: 0 }));
    paired.push(row(s, { fresh: 1, maxPend: 2, answers: 1, second: true, viaRaise: 3 }));
  });
  fresh.forEach(function (s, i) {
    if (i === 0) {
      talkonly.push(row(s, { fresh: 1, maxPend: 100, stalled: true, second: false, viaRaise: 0 }));
      paired.push(row(s, { fresh: 1, maxPend: 1, answers: 1, second: true, viaRaise: 2 }));
    } else {
      talkonly.push(row(s, { second: true, viaRaise: 2 }));
      paired.push(row(s, { second: true, viaRaise: 2 }));
    }
  });
  if (mut) mut(paired, talkonly);
  return AN.judgePair(paired, talkonly);
}

ok('analyzer: clean confirm fixture is GO (gate + P1/P2/P3 + guardrail)', function () {
  const v = fixture(null);
  assert.strictEqual(v.gate.pass, true, JSON.stringify(v.gate));
  assert.strictEqual(v.p1, true);
  assert.strictEqual(v.pairedSecond, 16);
  assert.strictEqual(v.talkonlySecond, 13);
  assert.strictEqual(v.p2, true, '+3 second links');
  assert.strictEqual(v.p3, true, 'viaRaise ' + v.pairedViaRaise + ' vs ' + v.talkonlyViaRaise);
  assert.strictEqual(v.guardrail.pass, true);
  assert.strictEqual(v.verdict, 'GO');
});

ok('analyzer: gate failures are VACUOUS, never GO/NO-GO (G1 known, G2 fresh, G3 answers)', function () {
  const g1 = fixture(function (p, t) { t[0].counter.fresh = 0; });
  assert.strictEqual(g1.gate.g1, false);
  assert.strictEqual(g1.verdict, 'VACUOUS/INSUFFICIENT-DATA');
  const g2 = fixture(function (p, t) {
    t.forEach(function (r) { if (AN.FRESH_SEEDS.indexOf(r.seed) !== -1) r.counter.fresh = 0; });
  });
  assert.strictEqual(g2.gate.g2, false);
  assert.strictEqual(g2.verdict, 'VACUOUS/INSUFFICIENT-DATA');
  const g3 = fixture(function (p) { p.forEach(function (r) { r.answers.answerCalls = 0; }); });
  assert.strictEqual(g3.gate.g3, false);
  assert.strictEqual(g3.verdict, 'VACUOUS/INSUFFICIENT-DATA');
});

ok('analyzer: P1 uncleared stall / P2 short / P3 short are NO-GO under a passing gate', function () {
  const p1 = fixture(function (p) { p[0].maxPendingDays = 90; p[0].counter.stalledAtEnd = true; });
  assert.strictEqual(p1.gate.pass, true);
  assert.strictEqual(p1.p1, false);
  assert.strictEqual(p1.verdict, 'NO-GO');
  const p2 = fixture(function (p, t) {
    // paired second only +1: un-form two paired fresh seconds
    let n = 0;
    p.forEach(function (r) { if (AN.FRESH_SEEDS.indexOf(r.seed) !== -1 && r.secondLinkFormed && n < 2) { r.secondLinkFormed = false; n++; } });
  });
  assert.strictEqual(p2.p2, false, 'paired ' + p2.pairedSecond + ' vs talkonly ' + p2.talkonlySecond);
  assert.strictEqual(p2.verdict, 'NO-GO');
  const p3 = fixture(function (p, t) { p.forEach(function (r) { r.secondLinksViaRaise = 0; }); t.forEach(function (r) { r.secondLinksViaRaise = 0; }); });
  assert.strictEqual(p3.p3, false);
  assert.strictEqual(p3.verdict, 'NO-GO');
});

ok('analyzer: guardrail breach is HELD — total deaths, villager deaths, starvation, median', function () {
  const total = fixture(function (p) { p.forEach(function (r) { r.deaths.total = 130; r.deaths.villager = 130; }); });
  assert.strictEqual(total.primary, true);
  assert.strictEqual(total.guardrail.pass, false);
  assert.strictEqual(total.verdict, 'HELD');
  // Villager definition alone: same totals, but talk-only deaths are
  // mostly the player, paired deaths are villagers.
  const vill = fixture(function (p, t) {
    t.forEach(function (r) { r.deaths.player = 60; r.deaths.villager = 40; });
    p.forEach(function (r) { r.deaths.player = 0; r.deaths.villager = 100; });
  });
  assert.strictEqual(vill.guardrail.pass, false, JSON.stringify(vill.guardrail.reasons));
  assert.ok(vill.guardrail.reasons.some(function (x) { return x.indexOf('villager') !== -1; }));
  assert.strictEqual(vill.verdict, 'HELD');
  const starv = fixture(function (p) { p[0].deaths.starvation = 3; });
  assert.strictEqual(starv.verdict, 'HELD');
  const med = fixture(function (p) { p.forEach(function (r) { r.days = 100; }); });
  assert.strictEqual(med.verdict, 'HELD', JSON.stringify(med.guardrail.reasons));
});

ok('analyzer: seed sets are the prereg sets (known 3 + fresh 150281-150293)', function () {
  assert.deepStrictEqual(AN.KNOWN_SEEDS, [150261, 150270, 150274]);
  assert.strictEqual(AN.FRESH_SEEDS.length, 13);
  assert.strictEqual(AN.FRESH_SEEDS[0], 150281);
  assert.strictEqual(AN.FRESH_SEEDS[12], 150293);
});

(async function () {
  await aok('live: staged counter — paired clears the table (1,500 kcal, fresh next propose), talk-only stalls (blocked re-knock)', async function () {
    async function stageGame() {
      const { Game } = await loadGame({ seed: 150299, mode: 'competent-pairconfirm2-test', fullTelemetry: false });
      await setupGame(Game);
      const ovs = ((Game.state || {}).otherVillages || []);
      assert.ok(ovs.length > 1, 'at least two other villages');
      const target = ovs[0].id, other = ovs[1].id;
      const sch = Game.state.scholar || (Game.state.scholar = {});
      sch.rumors = sch.rumors || [];
      ovs[0].rumored = true; ovs[1].rumored = true;
      sch.rumors.push({ type: 'village', villageId: target, delivered: true });
      sch.rumors.push({ type: 'village', villageId: other, delivered: true });
      assert.strictEqual(Game.knowsVillage(ovs[0]), true);
      assert.strictEqual(Game.knowsVillage(ovs[1]), true);
      Game.state.village.pantry = Game.state.village.pantry || [];
      Game.state.village.pantry.push({ kcalEach: 5000, units: 4 });
      const before = Game.state.village.pantry.reduce(function (t, i) { return t + (i.kcalEach || 0) * (i.units || 1); }, 0);
      assert.ok(before >= 12000, 'fat pantry (survived-to-counter fixture): ' + before);
      Game.state.pendingCounter = { targetId: target, asSubordinate: true, tributeKcalPerWeek: 5000, day: 1 };
      return { Game: Game, target: target, other: other, before: before };
    }
    const p = await stageGame();
    const cinstP = CINST.install(p.Game);
    const ctxP = {};
    DRV.setPairFlags('paired');
    answerPendingCounter(p.Game, ctxP);
    const afterP = p.Game.state.village.pantry.reduce(function (t, i) { return t + (i.kcalEach || 0) * (i.units || 1); }, 0);
    assert.strictEqual(p.Game.state.pendingCounter, null, 'paired: counter cleared');
    assert.strictEqual(ctxP.counterSweetened, 1);
    assert.strictEqual(p.before - afterP, 1500, 'paired: exactly 1,500 kcal sweetener');
    p.Game.proposeLink(p.other);
    const lastP = cinstP.t.propose[cinstP.t.propose.length - 1];
    assert.strictEqual(lastP.pendingBefore, false, 'paired: next propose has no counter pending');
    assert.notStrictEqual(lastP.kind, 'blocked-reknock', 'paired: fresh judgment, kind=' + lastP.kind);
    cinstP.uninstall();
    console.log('    (paired: pantry ' + p.before + ' -> ' + afterP + ', formed=' + (ctxP.counterSweetenFormed || 0) + ' failed=' + (ctxP.counterSweetenFailed || 0) + ', next propose kind=' + lastP.kind + ')');

    const t = await stageGame();
    const cinstT = CINST.install(t.Game);
    const ctxT = {};
    DRV.setPairFlags('talkonly');
    answerPendingCounter(t.Game, ctxT);
    assert.notStrictEqual(t.Game.state.pendingCounter, null, 'talk-only: counter still pending');
    assert.strictEqual(ctxT.counterSweetened, undefined);
    const rT = t.Game.proposeLink(t.other);
    assert.strictEqual(rT, 'counter', 'talk-only: propose returns counter from guard');
    const lastT = cinstT.t.propose[cinstT.t.propose.length - 1];
    assert.strictEqual(lastT.kind, 'blocked-reknock');
    assert.strictEqual(lastT.pendingBefore, true);
    cinstT.uninstall();
    console.log('    (talk-only: counter pending, propose kind=' + lastT.kind + ')');
    clearEnv();
  });

  await aok('live: miniatures both legs 12d seed 150299 — held turns, zero errors, paired deterministic', async function () {
    async function shortRun(mode) {
      DRV.setPairFlags(mode);
      const { Game } = await loadGame({ seed: 150299, mode: 'competent-pairconfirm2-test', fullTelemetry: false });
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
      rec.uninstall(); cinst.uninstall();
      let standing = null;
      try { standing = Game.villageStandingTotal ? Game.villageStandingTotal() : null; } catch (e) {}
      return {
        days: result.days, standing: standing,
        deepTurns: (lastCtx && lastCtx.deepTurns) || 0,
        talks: rec.t.talks, turns: rec.t.turns,
        errors: rec.t.errors.length + cinst.t.instrumentErrors.length,
      };
    }
    const a = await shortRun('paired');
    const b = await shortRun('paired');
    const c = await shortRun('talkonly');
    clearEnv();
    assert.strictEqual(a.errors, 0);
    assert.strictEqual(c.errors, 0);
    assert.ok(a.deepTurns > 0, 'paired held turns ' + a.deepTurns);
    assert.ok(c.deepTurns > 0, 'talk-only held turns ' + c.deepTurns);
    assert.deepStrictEqual(a, b, 'paired deterministic');
    console.log('    (12d paired x2 ' + JSON.stringify(a) + '; talk-only ' + JSON.stringify(c) + ')');
  });

  console.log('PASS ' + pass + '/' + pass);
})().catch(function (e) { console.error(e.stack); process.exitCode = 1; });
