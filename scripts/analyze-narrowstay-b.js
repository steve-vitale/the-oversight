// analyze-narrowstay-b.js — judge for sim-narrowstay-b (prereg
// evidence/2026-12-05/sim-narrowstay-b-prereg.md §5 frozen bars).
// PRIMARY = eligible-row conversion (expedition wave-4+ rows with
// fleeStay.eligibleRow: vKill share + count), NOT winnableFixed
// (reported for continuity only; non-conserved under a stay lever).
// Per-leg metrics from analyze-standing199-b.js analyzeDir UNCHANGED,
// plus FLEESTAY reads from the allFights ledger (every field fight,
// any wave/origin): stay fires + denominator counters split by scope
// (all / expedition wave-4+ priced pool / wave<4 / non-expedition
// wave-4+), and winnable flees (FIXED definition verbatim from
// realarmor: vFlee + race rtk<=rtd + trigger != T-TRICK + vTaken>0,
// expedition wave-4+ fought rows; old count alongside). Ally downs
// from w4dmgFights logs as predecessor. Table not observed.
// Usage: node scripts/analyze-narrowstay-b.js [--selftest]
//        node scripts/analyze-narrowstay-b.js pilot|pooled
//          [--pilot-before D] [--pilot-after D]
//          [--confirm-before D] [--confirm-after D] [--out F]
'use strict';
const fs = require('fs');
const path = require('path');
const { analyzeDir } = require('./analyze-standing199-b');
const { raceOf } = require('./analyze-winflee-b');
const { triggerOf } = require('./analyze-winflee2-b');

const REPO = path.join(__dirname, '..');
const EV = path.join(REPO, 'evidence', '2026-12-05');
const PILOT_SEEDS = []; for (let s = 122101; s <= 122124; s++) PILOT_SEEDS.push(s);
const CONFIRM_SEEDS = []; for (let s = 122201; s <= 122216; s++) CONFIRM_SEEDS.push(s);

function medianUpper(days) {
  if (!days.length) return null;
  const d = days.slice().sort((x, y) => x - y);
  return d[Math.floor(d.length / 2)];
}
function winnableFixed(row) {
  if (!row || row.outcome !== 'vFlee') return false;
  if (triggerOf(row) === 'T-TRICK' || row.fleeWise) return false;
  if (!((row.vTaken | 0) > 0)) return false;
  return raceOf(row).winnable === true;
}
function winnableOld(row) {
  return !!row && row.outcome === 'vFlee' && raceOf(row).winnable === true;
}

function emptyScope() {
  return { rows: 0, checks: 0, shapeChecks: 0, hopelessShapeChecks: 0,
    eligibleChecks: 0, narrowChecks: 0, eligibleRows: 0, fires: 0, fireRows: 0, voiced: 0, fireSeeds: [] };
}
function addRow(sc, r) {
  const fsx = r.fleeStay || {};
  sc.rows++;
  sc.checks += fsx.checks | 0;
  sc.shapeChecks += fsx.shapeChecks | 0;
  sc.hopelessShapeChecks += fsx.hopelessShapeChecks | 0;
  sc.eligibleChecks += fsx.eligibleChecks | 0;
  sc.narrowChecks += fsx.narrowChecks | 0;
  if (fsx.eligibleRow) sc.eligibleRows++;
  sc.fires += fsx.fires | 0;
  if ((fsx.fires | 0) > 0) sc.fireRows++;
  sc.voiced += (r.stayLines || []).length;
}

function extraDir(dir, seeds) {
  const files = fs.readdirSync(dir).filter(f => f.endsWith('.json')).sort();
  const scopes = { all: emptyScope(), expW4: emptyScope(), waveLt4: emptyScope(), nonExpW4: emptyScope() };
  let allyDowns = 0, w4Fires = 0, winnableFixedN = 0, winnableOldN = 0;
  const conversion = { eligibleRows: 0, vKill: 0, vFlee: 0, vDie: 0, other: 0, killSeeds: [] };
  const eligibleRowList = [];
  const winnableRows = [];
  const perSeed = {};
  for (const f of files) {
    const data = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
    if (seeds && !seeds.includes(data.seed)) continue;
    const ps = { scopes: { all: emptyScope(), expW4: emptyScope(), waveLt4: emptyScope(), nonExpW4: emptyScope() },
      allyDowns: 0, w4Fires: 0, winnableFixed: 0, winnableOld: 0,
      conversion: { eligibleRows: 0, vKill: 0, vFlee: 0, vDie: 0, other: 0 },
      fireSeed: false,
      allFightsPresent: Array.isArray(data.allFights) };
    for (const r of (data.allFights || [])) {
      addRow(ps.scopes.all, r);
      if ((r.wave | 0) < 4) addRow(ps.scopes.waveLt4, r);
      else if (r.origin === 'expedition') {
        addRow(ps.scopes.expW4, r);
        if (((r.fleeStay || {}).fires | 0) > 0) ps.fireSeed = true;
        if ((r.fleeStay || {}).eligibleRow) {
          ps.conversion.eligibleRows++;
          if (r.outcome === 'vKill') ps.conversion.vKill++;
          else if (r.outcome === 'vFlee') ps.conversion.vFlee++;
          else if (r.outcome === 'vDie') ps.conversion.vDie++;
          else ps.conversion.other++;
          eligibleRowList.push({ seed: data.seed, day: r.day, vid: r.vid, mid: r.mid,
            wave: r.wave, outcome: r.outcome, rounds: r.rounds,
            fires: (r.fleeStay || {}).fires | 0, stayLines: r.stayLines || [] });
        }
      }
      else addRow(ps.scopes.nonExpW4, r);
    }
    for (const r of (data.w4dmgFights || [])) {
      ps.w4Fires += (r.fleeStay || {}).fires | 0;
      for (const ln of (r.log || [])) if (String(ln).includes(' goes down!')) ps.allyDowns++;
    }
    for (const r of (data.v4encounters || [])) {
      if (!r || (r.wave | 0) < 4 || r.origin !== 'expedition' || (r.rounds | 0) < 1) continue;
      if (winnableFixed(r)) { ps.winnableFixed++; winnableRows.push({ seed: data.seed, day: r.day, mid: r.mid, rounds: r.rounds, mHpLeft: r.mHpLeft, vHpLeft: r.vHpLeft, trigger: triggerOf(r) }); }
      if (winnableOld(r)) ps.winnableOld++;
    }
    perSeed[data.seed] = ps;
    for (const k of Object.keys(scopes)) for (const m of Object.keys(scopes[k])) scopes[k][m] += ps.scopes[k][m];
    allyDowns += ps.allyDowns; w4Fires += ps.w4Fires;
    winnableFixedN += ps.winnableFixed; winnableOldN += ps.winnableOld;
    for (const k of ['eligibleRows', 'vKill', 'vFlee', 'vDie', 'other']) conversion[k] += ps.conversion[k];
    if (ps.conversion.vKill > 0) conversion.killSeeds.push(data.seed);
  }
  conversion.share = conversion.eligibleRows ? +(conversion.vKill / conversion.eligibleRows).toFixed(4) : null;
  return { scopes, fireSeeds: Object.keys(perSeed).filter(k => perSeed[k].fireSeed).map(Number), allyDowns, w4Fires, winnableFixed: winnableFixedN,
    winnableOld: winnableOldN, winnableRows, conversion, eligibleRowList, perSeed };
}

function legSummary(segments) {
  const per = [];
  const scopes = { all: emptyScope(), expW4: emptyScope(), waveLt4: emptyScope(), nonExpW4: emptyScope() };
  let allyDowns = 0, w4Fires = 0, fireSeeds = [], holderLaunchFires = 0, gearaccessFires = 0, idleStranded = 0;
  let winnableFixedN = 0, winnableOldN = 0;
  const conversion = { eligibleRows: 0, vKill: 0, vFlee: 0, vDie: 0, other: 0, killSeeds: [] };
  const eligibleRowList = [];
  const winnableRows = [];
  const extraPerSeed = {};
  for (const seg of segments) {
    const a = analyzeDir(seg.dir);
    const extra = extraDir(seg.dir, seg.seeds);
    for (const s of (a.perSeed || [])) if (!seg.seeds || seg.seeds.includes(s.seed)) per.push(s);
    for (const k of Object.keys(scopes)) for (const m of Object.keys(scopes[k])) scopes[k][m] += extra.scopes[k][m];
    allyDowns += extra.allyDowns; w4Fires += extra.w4Fires;
    for (const fs2 of (extra.fireSeeds || [])) if (!fireSeeds.includes(fs2)) fireSeeds.push(fs2);
    winnableFixedN += extra.winnableFixed; winnableOldN += extra.winnableOld;
    for (const k of ['eligibleRows', 'vKill', 'vFlee', 'vDie', 'other']) conversion[k] += extra.conversion[k];
    for (const s of extra.conversion.killSeeds) if (!conversion.killSeeds.includes(s)) conversion.killSeeds.push(s);
    for (const r of extra.eligibleRowList) eligibleRowList.push(r);
    for (const r of extra.winnableRows) winnableRows.push(r);
    holderLaunchFires += a.holderLaunchFires || 0;
    gearaccessFires += a.gearaccessFires || 0;
    idleStranded += a.idleStranded || 0;
    Object.assign(extraPerSeed, extra.perSeed);
  }
  const totalDays = per.reduce((x, s) => x + (s.days || 0), 0);
  const vpDeaths = per.reduce((x, s) => x + (s.vpDeaths || 0), 0);
  const sum = k => per.reduce((x, s) => x + (s[k] || 0), 0);
  return {
    n: per.length,
    seeds: per.map(s => s.seed),
    anyTierSeedCount: per.filter(s => (s.anyTierRows || 0) > 0).length,
    kills: sum('kills'),
    killSeedCount: per.filter(s => (s.kills || 0) > 0).length,
    villagesLost: per.filter(s => s.villageLost).length,
    vpDeaths, totalDays,
    vpDeathsPer100d: totalDays ? +(vpDeaths * 100 / totalDays).toFixed(2) : null,
    leadDeaths: sum('leadDeaths'),
    fought: sum('fought'), pool: sum('pool'),
    idleStranded, holderLaunchFires, gearaccessFires,
    instrumentErrors: sum('instrumentErrors'),
    scopes, allyDowns, w4Fires, fireSeeds,
    conversion: Object.assign(conversion, { share: conversion.eligibleRows
      ? +(conversion.vKill / conversion.eligibleRows).toFixed(4) : null }),
    eligibleRowList,
    stayFires: scopes.expW4.fires,
    stayFiresAll: scopes.all.fires,
    winnableFixed: winnableFixedN, winnableOld: winnableOldN, winnableRows,
    national: per.filter(s => s.scaleRank === 'national' || s.scaleRank === 'global').length,
    wins: per.filter(s => s.won).length,
    table: null,
    wave4: per.filter(s => (s.maxWave | 0) >= 4).length,
    wave5: per.filter(s => (s.maxWave | 0) >= 5).length,
    medianSurvivalDays: medianUpper(per.map(s => s.days)),
    maxStanding: per.reduce((m, s) => Math.max(m, s.standing || 0), 0),
    perSeed: per.map(s => ({ seed: s.seed, days: s.days, endReason: s.endReason,
      scaleRank: s.scaleRank, standing: s.standing, maxWave: s.maxWave, won: s.won,
      villageLost: s.villageLost, fought: s.fought, kills: s.kills,
      leadDeaths: s.leadDeaths, anyTierRows: s.anyTierRows, vpDeaths: s.vpDeaths,
      stayFiresExpW4: ((extraPerSeed[s.seed] || {}).scopes || {}).expW4 ? extraPerSeed[s.seed].scopes.expW4.fires : 0,
      eligibleRowsExpW4: ((extraPerSeed[s.seed] || {}).scopes || {}).expW4 ? extraPerSeed[s.seed].scopes.expW4.eligibleRows : 0,
      winnableFixed: (extraPerSeed[s.seed] || {}).winnableFixed || 0,
      conversion: (extraPerSeed[s.seed] || {}).conversion || null,
      allyDowns: (extraPerSeed[s.seed] || {}).allyDowns || 0 })),
  };
}

function gatePass(before, after) {
  return before.scopes.waveLt4.fires === 0 && after.scopes.waveLt4.fires === 0 &&
    before.scopes.nonExpW4.fires === 0 && after.scopes.nonExpW4.fires === 0 &&
    before.scopes.all.fires === 0;
}

function shareDeltaPp(before, after) {
  if (before.conversion.share == null || after.conversion.share == null) return null;
  return +((after.conversion.share - before.conversion.share) * 100).toFixed(2);
}

// Pilot gate (prereg §5).
function judgePilot(before, after) {
  const insufficient = before.conversion.eligibleRows < 8;
  const pp = shareDeltaPp(before, after);
  const bars = {
    P_FIRES: { rule: 'expedition wave-4+ narrow fires >= 3 on >=2 seeds, narrowChecks >= fires (pilot 24)',
      after: after.scopes.expW4.fires, fireRows: after.scopes.expW4.fireRows,
      fireSeeds: after.fireSeeds || [], narrowChecks: after.scopes.expW4.narrowChecks,
      eligibleChecks: after.scopes.expW4.eligibleChecks,
      pass: after.scopes.expW4.fires >= 3 && (after.fireSeeds || []).length >= 2 &&
        after.scopes.expW4.narrowChecks >= after.scopes.expW4.fires &&
        after.scopes.expW4.fires <= after.scopes.expW4.eligibleChecks },
    P_GATE: { rule: 'out-of-scope fires = 0 both legs AND before-leg fires = 0 everywhere',
      beforeWaveLt4: before.scopes.waveLt4.fires, afterWaveLt4: after.scopes.waveLt4.fires,
      beforeNonExpW4: before.scopes.nonExpW4.fires, afterNonExpW4: after.scopes.nonExpW4.fires,
      beforeAll: before.scopes.all.fires, pass: gatePass(before, after) },
    P_PRIMARY: { rule: 'conversion share delta >= +15pp AND eligible vKill delta >= +1 AND total kills delta >= 0',
      shareBefore: before.conversion.share, shareAfter: after.conversion.share, shareDeltaPp: pp,
      eligibleBefore: before.conversion, eligibleAfter: after.conversion,
      eligibleKillDelta: after.conversion.vKill - before.conversion.vKill,
      killsDelta: after.kills - before.kills,
      pass: pp != null && pp >= 15 && (after.conversion.vKill - before.conversion.vKill) >= 1 &&
        (after.kills - before.kills) >= 0 },
    P_LEAD: { rule: 'lead deaths delta <= +1', before: before.leadDeaths, after: after.leadDeaths,
      pass: after.leadDeaths <= before.leadDeaths + 1 },
    P_DEATHS: { rule: 'vp deaths/100d delta <= +2.0', before: before.vpDeathsPer100d,
      after: after.vpDeathsPer100d,
      delta: (after.vpDeathsPer100d != null && before.vpDeathsPer100d != null)
        ? +(after.vpDeathsPer100d - before.vpDeathsPer100d).toFixed(2) : null,
      pass: before.vpDeathsPer100d != null && after.vpDeathsPer100d != null &&
        (after.vpDeathsPer100d - before.vpDeathsPer100d) <= 2.0 },
    P_VILLAGES: { rule: 'villages lost delta <= +3 (absolute)', before: before.villagesLost,
      after: after.villagesLost, pass: after.villagesLost <= before.villagesLost + 3 },
    P_ALLY: { rule: 'ally downs delta <= +5', before: before.allyDowns, after: after.allyDowns,
      pass: after.allyDowns <= before.allyDowns + 5 },
  };
  const allPass = Object.keys(bars).every(k => bars[k].pass);
  return { verdict: insufficient ? 'INSUFFICIENT-DATA' : (allPass ? 'PILOT-GO' : 'PILOT-NO-GO'),
    insufficient: { beforeEligibleRows: before.conversion.eligibleRows, hit: insufficient }, bars };
}

// Frozen pooled bars (prereg §5, 40 paired seeds). Pure.
function judge(before, after) {
  const d = k => after[k] - before[k];
  const pp = shareDeltaPp(before, after);
  const deathsDelta = (after.vpDeathsPer100d != null && before.vpDeathsPer100d != null)
    ? +(after.vpDeathsPer100d - before.vpDeathsPer100d).toFixed(2) : null;
  const insufficient = before.conversion.eligibleRows < 12;
  const bars = {
    PRIMARY: { rule: 'conversion share delta >= +15pp AND eligible vKill delta >= +3 AND expW4 fires >= 5 pooled',
      shareBefore: before.conversion.share, shareAfter: after.conversion.share, shareDeltaPp: pp,
      eligibleBefore: before.conversion, eligibleAfter: after.conversion,
      eligibleKillDelta: after.conversion.vKill - before.conversion.vKill,
      fires: after.scopes.expW4.fires,
      pass: pp != null && pp >= 15 && (after.conversion.vKill - before.conversion.vKill) >= 3 &&
        after.scopes.expW4.fires >= 5 },
    G_KILLS: { rule: 'total kills delta >= +2 pooled', before: before.kills, after: after.kills,
      delta: d('kills'), pass: d('kills') >= 2 },
    G_SPREAD: { rule: 'seeds with positive total-kill delta >= 2 AND after eligible vKill spans >= 3 seeds',
      positiveKillDeltaSeeds: (after.perSeed || []).filter(a2 => { const b2 = (before.perSeed || []).find(x => x.seed === a2.seed); return b2 && a2.kills > b2.kills; }).map(a2 => a2.seed),
      eligibleKillSeedsAfter: after.conversion.killSeeds,
      pass: (after.perSeed || []).filter(a2 => { const b2 = (before.perSeed || []).find(x => x.seed === a2.seed); return b2 && a2.kills > b2.kills; }).length >= 2 &&
        after.conversion.killSeeds.length >= 3 },
    G_LEAD: { rule: 'lead deaths delta <= +1 pooled', delta: d('leadDeaths'), pass: d('leadDeaths') <= 1 },
    G_DEATHS: { rule: 'vp deaths/100d delta <= +2.0', before: before.vpDeathsPer100d,
      after: after.vpDeathsPer100d, delta: deathsDelta,
      pass: deathsDelta != null && deathsDelta <= 2.0 },
    G_VILLAGES: { rule: 'villages lost delta <= +3 pooled (absolute)', before: before.villagesLost,
      after: after.villagesLost, delta: d('villagesLost'), pass: d('villagesLost') <= 3 },
    G_ALLY: { rule: 'ally downs delta <= +5', before: before.allyDowns, after: after.allyDowns,
      delta: d('allyDowns'), pass: d('allyDowns') <= 5 },
    G_GATE: { rule: 'out-of-scope fires = 0 both legs pooled AND before-leg fires = 0 everywhere',
      pass: gatePass(before, after) },
    W0: { rule: 'national after >= before; wins delta >= -1; wave5 delta >= -5; median delta >= -10d',
      nationalBefore: before.national, nationalAfter: after.national,
      winsBefore: before.wins, winsAfter: after.wins, table: null,
      wave5Delta: d('wave5'), medianDelta: after.medianSurvivalDays - before.medianSurvivalDays,
      pass: after.national >= before.national && (after.wins - before.wins) >= -1 &&
        d('wave5') >= -5 && (after.medianSurvivalDays - before.medianSurvivalDays) >= -10 },
  };
  const allPass = Object.keys(bars).every(k => bars[k].pass);
  return { verdict: insufficient ? 'INSUFFICIENT-DATA' : (allPass ? 'GO' : 'NO-GO'),
    insufficient: { beforeEligibleRows: before.conversion.eligibleRows, hit: insufficient },
    bars };
}

function checkLeg(dir, seeds, stayEnv) {
  const problems = [];
  if (!fs.existsSync(dir)) return [dir + ': missing dir'];
  const files = fs.readdirSync(dir).filter(f => f.endsWith('.json')).sort();
  const seen = [];
  for (const f of files) {
    const data = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
    if (seeds && !seeds.includes(data.seed)) continue;
    seen.push(data.seed);
    if (data.arm !== 'narrowstay-b') problems.push('s' + data.seed + ': arm=' + data.arm);
    if ((data.fleestayEnv != null ? data.fleestayEnv : null) !== stayEnv)
      problems.push('s' + data.seed + ': fleestayEnv=' + JSON.stringify(data.fleestayEnv) + ' expected ' + JSON.stringify(stayEnv));
    if (data.leadshieldEnv !== '0') problems.push('s' + data.seed + ': leadshieldEnv=' + JSON.stringify(data.leadshieldEnv));
    if (data.gearaccessEnv !== '1') problems.push('s' + data.seed + ': gearaccessEnv=' + JSON.stringify(data.gearaccessEnv));
    if (data.holderlaunchEnv !== '1') problems.push('s' + data.seed + ': holderlaunchEnv=' + JSON.stringify(data.holderlaunchEnv));
    if (data.courtAnswerEnv != null) problems.push('s' + data.seed + ': courtAnswerEnv=' + JSON.stringify(data.courtAnswerEnv));
    if (data.counterAnswerEnv != null) problems.push('s' + data.seed + ': counterAnswerEnv=' + JSON.stringify(data.counterAnswerEnv));
    if (data.sitverbEnv != null) problems.push('s' + data.seed + ': sitverbEnv=' + JSON.stringify(data.sitverbEnv));
    if (data.corpsegearEnv != null) problems.push('s' + data.seed + ': corpsegearEnv=' + JSON.stringify(data.corpsegearEnv));
    if (data.champrestraintEnv === '1') problems.push('s' + data.seed + ': CHAMPRESTRAINT on');
    if ((data.instrumentErrors || []).length)
      problems.push('s' + data.seed + ': instrumentErrors=' + data.instrumentErrors.length);
    if (!Array.isArray(data.allFights)) { problems.push('s' + data.seed + ': allFights missing'); continue; }
    let expFires = 0, expEligible = 0, expNarrow = 0;
    for (const r of data.allFights) {
      if ((r.wave | 0) >= 4 && r.origin === 'expedition') {
        expFires += (r.fleeStay || {}).fires | 0;
        expEligible += (r.fleeStay || {}).eligibleChecks | 0;
        expNarrow += (r.fleeStay || {}).narrowChecks | 0;
      }
      if (!r.fleeStay) problems.push('s' + data.seed + ': allFights row missing fleeStay counters');
      if ((r.wave | 0) >= 4 && r.origin === 'expedition' && (r.fleeStay || {}).eligibleRow && !r.outcome)
        problems.push('s' + data.seed + ': eligible row missing outcome');
    }
    const w4Fires = (data.w4dmgFights || []).reduce((a, r) => a + ((r.fleeStay || {}).fires | 0), 0);
    if (expFires !== w4Fires)
      problems.push('s' + data.seed + ': expW4 fires allFights=' + expFires + ' w4dmgFights=' + w4Fires);
    if (stayEnv === 'narrow' && expEligible < expFires)
      problems.push('s' + data.seed + ': after-leg expW4 eligibleChecks=' + expEligible + ' < fires=' + expFires);
    if (stayEnv === 'narrow' && expNarrow < expFires)
      problems.push('s' + data.seed + ': after-leg narrowChecks=' + expNarrow + ' < fires=' + expFires);
    if (stayEnv === '0' && expFires !== 0)
      problems.push('s' + data.seed + ': before-leg fires=' + expFires);
  }
  const want = (seeds || seen).slice().sort((x, y) => x - y).join(',');
  const got = seen.slice().sort((x, y) => x - y).join(',');
  if (want !== got) problems.push(dir + ': seed set mismatch got ' + got + ' want ' + want);
  return problems;
}

function run(mode, dirs) {
  const pilotB = [{ dir: dirs.pilotBefore, seeds: PILOT_SEEDS }];
  const pilotA = [{ dir: dirs.pilotAfter, seeds: PILOT_SEEDS }];
  let validity = checkLeg(dirs.pilotBefore, PILOT_SEEDS, '0').concat(checkLeg(dirs.pilotAfter, PILOT_SEEDS, 'narrow'));
  let before, after, judged, confirmOnly = null;
  if (mode === 'pilot') {
    before = legSummary(pilotB); after = legSummary(pilotA);
    judged = judgePilot(before, after);
  } else {
    validity = validity.concat(checkLeg(dirs.confirmBefore, CONFIRM_SEEDS, '0'))
      .concat(checkLeg(dirs.confirmAfter, CONFIRM_SEEDS, 'narrow'));
    before = legSummary(pilotB.concat([{ dir: dirs.confirmBefore, seeds: CONFIRM_SEEDS }]));
    after = legSummary(pilotA.concat([{ dir: dirs.confirmAfter, seeds: CONFIRM_SEEDS }]));
    judged = judge(before, after);
    confirmOnly = {
      before: legSummary([{ dir: dirs.confirmBefore, seeds: CONFIRM_SEEDS }]),
      after: legSummary([{ dir: dirs.confirmAfter, seeds: CONFIRM_SEEDS }]),
    };
  }
  return { mode, verdict: validity.length ? 'INVALID' : judged.verdict,
    bars: judged.bars, insufficient: judged.insufficient || null, validity,
    before, after, confirmOnly };
}

function selftest() {
  const assert = require('assert');
  let n = 0; const eq = (a, b, m) => { assert.strictEqual(a, b, m); n++; };
  const win = { outcome: 'vFlee', rounds: 5, mDealt: 500, vTaken: 50, mHpLeft: 100, vHpLeft: 60, fleeBranch: 'hopeless' };
  eq(winnableFixed(win), true, 'genuine winnable fixed (continuity metric)');
  eq(winnableFixed(Object.assign({}, win, { fleeWise: true, fleeBranch: 'trick-leave' })), false, 'trick excluded');
  const scope = o => Object.assign(emptyScope(), o || {});
  const conv = (rows, kills, seeds) => ({ eligibleRows: rows, vKill: kills,
    vFlee: rows - kills, vDie: 0, other: 0, killSeeds: seeds || [],
    share: rows ? +(kills / rows).toFixed(4) : null });
  const leg = o => Object.assign({ n: 40, anyTierSeedCount: 25, kills: 40, killSeedCount: 20,
    villagesLost: 20, vpDeathsPer100d: 9.8, leadDeaths: 6, allyDowns: 10,
    national: 0, wins: 0, wave5: 18, medianSurvivalDays: 150, winnableFixed: 10, winnableOld: 11,
    conversion: conv(12, 3, [1, 2, 3]), fireSeeds: [1,2], perSeed: [{seed:1,kills:1},{seed:2,kills:1},{seed:3,kills:1}],
    scopes: { all: scope(), expW4: scope({ eligibleRows: 12 }), waveLt4: scope(), nonExpW4: scope() } }, o);
  const good = leg({ kills: 46, perSeed: [{seed:1,kills:3},{seed:2,kills:3},{seed:3,kills:1}], killSeedCount: 23, leadDeaths: 7, conversion: conv(16, 9, [1, 2, 3, 4]),
    scopes: { all: scope({ fires: 59 }), expW4: scope({ fires: 59, eligibleRows: 16 }), waveLt4: scope(), nonExpW4: scope() } });
  eq(judge(leg({}), good).verdict, 'GO', 'pooled all bars pass (fleestay observed shape)');
  eq(judge(leg({}), leg(Object.assign({}, good, { conversion: conv(16, 6, [1, 2, 3]) }))).bars.PRIMARY.pass, false, 'share +12.5pp fails primary');
  eq(judge(leg({}), leg(Object.assign({}, good, { conversion: conv(10, 5, [1, 2, 3]) }))).bars.PRIMARY.pass, false, 'eligible kills +2 fails primary despite share');
  eq(judge(leg({ conversion: conv(11, 2, [1, 2]) }), good).verdict, 'INSUFFICIENT-DATA', 'before eligible <12 insufficient');
  eq(judge(leg({}), leg(Object.assign({}, good, { kills: 41 }))).bars.G_KILLS.pass, false, 'total kills +1 fails');
  eq(judge(leg({}), leg(Object.assign({}, good, { perSeed: [{seed:1,kills:3},{seed:2,kills:1},{seed:3,kills:1}] }))).bars.G_SPREAD.pass, false, 'positive kill delta on 1 seed fails spread');
  eq(judge(leg({}), leg(Object.assign({}, good, { conversion: conv(16, 9, [1, 2]) }))).bars.G_SPREAD.pass, false, 'eligible kills on 2 seeds fails spread');
  eq(judge(leg({}), leg(Object.assign({}, good, { leadDeaths: 8 }))).bars.G_LEAD.pass, false, 'lead +2 fails');
  eq(judge(leg({}), leg(Object.assign({}, good, { vpDeathsPer100d: 11.81 }))).bars.G_DEATHS.pass, false, 'deaths +2.01 fails');
  eq(judge(leg({}), leg(Object.assign({}, good, { villagesLost: 24 }))).bars.G_VILLAGES.pass, false, 'villages +4 fails pooled');
  eq(judge(leg({}), leg(Object.assign({}, good, { allyDowns: 16 }))).bars.G_ALLY.pass, false, 'ally +6 fails');
  const gateBad = leg(Object.assign({}, good, { scopes: { all: scope({ fires: 60 }), expW4: scope({ fires: 59, eligibleRows: 16 }), waveLt4: scope(), nonExpW4: scope({ fires: 1 }) } }));
  eq(judge(leg({}), gateBad).bars.G_GATE.pass, false, 'non-expedition fire fails gate');
  eq(judge(leg({ national: 1 }), good).bars.W0.pass, false, 'W0 national regression fails');
  const pB = leg({ n: 24, kills: 20, killSeedCount: 10, leadDeaths: 3, villagesLost: 9, conversion: conv(10, 2, [1]) });
  const pGood = leg({ n: 24, kills: 22, killSeedCount: 12, leadDeaths: 4, villagesLost: 11, conversion: conv(10, 5, [1, 2]),
    scopes: { all: scope({ fires: 9, narrowChecks: 9 }), expW4: scope({ fires: 9, narrowChecks: 9, eligibleChecks: 12, eligibleRows: 10 }), waveLt4: scope(), nonExpW4: scope() } });
  eq(judgePilot(pB, pGood).verdict, 'PILOT-GO', 'pilot pass');
  eq(judgePilot(leg({ n: 24, conversion: conv(7, 1, [1]) }), pGood).verdict, 'INSUFFICIENT-DATA', 'pilot eligible <8 insufficient');
  eq(judgePilot(pB, leg(Object.assign({}, pGood, { conversion: conv(10, 4, [1, 2]) }))).bars.P_PRIMARY.pass, true, 'pilot share +20pp eligible +2 passes primary');
  eq(judgePilot(pB, leg(Object.assign({}, pGood, { conversion: conv(10, 3, [1, 2]) }))).bars.P_PRIMARY.pass, false, 'pilot share +10pp fails primary');
  eq(judgePilot(pB, leg(Object.assign({}, pGood, { kills: 19 }))).bars.P_PRIMARY.pass, false, 'pilot total kills -1 fails primary');
  eq(judgePilot(pB, leg(Object.assign({}, pGood, { leadDeaths: 5 }))).bars.P_LEAD.pass, false, 'pilot lead +2 fails');
  eq(judgePilot(pB, leg(Object.assign({}, pGood, { villagesLost: 13 }))).bars.P_VILLAGES.pass, false, 'pilot villages +4 fails');
  eq(medianUpper([150, 100, 150, 90]), 150, 'upper median');
  console.log('analyze-narrowstay-b selftest: ' + n + ' checks PASS');
  return true;
}

if (require.main === module) {
  const args = process.argv.slice(2);
  if (args.includes('--selftest')) { selftest(); }
  else {
    const mode = args.includes('pooled') ? 'pooled' : 'pilot';
    const opt = (name, dflt) => args.indexOf(name) >= 0 ? args[args.indexOf(name) + 1] : dflt;
    const dirs = {
      pilotBefore: opt('--pilot-before', path.join(EV, 'perseed-narrowstay-b-before')),
      pilotAfter: opt('--pilot-after', path.join(EV, 'perseed-narrowstay-b-after')),
      confirmBefore: opt('--confirm-before', path.join(EV, 'perseed-narrowstay-b-confirm-before')),
      confirmAfter: opt('--confirm-after', path.join(EV, 'perseed-narrowstay-b-confirm-after')),
    };
    const outFile = opt('--out', path.join(EV, mode === 'pilot' ? 'narrowstay-b-pilot.json' : 'narrowstay-b-compare.json'));
    const res = run(mode, dirs);
    fs.writeFileSync(outFile, JSON.stringify(res, null, 2) + '\n');
    const slim = l => ({ n: l.n, anyTier: l.anyTierSeedCount, kills: l.kills, killSeeds: l.killSeedCount,
      lost: l.villagesLost, vp100: l.vpDeathsPer100d, lead: l.leadDeaths, fought: l.fought, pool: l.pool,
      winnableFixed: l.winnableFixed, winnableOld: l.winnableOld, conversion: l.conversion, scopes: l.scopes, allyDowns: l.allyDowns,
      national: l.national, wins: l.wins, wave4: l.wave4, wave5: l.wave5,
      median: l.medianSurvivalDays, maxStanding: l.maxStanding,
      holderFires: l.holderLaunchFires, deposits: l.gearaccessFires });
    console.log(JSON.stringify({ mode, verdict: res.verdict, bars: res.bars,
      insufficient: res.insufficient, validity: res.validity,
      before: slim(res.before), after: slim(res.after),
      confirmOnly: res.confirmOnly ? { before: slim(res.confirmOnly.before), after: slim(res.confirmOnly.after) } : null,
      out: path.relative(REPO, outFile) }, null, 2));
    if (res.verdict === 'INVALID') process.exitCode = 2;
  }
}
module.exports = { judge, judgePilot, legSummary, extraDir, checkLeg, medianUpper, shareDeltaPp,
  winnableFixed, winnableOld, PILOT_SEEDS, CONFIRM_SEEDS, selftest };
