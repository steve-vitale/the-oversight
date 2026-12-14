// analyze-realarmor2-b.js — REALARMOR confirm analyzer (arm
// sim-realarmor2-b, 16 seeds 112941-112956). Copy-not-edit of
// analyze-realarmor-b.js plus the confirm bars frozen in
// evidence/2026-12-04/sim-realarmor2-b-prereg.md §2.
// Winnable flee, FIXED definition (unchanged from pilot): outcome
// vFlee AND race rtk<=rtd AND trigger != T-TRICK (not fleeWise)
// AND vTaken>0. Old-definition count reported alongside.
// Compare judge: INSUFFICIENT before winnableFixed <5; PRIMARY
// winnableFixed after <= before-2 AND kills after >= before;
// KILL-SPREAD reductionSeeds>=2 OR killSeedsAfter>=2;
// G-DEATHS villager+person pooled/100d delta <= +2.0; G-LEAD vDie
// after <= before+1; G-COMMUNITY panel communityLost observed
// 16/16 pairs, status != regression_signal (via --panel; without
// it an otherwise-GO reads PENDING-PANEL, never GO); W0 validity.
// Usage: node scripts/analyze-realarmor2-b.js [--dir D] [--out F] [--selftest]
//        node scripts/analyze-realarmor2-b.js compare [--before D] [--after D] [--panel F] [--out F]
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
    realarmorDefaultOn: !!data.realarmorDefaultOn,
    villageLost: ['village-lost', 'village-dead', 'pop-zero'].includes(data.endReason),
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
  const causeShares = {};
  for (const k of Object.keys(causes)) causeShares[k] = vp ? +(causes[k] * 100 / vp).toFixed(1) : null;
  const bySeed = fn => { const m = {}; for (const s of perSeed) m[s.seed] = s.rows.filter(fn).length; return m; };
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
    deathCausesVp: causes, deathCauseSharesVp: causeShares,
    winnableFixedBySeed: bySeed(r => r.winnableFixed),
    winnableOldBySeed: bySeed(r => r.winnableOld),
    killsBySeed: bySeed(r => r.outcome === 'vKill'),
    leadDeathsBySeed: bySeed(r => r.outcome === 'vDie'),
    realarmorOnFiles: perSeed.filter(s => s.realarmorOn).length,
    realarmorEnvNullFiles: perSeed.filter(s => s.realarmorEnv === null).length,
    realarmorEnv1Files: perSeed.filter(s => s.realarmorEnv === '1').length,
    tierstrikeOnFiles: perSeed.filter(s => s.tierstrikeOn).length,
    partystartOnFiles: perSeed.filter(s => s.partystartOn).length,
    villagesLost: perSeed.filter(s => s.villageLost).length,
    wall: { national: perSeed.filter(s => s.scaleRank === 'national' || s.scaleRank === 'global').length + '/' + n,
      table: null, wins: perSeed.filter(s => s.won).length + '/' + n,
      wave4: perSeed.filter(s => (s.maxWave | 0) >= 4).length + '/' + n,
      wave5: perSeed.filter(s => (s.maxWave | 0) >= 5).length + '/' + n,
      medianSurvivalDays: daysArr.length ? daysArr[Math.floor(daysArr.length / 2)] : null,
      maxSurvivalDays: daysArr.length ? daysArr[daysArr.length - 1] : null,
      villagesLost: perSeed.filter(s => s.villageLost).length + '/' + n },
    perSeed: perSeed.map(s => ({ seed: s.seed, days: s.days, endReason: s.endReason,
      scaleRank: s.scaleRank, standing: s.standing, maxWave: s.maxWave, won: s.won,
      villageLost: s.villageLost,
      pool: s.pool, fought: s.fought, evades: s.evades, vpDeaths: s.vpDeaths,
      winnableFixed: s.rows.filter(r => r.winnableFixed).length,
      winnableOld: s.rows.filter(r => r.winnableOld).length,
      kills: s.rows.filter(r => r.outcome === 'vKill').length,
      leadDeaths: s.rows.filter(r => r.outcome === 'vDie').length })),
    censusFixed: winF, censusOldOnly: winO.filter(r => !r.winnableFixed), allFought: rows };
}

function panelCommunity(panel) {
  if (!panel) return null;
  if (panel.communityLost) return panel.communityLost;
  for (const pol of (panel.policies || []))
    for (const m of (pol.metrics || []))
      if (m.id === 'communityLost')
        return { status: m.status, pairs: m.pairs, totalPairs: m.totalPairs,
          before: m.before, after: m.after, delta: m.delta, interval95: m.interval95 };
  return null;
}

function compareLegs(before, after, panel) {
  const insufficient = before.winnableFixed < 5;
  const primaryPass = after.winnableFixed <= before.winnableFixed - 2 && after.kills >= before.kills;
  // KILL-SPREAD (prereg §2): reduction present on >=2 paired seeds
  // OR after-leg kills on >=2 distinct seeds.
  const reductionSeeds = (before.seeds || []).filter(seed =>
    ((before.winnableFixedBySeed || {})[seed] || 0) > ((after.winnableFixedBySeed || {})[seed] || 0));
  const killSeedsAfter = (after.seeds || []).filter(seed =>
    ((after.killsBySeed || {})[seed] || 0) >= 1);
  const spreadPass = reductionSeeds.length >= 2 || killSeedsAfter.length >= 2;
  const deathsDelta = (after.vpDeathsPer100d != null && before.vpDeathsPer100d != null)
    ? +(after.vpDeathsPer100d - before.vpDeathsPer100d).toFixed(2) : null;
  const gDeathsPass = deathsDelta != null && deathsDelta <= 2.0;
  const gLeadPass = after.leadDeaths <= before.leadDeaths + 1;
  // G-COMMUNITY (prereg §2): panel communityLost observed on every
  // paired seed, status neither regression_signal nor not_observed.
  const comm = panelCommunity(panel);
  const expectedPairs = (before.seeds || []).length || 16;
  const gCommunityPass = comm == null ? null
    : (comm.pairs === expectedPairs && comm.status !== 'regression_signal' && comm.status !== 'not_observed');
  const nFiles = (before.seeds || []).length;
  const w0Pass = before.instrumentErrors === 0 && after.instrumentErrors === 0 &&
    before.realArmorOnRows === 0 && before.realArmorMissingRows === 0 &&
    after.realArmorOffRows === 0 && after.realArmorMissingRows === 0 &&
    before.tierstrikeOnRows === before.fought && after.tierstrikeOnRows === after.fought &&
    before.allyFromStartRows === before.fought && after.allyFromStartRows === after.fought &&
    before.realarmorOnFiles === 0 && before.realarmorEnvNullFiles === nFiles &&
    after.realarmorOnFiles === nFiles && after.realarmorEnv1Files === nFiles &&
    before.tierstrikeOnFiles === nFiles && after.tierstrikeOnFiles === nFiles &&
    before.partystartOnFiles === nFiles && after.partystartOnFiles === nFiles &&
    before.unclassifiedWinnableFixed === 0 && after.unclassifiedWinnableFixed === 0;
  const corePass = primaryPass && spreadPass && gDeathsPass && gLeadPass && w0Pass;
  const verdict = insufficient ? 'INSUFFICIENT-DATA'
    : (!corePass || gCommunityPass === false ? 'NO-GO'
      : (gCommunityPass === null ? 'PENDING-PANEL' : 'GO'));
  const slim = x => ({ fought: x.fought, pool: x.pool, evades: x.evades, kills: x.kills,
    vFlee: x.vFlee, leadDeaths: x.leadDeaths, mFlee: x.mFlee,
    winnableFixed: x.winnableFixed, winnableOld: x.winnableOld,
    winnableFixedBySeed: x.winnableFixedBySeed, winnableOldBySeed: x.winnableOldBySeed,
    killsBySeed: x.killsBySeed, leadDeathsBySeed: x.leadDeathsBySeed,
    triggerCountsWinnableFixed: x.triggerCountsWinnableFixed,
    triggerCountsAllFlees: x.triggerCountsAllFlees,
    vpDeaths: x.vpDeaths, totalDays: x.totalDays, vpDeathsPer100d: x.vpDeathsPer100d,
    deathCausesVp: x.deathCausesVp, deathCauseSharesVp: x.deathCauseSharesVp,
    villagesLost: x.villagesLost,
    allyFromStartRows: x.allyFromStartRows,
    instrumentErrors: x.instrumentErrors, wall: x.wall, perSeed: x.perSeed });
  return { verdict,
    PRIMARY: { rule: 'winnableFixed after <= before-2 AND kills after >= before',
      before: before.winnableFixed, after: after.winnableFixed,
      killsBefore: before.kills, killsAfter: after.kills, pass: primaryPass },
    INSUFFICIENT: { rule: 'before winnableFixed < 5', before: before.winnableFixed, hit: insufficient },
    KILL_SPREAD: { rule: '|reductionSeeds| >= 2 OR |killSeedsAfter| >= 2 (paired per-seed winnableFixed reduction; after kills by seed)',
      reductionSeeds, killSeedsAfter, pass: spreadPass },
    G_DEATHS: { rule: 'villager+person pooled deaths/100d delta <= +2.0',
      before: before.vpDeathsPer100d, after: after.vpDeathsPer100d, delta: deathsDelta, pass: gDeathsPass },
    G_LEAD: { rule: 'lead deaths (vDie) after <= before+1',
      before: before.leadDeaths, after: after.leadDeaths, pass: gLeadPass },
    G_COMMUNITY: { rule: 'panel communityLost pairs == band size AND status != regression_signal AND status != not_observed',
      expectedPairs, communityLost: comm, pass: gCommunityPass },
    W0: { rule: '0 instrument errors; realArmor on/off rows + corpus flags match leg; tierstrike on all fought+files; partystart on all files; allyFromStart all fought; 0 unclassified winnableFixed',
      pass: w0Pass,
      before: { instrumentErrors: before.instrumentErrors, realArmorOnRows: before.realArmorOnRows, realArmorMissingRows: before.realArmorMissingRows, tierstrikeOnRows: before.tierstrikeOnRows, allyFromStartRows: before.allyFromStartRows, fought: before.fought, unclassified: before.unclassifiedWinnableFixed, realarmorOnFiles: before.realarmorOnFiles, realarmorEnvNullFiles: before.realarmorEnvNullFiles, tierstrikeOnFiles: before.tierstrikeOnFiles, partystartOnFiles: before.partystartOnFiles },
      after: { instrumentErrors: after.instrumentErrors, realArmorOffRows: after.realArmorOffRows, realArmorMissingRows: after.realArmorMissingRows, tierstrikeOnRows: after.tierstrikeOnRows, allyFromStartRows: after.allyFromStartRows, fought: after.fought, unclassified: after.unclassifiedWinnableFixed, realarmorOnFiles: after.realarmorOnFiles, realarmorEnv1Files: after.realarmorEnv1Files, tierstrikeOnFiles: after.tierstrikeOnFiles, partystartOnFiles: after.partystartOnFiles } },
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
  // Compare judge shapes. Band of 16 dummy seeds; before winnable
  // 6 = 3+3 on seeds 1,2; after GO shape 4 = 2+2 (reduction on
  // both seeds -> spread passes via reduction).
  const SEEDS16 = Array.from({ length: 16 }, (_, i) => i + 1);
  const mk = o => Object.assign({ seeds: SEEDS16, winnableFixed: 6, kills: 1, vpDeathsPer100d: 10, leadDeaths: 0,
    winnableFixedBySeed: { 1: 3, 2: 3 }, winnableOldBySeed: { 1: 3, 2: 4 },
    killsBySeed: { 1: 1 }, leadDeathsBySeed: {},
    instrumentErrors: 0, realArmorOnRows: 0, realArmorOffRows: 10, realArmorMissingRows: 0,
    tierstrikeOnRows: 10, allyFromStartRows: 10, fought: 10, unclassifiedWinnableFixed: 0, pool: 20, evades: 10,
    realarmorOnFiles: 0, realarmorEnvNullFiles: 16, realarmorEnv1Files: 0,
    tierstrikeOnFiles: 16, partystartOnFiles: 16, villagesLost: 4,
    deathCausesVp: {}, deathCauseSharesVp: {},
    vFlee: 8, mFlee: 0, winnableOld: 7, triggerCountsWinnableFixed: {}, triggerCountsAllFlees: {},
    vpDeaths: 100, totalDays: 1000, wall: {}, perSeed: [] }, o);
  const afterGO = o => mk(Object.assign({ winnableFixed: 4, kills: 1,
    winnableFixedBySeed: { 1: 2, 2: 2 }, realArmorOnRows: 10, realArmorOffRows: 0,
    realarmorOnFiles: 16, realarmorEnvNullFiles: 0, realarmorEnv1Files: 16 }, o));
  const panelOk = { communityLost: { status: 'no_material_signal', pairs: 16, before: 0.5, after: 0.5, delta: 0 } };
  const panelRaw = { policies: [{ policy: 'realarmor2-b', metrics: [
    { id: 'communityLost', status: 'regression_watch', pairs: 16, totalPairs: 16, before: 0.5, after: 0.5625, delta: 0.0625, interval95: [-0.1, 0.2] }] }] };
  eq(compareLegs(mk({}), afterGO({}), panelOk).verdict, 'GO', 'GO shape');
  eq(compareLegs(mk({}), afterGO({}), panelRaw).verdict, 'GO', 'GO raw panel regression_watch passes');
  eq(compareLegs(mk({}), afterGO({})).verdict, 'PENDING-PANEL', 'no panel never GO');
  eq(compareLegs(mk({ winnableFixed: 4, winnableFixedBySeed: { 1: 4 } }),
    afterGO({ winnableFixed: 0, winnableFixedBySeed: {} }), panelOk).verdict, 'INSUFFICIENT-DATA', 'insufficient shape');
  eq(compareLegs(mk({}), afterGO({ winnableFixed: 5, winnableFixedBySeed: { 1: 3, 2: 2 } }), panelOk).verdict, 'NO-GO', 'primary miss -1 only');
  eq(compareLegs(mk({}), afterGO({ winnableFixed: 3, winnableFixedBySeed: { 1: 2, 2: 1 }, kills: 0, killsBySeed: {} }), panelOk).verdict, 'NO-GO', 'kills regress');
  eq(compareLegs(mk({}), afterGO({ vpDeathsPer100d: 12.01 }), panelOk).verdict, 'NO-GO', 'deaths guardrail');
  eq(compareLegs(mk({}), afterGO({ vpDeathsPer100d: 12.0 }), panelOk).verdict, 'GO', 'deaths at bar passes');
  eq(compareLegs(mk({}), afterGO({ leadDeaths: 2 }), panelOk).verdict, 'NO-GO', 'lead guardrail');
  eq(compareLegs(mk({}), afterGO({ realArmorOnRows: 9, realArmorOffRows: 1 }), panelOk).verdict, 'NO-GO', 'W0 leg mismatch');
  eq(compareLegs(mk({}), afterGO({ allyFromStartRows: 9 }), panelOk).verdict, 'NO-GO', 'W0 allyFromStart short');
  eq(compareLegs(mk({}), afterGO({ realarmorEnv1Files: 15 }), panelOk).verdict, 'NO-GO', 'W0 corpus flag mismatch');
  // KILL-SPREAD: one-seed reduction + one-seed kills fails even
  // with PRIMARY arithmetic passing (6 -> 4 on seed 1 only).
  eq(compareLegs(mk({ winnableFixedBySeed: { 1: 6 } }),
    afterGO({ winnableFixedBySeed: { 1: 4 } }), panelOk).verdict, 'NO-GO', 'spread one-seed fails');
  eq(compareLegs(mk({ winnableFixedBySeed: { 1: 6 } }),
    afterGO({ winnableFixedBySeed: { 1: 4 }, kills: 2, killsBySeed: { 1: 1, 3: 1 } }), panelOk).verdict, 'GO', 'spread via kills on 2 seeds');
  // G-COMMUNITY shapes.
  eq(compareLegs(mk({}), afterGO({}),
    { communityLost: { status: 'regression_signal', pairs: 16 } }).verdict, 'NO-GO', 'community regression_signal');
  eq(compareLegs(mk({}), afterGO({}),
    { communityLost: { status: 'not_observed', pairs: 0 } }).verdict, 'NO-GO', 'community not_observed');
  eq(compareLegs(mk({}), afterGO({}),
    { communityLost: { status: 'no_material_signal', pairs: 15 } }).verdict, 'NO-GO', 'community pairs short');
  console.log('analyze-realarmor2-b selftest: ' + n + ' checks PASS');
  return true;
}

if (require.main === module) (function () {
  const args = process.argv.slice(2);
  if (args.includes('--selftest')) { selftest(); return; }
  const repo = path.join(__dirname, '..');
  const val = (flag, dflt) => args.indexOf(flag) >= 0 ? args[args.indexOf(flag) + 1] : dflt;
  if (args[0] === 'compare') {
    const bDir = val('--before', path.join(repo, 'evidence', '2026-12-04', 'perseed-realarmor2-b-before'));
    const aDir = val('--after', path.join(repo, 'evidence', '2026-12-04', 'perseed-realarmor2-b-after'));
    const outFile = val('--out', path.join(repo, 'evidence', '2026-12-04', 'realarmor2-b-compare.json'));
    const panelFile = val('--panel', null);
    const panel = panelFile ? JSON.parse(fs.readFileSync(panelFile, 'utf8')) : null;
    const res = compareLegs(analyzeDir(bDir), analyzeDir(aDir), panel);
    fs.writeFileSync(outFile, JSON.stringify(res, null, 2) + '\n');
    console.log(JSON.stringify(Object.assign(res, { out: path.relative(repo, outFile) }), null, 2));
    return;
  }
  const dir = val('--dir', path.join(repo, 'evidence', '2026-12-04', 'perseed-realarmor2-b-before'));
  const outFile = val('--out', path.join(repo, 'evidence', '2026-12-04', 'realarmor2-b-before-analysis.json'));
  const res = analyzeDir(dir);
  fs.writeFileSync(outFile, JSON.stringify(res, null, 2) + '\n');
  const { censusFixed, censusOldOnly, allFought, ...summary } = res;
  console.log(JSON.stringify(Object.assign(summary, { out: path.relative(repo, outFile) }), null, 2));
})();

module.exports = { winnableFixed, winnableOld, analyzeFile, analyzeDir, compareLegs, panelCommunity, selftest };
