// analyze-standscale-b.js — arm sim-standscale-b analyzer
// (prereg evidence/2026-12-06/sim-standscale-b-prereg.md §5).
// Judges paired census-off/census-on field corpora: frozen
// taxonomy classification (residual must be 0), identity incl
// seq, coverage, guardrails, wall, validity.
// Usage: node scripts/analyze-standscale-b.js --before <dir>[:<dir2>]
//   --after <dir>[:<dir2>] --seeds <csv> [--out <json>]
//   node scripts/analyze-standscale-b.js --selftest
'use strict';
const fs = require('fs');
const path = require('path');
const REPO = path.join(__dirname, '..');

function argvVal(flag, dflt) {
  return process.argv.includes(flag) ? process.argv[process.argv.indexOf(flag) + 1] : dflt;
}
function loadLeg(dirArg, seeds) {
  const dirs = String(dirArg).split(':').map(d => path.isAbsolute(d) ? d : path.join(REPO, d));
  return seeds.map(seed => {
    for (const d of dirs) {
      const fp = path.join(d, 'standscale-b-s' + seed + '-field.json');
      if (fs.existsSync(fp)) return JSON.parse(fs.readFileSync(fp, 'utf8'));
    }
    throw new Error('missing per-seed file for seed ' + seed + ' in ' + dirs.join(':'));
  });
}
function median(a) {
  const s = a.slice().sort((x, y) => x - y);
  if (!s.length) return null;
  return s.length % 2 ? s[(s.length - 1) / 2] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2;
}
const RANK_ORD = { village: 0, regional: 1, national: 2, global: 3 };
const LOST_REASONS = ['village-lost', 'village-dead', 'pop-zero'];

// summarizeSeed(r): peaks/first-days/ever flags from census rows.
function summarizeSeed(r) {
  const rows = Array.isArray(r.standscaleDaily) ? r.standscaleDaily : null;
  const sum = {
    seed: r.seed, won: !!r.won, villageLost: !!r.villageLost,
    endReason: r.endReason, days: r.days, gameDays: r.gameDays,
    finalStanding: r.standing, finalScaleRank: r.scaleRank, maxWave: r.maxWave,
    deaths: (r.deaths || []).length,
    censusRows: rows ? rows.length : 0,
    peakGated: null, peakRaw: null, peakCapped: null, firstGated200Day: null,
    pin199Days: 0, peakWaveUnlocked: null,
    peakLadderStage: null, peakNationalCounted: null, finalTracks: null,
    cappedAtPeak: null, peakRank: null, nationalEver: false, regionalEver: false,
    firstRegionalDay: null, firstNationalDay: null,
    pendingNationalEver: false, pendingNationalDays: 0, pendingShapes: [],
    polityEver: false, polityShapes: [], polityMaxSize: 0,
    maxActiveLinks: 0, maxSeasonedLinks: 0, maxSubsSeasoned: 0,
    maxCovenantSeasoned: 0, maxTradeSeasoned: 0, maxBelongActive: 0,
    deedOkEver: false, firstDeedOkDay: null, maxW: [0, 0, 0, 0, 0],
    maxContestsN: 0, maxCrisesN: 0,
    capstoneDelivered: null, capstoneReadyDays: {},
    seatPricedEver: [], firstLesserDay: null, firstFullDay: null,
    tableWaitingEver: false, firstWaitingDay: null, tableDoneEver: false,
  };
  if (!rows || !rows.length) return sum;
  for (const row of rows) {
    const st = row.standing || {};
    if (sum.peakGated == null || st.gated > sum.peakGated) sum.peakGated = st.gated;
    if (sum.peakRaw == null || st.raw > sum.peakRaw) sum.peakRaw = st.raw;
    if (sum.peakCapped == null || st.capped > sum.peakCapped) sum.peakCapped = st.capped;
    if (st.gated >= 200 && sum.firstGated200Day == null) sum.firstGated200Day = row.day;
    if (st.gated === 199) sum.pin199Days++;
    if (sum.peakWaveUnlocked == null || (st.peakWave || 0) > sum.peakWaveUnlocked)
      sum.peakWaveUnlocked = st.peakWave || 0;
    const L = row.ladder;
    if (L) {
      if (sum.peakLadderStage == null || L.peakStage > sum.peakLadderStage) {
        sum.peakLadderStage = L.peakStage;
        sum.cappedAtPeak = L.capped;
      }
      if (L.nationalCounted != null &&
          (sum.peakNationalCounted == null || L.nationalCounted > sum.peakNationalCounted))
        sum.peakNationalCounted = L.nationalCounted;
      sum.finalTracks = L.tracks;
    }
    const ord = RANK_ORD[row.scaleRank];
    if (ord != null && (sum.peakRank == null || ord > RANK_ORD[sum.peakRank])) sum.peakRank = row.scaleRank;
    if (row.scaleRank === 'regional' || row.scaleRank === 'national' || row.scaleRank === 'global') {
      sum.regionalEver = true;
      if (sum.firstRegionalDay == null) sum.firstRegionalDay = row.day;
    }
    if (row.scaleRank === 'national' || row.scaleRank === 'global') {
      sum.nationalEver = true;
      if (sum.firstNationalDay == null) sum.firstNationalDay = row.day;
    }
    if (row.pendingNational) {
      sum.pendingNationalEver = true; sum.pendingNationalDays++;
      if (row.pendingNational.shape && !sum.pendingShapes.includes(row.pendingNational.shape))
        sum.pendingShapes.push(row.pendingNational.shape);
    }
    if (row.polity) {
      sum.polityEver = true;
      if (row.polity.shape && !sum.polityShapes.includes(row.polity.shape))
        sum.polityShapes.push(row.polity.shape);
      if ((row.polity.size || 0) > sum.polityMaxSize) sum.polityMaxSize = row.polity.size || 0;
    }
    const lk = row.links || {};
    sum.maxActiveLinks = Math.max(sum.maxActiveLinks, lk.active || 0);
    sum.maxSeasonedLinks = Math.max(sum.maxSeasonedLinks, lk.seasoned || 0);
    sum.maxSubsSeasoned = Math.max(sum.maxSubsSeasoned, lk.subsSeasoned || 0);
    sum.maxCovenantSeasoned = Math.max(sum.maxCovenantSeasoned, lk.covenantSeasoned || 0);
    sum.maxTradeSeasoned = Math.max(sum.maxTradeSeasoned, lk.tradeSeasoned || 0);
    sum.maxBelongActive = Math.max(sum.maxBelongActive, lk.belongActive || 0);
    const d = row.deed || {};
    if (d.ok) { sum.deedOkEver = true; if (sum.firstDeedOkDay == null) sum.firstDeedOkDay = row.day; }
    (d.w || []).forEach((v, i) => { if (v > sum.maxW[i]) sum.maxW[i] = v; });
    sum.maxContestsN = Math.max(sum.maxContestsN, d.contestsN || 0);
    sum.maxCrisesN = Math.max(sum.maxCrisesN, d.crisesN || 0);
    if (row.capstoneDelivered) sum.capstoneDelivered = row.capstoneDelivered;
    for (const k of Object.keys(row.capstone || {})) {
      if (row.capstone[k] && row.capstone[k].ready)
        sum.capstoneReadyDays[k] = (sum.capstoneReadyDays[k] || 0) + 1;
    }
    const seat = row.seat || {};
    if (seat.priced && seat.priced !== 'none' && !sum.seatPricedEver.includes(seat.priced))
      sum.seatPricedEver.push(seat.priced);
    if (seat.priced === 'lesser' && sum.firstLesserDay == null) sum.firstLesserDay = row.day;
    if (seat.priced === 'full' && sum.firstFullDay == null) sum.firstFullDay = row.day;
    if (seat.tableWaiting) {
      sum.tableWaitingEver = true;
      if (sum.firstWaitingDay == null) sum.firstWaitingDay = row.day;
    }
    if (seat.tableDone) sum.tableDoneEver = true;
  }
  return sum;
}

// chainClass(sum): first failing conversion link (prereg §4).
function chainClass(sum) {
  if (!sum || !sum.censusRows) return 'residual-other';
  if (sum.peakGated == null || sum.peakGated < 200) return 'standing-short';
  if (sum.peakLadderStage == null || sum.peakLadderStage < 3)
    return 'standing-met-ladder-short';
  if (!sum.nationalEver) return 'standing-ladder-met-scale-short';
  if (!sum.deedOkEver) return 'scale-met-deed-short';
  if (!sum.capstoneDelivered) return 'deed-met-capstone-undelivered';
  return 'capstone-delivered-seat-unwon';
}
function classifySeed(sum) {
  const chain = chainClass(sum);
  let primary;
  if (chain === 'residual-other') primary = 'residual-other';
  else if (sum.won) primary = 'won';
  else if (sum.villageLost || LOST_REASONS.includes(sum.endReason)) primary = 'lost';
  else primary = chain;
  return {
    primary, chain,
    target: !sum.won || !sum.nationalEver,
    wonNonNational: !!sum.won && !sum.nationalEver,
    subflags: {
      nationalNever: !sum.nationalEver,
      regionalNever: !sum.regionalEver,
      pendingNationalEver: sum.pendingNationalEver,
      polityEver: sum.polityEver,
      seatPricedLesser: sum.seatPricedEver.includes('lesser'),
      seatPricedFull: sum.seatPricedEver.includes('full'),
      tableWaitingEver: sum.tableWaitingEver,
      wave5Unlocked: (sum.peakWaveUnlocked || 0) >= 5,
      wave5Faced1: sum.maxW[4] >= 1,
      wave5Faced2: sum.maxW[4] >= 2,
      pin199: sum.pin199Days > 0,
      standingUnder100: sum.peakGated != null && sum.peakGated < 100,
    },
  };
}
function wall(rows) {
  return {
    seeds: rows.length,
    national: rows.filter(r => r.scaleRank === 'national' || r.scaleRank === 'global').length,
    wins: rows.filter(r => r.won).length,
    wave4: rows.filter(r => (r.maxWave || 1) >= 4).length,
    wave5: rows.filter(r => (r.maxWave || 1) >= 5).length,
    medianSurvival: median(rows.map(r => r.days || 0)),
    lost: rows.filter(r => LOST_REASONS.includes(r.endReason)).length,
    maxStanding: Math.max.apply(null, rows.map(r => r.standing || 0)),
    deaths: rows.reduce((a, r) => a + (r.deaths || []).length, 0),
  };
}
function stripForIdentity(r) {
  const c = JSON.parse(JSON.stringify(r));
  delete c.mode; delete c.leg; delete c.censusEnv; delete c.standscaleDaily;
  return JSON.stringify(c);
}
function refusalMaxPerDay(r) {
  const byDay = {};
  for (const s of (r.sysSays || [])) {
    if (/don't have the body/.test(s.line || '')) byDay[s.day] = (byDay[s.day] || 0) + 1;
  }
  return Math.max.apply(null, Object.values(byDay).concat([0]));
}
function analyze(before, after, seeds) {
  const perSeed = seeds.map((seed, i) => {
    const b = before[i], a = after[i];
    const sum = summarizeSeed(a);
    const cls = classifySeed(sum);
    return Object.assign({}, sum, cls, {
      identityOk: stripForIdentity(b) === stripForIdentity(a),
      coverageOk: sum.censusRows >= Math.max(1, (a.days || 0) - 2),
      refusalMaxBefore: refusalMaxPerDay(b),
      refusalMaxAfter: refusalMaxPerDay(a),
    });
  });
  const dist = {}, chainDist = {}, targetChainDist = {};
  for (const r of perSeed) {
    dist[r.primary] = (dist[r.primary] || 0) + 1;
    chainDist[r.chain] = (chainDist[r.chain] || 0) + 1;
    if (r.target) targetChainDist[r.chain] = (targetChainDist[r.chain] || 0) + 1;
  }
  const residual = perSeed.filter(r => r.primary === 'residual-other').length;
  const targetN = perSeed.filter(r => r.target).length;
  const wb = wall(before), wa = wall(after);
  const validity = [];
  const check = (cond, msg) => { if (!cond) validity.push(msg); };
  before.forEach((r, i) => {
    check(r.arm === 'standscale-b', 'before seed ' + seeds[i] + ' arm');
    check(r.policy === 'risk-aware', 'before seed ' + seeds[i] + ' policy');
    check(r.censusEnv === '0', 'before seed ' + seeds[i] + ' censusEnv');
    check(r.standscaleDaily === null, 'before seed ' + seeds[i] + ' census null');
    check((r.sysSays || []).length === r.sysSayCalls, 'before seed ' + seeds[i] + ' sysSay completeness');
    check((r.instrumentErrors || []).length === 0, 'before seed ' + seeds[i] + ' instrumentErrors');
    check(Array.isArray(r.allFights), 'before seed ' + seeds[i] + ' allFights');
  });
  after.forEach((r, i) => {
    check(r.arm === 'standscale-b', 'after seed ' + seeds[i] + ' arm');
    check(r.policy === 'risk-aware', 'after seed ' + seeds[i] + ' policy');
    check(r.censusEnv === '1', 'after seed ' + seeds[i] + ' censusEnv');
    check(Array.isArray(r.standscaleDaily) && r.standscaleDaily.length > 0,
      'after seed ' + seeds[i] + ' census rows');
    check((r.sysSays || []).length === r.sysSayCalls, 'after seed ' + seeds[i] + ' sysSay completeness');
    check((r.instrumentErrors || []).length === 0, 'after seed ' + seeds[i] + ' instrumentErrors');
    check(Array.isArray(r.allFights), 'after seed ' + seeds[i] + ' allFights');
  });
  const insufficient = targetN < 4;
  const bars = {
    insufficientTarget: insufficient,
    completeness: residual === 0 && perSeed.length === seeds.length,
    identity: perSeed.every(r => r.identityOk),
    coverage: perSeed.every(r => r.coverageOk),
    guardrails: wa.wins >= wb.wins - 1 && wa.national >= wb.national - 1 &&
      wa.wave5 >= wb.wave5 - 1 && wa.medianSurvival >= wb.medianSurvival - 5 &&
      wa.lost <= wb.lost + 1,
    senseRefusal: perSeed.every(r => r.refusalMaxBefore <= 2 && r.refusalMaxAfter <= 2),
    validity: validity.length === 0,
  };
  bars.go = !insufficient && bars.completeness && bars.identity && bars.coverage &&
    bars.guardrails && bars.senseRefusal && bars.validity;
  // binding link = modal chain class over target set (excl residual)
  let binding = null, bindingN = 0;
  for (const k of Object.keys(targetChainDist)) {
    if (k !== 'residual-other' && targetChainDist[k] > bindingN) {
      binding = k; bindingN = targetChainDist[k];
    }
  }
  return {
    seeds, perSeed, distribution: dist, chainDistribution: chainDist,
    targetChainDistribution: targetChainDist, residual, targetN,
    binding, bindingN,
    wallBefore: wb, wallAfter: wa, validityErrors: validity, bars,
  };
}
function selftest() {
  let pass = 0, fail = 0;
  const t = (name, cond) => { if (cond) pass++; else { fail++; console.log('FAIL ' + name); } };
  const row = (over) => Object.assign({
    day: 90,
    standing: { raw: 600, war: 500, diplomacy: 50, plenty: 50, capped: 600, gated: 600, peakWave: 5, pinKind: null },
    ladder: { stage: 3, peakStage: 3, counted: 40, nationalCounted: 55, total: 80,
      tracks: { fight: 30, forage: 20, craft: 10, talk: 5, explore: 15 }, capped: ['fight'], bundleBonus: 0 },
    scaleRank: 'village', networkLive: false, nationalLive: false, globalLive: false,
    networkLiveDay: null, pendingNational: null, scaleRefused: false, polity: null,
    links: { active: 1, seasoned: 0, subsSeasoned: 0, covenantSeasoned: 0, tradeSeasoned: 0, belongActive: 0, maxTrust: 30, kinds: {} },
    deed: { ok: false, waves: false, contests: true, crises: true, scale: false, stageOk: true,
      foodDeeds: true, w: [5, 5, 4, 3, 0], contestsN: 3, crisesN: 3, rank: 'village', stage: 2 },
    capstone: { military_tribute: { ready: true, reason: 'ready', veterans: 2, payable: 2 } },
    capstoneDelivered: null,
    seat: { priced: 'none', tableWaiting: false, tableAnnounced: false, tableDone: false },
    living: 20, won: false, over: false, villageLost: false,
  }, over);
  const mk = (seed, rows, fields, env) => Object.assign({
    seed, arm: 'standscale-b', policy: 'risk-aware', mode: 'x', leg: 'x',
    censusEnv: env, standscaleDaily: env === '1' ? rows : null,
    sysSays: [], sysSayCalls: 0, instrumentErrors: [], allFights: [],
    won: false, days: 90, gameDays: 90, maxWave: 5, standing: 600,
    scaleRank: 'village', endReason: 'survived', deaths: [],
  }, fields);
  // 167116 shape: standing 600, stage 3, scale village, unwon
  const scaleShort = [row({})];
  // standing short
  const standingShort = [row({ standing: { raw: 150, war: 100, diplomacy: 0, plenty: 50, capped: 150, gated: 150, peakWave: 4, pinKind: null } })];
  // ladder short
  const ladderShort = [row({ ladder: { stage: 2, peakStage: 2, counted: 20, nationalCounted: 31, total: 50,
    tracks: { fight: 40, forage: 5, craft: 2, talk: 1, explore: 2 }, capped: ['fight'], bundleBonus: 0 } })];
  // national but deed short
  const deedShort = [row({ scaleRank: 'national', nationalLive: true })];
  // deed ok, capstone undelivered
  const capShort = [row({ scaleRank: 'national', nationalLive: true,
    deed: { ok: true, waves: true, contests: true, crises: true, scale: true, stageOk: true,
      foodDeeds: true, w: [5, 5, 4, 3, 2], contestsN: 3, crisesN: 3, rank: 'national', stage: 2 } })];
  // delivered unwon
  const delivered = [row({ scaleRank: 'national', nationalLive: true, capstoneDelivered: 'military_tribute',
    deed: { ok: true, waves: true, contests: true, crises: true, scale: true, stageOk: true,
      foodDeeds: true, w: [5, 5, 4, 3, 2], contestsN: 3, crisesN: 3, rank: 'national', stage: 2 } })];
  const cases = [
    [scaleShort, 'standing-ladder-met-scale-short'],
    [standingShort, 'standing-short'],
    [ladderShort, 'standing-met-ladder-short'],
    [deedShort, 'scale-met-deed-short'],
    [capShort, 'deed-met-capstone-undelivered'],
    [delivered, 'capstone-delivered-seat-unwon'],
  ];
  cases.forEach(([rows, want], i) => {
    const sum = summarizeSeed(mk(100 + i, rows, {}, '1'));
    t('chain ' + want, chainClass(sum) === want);
    t('primary ' + want, classifySeed(sum).primary === want);
  });
  // won non-national: primary won, chain still scale-short
  const wonSum = summarizeSeed(mk(200, scaleShort, { won: true, endReason: 'won' }, '1'));
  const wonCls = classifySeed(wonSum);
  t('won primary', wonCls.primary === 'won');
  t('won chain scale-short', wonCls.chain === 'standing-ladder-met-scale-short');
  t('won-non-national target', wonCls.target === true && wonCls.wonNonNational === true);
  // lost
  const lostSum = summarizeSeed(mk(201, standingShort, { villageLost: true, endReason: 'village-lost' }, '1'));
  t('lost primary', classifySeed(lostSum).primary === 'lost');
  // broken control: missing census -> residual
  const noCensus = summarizeSeed(mk(202, null, {}, '1'));
  t('missing census residual', classifySeed(noCensus).primary === 'residual-other');
  // paired analyze: identity + go with 4 target seeds
  const before = cases.slice(0, 4).map((c, i) => mk(300 + i, null, {}, '0'));
  const after = cases.slice(0, 4).map((c, i) => mk(300 + i, c[0], {}, '1'));
  // coverage: days 90 but 1 census row -> coverage fails by design; set days small
  before.forEach(r => { r.days = 3; }); after.forEach(r => { r.days = 3; });
  const r = analyze(before, after, [300, 301, 302, 303]);
  t('identity paired', r.bars.identity === true);
  t('residual 0', r.residual === 0);
  t('target 4', r.targetN === 4);
  t('go', r.bars.go === true);
  const r2 = analyze(before.slice(0, 2), after.slice(0, 2), [300, 301]);
  t('insufficient target<4', r2.bars.insufficientTarget === true && r2.bars.go === false);
  const afterBad = after.map(x => Object.assign({}, x));
  afterBad[0] = Object.assign({}, afterBad[0], { standing: 601 });
  const r3 = analyze(before, afterBad, [300, 301, 302, 303]);
  t('identity fails on diff', r3.bars.identity === false && r3.bars.go === false);
  console.log('selftest ' + pass + '/' + (pass + fail));
  process.exitCode = fail ? 1 : 0;
}
if (require.main === module) {
  if (process.argv.includes('--selftest')) selftest();
  else {
    const seeds = argvVal('--seeds', '').split(',').map(s => parseInt(s.trim(), 10)).filter(Number.isFinite);
    const before = loadLeg(argvVal('--before', 'evidence/2026-12-06/perseed-standscale-b-before'), seeds);
    const after = loadLeg(argvVal('--after', 'evidence/2026-12-06/perseed-standscale-b-after'), seeds);
    const out = analyze(before, after, seeds);
    const outPath = argvVal('--out', null);
    if (outPath) fs.writeFileSync(path.isAbsolute(outPath) ? outPath : path.join(REPO, outPath),
      JSON.stringify(out, null, 2) + '\n');
    console.log(JSON.stringify(out, null, 2));
  }
}
module.exports = { analyze, summarizeSeed, chainClass, classifySeed, wall };
