// analyze-realarmor-b.js — REALARMOR pilot analyzer (arm sim-realarmor-b).
// Winnable flee, FIXED definition (winflee2 metric review, frozen in
// evidence/2026-12-04/sim-realarmor-b-prereg.md): outcome vFlee AND
// race rtk<=rtd AND trigger != T-TRICK (not fleeWise) AND vTaken>0.
// Old-definition count (race only) reported alongside for continuity.
// Compare judge: PRIMARY winnableFixed after <= before-2 AND kills
// after >= before; before winnableFixed <5 => INSUFFICIENT-DATA;
// G-DEATHS villager+person pooled/100d delta <= +2.0; G-LEAD vDie
// after <= before+1; W0 instrument validity.
// Usage: node scripts/analyze-realarmor-b.js [--dir D] [--out F] [--selftest]
//        node scripts/analyze-realarmor-b.js compare [--before D] [--after D] [--out F]
'use strict';
const fs = require('fs');
const path = require('path');
const { raceOf, classifyFlee } = require('./analyze-winflee-b');
const { triggerOf } = require('./analyze-winflee2-b');

function winnableFixed(row) {
  if (!row || row.outcome !== 'vFlee') return false;
  if (triggerOf(row) === 'T-TRICK' || row.fleeWise) return false;
  if (!((row.vTaken | 0) > 0)) return false;
  return raceOf(row).winnable === true;
}
function winnableOld(row) {
  return !!row && row.outcome === 'vFlee' && raceOf(row).winnable === true;
}

function analyzeFile(data) {
  const rows = (data.v4encounters || []).filter(r => r && (r.wave | 0) >= 4 && r.origin === 'expedition');
  const fought = rows.filter(r => (r.rounds | 0) >= 1);
  const deaths = Array.isArray(data.deaths) ? data.deaths : [];
  const vpDeaths = deaths.filter(d => d && (d.kind === 'villager' || d.kind === 'person'));
  const out = { seed: data.seed, days: data.days, endReason: data.endReason,
    scaleRank: data.scaleRank || null, standing: data.standing != null ? data.standing : null,
    maxWave: data.maxWave || null, won: !!data.won,
    instrumentErrors: (data.instrumentErrors || []).length,
    tierstrikeOn: !!data.tierstrikeOn, partystartOn: !!data.partystartOn,
    realarmorOn: !!data.realarmorOn, realarmorEnv: data.realarmorEnv != null ? data.realarmorEnv : null,
    deathsTotal: deaths.length, vpDeaths: vpDeaths.length,
    deathCauses: {}, pool: rows.length, fought: fought.length,
    evades: rows.filter(r => (r.rounds | 0) === 0).length, rows: [] };
  for (const d of vpDeaths) out.deathCauses[d.cause || '?'] = (out.deathCauses[d.cause || '?'] || 0) + 1;
  for (const r of fought) {
    const race = raceOf(r);
    out.rows.push({ seed: data.seed, day: r.day, vid: r.vid, mid: r.mid, wave: r.wave,
      rounds: r.rounds | 0, outcome: r.outcome, branch: r.fleeBranch || null,
      trigger: triggerOf(r), cls: classifyFlee(r), fleeWise: !!r.fleeWise,
      mHpStart: r.mHpStart, mHpLeft: r.mHpLeft, vHpLeft: r.vHpLeft,
      mDealt: r.mDealt, vTaken: r.vTaken, vTakenP4: r.vTakenP4 != null ? r.vTakenP4 : null,
      vTakenReal: r.vTakenReal != null ? r.vTakenReal : null,
      realArmor: r.realArmor || null, fleeHpFrac: r.fleeHpFrac,
      allyFromStart: !!r.allyFromStart, alliesN: r.alliesN | 0,
      everWinning: !!r.everWinning, everHopeless: !!r.everHopeless,
      gearTier: r.gearTier || null,
      rtk: race.rtk != null && isFinite(race.rtk) ? +race.rtk.toFixed(2) : (race.rtk === Infinity ? 'Inf' : null),
      rtd: race.rtd != null && isFinite(race.rtd) ? +race.rtd.toFixed(2) : (race.rtd === Infinity ? 'Inf' : null),
      partyDpr: race.partyDpr != null ? +race.partyDpr.toFixed(2) : null,
      winnableFixed: winnableFixed(r), winnableOld: winnableOld(r),
      logTail: (r.log || []).slice(-3), logHead: (r.log || []).slice(0, 4) });
  }
  return out;
}

function analyzeDir(dir) {
  const files = fs.readdirSync(dir).filter(f => f.endsWith('.json')).sort();
  if (!files.length) throw new Error('no per-seed files in ' + dir);
  const perSeed = files.map(f => { const a = analyzeFile(JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'))); a.file = f; return a; });
  const rows = [].concat.apply([], perSeed.map(s => s.rows));
  const flees = rows.filter(r => r.outcome === 'vFlee');
  const winF = flees.filter(r => r.winnableFixed);
  const winO = flees.filter(r => r.winnableOld);
  const trig = {}; for (const r of winF) trig[r.trigger] = (trig[r.trigger] || 0) + 1;
  const allTrig = {}; for (const r of flees) allTrig[r.trigger] = (allTrig[r.trigger] || 0) + 1;
  const daysArr = perSeed.map(s => s.days).sort((a, b) => a - b);
  const n = perSeed.length;
  const totalDays = perSeed.reduce((a, s) => a + (s.days | 0), 0);
  const vp = perSeed.reduce((a, s) => a + s.vpDeaths, 0);
  const causes = {};
  for (const s of perSeed) for (const k of Object.keys(s.deathCauses)) causes[k] = (causes[k] || 0) + s.deathCauses[k];
  return {
    seeds: perSeed.map(s => s.seed), pool: perSeed.reduce((a, s) => a + s.pool, 0),
    fought: rows.length, evades: perSeed.reduce((a, s) => a + s.evades, 0),
    kills: rows.filter(r => r.outcome === 'vKill').length,
    mFlee: rows.filter(r => r.outcome === 'mFlee').length,
    leadDeaths: rows.filter(r => r.outcome === 'vDie').length,
    vFlee: flees.length, winnableFixed: winF.length, winnableOld: winO.length,
    triggerCountsWinnableFixed: trig, triggerCountsAllFlees: allTrig,
    unclassifiedWinnableFixed: winF.filter(r => r.trigger === 'T-OTHER').length,
    instrumentErrors: perSeed.reduce((a, s) => a + s.instrumentErrors, 0),
    realArmorOnRows: rows.filter(r => r.realArmor && r.realArmor.on === true).length,
    realArmorOffRows: rows.filter(r => r.realArmor && r.realArmor.on === false).length,
    realArmorMissingRows: rows.filter(r => !r.realArmor).length,
    tierstrikeOnRows: rows.filter(r => r.gearTier && r.gearTier.on === true).length,
    allyFromStartRows: rows.filter(r => r.allyFromStart).length,
    vpDeaths: vp, totalDays, vpDeathsPer100d: totalDays ? +(vp * 100 / totalDays).toFixed(2) : null,
    deathCausesVp: causes,
    wall: { national: perSeed.filter(s => s.scaleRank === 'national' || s.scaleRank === 'global').length + '/' + n,
      table: null, wins: perSeed.filter(s => s.won).length + '/' + n,
      wave4: perSeed.filter(s => (s.maxWave | 0) >= 4).length + '/' + n,
      wave5: perSeed.filter(s => (s.maxWave | 0) >= 5).length + '/' + n,
      medianSurvivalDays: daysArr.length ? daysArr[Math.floor(daysArr.length / 2)] : null },
    perSeed: perSeed.map(s => ({ seed: s.seed, days: s.days, endReason: s.endReason,
      scaleRank: s.scaleRank, standing: s.standing, maxWave: s.maxWave, won: s.won,
      pool: s.pool, fought: s.fought, evades: s.evades, vpDeaths: s.vpDeaths })),
    censusFixed: winF, censusOldOnly: winO.filter(r => !r.winnableFixed), allFought: rows };
}

function compareLegs(before, after) {
  const insufficient = before.winnableFixed < 5;
  const primaryPass = after.winnableFixed <= before.winnableFixed - 2 && after.kills >= before.kills;
  const deathsDelta = (after.vpDeathsPer100d != null && before.vpDeathsPer100d != null)
    ? +(after.vpDeathsPer100d - before.vpDeathsPer100d).toFixed(2) : null;
  const gDeathsPass = deathsDelta != null && deathsDelta <= 2.0;
  const gLeadPass = after.leadDeaths <= before.leadDeaths + 1;
  const w0Pass = before.instrumentErrors === 0 && after.instrumentErrors === 0 &&
    before.realArmorOnRows === 0 && before.realArmorMissingRows === 0 &&
    after.realArmorOffRows === 0 && after.realArmorMissingRows === 0 &&
    before.tierstrikeOnRows === before.fought && after.tierstrikeOnRows === after.fought &&
    before.unclassifiedWinnableFixed === 0 && after.unclassifiedWinnableFixed === 0;
  const verdict = insufficient ? 'INSUFFICIENT-DATA'
    : (primaryPass && gDeathsPass && gLeadPass && w0Pass ? 'GO' : 'NO-GO');
  const slim = x => ({ fought: x.fought, pool: x.pool, evades: x.evades, kills: x.kills,
    vFlee: x.vFlee, leadDeaths: x.leadDeaths, mFlee: x.mFlee,
    winnableFixed: x.winnableFixed, winnableOld: x.winnableOld,
    triggerCountsWinnableFixed: x.triggerCountsWinnableFixed,
    triggerCountsAllFlees: x.triggerCountsAllFlees,
    vpDeaths: x.vpDeaths, totalDays: x.totalDays, vpDeathsPer100d: x.vpDeathsPer100d, allyFromStartRows: x.allyFromStartRows,
    instrumentErrors: x.instrumentErrors, wall: x.wall, perSeed: x.perSeed });
  return { verdict,
    PRIMARY: { rule: 'winnableFixed after <= before-2 AND kills after >= before',
      before: before.winnableFixed, after: after.winnableFixed,
      killsBefore: before.kills, killsAfter: after.kills, pass: primaryPass },
    INSUFFICIENT: { rule: 'before winnableFixed < 5', before: before.winnableFixed, hit: insufficient },
    G_DEATHS: { rule: 'villager+person pooled deaths/100d delta <= +2.0',
      before: before.vpDeathsPer100d, after: after.vpDeathsPer100d, delta: deathsDelta, pass: gDeathsPass },
    G_LEAD: { rule: 'lead deaths (vDie) after <= before+1',
      before: before.leadDeaths, after: after.leadDeaths, pass: gLeadPass },
    W0: { rule: '0 instrument errors; realArmor on/off rows match leg; tierstrike on all fought; 0 unclassified winnableFixed',
      pass: w0Pass,
      before: { instrumentErrors: before.instrumentErrors, realArmorOnRows: before.realArmorOnRows, realArmorMissingRows: before.realArmorMissingRows, tierstrikeOnRows: before.tierstrikeOnRows, fought: before.fought, unclassified: before.unclassifiedWinnableFixed },
      after: { instrumentErrors: after.instrumentErrors, realArmorOffRows: after.realArmorOffRows, realArmorMissingRows: after.realArmorMissingRows, tierstrikeOnRows: after.tierstrikeOnRows, fought: after.fought, unclassified: after.unclassifiedWinnableFixed } },
    before: slim(before), after: slim(after) };
}

function selftest() {
  const assert = require('assert');
  let n = 0; const eq = (a, b, m) => { assert.strictEqual(a, b, m); n++; };
  // Genuine winnable hopeless flee: fixed + old both true.
  let row = { outcome: 'vFlee', fleeBranch: 'hopeless', rounds: 10, mDealt: 847, vTaken: 55, mHpLeft: 333, vHpLeft: 45 };
  eq(winnableFixed(row), true, 'genuine winnable fixed'); eq(winnableOld(row), true, 'genuine winnable old');
  // winflee2 artifact: trick-leave, vTaken 0, rtd Inf — old true, fixed false.
  row = { outcome: 'vFlee', fleeBranch: 'trick-leave', fleeWise: true, rounds: 1, mDealt: 55, vTaken: 0, mHpLeft: 1362, vHpLeft: 79 };
  eq(winnableOld(row), true, 'artifact old'); eq(winnableFixed(row), false, 'artifact fixed excluded');
  // vTaken=0 non-trick: fixed false.
  row = { outcome: 'vFlee', fleeBranch: 'hopeless', rounds: 2, mDealt: 200, vTaken: 0, mHpLeft: 100, vHpLeft: 90 };
  eq(winnableFixed(row), false, 'vTaken0 excluded');
  // Beaten race: both false.
  row = { outcome: 'vFlee', fleeBranch: 'floor', rounds: 4, mDealt: 160, vTaken: 80, mHpLeft: 1000, vHpLeft: 20 };
  eq(winnableFixed(row), false, 'beaten fixed'); eq(winnableOld(row), false, 'beaten old');
  eq(winnableFixed({ outcome: 'vKill', rounds: 3, mDealt: 900, vTaken: 10, mHpLeft: 0, vHpLeft: 50 }), false, 'kill not flee');
  // Compare judge shapes.
  const mk = o => Object.assign({ winnableFixed: 6, kills: 1, vpDeathsPer100d: 10, leadDeaths: 0,
    instrumentErrors: 0, realArmorOnRows: 0, realArmorOffRows: 10, realArmorMissingRows: 0,
    tierstrikeOnRows: 10, fought: 10, unclassifiedWinnableFixed: 0, pool: 20, evades: 10,
    vFlee: 8, mFlee: 0, winnableOld: 7, triggerCountsWinnableFixed: {}, triggerCountsAllFlees: {},
    vpDeaths: 100, totalDays: 1000, wall: {}, perSeed: [] }, o);
  eq(compareLegs(mk({}), mk({ winnableFixed: 4, kills: 1, realArmorOnRows: 10, realArmorOffRows: 0 })).verdict, 'GO', 'GO shape');
  eq(compareLegs(mk({ winnableFixed: 4 }), mk({ winnableFixed: 0, realArmorOnRows: 10, realArmorOffRows: 0 })).verdict, 'INSUFFICIENT-DATA', 'insufficient shape');
  eq(compareLegs(mk({}), mk({ winnableFixed: 5, realArmorOnRows: 10, realArmorOffRows: 0 })).verdict, 'NO-GO', 'primary miss -1 only');
  eq(compareLegs(mk({}), mk({ winnableFixed: 3, kills: 0, realArmorOnRows: 10, realArmorOffRows: 0 })).verdict, 'NO-GO', 'kills regress');
  eq(compareLegs(mk({}), mk({ winnableFixed: 3, vpDeathsPer100d: 12.01, realArmorOnRows: 10, realArmorOffRows: 0 })).verdict, 'NO-GO', 'deaths guardrail');
  eq(compareLegs(mk({}), mk({ winnableFixed: 3, vpDeathsPer100d: 12.0, realArmorOnRows: 10, realArmorOffRows: 0 })).verdict, 'GO', 'deaths at bar passes');
  eq(compareLegs(mk({}), mk({ winnableFixed: 3, leadDeaths: 2, realArmorOnRows: 10, realArmorOffRows: 0 })).verdict, 'NO-GO', 'lead guardrail');
  eq(compareLegs(mk({}), mk({ winnableFixed: 3, realArmorOnRows: 9, realArmorOffRows: 1 })).verdict, 'NO-GO', 'W0 leg mismatch');
  console.log('analyze-realarmor-b selftest: ' + n + ' checks PASS');
  return true;
}

if (require.main === module) (function () {
  const args = process.argv.slice(2);
  if (args.includes('--selftest')) { selftest(); return; }
  const repo = path.join(__dirname, '..');
  const val = (flag, dflt) => args.indexOf(flag) >= 0 ? args[args.indexOf(flag) + 1] : dflt;
  if (args[0] === 'compare') {
    const bDir = val('--before', path.join(repo, 'evidence', '2026-12-04', 'perseed-realarmor-b-before'));
    const aDir = val('--after', path.join(repo, 'evidence', '2026-12-04', 'perseed-realarmor-b-after'));
    const outFile = val('--out', path.join(repo, 'evidence', '2026-12-04', 'realarmor-b-compare.json'));
    const res = compareLegs(analyzeDir(bDir), analyzeDir(aDir));
    fs.writeFileSync(outFile, JSON.stringify(res, null, 2) + '\n');
    console.log(JSON.stringify(Object.assign(res, { out: path.relative(repo, outFile) }), null, 2));
    return;
  }
  const dir = val('--dir', path.join(repo, 'evidence', '2026-12-04', 'perseed-realarmor-b-before'));
  const outFile = val('--out', path.join(repo, 'evidence', '2026-12-04', 'realarmor-b-before-analysis.json'));
  const res = analyzeDir(dir);
  fs.writeFileSync(outFile, JSON.stringify(res, null, 2) + '\n');
  const { censusFixed, censusOldOnly, allFought, ...summary } = res;
  console.log(JSON.stringify(Object.assign(summary, { out: path.relative(repo, outFile) }), null, 2));
})();

module.exports = { winnableFixed, winnableOld, analyzeFile, analyzeDir, compareLegs, selftest };
