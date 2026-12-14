// retend-analyze-20261205.js — pure analyzer for sim-retend-a.
// No game eval: reads perseed-retend-a/retend-{control,armed}-s*.json
// and judges the frozen prereg bars (evidence/2026-12-05/
// sim-retend-a-prereg.md). Usage:
//   node scripts/retend-analyze-20261205.js [seedsCsv]
// Writes evidence/2026-12-05/retend-summary.json, prints rows.
'use strict';
const fs = require('fs');
const path = require('path');
const REPO = path.join(__dirname, '..');
const DIR = path.join(REPO, 'evidence', '2026-12-05', 'perseed-retend-a');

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
    retend: out.retend || null,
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
    tendCalls: sum('tendCalls'),
    medianSurvival: median(rows.map(r => r.gameDays)),
    errors: sum('errors'),
    youngBondsLines: sum('youngBondsLines'), driftLines: sum('driftLines'),
    grainLines: sum('grainLines'),
    retendFired: rows.reduce((t, r) => t + ((r.retend && r.retend.fired) || 0), 0),
    retendSeeds: rows.filter(r => r.retend && r.retend.fired > 0).length,
    retendPaidKcal: rows.reduce((t, r) => t + ((r.retend && r.retend.paidKcal) || 0), 0),
    retendTrustGain: rows.reduce((t, r) => t + ((r.retend && r.retend.trustGain) || 0), 0),
    retendCandidates: rows.reduce((t, r) => t + ((r.retend && r.retend.candidates) || 0), 0),
    retendSkippedPantry: rows.reduce((t, r) => t + ((r.retend && r.retend.skippedPantry) || 0), 0),
    retendSkippedLiving: rows.reduce((t, r) => t + ((r.retend && r.retend.skippedLiving) || 0), 0),
  };
}

function verdict(control, armed, n) {
  const pilot = n <= 8;
  const gatePool = pilot ? 50 : 100;
  const mechFired = pilot ? 10 : 20;
  const mechSeeds = pilot ? 3 : 6;
  const meanGain = armed.retendFired ? armed.retendTrustGain / armed.retendFired : 0;
  const bars = {
    gatePool: control.trustShortLinkDays >= gatePool,
    gateErrors: control.errors === 0 && armed.errors === 0,
    mechanismFired: armed.retendFired >= mechFired && armed.retendSeeds >= mechSeeds,
    mechanismGain: meanGain >= 6,
    primary: armed.trustShortLinkDays <= 0.5 * control.trustShortLinkDays,
    secondaryStaged: armed.staged >= control.staged - 1,
    secondaryNational: armed.nationalEver >= control.nationalEver - 1,
    secondarySeasonedDays: armed.seasonedSubDays >= control.seasonedSubDays,
    guardStarv: armed.starv <= control.starv + 2,
    guardVp: armed.vpDeaths <= control.vpDeaths + 40,
    guardLost: armed.villagesLost <= control.villagesLost + 1,
    guardSurvival: armed.medianSurvival >= control.medianSurvival - 5,
  };
  bars.meanGainPerFired = Math.round(meanGain * 100) / 100;
  bars.go = Object.keys(bars).filter(k => k !== 'meanGainPerFired').every(k => bars[k]);
  return bars;
}

function main() {
  const seeds = process.argv[2]
    ? process.argv[2].split(',').map(s => parseInt(s.trim(), 10)).filter(Number.isFinite)
    : fs.readdirSync(DIR).filter(f => /^retend-control-s\d+\.json$/.test(f))
        .map(f => parseInt(f.match(/s(\d+)/)[1], 10)).sort((a, b) => a - b);
  const rows = { control: [], armed: [] };
  for (const leg of ['control', 'armed']) {
    for (const seed of seeds) {
      const f = path.join(DIR, 'retend-' + leg + '-s' + seed + '.json');
      if (!fs.existsSync(f)) { console.error('MISSING ' + f); process.exitCode = 2; continue; }
      rows[leg].push(seedRow(JSON.parse(fs.readFileSync(f, 'utf8'))));
    }
  }
  const control = legSummary(rows.control);
  const armed = legSummary(rows.armed);
  const bars = verdict(control, armed, seeds.length);
  const summary = { seeds, control, armed, bars, rows };
  const outF = path.join(REPO, 'evidence', '2026-12-05', 'retend-summary.json');
  fs.writeFileSync(outF, JSON.stringify(summary, null, 2) + '\n');
  for (const leg of ['control', 'armed']) {
    for (const r of rows[leg]) {
      console.log(leg, r.seed, 'days', r.gameDays, 'staged', r.staged ? r.firstStagedDay : '-',
        'nat', r.nationalEver ? 1 : 0, 'tsLD', r.trustShortLinkDays, 'seasDays', r.seasonedSubDays,
        'maxSeas', r.maxSeasonedSubs, 'tendCalls', r.tendCalls,
        'retend', r.retend ? r.retend.fired : '-', 'vp', r.vpDeaths, 'starv', r.starv,
        'lost', r.villageLost ? 1 : 0, 'err', r.errors);
    }
    console.log(leg.toUpperCase(), JSON.stringify(leg === 'control' ? control : armed));
  }
  console.log('BARS', JSON.stringify(bars));
  console.log('wrote', outF);
}
if (require.main === module) main();
module.exports = { seedRow, legSummary, verdict, median };
