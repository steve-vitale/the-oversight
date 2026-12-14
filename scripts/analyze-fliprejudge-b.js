// analyze-fliprejudge-b.js — judge for sim-fliprejudge-b (prereg
// evidence/2026-12-05/sim-fliprejudge-b-prereg.md §5 frozen bars).
// Combined flip: CORPSEGEAR + FLEESTAY=narrow defaults ON (after leg,
// both env UNSET) vs both opted out (before leg, =0/=0), paired
// 123301-123308 pilot + 123309-123316 confirm, judged pooled 16.
// Stay scopes/conversion/vp/lost/wins/wall from analyze-narrowstay-b
// legSummary UNCHANGED; corpse takes/holder-days/corpse-days/w4+
// monster-death kills/player lead deaths read here from the same
// per-seed files (corpsegear definitions). Primary: pooled w4+
// kills delta >= +2 with mechanism + absolute guardrails.
// Usage: node scripts/analyze-fliprejudge-b.js [--selftest]
//        node scripts/analyze-fliprejudge-b.js pilot|pooled
//          [--pilot-before D] [--pilot-after D]
//          [--confirm-before D] [--confirm-after D] [--out F]
'use strict';
const fs = require('fs');
const path = require('path');
const { legSummary } = require('./analyze-narrowstay-b');

const REPO = path.join(__dirname, '..');
const EV = path.join(REPO, 'evidence', '2026-12-05');
const PILOT_SEEDS = []; for (let s = 123301; s <= 123308; s++) PILOT_SEEDS.push(s);
const CONFIRM_SEEDS = []; for (let s = 123309; s <= 123316; s++) CONFIRM_SEEDS.push(s);

const monsters = JSON.parse(fs.readFileSync(path.join(REPO, 'src/data/monsters.json'), 'utf8'));
const monList = Array.isArray(monsters) ? monsters : (monsters.monsters || []);
const waveOf = {};
for (const m of monList) if (m && m.id) waveOf[m.id] = m.wave | 0;
const items = JSON.parse(fs.readFileSync(path.join(REPO, 'src/data/items.json'), 'utf8'));
const itemList = Array.isArray(items) ? items : (items.items || []);
const tierNames = itemList.filter(d => d && d.weapon && ((d.tier || d.lootTier || 1)) > 1)
  .map(d => d.name || d.id);

// Corpsegear-definition metrics for one leg (segments of dir+seeds).
function corpseMetrics(segments) {
  const out = { takes: 0, takeLines: 0, gearLines: 0, seedsWithTakes: 0,
    holderDays: 0, corpseDays: 0, maxCorpseTier: 0, poolSeeds: 0,
    w4kills: 0, leadPlayer: 0, cadenceOk: true, truthOk: true,
    takeSamples: [], perSeed: {} };
  for (const seg of segments) {
    for (const f of fs.readdirSync(seg.dir).filter(x => x.endsWith('.json')).sort()) {
      const r = JSON.parse(fs.readFileSync(path.join(seg.dir, f), 'utf8'));
      if (seg.seeds && !seg.seeds.includes(r.seed)) continue;
      const daily = r.gearDaily || [];
      const ps = {
        takes: (r.teleTakes || []).length,
        takeLines: (r.takeLines || []).length,
        holderDays: daily.reduce((s, g) => s + (g.holdersEquipped || 0), 0),
        corpseDays: daily.reduce((s, g) => s + (g.havenCorpseTier || 0), 0),
        maxCorpseTier: Math.max(0, ...daily.map(g => g.havenCorpseTier || 0)),
        w4kills: (r.deaths || []).filter(d => d.kind === 'monster' && (waveOf[d.who] || 0) >= 4).length,
        leadPlayer: (r.deaths || []).filter(d => d.player).length,
      };
      const dayCount = {};
      for (const t of (r.teleTakes || [])) {
        dayCount[t.day] = (dayCount[t.day] || 0) + 1;
        if (dayCount[t.day] > 1) out.cadenceOk = false;
      }
      for (const l of (r.takeLines || [])) {
        const weapon = tierNames.find(nm => l.line.includes(nm)) || null;
        const speaker = String(l.line).split(': "')[0];
        if (!weapon || !speaker || /\btier\b/i.test(l.line)) out.truthOk = false;
        if (out.takeSamples.length < 40)
          out.takeSamples.push({ seed: r.seed, day: l.day, line: l.line });
      }
      out.perSeed[r.seed] = ps;
      out.takes += ps.takes; out.takeLines += ps.takeLines;
      out.gearLines += (r.gearLines || []).length;
      if (ps.takes) out.seedsWithTakes++;
      out.holderDays += ps.holderDays; out.corpseDays += ps.corpseDays;
      out.maxCorpseTier = Math.max(out.maxCorpseTier, ps.maxCorpseTier);
      if (ps.maxCorpseTier >= 1) out.poolSeeds++;
      out.w4kills += ps.w4kills; out.leadPlayer += ps.leadPlayer;
    }
  }
  return out;
}

function fullLeg(segments) {
  const leg = legSummary(segments);
  leg.corpse = corpseMetrics(segments);
  return leg;
}

function gatePass(before, after) {
  return before.scopes.waveLt4.fires === 0 && after.scopes.waveLt4.fires === 0 &&
    before.scopes.nonExpW4.fires === 0 && after.scopes.nonExpW4.fires === 0 &&
    before.scopes.all.fires === 0;
}
function vpDelta(before, after) {
  return (after.vpDeathsPer100d != null && before.vpDeathsPer100d != null)
    ? +(after.vpDeathsPer100d - before.vpDeathsPer100d).toFixed(2) : null;
}
function mechBars(before, after, minTakes, minFires) {
  return {
    rule: 'corpse takes >= ' + minTakes + ', lines=takes, before 0, <=1/seed-day, truthful lines; narrow expW4 fires >= ' + minFires + ' on >=2 seeds, narrowChecks>=fires<=eligibleChecks',
    takesBefore: before.corpse.takes, takesAfter: after.corpse.takes,
    takeLinesAfter: after.corpse.takeLines, seedsWithTakes: after.corpse.seedsWithTakes,
    cadenceOk: after.corpse.cadenceOk, truthOk: after.corpse.truthOk,
    fires: after.scopes.expW4.fires, fireRows: after.scopes.expW4.fireRows,
    fireSeeds: after.fireSeeds || [],
    narrowChecks: after.scopes.expW4.narrowChecks,
    eligibleChecks: after.scopes.expW4.eligibleChecks,
    pass: after.corpse.takes >= minTakes && after.corpse.takeLines === after.corpse.takes &&
      before.corpse.takes === 0 && before.corpse.takeLines === 0 &&
      after.corpse.cadenceOk && after.corpse.truthOk &&
      after.scopes.expW4.fires >= minFires && (after.fireSeeds || []).length >= 2 &&
      after.scopes.expW4.narrowChecks >= after.scopes.expW4.fires &&
      after.scopes.expW4.fires <= after.scopes.expW4.eligibleChecks,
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

// Pilot gate (prereg §5). Sense bar judged in evidence, not here.
function judgePilot(before, after) {
  const insufficient = before.corpse.poolSeeds < 4 || before.conversion.eligibleRows === 0;
  const bars = {
    P_MECH: mechBars(before, after, 8, 3),
    P_GATE: { rule: 'out-of-scope fires = 0 both legs AND before-leg fires = 0 everywhere',
      beforeWaveLt4: before.scopes.waveLt4.fires, afterWaveLt4: after.scopes.waveLt4.fires,
      beforeNonExpW4: before.scopes.nonExpW4.fires, afterNonExpW4: after.scopes.nonExpW4.fires,
      beforeAll: before.scopes.all.fires, pass: gatePass(before, after) },
    P_KILLS: { rule: 'PRIMARY expedition wave-4+ vKill delta >= 0 (pilot); conversion share + w4+ monster-death kills reported beside',
      expKillsBefore: before.kills, expKillsAfter: after.kills,
      expKillsDelta: after.kills - before.kills,
      eligibleBefore: before.conversion, eligibleAfter: after.conversion,
      w4Before: before.corpse.w4kills, w4After: after.corpse.w4kills,
      w4Delta: after.corpse.w4kills - before.corpse.w4kills,
      pass: (after.kills - before.kills) >= 0 },
    P_GUARD: guardBars(before, after),
  };
  const allPass = Object.keys(bars).every(k => bars[k].pass);
  return { verdict: insufficient ? 'INSUFFICIENT-DATA' : (allPass ? 'PILOT-GO-pending-sense' : 'PILOT-NO-GO'),
    insufficient: { beforePoolSeeds: before.corpse.poolSeeds,
      beforeEligibleRows: before.conversion.eligibleRows, hit: insufficient }, bars };
}

// Frozen pooled bars (prereg §5, 16 paired). Panel + sense judged in
// evidence beside these; panel communityLost bar applied there.
function judge(before, after) {
  const bars = {
    MECH: mechBars(before, after, 16, 5),
    GATE: { rule: 'out-of-scope fires = 0 both legs pooled AND before-leg fires = 0 everywhere',
      pass: gatePass(before, after) },
    KILLS: { rule: 'PRIMARY expedition wave-4+ vKill delta >= +2 pooled; conversion share + w4+ monster-death kills reported beside',
      expKillsBefore: before.kills, expKillsAfter: after.kills,
      expKillsDelta: after.kills - before.kills,
      eligibleBefore: before.conversion, eligibleAfter: after.conversion,
      w4Before: before.corpse.w4kills, w4After: after.corpse.w4kills,
      w4Delta: after.corpse.w4kills - before.corpse.w4kills,
      pass: (after.kills - before.kills) >= 2 },
    GUARD: guardBars(before, after),
    W0: { rule: 'wins delta >= -1 pooled; national/wave5/median reported',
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
  const wantEnv = leg === 'before' ? '0' : null; // after = both unset (default-on)
  const seen = [];
  for (const f of fs.readdirSync(dir).filter(x => x.endsWith('.json')).sort()) {
    const data = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
    if (seeds && !seeds.includes(data.seed)) continue;
    seen.push(data.seed);
    if (data.arm !== 'fliprejudge-b') problems.push('s' + data.seed + ': arm=' + data.arm);
    if ((data.fleestayEnv != null ? data.fleestayEnv : null) !== wantEnv)
      problems.push('s' + data.seed + ': fleestayEnv=' + JSON.stringify(data.fleestayEnv) + ' expected ' + JSON.stringify(wantEnv));
    if ((data.corpsegearEnv != null ? data.corpsegearEnv : null) !== wantEnv)
      problems.push('s' + data.seed + ': corpsegearEnv=' + JSON.stringify(data.corpsegearEnv) + ' expected ' + JSON.stringify(wantEnv));
    if (data.grantvoiceEnv !== '0') problems.push('s' + data.seed + ': grantvoiceEnv=' + JSON.stringify(data.grantvoiceEnv));
    if (data.leadshieldEnv !== '0') problems.push('s' + data.seed + ': leadshieldEnv=' + JSON.stringify(data.leadshieldEnv));
    if (data.gearaccessEnv !== '1') problems.push('s' + data.seed + ': gearaccessEnv=' + JSON.stringify(data.gearaccessEnv));
    if (data.holderlaunchEnv !== '1') problems.push('s' + data.seed + ': holderlaunchEnv=' + JSON.stringify(data.holderlaunchEnv));
    if (data.courtAnswerEnv != null) problems.push('s' + data.seed + ': courtAnswerEnv=' + JSON.stringify(data.courtAnswerEnv));
    if (data.counterAnswerEnv != null) problems.push('s' + data.seed + ': counterAnswerEnv=' + JSON.stringify(data.counterAnswerEnv));
    if (data.sitverbEnv != null) problems.push('s' + data.seed + ': sitverbEnv=' + JSON.stringify(data.sitverbEnv));
    if (data.gearvoiceEnv != null) problems.push('s' + data.seed + ': gearvoiceEnv=' + JSON.stringify(data.gearvoiceEnv));
    if (data.champrestraintEnv === '1') problems.push('s' + data.seed + ': CHAMPRESTRAINT on');
    if (!Array.isArray(data.teleTakes) || !Array.isArray(data.takeLines))
      problems.push('s' + data.seed + ': corpse-take recorders missing');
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
    }
    const w4Fires = (data.w4dmgFights || []).reduce((a, r) => a + ((r.fleeStay || {}).fires | 0), 0);
    if (expFires !== w4Fires)
      problems.push('s' + data.seed + ': expW4 fires allFights=' + expFires + ' w4dmgFights=' + w4Fires);
    if (leg === 'after' && expNarrow < expFires)
      problems.push('s' + data.seed + ': after-leg narrowChecks=' + expNarrow + ' < fires=' + expFires);
    if (leg === 'after' && expEligible < expFires)
      problems.push('s' + data.seed + ': after-leg eligibleChecks=' + expEligible + ' < fires=' + expFires);
    if (leg === 'before' && expFires !== 0)
      problems.push('s' + data.seed + ': before-leg fires=' + expFires);
    if (leg === 'before' && (data.teleTakes || []).length !== 0)
      problems.push('s' + data.seed + ': before-leg takes=' + (data.teleTakes || []).length);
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
    before = fullLeg(pilotB); after = fullLeg(pilotA);
    judged = judgePilot(before, after);
  } else {
    validity = validity.concat(checkLeg(dirs.confirmBefore, CONFIRM_SEEDS, 'before'))
      .concat(checkLeg(dirs.confirmAfter, CONFIRM_SEEDS, 'after'));
    before = fullLeg(pilotB.concat([{ dir: dirs.confirmBefore, seeds: CONFIRM_SEEDS }]));
    after = fullLeg(pilotA.concat([{ dir: dirs.confirmAfter, seeds: CONFIRM_SEEDS }]));
    judged = judge(before, after);
    confirmOnly = {
      before: fullLeg([{ dir: dirs.confirmBefore, seeds: CONFIRM_SEEDS }]),
      after: fullLeg([{ dir: dirs.confirmAfter, seeds: CONFIRM_SEEDS }]),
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
  const corpse = o => Object.assign({ takes: 0, takeLines: 0, gearLines: 0,
    seedsWithTakes: 0, holderDays: 0, corpseDays: 0, maxCorpseTier: 0,
    poolSeeds: 8, w4kills: 10, leadPlayer: 3, cadenceOk: true,
    truthOk: true, takeSamples: [], perSeed: {} }, o || {});
  const leg = o => Object.assign({ n: 16, kills: 12, villagesLost: 1,
    vpDeathsPer100d: 8.0, leadDeaths: 2, national: 0, wins: 14,
    wave4: 16, wave5: 4, medianSurvivalDays: 93, maxStanding: 400,
    conversion: { eligibleRows: 8, vKill: 2, vFlee: 6, vDie: 0, other: 0, killSeeds: [1], share: 0.25 },
    fireSeeds: [], corpse: corpse(),
    scopes: { all: scope(), expW4: scope(), waveLt4: scope(), nonExpW4: scope() } }, o);
  const good = leg({ kills: 16, wins: 13, fireSeeds: [1, 2, 3],
    corpse: corpse({ takes: 30, takeLines: 30, seedsWithTakes: 14, w4kills: 13, leadPlayer: 3 }),
    scopes: { all: scope({ fires: 20 }), expW4: scope({ fires: 20, fireRows: 9, narrowChecks: 20, eligibleChecks: 26 }),
      waveLt4: scope(), nonExpW4: scope() } });
  eq(judge(leg({}), good).verdict, 'GO-pending-panel-sense', 'pooled all bars pass');
  eq(judge(leg({}), leg(Object.assign({}, good, { kills: 13 }))).bars.KILLS.pass,
    false, 'expedition vKill delta +1 fails primary pooled');
  eq(judge(leg({}), leg(Object.assign({}, good,
    { corpse: corpse({ takes: 30, takeLines: 30, w4kills: 5, leadPlayer: 3 }) }))).bars.KILLS.pass,
    true, 'w4+ monster-death delta -5 reported only, does not fail corrected primary');
  eq(judge(leg({}), leg(Object.assign({}, good,
    { corpse: corpse({ takes: 15, takeLines: 15, w4kills: 13, leadPlayer: 3 }) }))).bars.MECH.pass,
    false, 'takes 15 fails mech pooled');
  eq(judge(leg({}), leg(Object.assign({}, good, { villagesLost: 3 }))).bars.GUARD.pass,
    false, 'lost +2 fails guard pooled');
  eq(judge(leg({}), leg(Object.assign({}, good, { vpDeathsPer100d: 9.01 }))).bars.GUARD.pass,
    false, 'vp +1.01 fails guard');
  eq(judge(leg({}), leg(Object.assign({}, good, { wins: 12 }))).bars.W0.pass,
    false, 'wins -2 fails W0');
  const gateBad = leg(Object.assign({}, good, { scopes: { all: scope({ fires: 21 }),
    expW4: scope({ fires: 20, narrowChecks: 20, eligibleChecks: 26 }),
    waveLt4: scope(), nonExpW4: scope({ fires: 1 }) } }));
  eq(judge(leg({}), gateBad).bars.GATE.pass, false, 'non-expedition fire fails gate');
  const pGood = leg({ n: 8, fireSeeds: [1, 2],
    corpse: corpse({ takes: 9, takeLines: 9, w4kills: 10, leadPlayer: 3 }),
    scopes: { all: scope({ fires: 4 }), expW4: scope({ fires: 4, narrowChecks: 4, eligibleChecks: 6 }),
      waveLt4: scope(), nonExpW4: scope() } });
  eq(judgePilot(leg({ n: 8 }), pGood).verdict, 'PILOT-GO-pending-sense', 'pilot pass');
  eq(judgePilot(leg({ n: 8, kills: 13 }), pGood).bars.P_KILLS.pass,
    false, 'pilot expedition vKill delta -1 fails P-KILLS');
  eq(judgePilot(leg({ n: 8, corpse: corpse({ poolSeeds: 3 }) }), pGood).verdict,
    'INSUFFICIENT-DATA', 'pool staged <4/8 insufficient');
  eq(judgePilot(leg({ n: 8 }), leg(Object.assign({}, pGood,
    { corpse: corpse({ takes: 7, takeLines: 7, w4kills: 10, leadPlayer: 3 }) }))).bars.P_MECH.pass,
    false, 'pilot takes 7 fails mech');
  console.log('analyze-fliprejudge-b selftest: ' + n + ' checks PASS');
  return true;
}

if (require.main === module) {
  const args = process.argv.slice(2);
  if (args.includes('--selftest')) { selftest(); }
  else {
    const mode = args.includes('pooled') ? 'pooled' : 'pilot';
    const opt = (name, dflt) => args.indexOf(name) >= 0 ? args[args.indexOf(name) + 1] : dflt;
    const dirs = {
      pilotBefore: opt('--pilot-before', path.join(EV, 'perseed-fliprejudge-b-before')),
      pilotAfter: opt('--pilot-after', path.join(EV, 'perseed-fliprejudge-b-after')),
      confirmBefore: opt('--confirm-before', path.join(EV, 'perseed-fliprejudge-b-confirm-before')),
      confirmAfter: opt('--confirm-after', path.join(EV, 'perseed-fliprejudge-b-confirm-after')),
    };
    const outFile = opt('--out', path.join(EV, mode === 'pilot' ? 'fliprejudge-b-pilot.json' : 'fliprejudge-b-compare.json'));
    const res = run(mode, dirs);
    fs.writeFileSync(outFile, JSON.stringify(res, null, 2) + '\n');
    const slim = l => ({ n: l.n, killsExpW4: l.kills, w4kills: l.corpse.w4kills,
      takes: l.corpse.takes, takeLines: l.corpse.takeLines,
      holderDays: l.corpse.holderDays, corpseDays: l.corpse.corpseDays,
      poolSeeds: l.corpse.poolSeeds, leadPlayer: l.corpse.leadPlayer,
      lost: l.villagesLost, vp100: l.vpDeathsPer100d, expLead: l.leadDeaths,
      conversion: l.conversion, scopes: l.scopes, allyDowns: l.allyDowns,
      national: l.national, wins: l.wins, wave4: l.wave4, wave5: l.wave5,
      median: l.medianSurvivalDays, maxStanding: l.maxStanding });
    console.log(JSON.stringify({ mode, verdict: res.verdict, bars: res.bars,
      insufficient: res.insufficient, validity: res.validity,
      before: slim(res.before), after: slim(res.after),
      confirmOnly: res.confirmOnly ? { before: slim(res.confirmOnly.before), after: slim(res.confirmOnly.after) } : null,
      out: path.relative(REPO, outFile) }, null, 2));
    if (res.verdict === 'INVALID') process.exitCode = 2;
  }
}
module.exports = { judge, judgePilot, fullLeg, corpseMetrics, checkLeg,
  PILOT_SEEDS, CONFIRM_SEEDS, selftest };
