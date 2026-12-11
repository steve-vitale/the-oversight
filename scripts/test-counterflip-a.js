// test-counterflip-a.js — proof for enriched COUNTER_ANSWER flip re-judge
// (arm sim-counterflip-a). Flag units (TIERSTRIKE/PARTYSTART pinned,
// talkonly COUNTER_ANSWER=0 explicit), capture fixtures (answer paths,
// galactic table-is-set NOT captured), analyzer frozen-bar fixtures
// (gate/P1/P2/starvation-rate/deaths-rate, each clause failing),
// live staged counter clear-vs-stall, miniatures determinism,
// overwrite refusal, shipped-default/opt-out behavior matches source.
// BEFORE+AFTER corpus. Usage: node scripts/test-counterflip-a.js
'use strict';
const path = require('path');
const fs = require('fs');
const assert = require('assert');
const { spawnSync } = require('child_process');
const AN = require(path.join(__dirname, 'counterflip-analyze-20261204'));
const DRV = require(path.join(__dirname, 'counterflip-driver-20261204'));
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
ok('driver: paired sets TALK=1 COUNTER=1 PARTYSTART=1 TIERSTRIKE=1, RAISER_SEAT unset; talk-only pins COUNTER=0 explicit', function () {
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
  assert.strictEqual(process.env.COUNTER_ANSWER, '0');
  assert.strictEqual(process.env.PARTYSTART, '1');
  assert.strictEqual(process.env.TIERSTRIKE, '1');
  assert.strictEqual(process.env.RAISER_SEAT, undefined);
  assert.strictEqual(counterAnswerOn(), false);
  clearEnv();
});

ok('driver: source — confirm corpus dir, #2809 say-wrap fix (no bare counter term), counterSays bucket', function () {
  const src = fs.readFileSync(path.join(__dirname, 'counterflip-driver-20261204.js'), 'utf8');
  assert.ok(src.indexOf('perseed-counterflip-a') !== -1);
  assert.ok(src.indexOf('perseed-stallprobe-a') === -1);
  assert.ok(src.indexOf("RUN = 'counterflip'") !== -1);
  assert.ok(src.indexOf('counterflip-s') !== -1);
  assert.ok(src.indexOf('perseed-pairconfirm2-a') === -1);
  assert.ok(src.indexOf('gift talks') !== -1, 'gift-talks sweeten capture');
  assert.ok(src.indexOf("process.env.TIERSTRIKE = '1'") !== -1);
  assert.ok(src.indexOf("won't bow|they'll TAKE") !== -1, 'negotiation-specific counter pattern');
  assert.ok(src.indexOf('/table is set|') === -1, 'bare table-is-set dropped (galactic false capture)');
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
  for (const d of ['She leans on the kitchen counter.', 'A counter-tactic: feint left.', 'The counterweight groans.',
    '◈ THE TABLE IS SET — the galaxy is watching. Accept the invitation, or decline it.'])
    assert.ok(!RE.test(d), 'capture floods on decoy: ' + d);
});

ok('driver: refuses to overwrite an existing per-seed file (live spawn)', function () {
  const repo = path.join(__dirname, '..');
  const dir = path.join(repo, 'evidence', '2026-12-04', 'perseed-counterflip-a');
  const file = path.join(dir, 'counterflip-s150299-counterflip-paired.json');
  fs.mkdirSync(dir, { recursive: true });
  assert.ok(!fs.existsSync(file), 'proof plant must not collide with a judged cell');
  fs.writeFileSync(file, '{}\n');
  try {
    const r = spawnSync(process.execPath, [path.join(__dirname, 'counterflip-driver-20261204.js')], {
      cwd: repo,
      env: Object.assign({}, process.env, { SEEDS: '150299', RUN: 'counterflip', COUNTERFLIP_MODE: 'paired', DAYS: '150' }),
      encoding: 'utf8', timeout: 60000,
    });
    assert.strictEqual(r.status, 3, 'refuse exit 3, got ' + r.status + ' ' + (r.stderr || ''));
    assert.ok((r.stderr || '').indexOf('refusing to overwrite') !== -1);
    assert.strictEqual(fs.readFileSync(file, 'utf8'), '{}\n', 'planted file untouched');
  } finally {
    try { fs.unlinkSync(file); } catch (e) {}
  }
});

// --- Analyzer frozen-bar fixtures. ---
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
// Full 16-seed fixture: talk rows default second=yes deaths=100;
// overrides keyed by seed for each leg.
function fixture(talkOver, pairedOver) {
  const all = AN.KNOWN_SEEDS.concat(AN.FRESH_SEEDS);
  const mk = function (over) {
    return all.map(function (seed) {
      const o = Object.assign({ second: true }, (over && over[seed]) || {});
      return row(seed, o);
    });
  };
  return AN.judgeFlip(mk(pairedOver), mk(talkOver));
}
const STALL_TALK = {
  150261: { fresh: 1, maxPend: 144, pendDays: 144, stalled: true, second: false },
  150270: { fresh: 1, maxPend: 135, pendDays: 135, stalled: true },
  150274: { fresh: 1, maxPend: 146, pendDays: 146, stalled: true, second: false },
};
const CLEARED = {
  150261: { fresh: 1, maxPend: 1, pendDays: 1, answers: 1 },
  150270: { fresh: 2, maxPend: 1, pendDays: 2, answers: 2 },
  150274: { fresh: 1, maxPend: 1, pendDays: 1, answers: 1 },
};

ok('analyzer: CORPUS-GO when gate+P1+P2+guardrails all pass (425->4 pending, second up)', function () {
  const v = fixture(STALL_TALK, CLEARED);
  assert.strictEqual(v.gate.pass, true);
  assert.strictEqual(v.gate.stagedCount, 3);
  assert.strictEqual(v.gate.stagedKnownCount, 3);
  assert.strictEqual(v.p1.talkPendingDays, 425);
  assert.strictEqual(v.p1.pairedPendingDays, 4);
  assert.ok(v.p1.pass && v.p2.pass && v.gStarv.pass && v.gDeaths.pass);
  assert.strictEqual(v.verdict, 'CORPUS-GO');
  assert.deepStrictEqual(v.failedClauses, []);
});

ok('analyzer: gate fail = INSUFFICIENT-DATA (<3 staged, or <2 known-stall)', function () {
  const v1 = fixture({ 150261: STALL_TALK[150261], 150270: STALL_TALK[150270] }, CLEARED);
  assert.strictEqual(v1.gate.stagedCount, 2);
  assert.strictEqual(v1.verdict, 'INSUFFICIENT-DATA');
  const v2 = fixture({ 150261: STALL_TALK[150261], 150501: { fresh: 1, pendDays: 100 }, 150502: { fresh: 1, pendDays: 100 } }, CLEARED);
  assert.strictEqual(v2.gate.stagedCount, 3);
  assert.strictEqual(v2.gate.stagedKnownCount, 1);
  assert.strictEqual(v2.verdict, 'INSUFFICIENT-DATA');
});

ok('analyzer: P1 fail named (pending days down <80%)', function () {
  const slow = { 150261: { fresh: 1, pendDays: 100, answers: 1 }, 150270: { fresh: 1, pendDays: 1, answers: 1 }, 150274: { fresh: 1, pendDays: 1, answers: 1 } };
  const v = fixture(STALL_TALK, slow);
  assert.strictEqual(v.p1.pass, false);
  assert.strictEqual(v.verdict, 'NO-GO');
  assert.ok(v.failedClauses.indexOf('P1-pending-days') !== -1);
});

ok('analyzer: P2 fail named (paired second links < talk-only)', function () {
  const over = Object.assign({}, CLEARED, { 150501: { second: false }, 150502: { second: false }, 150503: { second: false } });
  const v = fixture(STALL_TALK, over);
  assert.strictEqual(v.p2.pass, false);
  assert.strictEqual(v.verdict, 'NO-GO');
  assert.ok(v.failedClauses.indexOf('P2-second-links') !== -1);
});

ok('analyzer: starvation RATE clause — +0.15/100d allowance, count-form breach can pass, rate breach fails', function () {
  // talk: 3 starv / 2400d = 0.125/100d; paired 6/2400 = 0.25 <= 0.275 PASS
  // (pairconfirm2 count form would fail 6 > 3+2; rate form is the prereg).
  const talk = Object.assign({}, STALL_TALK, { 150501: { starv: 3 } });
  const pairedOk = Object.assign({}, CLEARED, { 150501: { starv: 6 } });
  const vOk = fixture(talk, pairedOk);
  assert.ok(Math.abs(vOk.gStarv.talkRate - 0.125) < 1e-9);
  assert.ok(Math.abs(vOk.gStarv.pairedRate - 0.25) < 1e-9);
  assert.strictEqual(vOk.gStarv.pass, true);
  const pairedBad = Object.assign({}, CLEARED, { 150501: { starv: 7 } }); // 0.2917 > 0.275
  const vBad = fixture(talk, pairedBad);
  assert.strictEqual(vBad.gStarv.pass, false);
  assert.strictEqual(vBad.verdict, 'NO-GO');
  assert.ok(vBad.failedClauses.indexOf('G-starvation-rate') !== -1);
});

ok('analyzer: deaths-rate guardrail — paired <= talk + 2.0/100d', function () {
  // talk 100/seed x16 /2400d = 66.67/100d; allowance 68.67.
  const pairedBad = Object.assign({}, CLEARED, { 150501: { deaths: 200 } }); // +100 deaths = +4.17/100d
  const v = fixture(STALL_TALK, pairedBad);
  assert.strictEqual(v.gDeaths.pass, false);
  assert.strictEqual(v.verdict, 'NO-GO');
  assert.ok(v.failedClauses.indexOf('G-deaths-rate') !== -1);
  const pairedOk = Object.assign({}, CLEARED, { 150501: { deaths: 140 } }); // +40 = +1.67/100d
  assert.strictEqual(fixture(STALL_TALK, pairedOk).gDeaths.pass, true);
});

ok('analyzer: seed set is 3 known-stall + fresh 150501-150513', function () {
  assert.deepStrictEqual(AN.KNOWN_SEEDS, [150261, 150270, 150274]);
  assert.deepStrictEqual(AN.FRESH_SEEDS, [150501,150502,150503,150504,150505,150506,150507,150508,150509,150510,150511,150512,150513]);
});

ok('policy default: counterAnswerOn behavior matches shipped source; 0=opt-out, 1=on', function () {
  const src = fs.readFileSync(path.join(__dirname, 'policies', 'competent.js'), 'utf8');
  const flipped = src.indexOf("process.env.COUNTER_ANSWER !== '0'") !== -1;
  clearEnv();
  assert.strictEqual(counterAnswerOn(), flipped, 'unset default matches source (flipped=' + flipped + ')');
  process.env.COUNTER_ANSWER = '0';
  assert.strictEqual(counterAnswerOn(), false, 'explicit 0 always off');
  process.env.COUNTER_ANSWER = '1';
  assert.strictEqual(counterAnswerOn(), true, 'explicit 1 always on');
  clearEnv();
  console.log('    (shipped default COUNTER_ANSWER ' + (flipped ? 'ON (opt-out =0)' : 'OFF (opt-in =1)') + ')');
});

(async function () {
  await aok('live: staged counter — paired clears the table (1,500 kcal, fresh next propose), talk-only stalls (blocked re-knock)', async function () {
    async function stageGame() {
      const { Game } = await loadGame({ seed: 150299, mode: 'competent-counterflip-test', fullTelemetry: false });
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
      const { Game } = await loadGame({ seed: 150299, mode: 'competent-counterflip-test', fullTelemetry: false });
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
