// analyze-flipproof-b.js — judge for sim-flipproof-b pilot corpus
// (prereg sim-flipproof-b-prereg.md §3). Clone-adapted from
// analyze-corpseflip-b.js; bars replaced with the frozen C-MECH
// (defaults behave: default-leg takes >0 lines=takes <=1/day,
// control takes 0, stay fires 0 both legs) + C-WALL descriptive
// (national/table/wins/wave5/median/lost/maxStanding both legs —
// reported, NOT a flip re-price). Pilot 125401-125408 only.
// Usage: node scripts/analyze-flipproof-b.js [--selftest|pilot]
'use strict';
const fs = require('fs');
const path = require('path');
const { legSummary } = require('./analyze-narrowstay-b');

const REPO = path.join(__dirname, '..');
const EV = path.join(REPO, 'evidence', '2026-12-05');
const PILOT_SEEDS = []; for (let s = 125401; s <= 125408; s++) PILOT_SEEDS.push(s);
const CONFIRM_SEEDS = []; for (let s = 125409; s <= 125416; s++) CONFIRM_SEEDS.push(s);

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

function vpDelta(before, after) {
  return (after.vpDeathsPer100d != null && before.vpDeathsPer100d != null)
    ? +(after.vpDeathsPer100d - before.vpDeathsPer100d).toFixed(2) : null;
}
function mechBars(before, after, minTakes) {
  return {
    rule: 'C-MECH default-leg corpse takes >0 (target >=8 reported), lines=takes, control 0, <=1/seed-day, truthful lines; stay fires 0 both legs (FLEESTAY unset default OFF / control =0)',
    takesBefore: before.corpse.takes, takesAfter: after.corpse.takes,
    takeLinesAfter: after.corpse.takeLines, seedsWithTakes: after.corpse.seedsWithTakes,
    cadenceOk: after.corpse.cadenceOk, truthOk: after.corpse.truthOk,
    holderDaysBefore: before.corpse.holderDays, holderDaysAfter: after.corpse.holderDays,
    holderDaysDelta: after.corpse.holderDays - before.corpse.holderDays,
    corpseDaysBefore: before.corpse.corpseDays, corpseDaysAfter: after.corpse.corpseDays,
    corpseDaysDelta: after.corpse.corpseDays - before.corpse.corpseDays,
    stayFiresBefore: before.scopes.all.fires, stayFiresAfter: after.scopes.all.fires,
    pass: after.corpse.takes >= minTakes && after.corpse.takeLines === after.corpse.takes &&
      before.corpse.takes === 0 && before.corpse.takeLines === 0 &&
      after.corpse.cadenceOk && after.corpse.truthOk &&
      before.scopes.all.fires === 0 && after.scopes.all.fires === 0,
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

// Frozen pilot bars (prereg §3). Sense/panel judged in evidence.
function judgePilot(before, after) {
  const bars = {
    C_MECH: mechBars(before, after, 1),
    C_WALL: { rule: 'descriptive only: national/table/wins/wave5/median/lost/maxStanding both legs',
      nationalBefore: before.national, nationalAfter: after.national, table: null,
      winsBefore: before.wins, winsAfter: after.wins,
      wave4Before: before.wave4, wave4After: after.wave4,
      wave5Before: before.wave5, wave5After: after.wave5,
      medianBefore: before.medianSurvivalDays, medianAfter: after.medianSurvivalDays,
      lostBefore: before.villagesLost, lostAfter: after.villagesLost,
      maxStandingBefore: before.maxStanding, maxStandingAfter: after.maxStanding,
      expKillsBefore: before.kills, expKillsAfter: after.kills,
      leadBefore: before.corpse.leadPlayer, leadAfter: after.corpse.leadPlayer,
      vpBefore: before.vpDeathsPer100d, vpAfter: after.vpDeathsPer100d,
      pass: true },
  };
  bars.C_MECH.targetTakes8 = after.corpse.takes >= 8;
  return { verdict: bars.C_MECH.pass ? 'PILOT-GO-pending-sense' : 'PILOT-NO-GO',
    insufficient: null, bars };
}
function judge(before, after) { return judgePilot(before, after); }

function checkLeg(dir, seeds, leg) {
  const problems = [];
  if (!fs.existsSync(dir)) return [dir + ': missing dir'];
  const wantEnv = leg === 'before' ? '0' : null; // both levers: before/control =0, after/default unset
  const seen = [];
  for (const f of fs.readdirSync(dir).filter(x => x.endsWith('.json')).sort()) {
    const data = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
    if (seeds && !seeds.includes(data.seed)) continue;
    seen.push(data.seed);
    if (data.arm !== 'flipproof-b') problems.push('s' + data.seed + ': arm=' + data.arm);
    if ((data.fleestayEnv != null ? data.fleestayEnv : null) !== wantEnv)
      problems.push('s' + data.seed + ': fleestayEnv=' + JSON.stringify(data.fleestayEnv) + ' expected ' + JSON.stringify(wantEnv));
    if ((data.corpsegearEnv != null ? data.corpsegearEnv : null) !== wantEnv)
      problems.push('s' + data.seed + ': corpsegearEnv=' + JSON.stringify(data.corpsegearEnv) + ' expected ' + JSON.stringify(wantEnv));
    if (data.grantvoiceEnv != null) problems.push('s' + data.seed + ': grantvoiceEnv=' + JSON.stringify(data.grantvoiceEnv) + ' expected null (unset default-ON)');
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
    const allFires = (data.allFights || []).reduce((a, r) => a + ((r.fleeStay || {}).fires | 0), 0);
    if (allFires !== 0)
      problems.push('s' + data.seed + ': stay fires=' + allFires + ' expected 0 (FLEESTAY default OFF / control =0)');
    if (expFires !== 0)
      problems.push('s' + data.seed + ': expW4 stay fires=' + expFires + ' expected 0');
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
  const leg = o => Object.assign({ n: 8, kills: 12, villagesLost: 1,
    vpDeathsPer100d: 8.0, leadDeaths: 2, national: 0, wins: 7,
    wave4: 8, wave5: 4, medianSurvivalDays: 93, maxStanding: 400,
    conversion: { eligibleRows: 8, vKill: 2, vFlee: 6, vDie: 0, other: 0, killSeeds: [1], share: 0.25 },
    fireSeeds: [], corpse: corpse(),
    scopes: { all: scope(), expW4: scope(), waveLt4: scope(), nonExpW4: scope() } }, o);
  const good = leg({ corpse: corpse({ takes: 9, takeLines: 9, seedsWithTakes: 6 }) });
  eq(judgePilot(leg({}), good).verdict, 'PILOT-GO-pending-sense', 'C-MECH pass verdict');
  eq(judgePilot(leg({}), good).bars.C_MECH.targetTakes8, true, 'target >=8 met at 9');
  eq(judgePilot(leg({}), leg({ corpse: corpse({ takes: 3, takeLines: 3 }) })).bars.C_MECH.pass,
    true, 'takes 3 passes frozen >0 bar');
  eq(judgePilot(leg({}), leg({ corpse: corpse({ takes: 3, takeLines: 3 }) })).bars.C_MECH.targetTakes8,
    false, 'takes 3 misses descriptive target');
  eq(judgePilot(leg({}), leg({})).bars.C_MECH.pass, false, 'zero default takes fails');
  eq(judgePilot(leg({ corpse: corpse({ takes: 1, takeLines: 1 }) }), good).bars.C_MECH.pass,
    false, 'control take fails');
  eq(judgePilot(leg({}), leg({ corpse: corpse({ takes: 9, takeLines: 8 }) })).bars.C_MECH.pass,
    false, 'lines != takes fails');
  const gateBad = leg({ corpse: corpse({ takes: 9, takeLines: 9 }),
    scopes: { all: scope({ fires: 1 }), expW4: scope({ fires: 1 }),
      waveLt4: scope(), nonExpW4: scope() } });
  eq(judgePilot(leg({}), gateBad).bars.C_MECH.pass, false, 'any stay fire fails (default OFF)');
  eq(judgePilot(leg({}), leg({ wins: 0, villagesLost: 8, corpse: corpse({ takes: 9, takeLines: 9 }) })).verdict,
    'PILOT-GO-pending-sense', 'wall descriptive: bad wall does not re-price flip');
  console.log('analyze-flipproof-b selftest: ' + n + ' checks PASS');
  return true;
}

if (require.main === module) {
  const args = process.argv.slice(2);
  if (args.includes('--selftest')) { selftest(); }
  else {
    const mode = args.includes('pooled') ? 'pooled' : 'pilot';
    const opt = (name, dflt) => args.indexOf(name) >= 0 ? args[args.indexOf(name) + 1] : dflt;
    const dirs = {
      pilotBefore: opt('--pilot-before', path.join(EV, 'perseed-flipproof-b-before')),
      pilotAfter: opt('--pilot-after', path.join(EV, 'perseed-flipproof-b-after')),
      confirmBefore: opt('--confirm-before', path.join(EV, 'perseed-flipproof-b-confirm-before')),
      confirmAfter: opt('--confirm-after', path.join(EV, 'perseed-flipproof-b-confirm-after')),
    };
    const outFile = opt('--out', path.join(EV, mode === 'pilot' ? 'flipproof-b-pilot.json' : 'flipproof-b-compare.json'));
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
