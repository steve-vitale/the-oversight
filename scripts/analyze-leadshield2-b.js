// analyze-leadshield2-b.js — judge for sim-leadshield2-b (prereg
// evidence/2026-12-05/sim-leadshield2-b-prereg.md §4 frozen bars).
// Per-leg metrics from analyze-standing199-b.js analyzeDir UNCHANGED,
// plus LEADSHIELD2 reads from the allFights ledger (every field
// fight, any wave/origin): fires + conjunction denominators split by
// scope (all / expedition wave-4+ priced pool / wave<4 gate scope /
// non-expedition wave-4+ disclosed). Ally downs from w4dmgFights logs
// as predecessor. Table not observed, never imputed.
// Usage: node scripts/analyze-leadshield2-b.js [--selftest]
//        node scripts/analyze-leadshield2-b.js pilot|pooled
//          [--pilot-before D] [--pilot-after D]
//          [--confirm-before D] [--confirm-after D] [--out F]
'use strict';
const fs = require('fs');
const path = require('path');
const { analyzeDir } = require('./analyze-standing199-b');

const REPO = path.join(__dirname, '..');
const EV = path.join(REPO, 'evidence', '2026-12-05');
const PILOT_SEEDS = []; for (let s = 116001; s <= 116024; s++) PILOT_SEEDS.push(s);
const CONFIRM_SEEDS = []; for (let s = 116101; s <= 116116; s++) CONFIRM_SEEDS.push(s);

function medianUpper(days) {
  if (!days.length) return null;
  const d = days.slice().sort((x, y) => x - y);
  return d[Math.floor(d.length / 2)];
}

function emptyScope() {
  return { rows: 0, fires: 0, voiced: 0, shapeRows: 0, aimedBlows: 0,
    eligibleBlows: 0, fleeBeforeBlow: 0, fleeBeforeEligibleBlow: 0,
    shapeFleeRows: 0, shapeLeadDeaths: 0 };
}
function addRow(sc, r) {
  const ls = r.leadShield || {};
  sc.rows++;
  sc.fires += r.leadShieldFires | 0;
  sc.voiced += (r.shieldLines || []).length;
  if (ls.shapeWounded) {
    sc.shapeRows++;
    if (r.outcome === 'vFlee') sc.shapeFleeRows++;
    if (r.outcome === 'vDie') sc.shapeLeadDeaths++;
  }
  sc.aimedBlows += ls.leadAimedWoundedBlows | 0;
  sc.eligibleBlows += ls.eligibleBlows | 0;
  if (ls.fleeBeforeBlow) sc.fleeBeforeBlow++;
  if (ls.fleeBeforeEligibleBlow) sc.fleeBeforeEligibleBlow++;
}

// Extra reads per dir, restricted to the segment's seed set.
function extraDir(dir, seeds) {
  const files = fs.readdirSync(dir).filter(f => f.endsWith('.json')).sort();
  const scopes = { all: emptyScope(), expW4: emptyScope(), waveLt4: emptyScope(), nonExpW4: emptyScope() };
  let allyDowns = 0, w4Fires = 0;
  const perSeed = {};
  for (const f of files) {
    const data = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
    if (seeds && !seeds.includes(data.seed)) continue;
    const ps = { scopes: { all: emptyScope(), expW4: emptyScope(), waveLt4: emptyScope(), nonExpW4: emptyScope() },
      allyDowns: 0, w4Fires: 0, allFightsPresent: Array.isArray(data.allFights) };
    for (const r of (data.allFights || [])) {
      addRow(ps.scopes.all, r);
      if ((r.wave | 0) < 4) addRow(ps.scopes.waveLt4, r);
      else if (r.origin === 'expedition') addRow(ps.scopes.expW4, r);
      else addRow(ps.scopes.nonExpW4, r);
    }
    for (const r of (data.w4dmgFights || [])) {
      ps.w4Fires += r.leadShieldFires | 0;
      for (const ln of (r.log || [])) if (String(ln).includes(' goes down!')) ps.allyDowns++;
    }
    perSeed[data.seed] = ps;
    for (const k of Object.keys(scopes)) for (const m of Object.keys(scopes[k])) scopes[k][m] += ps.scopes[k][m];
    allyDowns += ps.allyDowns; w4Fires += ps.w4Fires;
  }
  return { scopes, allyDowns, w4Fires, perSeed };
}

// segments: [{dir, seeds}] — pilot alone or pilot+confirm pooled.
function legSummary(segments) {
  const per = [];
  const scopes = { all: emptyScope(), expW4: emptyScope(), waveLt4: emptyScope(), nonExpW4: emptyScope() };
  let allyDowns = 0, w4Fires = 0, holderLaunchFires = 0, gearaccessFires = 0, idleStranded = 0;
  const extraPerSeed = {};
  for (const seg of segments) {
    const a = analyzeDir(seg.dir);
    const extra = extraDir(seg.dir, seg.seeds);
    for (const s of (a.perSeed || [])) if (!seg.seeds || seg.seeds.includes(s.seed)) per.push(s);
    for (const k of Object.keys(scopes)) for (const m of Object.keys(scopes[k])) scopes[k][m] += extra.scopes[k][m];
    allyDowns += extra.allyDowns; w4Fires += extra.w4Fires;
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
    scopes, allyDowns, w4Fires,
    shieldFires: scopes.expW4.fires, // priced-pool fires (bars)
    shieldFiresAll: scopes.all.fires,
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
      shieldFiresExpW4: ((extraPerSeed[s.seed] || {}).scopes || {}).expW4 ? extraPerSeed[s.seed].scopes.expW4.fires : 0,
      shieldFiresAll: ((extraPerSeed[s.seed] || {}).scopes || {}).all ? extraPerSeed[s.seed].scopes.all.fires : 0,
      allyDowns: (extraPerSeed[s.seed] || {}).allyDowns || 0 })),
  };
}

// Pilot gate (prereg §4): expW4 fires >=2, wave<4 fires 0 both legs +
// before fires 0 everywhere, lead delta <=0, kills delta >=-4. Pure.
function judgePilot(before, after) {
  const bars = {
    P_FIRES: { rule: 'expedition wave-4+ shield fires >= 2 (pilot 24)',
      after: after.scopes.expW4.fires, pass: after.scopes.expW4.fires >= 2 },
    P_GATE: { rule: 'wave<4 fires = 0 both legs AND before-leg fires = 0 everywhere',
      beforeWaveLt4: before.scopes.waveLt4.fires, afterWaveLt4: after.scopes.waveLt4.fires,
      beforeAll: before.scopes.all.fires,
      pass: before.scopes.waveLt4.fires === 0 && after.scopes.waveLt4.fires === 0 && before.scopes.all.fires === 0 },
    P_LEAD: { rule: 'lead deaths delta <= 0', before: before.leadDeaths, after: after.leadDeaths,
      pass: after.leadDeaths <= before.leadDeaths },
    P_KILLS: { rule: 'kills delta >= -4', before: before.kills, after: after.kills,
      pass: after.kills >= before.kills - 4 },
  };
  return { verdict: Object.keys(bars).every(k => bars[k].pass) ? 'PILOT-GO' : 'PILOT-NO-GO', bars };
}

// Frozen pooled bars (prereg §4, 40 paired seeds). Pure.
function judge(before, after) {
  const d = k => after[k] - before[k];
  const deathsDelta = (after.vpDeathsPer100d != null && before.vpDeathsPer100d != null)
    ? +(after.vpDeathsPer100d - before.vpDeathsPer100d).toFixed(2) : null;
  const insufficient = before.leadDeaths === 0 || after.scopes.expW4.fires < 3;
  const bars = {
    P_LEAD: { rule: 'lead deaths delta <= -1 pooled (primary)',
      before: before.leadDeaths, after: after.leadDeaths, delta: d('leadDeaths'),
      pass: d('leadDeaths') <= -1 },
    G_LEAD: { rule: 'lead deaths delta <= 0 pooled', delta: d('leadDeaths'), pass: d('leadDeaths') <= 0 },
    G_KILLS: { rule: 'kills delta >= -7 AND kill seeds delta >= -5 AND any-tier seeds delta >= -5',
      killsDelta: d('kills'), killSeedsDelta: d('killSeedCount'), anyTierDelta: d('anyTierSeedCount'),
      pass: d('kills') >= -7 && d('killSeedCount') >= -5 && d('anyTierSeedCount') >= -5 },
    G_VILLAGES: { rule: 'villages lost delta <= +5', before: before.villagesLost,
      after: after.villagesLost, delta: d('villagesLost'), pass: d('villagesLost') <= 5 },
    G_DEATHS: { rule: 'vp deaths/100d delta <= +2.0', before: before.vpDeathsPer100d,
      after: after.vpDeathsPer100d, delta: deathsDelta,
      pass: deathsDelta != null && deathsDelta <= 2.0 },
    G_ALLY: { rule: 'ally downs delta <= +5', before: before.allyDowns, after: after.allyDowns,
      delta: d('allyDowns'), pass: d('allyDowns') <= 5 },
    G_GATE: { rule: 'wave<4 fires = 0 both legs pooled AND before-leg fires = 0 everywhere',
      beforeWaveLt4: before.scopes.waveLt4.fires, afterWaveLt4: after.scopes.waveLt4.fires,
      beforeAll: before.scopes.all.fires,
      pass: before.scopes.waveLt4.fires === 0 && after.scopes.waveLt4.fires === 0 && before.scopes.all.fires === 0 },
    W0: { rule: 'national/wins shield >= pair-only; wave5 delta >= -5; median delta >= -10d (table not observed)',
      nationalBefore: before.national, nationalAfter: after.national,
      winsBefore: before.wins, winsAfter: after.wins, table: null,
      wave5Delta: d('wave5'), medianDelta: after.medianSurvivalDays - before.medianSurvivalDays,
      pass: after.national >= before.national && after.wins >= before.wins &&
        d('wave5') >= -5 && (after.medianSurvivalDays - before.medianSurvivalDays) >= -10 },
  };
  const allPass = Object.keys(bars).every(k => bars[k].pass);
  return { verdict: insufficient ? 'INSUFFICIENT-DATA' : (allPass ? 'GO' : 'NO-GO'),
    insufficient: { pairOnlyLeadDeaths: before.leadDeaths, expW4ShieldFires: after.scopes.expW4.fires, hit: insufficient },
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
    if (data.arm !== 'leadshield2-b') problems.push('s' + data.seed + ': arm=' + data.arm);
    if ((data.leadshieldEnv != null ? data.leadshieldEnv : null) !== leadEnv)
      problems.push('s' + data.seed + ': leadshieldEnv=' + JSON.stringify(data.leadshieldEnv) + ' expected ' + JSON.stringify(leadEnv));
    if (data.gearaccessEnv !== '1') problems.push('s' + data.seed + ': gearaccessEnv=' + JSON.stringify(data.gearaccessEnv));
    if (data.holderlaunchEnv !== '1') problems.push('s' + data.seed + ': holderlaunchEnv=' + JSON.stringify(data.holderlaunchEnv));
    if (data.champrestraintEnv === '1') problems.push('s' + data.seed + ': CHAMPRESTRAINT on');
    if ((data.instrumentErrors || []).length)
      problems.push('s' + data.seed + ': instrumentErrors=' + data.instrumentErrors.length);
    if (!Array.isArray(data.allFights)) { problems.push('s' + data.seed + ': allFights missing'); continue; }
    // Cross-checks: expW4 fires allFights == w4dmgFights sum; after
    // leg eligibleBlows == fires in expW4 scope (wave-gate audit).
    let expFires = 0, expEligible = 0;
    for (const r of data.allFights) {
      if ((r.wave | 0) >= 4 && r.origin === 'expedition') {
        expFires += r.leadShieldFires | 0;
        expEligible += (r.leadShield || {}).eligibleBlows | 0;
      }
      if (!r.leadShield) problems.push('s' + data.seed + ': allFights row missing leadShield counters');
    }
    const w4Fires = (data.w4dmgFights || []).reduce((a, r) => a + (r.leadShieldFires | 0), 0);
    if (expFires !== w4Fires)
      problems.push('s' + data.seed + ': expW4 fires allFights=' + expFires + ' w4dmgFights=' + w4Fires);
    if (leadEnv === '1' && expEligible !== expFires)
      problems.push('s' + data.seed + ': after-leg expW4 eligibleBlows=' + expEligible + ' fires=' + expFires);
  }
  const want = (seeds || seen).slice().sort((x, y) => x - y).join(',');
  const got = seen.slice().sort((x, y) => x - y).join(',');
  if (want !== got) problems.push(dir + ': seed set mismatch got ' + got + ' want ' + want);
  return problems;
}

function run(mode, dirs) {
  const pilotB = [{ dir: dirs.pilotBefore, seeds: PILOT_SEEDS }];
  const pilotA = [{ dir: dirs.pilotAfter, seeds: PILOT_SEEDS }];
  let validity = checkLeg(dirs.pilotBefore, PILOT_SEEDS, '0').concat(checkLeg(dirs.pilotAfter, PILOT_SEEDS, '1'));
  let before, after, judged, confirmOnly = null;
  if (mode === 'pilot') {
    before = legSummary(pilotB); after = legSummary(pilotA);
    judged = judgePilot(before, after);
  } else {
    validity = validity.concat(checkLeg(dirs.confirmBefore, CONFIRM_SEEDS, '0'))
      .concat(checkLeg(dirs.confirmAfter, CONFIRM_SEEDS, '1'));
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
  const scope = o => Object.assign(emptyScope(), o || {});
  const leg = o => Object.assign({ n: 40, anyTierSeedCount: 25, kills: 40, killSeedCount: 20,
    villagesLost: 20, vpDeathsPer100d: 9.8, leadDeaths: 6, allyDowns: 10,
    national: 0, wins: 0, wave5: 18, medianSurvivalDays: 150,
    scopes: { all: scope(), expW4: scope(), waveLt4: scope(), nonExpW4: scope() } }, o);
  const good = leg({ leadDeaths: 4, kills: 38,
    scopes: { all: scope({ fires: 6 }), expW4: scope({ fires: 6 }), waveLt4: scope(), nonExpW4: scope() } });
  eq(judge(leg({}), good).verdict, 'GO', 'all bars pass');
  eq(judge(leg({}), leg(Object.assign({}, good, { leadDeaths: 6 }))).bars.P_LEAD.pass, false, 'P-LEAD delta 0 fails');
  eq(judge(leg({}), leg(Object.assign({}, good, { leadDeaths: 7 }))).bars.G_LEAD.pass, false, 'G-LEAD delta +1 fails');
  eq(judge(leg({ leadDeaths: 0 }), leg(Object.assign({}, good, { leadDeaths: 0 }))).verdict, 'INSUFFICIENT-DATA', 'pair-only lead 0 insufficient');
  const fewFires = leg(Object.assign({}, good, { scopes: { all: scope({ fires: 2 }), expW4: scope({ fires: 2 }), waveLt4: scope(), nonExpW4: scope() } }));
  eq(judge(leg({}), fewFires).verdict, 'INSUFFICIENT-DATA', 'expW4 fires <3 insufficient');
  eq(judge(leg({}), leg(Object.assign({}, good, { kills: 32 }))).bars.G_KILLS.pass, false, 'kills -8 fails');
  eq(judge(leg({}), leg(Object.assign({}, good, { killSeedCount: 14 }))).bars.G_KILLS.pass, false, 'kill seeds -6 fails');
  eq(judge(leg({}), leg(Object.assign({}, good, { anyTierSeedCount: 19 }))).bars.G_KILLS.pass, false, 'any-tier -6 fails');
  eq(judge(leg({}), leg(Object.assign({}, good, { villagesLost: 26 }))).bars.G_VILLAGES.pass, false, 'villages +6 fails');
  eq(judge(leg({}), leg(Object.assign({}, good, { vpDeathsPer100d: 11.81 }))).bars.G_DEATHS.pass, false, 'deaths +2.01 fails');
  eq(judge(leg({}), leg(Object.assign({}, good, { vpDeathsPer100d: 11.8 }))).bars.G_DEATHS.pass, true, 'deaths +2.0 passes');
  eq(judge(leg({}), leg(Object.assign({}, good, { allyDowns: 16 }))).bars.G_ALLY.pass, false, 'ally downs +6 fails');
  const gateBad = leg(Object.assign({}, good, { scopes: { all: scope({ fires: 7 }), expW4: scope({ fires: 6 }), waveLt4: scope({ fires: 1 }), nonExpW4: scope() } }));
  eq(judge(leg({}), gateBad).bars.G_GATE.pass, false, 'wave<4 fire fails gate');
  eq(judge(leg({ national: 1 }), good).bars.W0.pass, false, 'W0 national regression fails');
  eq(judge(leg({}), leg(Object.assign({}, good, { wave5: 12 }))).bars.W0.pass, false, 'W0 wave5 -6 fails');
  eq(judge(leg({}), leg(Object.assign({}, good, { medianSurvivalDays: 139 }))).bars.W0.pass, false, 'W0 median -11 fails');
  eq(judge(leg({}), leg(Object.assign({}, good, { villagesLost: 26 }))).verdict, 'NO-GO', 'one bar fail = NO-GO');
  const pB = leg({ n: 24, leadDeaths: 3, kills: 20 });
  const pGood = leg({ n: 24, leadDeaths: 2, kills: 19,
    scopes: { all: scope({ fires: 3 }), expW4: scope({ fires: 3 }), waveLt4: scope(), nonExpW4: scope() } });
  eq(judgePilot(pB, pGood).verdict, 'PILOT-GO', 'pilot pass');
  const pOne = leg(Object.assign({}, pGood, { scopes: { all: scope({ fires: 1 }), expW4: scope({ fires: 1 }), waveLt4: scope(), nonExpW4: scope() } }));
  eq(judgePilot(pB, pOne).verdict, 'PILOT-NO-GO', 'pilot fires 1 fails sized bar');
  eq(judgePilot(pB, leg(Object.assign({}, pGood, { leadDeaths: 4 }))).verdict, 'PILOT-NO-GO', 'pilot lead up fails');
  eq(judgePilot(pB, leg(Object.assign({}, pGood, { kills: 15 }))).verdict, 'PILOT-NO-GO', 'pilot kills -5 fails');
  const pGate = leg(Object.assign({}, pGood, { scopes: { all: scope({ fires: 4 }), expW4: scope({ fires: 3 }), waveLt4: scope({ fires: 1 }), nonExpW4: scope() } }));
  eq(judgePilot(pB, pGate).verdict, 'PILOT-NO-GO', 'pilot wave<4 fire fails gate');
  eq(medianUpper([150, 100, 150, 90]), 150, 'upper median definition');
  console.log('analyze-leadshield2-b selftest: ' + n + ' checks PASS');
  return true;
}

if (require.main === module) {
  const args = process.argv.slice(2);
  if (args.includes('--selftest')) { selftest(); }
  else {
    const mode = args.includes('pooled') ? 'pooled' : 'pilot';
    const opt = (name, dflt) => args.indexOf(name) >= 0 ? args[args.indexOf(name) + 1] : dflt;
    const dirs = {
      pilotBefore: opt('--pilot-before', path.join(EV, 'perseed-leadshield2-b-before')),
      pilotAfter: opt('--pilot-after', path.join(EV, 'perseed-leadshield2-b-after')),
      confirmBefore: opt('--confirm-before', path.join(EV, 'perseed-leadshield2-b-confirm-before')),
      confirmAfter: opt('--confirm-after', path.join(EV, 'perseed-leadshield2-b-confirm-after')),
    };
    const outFile = opt('--out', path.join(EV, mode === 'pilot' ? 'leadshield2-b-pilot.json' : 'leadshield2-b-compare.json'));
    const res = run(mode, dirs);
    fs.writeFileSync(outFile, JSON.stringify(res, null, 2) + '\n');
    const slim = l => ({ n: l.n, anyTier: l.anyTierSeedCount, kills: l.kills, killSeeds: l.killSeedCount,
      lost: l.villagesLost, vp100: l.vpDeathsPer100d, lead: l.leadDeaths, fought: l.fought,
      scopes: l.scopes, allyDowns: l.allyDowns,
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
module.exports = { judge, judgePilot, legSummary, extraDir, checkLeg, medianUpper, PILOT_SEEDS, CONFIRM_SEEDS, selftest };
