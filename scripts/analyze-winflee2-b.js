// analyze-winflee2-b.js — winnable-flee trigger census (arm sim-winflee2-b).
// Race definition reused verbatim from analyze-winflee-b.js:
//   rtk = mHpLeft/(mDealt/rounds); rtd = vHpLeft/(vTaken/rounds);
//   winnable iff outcome vFlee and rtk <= rtd.
// Trigger classes (prereg §1): T-HOPELESS-P4, T-FLOOR, T-LEARN,
// T-COMMITTED40, T-ROUNDCAP, T-TRICK, T-OTHER. Derivation order:
// committed-floor -> trick -> learn -> hopeless -> floor line ->
// round-cap (rounds>=15) -> silent floor (fleeHpFrac set; allyFromStart
// floor flees write no log line, driver tags them 'other') -> other.
// Usage: node scripts/analyze-winflee2-b.js [--dir D] [--out F] [--selftest]
'use strict';
const fs = require('fs');
const path = require('path');
const { raceOf, classifyFlee } = require('./analyze-winflee-b');

function triggerOf(row) {
  if (!row || row.outcome !== 'vFlee') return null;
  const branch = row.fleeBranch || 'other';
  if (branch === 'committed-floor') return 'T-COMMITTED40';
  if (branch === 'trick-leave' || row.fleeWise) return 'T-TRICK';
  if (branch === 'learn') return 'T-LEARN';
  if (branch === 'hopeless') return 'T-HOPELESS-P4';
  if (branch === 'floor') return 'T-FLOOR';
  if ((row.rounds | 0) >= 15) return 'T-ROUNDCAP';
  if (row.fleeHpFrac != null) return 'T-FLOOR'; // silent allyFromStart floor
  return 'T-OTHER';
}

function analyzeFile(data) {
  const rows = (data.v4encounters || []).filter(r => r && (r.wave | 0) >= 4 && r.origin === 'expedition');
  const fought = rows.filter(r => (r.rounds | 0) >= 1);
  const evades = rows.filter(r => (r.rounds | 0) === 0);
  const out = { seed: data.seed, days: data.days, endReason: data.endReason,
    scaleRank: data.scaleRank || null, standing: data.standing != null ? data.standing : null,
    maxWave: data.maxWave || null, won: !!data.won,
    instrumentErrors: (data.instrumentErrors || []).length,
    tierstrikeOn: !!data.tierstrikeOn, partystartOn: !!data.partystartOn,
    pool: rows.length, fought: fought.length, evades: evades.length, rows: [] };
  for (const r of fought) {
    const race = raceOf(r);
    const trig = triggerOf(r);
    out.rows.push({ seed: data.seed, day: r.day, vid: r.vid, mid: r.mid, wave: r.wave,
      rounds: r.rounds | 0, outcome: r.outcome, branch: r.fleeBranch || null,
      trigger: trig, cls: classifyFlee(r),
      floorKind: trig === 'T-FLOOR' ? ((r.fleeHpFrac != null && r.fleeHpFrac <= 0.06) ? 'winning-floor' : 'bravery-floor') : null,
      mHpStart: r.mHpStart, mHpLeft: r.mHpLeft, vHpLeft: r.vHpLeft,
      mDealt: r.mDealt, vTaken: r.vTaken, fleeHpFrac: r.fleeHpFrac,
      allyFromStart: !!r.allyFromStart, everWinning: !!r.everWinning, everHopeless: !!r.everHopeless,
      gearTier: r.gearTier || null,
      rtk: race.rtk != null && isFinite(race.rtk) ? +race.rtk.toFixed(2) : (race.rtk === Infinity ? 'Inf' : null),
      rtd: race.rtd != null && isFinite(race.rtd) ? +race.rtd.toFixed(2) : (race.rtd === Infinity ? 'Inf' : null),
      partyDpr: race.partyDpr != null ? +race.partyDpr.toFixed(2) : null,
      monsterDpr: race.monsterDpr != null ? +race.monsterDpr.toFixed(2) : null,
      winnable: r.outcome === 'vFlee' ? race.winnable : null,
      withinOneRound: r.outcome === 'vFlee' ? race.withinOneRound : null,
      logTail: (r.log || []).slice(-3) });
  }
  return out;
}

function analyzeDir(dir) {
  const files = fs.readdirSync(dir).filter(f => f.endsWith('.json')).sort();
  if (!files.length) throw new Error('no per-seed files in ' + dir);
  const perSeed = files.map(f => { const a = analyzeFile(JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'))); a.file = f; return a; });
  const rows = [].concat.apply([], perSeed.map(s => s.rows));
  const flees = rows.filter(r => r.outcome === 'vFlee');
  const winnable = flees.filter(r => r.winnable === true);
  const trigCount = {};
  for (const r of winnable) trigCount[r.trigger] = (trigCount[r.trigger] || 0) + 1;
  const allTrig = {};
  for (const r of flees) allTrig[r.trigger] = (allTrig[r.trigger] || 0) + 1;
  const classes = {};
  for (const r of rows) classes[r.cls] = (classes[r.cls] || 0) + 1;
  let dominant = null;
  for (const k of Object.keys(trigCount)) if (!dominant || trigCount[k] > trigCount[dominant]) dominant = k;
  const dominantShare = winnable.length && dominant ? +(trigCount[dominant] / winnable.length).toFixed(3) : null;
  // Frozen lever sizing: suppress dominant trigger when rtk<=3 and fleeHpFrac>0.10.
  const sized = winnable.map(r => {
    const margin = (r.vHpLeft != null && r.monsterDpr != null && typeof r.rtk === 'number')
      ? +(r.vHpLeft - r.monsterDpr * r.rtk).toFixed(1) : null;
    return Object.assign({}, r, { marginHpAtKill: margin,
      converts: r.trigger === dominant && typeof r.rtk === 'number' && r.rtk <= 3 &&
        r.fleeHpFrac != null && r.fleeHpFrac > 0.10,
      atRisk: margin != null && r.monsterDpr != null && margin < r.monsterDpr });
  });
  const conversions = sized.filter(r => r.converts);
  const verdict = winnable.length < 5 ? 'INSUFFICIENT-DATA'
    : (dominantShare >= 0.60 ? 'DIAG-GO' : 'DIAG-NO-GO');
  const days = perSeed.map(s => s.days).sort((a, b) => a - b);
  const n = perSeed.length;
  return { verdict, dominantTrigger: dominant, dominantShare,
    pool: perSeed.reduce((a, s) => a + s.pool, 0),
    fought: rows.length, evades: perSeed.reduce((a, s) => a + s.evades, 0),
    kills: rows.filter(r => r.outcome === 'vKill').length,
    mFlee: rows.filter(r => r.outcome === 'mFlee').length,
    vDie: rows.filter(r => r.outcome === 'vDie').length,
    vFlee: flees.length, winnableFlees: winnable.length,
    winnableShare: flees.length ? +(winnable.length / flees.length).toFixed(3) : null,
    withinOneRound: winnable.filter(r => r.withinOneRound).length,
    triggerCountsWinnable: trigCount, triggerCountsAllFlees: allTrig, classes,
    unclassifiedWinnable: winnable.filter(r => r.trigger === 'T-OTHER').length,
    instrumentErrors: perSeed.reduce((a, s) => a + s.instrumentErrors, 0),
    leverSizing: { rule: 'suppress dominant trigger when rtk<=3 and fleeHpFrac>0.10',
      conversions: conversions.length,
      conversionsAtRisk: conversions.filter(r => r.atRisk).length,
      allWinnableAtRisk: sized.filter(r => r.atRisk).length },
    wall: { national: perSeed.filter(s => s.scaleRank === 'national' || s.scaleRank === 'global').length + '/' + n,
      table: null, wins: perSeed.filter(s => s.won).length + '/' + n,
      wave4: perSeed.filter(s => (s.maxWave | 0) >= 4).length + '/' + n,
      wave5: perSeed.filter(s => (s.maxWave | 0) >= 5).length + '/' + n,
      medianSurvivalDays: days.length ? days[Math.floor(days.length / 2)] : null },
    perSeed: perSeed.map(s => ({ seed: s.seed, days: s.days, endReason: s.endReason,
      scaleRank: s.scaleRank, standing: s.standing, maxWave: s.maxWave, won: s.won,
      pool: s.pool, fought: s.fought, evades: s.evades })),
    census: sized, allFought: rows };
}

function selftest() {
  const assert = require('assert');
  // Winnable hopeless flee (gearup shape: 339 dpr, monster 64 left).
  let row = { outcome: 'vFlee', fleeBranch: 'hopeless', rounds: 3, mDealt: 1017, vTaken: 63, mHpLeft: 64, vHpLeft: 37, fleeHpFrac: 0.37 };
  assert.strictEqual(raceOf(row).winnable, true);
  assert.strictEqual(triggerOf(row), 'T-HOPELESS-P4');
  // Wise flee: beaten race, floor branch — not winnable.
  row = { outcome: 'vFlee', fleeBranch: 'floor', rounds: 4, mDealt: 160, vTaken: 80, mHpLeft: 1000, vHpLeft: 20, fleeHpFrac: 0.2 };
  assert.strictEqual(raceOf(row).winnable, false);
  assert.strictEqual(triggerOf(row), 'T-FLOOR');
  // Silent allyFromStart floor: branch other + fleeHpFrac -> T-FLOOR.
  row = { outcome: 'vFlee', fleeBranch: 'other', rounds: 2, mDealt: 695, vTaken: 30, mHpLeft: 400, vHpLeft: 23, fleeHpFrac: 0.23, allyFromStart: true };
  assert.strictEqual(triggerOf(row), 'T-FLOOR');
  assert.strictEqual(raceOf(row).winnable, true); // rtk 1.15 <= rtd 1.53
  assert.strictEqual(triggerOf({ outcome: 'vFlee', fleeBranch: 'other', rounds: 15, fleeHpFrac: 0.5 }), 'T-ROUNDCAP');
  assert.strictEqual(triggerOf({ outcome: 'vFlee', fleeBranch: 'learn', rounds: 3, fleeHpFrac: 0.6 }), 'T-LEARN');
  assert.strictEqual(triggerOf({ outcome: 'vFlee', fleeBranch: 'committed-floor', rounds: 5, fleeHpFrac: 0.35 }), 'T-COMMITTED40');
  assert.strictEqual(triggerOf({ outcome: 'vFlee', fleeBranch: 'other', rounds: 3, fleeHpFrac: null }), 'T-OTHER');
  assert.strictEqual(triggerOf({ outcome: 'vKill', fleeBranch: null, rounds: 3 }), null);
  console.log('analyze-winflee2-b selftest: 11 checks PASS');
  return true;
}

if (require.main === module) (function () {
  const args = process.argv.slice(2);
  if (args.includes('--selftest')) { selftest(); return; }
  const dirIdx = args.indexOf('--dir'), outIdx = args.indexOf('--out');
  const repo = path.join(__dirname, '..');
  const dir = dirIdx >= 0 ? args[dirIdx + 1] : path.join(repo, 'evidence', '2026-12-04', 'perseed-winflee2-b-field');
  const outFile = outIdx >= 0 ? args[outIdx + 1] : path.join(repo, 'evidence', '2026-12-04', 'winflee2-b-analysis.json');
  const res = analyzeDir(dir);
  fs.writeFileSync(outFile, JSON.stringify(res, null, 2) + '\n');
  const { census, allFought, ...summary } = res;
  console.log(JSON.stringify(Object.assign(summary, { out: path.relative(repo, outFile) }), null, 2));
})();

module.exports = { triggerOf, analyzeFile, analyzeDir, selftest };
