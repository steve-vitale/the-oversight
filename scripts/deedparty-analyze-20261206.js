// deedparty-analyze-20261206.js — verdict vs prereg bars
// (arm sim-deedparty-a). Reads perseed-deedparty-a/
// deedparty-<leg>-s*.json. Clone lineage: w5seek-analyze
// seekMetrics + w5contact classify/summarize.
// Usage: node scripts/deedparty-analyze-20261206.js [seedsCsv]
'use strict';
const path = require('path');
const fs = require('fs');
const { classifySeed, summarize } = require('./w5contact-analyze-20261206');
const { seekMetrics } = require('./w5seek-analyze-20261206');
const SEEDS = Array.from({ length: 16 }, (_, i) => 178101 + i);
const ASK_RE = /Walk with me|beside me when a Producer|be seen by one with me/;

function deedMetrics(j) {
  const seek = seekMetrics(j);
  const daily = j.daily || [];
  const offer = daily.find(d => d.seat && d.seat.seat !== 'none') || null;
  const sitOk = (j.sitAttempts || []).find(a => a.ret && a.ret.ok) || null;
  const offerDay = offer ? offer.day : null;
  const endDay = sitOk ? sitOk.day : (j.gameDays || 0);
  const inWin = day => offerDay != null && day != null && day >= offerDay && day <= endDay;
  const winDaily = daily.filter(d => inWin(d.day));
  const partyStageDays = winDaily.reduce((t, d) =>
    t + ((d.w5 && d.w5.plans) || []).filter(p => p.w5seek && p.stage === 'party').length, 0);
  const huntStageDays = winDaily.reduce((t, d) =>
    t + ((d.w5 && d.w5.plans) || []).filter(p => p.w5seek && p.stage === 'hunt').length, 0);
  const ask = (j.says || []).filter(s => ASK_RE.test(s.line || ''))
    .map(s => ({ day: s.day, line: s.line }));
  const askPerDay = {};
  for (const a of ask) askPerDay[a.day] = (askPerDay[a.day] || 0) + 1;
  const st = j.stats || {};
  return Object.assign({}, seek, { partyStageDays, huntStageDays, ask,
    askMaxPerDay: Math.max(0, ...Object.values(askPerDay)),
    dpLaunches: st.deedpartyLaunches || 0,
    dpWidened: st.deedpartyWidened || 0,
    dpFallbacks: st.deedpartyFallbacks || 0,
    dpVoices: st.deedpartyVoices || 0 });
}
function rowsFor(leg, seeds, dir) {
  return seeds.map(seed => {
    const j = JSON.parse(fs.readFileSync(
      path.join(dir, 'deedparty-' + leg + '-s' + seed + '.json'), 'utf8'));
    const r = classifySeed(j);
    return Object.assign({}, r, { leg, seek: deedMetrics(j),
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
    partyStageDays: sum(r => r.seek.partyStageDays),
    huntStageDays: sum(r => r.seek.huntStageDays),
    directed: sum(r => r.seek.directed),
    directedSeeds: rows.filter(r => r.seek.directed >= 1).length,
    incidental: sum(r => r.seek.incidental),
    launches: sum(r => r.seek.launches),
    facedPooled: sum(r => r.seek.facedEnd),
    deedMet: rows.filter(r => r.satEver && r.seek.facedEnd >= 2).length,
    voiceLines: sum(r => r.seek.voice.length),
    askLines: sum(r => r.seek.ask.length),
    askMaxPerDay: Math.max(0, ...rows.map(r => r.seek.askMaxPerDay)),
    dpLaunches: sum(r => r.seek.dpLaunches),
    dpWidened: sum(r => r.seek.dpWidened),
    dpFallbacks: sum(r => r.seek.dpFallbacks),
    dpVoices: sum(r => r.seek.dpVoices),
    gateSeek: sum(r => r.seek.gateSeek),
    gateW5seek: sum(r => r.seek.gateW5seek),
    gateAvoid: sum(r => r.seek.gateAvoid),
  });
}
function verdict(control, armed) {
  const c = legSummary(control), a = legSummary(armed);
  const n = armed.length, full = n >= 16;
  const eligible = Math.max(c.eligible, a.eligible);
  const gate = c.errors === 0 && a.errors === 0 &&
    c.sat >= (full ? 8 : 4) && eligible >= (full ? 8 : 4);
  const insufficient = eligible < (full ? 8 : 4);
  const primaryFaced = a.facedPooled >= c.facedPooled + (full ? 3 : 2) &&
    a.deedMet >= c.deedMet + (full ? 2 : 1);
  const partyBar = c.partyStageDays < 20
    ? a.partyStageDays <= c.partyStageDays
    : a.partyStageDays <= 0.7 * c.partyStageDays;
  const mechanism = a.directedSeeds >= c.directedSeeds + (full ? 3 : 2) &&
    partyBar && a.directed > c.directed;
  const voice = c.askLines === 0 && a.askMaxPerDay <= 1 &&
    ((a.dpWidened + a.dpFallbacks) < 3 || a.askLines >= 1);
  const identity = c.dpLaunches === 0 && c.dpWidened === 0 &&
    c.dpFallbacks === 0 && c.dpVoices === 0 && c.askLines === 0;
  const guardrails = a.sat >= c.sat - 1 && a.wins >= c.wins - 1 &&
    a.villageLost <= c.villageLost + 1 &&
    a.starv <= c.starv + (full ? 4 : 2) &&
    a.vpDeaths <= c.vpDeaths + (full ? 16 : 8);
  const go = gate && primaryFaced && mechanism && voice && identity && guardrails;
  return { n, full, control: c, armed: a, eligible, gate, insufficient,
    primaryFaced, mechanism, partyBar, voice, identity, guardrails, go };
}
function pilotGate(control, armed) {
  const v = verdict(control, armed);
  const extend = v.control.errors === 0 && v.armed.errors === 0 &&
    v.control.sat >= 4 && v.eligible >= 4 &&
    v.armed.w5seekHolderDays > 0 &&
    v.armed.directedSeeds >= v.control.directedSeeds &&
    v.armed.facedPooled >= v.control.facedPooled - 1 &&
    v.armed.sat >= v.control.sat - 1 &&
    v.armed.villageLost <= v.control.villageLost + 1;
  return Object.assign({}, v, { extend });
}
if (require.main === module) {
  const seeds = process.argv[2] ? process.argv[2].split(',').map(Number) : SEEDS;
  const dir = path.join(__dirname, '..', 'evidence', '2026-12-06', 'perseed-deedparty-a');
  const control = rowsFor('control', seeds, dir);
  const armed = rowsFor('armed', seeds, dir);
  const v = verdict(control, armed);
  const pilot = seeds.length > 8
    ? pilotGate(control.slice(0, 8), armed.slice(0, 8)) : pilotGate(control, armed);
  const out = { pilot, verdict: v, controlRows: control, armedRows: armed };
  const outName = seeds.length <= 8 ? 'deedparty-pilot-summary.json' : 'deedparty-summary.json';
  fs.writeFileSync(path.join(__dirname, '..', 'evidence', '2026-12-06', outName),
    JSON.stringify(out, null, 2) + '\n');
  console.log(JSON.stringify({ pilotExtend: pilot.extend, verdict: v }, null, 2));
  for (const leg of ['control', 'armed'])
    for (const r of (leg === 'control' ? control : armed))
      console.log(leg, r.seed, 'sat', r.seatKind, 'd' + r.sitDay, 'offer d' + r.offerDay,
        'unlock d' + r.seek.unlockDay, 'elig', r.seek.eligible,
        'faced', r.seek.facedEnd, 'holderDays', r.seek.w5seekHolderDays,
        'partyDays', r.seek.partyStageDays,
        'directed', r.seek.directed, '/', r.seek.launches,
        'dp', r.seek.dpLaunches, 'wid', r.seek.dpWidened, 'fb', r.seek.dpFallbacks,
        'ask', r.seek.ask.length, 'won', r.won, 'lost', r.villageLost, 'err', r.errors);
  for (const r of armed) for (const s of r.seek.ask)
    console.log('ASK', r.seed, 'd' + s.day, '|', s.line);
  for (const r of armed) for (const s of r.seek.voice)
    console.log('VOICE', r.seed, 'd' + s.day, 'ok', s.ok, '|', s.line);
}
module.exports = { deedMetrics, legSummary, verdict, pilotGate, SEEDS, ASK_RE };
