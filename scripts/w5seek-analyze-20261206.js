// w5seek-analyze-20261206.js — verdict vs prereg bars
// (arm sim-w5seek-a). Reads perseed-w5seek-a/w5seek-<leg>-s*.json.
// Usage: node scripts/w5seek-analyze-20261206.js [seedsCsv]
'use strict';
const path = require('path');
const fs = require('fs');
const { classifySeed, summarize } = require('./w5contact-analyze-20261206');
const SEEDS = Array.from({ length: 16 }, (_, i) => 173101 + i);
const VOICE_RE = /two different Producers/;

function seekMetrics(j) {
  const daily = j.daily || [];
  const offer = daily.find(d => d.seat && d.seat.seat !== 'none') || null;
  const sitOk = (j.sitAttempts || []).find(a => a.ret && a.ret.ok) || null;
  const offerDay = offer ? offer.day : null;
  const endDay = sitOk ? sitOk.day : (j.gameDays || 0);
  const inWin = day => offerDay != null && day != null && day >= offerDay && day <= endDay;
  const winDaily = daily.filter(d => inWin(d.day));
  const holderDays = winDaily.reduce((t, d) =>
    t + ((d.w5 && d.w5.plans) || []).filter(p => (p.needWave | 0) >= 5 || p.targetWave === 5).length, 0);
  const w5seekHolderDays = winDaily.reduce((t, d) =>
    t + ((d.w5 && d.w5.plans) || []).filter(p => p.w5seek).length, 0);
  const launches = (j.expeditionsEv || []).filter(e => e.launched && inWin(e.day));
  const directed = launches.filter(e => (e.planNeedWave | 0) >= 5 || e.planTargetWave === 5);
  const incidental = launches.filter(e => e.monsterWaveAtTarget === 5 &&
    !((e.planNeedWave | 0) >= 5 || e.planTargetWave === 5));
  const voice = (j.says || []).filter(s => VOICE_RE.test(s.line || ''));
  // voice truthfulness: named faced count vs census faced that day
  const voiceAudit = voice.map(s => {
    const m = /faced none|None so far/.test(s.line) ? 0 :
      /One Producer faced|faced one of/.test(s.line) ? 1 : null;
    const dayRow = daily.filter(d => d.day <= s.day).pop();
    const facedThen = dayRow && dayRow.w5 ? (dayRow.w5.facedW5 || []).length : null;
    return { day: s.day, line: s.line, named: m, facedThen,
      ok: m != null && facedThen != null && Math.abs(m - facedThen) <= 0 };
  });
  const gateW5 = (j.gateEv || []).filter(e => e.wave === 5 && inWin(e.day));
  const unlockDay = (daily.find(d => d.w5 && (d.w5.unlockedWave | 0) >= 5) || {}).day;
  const lesserPriced = daily.some(d => d.seat && d.seat.seat !== 'none');
  const eligible = unlockDay != null && unlockDay <= endDay && lesserPriced;
  const facedEnd = (() => {
    const sitPrice = sitOk ? sitOk.before : null;
    if (sitPrice && sitPrice.deed) return sitPrice.deed.w[4] | 0;
    const last = daily[daily.length - 1];
    return last && last.w5 ? (last.w5.facedW5 || []).length : 0;
  })();
  return { offerDay, endDay, holderDays, w5seekHolderDays,
    launches: launches.length, directed: directed.length,
    incidental: incidental.length, voice: voiceAudit,
    gateSeek: gateW5.filter(e => e.ret === 'seek').length,
    gateW5seek: gateW5.filter(e => e.reason === 'w5seek').length,
    gateAvoid: gateW5.filter(e => e.ret === 'avoid').length,
    unlockDay: unlockDay != null ? unlockDay : null, eligible, facedEnd,
    retargeted: w5seekHolderDays > 0 };
}
function rowsFor(leg, seeds, dir) {
  return seeds.map(seed => {
    const j = JSON.parse(fs.readFileSync(
      path.join(dir, 'w5seek-' + leg + '-s' + seed + '.json'), 'utf8'));
    const r = classifySeed(j);
    return Object.assign({}, r, { leg, seek: seekMetrics(j),
      says: undefined, sitPrice: undefined });
  });
}
function legSummary(rows) {
  const s = summarize(rows);
  const sum = f => rows.reduce((t, r) => t + f(r), 0);
  return Object.assign({}, s, {
    eligible: rows.filter(r => r.seek.eligible).length,
    holderDays: sum(r => r.seek.holderDays),
    w5seekHolderDays: sum(r => r.seek.w5seekHolderDays),
    directed: sum(r => r.seek.directed),
    incidental: sum(r => r.seek.incidental),
    launches: sum(r => r.seek.launches),
    facedPooled: sum(r => r.seek.facedEnd),
    deedMet: rows.filter(r => r.satEver && r.seek.facedEnd >= 2).length,
    voiceLines: sum(r => r.seek.voice.length),
    voiceTruthful: sum(r => r.seek.voice.filter(v => v.ok).length),
    voiceSeeds: rows.filter(r => r.seek.voice.length > 0).length,
    retargetSeeds: rows.filter(r => r.seek.retargeted).length,
    gateSeek: sum(r => r.seek.gateSeek),
    gateW5seek: sum(r => r.seek.gateW5seek),
    gateAvoid: sum(r => r.seek.gateAvoid),
  });
}
function verdict(control, armed) {
  const c = legSummary(control), a = legSummary(armed);
  const n = armed.length, full = n >= 16, half = full ? 1 : 0.5;
  const eligible = Math.max(c.eligible, a.eligible);
  const gate = c.errors === 0 && a.errors === 0 &&
    c.sat >= (full ? 8 : 4) && eligible >= (full ? 8 : 4);
  const insufficient = eligible < (full ? 8 : 4);
  const primarySeek = a.directed >= 16 * half && a.holderDays >= 80 * half &&
    a.directed > c.directed;
  const primaryFaced = a.facedPooled >= c.facedPooled + 4 * half &&
    a.deedMet >= c.deedMet + 2 * half;
  const voiceEligibleSeeds = armed.filter(r => r.seek.eligible && r.seek.retargeted).length;
  const voice = a.voiceTruthful === a.voiceLines && c.voiceLines === 0 &&
    armed.every(r => r.seek.voice.length <= 2) &&
    (voiceEligibleSeeds === 0 || a.voiceSeeds >= Math.ceil(0.8 * voiceEligibleSeeds));
  const identity = c.w5seekHolderDays === 0 && c.voiceLines === 0;
  const guardrails = a.sat >= c.sat - 1 && a.wins >= c.wins - 1 &&
    a.villageLost <= c.villageLost + 1 && a.starv <= c.starv + 4 &&
    a.vpDeaths <= c.vpDeaths + 16 * half;
  const go = gate && primarySeek && primaryFaced && voice && identity && guardrails;
  return { n, full, control: c, armed: a, eligible, gate, insufficient,
    primarySeek, primaryFaced, voice, voiceEligibleSeeds, identity,
    guardrails, go };
}
function pilotGate(control, armed) {
  const v = verdict(control, armed);
  const extend = v.control.errors === 0 && v.armed.errors === 0 &&
    v.control.sat >= 4 && v.eligible >= 4 && v.armed.holderDays > 0 &&
    v.armed.facedPooled >= v.control.facedPooled &&
    v.armed.sat >= v.control.sat - 1 &&
    v.armed.villageLost <= v.control.villageLost + 1;
  return Object.assign({}, v, { extend });
}
if (require.main === module) {
  const seeds = process.argv[2] ? process.argv[2].split(',').map(Number) : SEEDS;
  const dir = path.join(__dirname, '..', 'evidence', '2026-12-06', 'perseed-w5seek-a');
  const control = rowsFor('control', seeds, dir);
  const armed = rowsFor('armed', seeds, dir);
  const v = verdict(control, armed);
  const pilot = seeds.length > 8
    ? pilotGate(control.slice(0, 8), armed.slice(0, 8)) : pilotGate(control, armed);
  const out = { pilot, verdict: v, controlRows: control, armedRows: armed };
  const outName = seeds.length <= 8 ? 'w5seek-pilot-summary.json' : 'w5seek-summary.json';
  fs.writeFileSync(path.join(__dirname, '..', 'evidence', '2026-12-06', outName),
    JSON.stringify(out, null, 2) + '\n');
  console.log(JSON.stringify({ pilotExtend: pilot.extend, verdict: v }, null, 2));
  for (const leg of ['control', 'armed'])
    for (const r of (leg === 'control' ? control : armed))
      console.log(leg, r.seed, 'sat', r.seatKind, 'd' + r.sitDay, 'offer d' + r.offerDay,
        'unlock d' + r.seek.unlockDay, 'elig', r.seek.eligible,
        'faced', r.seek.facedEnd, 'holderDays', r.seek.holderDays,
        'directed', r.seek.directed, '/', r.seek.launches,
        'gateSeek', r.seek.gateSeek, 'w5seekGate', r.seek.gateW5seek,
        'voice', r.seek.voice.length, 'won', r.won, 'lost', r.villageLost, 'err', r.errors);
  for (const r of armed) for (const s of r.seek.voice)
    console.log('VOICE', r.seed, 'd' + s.day, 'ok', s.ok, '|', s.line);
}
module.exports = { seekMetrics, legSummary, verdict, pilotGate, SEEDS, VOICE_RE };
