// fragilesweep-analyze-20261212.js — paired verdict for arm
// sim-fragilesweep-a (clone of firstflip analyzer). Pure functions over perseed JSON;
// definitions/bars frozen in
// evidence/2026-12-12/sim-fragilesweep-a-prereg.md.
// Fit-holder-no-contact seed-day: uw>=5, faced<2, >=1 fit
// holder, day<=sit/end, no new distinct w5 faced that day.
// Class order: timing (<=3d to sit/end) > supply (0 w5
// alive in worldMonsters) > ranging (no fit holder on
// expedition, no holder launch that day) > perception.
// Usage: node scripts/fragilesweep-analyze-20261212.js [seedsCsv] [outJson]
'use strict';
const path = require('path');
const fs = require('fs');
function fitHolder(h) {
  return !!(h && !h.dead && !h.sick && (h.health == null || h.health >= 70));
}
const WITHHELD_RE = /No blind sweep today|Hold the sweep/;
const SWEEP_RE = /blind sweep|sweep far|range far|No fresh Producer sign|No sign worth walking/;
function classifyDay(row) {
  if (row.daysToEnd != null && row.daysToEnd <= 3) return 'timing';
  if (!row.w5alive) return 'supply';
  if (!row.holderOnExped && !row.holderLaunch) return 'ranging';
  return 'perception';
}
function summarizeSeed(j) {
  const daily = j.daily || [];
  const sitOk = (j.sitAttempts || []).find(a => a.ret && a.ret.ok) || null;
  const sitDay = sitOk ? sitOk.day : null;
  const endDay = sitDay != null ? sitDay : j.gameDays;
  const holderIds = new Set();
  for (const d of daily) for (const h of ((d.w5 || {}).holders || [])) holderIds.add(h.vid);
  const holderLaunchDays = new Set();
  for (const e of (j.expeditionsEv || []))
    if (e.launched && (e.planW5seek || holderIds.has(e.vid))) holderLaunchDays.add(e.day);
  let fitHolderDays = 0, holderDays = 0, unlockDay = null;
  let firstFitDay = null, firstContactDay = null;
  const classes = { timing: 0, supply: 0, ranging: 0, perception: 0 };
  let noContactDays = 0, uw5DeedUnmetDays = 0;
  const seenDays = new Set(); let prevFaced = 0;
  const rows = daily.filter(d => { if (seenDays.has(d.day)) return false; seenDays.add(d.day); return true; })
    .sort((a, b) => a.day - b.day);
  for (const d of rows) {
    const w5 = d.w5 || {};
    const uw = w5.unlockedWave != null ? w5.unlockedWave : d.unlockedWave;
    if (uw >= 5 && unlockDay == null) unlockDay = d.day;
    const faced = (w5.facedW5 || []).length;
    const newFaced = faced > prevFaced;
    if (newFaced && firstContactDay == null && uw >= 5) firstContactDay = d.day;
    prevFaced = Math.max(prevFaced, faced);
    if (d.day > endDay) continue;
    const holders = w5.holders || [];
    if (holders.length) holderDays++;
    const fit = holders.filter(fitHolder);
    if (fit.length) { fitHolderDays++; if (firstFitDay == null && uw >= 5) firstFitDay = d.day; }
    if (uw >= 5 && faced < 2) {
      uw5DeedUnmetDays++;
      if (fit.length && !newFaced) {
        noContactDays++;
        classes[classifyDay({ daysToEnd: endDay - d.day,
          w5alive: (w5.w5alive || []).length,
          holderOnExped: fit.some(h => h.onExped),
          holderLaunch: holderLaunchDays.has(d.day) })]++;
      }
    }
  }
  const facedSet = new Set();
  for (const d of daily) for (const id of ((d.w5 || {}).facedW5 || [])) facedSet.add(id);
  let facedAtSit = null;
  if (sitDay != null) {
    const r = rows.filter(d => d.day <= sitDay);
    const last = r[r.length - 1];
    facedAtSit = last ? ((last.w5 || {}).facedW5 || []).length : 0;
  }
  const withheldLines = (j.says || []).filter(s => WITHHELD_RE.test(s.line || ''))
    .map(s => ({ day: s.day, line: s.line }));
  const sweepLines = (j.says || []).filter(s => SWEEP_RE.test(s.line || '') && !WITHHELD_RE.test(s.line || ''))
    .map(s => ({ day: s.day, line: s.line }));
  return {
    seed: j.seed, leg: j.leg, gameDays: j.gameDays, won: !!j.won,
    lost: !!j.villageLost, national: daily.some(d => d.nationalLive),
    fullEver: daily.some(d => d.seat && d.seat.seat === 'full'),
    wave5: daily.some(d => ((d.w5 || {}).unlockedWave || d.unlockedWave || 0) >= 5),
    unlockDay, sitDay, sat: !!sitOk,
    facedEver: facedSet.size, facedAtSit,
    deedMetAtSit: !!(sitOk && facedAtSit >= 2),
    holderDays, fitHolderDays, noContactDays, classes, uw5DeedUnmetDays,
    firstFitDay, firstContactDay,
    firstContactLag: (firstFitDay != null && firstContactDay != null && firstContactDay >= firstFitDay)
      ? firstContactDay - firstFitDay : null,
    sweeps: (j.stats && j.stats.firstContactSweeps) || 0,
    voices: (j.stats && j.stats.firstContactVoices) || 0,
    blocks: (j.stats && j.stats.firstContactBlocks) || 0,
    noCompanion: (j.stats && j.stats.firstContactNoCompanion) || 0,
    initStamps: (j.stats && j.stats.initStamps) || 0,
    sweepLines, withheldLines,
    withheld: (j.stats && j.stats.fragileSweepWithheld) || 0,
    withheldVoices: (j.stats && j.stats.fragileSweepVoices) || 0,
    starvation: (j.deaths || []).filter(d => d.cause === 'starvation').length,
    deaths: (j.deaths || []).length,
    // Panel definition (balance-panel deathMetrics):
    // villageDeaths = sum of row.deaths values per run,
    // verified identical to driver deaths[] length per
    // seed on predecessor pilot; personDeaths reported
    // for sense (kind person/villager only).
    villageDeaths: (j.deaths || []).length,
    personDeaths: (j.deaths || []).filter(d => d.kind === 'person' || d.kind === 'villager').length,
    errors: (j.instrumentErrors || []).length,
  };
}
function legSummary(rows) {
  const med = rows.map(r => r.gameDays).sort((a, b) => a - b);
  const classes = { timing: 0, supply: 0, ranging: 0, perception: 0 };
  for (const r of rows) for (const k of Object.keys(classes)) classes[k] += r.classes[k] || 0;
  const lags = rows.map(r => r.firstContactLag).filter(x => x != null);
  return {
    n: rows.length,
    national: rows.filter(r => r.national).length,
    fullEver: rows.filter(r => r.fullEver).length,
    wins: rows.filter(r => r.won).length,
    wave5: rows.filter(r => r.wave5).length,
    facedPooled: rows.reduce((t, r) => t + r.facedEver, 0),
    deedMetAtSit: rows.filter(r => r.deedMetAtSit).length,
    sat: rows.filter(r => r.sat).length,
    medianGameDays: med.length ? med[Math.floor(med.length / 2)] : null,
    lost: rows.filter(r => r.lost).length,
    starvation: rows.reduce((t, r) => t + r.starvation, 0),
    deaths: rows.reduce((t, r) => t + (r.deaths || 0), 0),
    villageDeaths: rows.reduce((t, r) => t + (r.villageDeaths != null ? r.villageDeaths : (r.deaths || 0)), 0),
    villageDeathsPerRun: rows.length ? +(rows.reduce((t, r) => t + (r.villageDeaths != null ? r.villageDeaths : (r.deaths || 0)), 0) / rows.length).toFixed(3) : null,
    personDeaths: rows.reduce((t, r) => t + (r.personDeaths || 0), 0),
    fitHolderDays: rows.reduce((t, r) => t + r.fitHolderDays, 0),
    noContactDays: rows.reduce((t, r) => t + r.noContactDays, 0),
    classes,
    uw5DeedUnmetSeeds: rows.filter(r => r.uw5DeedUnmetDays > 0).length,
    lagSeeds: lags.length,
    lagMean: lags.length ? +(lags.reduce((a, b) => a + b, 0) / lags.length).toFixed(2) : null,
    sweeps: rows.reduce((t, r) => t + r.sweeps, 0),
    voices: rows.reduce((t, r) => t + r.voices, 0),
    blocks: rows.reduce((t, r) => t + r.blocks, 0),
    noCompanion: rows.reduce((t, r) => t + r.noCompanion, 0),
    sweepLines: rows.reduce((t, r) => t + r.sweepLines.length, 0),
    withheld: rows.reduce((t, r) => t + (r.withheld || 0), 0),
    withheldVoices: rows.reduce((t, r) => t + (r.withheldVoices || 0), 0),
    withheldLines: rows.reduce((t, r) => t + (r.withheldLines || []).length, 0),
    errors: rows.reduce((t, r) => t + r.errors, 0),
  };
}
function verdict(controlRows, armedRows) {
  const c = legSummary(controlRows), a = legSummary(armedRows);
  const gate = c.errors === 0 && a.errors === 0 && c.n === a.n && c.n > 0;
  const insufficient = c.noContactDays === 0 && c.uw5DeedUnmetSeeds === 0;
  // Frozen fragilesweep bars (prereg 2026-12-12): restraint
  // vs UNRESTRAINED sweep (control FIRSTCONTACT=1
  // FRAGILESWEEP=0). Mechanism must bind; price cut with
  // contact retained.
  const mechanism = a.withheld > 0 && c.withheld === 0 && a.withheldVoices >= 1 && c.withheldVoices === 0;
  const primary = !insufficient
    && a.villageDeathsPerRun <= c.villageDeathsPerRun - 0.5
    && a.facedPooled >= c.facedPooled - 1
    && a.deedMetAtSit >= c.deedMetAtSit - 1;
  const guardrails = a.wins >= c.wins - 1 && a.national >= c.national - 1
    && a.fullEver >= c.fullEver - 1 && a.wave5 >= c.wave5
    && a.lost <= c.lost + 1
    && a.deaths <= c.deaths
    && a.starvation <= c.starvation
    && a.personDeaths <= c.personDeaths + 2
    && a.medianGameDays >= c.medianGameDays - 3;
  const voice = a.voices === a.sweeps && a.sweepLines === a.sweeps
    && c.voices === c.sweeps && c.sweepLines === c.sweeps
    && a.withheldLines === a.withheldVoices && c.withheldLines === 0;
  const extension = gate && mechanism && !insufficient
    && a.facedPooled >= c.facedPooled - 1
    && a.deedMetAtSit >= c.deedMetAtSit - 1
    && a.villageDeathsPerRun <= c.villageDeathsPerRun
    && guardrails;
  let v = 'NO-GO';
  if (!gate) v = 'INVALID';
  else if (insufficient) v = 'INSUFFICIENT-DATA';
  else if (primary && guardrails && voice && mechanism) v = 'GO';
  return { verdict: v, gate, insufficient, mechanism, primary, guardrails, voice, extension, control: c, armed: a };
}
if (require.main === module) {
  const seeds = (process.argv[2] || '').split(',').map(Number).filter(Boolean);
  const dir = path.join(__dirname, '..', 'evidence', '2026-12-12', 'perseed-fragilesweep-a');
  const load = leg => seeds.map(seed => summarizeSeed(JSON.parse(
    fs.readFileSync(path.join(dir, 'fragilesweep-' + leg + '-s' + seed + '.json'), 'utf8'))));
  const control = load('control'), armed = load('armed');
  const out = { seeds, controlRows: control, armedRows: armed, ...verdict(control, armed) };
  if (process.argv[3]) fs.writeFileSync(process.argv[3], JSON.stringify(out, null, 2) + '\n');
  console.log(JSON.stringify({ verdict: out.verdict, gate: out.gate,
    mechanism: out.mechanism, primary: out.primary, guardrails: out.guardrails, voice: out.voice, extension: out.extension, insufficient: out.insufficient,
    control: out.control, armed: out.armed }, null, 2));
  for (const r of armed) for (const s of r.sweepLines)
    console.log('SWEEP seed ' + r.seed + ' d' + s.day + ': ' + s.line);
  for (const r of armed) for (const s of (r.withheldLines || []))
    console.log('WITHHELD seed ' + r.seed + ' d' + s.day + ': ' + s.line);
}
module.exports = { summarizeSeed, legSummary, verdict, fitHolder, classifyDay };
