// analyze-leadshield-b.js — judge for sim-leadshield-b (prereg
// evidence/2026-12-05/sim-leadshield-b-prereg.md §4 frozen bars).
// Per-leg metrics from analyze-standing199-b.js analyzeDir UNCHANGED
// (same definitions as the pooled pair corpora), plus two disclosed
// additions from the same w4dmgFights rows: shield fires
// (leadShieldFires summed, voiced-line cross-check) and ally downs
// (log lines " goes down!"). Table not observed, never imputed.
// Usage: node scripts/analyze-leadshield-b.js [--selftest]
//        node scripts/analyze-leadshield-b.js pilot|compare
//          [--before D] [--after D] [--out F]
'use strict';
const fs = require('fs');
const path = require('path');
const { analyzeDir } = require('./analyze-standing199-b');

const REPO = path.join(__dirname, '..');
const EV = path.join(REPO, 'evidence', '2026-12-05');
const SEEDS = []; for (let s = 114901; s <= 114916; s++) SEEDS.push(s);
const PILOT_SEEDS = SEEDS.slice(0, 8);

function medianUpper(days) {
  if (!days.length) return null;
  const d = days.slice().sort((x, y) => x - y);
  return d[Math.floor(d.length / 2)]; // analyzer definition
}

// Extra reads the standing199 analyzer does not carry.
function extraDir(dir) {
  const files = fs.readdirSync(dir).filter(f => f.endsWith('.json')).sort();
  let shieldFires = 0, shieldVoiced = 0, allyDowns = 0;
  const perSeed = {};
  for (const f of files) {
    const data = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
    let sf = 0, sv = 0, ad = 0;
    for (const r of (data.w4dmgFights || [])) {
      sf += r.leadShieldFires | 0;
      for (const ln of (r.log || [])) {
        const s = String(ln);
        if (s.includes('steps between') && s.includes("You've taken enough")) sv++;
        if (s.includes(' goes down!')) ad++;
      }
    }
    perSeed[data.seed] = { shieldFires: sf, shieldVoiced: sv, allyDowns: ad };
    shieldFires += sf; shieldVoiced += sv; allyDowns += ad;
  }
  return { shieldFires, shieldVoiced, allyDowns, perSeed };
}

function legSummary(dir, seeds) {
  const a = analyzeDir(dir);
  const extra = extraDir(dir);
  const per = (a.perSeed || []).filter(s => !seeds || seeds.includes(s.seed));
  const totalDays = per.reduce((x, s) => x + (s.days || 0), 0);
  const vpDeaths = per.reduce((x, s) => x + (s.vpDeaths || 0), 0);
  const sum = k => per.reduce((x, s) => x + (s[k] || 0), 0);
  const extraSum = k => per.reduce((x, s) => x + ((extra.perSeed[s.seed] || {})[k] || 0), 0);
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
    idleStranded: a.idleStranded,
    holderLaunchFires: a.holderLaunchFires,
    gearaccessFires: a.gearaccessFires,
    instrumentErrors: sum('instrumentErrors'),
    shieldFires: extraSum('shieldFires'),
    shieldVoiced: extraSum('shieldVoiced'),
    allyDowns: extraSum('allyDowns'),
    national: per.filter(s => s.scaleRank === 'national' || s.scaleRank === 'global').length,
    wins: per.filter(s => s.won).length,
    table: null, // not observed in this corpus shape; dropped, never imputed
    wave4: per.filter(s => (s.maxWave | 0) >= 4).length,
    wave5: per.filter(s => (s.maxWave | 0) >= 5).length,
    medianSurvivalDays: medianUpper(per.map(s => s.days)),
    maxStanding: per.reduce((m, s) => Math.max(m, s.standing || 0), 0),
    perSeed: per.map(s => ({ seed: s.seed, days: s.days, endReason: s.endReason,
      scaleRank: s.scaleRank, standing: s.standing, maxWave: s.maxWave, won: s.won,
      villageLost: s.villageLost, fought: s.fought, kills: s.kills,
      leadDeaths: s.leadDeaths, anyTierRows: s.anyTierRows, vpDeaths: s.vpDeaths,
      shieldFires: (extra.perSeed[s.seed] || {}).shieldFires || 0,
      allyDowns: (extra.perSeed[s.seed] || {}).allyDowns || 0 })),
  };
}

// Pilot gate (prereg §4): fires >= 1, lead shield <= pair-only,
// kills shield >= pair-only - 2. Pure.
function judgePilot(before, after) {
  const bars = {
    FIRES: { rule: 'shield fires >= 1 (pilot 8)', after: after.shieldFires, pass: after.shieldFires >= 1 },
    LEAD: { rule: 'lead deaths shield <= pair-only', before: before.leadDeaths, after: after.leadDeaths,
      pass: after.leadDeaths <= before.leadDeaths },
    KILLS: { rule: 'kills shield >= pair-only - 2', before: before.kills, after: after.kills,
      pass: after.kills >= before.kills - 2 },
  };
  return { verdict: Object.keys(bars).every(k => bars[k].pass) ? 'PILOT-GO' : 'PILOT-NO-GO', bars };
}

// Frozen confirm bars (prereg §4). Pure: leg summaries in, verdict out.
function judge(before, after) {
  const d = k => after[k] - before[k];
  const deathsDelta = (after.vpDeathsPer100d != null && before.vpDeathsPer100d != null)
    ? +(after.vpDeathsPer100d - before.vpDeathsPer100d).toFixed(2) : null;
  const insufficient = before.leadDeaths === 0 || after.shieldFires < 3;
  const bars = {
    P_LEAD: { rule: 'lead deaths delta <= -1 (primary)',
      before: before.leadDeaths, after: after.leadDeaths, delta: d('leadDeaths'),
      pass: d('leadDeaths') <= -1 },
    G_LEAD: { rule: 'lead deaths delta <= 0 (pairpool G-LEAD form)',
      delta: d('leadDeaths'), pass: d('leadDeaths') <= 0 },
    G_KILLS: { rule: 'kills delta >= -3 AND kill seeds delta >= -2 AND any-tier seeds delta >= -2',
      killsDelta: d('kills'), killSeedsDelta: d('killSeedCount'), anyTierDelta: d('anyTierSeedCount'),
      pass: d('kills') >= -3 && d('killSeedCount') >= -2 && d('anyTierSeedCount') >= -2 },
    G_VILLAGES: { rule: 'villages lost delta <= +2',
      before: before.villagesLost, after: after.villagesLost, delta: d('villagesLost'),
      pass: d('villagesLost') <= 2 },
    G_DEATHS: { rule: 'vp deaths/100d delta <= +2.0',
      before: before.vpDeathsPer100d, after: after.vpDeathsPer100d, delta: deathsDelta,
      pass: deathsDelta != null && deathsDelta <= 2.0 },
    G_ALLY: { rule: 'ally downs delta <= +2',
      before: before.allyDowns, after: after.allyDowns, delta: d('allyDowns'),
      pass: d('allyDowns') <= 2 },
    W0: { rule: 'national/wins shield >= pair-only; wave5 delta >= -2; median delta >= -10d (table not observed)',
      nationalBefore: before.national, nationalAfter: after.national,
      winsBefore: before.wins, winsAfter: after.wins, table: null,
      wave5Delta: d('wave5'), medianDelta: after.medianSurvivalDays - before.medianSurvivalDays,
      pass: after.national >= before.national && after.wins >= before.wins &&
        d('wave5') >= -2 && (after.medianSurvivalDays - before.medianSurvivalDays) >= -10 },
  };
  const allPass = Object.keys(bars).every(k => bars[k].pass);
  return { verdict: insufficient ? 'INSUFFICIENT-DATA' : (allPass ? 'GO' : 'NO-GO'),
    insufficient: { pairOnlyLeadDeaths: before.leadDeaths, shieldFires: after.shieldFires, hit: insufficient },
    bars };
}

function checkLeg(dir, seeds, leadEnv) {
  const problems = [];
  if (!fs.existsSync(dir)) return [dir + ': missing dir'];
  const files = fs.readdirSync(dir).filter(f => f.endsWith('.json')).sort();
  const seen = [];
  for (const f of files) {
    const data = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
    if (seeds && !seeds.includes(data.seed)) continue;
    seen.push(data.seed);
    if (data.arm !== 'leadshield-b') problems.push('s' + data.seed + ': arm=' + data.arm);
    if ((data.leadshieldEnv != null ? data.leadshieldEnv : null) !== leadEnv)
      problems.push('s' + data.seed + ': leadshieldEnv=' + JSON.stringify(data.leadshieldEnv) + ' expected ' + JSON.stringify(leadEnv));
    if (data.gearaccessEnv !== '1') problems.push('s' + data.seed + ': gearaccessEnv=' + JSON.stringify(data.gearaccessEnv) + ' expected "1"');
    if (data.holderlaunchEnv !== '1') problems.push('s' + data.seed + ': holderlaunchEnv=' + JSON.stringify(data.holderlaunchEnv) + ' expected "1"');
    if (data.champrestraintEnv === '1') problems.push('s' + data.seed + ': CHAMPRESTRAINT on');
    if ((data.instrumentErrors || []).length)
      problems.push('s' + data.seed + ': instrumentErrors=' + data.instrumentErrors.length);
  }
  const want = (seeds || seen).slice().sort((x, y) => x - y).join(',');
  const got = seen.slice().sort((x, y) => x - y).join(',');
  if (want !== got) problems.push(dir + ': seed set mismatch got ' + got + ' want ' + want);
  return problems;
}

function run(mode, beforeDir, afterDir) {
  const seeds = mode === 'pilot' ? PILOT_SEEDS : SEEDS;
  const before = legSummary(beforeDir, seeds);
  const after = legSummary(afterDir, seeds);
  const validity = checkLeg(beforeDir, seeds, '0').concat(checkLeg(afterDir, seeds, '1'));
  const judged = mode === 'pilot' ? judgePilot(before, after) : judge(before, after);
  return { mode, verdict: validity.length ? 'INVALID' : judged.verdict,
    bars: judged.bars, insufficient: judged.insufficient || null, validity, before, after };
}

function selftest() {
  const assert = require('assert');
  let n = 0; const eq = (a, b, m) => { assert.strictEqual(a, b, m); n++; };
  const leg = o => Object.assign({ n: 16, anyTierSeedCount: 10, kills: 15, killSeedCount: 8,
    villagesLost: 8, vpDeathsPer100d: 9.8, leadDeaths: 3, shieldFires: 0, allyDowns: 4,
    national: 0, wins: 0, wave5: 7, medianSurvivalDays: 150 }, o);
  const good = leg({ leadDeaths: 1, shieldFires: 6, kills: 14 });
  eq(judge(leg({}), good).verdict, 'GO', 'all bars pass');
  eq(judge(leg({}), leg(Object.assign({}, good, { leadDeaths: 3 }))).bars.P_LEAD.pass, false, 'P-LEAD delta 0 fails');
  eq(judge(leg({}), leg(Object.assign({}, good, { leadDeaths: 3 }))).bars.G_LEAD.pass, true, 'G-LEAD delta 0 passes');
  eq(judge(leg({}), leg(Object.assign({}, good, { leadDeaths: 4 }))).bars.G_LEAD.pass, false, 'G-LEAD delta +1 fails');
  eq(judge(leg({ leadDeaths: 0 }), leg(Object.assign({}, good, { leadDeaths: 0 }))).verdict, 'INSUFFICIENT-DATA', 'pair-only lead 0 insufficient');
  eq(judge(leg({}), leg(Object.assign({}, good, { shieldFires: 2 }))).verdict, 'INSUFFICIENT-DATA', 'fires <3 insufficient');
  eq(judge(leg({}), leg(Object.assign({}, good, { kills: 11 }))).bars.G_KILLS.pass, false, 'kills -4 fails');
  eq(judge(leg({}), leg(Object.assign({}, good, { killSeedCount: 5 }))).bars.G_KILLS.pass, false, 'kill seeds -3 fails');
  eq(judge(leg({}), leg(Object.assign({}, good, { anyTierSeedCount: 7 }))).bars.G_KILLS.pass, false, 'any-tier -3 fails');
  eq(judge(leg({}), leg(Object.assign({}, good, { villagesLost: 11 }))).bars.G_VILLAGES.pass, false, 'villages +3 fails');
  eq(judge(leg({}), leg(Object.assign({}, good, { vpDeathsPer100d: 11.81 }))).bars.G_DEATHS.pass, false, 'deaths +2.01 fails');
  eq(judge(leg({}), leg(Object.assign({}, good, { vpDeathsPer100d: 11.8 }))).bars.G_DEATHS.pass, true, 'deaths +2.0 passes');
  eq(judge(leg({}), leg(Object.assign({}, good, { allyDowns: 7 }))).bars.G_ALLY.pass, false, 'ally downs +3 fails');
  eq(judge(leg({ national: 1 }), good).bars.W0.pass, false, 'W0 national regression fails');
  eq(judge(leg({}), leg(Object.assign({}, good, { wave5: 4 }))).bars.W0.pass, false, 'W0 wave5 -3 fails');
  eq(judge(leg({}), leg(Object.assign({}, good, { medianSurvivalDays: 139 }))).bars.W0.pass, false, 'W0 median -11 fails');
  eq(judge(leg({}), leg(Object.assign({}, good, { villagesLost: 11 }))).verdict, 'NO-GO', 'one bar fail = NO-GO');
  const pB = leg({ n: 8, leadDeaths: 1, kills: 7 });
  eq(judgePilot(pB, leg({ n: 8, leadDeaths: 0, kills: 6, shieldFires: 2 })).verdict, 'PILOT-GO', 'pilot pass');
  eq(judgePilot(pB, leg({ n: 8, leadDeaths: 0, kills: 6, shieldFires: 0 })).verdict, 'PILOT-NO-GO', 'pilot fires 0 fails');
  eq(judgePilot(pB, leg({ n: 8, leadDeaths: 2, kills: 6, shieldFires: 2 })).verdict, 'PILOT-NO-GO', 'pilot lead up fails');
  eq(judgePilot(pB, leg({ n: 8, leadDeaths: 0, kills: 4, shieldFires: 2 })).verdict, 'PILOT-NO-GO', 'pilot kills -3 fails');
  eq(medianUpper([150, 100, 150, 90]), 150, 'upper median definition');
  console.log('analyze-leadshield-b selftest: ' + n + ' checks PASS');
  return true;
}

if (require.main === module) {
  const args = process.argv.slice(2);
  if (args.includes('--selftest')) { selftest(); }
  else {
    const mode = args.includes('pilot') ? 'pilot' : 'compare';
    const opt = (name, dflt) => args.indexOf(name) >= 0 ? args[args.indexOf(name) + 1] : dflt;
    const beforeDir = opt('--before', path.join(EV, 'perseed-leadshield-b-before'));
    const afterDir = opt('--after', path.join(EV, 'perseed-leadshield-b-after'));
    const outFile = opt('--out', path.join(EV, mode === 'pilot' ? 'leadshield-b-pilot.json' : 'leadshield-b-compare.json'));
    const res = run(mode, beforeDir, afterDir);
    fs.writeFileSync(outFile, JSON.stringify(res, null, 2) + '\n');
    const slim = l => ({ n: l.n, anyTier: l.anyTierSeedCount, kills: l.kills, killSeeds: l.killSeedCount,
      lost: l.villagesLost, vp100: l.vpDeathsPer100d, lead: l.leadDeaths, fought: l.fought,
      shieldFires: l.shieldFires, shieldVoiced: l.shieldVoiced, allyDowns: l.allyDowns,
      national: l.national, wins: l.wins, wave4: l.wave4, wave5: l.wave5,
      median: l.medianSurvivalDays, maxStanding: l.maxStanding,
      holderFires: l.holderLaunchFires, deposits: l.gearaccessFires });
    console.log(JSON.stringify({ mode, verdict: res.verdict, bars: res.bars,
      insufficient: res.insufficient, validity: res.validity,
      before: slim(res.before), after: slim(res.after),
      out: path.relative(REPO, outFile) }, null, 2));
    if (res.verdict === 'INVALID') process.exitCode = 2;
  }
}
module.exports = { judge, judgePilot, legSummary, extraDir, checkLeg, medianUpper, SEEDS, PILOT_SEEDS, selftest };
