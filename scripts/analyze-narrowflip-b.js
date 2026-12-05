// analyze-narrowflip-b.js — judge for sim-narrowflip-b (prereg
// evidence/2026-12-05/sim-narrowflip-b-prereg.md §5 frozen bars).
// Single-lever flip: FLEESTAY default-narrow (after leg env UNSET)
// vs opted out (before leg =0); CORPSEGEAR/STAYVOICE/GRANTVOICE
// unset default-ON both legs, paired 124301-124308 pilot +
// 124309-124316 confirm, judged pooled 16. Leg metrics from
// analyze-narrowstay-b legSummary UNCHANGED; lead (player deaths) +
// w4+ monster-death kills from analyze-corpseflip-b corpseMetrics;
// stay-voice truth join from analyze-stayvoice-b voiceMetrics.
// Primary: pooled expedition wave-4+ vKill delta >= +2 with
// scope-clean narrow mechanism + absolute guardrails.
// Usage: node scripts/analyze-narrowflip-b.js [--selftest]
//        node scripts/analyze-narrowflip-b.js pilot|pooled
//          [--pilot-before D] [--pilot-after D]
//          [--confirm-before D] [--confirm-after D] [--out F]
'use strict';
const fs = require('fs');
const path = require('path');
const { legSummary } = require('./analyze-narrowstay-b');
const { corpseMetrics } = require('./analyze-corpseflip-b');
const { voiceMetrics } = require('./analyze-stayvoice-b');

const REPO = path.join(__dirname, '..');
const EV = path.join(REPO, 'evidence', '2026-12-05');
const PILOT_SEEDS = []; for (let s = 124301; s <= 124308; s++) PILOT_SEEDS.push(s);
const CONFIRM_SEEDS = []; for (let s = 124309; s <= 124316; s++) CONFIRM_SEEDS.push(s);

function loadRows(segments) {
  const rows = [];
  for (const seg of segments) {
    for (const f of fs.readdirSync(seg.dir).filter(x => x.endsWith('.json')).sort()) {
      const r = JSON.parse(fs.readFileSync(path.join(seg.dir, f), 'utf8'));
      if (seg.seeds && !seg.seeds.includes(r.seed)) continue;
      rows.push(r);
    }
  }
  return rows.sort((a, b) => a.seed - b.seed);
}
function fullLeg(segments, leg) {
  const out = legSummary(segments);
  out.corpse = corpseMetrics(segments);
  out.voice = voiceMetrics(loadRows(segments), leg);
  return out;
}
function vpDelta(before, after) {
  return (after.vpDeathsPer100d != null && before.vpDeathsPer100d != null)
    ? +(after.vpDeathsPer100d - before.vpDeathsPer100d).toFixed(2) : null;
}
function mechBars(before, after, minFires) {
  const scopeClean = before.scopes.waveLt4.fires === 0 && after.scopes.waveLt4.fires === 0 &&
    before.scopes.nonExpW4.fires === 0 && after.scopes.nonExpW4.fires === 0 &&
    before.scopes.all.fires === 0;
  const nest = after.scopes.expW4.narrowChecks >= after.scopes.expW4.fires &&
    after.scopes.expW4.eligibleChecks >= after.scopes.expW4.fires;
  return {
    rule: 'after expW4 narrow fires >= ' + minFires + ', scope-clean (out-of-scope 0 both legs, before fires 0), counters nest',
    firesBefore: before.scopes.all.fires, firesAfter: after.scopes.expW4.fires,
    fireRowsAfter: after.scopes.expW4.fireRows, fireSeeds: after.fireSeeds || [],
    narrowChecks: after.scopes.expW4.narrowChecks,
    eligibleChecks: after.scopes.expW4.eligibleChecks,
    waveLt4Before: before.scopes.waveLt4.fires, waveLt4After: after.scopes.waveLt4.fires,
    nonExpW4Before: before.scopes.nonExpW4.fires, nonExpW4After: after.scopes.nonExpW4.fires,
    scopeClean, nest,
    voicedAfter: after.voice ? after.voice.voiced : null,
    woundAwareAfter: after.voice ? after.voice.woundAware : null,
    falseWoundClaims: after.voice ? after.voice.falseWoundClaims : null,
    pass: after.scopes.expW4.fires >= minFires && scopeClean && nest,
  };
}
function guardBars(before, after) {
  const vd = vpDelta(before, after);
  return {
    rule: 'lead (player deaths) delta <= +1; villages lost delta <= +1; vp deaths/100d delta <= +1.0',
    leadBefore: before.corpse.leadPlayer, leadAfter: after.corpse.leadPlayer,
    leadDelta: after.corpse.leadPlayer - before.corpse.leadPlayer,
    expLeadBefore: before.leadDeaths, expLeadAfter: after.leadDeaths,
    lostBefore: before.villagesLost, lostAfter: after.villagesLost,
    lostDelta: after.villagesLost - before.villagesLost,
    vpBefore: before.vpDeathsPer100d, vpAfter: after.vpDeathsPer100d, vpDelta: vd,
    pass: (after.corpse.leadPlayer - before.corpse.leadPlayer) <= 1 &&
      (after.villagesLost - before.villagesLost) <= 1 &&
      vd != null && vd <= 1.0,
  };
}
function killsBar(before, after, minDelta, label) {
  return { rule: 'PRIMARY expedition wave-4+ vKill delta >= ' + (minDelta >= 0 ? '+' : '') + minDelta +
      ' (' + label + '); conversion share + w4+ monster-death kills reported beside',
    expKillsBefore: before.kills, expKillsAfter: after.kills,
    expKillsDelta: after.kills - before.kills,
    eligibleBefore: before.conversion, eligibleAfter: after.conversion,
    w4Before: before.corpse.w4kills, w4After: after.corpse.w4kills,
    w4Delta: after.corpse.w4kills - before.corpse.w4kills,
    pass: (after.kills - before.kills) >= minDelta };
}

// Pilot gate (prereg §5). Sense bar judged in evidence, not here.
function judgePilot(before, after) {
  const insufficient = before.conversion.eligibleRows < 3;
  const bars = {
    P_MECH: mechBars(before, after, 3),
    P_KILLS: killsBar(before, after, 0, 'pilot'),
    P_GUARD: guardBars(before, after),
  };
  const allPass = Object.keys(bars).every(k => bars[k].pass);
  return { verdict: insufficient ? 'INSUFFICIENT-DATA' : (allPass ? 'PILOT-GO-pending-sense' : 'PILOT-NO-GO'),
    insufficient: { beforeEligibleRows: before.conversion.eligibleRows, hit: insufficient }, bars };
}

// Frozen pooled bars (prereg §5, 16 paired). Panel + sense judged in
// evidence beside these; panel communityLost bar applied there.
function judge(before, after) {
  const bars = {
    MECH: mechBars(before, after, 6),
    KILLS: killsBar(before, after, 2, 'pooled'),
    GUARD: guardBars(before, after),
    W0: { rule: 'wins delta >= -1 pooled; national/wave4/wave5/median/maxStanding reported',
      nationalBefore: before.national, nationalAfter: after.national,
      winsBefore: before.wins, winsAfter: after.wins,
      winsDelta: after.wins - before.wins, table: null,
      wave4Before: before.wave4, wave4After: after.wave4,
      wave5Before: before.wave5, wave5After: after.wave5,
      medianBefore: before.medianSurvivalDays, medianAfter: after.medianSurvivalDays,
      maxStandingBefore: before.maxStanding, maxStandingAfter: after.maxStanding,
      pass: (after.wins - before.wins) >= -1 },
  };
  const allPass = Object.keys(bars).every(k => bars[k].pass);
  return { verdict: allPass ? 'GO-pending-panel-sense' : 'NO-GO', bars };
}

function checkLeg(dir, seeds, leg) {
  const problems = [];
  if (!fs.existsSync(dir)) return [dir + ': missing dir'];
  const wantStay = leg === 'before' ? '0' : null; // fleestay: before =0, after unset (default-narrow)
  const seen = [];
  for (const f of fs.readdirSync(dir).filter(x => x.endsWith('.json')).sort()) {
    const data = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
    if (seeds && !seeds.includes(data.seed)) continue;
    seen.push(data.seed);
    if (data.arm !== 'narrowflip-b') problems.push('s' + data.seed + ': arm=' + data.arm);
    if ((data.fleestayEnv != null ? data.fleestayEnv : null) !== wantStay)
      problems.push('s' + data.seed + ': fleestayEnv=' + JSON.stringify(data.fleestayEnv) + ' expected ' + JSON.stringify(wantStay));
    for (const k of ['corpsegearEnv', 'stayvoiceEnv', 'grantvoiceEnv', 'gearvoiceEnv',
      'sitverbEnv', 'courtAnswerEnv', 'counterAnswerEnv'])
      if (data[k] != null) problems.push('s' + data.seed + ': ' + k + '=' + JSON.stringify(data[k]) + ' expected null (unset default-ON)');
    if (data.leadshieldEnv !== '0') problems.push('s' + data.seed + ': leadshieldEnv=' + JSON.stringify(data.leadshieldEnv));
    if (data.gearaccessEnv !== '1') problems.push('s' + data.seed + ': gearaccessEnv=' + JSON.stringify(data.gearaccessEnv));
    if (data.holderlaunchEnv !== '1') problems.push('s' + data.seed + ': holderlaunchEnv=' + JSON.stringify(data.holderlaunchEnv));
    if (data.champrestraintEnv === '1') problems.push('s' + data.seed + ': CHAMPRESTRAINT on');
    if ((data.instrumentErrors || []).length)
      problems.push('s' + data.seed + ': instrumentErrors=' + data.instrumentErrors.length);
    if (!Array.isArray(data.allFights)) { problems.push('s' + data.seed + ': allFights missing'); continue; }
    let expFires = 0;
    for (const r of data.allFights) {
      if ((r.wave | 0) >= 4 && r.origin === 'expedition')
        expFires += (r.fleeStay || {}).fires | 0;
      if (!r.fleeStay) problems.push('s' + data.seed + ': allFights row missing fleeStay counters');
      if ((r.stayLines || []).length && !((r.fleeStay || {}).voice))
        problems.push('s' + data.seed + ': voiced fire without voice record d' + r.day);
    }
    const w4Fires = (data.w4dmgFights || []).reduce((a, r) => a + ((r.fleeStay || {}).fires | 0), 0);
    if (expFires !== w4Fires)
      problems.push('s' + data.seed + ': expW4 fires allFights=' + expFires + ' w4dmgFights=' + w4Fires);
    if (leg === 'before') {
      const allFires = (data.allFights || []).reduce((a, r) => a + ((r.fleeStay || {}).fires | 0), 0);
      if (allFires !== 0)
        problems.push('s' + data.seed + ': before-leg stay fires=' + allFires + ' expected 0 (FLEESTAY=0)');
    }
  }
  const want = (seeds || seen).slice().sort((x, y) => x - y).join(',');
  const got = seen.slice().sort((x, y) => x - y).join(',');
  if (want !== got) problems.push(dir + ': seed set mismatch got ' + got + ' want ' + want);
  return problems;
}

function run(mode, dirs) {
  const pilotB = [{ dir: dirs.pilotBefore, seeds: PILOT_SEEDS }];
  const pilotA = [{ dir: dirs.pilotAfter, seeds: PILOT_SEEDS }];
  let validity = checkLeg(dirs.pilotBefore, PILOT_SEEDS, 'before')
    .concat(checkLeg(dirs.pilotAfter, PILOT_SEEDS, 'after'));
  let before, after, judged, confirmOnly = null;
  if (mode === 'pilot') {
    before = fullLeg(pilotB, 'before'); after = fullLeg(pilotA, 'after');
    judged = judgePilot(before, after);
  } else {
    validity = validity.concat(checkLeg(dirs.confirmBefore, CONFIRM_SEEDS, 'before'))
      .concat(checkLeg(dirs.confirmAfter, CONFIRM_SEEDS, 'after'));
    before = fullLeg(pilotB.concat([{ dir: dirs.confirmBefore, seeds: CONFIRM_SEEDS }]), 'before');
    after = fullLeg(pilotA.concat([{ dir: dirs.confirmAfter, seeds: CONFIRM_SEEDS }]), 'after');
    judged = judge(before, after);
    confirmOnly = {
      before: fullLeg([{ dir: dirs.confirmBefore, seeds: CONFIRM_SEEDS }], 'before'),
      after: fullLeg([{ dir: dirs.confirmAfter, seeds: CONFIRM_SEEDS }], 'after'),
    };
  }
  return { mode, verdict: validity.length ? 'INVALID' : judged.verdict,
    bars: judged.bars, insufficient: judged.insufficient || null, validity,
    before, after, confirmOnly };
}

function selftest() {
  const assert = require('assert');
  let n = 0; const eq = (a, b, m) => { assert.strictEqual(a, b, m); n++; };
  const scope = o => Object.assign({ rows: 0, checks: 0, shapeChecks: 0,
    hopelessShapeChecks: 0, eligibleChecks: 0, narrowChecks: 0,
    eligibleRows: 0, fires: 0, fireRows: 0, voiced: 0 }, o || {});
  const corpse = o => Object.assign({ takes: 0, takeLines: 0, w4kills: 10,
    leadPlayer: 3 }, o || {});
  const voice = o => Object.assign({ voiced: 0, woundAware: 0,
    falseWoundClaims: 0, lines: [] }, o || {});
  const leg = o => Object.assign({ n: 16, kills: 12, villagesLost: 1,
    vpDeathsPer100d: 8.0, leadDeaths: 2, national: 0, wins: 14,
    wave4: 16, wave5: 4, medianSurvivalDays: 93, maxStanding: 400,
    conversion: { eligibleRows: 8, vKill: 2, vFlee: 6, vDie: 0, other: 0, killSeeds: [1], share: 0.25 },
    fireSeeds: [], corpse: corpse(), voice: voice(),
    scopes: { all: scope(), expW4: scope(), waveLt4: scope(), nonExpW4: scope() } }, o);
  const good = leg({ kills: 16, wins: 13, fireSeeds: [1, 2],
    corpse: corpse({ w4kills: 13, leadPlayer: 3 }),
    voice: voice({ voiced: 9, woundAware: 9 }),
    scopes: { all: scope({ fires: 10 }), expW4: scope({ fires: 10, fireRows: 9, narrowChecks: 12, eligibleChecks: 14 }),
      waveLt4: scope(), nonExpW4: scope() } });
  eq(judge(leg({}), good).verdict, 'GO-pending-panel-sense', 'pooled all bars pass');
  eq(judge(leg({}), leg(Object.assign({}, good, { kills: 13 }))).bars.KILLS.pass,
    false, 'expedition vKill delta +1 fails primary pooled');
  eq(judge(leg({}), leg(Object.assign({}, good,
    { corpse: corpse({ w4kills: 5, leadPlayer: 3 }) }))).bars.KILLS.pass,
    true, 'w4+ monster-death delta -5 reported only, does not fail primary');
  eq(judge(leg({}), leg(Object.assign({}, good,
    { conversion: { eligibleRows: 10, vKill: 1, vFlee: 9, vDie: 0, other: 0, killSeeds: [1], share: 0.1 } }))).bars.KILLS.pass,
    true, 'conversion share falling reported only, does not fail primary');
  eq(judge(leg({}), leg(Object.assign({}, good,
    { scopes: { all: scope({ fires: 5 }), expW4: scope({ fires: 5, narrowChecks: 9, eligibleChecks: 9 }),
      waveLt4: scope(), nonExpW4: scope() } }))).bars.MECH.pass,
    false, 'fires 5 fails mech pooled');
  const leak = leg(Object.assign({}, good, { scopes: { all: scope({ fires: 11 }),
    expW4: scope({ fires: 10, narrowChecks: 12, eligibleChecks: 14 }),
    waveLt4: scope(), nonExpW4: scope({ fires: 1 }) } }));
  eq(judge(leg({}), leak).bars.MECH.pass, false, 'non-expedition fire fails mech (scope leak)');
  const beforeFire = leg({ scopes: { all: scope({ fires: 1 }),
    expW4: scope({ fires: 1 }), waveLt4: scope(), nonExpW4: scope() } });
  eq(judge(beforeFire, good).bars.MECH.pass, false, 'before-leg fire fails mech');
  eq(judge(leg({}), leg(Object.assign({}, good, { villagesLost: 3 }))).bars.GUARD.pass,
    false, 'lost +2 fails guard pooled');
  eq(judge(leg({}), leg(Object.assign({}, good, { vpDeathsPer100d: 9.01 }))).bars.GUARD.pass,
    false, 'vp +1.01 fails guard');
  eq(judge(leg({}), leg(Object.assign({}, good,
    { corpse: corpse({ w4kills: 13, leadPlayer: 5 }) }))).bars.GUARD.pass,
    false, 'lead +2 fails guard pooled');
  eq(judge(leg({}), leg(Object.assign({}, good, { wins: 12 }))).bars.W0.pass,
    false, 'wins -2 fails W0');
  const pGood = leg({ n: 8, kills: 12, fireSeeds: [1],
    scopes: { all: scope({ fires: 4 }), expW4: scope({ fires: 4, narrowChecks: 5, eligibleChecks: 6 }),
      waveLt4: scope(), nonExpW4: scope() } });
  eq(judgePilot(leg({ n: 8 }), pGood).verdict, 'PILOT-GO-pending-sense', 'pilot pass');
  eq(judgePilot(leg({ n: 8, kills: 13 }), pGood).bars.P_KILLS.pass,
    false, 'pilot expedition vKill delta -1 fails P-KILLS');
  eq(judgePilot(leg({ n: 8, conversion: { eligibleRows: 2, vKill: 0, vFlee: 2, vDie: 0, other: 0, killSeeds: [], share: 0 } }), pGood).verdict,
    'INSUFFICIENT-DATA', 'before eligible rows <3 insufficient');
  eq(judgePilot(leg({ n: 8 }), leg(Object.assign({}, pGood,
    { scopes: { all: scope({ fires: 2 }), expW4: scope({ fires: 2, narrowChecks: 5, eligibleChecks: 6 }),
      waveLt4: scope(), nonExpW4: scope() } }))).bars.P_MECH.pass,
    false, 'pilot fires 2 fails mech');
  console.log('analyze-narrowflip-b selftest: ' + n + ' checks PASS');
  return true;
}

if (require.main === module) {
  const args = process.argv.slice(2);
  if (args.includes('--selftest')) { selftest(); }
  else {
    const mode = args.includes('pooled') ? 'pooled' : 'pilot';
    const opt = (name, dflt) => args.indexOf(name) >= 0 ? args[args.indexOf(name) + 1] : dflt;
    const dirs = {
      pilotBefore: opt('--pilot-before', path.join(EV, 'perseed-narrowflip-b-before')),
      pilotAfter: opt('--pilot-after', path.join(EV, 'perseed-narrowflip-b-after')),
      confirmBefore: opt('--confirm-before', path.join(EV, 'perseed-narrowflip-b-confirm-before')),
      confirmAfter: opt('--confirm-after', path.join(EV, 'perseed-narrowflip-b-confirm-after')),
    };
    const outFile = opt('--out', path.join(EV, mode === 'pilot' ? 'narrowflip-b-pilot.json' : 'narrowflip-b-analysis.json'));
    const res = run(mode, dirs);
    fs.writeFileSync(outFile, JSON.stringify(res, null, 2) + '\n');
    const slim = l => ({ n: l.n, killsExpW4: l.kills, w4kills: l.corpse.w4kills,
      leadPlayer: l.corpse.leadPlayer, lost: l.villagesLost, vp100: l.vpDeathsPer100d,
      expLead: l.leadDeaths, conversion: l.conversion, scopes: l.scopes,
      allyDowns: l.allyDowns, national: l.national, wins: l.wins, wave4: l.wave4,
      wave5: l.wave5, median: l.medianSurvivalDays, maxStanding: l.maxStanding,
      voice: { voiced: l.voice.voiced, woundAware: l.voice.woundAware,
        woundOpportunities: l.voice.woundOpportunities,
        falseWoundClaims: l.voice.falseWoundClaims,
        cleanWinningOnWound: l.voice.cleanWinningOnWound,
        missedWound: l.voice.missedWound, lines: l.voice.lines } });
    console.log(JSON.stringify({ mode, verdict: res.verdict, bars: res.bars,
      insufficient: res.insufficient, validity: res.validity,
      before: slim(res.before), after: slim(res.after),
      confirmOnly: res.confirmOnly ? { before: slim(res.confirmOnly.before), after: slim(res.confirmOnly.after) } : null,
      out: path.relative(REPO, outFile) }, null, 2));
    if (res.verdict === 'INVALID') process.exitCode = 2;
  }
}
module.exports = { judge, judgePilot, fullLeg, checkLeg,
  PILOT_SEEDS, CONFIRM_SEEDS, selftest };
