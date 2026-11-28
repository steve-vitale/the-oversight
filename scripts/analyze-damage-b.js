// analyze-damage-b.js — winnable-flee race + PARTYSTART compare analyzer
// (arm sim-damage-b). Pure functions over the damage-b FIELD corpora
// (evidence/2026-11-28/perseed-damage-b-before/*.json and
// perseed-damage-b-after/*.json) + a CLI. Judged population:
// expedition-origin wave-4+ fieldFight rows (v4encounters, origin
// 'expedition'). Fought = rounds >= 1; evade = rounds 0. Each fought
// vFlee is raced per the frozen prereg:
//   rtk = mHpLeft / (mDealt/rounds) — rounds to kill the monster at
//         the party's observed damage rate
//   rtd = vHpLeft / (vTaken/rounds) — rounds until the monster drops
//         the lead at its observed damage rate against the lead
// (vTaken / vHpLeft are the LEAD's damage taken / HP left — see
// src/js/fieldFights.js: rec.vTaken accumulates damage to the lead
// vHp; rec.vHpLeft is the lead's HP at fight end. mHpLeft is the
// monster's HP at fight end. For a vFlee row the fight end IS the
// flee moment, so the end-of-fight fields are the flee-moment fields.)
// Winnable iff rtk <= rtd; within-one-round iff rtk <= 1.
// Classes (branch-first, as in analyze-fleerepair-b.js): F1 floor +
// winnable, F2 hopeless + winnable, F3 hopeless + beaten, F4 floor +
// beaten, F5 learn, F6 trick-leave, F7 committed-floor, F8 vDie.
// Monster flees are class 'mFlee' (not 'WIN' — fleerepair-b metric
// review: a monster flee is survival by default, not an earned win).
// A fled fight is UNCLASSIFIED when a race field is missing
// (mHpLeft / vHpLeft null) — the instrument-validity bar requires 0.
// Calibration case (frozen): s112308 d146, aria_thompson vs the
// Influencer, emptybow armed leg — 11 rounds, 707 dealt, monster at
// 233 HP, lead at 45 HP — rtk 3.63 vs rtd 9.9, winnable.
// Usage:
//   node scripts/analyze-damage-b.js [--dir <corpus-dir>] [--out <json>] [--selftest]
//   node scripts/analyze-damage-b.js compare [--before <dir>] [--after <dir>] [--out <json>] [--selftest]
// The compare reads the before/after FIELD corpora (identical seeds)
// and judges the frozen prereg bars: D1 paired mean party dpr
// (GO iff after >= before x 1.15), D2 kill-line diagnostic, W0
// lever-engagement (allyFromStart true on after rows with allies,
// false on before rows), W1 pool floor (after fought >= 3).
'use strict';
const fs = require('fs');
const path = require('path');

function raceOf(row) {
  const rounds = row.rounds | 0;
  if (rounds <= 0) return { rtk: null, rtd: null, partyDpr: null, monsterDpr: null, winnable: null, withinOneRound: null };
  const partyDpr = (row.mDealt | 0) / rounds;
  const monsterDpr = (row.vTaken | 0) / rounds;
  const mHpLeft = (row.mHpLeft != null ? row.mHpLeft : null);
  const vHpLeft = (row.vHpLeft != null ? row.vHpLeft : null);
  const rtk = (partyDpr > 0 && mHpLeft != null) ? mHpLeft / partyDpr : (mHpLeft === 0 ? 0 : Infinity);
  const rtd = (monsterDpr > 0 && vHpLeft != null) ? vHpLeft / monsterDpr : (vHpLeft === 0 ? 0 : Infinity);
  return { rtk: rtk, rtd: rtd, partyDpr: partyDpr, monsterDpr: monsterDpr,
    winnable: (rtk != null && rtd != null && mHpLeft != null && vHpLeft != null) ? (rtk <= rtd) : null,
    withinOneRound: (rtk != null && mHpLeft != null) ? (rtk <= 1) : null };
}

function classifyFlee(row) {
  // Branch-first classes; hopeless/floor split by the live race.
  const branch = row.fleeBranch || 'other';
  const outcome = row.outcome || null;
  if (outcome === 'vDie') return 'F8';
  if (outcome === 'vKill') return 'vKill';
  if (outcome === 'mFlee') return 'mFlee';
  if (outcome !== 'vFlee') return 'OTHER:' + String(outcome);
  if (branch === 'trick-leave') return 'F6';
  if (branch === 'learn') return 'F5';
  if (branch === 'committed-floor') return 'F7';
  const race = raceOf(row);
  if (branch === 'hopeless') return race.winnable ? 'F2' : 'F3';
  if (branch === 'floor') return race.winnable ? 'F1' : 'F4';
  return 'OTHER-BRANCH:' + branch;
}

function analyzeFile(data) {
  const rows = (data.v4encounters || []).filter(function (r) {
    return r && (r.wave | 0) >= 4 && r.origin === 'expedition';
  });
  const fought = rows.filter(function (r) { return (r.rounds | 0) >= 1; });
  const evades = rows.filter(function (r) { return (r.rounds | 0) === 0; });
  const out = { seed: data.seed, days: data.days, endReason: data.endReason,
    scaleRank: data.scaleRank || null, standing: (data.standing != null ? data.standing : null),
    maxWave: data.maxWave || null, won: !!data.won,
    instrumentErrors: (data.instrumentErrors || []).length,
    pool: rows.length, fought: fought.length, evades: evades.length,
    classes: {}, fleeRows: [], evadeRows: [], seekSuburb: 0 };
  for (const r of fought) {
    const cls = classifyFlee(r);
    out.classes[cls] = (out.classes[cls] || 0) + 1;
    const race = raceOf(r);
    out.fleeRows.push({ seed: data.seed, day: r.day, vid: r.vid, mid: r.mid,
      rounds: r.rounds | 0, outcome: r.outcome, branch: r.fleeBranch || null,
      mHpStart: r.mHpStart, mHpLeft: r.mHpLeft, vHpLeft: r.vHpLeft,
      mDealt: r.mDealt, vTaken: r.vTaken, fleeHpFrac: r.fleeHpFrac,
      everWinning: !!r.everWinning, everHopeless: !!r.everHopeless,
      rtk: (race.rtk != null && isFinite(race.rtk)) ? +race.rtk.toFixed(2) : (race.rtk === Infinity ? 'Inf' : null),
      rtd: (race.rtd != null && isFinite(race.rtd)) ? +race.rtd.toFixed(2) : (race.rtd === Infinity ? 'Inf' : null),
      partyDpr: race.partyDpr != null ? +race.partyDpr.toFixed(2) : null,
      monsterDpr: race.monsterDpr != null ? +race.monsterDpr.toFixed(2) : null,
      winnable: race.winnable, withinOneRound: race.withinOneRound,
      unclassified: (r.outcome === 'vFlee' && race.winnable == null),
      allyFromStart: !!r.allyFromStart, alliesN: (r.alliesN != null ? r.alliesN : null),
      cls: cls });
  }
  for (const r of evades) {
    out.evadeRows.push({ seed: data.seed, day: r.day, vid: r.vid, mid: r.mid,
      trickBefore: !!r.trickBefore, alliesN: r.alliesN,
      gate: r.gate ? { result: r.gate.result, reason: r.gate.reason,
        planStage: r.gate.planStage, planTarget: r.gate.planTarget,
        partySize: r.gate.partySize, trickKnown: r.gate.trickKnown } : null });
  }
  for (const g of (data.v4gates || [])) {
    if (g && g.result === 'seek' && g.mid === 'suburb') out.seekSuburb++;
  }
  return out;
}

function analyzeDir(dir) {
  const files = fs.readdirSync(dir).filter(function (f) { return f.endsWith('.json'); }).sort();
  if (!files.length) throw new Error('no per-seed files in ' + dir);
  const perSeed = [];
  let instrumentErrors = 0;
  for (const f of files) {
    const data = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
    const a = analyzeFile(data);
    a.file = f;
    instrumentErrors += a.instrumentErrors;
    perSeed.push(a);
  }
  const classes = {};
  let pool = 0, fought = 0, evades = 0, seekSuburb = 0;
  const fleeRows = [], evadeRows = [];
  for (const s of perSeed) {
    pool += s.pool; fought += s.fought; evades += s.evades; seekSuburb += s.seekSuburb;
    for (const k of Object.keys(s.classes)) classes[k] = (classes[k] || 0) + s.classes[k];
    fleeRows.push.apply(fleeRows, s.fleeRows);
    evadeRows.push.apply(evadeRows, s.evadeRows);
  }
  const vFleeRows = fleeRows.filter(function (r) { return r.outcome === 'vFlee'; });
  const vFlee = vFleeRows.length;
  const winnableFlees = vFleeRows.filter(function (r) { return r.winnable === true; });
  const withinOne = vFleeRows.filter(function (r) { return r.withinOneRound === true; });
  const unclassified = vFleeRows.filter(function (r) { return r.unclassified; }).length;
  // Wall numbers (reported, never faked; table null — uninstrumented
  // on the FIELD leg; the TB leg instruments table entry).
  const days = perSeed.map(function (s) { return s.days; }).sort(function (a, b) { return a - b; });
  const medianDays = days.length ? days[Math.floor(days.length / 2)] : null;
  const national = perSeed.filter(function (s) { return s.scaleRank === 'national' || s.scaleRank === 'global'; }).length;
  const wave4 = perSeed.filter(function (s) { return (s.maxWave | 0) >= 4; }).length;
  const wave5 = perSeed.filter(function (s) { return (s.maxWave | 0) >= 5; }).length;
  const wins = perSeed.filter(function (s) { return !!s.won; }).length;
  return { verdict: { poolFloor: pool >= 10,
      instrumentErrors: instrumentErrors,
      unclassifiedFlees: unclassified,
      calibrationFlee: vFlee >= 1 },
    poolDefinition: 'expedition-origin wave-4+ encounters (fought + evade) in v4encounters',
    seeds: perSeed.length, pool: pool, fought: fought, evades: evades,
    classes: classes, vFlee: vFlee,
    winnableFlees: winnableFlees.length,
    winnableShare: vFlee ? +(winnableFlees.length / vFlee).toFixed(3) : null,
    withinOneRoundFlees: withinOne.length,
    unclassifiedFlees: unclassified,
    seekSuburbWalks: seekSuburb,
    instrumentErrors: instrumentErrors,
    wall: { national: national + '/' + perSeed.length, table: null,
      wins: wins + '/' + perSeed.length,
      wave4: wave4 + '/' + perSeed.length, wave5: wave5 + '/' + perSeed.length,
      medianSurvivalDays: medianDays },
    perSeed: perSeed, fleeRows: fleeRows, evadeRows: evadeRows };
}

function meanDpr(fleeRows) {
  // Mean party dpr over FOUGHT rows (partyDpr non-null). A kill row
  // (mHpLeft 0) counts at its observed rate — the monster died, so
  // its dpr is the kill rate, not a censored one.
  const vals = fleeRows.filter(function (r) { return r.partyDpr != null; }).map(function (r) { return r.partyDpr; });
  if (!vals.length) return null;
  return vals.reduce(function (a, b) { return a + b; }, 0) / vals.length;
}

// compareLegs(before, after) — the frozen prereg §4 judge, pure over
// two analyzeDir results (identical seeds). D1: paired mean party dpr
// on fought expedition wave-4+ fights, GO iff after >= before x 1.15.
// D2: kill-line diagnostic — after-leg wave-4 kills >= 1, or >= 2
// after-leg fought fights with dpr >= 111. W0: lever engagement —
// every after-leg fought row with alliesN > 0 carries
// allyFromStart true; every before-leg fought row carries it false
// (PINQUAD unset, so no pinned door can open it). W1: after fought
// >= 3, else insufficient-pool. Pairing is by seed (per-seed mean
// dpr), so a seed with no fought fights on either leg drops out of
// the paired mean and is listed, never silently averaged in.
function compareLegs(before, after) {
  const KILL_LINE = 111;
  function perSeedMean(res) {
    const bySeed = {};
    for (const r of res.fleeRows) {
      if (r.partyDpr == null) continue;
      (bySeed[r.seed] = bySeed[r.seed] || []).push(r.partyDpr);
    }
    const out = {};
    for (const k of Object.keys(bySeed)) out[k] = bySeed[k].reduce(function (a, b) { return a + b; }, 0) / bySeed[k].length;
    return out;
  }
  const bMean = perSeedMean(before), aMean = perSeedMean(after);
  const paired = [];
  const unpaired = [];
  for (const k of Object.keys(bMean)) {
    if (aMean[k] != null) paired.push({ seed: +k, before: +bMean[k].toFixed(2), after: +aMean[k].toFixed(2) });
    else unpaired.push({ seed: +k, leg: 'before-only' });
  }
  for (const k of Object.keys(aMean)) {
    if (bMean[k] == null) unpaired.push({ seed: +k, leg: 'after-only' });
  }
  const bAll = meanDpr(before.fleeRows), aAll = meanDpr(after.fleeRows);
  const pairedB = paired.length ? paired.reduce(function (s, p) { return s + p.before; }, 0) / paired.length : null;
  const pairedA = paired.length ? paired.reduce(function (s, p) { return s + p.after; }, 0) / paired.length : null;
  const ratio = (pairedB != null && pairedB > 0 && pairedA != null) ? pairedA / pairedB : null;
  const afterKills = after.fleeRows.filter(function (r) { return r.outcome === 'vKill'; }).length;
  const beforeKills = before.fleeRows.filter(function (r) { return r.outcome === 'vKill'; }).length;
  const afterLine = after.fleeRows.filter(function (r) { return r.partyDpr != null && r.partyDpr >= KILL_LINE; }).length;
  const beforeLine = before.fleeRows.filter(function (r) { return r.partyDpr != null && r.partyDpr >= KILL_LINE; }).length;
  const afterEngaged = after.fleeRows.filter(function (r) { return (r.alliesN | 0) > 0; });
  const afterNotEngaged = afterEngaged.filter(function (r) { return !r.allyFromStart; }).length;
  const beforeEngaged = before.fleeRows.filter(function (r) { return r.allyFromStart; }).length;
  const d1Pass = ratio != null && ratio >= 1.15;
  const d2Pass = afterKills >= 1 || afterLine >= 2;
  return { killLine: KILL_LINE,
    before: { fought: before.fought, kills: beforeKills, lineCrossings: beforeLine, meanDpr: bAll != null ? +bAll.toFixed(2) : null, seeds: before.seeds, instrumentErrors: before.instrumentErrors },
    after: { fought: after.fought, kills: afterKills, lineCrossings: afterLine, meanDpr: aAll != null ? +aAll.toFixed(2) : null, seeds: after.seeds, instrumentErrors: after.instrumentErrors },
    pairedSeeds: paired, unpairedSeeds: unpaired,
    pairedMeanDpr: { before: pairedB != null ? +pairedB.toFixed(2) : null, after: pairedA != null ? +pairedA.toFixed(2) : null },
    ratio: ratio != null ? +ratio.toFixed(3) : null,
    D1: { threshold: 'after >= before x 1.15', pass: d1Pass },
    D2: { threshold: 'after kills >= 1 OR after line-crossings >= 2', pass: d2Pass, kills: afterKills, lineCrossings: afterLine },
    W0: { afterRowsWithAllies: afterEngaged.length, afterNotEngaged: afterNotEngaged, beforeRowsEngaged: beforeEngaged, pass: afterNotEngaged === 0 && beforeEngaged === 0 },
    W1: { afterFought: after.fought, pass: after.fought >= 3 },
    verdict: (d1Pass && after.fought >= 3 && afterNotEngaged === 0 && beforeEngaged === 0) ? 'GO' : 'NO-GO' };
}

function selftest() {
  const assert = require('assert');
  // CALIBRATION CASE (frozen): s112308 d146, aria_thompson vs the
  // Influencer, emptybow armed leg — 11 rounds, 707 dealt, monster
  // at 233 HP, lead at 45 HP, lead took 50. rtk 3.63 vs rtd 9.9.
  let r = raceOf({ rounds: 11, mDealt: 707, vTaken: 50, mHpLeft: 233, vHpLeft: 45 });
  assert.ok(Math.abs(r.rtk - 233 / (707 / 11)) < 0.01, 'calib rtk');
  assert.ok(Math.abs(r.rtk - 3.63) < 0.01, 'calib rtk 3.63');
  assert.ok(Math.abs(r.rtd - 45 / (50 / 11)) < 0.01, 'calib rtd');
  assert.ok(Math.abs(r.rtd - 9.9) < 0.01, 'calib rtd 9.9');
  assert.strictEqual(r.winnable, true, 'calib winnable');
  assert.strictEqual(r.withinOneRound, false, 'calib not within one round');
  // partydmg-a telling fight: monster 58 left at 92 dpr -> rtk 0.63;
  // lead 23 left at 10 dpr taken -> rtd 2.3: winnable, within one round.
  r = raceOf({ rounds: 15, mDealt: 1387, vTaken: 150, mHpLeft: 58, vHpLeft: 23 });
  assert.ok(Math.abs(r.rtk - 58 / (1387 / 15)) < 0.01, 'rtk');
  assert.ok(Math.abs(r.rtd - 23 / 10) < 0.01, 'rtd');
  assert.strictEqual(r.winnable, true, 'winnable');
  assert.strictEqual(r.withinOneRound, true, 'within-one-round');
  // Beaten: monster 1000 left at 40 dpr (rtk 25) vs lead 20 left at
  // 10 dpr (rtd 2): not winnable.
  r = raceOf({ rounds: 4, mDealt: 160, vTaken: 40, mHpLeft: 1000, vHpLeft: 20 });
  assert.strictEqual(r.winnable, false, 'beaten');
  assert.strictEqual(r.withinOneRound, false, 'not within one round');
  // Zero party damage: rtk Infinity, not winnable (unless monster
  // already dead, mHpLeft 0 -> rtk 0).
  r = raceOf({ rounds: 2, mDealt: 0, vTaken: 20, mHpLeft: 900, vHpLeft: 50 });
  assert.strictEqual(r.rtk, Infinity, 'rtk inf on zero dpr');
  assert.strictEqual(r.winnable, false, 'zero-dpr not winnable');
  // Missing race fields: unclassified (winnable null), never counted
  // as winnable or beaten.
  r = raceOf({ rounds: 5, mDealt: 400, vTaken: 50, mHpLeft: null, vHpLeft: 30 });
  assert.strictEqual(r.winnable, null, 'missing mHpLeft unclassified');
  r = raceOf({ rounds: 5, mDealt: 400, vTaken: 50, mHpLeft: 40, vHpLeft: null });
  assert.strictEqual(r.winnable, null, 'missing vHpLeft unclassified');
  // Branch-first: a trick-leave is F6 whatever the race says.
  assert.strictEqual(classifyFlee({ outcome: 'vFlee', fleeBranch: 'trick-leave', rounds: 1, mDealt: 0, vTaken: 10, mHpLeft: 1400, vHpLeft: 80 }), 'F6', 'trick-leave F6');
  assert.strictEqual(classifyFlee({ outcome: 'vFlee', fleeBranch: 'learn', rounds: 3, mDealt: 100, vTaken: 30, mHpLeft: 900, vHpLeft: 60 }), 'F5', 'learn F5');
  assert.strictEqual(classifyFlee({ outcome: 'vFlee', fleeBranch: 'committed-floor', rounds: 5, mDealt: 500, vTaken: 100, mHpLeft: 200, vHpLeft: 35 }), 'F7', 'committed-floor F7');
  // Floor flee while winnable -> F1; hopeless while winnable -> F2.
  assert.strictEqual(classifyFlee({ outcome: 'vFlee', fleeBranch: 'floor', rounds: 5, mDealt: 400, vTaken: 50, mHpLeft: 40, vHpLeft: 30 }), 'F1', 'floor winnable F1');
  assert.strictEqual(classifyFlee({ outcome: 'vFlee', fleeBranch: 'hopeless', rounds: 5, mDealt: 400, vTaken: 50, mHpLeft: 40, vHpLeft: 30 }), 'F2', 'hopeless winnable F2');
  assert.strictEqual(classifyFlee({ outcome: 'vFlee', fleeBranch: 'hopeless', rounds: 4, mDealt: 160, vTaken: 40, mHpLeft: 1000, vHpLeft: 20 }), 'F3', 'hopeless beaten F3');
  assert.strictEqual(classifyFlee({ outcome: 'vFlee', fleeBranch: 'floor', rounds: 4, mDealt: 160, vTaken: 40, mHpLeft: 1000, vHpLeft: 20 }), 'F4', 'floor beaten F4');
  assert.strictEqual(classifyFlee({ outcome: 'vDie', fleeBranch: null, rounds: 4, mDealt: 77, vTaken: 80, mHpLeft: 1100, vHpLeft: 0 }), 'F8', 'death F8');
  assert.strictEqual(classifyFlee({ outcome: 'vKill', fleeBranch: null, rounds: 11, mDealt: 1075, vTaken: 70, mHpLeft: 0, vHpLeft: 60 }), 'vKill', 'kill vKill');
  assert.strictEqual(classifyFlee({ outcome: 'mFlee', fleeBranch: null, rounds: 1, mDealt: 0, vTaken: 0, mHpLeft: 1362, vHpLeft: 86 }), 'mFlee', 'monster flee mFlee');
  // Pool filter: only expedition-origin wave-4+ rows count; the
  // calibration row itself classifies F2 (hopeless + winnable).
  const a = analyzeFile({ seed: 112308, days: 150, endReason: 'survived', scaleRank: 'regional',
    standing: 199, maxWave: 4, won: false, instrumentErrors: [],
    v4encounters: [
      { wave: 4, origin: 'expedition', rounds: 11, outcome: 'vFlee', fleeBranch: 'hopeless', mDealt: 707, vTaken: 50, mHpLeft: 233, vHpLeft: 45, day: 146, vid: 'aria_thompson', mid: 'influencer', mHpStart: 940, fleeHpFrac: 0.45, everWinning: false, everHopeless: true },
      { wave: 4, origin: 'world-tick', rounds: 5, outcome: 'vFlee', fleeBranch: 'floor', mDealt: 400, vTaken: 50, mHpLeft: 40, vHpLeft: 30, day: 51, vid: 'v1', mid: 'audit', mHpStart: 1000, fleeHpFrac: 0.3, everWinning: false, everHopeless: false },
      { wave: 3, origin: 'expedition', rounds: 5, outcome: 'vFlee', fleeBranch: 'floor', mDealt: 400, vTaken: 50, mHpLeft: 40, vHpLeft: 30, day: 52, vid: 'v1', mid: 'spool', mHpStart: 300, fleeHpFrac: 0.3, everWinning: false, everHopeless: false },
      { wave: 4, origin: 'expedition', rounds: 0, outcome: 'vFlee', fleeBranch: null, mDealt: 0, vTaken: 0, mHpLeft: 1000, vHpLeft: 100, day: 53, vid: 'v1', mid: 'suburb', mHpStart: 1000, fleeHpFrac: null, everWinning: false, everHopeless: false, trickBefore: true, alliesN: 3, gate: { result: 'avoid', reason: 'outmatched', planStage: 'hunt', planTarget: 'suburb', partySize: 3, trickKnown: true } },
    ],
    v4gates: [{ result: 'seek', mid: 'suburb' }, { result: 'avoid', mid: 'audit' }] });
  assert.strictEqual(a.pool, 2, 'pool counts expedition w4+ only');
  assert.strictEqual(a.fought, 1, 'fought 1');
  assert.strictEqual(a.evades, 1, 'evades 1');
  assert.strictEqual(a.classes.F2, 1, 'calibration row is F2');
  assert.strictEqual(a.fleeRows[0].rtk, 3.63, 'calibration rtk in row');
  assert.strictEqual(a.fleeRows[0].rtd, 9.9, 'calibration rtd in row');
  assert.strictEqual(a.seekSuburb, 1, 'seek-suburb counted');
  // D1/D2 compare selftest (synthetic before/after analyzeDir shapes):
  // before mean 50 over 2 fought rows, after mean 70 over 2 fought
  // rows, same seed -> ratio 1.40, D1 passes; after has 0 kills and
  // 1 line-crossing -> D2 fails (diagnostic, not verdict-binding);
  // engagement: after rows carry allyFromStart, before rows do not.
  const mkRes = function (rows, seed) {
    return { seeds: 1, fought: rows.length, instrumentErrors: 0,
      fleeRows: rows.map(function (r) { return Object.assign({ seed: seed }, r); }) };
  };
  const bRes = mkRes([
    { outcome: 'vFlee', partyDpr: 40, allyFromStart: false, alliesN: 2 },
    { outcome: 'vFlee', partyDpr: 60, allyFromStart: false, alliesN: 1 } ], 112601);
  const aRes = mkRes([
    { outcome: 'vFlee', partyDpr: 60, allyFromStart: true, alliesN: 2 },
    { outcome: 'vFlee', partyDpr: 115, allyFromStart: true, alliesN: 2 } ], 112601);
  let c = compareLegs(bRes, aRes);
  assert.strictEqual(c.pairedMeanDpr.before, 50, 'compare before paired mean 50');
  assert.strictEqual(c.pairedMeanDpr.after, 87.5, 'compare after paired mean 87.5');
  assert.ok(Math.abs(c.ratio - 1.75) < 0.001, 'compare ratio 1.75');
  assert.strictEqual(c.D1.pass, true, 'D1 passes at +75%');
  assert.strictEqual(c.D2.pass, false, 'D2 fails: 0 kills, 1 line-crossing');
  assert.strictEqual(c.W0.pass, true, 'W0 engagement passes');
  assert.strictEqual(c.W1.pass, false, 'W1 fails: after fought 2 < 3');
  assert.strictEqual(c.verdict, 'NO-GO', 'verdict NO-GO on the W1 pool floor');
  // D1 fail case: after mean only +5% -> NO-GO on D1.
  const aRes2 = mkRes([
    { outcome: 'vFlee', partyDpr: 45, allyFromStart: true, alliesN: 2 },
    { outcome: 'vFlee', partyDpr: 60, allyFromStart: true, alliesN: 1 },
    { outcome: 'vFlee', partyDpr: 55, allyFromStart: true, alliesN: 2 } ], 112601);
  const bRes2 = mkRes([
    { outcome: 'vFlee', partyDpr: 40, allyFromStart: false, alliesN: 2 },
    { outcome: 'vFlee', partyDpr: 60, allyFromStart: false, alliesN: 1 },
    { outcome: 'vFlee', partyDpr: 50, allyFromStart: false, alliesN: 2 } ], 112601);
  c = compareLegs(bRes2, aRes2);
  assert.strictEqual(c.D1.pass, false, 'D1 fails at +5%');
  assert.strictEqual(c.verdict, 'NO-GO', 'verdict NO-GO on D1');
  // D2 kill case: one after-leg vKill -> D2 passes.
  const aRes3 = mkRes([
    { outcome: 'vKill', partyDpr: 130, allyFromStart: true, alliesN: 2 },
    { outcome: 'vFlee', partyDpr: 60, allyFromStart: true, alliesN: 1 },
    { outcome: 'vFlee', partyDpr: 55, allyFromStart: true, alliesN: 2 } ], 112601);
  c = compareLegs(bRes2, aRes3);
  assert.strictEqual(c.D2.pass, true, 'D2 passes on 1 after kill');
  // W0 fail case: an after row with allies but allyFromStart false.
  const aRes4 = mkRes([
    { outcome: 'vFlee', partyDpr: 90, allyFromStart: true, alliesN: 2 },
    { outcome: 'vFlee', partyDpr: 80, allyFromStart: false, alliesN: 2 },
    { outcome: 'vFlee', partyDpr: 70, allyFromStart: true, alliesN: 1 } ], 112601);
  c = compareLegs(bRes2, aRes4);
  assert.strictEqual(c.W0.pass, false, 'W0 fails on an unengaged after row');
  assert.strictEqual(c.verdict, 'NO-GO', 'verdict NO-GO on W0');
  console.log('analyze-damage-b selftest: 46 checks PASS');
  return true;
}

if (require.main === module) (function () {
  const args = process.argv.slice(2);
  if (args.indexOf('--selftest') >= 0) { selftest(); return; }
  const repo = path.join(__dirname, '..');
  if (args[0] === 'compare') {
    const bIdx = args.indexOf('--before'), aIdx = args.indexOf('--after'), oIdx = args.indexOf('--out');
    const bDir = bIdx >= 0 ? args[bIdx + 1] : path.join(repo, 'evidence', '2026-11-28', 'perseed-damage-b-before');
    const aDir = aIdx >= 0 ? args[aIdx + 1] : path.join(repo, 'evidence', '2026-11-28', 'perseed-damage-b-after');
    const outFile = oIdx >= 0 ? args[oIdx + 1] : path.join(repo, 'evidence', '2026-11-28', 'damage-b-compare.json');
    const res = compareLegs(analyzeDir(bDir), analyzeDir(aDir));
    fs.writeFileSync(outFile, JSON.stringify(res, null, 2) + '\n');
    console.log(JSON.stringify({ D1: res.D1, D2: res.D2, W0: res.W0, W1: res.W1,
      ratio: res.ratio, pairedMeanDpr: res.pairedMeanDpr,
      before: res.before, after: res.after, verdict: res.verdict,
      out: path.relative(repo, outFile) }));
    return;
  }
  const dirIdx = args.indexOf('--dir');
  const outIdx = args.indexOf('--out');
  const dir = dirIdx >= 0 ? args[dirIdx + 1] : path.join(repo, 'evidence', '2026-11-28', 'perseed-damage-b-before');
  const outFile = outIdx >= 0 ? args[outIdx + 1] : path.join(repo, 'evidence', '2026-11-28', 'damage-b-before-analysis.json');
  const res = analyzeDir(dir);
  fs.writeFileSync(outFile, JSON.stringify(res, null, 2) + '\n');
  console.log(JSON.stringify({ seeds: res.seeds, pool: res.pool, fought: res.fought,
    evades: res.evades, classes: res.classes, vFlee: res.vFlee,
    winnableFlees: res.winnableFlees, winnableShare: res.winnableShare,
    withinOneRoundFlees: res.withinOneRoundFlees,
    unclassifiedFlees: res.unclassifiedFlees,
    seekSuburbWalks: res.seekSuburbWalks,
    instrumentErrors: res.instrumentErrors, wall: res.wall, verdict: res.verdict,
    out: path.relative(repo, outFile) }));
})();

module.exports = { raceOf: raceOf, classifyFlee: classifyFlee, analyzeFile: analyzeFile, analyzeDir: analyzeDir, meanDpr: meanDpr, compareLegs: compareLegs, selftest: selftest };
