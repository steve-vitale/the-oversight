// analyze-pairpool-b.js — pooled re-judge of HOLDERLAUNCH+GEARACCESS
// (arm sim-pairpool-b; prereg evidence/2026-12-05/
// sim-pairpool-b-prereg.md §2 frozen bars, §5 definitions).
// Per-band metrics come from analyze-standing199-b.js analyzeDir
// UNCHANGED (same definitions as the three existing corpora);
// this file only pools by summation (rates re-pooled from raw
// counts) and judges the frozen bars. Table is not observed in
// any corpus (no per-seed field) and is dropped, never imputed.
// Usage: node scripts/analyze-pairpool-b.js [--out F] [--selftest]
'use strict';
const fs = require('fs');
const path = require('path');
const { analyzeDir } = require('./analyze-standing199-b');

const REPO = path.join(__dirname, '..');
const EV = path.join(REPO, 'evidence', '2026-12-05');
const BANDS = [
  { name: 'holderlaunch-113801', seeds: range(113801, 113816),
    beforeDir: path.join(EV, 'perseed-holderlaunch-b-before'),
    afterDir: path.join(EV, 'perseed-holderlaunch-b-after'),
    beforeEnv: null, afterEnv: '1' },
  { name: 'standing199-114201', seeds: range(114201, 114216),
    beforeDir: path.join(EV, 'perseed-standing199-b-before'),
    afterDir: path.join(EV, 'perseed-standing199-b-after'),
    beforeEnv: null, afterEnv: '1' },
  { name: 'champrestraint-114401-unrestrained', seeds: range(114401, 114416),
    beforeDir: path.join(EV, 'perseed-champrestraint-b-before'),
    afterDir: path.join(EV, 'perseed-champrestraint-b-unrestrained'),
    beforeEnv: null, afterEnv: '1' },
  { name: 'pairpool-fresh-114601', seeds: range(114601, 114616),
    beforeDir: path.join(EV, 'perseed-pairpool-b-before'),
    afterDir: path.join(EV, 'perseed-pairpool-b-after'),
    beforeEnv: '0', afterEnv: '1', fresh: true },
];
function range(a, b) { const r = []; for (let s = a; s <= b; s++) r.push(s); return r; }

// Slim leg summary from an analyzeDir result (definitions inherited).
function legSummary(a) {
  const per = a.perSeed || [];
  return {
    n: per.length,
    seeds: a.seeds,
    anyTierSeedCount: a.anyTierSeedCount,
    kills: a.kills,
    killSeedCount: a.killSeedCount,
    villagesLost: a.villagesLost,
    vpDeaths: a.vpDeaths,
    totalDays: a.totalDays,
    vpDeathsPer100d: a.totalDays ? +(a.vpDeaths * 100 / a.totalDays).toFixed(2) : null,
    leadDeaths: a.leadDeaths,
    fought: a.fought,
    pool: a.pool,
    idleStranded: a.idleStranded,
    holderLaunchFires: a.holderLaunchFires,
    gearaccessFires: a.gearaccessFires,
    instrumentErrors: a.instrumentErrors,
    national: per.filter(s => s.scaleRank === 'national' || s.scaleRank === 'global').length,
    wins: per.filter(s => s.won).length,
    table: null, // not observed in any corpus; dropped, never imputed
    wave4: per.filter(s => (s.maxWave | 0) >= 4).length,
    wave5: per.filter(s => (s.maxWave | 0) >= 5).length,
    daysList: per.map(s => s.days),
    medianSurvivalDays: medianUpper(per.map(s => s.days)),
    maxStanding: per.reduce((m, s) => Math.max(m, s.standing || 0), 0),
    perSeed: per.map(s => ({ seed: s.seed, days: s.days, endReason: s.endReason,
      scaleRank: s.scaleRank, standing: s.standing, maxWave: s.maxWave, won: s.won,
      villageLost: s.villageLost, fought: s.fought, kills: s.kills,
      leadDeaths: s.leadDeaths, anyTierRows: s.anyTierRows, vpDeaths: s.vpDeaths })),
  };
}
function medianUpper(days) {
  if (!days.length) return null;
  const d = days.slice().sort((x, y) => x - y);
  return d[Math.floor(d.length / 2)]; // analyzer definition
}
function poolLegs(legs) {
  const sum = k => legs.reduce((a, l) => a + (l[k] || 0), 0);
  const daysList = [].concat.apply([], legs.map(l => l.daysList));
  const vp = sum('vpDeaths'), td = sum('totalDays');
  return {
    n: sum('n'), anyTierSeedCount: sum('anyTierSeedCount'), kills: sum('kills'),
    killSeedCount: sum('killSeedCount'), villagesLost: sum('villagesLost'),
    vpDeaths: vp, totalDays: td,
    vpDeathsPer100d: td ? +(vp * 100 / td).toFixed(2) : null,
    leadDeaths: sum('leadDeaths'), fought: sum('fought'), pool: sum('pool'),
    idleStranded: sum('idleStranded'),
    holderLaunchFires: sum('holderLaunchFires'), gearaccessFires: sum('gearaccessFires'),
    instrumentErrors: sum('instrumentErrors'),
    national: sum('national'), wins: sum('wins'), table: null,
    wave4: sum('wave4'), wave5: sum('wave5'),
    daysList: daysList, medianSurvivalDays: medianUpper(daysList),
    maxStanding: legs.reduce((m, l) => Math.max(m, l.maxStanding || 0), 0),
  };
}

// Frozen bars (prereg §2). Pure: pooled + fresh leg summaries in,
// verdict out. No other metric can move the verdict (§14).
function judge(pooledBefore, pooledAfter, freshBefore, freshAfter) {
  const d = k => pooledAfter[k] - pooledBefore[k];
  const fd = k => freshAfter[k] - freshBefore[k];
  const deathsDelta = (pooledAfter.vpDeathsPer100d != null && pooledBefore.vpDeathsPer100d != null)
    ? +(pooledAfter.vpDeathsPer100d - pooledBefore.vpDeathsPer100d).toFixed(2) : null;
  const bars = {
    P1: { rule: 'pooled any-tier seeds delta >= +8 AND fresh delta >= 0',
      pooledDelta: d('anyTierSeedCount'), freshDelta: fd('anyTierSeedCount'),
      pass: d('anyTierSeedCount') >= 8 && fd('anyTierSeedCount') >= 0 },
    P2: { rule: 'pooled w4+ kills delta >= +20',
      pooledDelta: d('kills'), freshDelta: fd('kills'),
      pass: d('kills') >= 20 },
    G_VILLAGES: { rule: 'pooled villages-lost delta <= +6 AND fresh delta <= +2',
      pooledDelta: d('villagesLost'), freshDelta: fd('villagesLost'),
      pass: d('villagesLost') <= 6 && fd('villagesLost') <= 2 },
    G_DEATHS: { rule: 'pooled villager deaths/100d delta <= +2.0',
      before: pooledBefore.vpDeathsPer100d, after: pooledAfter.vpDeathsPer100d,
      delta: deathsDelta, pass: deathsDelta != null && deathsDelta <= 2.0 },
    G_LEAD: { rule: 'pooled lead-deaths delta <= +4',
      pooledDelta: d('leadDeaths'), freshDelta: fd('leadDeaths'),
      pass: d('leadDeaths') <= 4 },
    W0: { rule: 'fresh national/wins after >= before (table not observed, dropped per prereg §5)',
      nationalBefore: freshBefore.national, nationalAfter: freshAfter.national,
      winsBefore: freshBefore.wins, winsAfter: freshAfter.wins, table: null,
      pass: freshAfter.national >= freshBefore.national && freshAfter.wins >= freshBefore.wins },
  };
  const verdict = Object.keys(bars).every(k => bars[k].pass) ? 'ENABLE-GO' : 'NO-GO';
  return { verdict, bars };
}

// Validity: per-seed env labels + seed sets + instrument errors.
// A validity failure is INVALID, never a quiet NO-GO.
function checkBand(band) {
  const problems = [];
  const legs = [['before', band.beforeDir, band.beforeEnv], ['after', band.afterDir, band.afterEnv]];
  for (const [leg, dir, env] of legs) {
    if (!fs.existsSync(dir)) { problems.push(band.name + ' ' + leg + ': missing dir ' + dir); continue; }
    const files = fs.readdirSync(dir).filter(f => f.endsWith('.json')).sort();
    if (files.length !== band.seeds.length)
      problems.push(band.name + ' ' + leg + ': ' + files.length + ' files, expected ' + band.seeds.length);
    const seen = [];
    for (const f of files) {
      const data = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
      seen.push(data.seed);
      if ((data.holderlaunchEnv != null ? data.holderlaunchEnv : null) !== env)
        problems.push(band.name + ' ' + leg + ' s' + data.seed + ': holderlaunchEnv=' + JSON.stringify(data.holderlaunchEnv) + ' expected ' + JSON.stringify(env));
      if ((data.gearaccessEnv != null ? data.gearaccessEnv : null) !== env)
        problems.push(band.name + ' ' + leg + ' s' + data.seed + ': gearaccessEnv=' + JSON.stringify(data.gearaccessEnv) + ' expected ' + JSON.stringify(env));
      if ((data.instrumentErrors || []).length)
        problems.push(band.name + ' ' + leg + ' s' + data.seed + ': instrumentErrors=' + data.instrumentErrors.length);
      if (data.champrestraintEnv === '1')
        problems.push(band.name + ' ' + leg + ' s' + data.seed + ': CHAMPRESTRAINT on (restraint not part of pair)');
    }
    const want = band.seeds.slice().sort((a, b) => a - b).join(',');
    const got = seen.slice().sort((a, b) => a - b).join(',');
    if (want !== got) problems.push(band.name + ' ' + leg + ': seed set mismatch got ' + got);
  }
  return problems;
}

function runAll() {
  const bands = BANDS.map(band => {
    const before = legSummary(analyzeDir(band.beforeDir));
    const after = legSummary(analyzeDir(band.afterDir));
    return { name: band.name, fresh: !!band.fresh, seeds: band.seeds, before, after,
      validity: checkBand(band) };
  });
  const pooledBefore = poolLegs(bands.map(b => b.before));
  const pooledAfter = poolLegs(bands.map(b => b.after));
  const fresh = bands.filter(b => b.fresh)[0];
  const judged = judge(pooledBefore, pooledAfter, fresh.before, fresh.after);
  const validity = [].concat.apply([], bands.map(b => b.validity));
  const price = {
    killsGainedPooled: pooledAfter.kills - pooledBefore.kills,
    extraVillagesLostPooled: pooledAfter.villagesLost - pooledBefore.villagesLost,
    killsPerExtraVillageLost: (pooledAfter.villagesLost - pooledBefore.villagesLost) > 0
      ? +((pooledAfter.kills - pooledBefore.kills) / (pooledAfter.villagesLost - pooledBefore.villagesLost)).toFixed(2) : null,
  };
  return { verdict: validity.length ? 'INVALID' : judged.verdict,
    bars: judged.bars, validity, price,
    bands: bands.map(b => ({ name: b.name, fresh: b.fresh, before: strip(b.before), after: strip(b.after) })),
    pooled: { before: strip(pooledBefore), after: strip(pooledAfter) },
    fresh: { before: strip(fresh.before), after: strip(fresh.after) } };
}
function strip(l) { const c = Object.assign({}, l); delete c.daysList; return c; }

function selftest() {
  const assert = require('assert');
  let n = 0; const eq = (a, b, m) => { assert.strictEqual(a, b, m); n++; };
  const leg = o => Object.assign({ n: 64, anyTierSeedCount: 20, kills: 20, villagesLost: 20,
    vpDeathsPer100d: 10, leadDeaths: 3, national: 0, wins: 0 }, o);
  const freshB = leg({ n: 16, anyTierSeedCount: 5, kills: 5, villagesLost: 5, leadDeaths: 1 });
  const freshA = leg({ n: 16, anyTierSeedCount: 6, kills: 15, villagesLost: 6, leadDeaths: 1 });
  const pooledA = leg({ anyTierSeedCount: 28, kills: 45, villagesLost: 24, vpDeathsPer100d: 9.5, leadDeaths: 6 });
  eq(judge(leg({}), pooledA, freshB, freshA).verdict, 'ENABLE-GO', 'all bars pass');
  eq(judge(leg({}), leg(Object.assign({}, pooledA, { anyTierSeedCount: 27 })), freshB, freshA).bars.P1.pass, false, 'P1 pooled +7 fails');
  eq(judge(leg({}), pooledA, freshB, leg(Object.assign({}, freshA, { anyTierSeedCount: 4 }))).bars.P1.pass, false, 'P1 fresh -1 fails');
  eq(judge(leg({}), leg(Object.assign({}, pooledA, { kills: 39 })), freshB, freshA).bars.P2.pass, false, 'P2 +19 fails');
  eq(judge(leg({}), leg(Object.assign({}, pooledA, { villagesLost: 27 })), freshB, freshA).bars.G_VILLAGES.pass, false, 'G-VILLAGES pooled +7 fails');
  eq(judge(leg({}), pooledA, freshB, leg(Object.assign({}, freshA, { villagesLost: 8 }))).bars.G_VILLAGES.pass, false, 'G-VILLAGES fresh +3 fails');
  eq(judge(leg({}), leg(Object.assign({}, pooledA, { vpDeathsPer100d: 12.01 })), freshB, freshA).bars.G_DEATHS.pass, false, 'G-DEATHS +2.01 fails');
  eq(judge(leg({}), leg(Object.assign({}, pooledA, { vpDeathsPer100d: 12.0 })), freshB, freshA).bars.G_DEATHS.pass, true, 'G-DEATHS +2.0 passes');
  eq(judge(leg({}), leg(Object.assign({}, pooledA, { leadDeaths: 8 })), freshB, freshA).bars.G_LEAD.pass, false, 'G-LEAD +5 fails');
  eq(judge(leg({}), pooledA, leg(Object.assign({}, freshB, { national: 1 })), freshA).bars.W0.pass, false, 'W0 national regression fails');
  eq(judge(leg({}), pooledA, leg(Object.assign({}, freshB, { wins: 1 })), freshA).bars.W0.pass, false, 'W0 wins regression fails');
  eq(judge(leg({}), leg(Object.assign({}, pooledA, { leadDeaths: 8 })), freshB, freshA).verdict, 'NO-GO', 'one bar fail = NO-GO');
  eq(medianUpper([150, 100, 150, 90]), 150, 'upper median definition');
  const pooled = poolLegs([{ n: 16, anyTierSeedCount: 5, kills: 4, killSeedCount: 2, villagesLost: 8,
    vpDeaths: 225, totalDays: 2164, leadDeaths: 2, fought: 33, pool: 40, idleStranded: 7,
    holderLaunchFires: 0, gearaccessFires: 0, instrumentErrors: 0, national: 0, wins: 0,
    wave4: 15, wave5: 5, daysList: [150, 32], maxStanding: 690 }]);
  eq(pooled.vpDeathsPer100d, 10.4, 'pooled rate from raw counts');
  console.log('analyze-pairpool-b selftest: ' + n + ' checks PASS');
  return true;
}

if (require.main === module) {
  const args = process.argv.slice(2);
  if (args.includes('--selftest')) { selftest(); }
  else {
    const outFile = args.indexOf('--out') >= 0 ? args[args.indexOf('--out') + 1]
      : path.join(EV, 'pairpool-b-compare.json');
    const res = runAll();
    fs.writeFileSync(outFile, JSON.stringify(res, null, 2) + '\n');
    console.log(JSON.stringify({ verdict: res.verdict, bars: res.bars, price: res.price,
      validity: res.validity, pooled: res.pooled, fresh: res.fresh,
      bands: res.bands.map(b => ({ name: b.name,
        before: { anyTier: b.before.anyTierSeedCount, kills: b.before.kills, lost: b.before.villagesLost, vp100: b.before.vpDeathsPer100d, lead: b.before.leadDeaths, wave5: b.before.wave5, median: b.before.medianSurvivalDays },
        after: { anyTier: b.after.anyTierSeedCount, kills: b.after.kills, lost: b.after.villagesLost, vp100: b.after.vpDeathsPer100d, lead: b.after.leadDeaths, wave5: b.after.wave5, median: b.after.medianSurvivalDays } })),
      out: path.relative(REPO, outFile) }, null, 2));
    if (res.verdict === 'INVALID') process.exitCode = 2;
  }
}
module.exports = { judge, poolLegs, legSummary, medianUpper, checkBand, BANDS, selftest };
