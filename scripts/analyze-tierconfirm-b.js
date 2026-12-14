// analyze-tierconfirm-b.js — winnable-flee race + TIERSTRIKE compare analyzer
// (arm sim-tierconfirm-b, 16-seed enablement confirm; ported from
// analyze-gearup-b2.js). Pure functions over the tierconfirm-b FIELD
// corpora (evidence/2026-12-04/perseed-tierconfirm-b-before/*.json and
// perseed-tierconfirm-b-after/*.json) + a CLI. Judged population:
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
//   node scripts/analyze-tierconfirm-b.js [--dir <corpus-dir>] [--out <json>] [--selftest]
//   node scripts/analyze-tierconfirm-b.js compare [--before <dir>] [--after <dir>] [--out <json>] [--selftest]
// The compare reads the before/after FIELD corpora (identical seeds)
// and judges the frozen prereg bars: K1 PRIMARY kills per exposure
// (after kills >= 1 AND after rate > before rate), D1 SECONDARY
// MEDIAN party dpr (GO-support iff after >= before x 1.15), G1 deaths
// hard guardrail (deaths/run after <= before + 15 AND deaths/100d
// after <= before + 8), D2 kill-line diagnostic, W0 lever-engagement
// (gearTier.on true on after rows, false on before rows; allyFromStart
// true on allied rows of BOTH legs — PARTYSTART=1 is substrate here),
// W1 pool floor (fought >= 3 on BOTH legs). Verdict GO iff K1 ∧ D1 ∧
// G1 ∧ W0 ∧ W1 all pass.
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
    deaths: Array.isArray(data.deaths) ? data.deaths.length : (data.deaths | 0),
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
      gearTier: r.gearTier || null,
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
  // Deaths guardrail inputs (G1, frozen prereg §3): mean deaths per
  // run (mean deaths.length per seed) and pooled deaths per 100
  // village-days (sum deaths / sum days x 100) — the same two
  // definitions the pilot evidence used (verified against the pilot
  // corpora at freeze: 91.25 -> 104.25, 74.0 -> 79.7).
  const totalDeaths = perSeed.reduce(function (s, x) { return s + (x.deaths | 0); }, 0);
  const totalDays = perSeed.reduce(function (s, x) { return s + (x.days | 0); }, 0);
  const deathsPerRun = perSeed.length ? totalDeaths / perSeed.length : null;
  const deathsPer100d = totalDays > 0 ? totalDeaths * 100 / totalDays : null;
  // Per-seed-mean deaths/100d (G1 third definition, frozen confirm
  // prereg §2): mean over seeds of deaths*100/days — the panel's
  // villageDeaths100Days weighting. The pilot passed the pooled
  // definition (+6.7 <= 8) while this one read +8.54; both bind.
  const perSeedRates = perSeed.filter(function (x) { return (x.days | 0) > 0; })
    .map(function (x) { return (x.deaths | 0) * 100 / (x.days | 0); });
  const deathsPer100dPerSeedMean = perSeedRates.length
    ? perSeedRates.reduce(function (a, b) { return a + b; }, 0) / perSeedRates.length : null;
  return { verdict: { poolFloor: pool >= 10,
      instrumentErrors: instrumentErrors,
      unclassifiedFlees: unclassified,
      calibrationFlee: vFlee >= 1 },
    poolDefinition: 'expedition-origin wave-4+ encounters (fought + evade) in v4encounters',
    seeds: perSeed.length, pool: pool, fought: fought, evades: evades,
    deathsPerRun: deathsPerRun != null ? +deathsPerRun.toFixed(2) : null,
    deathsPer100d: deathsPer100d != null ? +deathsPer100d.toFixed(1) : null,
    deathsPer100dPerSeedMean: deathsPer100dPerSeedMean != null ? +deathsPer100dPerSeedMean.toFixed(2) : null,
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

function medianDpr(fleeRows) {
  // Median party dpr over FOUGHT rows (partyDpr non-null) — the
  // confirm's D1 primary. The pilot's §7 metric review showed the
  // paired mean is composition-sensitive (fought sets diverge leg
  // to leg; monster-flee 0-dpr rows drag the before mean; geared
  // bursts lift the after mean); the median is robust to all three.
  const vals = fleeRows.filter(function (r) { return r.partyDpr != null; }).map(function (r) { return r.partyDpr; }).sort(function (a, b) { return a - b; });
  if (!vals.length) return null;
  const mid = Math.floor(vals.length / 2);
  return vals.length % 2 ? vals[mid] : (vals[mid - 1] + vals[mid]) / 2;
}

// compareLegs(before, after) — the frozen prereg §3 judge, pure over
// two analyzeDir results (identical seeds). K1 PRIMARY: wave-4 kills
// per exposure (kills / fought), GO iff after-leg kills >= 1 AND the
// after rate exceeds the before rate. D1 SECONDARY: median party dpr
// over fought expedition wave-4+ fights, GO-support iff after >=
// before x 1.15. G1 HARD GUARDRAIL, all three definitions:
// deaths/run after <= before + 15 AND pooled deaths/100d after <=
// before + 8 AND per-seed-mean deaths/100d after <= before + 8; a
// breach on ANY definition is NO-GO even if K1 and D1 pass. D2:
// kill-line diagnostic — after-leg line-crossings >= 2. W0:
// instrument validity — 0 instrument errors on both legs; every
// after-leg fought row carries gearTier.on true; every before-leg
// fought row carries it false; allied rows on BOTH legs carry
// allyFromStart true (PARTYSTART=1 is substrate on both legs, so a
// false there means the substrate failed, not the lever). W1:
// fought >= 3 on BOTH legs, else insufficient-pool. The paired
// mean is reported as a DIAGNOSTIC ONLY — never judged. Verdict
// ENABLE-GO iff K1 ∧ D1 ∧ G1(all three) ∧ W0 ∧ W1.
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
  const bMed = medianDpr(before.fleeRows), aMed = medianDpr(after.fleeRows);
  const medianRatio = (bMed != null && bMed > 0 && aMed != null) ? aMed / bMed : null;
  const afterKills = after.fleeRows.filter(function (r) { return r.outcome === 'vKill'; }).length;
  const beforeKills = before.fleeRows.filter(function (r) { return r.outcome === 'vKill'; }).length;
  const beforeExposure = before.fought, afterExposure = after.fought;
  const beforeKillRate = beforeExposure > 0 ? beforeKills / beforeExposure : null;
  const afterKillRate = afterExposure > 0 ? afterKills / afterExposure : null;
  const afterLine = after.fleeRows.filter(function (r) { return r.partyDpr != null && r.partyDpr >= KILL_LINE; }).length;
  const beforeLine = before.fleeRows.filter(function (r) { return r.partyDpr != null && r.partyDpr >= KILL_LINE; }).length;
  const afterEngaged = after.fleeRows.filter(function (r) { return (r.alliesN | 0) > 0; });
  const afterGearOff = after.fleeRows.filter(function (r) { return !(r.gearTier && r.gearTier.on === true); }).length;
  const beforeGearOn = before.fleeRows.filter(function (r) { return r.gearTier && r.gearTier.on === true; }).length;
  const afterAlliedNotStarted = afterEngaged.filter(function (r) { return !r.allyFromStart; }).length;
  const beforeAlliedNotStarted = before.fleeRows.filter(function (r) { return (r.alliesN | 0) > 0 && !r.allyFromStart; }).length;
  const d1Pass = medianRatio != null && medianRatio >= 1.15;
  const k1Pass = afterKills >= 1 && afterKillRate != null && beforeKillRate != null && afterKillRate > beforeKillRate;
  const d2Pass = afterLine >= 2;
  const g1RunDelta = (after.deathsPerRun != null && before.deathsPerRun != null) ? +(after.deathsPerRun - before.deathsPerRun).toFixed(2) : null;
  const g1RateDelta = (after.deathsPer100d != null && before.deathsPer100d != null) ? +(after.deathsPer100d - before.deathsPer100d).toFixed(1) : null;
  const g1PerSeedDelta = (after.deathsPer100dPerSeedMean != null && before.deathsPer100dPerSeedMean != null) ? +(after.deathsPer100dPerSeedMean - before.deathsPer100dPerSeedMean).toFixed(2) : null;
  const g1RunPass = g1RunDelta != null && g1RunDelta <= 15;
  const g1RatePass = g1RateDelta != null && g1RateDelta <= 8;
  const g1PerSeedPass = g1PerSeedDelta != null && g1PerSeedDelta <= 8;
  const g1Pass = g1RunPass && g1RatePass && g1PerSeedPass;
  const w0Pass = (before.instrumentErrors | 0) === 0 && (after.instrumentErrors | 0) === 0 &&
    afterGearOff === 0 && beforeGearOn === 0 && afterAlliedNotStarted === 0 && beforeAlliedNotStarted === 0;
  const w1Pass = after.fought >= 3 && before.fought >= 3;
  return { killLine: KILL_LINE,
    before: { fought: before.fought, kills: beforeKills, lineCrossings: beforeLine, meanDpr: bAll != null ? +bAll.toFixed(2) : null, medianDpr: bMed != null ? +bMed.toFixed(2) : null, killsPerExposure: beforeKillRate != null ? +beforeKillRate.toFixed(3) : null, deathsPerRun: before.deathsPerRun, deathsPer100d: before.deathsPer100d, deathsPer100dPerSeedMean: before.deathsPer100dPerSeedMean, seeds: before.seeds, instrumentErrors: before.instrumentErrors },
    after: { fought: after.fought, kills: afterKills, lineCrossings: afterLine, meanDpr: aAll != null ? +aAll.toFixed(2) : null, medianDpr: aMed != null ? +aMed.toFixed(2) : null, killsPerExposure: afterKillRate != null ? +afterKillRate.toFixed(3) : null, deathsPerRun: after.deathsPerRun, deathsPer100d: after.deathsPer100d, deathsPer100dPerSeedMean: after.deathsPer100dPerSeedMean, seeds: after.seeds, instrumentErrors: after.instrumentErrors },
    pairedSeeds: paired, unpairedSeeds: unpaired,
    pairedMeanDpr: { before: pairedB != null ? +pairedB.toFixed(2) : null, after: pairedA != null ? +pairedA.toFixed(2) : null },
    ratio: ratio != null ? +ratio.toFixed(3) : null,
    medianDpr: { before: bMed != null ? +bMed.toFixed(2) : null, after: aMed != null ? +aMed.toFixed(2) : null },
    medianRatio: medianRatio != null ? +medianRatio.toFixed(3) : null,
    D1: { threshold: 'median after >= median before x 1.15', pass: d1Pass, ratio: medianRatio != null ? +medianRatio.toFixed(3) : null },
    K1: { threshold: 'after kills >= 1 AND kills/fought after > kills/fought before', pass: k1Pass, kills: afterKills, beforeRate: beforeKillRate != null ? +beforeKillRate.toFixed(3) : null, afterRate: afterKillRate != null ? +afterKillRate.toFixed(3) : null },
    G1: { threshold: 'deaths/run after <= before + 15 AND pooled deaths/100d after <= before + 8 AND per-seed-mean deaths/100d after <= before + 8', pass: g1Pass,
      deathsPerRun: { before: before.deathsPerRun, after: after.deathsPerRun, delta: g1RunDelta, pass: g1RunPass },
      deathsPer100d: { before: before.deathsPer100d, after: after.deathsPer100d, delta: g1RateDelta, pass: g1RatePass },
      deathsPer100dPerSeedMean: { before: before.deathsPer100dPerSeedMean, after: after.deathsPer100dPerSeedMean, delta: g1PerSeedDelta, pass: g1PerSeedPass } },
    D2: { threshold: 'after line-crossings >= 2', pass: d2Pass, kills: afterKills, lineCrossings: afterLine },
    W0: { afterFought: after.fought, afterGearOff: afterGearOff, beforeGearOn: beforeGearOn, afterAlliedNotStarted: afterAlliedNotStarted, beforeAlliedNotStarted: beforeAlliedNotStarted, beforeInstrumentErrors: before.instrumentErrors | 0, afterInstrumentErrors: after.instrumentErrors | 0, pass: w0Pass },
    W1: { beforeFought: before.fought, afterFought: after.fought, pass: w1Pass },
    verdict: (d1Pass && k1Pass && g1Pass && w0Pass && w1Pass) ? 'ENABLE-GO' : 'NO-GO' };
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
  // D1/K1/G1 compare selftest (synthetic before/after analyzeDir shapes,
  // frozen confirm judge): median dpr is the D1 primary (paired mean is
  // diagnostic only), kills-per-exposure is the K1 primary, deaths are
  // the G1 hard guardrail. Seed 112701 (confirm band).
  // mkRes rows carry gearTier {on} per leg (W0): before legs pass
  // false, after legs true; a row literal gearTier overrides the
  // default (Case D/G use that to plant a W0 failure).
  const mkRes = function (rows, seed, deathsPerRun, deathsPer100d, gearOn, deathsPer100dPerSeedMean) {
    return { seeds: 1, fought: rows.length, instrumentErrors: 0,
      deathsPerRun: deathsPerRun, deathsPer100d: deathsPer100d,
      deathsPer100dPerSeedMean: deathsPer100dPerSeedMean != null ? deathsPer100dPerSeedMean : deathsPer100d,
      fleeRows: rows.map(function (r) { return Object.assign({ seed: seed, gearTier: { on: !!gearOn } }, r); }) };
  };
  // Case A: median 50 -> 87.5 (x1.75, D1 passes), 0 kills (K1 fails),
  // 1 line-crossing (D2 fails), deaths equal (G1 passes) -> NO-GO.
  const bRes = mkRes([
    { outcome: 'vFlee', partyDpr: 40, allyFromStart: true, alliesN: 2 },
    { outcome: 'vFlee', partyDpr: 60, allyFromStart: true, alliesN: 1 } ], 112701, 100, 75.0, false);
  const aRes = mkRes([
    { outcome: 'vFlee', partyDpr: 60, allyFromStart: true, alliesN: 2 },
    { outcome: 'vFlee', partyDpr: 115, allyFromStart: true, alliesN: 2 } ], 112701, 100, 75.0, true);
  let c = compareLegs(bRes, aRes);
  assert.strictEqual(c.medianDpr.before, 50, 'compare median before 50');
  assert.strictEqual(c.medianDpr.after, 87.5, 'compare median after 87.5');
  assert.ok(Math.abs(c.medianRatio - 1.75) < 0.001, 'compare median ratio 1.75');
  assert.strictEqual(c.D1.pass, true, 'D1 passes on median +75%');
  assert.strictEqual(c.K1.pass, false, 'K1 fails: 0 after kills');
  assert.strictEqual(c.D2.pass, false, 'D2 fails: 0 kills, 1 line-crossing');
  assert.strictEqual(c.G1.pass, true, 'G1 passes: deaths equal');
  assert.strictEqual(c.verdict, 'NO-GO', 'verdict NO-GO on K1 (damage without a kill)');
  // Case B: median +10% only (50 -> 55) -> D1 fails -> NO-GO.
  const aRes2 = mkRes([
    { outcome: 'vFlee', partyDpr: 45, allyFromStart: true, alliesN: 2 },
    { outcome: 'vFlee', partyDpr: 60, allyFromStart: true, alliesN: 1 },
    { outcome: 'vFlee', partyDpr: 55, allyFromStart: true, alliesN: 2 } ], 112701, 100, 75.0, true);
  const bRes2 = mkRes([
    { outcome: 'vFlee', partyDpr: 40, allyFromStart: true, alliesN: 2 },
    { outcome: 'vFlee', partyDpr: 60, allyFromStart: true, alliesN: 1 },
    { outcome: 'vFlee', partyDpr: 50, allyFromStart: true, alliesN: 2 } ], 112701, 100, 75.0, false);
  c = compareLegs(bRes2, aRes2);
  assert.strictEqual(c.D1.pass, false, 'D1 fails at median +10%');
  assert.strictEqual(c.verdict, 'NO-GO', 'verdict NO-GO on D1');
  // Case C: one after-leg vKill (median 115 vs 50, x2.30) and two
  // line-crossings -> K1 passes, D2 passes, G1 passes -> GO.
  const aRes3 = mkRes([
    { outcome: 'vKill', partyDpr: 130, allyFromStart: true, alliesN: 2 },
    { outcome: 'vFlee', partyDpr: 115, allyFromStart: true, alliesN: 1 },
    { outcome: 'vFlee', partyDpr: 55, allyFromStart: true, alliesN: 2 } ], 112701, 100, 75.0, true);
  c = compareLegs(bRes2, aRes3);
  assert.strictEqual(c.K1.pass, true, 'K1 passes on 1 after kill, higher exposure rate');
  assert.strictEqual(c.D2.pass, true, 'D2 passes on the kill line-crossing');
  assert.strictEqual(c.verdict, 'ENABLE-GO', 'verdict ENABLE-GO on the full pass');
  // Case D: an after row with gearTier.on false -> W0 fails (the
  // lever must be engaged on every after-leg fought row).
  const aRes4 = mkRes([
    { outcome: 'vFlee', partyDpr: 90, allyFromStart: true, alliesN: 2 },
    { outcome: 'vFlee', partyDpr: 80, allyFromStart: true, alliesN: 2, gearTier: { on: false } },
    { outcome: 'vFlee', partyDpr: 70, allyFromStart: true, alliesN: 1 } ], 112701, 100, 75.0, true);
  c = compareLegs(bRes2, aRes4);
  assert.strictEqual(c.W0.pass, false, 'W0 fails on an unengaged after row');
  assert.strictEqual(c.verdict, 'NO-GO', 'verdict NO-GO on W0');
  // Case E: G1 breach (+20/run, +20.0/100d) with D1 + K1 passing ->
  // NO-GO for enablement even though damage and kills pass.
  const aRes5 = mkRes([
    { outcome: 'vKill', partyDpr: 130, allyFromStart: true, alliesN: 2 },
    { outcome: 'vFlee', partyDpr: 60, allyFromStart: true, alliesN: 1 },
    { outcome: 'vFlee', partyDpr: 55, allyFromStart: true, alliesN: 2 } ], 112701, 120, 95.0, true);
  c = compareLegs(bRes2, aRes5);
  assert.strictEqual(c.G1.pass, false, 'G1 fails: deaths +20/run and +20.0/100d breach the hard bar');
  assert.strictEqual(c.verdict, 'NO-GO', 'verdict NO-GO on the G1 guardrail despite D1+K1 passing');
  // Case F: G1 inside the bar (+10/run, +5.0/100d) with D1 + K1
  // passing -> GO.
  const aRes6 = mkRes([
    { outcome: 'vKill', partyDpr: 130, allyFromStart: true, alliesN: 2 },
    { outcome: 'vFlee', partyDpr: 60, allyFromStart: true, alliesN: 1 },
    { outcome: 'vFlee', partyDpr: 55, allyFromStart: true, alliesN: 2 } ], 112701, 110, 80.0, true);
  c = compareLegs(bRes2, aRes6);
  assert.strictEqual(c.G1.pass, true, 'G1 passes: deaths +10/run and +5.0/100d inside the hard bar');
  assert.strictEqual(c.verdict, 'ENABLE-GO', 'verdict ENABLE-GO with the guardrail held');
  // Case G: a before-leg row with gearTier.on true -> W0 fails (the
  // lever must be off on the before leg).
  const bResG = mkRes([
    { outcome: 'vFlee', partyDpr: 40, allyFromStart: true, alliesN: 2 },
    { outcome: 'vFlee', partyDpr: 60, allyFromStart: true, alliesN: 1 },
    { outcome: 'vFlee', partyDpr: 50, allyFromStart: true, alliesN: 2 } ], 112701, 100, 75.0, true);
  c = compareLegs(bResG, aRes3);
  assert.strictEqual(c.W0.pass, false, 'W0 fails on a gearTier-on before row');
  assert.strictEqual(c.verdict, 'NO-GO', 'verdict NO-GO on W0');
  // Case H (confirm addition): pooled deaths/100d inside the bar
  // (+5.0) but per-seed-mean breaching (+9.0 > 8) with K1 + D1
  // passing -> G1 fails on the third definition -> NO-GO. This is
  // the pilot's exact shape (pooled +6.7 pass, per-seed-mean +8.54).
  const aRes7 = mkRes([
    { outcome: 'vKill', partyDpr: 130, allyFromStart: true, alliesN: 2 },
    { outcome: 'vFlee', partyDpr: 60, allyFromStart: true, alliesN: 1 },
    { outcome: 'vFlee', partyDpr: 55, allyFromStart: true, alliesN: 2 } ], 112701, 110, 80.0, true, 84.0);
  c = compareLegs(bRes2, aRes7);
  assert.strictEqual(c.G1.deathsPer100d.pass, true, 'G1 pooled passes at +5.0/100d');
  assert.strictEqual(c.G1.deathsPer100dPerSeedMean.pass, false, 'G1 per-seed-mean fails at +9.0/100d');
  assert.strictEqual(c.G1.pass, false, 'G1 fails when ANY definition breaches');
  assert.strictEqual(c.verdict, 'NO-GO', 'verdict NO-GO on the per-seed-mean guardrail');
  // Case I (confirm addition): an instrument error on either leg
  // fails W0 even with every outcome bar passing.
  const aRes8 = mkRes([
    { outcome: 'vKill', partyDpr: 130, allyFromStart: true, alliesN: 2 },
    { outcome: 'vFlee', partyDpr: 60, allyFromStart: true, alliesN: 1 },
    { outcome: 'vFlee', partyDpr: 55, allyFromStart: true, alliesN: 2 } ], 112701, 110, 80.0, true);
  aRes8.instrumentErrors = 1;
  c = compareLegs(bRes2, aRes8);
  assert.strictEqual(c.W0.pass, false, 'W0 fails on an after-leg instrument error');
  assert.strictEqual(c.verdict, 'NO-GO', 'verdict NO-GO on W0 instrument error');
  console.log('analyze-tierconfirm-b selftest: 60 checks PASS');
  return true;
}

if (require.main === module) (function () {
  const args = process.argv.slice(2);
  if (args.indexOf('--selftest') >= 0) { selftest(); return; }
  const repo = path.join(__dirname, '..');
  if (args[0] === 'compare') {
    const bIdx = args.indexOf('--before'), aIdx = args.indexOf('--after'), oIdx = args.indexOf('--out');
    const bDir = bIdx >= 0 ? args[bIdx + 1] : path.join(repo, 'evidence', '2026-12-04', 'perseed-tierconfirm-b-before');
    const aDir = aIdx >= 0 ? args[aIdx + 1] : path.join(repo, 'evidence', '2026-12-04', 'perseed-tierconfirm-b-after');
    const outFile = oIdx >= 0 ? args[oIdx + 1] : path.join(repo, 'evidence', '2026-12-04', 'tierconfirm-b-compare.json');
    const res = compareLegs(analyzeDir(bDir), analyzeDir(aDir));
    fs.writeFileSync(outFile, JSON.stringify(res, null, 2) + '\n');
    console.log(JSON.stringify({ D1: res.D1, K1: res.K1, G1: res.G1, D2: res.D2, W0: res.W0, W1: res.W1,
      medianDpr: res.medianDpr, medianRatio: res.medianRatio,
      pairedMeanDpr: res.pairedMeanDpr, ratio: res.ratio,
      before: res.before, after: res.after, verdict: res.verdict,
      out: path.relative(repo, outFile) }));
    return;
  }
  const dirIdx = args.indexOf('--dir');
  const outIdx = args.indexOf('--out');
  const dir = dirIdx >= 0 ? args[dirIdx + 1] : path.join(repo, 'evidence', '2026-12-04', 'perseed-tierconfirm-b-before');
  const outFile = outIdx >= 0 ? args[outIdx + 1] : path.join(repo, 'evidence', '2026-12-04', 'tierconfirm-b-before-analysis.json');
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

module.exports = { raceOf: raceOf, classifyFlee: classifyFlee, analyzeFile: analyzeFile, analyzeDir: analyzeDir, meanDpr: meanDpr, medianDpr: medianDpr, compareLegs: compareLegs, selftest: selftest };
