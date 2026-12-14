// test-cousinevade2-b.js — proof test for arm sim-cousinevade2-b.
// 1. Unit fixtures for the frozen verdict function (WISE / WASTED /
//    UNDECIDED branches, the leave-counter override, the null-HP case,
//    the middle-band race branches: race-winnable + target -> WASTED,
//    race-winnable + non-target -> UNDECIDED, race-losing -> WISE,
//    race incomputable -> UNDECIDED, race missing -> UNDECIDED).
// 2. Unit fixtures for secondMax (incl. the tie case) and for the
//    middle-band race computation (computeRace: party fought record,
//    median DPRs, RTK/RTD, incomputable cases).
// 3. Unit fixtures for the frozen launch-join rule (latest in-window
//    launch wins; a mismatched target still joins; >21d and future
//    launches excluded; no match returns null).
// 4. Corpus-population consistency check: the classifier run on the
//    FRESH field-leg corpus (band 112501-112508, committed on this
//    branch) must reproduce the analyzer's pool evade count with every
//    rounds-0 row accounted for, every row classified with a verdict +
//    reason, mHpStartRec and lead HP present on every row, constants
//    ordered (D_TYP <= D_BEST2 <= D_BESTmax), race fields present on
//    every middle-band row, diagnostic disagreements counted, and a
//    frozen-rule decision in {A-DAMAGE, B-ENGAGEMENT, NO-LEVER,
//    VACUOUS}. No verdict count is pinned in advance on a fresh band —
//    the counts are measured and reported, not asserted.
// Writes its classifier output to /tmp only — never into the repo.
// Usage: node scripts/test-cousinevade2-b.js
'use strict';
const assert = require('assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const childProcess = require('child_process');
const REPO = path.join(__dirname, '..');
const C = require('./classify-cousinevade2-b.js');

let pass = 0;
function check(name, fn) {
  try { fn(); pass++; console.log('ok - ' + name); }
  catch (e) { console.error('FAIL - ' + name + ': ' + e.message); process.exitCode = 1; }
}

// ---- 1. Verdict fixtures (synthetic constants D_BEST2=200, D_TYP=40) ----
const RACE_WIN = { computable: true, winnable: true, rtk: 5, rtd: 8, partyDpr: 20, monsterDpr: 10, partyFoughtN: 2 };
const RACE_LOSE = { computable: true, winnable: false, rtk: 12, rtd: 8, partyDpr: 20, monsterDpr: 10, partyFoughtN: 2 };
const RACE_NONE = { computable: false, reason: 'no party fought record in this band — the race cannot be computed', partyFoughtN: 0, partyDpr: null, monsterDpr: null, rtk: null, rtd: null, winnable: null };
check('WISE: HP above D_BEST2', function () {
  const v = C.verdict({ leaveCounter: false, hp: 991, dBest: 200, dTyp: 40, targetMatch: true, race: null });
  assert.strictEqual(v.verdict, 'WISE');
  assert.ok(v.reason.length > 0);
});
check('WISE: HP above D_BEST2 even when trick known and target matches', function () {
  const v = C.verdict({ leaveCounter: false, hp: 500, dBest: 200, dTyp: 40, targetMatch: true, race: null });
  assert.strictEqual(v.verdict, 'WISE');
});
check('WASTED: HP at/below D_TYP and launch target', function () {
  const v = C.verdict({ leaveCounter: false, hp: 40, dBest: 200, dTyp: 40, targetMatch: true, race: null });
  assert.strictEqual(v.verdict, 'WASTED');
  const v2 = C.verdict({ leaveCounter: false, hp: 21, dBest: 200, dTyp: 40, targetMatch: true, race: null });
  assert.strictEqual(v2.verdict, 'WASTED');
});
check('UNDECIDED: finishable HP but NOT the launch target', function () {
  const v = C.verdict({ leaveCounter: false, hp: 30, dBest: 200, dTyp: 40, targetMatch: false, race: null });
  assert.strictEqual(v.verdict, 'UNDECIDED');
  assert.ok(/not a wasted launch/.test(v.reason));
});
check('UNDECIDED: HP null (no HP field)', function () {
  const v = C.verdict({ leaveCounter: false, hp: null, dBest: 200, dTyp: 40, targetMatch: true, race: null });
  assert.strictEqual(v.verdict, 'UNDECIDED');
  assert.ok(/no HP field/.test(v.reason));
});
check('WISE by definition: leave-counter (Suburb) regardless of HP', function () {
  const v = C.verdict({ leaveCounter: true, hp: 21, dBest: 200, dTyp: 40, targetMatch: true, race: RACE_WIN });
  assert.strictEqual(v.verdict, 'WISE');
  const vNull = C.verdict({ leaveCounter: true, hp: null, dBest: 200, dTyp: 40, targetMatch: false, race: null });
  assert.strictEqual(vNull.verdict, 'WISE');
});
check('middle band: race-winnable + target -> WASTED', function () {
  const v = C.verdict({ leaveCounter: false, hp: 100, dBest: 200, dTyp: 40, targetMatch: true, race: RACE_WIN });
  assert.strictEqual(v.verdict, 'WASTED');
  assert.ok(/rounds race/.test(v.reason));
});
check('middle band: race-winnable + non-target -> UNDECIDED (finishable non-target)', function () {
  const v = C.verdict({ leaveCounter: false, hp: 100, dBest: 200, dTyp: 40, targetMatch: false, race: RACE_WIN });
  assert.strictEqual(v.verdict, 'UNDECIDED');
  assert.ok(/not a wasted launch/.test(v.reason));
});
check('middle band: race-losing -> WISE', function () {
  const v = C.verdict({ leaveCounter: false, hp: 100, dBest: 200, dTyp: 40, targetMatch: true, race: RACE_LOSE });
  assert.strictEqual(v.verdict, 'WISE');
  assert.ok(/loses the rounds race/.test(v.reason));
});
check('middle band: race incomputable -> UNDECIDED, never invented', function () {
  const v = C.verdict({ leaveCounter: false, hp: 100, dBest: 200, dTyp: 40, targetMatch: true, race: RACE_NONE });
  assert.strictEqual(v.verdict, 'UNDECIDED');
  assert.ok(/race incomputable/.test(v.reason));
});
check('middle band: race missing -> UNDECIDED (instrument gap)', function () {
  const v = C.verdict({ leaveCounter: false, hp: 100, dBest: 200, dTyp: 40, targetMatch: true, race: null });
  assert.strictEqual(v.verdict, 'UNDECIDED');
  assert.ok(/no race was computed/.test(v.reason));
});
check('median: odd/even/empty', function () {
  assert.strictEqual(C.median([34, 37, 38, 48, 86]), 38);
  assert.strictEqual(C.median([34, 37]), 35.5);
  assert.strictEqual(C.median([]), null);
});

// ---- 2. secondMax fixtures ----
check('secondMax: drops the single largest (1276/707/196 -> 707)', function () {
  assert.strictEqual(C.secondMax([1276, 707, 196, 90, 15]), 707);
});
check('secondMax: tie at the top does NOT remove the bar (500/500/100 -> 500)', function () {
  assert.strictEqual(C.secondMax([500, 500, 100]), 500);
});
check('secondMax: fewer than 2 values -> null (instrument NO-GO)', function () {
  assert.strictEqual(C.secondMax([100]), null);
  assert.strictEqual(C.secondMax([]), null);
});

// ---- 3. computeRace fixtures ----
function raceRaw() {
  return {
    v4encounters: [
      // The meeting party's own fought record: vid lei, ally zoe.
      { wave: 4, origin: 'expedition', rounds: 5, outcome: 'vFlee', vid: 'lei', allyVids: ['zoe'], mDealt: 100, vTaken: 50, day: 60 },
      { wave: 4, origin: 'expedition', rounds: 3, outcome: 'vFlee', vid: 'zoe', allyVids: ['lei'], mDealt: 60, vTaken: 30, day: 70 },
      // A stranger's fight: same seed, different party — must NOT count.
      { wave: 4, origin: 'expedition', rounds: 4, outcome: 'vKill', vid: 'other', allyVids: [], mDealt: 1200, vTaken: 10, day: 65 },
      // A zero-deal round-1 flee by the same party: counts (zeros included).
      { wave: 4, origin: 'expedition', rounds: 1, outcome: 'vFlee', vid: 'lei', allyVids: ['zoe'], mDealt: 0, vTaken: 40, day: 80 },
    ],
  };
}
check('computeRace: median DPRs over the party record (zeros included), RTK/RTD, winnable', function () {
  // Party DPRs: 100/5=20, 60/3=20, 0/1=0 -> median 20. Taken: 10, 10, 40 -> median 10.
  // HP 100, lead 50: RTK 5, RTD 5 -> winnable (5 <= 5).
  const evade = { vid: 'lei', allyVids: ['zoe'], vHpLeft: 50 };
  const r = C.computeRace(raceRaw(), evade, 100, 40, 500);
  assert.strictEqual(r.computable, true);
  assert.strictEqual(r.partyFoughtN, 3);
  assert.strictEqual(r.partyDpr, 20);
  assert.strictEqual(r.monsterDpr, 10);
  assert.strictEqual(r.rtk, 5);
  assert.strictEqual(r.rtd, 5);
  assert.strictEqual(r.winnable, true);
});
check('computeRace: outside the middle band -> null', function () {
  const evade = { vid: 'lei', allyVids: ['zoe'], vHpLeft: 50 };
  assert.strictEqual(C.computeRace(raceRaw(), evade, 40, 40, 500), null); // at/below D_TYP
  assert.strictEqual(C.computeRace(raceRaw(), evade, 501, 40, 500), null); // above D_BESTmax
  assert.strictEqual(C.computeRace(raceRaw(), evade, null, 40, 500), null); // no HP
});
check('computeRace: no party fought record -> incomputable, never invented', function () {
  const evade = { vid: 'stranger', allyVids: [], vHpLeft: 80 };
  const r = C.computeRace(raceRaw(), evade, 100, 40, 500);
  assert.strictEqual(r.computable, false);
  assert.ok(/no party fought record/.test(r.reason));
});
check('computeRace: lead HP missing -> incomputable', function () {
  const evade = { vid: 'lei', allyVids: ['zoe'], vHpLeft: null };
  const r = C.computeRace(raceRaw(), evade, 100, 40, 500);
  assert.strictEqual(r.computable, false);
  assert.ok(/lead HP missing/.test(r.reason));
});
check('computeRace: zero party damage -> RTK Inf, not winnable', function () {
  const raw = { v4encounters: [
    { wave: 4, origin: 'expedition', rounds: 1, outcome: 'vFlee', vid: 'lei', allyVids: [], mDealt: 0, vTaken: 10, day: 60 },
  ] };
  const r = C.computeRace(raw, { vid: 'lei', allyVids: [], vHpLeft: 50 }, 100, 40, 500);
  assert.strictEqual(r.computable, true);
  assert.strictEqual(r.rtk, 'Inf');
  assert.strictEqual(r.winnable, false);
});

// ---- 4. Launch-join fixtures (frozen rule, same shapes as cousinevade-b) ----
function launches() {
  return [
    { result: 'launch', day: 32, vid: 'zoltan_nagy', party: ['gen_dbrfgwi'], target: 'buffering', partySize: 2, partyKillers: 0, partyArmed: 1 },
    { result: 'launch', day: 40, vid: 'zoltan_nagy', party: ['gen_rknsavb'], target: 'buffering', partySize: 2, partyKillers: 1, partyArmed: 1 },
    { result: 'launch', day: 54, vid: 'zoltan_nagy', party: ['gen_1afk6zx'], target: 'buffering', partySize: 2, partyKillers: 1, partyArmed: 1 },
    { result: 'launch', day: 61, vid: 'zoltan_nagy', party: ['leo_martin'], target: 'buffering', partySize: 2, partyKillers: 1, partyArmed: 1 },
    { result: 'other', day: 50, vid: 'zoltan_nagy', party: [], target: null },
  ];
}
check('join: latest in-window launch wins (d54, not d32/d40)', function () {
  const l = C.joinLaunch(launches(), { day: 57, vid: 'zoltan_nagy', allyVids: ['gen_xqo6o2n', 'meera_reddy'] });
  assert.ok(l, 'a launch joins');
  assert.strictEqual(l.day, 54);
  assert.strictEqual(l.target, 'buffering');
});
check('join: mismatched target still joins (targetMatch is separate)', function () {
  const l = C.joinLaunch(launches(), { day: 57, vid: 'zoltan_nagy', allyVids: [] });
  assert.ok(l, 'a launch joins despite the target mismatch');
  assert.strictEqual(l.target, 'buffering');
});
check('join: 21-day window boundary (d61 joins a d80 meeting; d54 does not join d80)', function () {
  const l = C.joinLaunch(launches(), { day: 80, vid: 'zoltan_nagy', allyVids: [] });
  assert.ok(l, 'd61 launch is 19 days back, in window');
  assert.strictEqual(l.day, 61);
  const none = C.joinLaunch(
    [{ result: 'launch', day: 10, vid: 'zoltan_nagy', party: [], target: null }],
    { day: 57, vid: 'zoltan_nagy', allyVids: [] });
  assert.strictEqual(none, null); // 47 days back, out of window
  const future = C.joinLaunch(launches(), { day: 30, vid: 'zoltan_nagy', allyVids: [] });
  assert.strictEqual(future, null); // earliest launch is d32, after the meeting
});
check('join: ally membership counts (fighter is a companion, not the holder)', function () {
  const l = C.joinLaunch(
    [{ result: 'launch', day: 87, vid: 'ella_johnson', party: ['visjoin_85', 'gen_5855k66', 'quinn_murphy'], target: 'influencer', partySize: 4, partyKillers: 1, partyArmed: 3 }],
    { day: 87, vid: 'visjoin_85', allyVids: ['ella_johnson', 'gen_5855k66'] });
  assert.ok(l, 'same-day launch joins via companion membership');
  assert.strictEqual(l.day, 87);
  assert.strictEqual(l.target, 'influencer');
});
check('trickKnownByDay: gate row and encounter trickAfter both count', function () {
  const raw = {
    v4gates: [{ mid: 'audit', day: 44, trickKnown: false }, { mid: 'eulogy', day: 50, trickKnown: true }],
    v4encounters: [{ mid: 'eulogy', day: 50, trickAfter: true }, { mid: 'audit', day: 44, trickAfter: false }],
  };
  assert.strictEqual(C.trickKnownByDay(raw, 'eulogy', 61), true);
  assert.strictEqual(C.trickKnownByDay(raw, 'audit', 46), false);
  assert.strictEqual(C.trickKnownByDay(raw, 'eulogy', 49), false); // no row on/before day 49
});

// ---- 5. Corpus-population consistency check on the FRESH band ----
check('corpus: population consistent with the analyzer pool, all classified, constants ordered, decision in frozen set', function () {
  const outTmp = path.join(os.tmpdir(), 'cousinevade2-b-test-' + process.pid + '.json');
  const corpus = path.join(REPO, 'evidence', '2026-11-28', 'perseed-cousinevade2-b-field');
  const r = childProcess.spawnSync(process.execPath,
    [path.join(REPO, 'scripts', 'classify-cousinevade2-b.js'), corpus, outTmp],
    { encoding: 'utf8' });
  assert.strictEqual(r.status, 0, 'classifier exit ' + r.status + ': ' + (r.stderr || r.stdout));
  const out = JSON.parse(fs.readFileSync(outTmp, 'utf8'));
  // C0: every rounds-0 row accounted for (classified evades + listed
  // non-evade rounds-0 rows == analyzer pool evades).
  assert.strictEqual(out.population.consistent, true, 'population consistent with analyzer pool');
  assert.strictEqual(out.rows.length + out.population.nonEvadeRounds0.length, out.population.analyzerPoolEvades, 'all rounds-0 rows accounted for');
  assert.strictEqual(out.rows.length, out.population.actual.total, 'rows == population total');
  // C1: every row classified with a verdict + reason; zero UNCLASSIFIED.
  for (const row of out.rows) {
    assert.ok(['WISE', 'WASTED', 'UNDECIDED'].indexOf(row.verdict) !== -1, 'verdict in set');
    assert.ok(row.reason && row.reason.length > 0, 'reason present');
    assert.ok(row.trickBefore != null && row.trickAfter != null, 'trick fields present');
    assert.ok(row.meetingPartySize != null, 'meeting party size present');
    assert.ok(row.mHpStartRec != null, 'HP present');
    assert.ok(row.leadHp != null, 'lead HP present');
    assert.strictEqual(row.partyHp, 'lead only; party HP not in corpus');
    assert.ok(row.log && row.log.length > 0, 'log line present');
    assert.strictEqual(row.distanceTerrain, 'n/a (not in corpus)');
    // The race is computed for every middle-band row under the widest
    // (diagnostic) band; rows outside it carry race null.
    if (row.mHpStartRec > out.constants.dTyp && row.mHpStartRec <= out.constants.dBestMax && !row.leaveCounter) {
      assert.ok(row.race, 'race computed for middle-band row s' + row.seed + ' d' + row.day);
    }
  }
  // C2/C5: constants positive and ordered; no verdict-required field missing.
  assert.ok(out.constants.dBest2 > 0 && out.constants.dBestMax > 0 && out.constants.dTyp > 0, 'constants positive');
  assert.ok(out.constants.dTyp <= out.constants.dBest2, 'D_TYP <= D_BEST2');
  assert.ok(out.constants.dBest2 <= out.constants.dBestMax, 'D_BEST2 <= D_BESTmax');
  assert.strictEqual(out.missingHp, 0, 'every launched evade carries mHpStartRec');
  assert.strictEqual(out.missingLeadHp, 0, 'every launched evade carries lead HP');
  assert.strictEqual(out.instrumentErrors, 0, '0 instrument errors in the corpus');
  // C6: decision in the frozen set; shares match the counts; verdicts sum.
  assert.ok(['A-DAMAGE', 'B-ENGAGEMENT', 'NO-LEVER', 'VACUOUS'].indexOf(out.decision) !== -1, 'decision in frozen set');
  const summed = (out.verdictCounts.WISE || 0) + (out.verdictCounts.WASTED || 0) + (out.verdictCounts.UNDECIDED || 0);
  assert.strictEqual(summed, out.rows.length, 'verdicts sum to population');
  if (out.rows.length > 0) {
    assert.strictEqual(out.wiseShare, +(out.verdictCounts.WISE || 0) / out.rows.length, 'wise share matches counts');
    assert.strictEqual(out.wastedShare, +(out.verdictCounts.WASTED || 0) / out.rows.length, 'wasted share matches counts');
  }
  // Diagnostic disagreements are counted consistently.
  const disagreeing = out.rows.filter(function (row) { return !row.diagnosticAgrees; });
  assert.strictEqual(disagreeing.length, out.raceSummary.diagnosticDisagreements.length, 'diagnostic disagreement count matches');
  for (const d of out.raceSummary.diagnosticDisagreements) {
    const row = out.rows.find(function (r2) { return r2.seed === d.seed && r2.day === d.day && r2.vid === d.vid; });
    assert.ok(row, 'disagreement row exists in the table');
    assert.strictEqual(row.verdictPrimary, d.primary);
    assert.strictEqual(row.verdictDiagnosticMax, d.diagnosticMax);
  }
  // Race summary adds up over middle-band rows.
  const middle = out.rows.filter(function (row) { return row.mHpStartRec != null && row.mHpStartRec > out.constants.dTyp && row.mHpStartRec <= out.constants.dBest2 && !row.leaveCounter; });
  assert.strictEqual(middle.length, out.raceSummary.middlePrimaryN, 'middle-primary count matches');
  console.log('   (corpus measured: n=' + out.rows.length + ' evades, D_BEST2=' + out.constants.dBest2 + ' D_BESTmax=' + out.constants.dBestMax + ' D_TYP=' + out.constants.dTyp + ', verdicts ' + JSON.stringify(out.verdictCounts) + ', decision ' + out.decision + ', race winnable=' + out.raceSummary.raceWinnableN + ' losing=' + out.raceSummary.raceLosingN + ' incomputable=' + out.raceSummary.raceIncomputableN + ', diag disagreements=' + out.raceSummary.diagnosticDisagreements.length + ')');
  fs.unlinkSync(outTmp);
});

console.log('test-cousinevade2-b: ' + pass + ' checks passed');
