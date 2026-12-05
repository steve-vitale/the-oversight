// retendflip-analyze-20261205.js — pure analyzer for
// sim-retendflip-a. No game eval: reads
// perseed-retendflip-a/retendflip-{before,after}-s*.json and
// judges frozen prereg bars (evidence/2026-12-05/
// sim-retendflip-a-prereg.md), incl. pilot extension gate
// and floor audit. Usage:
// node scripts/retendflip-analyze-20261205.js [seedsCsv]
// Writes evidence/2026-12-05/retendflip-summary.json.
'use strict';
const fs = require('fs');
const path = require('path');
const REPO = path.join(__dirname, '..');
const DIR = path.join(REPO, 'evidence', '2026-12-05', 'perseed-retendflip-a');

function median(xs) {
  if (!xs.length) return null;
  const s = xs.slice().sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
}

function seedRow(out) {
  const daily = out.daily || [];
  let trustShortLinkDays = 0, seasonedSubDays = 0, nationalDays = 0;
  let maxSeasonedSubs = 0, tableOffered = false, wave4 = false, wave5 = false;
  let firstStagedDay = null;
  const seenDays = new Set();
  for (const d of daily) {
    if (seenDays.has(d.day)) continue; // final census may dup last day
    seenDays.add(d.day);
    let seasonedSubs = 0;
    for (const l of d.links || []) {
      if (!l || l.status !== 'active' || l.primary !== 'haven') continue;
      if (l.age >= 30 && (l.trust || 0) < 40) trustShortLinkDays++;
      if (l.seasoned) { seasonedSubDays++; seasonedSubs++; }
    }
    if (seasonedSubs > maxSeasonedSubs) maxSeasonedSubs = seasonedSubs;
    if (d.nationalLive) nationalDays++;
    if (d.pg && (d.pg.tableWaiting || d.pg.tableAnnounced)) tableOffered = true;
    if ((d.unlockedWave || 0) >= 4) wave4 = true;
    if ((d.unlockedWave || 0) >= 5) wave5 = true;
  }
  const stageCalls = (out.calls && out.calls.stageNationalBeat) || [];
  if (stageCalls.length) firstStagedDay = stageCalls[0].day;
  const answers = (out.calls && out.calls.answerNationalChoice) || [];
  const deaths = out.deaths || [];
  const last = daily[daily.length - 1] || {};
  return {
    seed: out.seed, leg: out.leg, gameDays: out.gameDays,
    staged: stageCalls.length > 0, firstStagedDay,
    answered: answers.length > 0,
    nationalEver: nationalDays > 0 || answers.length > 0, nationalDays,
    tableOffered, tableDone: !!out.tableDone, won: !!out.won,
    wave4, wave5, maxWave: out.maxWave, villageLost: !!out.villageLost,
    trustShortLinkDays, seasonedSubDays, maxSeasonedSubs,
    endRank: last.scaleRank || null, endLiving: last.living != null ? last.living : null,
    endPantry: last.pantryKcal != null ? last.pantryKcal : null,
    deaths: deaths.length,
    vpDeaths: deaths.filter(d => d.kind === 'villager' || d.kind === 'person').length,
    starv: deaths.filter(d => /starv/i.test(d.cause || '')).length,
    tendCalls: ((out.calls && out.calls.tendLink) || []).length,
    sat: !!out.tableDone || !!((out.sitverb && out.sitverb.sat) > 0),
    seatKind: out.sitverb ? out.sitverb.seatKind : null,
    door: out.sitverb ? out.sitverb.path : null,
    takeSeatCalls: ((out.calls && out.calls.tableTakeSeat) || []).length,
    endSeat: last.seat ? last.seat.seat : null,
    maxStanding: Math.max.apply(null, daily.map(d => d.standing || 0).concat([0])),
    retendflip: out.retendflip || null,
    errors: (out.instrumentErrors || []).length,
    youngBondsLines: (out.says || []).filter(s => /bonds are young/i.test(s.line)).length,
    driftLines: (out.says || []).filter(s => /drifting from ours|bond with .* cooling/i.test(s.line)).length,
    grainLines: (out.says || []).filter(s => /sends .* kcal of grain/i.test(s.line)).length,
  };
}

function legSummary(rows) {
  const sum = k => rows.reduce((t, r) => t + (r[k] || 0), 0);
  const cnt = k => rows.filter(r => r[k]).length;
  return {
    n: rows.length,
    staged: cnt('staged'), answered: cnt('answered'),
    nationalEver: cnt('nationalEver'), nationalDays: sum('nationalDays'),
    tableOffered: cnt('tableOffered'), tableDone: cnt('tableDone'), won: cnt('won'),
    wave4: cnt('wave4'), wave5: cnt('wave5'), villagesLost: cnt('villageLost'),
    trustShortLinkDays: sum('trustShortLinkDays'),
    seasonedSubDays: sum('seasonedSubDays'),
    deaths: sum('deaths'), vpDeaths: sum('vpDeaths'), starv: sum('starv'),
    tendCalls: sum('tendCalls'), sat: cnt('sat'),
    fullSeatEnd: rows.filter(r => r.endSeat === 'full').length,
    fullSat: rows.filter(r => r.sat && r.seatKind === 'full').length,
    lesserSat: rows.filter(r => r.sat && r.seatKind === 'lesser').length,
    doors: rows.reduce((t, r) => { if (r.door) t[r.door] = (t[r.door] || 0) + 1; return t; }, {}),
    lesserSeatEnd: rows.filter(r => r.endSeat === 'lesser').length,
    medianSurvival: median(rows.map(r => r.gameDays)),
    errors: sum('errors'),
    youngBondsLines: sum('youngBondsLines'), driftLines: sum('driftLines'),
    grainLines: sum('grainLines'),
    retendflipFired: rows.reduce((t, r) => t + ((r.retendflip && r.retendflip.fired) || 0), 0),
    retendflipSeeds: rows.filter(r => r.retendflip && r.retendflip.fired > 0).length,
    retendflipPaidKcal: rows.reduce((t, r) => t + ((r.retendflip && r.retendflip.paidKcal) || 0), 0),
    retendflipTrustGain: rows.reduce((t, r) => t + ((r.retendflip && r.retendflip.trustGain) || 0), 0),
    retendflipCandidates: rows.reduce((t, r) => t + ((r.retendflip && r.retendflip.candidates) || 0), 0),
    retendflipSkippedPantry: rows.reduce((t, r) => t + ((r.retendflip && r.retendflip.skippedPantry) || 0), 0),
    retendflipSkippedLiving: rows.reduce((t, r) => t + ((r.retendflip && r.retendflip.skippedLiving) || 0), 0),
    floorAuditOk: rows.reduce((t, r) => t + (((r.retendflip && r.retendflip.log) || []).filter(e =>
      e.pantryBefore != null && e.living != null && e.floorMin === 1500 + 2000 * e.living &&
      e.pantryBefore >= e.floorMin).length), 0),
    floorAuditTotal: rows.reduce((t, r) => t + (((r.retendflip && r.retendflip.log) || []).length), 0),
  };
}

function verdict(before, after, n) {
  const pilot = n <= 8;
  const gatePool = pilot ? 40 : 80;
  const mechFired = pilot ? 8 : 16;
  const mechSeeds = pilot ? 3 : 6;
  const meanGain = after.retendflipFired ? after.retendflipTrustGain / after.retendflipFired : 0;
  const bars = {
    gatePool: before.trustShortLinkDays >= gatePool,
    gateErrors: before.errors === 0 && after.errors === 0,
    gateBeforeOff: before.retendflipFired === 0,
    mechanismFired: after.retendflipFired >= mechFired && after.retendflipSeeds >= mechSeeds,
    mechanismGain: meanGain >= 6,
    mechanismFloor: after.floorAuditTotal === after.retendflipFired && after.floorAuditOk === after.retendflipFired,
    primary: after.trustShortLinkDays <= 0.6 * before.trustShortLinkDays,
    secondarySeasonedDays: after.seasonedSubDays >= before.seasonedSubDays,
    guardStarv: after.starv <= before.starv + (pilot ? 1 : 2),
    guardVp: after.vpDeaths <= before.vpDeaths + (pilot ? 12 : 20),
    guardLost: after.villagesLost <= before.villagesLost + 1,
    guardSat: after.sat >= before.sat - 1,
    guardWins: after.won >= before.won - 1,
    guardStaged: after.staged >= before.staged - 1,
    guardNational: after.nationalEver >= before.nationalEver - 1,
    guardSurvival: after.medianSurvival >= before.medianSurvival - 10,
  };
  bars.meanGainPerFired = Math.round(meanGain * 100) / 100;
  bars.go = Object.keys(bars).filter(k => k !== 'meanGainPerFired').every(k => bars[k]);
  return bars;
}

// Pilot extension gate (prereg §9): extend 8 -> 16 iff ALL hold.
function pilotGate(before, after) {
  const clauses = {
    errorsZero: before.errors === 0 && after.errors === 0,
    firedVisible: after.retendflipFired >= 6 && after.retendflipSeeds >= 3,
    direction: after.trustShortLinkDays <= before.trustShortLinkDays,
    stagedNotWorse: after.staged >= before.staged - 1,
    starvNotWorse: after.starv <= before.starv + 1,
    satWinsNotWorse: after.sat >= before.sat - 1 && after.won >= before.won - 1,
  };
  clauses.extend = Object.keys(clauses).every(k => clauses[k]);
  return clauses;
}

function main() {
  const seeds = process.argv[2]
    ? process.argv[2].split(',').map(s => parseInt(s.trim(), 10)).filter(Number.isFinite)
    : fs.readdirSync(DIR).filter(f => /^retendflip-before-s\d+\.json$/.test(f))
        .map(f => parseInt(f.match(/s(\d+)/)[1], 10)).sort((a, b) => a - b);
  const rows = { before: [], after: [] };
  for (const leg of ['before', 'after']) {
    for (const seed of seeds) {
      const f = path.join(DIR, 'retendflip-' + leg + '-s' + seed + '.json');
      if (!fs.existsSync(f)) { console.error('MISSING ' + f); process.exitCode = 2; continue; }
      rows[leg].push(seedRow(JSON.parse(fs.readFileSync(f, 'utf8'))));
    }
  }
  const before = legSummary(rows.before);
  const after = legSummary(rows.after);
  const bars = verdict(before, after, seeds.length);
  const summary = { seeds, before, after, bars, pilotGate: pilotGate(before, after), rows };
  const outF = path.join(REPO, 'evidence', '2026-12-05', 'retendflip-summary.json');
  fs.writeFileSync(outF, JSON.stringify(summary, null, 2) + '\n');
  for (const leg of ['before', 'after']) {
    for (const r of rows[leg]) {
      console.log(leg, r.seed, 'days', r.gameDays, 'staged', r.staged ? r.firstStagedDay : '-',
        'nat', r.nationalEver ? 1 : 0, 'tsLD', r.trustShortLinkDays, 'seasDays', r.seasonedSubDays,
        'maxSeas', r.maxSeasonedSubs, 'tendCalls', r.tendCalls,
        'retendflip', r.retendflip ? r.retendflip.fired : '-', 'vp', r.vpDeaths, 'starv', r.starv,
        'lost', r.villageLost ? 1 : 0, 'err', r.errors);
    }
    console.log(leg.toUpperCase(), JSON.stringify(leg === 'before' ? before : after));
  }
  console.log('BARS', JSON.stringify(bars));
  console.log('PILOT_GATE', JSON.stringify(summary.pilotGate));
  console.log('wrote', outF);
}
if (require.main === module) main();
module.exports = { seedRow, legSummary, verdict, pilotGate, median };
