// analyze-tierrejudge-b.js — winnable-flee race + TIERSTRIKE re-judge
// analyzer (arm sim-tierrejudge-b, 16-seed enablement re-judge under
// the tierconfirm-b §7 metric-review revised bar; ported copy-not-edit
// from analyze-tierconfirm-b.js, whose judge this file replaces).
// Pure functions over the tierrejudge-b FIELD corpora
// (evidence/2026-12-04/perseed-tierrejudge-b-before/*.json and
// perseed-tierrejudge-b-after/*.json) + a CLI. Judged population:
// expedition-origin wave-4+ fieldFight rows (v4encounters, origin
// 'expedition'). Fought = rounds >= 1; evade = rounds 0. Each fought
// vFlee is raced per the frozen prereg:
//   rtk = mHpLeft / (mDealt/rounds) — rounds to kill the monster at
//         the party's observed damage rate
//   rtd = vHpLeft / (vTaken/rounds) — rounds until the monster drops
//         the lead at its observed damage rate against the lead
// Winnable iff rtk <= rtd; within-one-round iff rtk <= 1.
// Classes (branch-first): F1 floor + winnable, F2 hopeless +
// winnable, F3 hopeless + beaten, F4 floor + beaten, F5 learn,
// F6 trick-leave, F7 committed-floor, F8 vDie; monster flees 'mFlee'.
// Usage:
//   node scripts/analyze-tierrejudge-b.js [--dir <corpus-dir>] [--out <json>] [--selftest]
//   node scripts/analyze-tierrejudge-b.js compare [--before <dir>] [--after <dir>] [--out <json>] [--selftest]
// The compare judges the frozen prereg §2 bars (evidence/2026-12-04/
// sim-tierrejudge-b-prereg.md): K1 PRIMARY kills with floor (after
// kills >= 3 AND kills/fought after > before AND after rate >= 0.10),
// D1' SECONDARY median party dpr over fought rows with ANY tier>1
// fighter (gearTier.leadTier > 1 or any allyMult > 1; after >=
// before x 1.15; >= 5 such rows each leg else INSUFFICIENT-DATA),
// G1 deaths hard guardrail, ALL FIVE definitions (inherited three:
// deaths/run +15, pooled deaths/100d +8, per-seed-mean deaths/100d
// +8; PLUS villager+person-only co-guardrail: pooled /100d +2.0,
// per-run +3), D2 kill-line diagnostic, W0 instrument validity
// (gearTier.on true after / false before; allyFromStart true on
// allied rows both legs; 0 instrument errors), W1 pool floor
// (fought >= 3 both legs). Pooled-median D1 (the confirm's failed
// bar), mean dpr and paired mean are DIAGNOSTICS ONLY — never judged.
// Verdict ENABLE-GO iff K1 ^ D1' ^ G1(all five) ^ W0 ^ W1;
// INSUFFICIENT-DATA iff D1' row floor misses; else NO-GO.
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

function anyTierOf(row) {
  // D1' population (prereg §0, frozen): any fighter in the party
  // carries tier>1 gear. gearTier is recorded on both legs
  // regardless of flag state; ally multiplier = 1 + 0.5*(tier-1),
  // so mult > 1 iff tier > 1. Missing gearTier = not any-tier.
  const g = row && row.gearTier;
  if (!g) return false;
  return (g.leadTier || 1) > 1 || (g.allyMult || 1) > 1 ||
    (g.ally2Mult || 1) > 1 || (g.ally3Mult || 1) > 1;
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
    villagerDeaths: Array.isArray(data.deaths)
      ? data.deaths.filter(function (d) { return d && (d.kind === 'villager' || d.kind === 'person'); }).length : 0,
    deathKinds: (function () { const k = {}; if (Array.isArray(data.deaths)) for (const d of data.deaths) { const key = (d && d.kind) || 'unknown'; k[key] = (k[key] || 0) + 1; } return k; })(),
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
      anyTier: anyTierOf(r),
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
  // Villager+person-only deaths (G1 co-guardrail, prereg §2; the
  // confirm §7 finding: the inherited deaths.length count is mostly
  // monster deaths, so it partly punishes the lever for killing).
  const totalVillagerDeaths = perSeed.reduce(function (s, x) { return s + (x.villagerDeaths | 0); }, 0);
  const villagerDeathsPerRun = perSeed.length ? totalVillagerDeaths / perSeed.length : null;
  const villagerDeathsPer100d = totalDays > 0 ? totalVillagerDeaths * 100 / totalDays : null;
  const deathKinds = {};
  for (const x of perSeed) for (const k of Object.keys(x.deathKinds || {})) deathKinds[k] = (deathKinds[k] || 0) + x.deathKinds[k];
  return { verdict: { poolFloor: pool >= 10,
      instrumentErrors: instrumentErrors,
      unclassifiedFlees: unclassified,
      calibrationFlee: vFlee >= 1 },
    poolDefinition: 'expedition-origin wave-4+ encounters (fought + evade) in v4encounters',
    seeds: perSeed.length, pool: pool, fought: fought, evades: evades,
    deathsPerRun: deathsPerRun != null ? +deathsPerRun.toFixed(2) : null,
    deathsPer100d: deathsPer100d != null ? +deathsPer100d.toFixed(1) : null,
    deathsPer100dPerSeedMean: deathsPer100dPerSeedMean != null ? +deathsPer100dPerSeedMean.toFixed(2) : null,
    villagerDeathsPerRun: villagerDeathsPerRun != null ? +villagerDeathsPerRun.toFixed(2) : null,
    villagerDeathsPer100d: villagerDeathsPer100d != null ? +villagerDeathsPer100d.toFixed(2) : null,
    deathKinds: deathKinds,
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

// compareLegs(before, after) — the frozen prereg §2 judge, pure over
// two analyzeDir results (identical seeds). K1 PRIMARY: after kills
// >= 3 AND kills/fought after > before AND after rate >= 0.10.
// D1' SECONDARY: median party dpr over fought rows with any tier>1
// fighter, after >= before x 1.15, >= 5 such rows each leg else
// INSUFFICIENT-DATA. G1 HARD GUARDRAIL, all five definitions:
// deaths/run +15, pooled deaths/100d +8, per-seed-mean deaths/100d
// +8, villager+person pooled /100d +2.0, villager+person per-run +3;
// breach on ANY is NO-GO. D2 kill-line diagnostic. W0 instrument
// validity. W1 fought >= 3 both legs. Pooled median / mean / paired
// mean: diagnostics only, never judged. Verdict ENABLE-GO iff
// K1 ^ D1' ^ G1(all five) ^ W0 ^ W1; INSUFFICIENT-DATA iff the D1'
// row floor misses (flag stays off either way); else NO-GO.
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
  // D1' population: fought rows with any tier>1 fighter. Rows from
  // analyzeFile carry anyTier; synthetic rows may carry gearTier
  // only — anyTierOf covers both.
  const bTierRows = before.fleeRows.filter(function (r) { return r.anyTier != null ? r.anyTier : anyTierOf(r); });
  const aTierRows = after.fleeRows.filter(function (r) { return r.anyTier != null ? r.anyTier : anyTierOf(r); });
  const bTierMed = medianDpr(bTierRows), aTierMed = medianDpr(aTierRows);
  const tierMedianRatio = (bTierMed != null && bTierMed > 0 && aTierMed != null) ? aTierMed / bTierMed : null;
  const d1Insufficient = bTierRows.length < 5 || aTierRows.length < 5;
  const d1Pass = !d1Insufficient && tierMedianRatio != null && tierMedianRatio >= 1.15;
  const afterKills = after.fleeRows.filter(function (r) { return r.outcome === 'vKill'; }).length;
  const beforeKills = before.fleeRows.filter(function (r) { return r.outcome === 'vKill'; }).length;
  const beforeExposure = before.fought, afterExposure = after.fought;
  const beforeKillRate = beforeExposure > 0 ? beforeKills / beforeExposure : null;
  const afterKillRate = afterExposure > 0 ? afterKills / afterExposure : null;
  const k1Pass = afterKills >= 3 && afterKillRate != null && beforeKillRate != null &&
    afterKillRate > beforeKillRate && afterKillRate >= 0.10;
  const afterLine = after.fleeRows.filter(function (r) { return r.partyDpr != null && r.partyDpr >= KILL_LINE; }).length;
  const beforeLine = before.fleeRows.filter(function (r) { return r.partyDpr != null && r.partyDpr >= KILL_LINE; }).length;
  const d2Pass = afterLine >= 2;
  const afterEngaged = after.fleeRows.filter(function (r) { return (r.alliesN | 0) > 0; });
  const afterGearOff = after.fleeRows.filter(function (r) { return !(r.gearTier && r.gearTier.on === true); }).length;
  const beforeGearOn = before.fleeRows.filter(function (r) { return r.gearTier && r.gearTier.on === true; }).length;
  const afterAlliedNotStarted = afterEngaged.filter(function (r) { return !r.allyFromStart; }).length;
  const beforeAlliedNotStarted = before.fleeRows.filter(function (r) { return (r.alliesN | 0) > 0 && !r.allyFromStart; }).length;
  const w0Pass = (before.instrumentErrors | 0) === 0 && (after.instrumentErrors | 0) === 0 &&
    afterGearOff === 0 && beforeGearOn === 0 && afterAlliedNotStarted === 0 && beforeAlliedNotStarted === 0;
  const w1Pass = after.fought >= 3 && before.fought >= 3;
  function delta(a, b, digits) {
    return (a != null && b != null) ? +(a - b).toFixed(digits) : null;
  }
  const g1RunDelta = delta(after.deathsPerRun, before.deathsPerRun, 2);
  const g1RateDelta = delta(after.deathsPer100d, before.deathsPer100d, 1);
  const g1PerSeedDelta = delta(after.deathsPer100dPerSeedMean, before.deathsPer100dPerSeedMean, 2);
  const g1VillRateDelta = delta(after.villagerDeathsPer100d, before.villagerDeathsPer100d, 2);
  const g1VillRunDelta = delta(after.villagerDeathsPerRun, before.villagerDeathsPerRun, 2);
  const g1RunPass = g1RunDelta != null && g1RunDelta <= 15;
  const g1RatePass = g1RateDelta != null && g1RateDelta <= 8;
  const g1PerSeedPass = g1PerSeedDelta != null && g1PerSeedDelta <= 8;
  const g1VillRatePass = g1VillRateDelta != null && g1VillRateDelta <= 2.0;
  const g1VillRunPass = g1VillRunDelta != null && g1VillRunDelta <= 3;
  const g1Pass = g1RunPass && g1RatePass && g1PerSeedPass && g1VillRatePass && g1VillRunPass;
  const verdict = (k1Pass && d1Pass && g1Pass && w0Pass && w1Pass) ? 'ENABLE-GO'
    : (d1Insufficient ? 'INSUFFICIENT-DATA' : 'NO-GO');
  return { killLine: KILL_LINE,
    before: { fought: before.fought, kills: beforeKills, lineCrossings: beforeLine, meanDpr: bAll != null ? +bAll.toFixed(2) : null, medianDpr: bMed != null ? +bMed.toFixed(2) : null, anyTierRows: bTierRows.length, anyTierMedianDpr: bTierMed != null ? +bTierMed.toFixed(2) : null, killsPerExposure: beforeKillRate != null ? +beforeKillRate.toFixed(3) : null, deathsPerRun: before.deathsPerRun, deathsPer100d: before.deathsPer100d, deathsPer100dPerSeedMean: before.deathsPer100dPerSeedMean, villagerDeathsPerRun: before.villagerDeathsPerRun, villagerDeathsPer100d: before.villagerDeathsPer100d, seeds: before.seeds, instrumentErrors: before.instrumentErrors },
    after: { fought: after.fought, kills: afterKills, lineCrossings: afterLine, meanDpr: aAll != null ? +aAll.toFixed(2) : null, medianDpr: aMed != null ? +aMed.toFixed(2) : null, anyTierRows: aTierRows.length, anyTierMedianDpr: aTierMed != null ? +aTierMed.toFixed(2) : null, killsPerExposure: afterKillRate != null ? +afterKillRate.toFixed(3) : null, deathsPerRun: after.deathsPerRun, deathsPer100d: after.deathsPer100d, deathsPer100dPerSeedMean: after.deathsPer100dPerSeedMean, villagerDeathsPerRun: after.villagerDeathsPerRun, villagerDeathsPer100d: after.villagerDeathsPer100d, seeds: after.seeds, instrumentErrors: after.instrumentErrors },
    pairedSeeds: paired, unpairedSeeds: unpaired,
    pairedMeanDpr: { before: pairedB != null ? +pairedB.toFixed(2) : null, after: pairedA != null ? +pairedA.toFixed(2) : null },
    ratio: ratio != null ? +ratio.toFixed(3) : null,
    medianDpr: { before: bMed != null ? +bMed.toFixed(2) : null, after: aMed != null ? +aMed.toFixed(2) : null },
    medianRatio: medianRatio != null ? +medianRatio.toFixed(3) : null,
    D1pooledDiagnostic: { threshold: 'DIAGNOSTIC ONLY (confirm bar, not judged): pooled median after >= before x 1.15', pass: medianRatio != null && medianRatio >= 1.15, ratio: medianRatio != null ? +medianRatio.toFixed(3) : null },
    D1prime: { threshold: 'median dpr over any-tier>1 fought rows after >= before x 1.15, >= 5 such rows each leg', pass: d1Pass, insufficientData: d1Insufficient,
      beforeRows: bTierRows.length, afterRows: aTierRows.length,
      beforeMedian: bTierMed != null ? +bTierMed.toFixed(2) : null, afterMedian: aTierMed != null ? +aTierMed.toFixed(2) : null,
      ratio: tierMedianRatio != null ? +tierMedianRatio.toFixed(3) : null },
    K1: { threshold: 'after kills >= 3 AND kills/fought after > before AND after rate >= 0.10', pass: k1Pass, kills: afterKills, beforeKills: beforeKills, beforeRate: beforeKillRate != null ? +beforeKillRate.toFixed(3) : null, afterRate: afterKillRate != null ? +afterKillRate.toFixed(3) : null },
    G1: { threshold: 'deaths/run +15 AND pooled deaths/100d +8 AND per-seed-mean deaths/100d +8 AND villager+person pooled /100d +2.0 AND villager+person per-run +3', pass: g1Pass,
      deathsPerRun: { before: before.deathsPerRun, after: after.deathsPerRun, delta: g1RunDelta, pass: g1RunPass },
      deathsPer100d: { before: before.deathsPer100d, after: after.deathsPer100d, delta: g1RateDelta, pass: g1RatePass },
      deathsPer100dPerSeedMean: { before: before.deathsPer100dPerSeedMean, after: after.deathsPer100dPerSeedMean, delta: g1PerSeedDelta, pass: g1PerSeedPass },
      villagerDeathsPer100d: { before: before.villagerDeathsPer100d, after: after.villagerDeathsPer100d, delta: g1VillRateDelta, pass: g1VillRatePass },
      villagerDeathsPerRun: { before: before.villagerDeathsPerRun, after: after.villagerDeathsPerRun, delta: g1VillRunDelta, pass: g1VillRunPass } },
    D2: { threshold: 'after line-crossings >= 2', pass: d2Pass, kills: afterKills, lineCrossings: afterLine },
    W0: { afterFought: after.fought, afterGearOff: afterGearOff, beforeGearOn: beforeGearOn, afterAlliedNotStarted: afterAlliedNotStarted, beforeAlliedNotStarted: beforeAlliedNotStarted, beforeInstrumentErrors: before.instrumentErrors | 0, afterInstrumentErrors: after.instrumentErrors | 0, pass: w0Pass },
    W1: { beforeFought: before.fought, afterFought: after.fought, pass: w1Pass },
    verdict: verdict };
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
  // K1/D1'/G1 compare selftest (synthetic before/after analyzeDir
  // shapes, frozen re-judge judge): K1 kill floor + rate floor, D1'
  // any-tier median with row floor, G1 five definitions incl.
  // villager+person co-guardrail. mkRes rows are any-tier by default
  // (gearTier.leadTier 2); a row literal gearTier overrides (tier-1
  // rows, W0 plants). Villager deaths default equal both legs.
  const mkRes = function (rows, seed, deathsPerRun, deathsPer100d, gearOn, extra) {
    const e = extra || {};
    return { seeds: 1, fought: rows.length, instrumentErrors: 0,
      deathsPerRun: deathsPerRun, deathsPer100d: deathsPer100d,
      deathsPer100dPerSeedMean: e.perSeedMean != null ? e.perSeedMean : deathsPer100d,
      villagerDeathsPerRun: e.villPerRun != null ? e.villPerRun : 13,
      villagerDeathsPer100d: e.villPer100d != null ? e.villPer100d : 10,
      fleeRows: rows.map(function (r) {
        return Object.assign({ seed: seed, allyFromStart: true, alliesN: 2,
          gearTier: { on: !!gearOn, leadTier: 2, allyMult: 1, ally2Mult: 1, ally3Mult: 1 } }, r);
      }) };
  };
  const flee = function (dpr) { return { outcome: 'vFlee', partyDpr: dpr }; };
  const kill = function (dpr) { return { outcome: 'vKill', partyDpr: dpr }; };
  const tier1 = function (gearOn) {
    return { gearTier: { on: !!gearOn, leadTier: 1, allyMult: 1, ally2Mult: 1, ally3Mult: 1 } };
  };
  // anyTierOf population edges: lead tier, ally mult, missing record.
  assert.strictEqual(anyTierOf({ gearTier: { leadTier: 1, allyMult: 1.5 } }), true, 'anyTier via ally mult');
  assert.strictEqual(anyTierOf({ gearTier: { leadTier: 1, allyMult: 1, ally2Mult: 1, ally3Mult: 2 } }), true, 'anyTier via ally3 mult');
  assert.strictEqual(anyTierOf({ gearTier: { leadTier: 1, allyMult: 1 } }), false, 'all tier-1 not anyTier');
  assert.strictEqual(anyTierOf({}), false, 'missing gearTier not anyTier');
  // Case A: full pass. Before 6 any-tier flees median 50, 0 kills.
  // After 3 kills + 3 flees, any-tier median 122.5 (x2.45), rate
  // 3/6 = 0.5, deaths equal -> ENABLE-GO.
  const bA = mkRes([flee(40), flee(45), flee(50), flee(50), flee(55), flee(60)], 112901, 100, 75.0, false);
  const aA = mkRes([kill(130), kill(140), kill(150), flee(60), flee(70), flee(115)], 112901, 100, 75.0, true);
  let c = compareLegs(bA, aA);
  assert.strictEqual(c.D1prime.beforeMedian, 50, "D1' before median 50");
  assert.strictEqual(c.D1prime.afterMedian, 122.5, "D1' after median 122.5");
  assert.strictEqual(c.D1prime.pass, true, "D1' passes x2.45");
  assert.strictEqual(c.K1.pass, true, 'K1 passes: 3 kills, rate 0.5 > 0');
  assert.strictEqual(c.G1.pass, true, 'G1 passes: deaths equal all five');
  assert.strictEqual(c.verdict, 'ENABLE-GO', 'verdict ENABLE-GO on full pass');
  // Case B: D1' fails. Before 10 any-tier rows median 100; after
  // 3 kills at 130 + 7 flees at 90, median 90 (x0.90). K1 passes
  // (3/10 = 0.3) -> NO-GO on D1'.
  const bB = mkRes(Array.from({ length: 10 }, function () { return flee(100); }), 112901, 100, 75.0, false);
  const aB = mkRes([kill(130), kill(130), kill(130)].concat(
    Array.from({ length: 7 }, function () { return flee(90); })), 112901, 100, 75.0, true);
  c = compareLegs(bB, aB);
  assert.strictEqual(c.K1.pass, true, 'K1 passes in case B');
  assert.strictEqual(c.D1prime.pass, false, "D1' fails at median x0.90");
  assert.strictEqual(c.verdict, 'NO-GO', "verdict NO-GO on D1'");
  // Case C: K1 kill floor. 2 kills only (the confirm's near-shape),
  // D1' passing -> K1 fails -> NO-GO. One or two kills against a
  // zero baseline never satisfy the primary.
  const aC = mkRes([kill(200), kill(210), flee(90), flee(95), flee(100), flee(105)], 112901, 100, 75.0, true);
  c = compareLegs(bA, aC);
  assert.strictEqual(c.D1prime.pass, true, "D1' passes in case C");
  assert.strictEqual(c.K1.pass, false, 'K1 fails: 2 kills < floor 3');
  assert.strictEqual(c.verdict, 'NO-GO', 'verdict NO-GO on K1 floor');
  // Case D: K1 rate floor. 3 kills but 3/40 = 0.075 < 0.10, D1'
  // passing on 6 any-tier rows (34 tier-1 flees dilute exposure)
  // -> K1 fails -> NO-GO.
  const aDrows = [kill(200), kill(210), kill(220), flee(90), flee(95), flee(100)];
  for (let i = 0; i < 34; i++) aDrows.push(Object.assign(flee(50), tier1(true)));
  const bDrows = [flee(40), flee(45), flee(50), flee(50), flee(55), flee(60)];
  for (let i = 0; i < 34; i++) bDrows.push(Object.assign(flee(50), tier1(false)));
  c = compareLegs(mkRes(bDrows, 112901, 100, 75.0, false), mkRes(aDrows, 112901, 100, 75.0, true));
  assert.strictEqual(c.K1.afterRate, 0.075, 'K1 after rate 0.075');
  assert.strictEqual(c.K1.pass, false, 'K1 fails: rate below 0.10 floor');
  assert.strictEqual(c.D1prime.pass, true, "D1' passes in case D");
  assert.strictEqual(c.verdict, 'NO-GO', 'verdict NO-GO on K1 rate floor');
  // Case E: D1' row floor. Before leg only 4 any-tier rows ->
  // INSUFFICIENT-DATA even with K1 + G1 passing; never a pass.
  const bE = mkRes([flee(40), flee(50), flee(50), flee(60),
    Object.assign(flee(50), tier1(false)), Object.assign(flee(50), tier1(false))], 112901, 100, 75.0, false);
  c = compareLegs(bE, aA);
  assert.strictEqual(c.D1prime.beforeRows, 4, "D1' before rows 4");
  assert.strictEqual(c.D1prime.insufficientData, true, "D1' insufficient under row floor");
  assert.strictEqual(c.D1prime.pass, false, "D1' does not pass on insufficient data");
  assert.strictEqual(c.verdict, 'INSUFFICIENT-DATA', 'verdict INSUFFICIENT-DATA');
  // Case F: villager co-guardrail, pooled rate breach (+2.5 > 2.0)
  // with inherited three + K1 + D1' passing -> G1 fails -> NO-GO.
  const aF = mkRes([kill(130), kill(140), kill(150), flee(60), flee(70), flee(115)],
    112901, 100, 75.0, true, { villPer100d: 12.5 });
  c = compareLegs(bA, aF);
  assert.strictEqual(c.G1.villagerDeathsPer100d.pass, false, 'villager pooled +2.5 breaches +2.0');
  assert.strictEqual(c.G1.pass, false, 'G1 fails on villager co-guardrail');
  assert.strictEqual(c.verdict, 'NO-GO', 'verdict NO-GO on villager guardrail');
  // Case G: villager co-guardrail, per-run breach (+3.5 > 3).
  const aG = mkRes([kill(130), kill(140), kill(150), flee(60), flee(70), flee(115)],
    112901, 100, 75.0, true, { villPerRun: 16.5 });
  c = compareLegs(bA, aG);
  assert.strictEqual(c.G1.villagerDeathsPerRun.pass, false, 'villager per-run +3.5 breaches +3');
  assert.strictEqual(c.verdict, 'NO-GO', 'verdict NO-GO on villager per-run guardrail');
  // Case H: inherited per-seed-mean breach (+9.0 > 8), pooled inside
  // (+5.0) — the pilot's exact shape — still binds.
  const aH = mkRes([kill(130), kill(140), kill(150), flee(60), flee(70), flee(115)],
    112901, 110, 80.0, true, { perSeedMean: 84.0 });
  const bH = mkRes([flee(40), flee(45), flee(50), flee(50), flee(55), flee(60)],
    112901, 100, 75.0, false, { perSeedMean: 75.0 });
  c = compareLegs(bH, aH);
  assert.strictEqual(c.G1.deathsPer100d.pass, true, 'G1 pooled passes at +5.0');
  assert.strictEqual(c.G1.deathsPer100dPerSeedMean.pass, false, 'G1 per-seed-mean fails at +9.0');
  assert.strictEqual(c.verdict, 'NO-GO', 'verdict NO-GO on per-seed-mean guardrail');
  // Case I: W0 — after row with gearTier.on false, and separately an
  // instrument error, each fail W0 with outcome bars passing.
  const aIrows = [kill(130), kill(140), kill(150), flee(60), flee(70),
    Object.assign(flee(115), { gearTier: { on: false, leadTier: 2 } })];
  c = compareLegs(bA, mkRes(aIrows, 112901, 100, 75.0, true));
  assert.strictEqual(c.W0.pass, false, 'W0 fails on unengaged after row');
  assert.strictEqual(c.verdict, 'NO-GO', 'verdict NO-GO on W0');
  const aI2 = mkRes([kill(130), kill(140), kill(150), flee(60), flee(70), flee(115)], 112901, 100, 75.0, true);
  aI2.instrumentErrors = 1;
  c = compareLegs(bA, aI2);
  assert.strictEqual(c.W0.pass, false, 'W0 fails on instrument error');
  // Case J: pooled median is diagnostic only. After leg adds 10
  // tier-1 flees at dpr 30: pooled median collapses (confirm D1
  // shape) while D1' + K1 pass -> ENABLE-GO. This is the exact
  // composition failure the re-judge bar was frozen to fix.
  const aJrows = [kill(130), kill(140), kill(150), flee(120), flee(125), flee(128)];
  for (let i = 0; i < 10; i++) aJrows.push(Object.assign(flee(30), tier1(true)));
  c = compareLegs(bA, mkRes(aJrows, 112901, 100, 75.0, true));
  assert.strictEqual(c.D1pooledDiagnostic.pass, false, 'pooled median diagnostic fails (composition)');
  assert.strictEqual(c.D1prime.pass, true, "D1' passes on geared population");
  assert.strictEqual(c.K1.pass, true, 'K1 passes in case J (3/16 = 0.188)');
  assert.strictEqual(c.verdict, 'ENABLE-GO', 'verdict ENABLE-GO: pooled median does not judge');
  console.log('analyze-tierrejudge-b selftest: PASS');
  return true;
}

if (require.main === module) (function () {
  const args = process.argv.slice(2);
  if (args.indexOf('--selftest') >= 0) { selftest(); return; }
  const repo = path.join(__dirname, '..');
  if (args[0] === 'compare') {
    const bIdx = args.indexOf('--before'), aIdx = args.indexOf('--after'), oIdx = args.indexOf('--out');
    const bDir = bIdx >= 0 ? args[bIdx + 1] : path.join(repo, 'evidence', '2026-12-04', 'perseed-tierrejudge-b-before');
    const aDir = aIdx >= 0 ? args[aIdx + 1] : path.join(repo, 'evidence', '2026-12-04', 'perseed-tierrejudge-b-after');
    const outFile = oIdx >= 0 ? args[oIdx + 1] : path.join(repo, 'evidence', '2026-12-04', 'tierrejudge-b-compare.json');
    const res = compareLegs(analyzeDir(bDir), analyzeDir(aDir));
    fs.writeFileSync(outFile, JSON.stringify(res, null, 2) + '\n');
    console.log(JSON.stringify({ D1prime: res.D1prime, D1pooledDiagnostic: res.D1pooledDiagnostic, K1: res.K1, G1: res.G1, D2: res.D2, W0: res.W0, W1: res.W1,
      medianDpr: res.medianDpr, medianRatio: res.medianRatio,
      pairedMeanDpr: res.pairedMeanDpr, ratio: res.ratio,
      before: res.before, after: res.after, verdict: res.verdict,
      out: path.relative(repo, outFile) }));
    return;
  }
  const dirIdx = args.indexOf('--dir');
  const outIdx = args.indexOf('--out');
  const dir = dirIdx >= 0 ? args[dirIdx + 1] : path.join(repo, 'evidence', '2026-12-04', 'perseed-tierrejudge-b-before');
  const outFile = outIdx >= 0 ? args[outIdx + 1] : path.join(repo, 'evidence', '2026-12-04', 'tierrejudge-b-before-analysis.json');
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

module.exports = { raceOf: raceOf, classifyFlee: classifyFlee, anyTierOf: anyTierOf, analyzeFile: analyzeFile, analyzeDir: analyzeDir, meanDpr: meanDpr, medianDpr: medianDpr, compareLegs: compareLegs, selftest: selftest };
