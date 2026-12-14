// initstamp-analyze-20261211.js — paired verdict for arm
// sim-initstamp-a. Pure functions over perseed JSON;
// definitions/bars frozen in
// evidence/2026-12-11/sim-initstamp-a-prereg.md.
// No-fit day: uw>=5, faced<2, zero fit holders (no seat
// condition — trigger has none).
// Usage: node scripts/initstamp-analyze-20261211.js [seedsCsv] [outJson]
'use strict';
const path = require('path');
const fs = require('fs');

function fitHolder(h) {
  return !!(h && !h.dead && !h.sick && (h.health == null || h.health >= 70));
}
const SUCC_RE = /nobody is carrying that errand|Nobody has taken up the Producer errand|takes up the unclaimed errand/;
function summarizeSeed(j) {
  const daily = j.daily || [];
  const sitOk = (j.sitAttempts || []).find(a => a.ret && a.ret.ok) || null;
  const sitDay = sitOk ? sitOk.day : null;
  const endDay = sitDay != null ? sitDay : j.gameDays;
  let noFitRunway = 0, fitHolderDays = 0, holderDays = 0, unlockDay = null;
  const seenDays = new Set();
  for (const d of daily) {
    if (seenDays.has(d.day)) continue;
    seenDays.add(d.day);
    const w5 = d.w5 || {};
    const uw = w5.unlockedWave != null ? w5.unlockedWave : d.unlockedWave;
    if (uw >= 5 && unlockDay == null) unlockDay = d.day;
    if (d.day > endDay) continue;
    const holders = w5.holders || [];
    if (holders.length) holderDays++;
    if (holders.some(fitHolder)) fitHolderDays++;
    const faced = d.seat && d.seat.detail ? (d.seat.detail.w5 | 0) : null;
    if (uw >= 5 && faced != null && faced < 2
        && !holders.some(fitHolder)) noFitRunway++;
  }
  const facedSet = new Set();
  for (const d of daily) for (const id of ((d.w5 || {}).facedW5 || [])) facedSet.add(id);
  let facedAtSit = null;
  if (sitDay != null) {
    const rows = daily.filter(d => d.day <= sitDay);
    const last = rows[rows.length - 1];
    facedAtSit = last ? ((last.w5 || {}).facedW5 || []).length : 0;
  }
  const succLines = (j.says || []).filter(s => SUCC_RE.test(s.line || ''))
    .map(s => ({ day: s.day, line: s.line }));
  return {
    seed: j.seed, leg: j.leg, gameDays: j.gameDays, won: !!j.won,
    lost: !!j.villageLost, national: daily.some(d => d.nationalLive),
    fullEver: daily.some(d => d.seat && d.seat.seat === 'full'),
    wave5: daily.some(d => ((d.w5 || {}).unlockedWave || d.unlockedWave || 0) >= 5),
    unlockDay, sitDay, sat: !!sitOk,
    facedEver: facedSet.size, facedAtSit,
    deedMetAtSit: !!(sitOk && facedAtSit >= 2),
    holderDays, fitHolderDays, noFitRunway,
    incidence: noFitRunway >= 1,
    stamps: (j.stats && j.stats.initStamps) || 0,
    voices: (j.stats && j.stats.initVoices) || 0,
    succLines,
    starvation: (j.deaths || []).filter(d => d.cause === 'starvation').length,
    deaths: (j.deaths || []).length,
    errors: (j.instrumentErrors || []).length,
  };
}
function legSummary(rows) {
  const med = rows.map(r => r.gameDays).sort((a, b) => a - b);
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
    noFitRunway: rows.reduce((t, r) => t + r.noFitRunway, 0),
    fitHolderDays: rows.reduce((t, r) => t + r.fitHolderDays, 0),
    holderDays: rows.reduce((t, r) => t + r.holderDays, 0),
    incidenceSeeds: rows.filter(r => r.incidence).length,
    stamps: rows.reduce((t, r) => t + r.stamps, 0),
    voices: rows.reduce((t, r) => t + r.voices, 0),
    succLines: rows.reduce((t, r) => t + r.succLines.length, 0),
    errors: rows.reduce((t, r) => t + r.errors, 0),
  };
}
function verdict(controlRows, armedRows) {
  const c = legSummary(controlRows), a = legSummary(armedRows);
  const gate = c.errors === 0 && a.errors === 0 && c.n === a.n && c.n > 0;
  const insufficient = c.noFitRunway === 0;
  const primary = !insufficient && a.noFitRunway < c.noFitRunway
    && a.stamps >= 1 && c.stamps === 0;
  const guardrails = a.wins >= c.wins && a.national >= c.national
    && a.fullEver >= c.fullEver && a.facedPooled >= c.facedPooled
    && a.deedMetAtSit >= c.deedMetAtSit && a.lost <= c.lost
    && a.starvation <= c.starvation
    && a.medianGameDays >= c.medianGameDays;
  const voice = a.voices === a.stamps && a.succLines === a.stamps && c.voices === 0;
  let v = 'NO-GO';
  if (!gate) v = 'INVALID';
  else if (insufficient) v = 'INSUFFICIENT-DATA';
  else if (primary && guardrails && voice) v = 'GO';
  return { verdict: v, gate, insufficient, primary, guardrails, voice,
    control: c, armed: a };
}
if (require.main === module) {
  const seeds = (process.argv[2] || '').split(',').map(Number).filter(Boolean);
  const dir = path.join(__dirname, '..', 'evidence', '2026-12-11', 'perseed-initstamp-a');
  const load = leg => seeds.map(seed => summarizeSeed(JSON.parse(
    fs.readFileSync(path.join(dir, 'initstamp-' + leg + '-s' + seed + '.json'), 'utf8'))));
  const control = load('control'), armed = load('armed');
  const out = { seeds, controlRows: control, armedRows: armed, ...verdict(control, armed) };
  if (process.argv[3]) fs.writeFileSync(process.argv[3], JSON.stringify(out, null, 2) + '\n');
  console.log(JSON.stringify({ verdict: out.verdict, gate: out.gate,
    primary: out.primary, guardrails: out.guardrails, voice: out.voice,
    insufficient: out.insufficient, control: out.control, armed: out.armed }, null, 2));
  for (const r of armed) for (const s of r.succLines)
    console.log('INIT seed ' + r.seed + ' d' + s.day + ': ' + s.line);
}
module.exports = { summarizeSeed, legSummary, verdict, fitHolder };
