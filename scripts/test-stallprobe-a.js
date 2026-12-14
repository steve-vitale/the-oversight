// test-stallprobe-a.js — proof for counter-answer flip re-judge
// (arm sim-stallprobe-a). Flag units (TIERSTRIKE pinned), analyzer
// fixtures (gate >=3/>=3, starvation RATE clause), live staged counter,
// miniatures determinism/off-mode, overwrite refusal. BEFORE+AFTER corpus.
// Usage: node scripts/test-stallprobe-a.js
'use strict';
const path = require('path');
const fs = require('fs');
const assert = require('assert');
const { spawnSync } = require('child_process');
const AN = require(path.join(__dirname, 'stallprobe-analyze-20261204'));
const DRV = require(path.join(__dirname, 'stallprobe-driver-20261204'));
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
  delete process.env.PARTYSTART; delete process.env.RAISER_SEAT; delete process.env.TIERSTRIKE;
}

// --- Driver flag units. ---
ok('driver: paired sets TALK=1 COUNTER=1 PARTYSTART=1 TIERSTRIKE=1, RAISER_SEAT unset; talk-only unsets COUNTER only', function () {
  process.env.RAISER_SEAT = '1'; // ambient leak attempt
  process.env.PARTYSTART = '0'; process.env.TIERSTRIKE = '0';
  DRV.setPairFlags('paired');
  assert.strictEqual(process.env.COMPETENT_TALK, '1');
  assert.strictEqual(process.env.COUNTER_ANSWER, '1');
  assert.strictEqual(process.env.PARTYSTART, '1');
  assert.strictEqual(process.env.TIERSTRIKE, '1');
  assert.strictEqual(process.env.RAISER_SEAT, undefined);
  assert.strictEqual(talkOn(), true);
  assert.strictEqual(counterAnswerOn(), true);
  assert.strictEqual(raiserSeatOn(), true); // talkflip-b: RAISER_SEAT unset now defaults ON (driver deletes it; not rewritten)
  process.env.RAISER_SEAT = '1';
  DRV.setPairFlags('talkonly');
  assert.strictEqual(process.env.COMPETENT_TALK, '1');
  assert.strictEqual(process.env.COUNTER_ANSWER, undefined);
  assert.strictEqual(process.env.PARTYSTART, '1');
  assert.strictEqual(process.env.TIERSTRIKE, '1');
  assert.strictEqual(process.env.RAISER_SEAT, undefined);
  assert.strictEqual(counterAnswerOn(), false);
  clearEnv();
});

ok('driver: source — confirm corpus dir, #2809 say-wrap fix (no bare counter term), counterSays bucket', function () {
  const src = fs.readFileSync(path.join(__dirname, 'stallprobe-driver-20261204.js'), 'utf8');
  assert.ok(src.indexOf('perseed-stallprobe-a') !== -1);
  assert.ok(src.indexOf("RUN = 'stallprobe'") !== -1);
  assert.ok(src.indexOf('stallprobe-s') !== -1);
  assert.ok(src.indexOf('perseed-pairconfirm2-a') === -1);
  assert.ok(src.indexOf('gift talks') !== -1, 'gift-talks sweeten capture');
  assert.ok(src.indexOf("process.env.TIERSTRIKE = '1'") !== -1);
  assert.ok(src.indexOf("table is set|won't bow") !== -1, 'negotiation-specific counter pattern');
  assert.ok(src.indexOf('standing|counter|sweeten') === -1, 'bare counter term gone (#2809)');
  assert.ok(src.indexOf('counterSays') !== -1, 'counter bucket present');
  assert.ok(src.indexOf("process.env.PARTYSTART = '1'") !== -1);
  assert.ok(src.indexOf('delete process.env.RAISER_SEAT') !== -1);
  assert.ok(src.indexOf('perseed-counterrejudge-a') === -1);
  for (const pat of ['gift talks', 'takes the food', 'walk away from', "take .*'s terms", "can't cover the sweetener"])
    assert.ok(src.indexOf(pat) !== -1, 'capture pattern ' + pat);
});

ok('capture: COUNTER_SAY_RE matches every answerCounter path line (sweetenvoice), staging; decoys rejected', function () {
  const RE = DRV.COUNTER_SAY_RE;
  const lines = [
    "You take Ashford's terms — the covenant stands, and every fire pours 2,500 kcal a week into the shared pool.",
    "You take Ashford's terms — the charter stands, tariff 1,200 kcal a week.",
    "You take Ashford's terms — no gift, no haggling left. The price they named is the price Haven pays.",
    "The pantry can't cover the sweetener for Ashford — only 900 kcal to hand.",
    "You send Ashford 1,500 kcal of Haven's food — no strings, just weight behind your words. The gift talks. Ashford reconsiders — at YOUR terms.",
    'Ashford takes the food — all 1,500 kcal of it — and turns you away anyway. The gift is gone.',
    "You walk away from Ashford's table. They'll remember you came.",
    '⛓️ Ashford doesn\'t say no. They say: "They won\'t bow to Haven." The table is set — accept their terms, sweeten the offer, or walk away.',
  ];
  for (const l of lines) assert.ok(RE.test(l), 'capture misses: ' + l);
  for (const d of ['She leans on the kitchen counter.', 'A counter-tactic: feint left.', 'The counterweight groans.'])
    assert.ok(!RE.test(d), 'capture floods on decoy: ' + d);
});

ok('driver: refuses to overwrite an existing per-seed file (live spawn)', function () {
  const repo = path.join(__dirname, '..');
  const dir = path.join(repo, 'evidence', '2026-12-04', 'perseed-stallprobe-a');
  const file = path.join(dir, 'stallprobe-s150299-stallprobe-paired.json');
  fs.mkdirSync(dir, { recursive: true });
  assert.ok(!fs.existsSync(file), 'proof plant must not collide with a judged cell');
  fs.writeFileSync(file, '{}\n');
  try {
    const r = spawnSync(process.execPath, [path.join(__dirname, 'stallprobe-driver-20261204.js')], {
      cwd: repo,
      env: Object.assign({}, process.env, { SEEDS: '150299', RUN: 'stallprobe', STALLPROBE_MODE: 'paired', DAYS: '150' }),
      encoding: 'utf8', timeout: 60000,
    });
    assert.strictEqual(r.status, 3, 'refuse exit 3, got ' + r.status + ' ' + (r.stderr || ''));
    assert.ok((r.stderr || '').indexOf('refusing to overwrite') !== -1);
    assert.strictEqual(fs.readFileSync(file, 'utf8'), '{}\n', 'planted file untouched');
  } finally {
    try { fs.unlinkSync(file); } catch (e) {}
  }
});

// --- Analyzer DIAG fixtures. ---
function row(seed, o) {
  o = o || {};
  return {
    seed: seed, days: o.days != null ? o.days : 150,
    secondLinkFormed: !!o.second, secondLinksViaRaise: o.viaRaise || 0,
    maxPendingDays: o.maxPend || 0,
    proposeScores: (o.scores || [70]).map(function (x, i) { return { day: 30 + i, score: x, targetId: 'village_1' }; }),
    counter: { fresh: o.fresh || 0, blocked: o.blocked || 0, pendingCounterDays: o.pendDays || 0, stalledAtEnd: !!o.stalled },
    answers: { answerCalls: o.answers || 0 },
    deaths: { total: o.deaths != null ? o.deaths : 100, player: o.playerDeaths || 0, villager: (o.deaths != null ? o.deaths : 100) - (o.playerDeaths || 0), starvation: o.starv || 0 },
  };
}
function fixture(stallTalk, stallPaired) {
  const talkonly = [], paired = [];
  AN.KNOWN_SEEDS.forEach(function (seed, i) {
    talkonly.push(row(seed, stallTalk[i] || {}));
    paired.push(row(seed, (stallPaired && stallPaired[i]) || {}));
  });
  AN.FRESH_SEEDS.forEach(function (seed) { talkonly.push(row(seed, {})); paired.push(row(seed, {})); });
  return AN.judgeDiag(paired, talkonly);
}

ok('analyzer: DIAG-GO when >=2/3 stall seeds stage/stall talk-only', function () {
  const v = fixture([{ fresh: 1, maxPend: 140, stalled: true, scores: [44] }, { fresh: 1, maxPend: 5, scores: [50] }, { scores: [70] }]);
  assert.strictEqual(v.stagedOrStalled, 2);
  assert.strictEqual(v.verdict, 'DIAG-GO');
  const v3 = fixture([{ fresh: 1, maxPend: 140 }, { fresh: 1, maxPend: 90 }, { fresh: 2, maxPend: 40 }]);
  assert.strictEqual(v3.verdict, 'DIAG-GO');
});

ok('analyzer: DIAG-NO-GO when 0/3 stage and all stall propose scores >54', function () {
  const v = fixture([{ scores: [57, 84] }, { scores: [60] }, { scores: [55, 71] }]);
  assert.strictEqual(v.stagedOrStalled, 0);
  assert.strictEqual(v.verdict, 'DIAG-NO-GO');
  assert.deepStrictEqual(v.stallDetail.map(function (d) { return d.proposeScores; }), [[57, 84], [60], [55, 71]]);
});

ok('analyzer: DIAG-MIXED for 1/3, or 0/3 with a decline (<35) mixed in, or no judgments', function () {
  assert.strictEqual(fixture([{ fresh: 1, maxPend: 100, scores: [40] }, { scores: [70] }, { scores: [70] }]).verdict, 'DIAG-MIXED');
  assert.strictEqual(fixture([{ scores: [20, 70] }, { scores: [70] }, { scores: [70] }]).verdict, 'DIAG-MIXED');
  assert.strictEqual(fixture([{ scores: [] }, { scores: [70] }, { scores: [70] }]).verdict, 'DIAG-MIXED');
});

ok('analyzer: seed set is 3 known-stall + fresh 150401-150405', function () {
  assert.deepStrictEqual(AN.KNOWN_SEEDS, [150261, 150270, 150274]);
  assert.deepStrictEqual(AN.FRESH_SEEDS, [150401, 150402, 150403, 150404, 150405]);
});

(async function () {
  await aok('live: staged counter — paired clears the table (1,500 kcal, fresh next propose), talk-only stalls (blocked re-knock)', async function () {
    async function stageGame() {
      const { Game } = await loadGame({ seed: 150299, mode: 'competent-stallprobe-test', fullTelemetry: false });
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
      const { Game } = await loadGame({ seed: 150299, mode: 'competent-stallprobe-test', fullTelemetry: false });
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
