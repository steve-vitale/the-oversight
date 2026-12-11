// compwide-analyze-20261211.js — verdict vs prereg bars
// (arm sim-compwide-a). Reads perseed-compwide-a/
// compwide-<leg>-s*.json. Clone lineage: signlaunch-analyze
// + compwide stats / widened-ask voice audit.
// Usage: node scripts/compwide-analyze-20261211.js [seedsCsv]
'use strict';
const path = require('path');
const fs = require('fs');
const { classifySeed, summarize } = require('./w5contact-analyze-20261206');
const { seekMetrics } = require('./w5seek-analyze-20261206');
const SEEDS = Array.from({ length: 16 }, (_, i) => 190101 + i);
const ASK_RE = /Walk with me|beside me when a Producer|be seen by one with me/;
const MEET_RE = /Producer country|range that way|walk the sign|sign of .*gone cold|Too old to walk|range blind|ranging blind|sign ground|walked the sign|No Producer showed|walk that sign now|deed is still short|we are the party/;
const SIGNLAUNCH_RE = /walk that sign now, while it is fresh|deed is still short|the sign is fresh, so we are the party/;
const MEET_DIRECTED_RE = /Producer country — we range|range that way|We walk the sign|ranging blind|walk that sign now|deed is still short|we are the party/;
const SELF_THIRD_RE = /^(\w+)(?: \w+)?: "\1 (?:met|saw|slipped past) |"(\w+)(?: \w+)? brought word of .*," \2 says|^(\w+)(?: \w+)? points \w+\. "\3 (?:met|saw|slipped past) |^(\w+)(?: \w+)? shakes their head\. "\4's sign of /;

const COMPWIDE_RE = /not your usual road|walk it with me/;
const SIGNLAUNCH_SELF_RE = /^(\w+)(?: \w+)?: "\w+, with me\. \1 (?:met|saw|slipped past) |^"(\w+)(?: \w+)? (?:met|saw|slipped past) .*" \2 says to |^(\w+)(?: \w+)? points \w+\. "\w+ — \3 (?:met|saw|slipped past) /;
function meetMetrics(j) {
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
  const meetVoice = (j.says || []).filter(s => MEET_RE.test(s.line || ''))
    .map(s => ({ day: s.day, line: s.line, directed: MEET_DIRECTED_RE.test(s.line || '') }));
  const meetPerDay = {};
  for (const a of meetVoice) meetPerDay[a.day] = (meetPerDay[a.day] || 0) + 1;
  const signsEver = new Set();
  for (const d of daily) for (const sg of ((d.w5 && d.w5.meetSigns) || []))
    signsEver.add(sg.mid + '|' + sg.day + '|' + sg.source + '|' + sg.x + ',' + sg.y);
  const st = j.stats || {};
  return Object.assign({}, seek, { partyStageDays, huntStageDays, ask, meetVoice,
    meetMaxPerDay: Math.max(0, ...Object.values(meetPerDay)),
    signsEver: signsEver.size,
    meetSignsNoted: st.meetSignsNoted || 0,
    meetDirected: st.meetDirectedLaunches || 0,
    meetVoices: st.meetVoices || 0,
    meetStaleVoices: st.meetStaleVoices || 0,
    meetSignGroundPicks: st.meetSignGroundPicks || 0,
    meetEmptyReturns: st.meetEmptyReturns || 0,
    scholarSignsNoted: st.scholarSignsNoted || 0,
    scholarHavenSigns: st.scholarHavenSigns || 0,
    meetDirectedScholarSign: st.meetDirectedScholarSign || 0,
    meetDirectedDeedUnmet: st.meetDirectedDeedUnmet || 0,
    meetFirstPersonVoices: st.meetFirstPersonVoices || 0,
    signLaunchLaunches: st.signLaunchLaunches || 0,
    signLaunchVoices: st.signLaunchVoices || 0,
    signLaunchBlocks: st.signLaunchBlocks || 0,
    signLaunchNoCompanion: st.signLaunchNoCompanion || 0,
    compWideLaunches: st.compWideLaunches || 0,
    compWideVoices: st.compWideVoices || 0,
    compWideVoiceLines: (j.says || []).filter(s => COMPWIDE_RE.test(s.line || '')).length,
    signLaunchVoiceLines: meetVoice.filter(x => SIGNLAUNCH_RE.test(x.line || '')).length,
    selfThirdLines: meetVoice.filter(x => SELF_THIRD_RE.test(x.line || '') || SIGNLAUNCH_SELF_RE.test(x.line || '')).length,
    dpLaunches: st.deedpartyLaunches || 0 });
}
function rowsFor(leg, seeds, dir) {
  return seeds.map(seed => {
    const j = JSON.parse(fs.readFileSync(
      path.join(dir, 'compwide-' + leg + '-s' + seed + '.json'), 'utf8'));
    const r = classifySeed(j);
    return Object.assign({}, r, { leg, seek: meetMetrics(j),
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
    meetDirected: sum(r => r.seek.meetDirected),
    meetDirectedSeeds: rows.filter(r => r.seek.meetDirected >= 1).length,
    meetSignsNoted: sum(r => r.seek.meetSignsNoted),
    signsEver: sum(r => r.seek.signsEver),
    meetVoices: sum(r => r.seek.meetVoices),
    meetStaleVoices: sum(r => r.seek.meetStaleVoices),
    meetSignGroundPicks: sum(r => r.seek.meetSignGroundPicks),
    meetEmptyReturns: sum(r => r.seek.meetEmptyReturns),
    scholarSignsNoted: sum(r => r.seek.scholarSignsNoted),
    scholarHavenSigns: sum(r => r.seek.scholarHavenSigns),
    meetDirectedScholarSign: sum(r => r.seek.meetDirectedScholarSign),
    meetDirectedDeedUnmet: sum(r => r.seek.meetDirectedDeedUnmet),
    meetDirectedDeedUnmetSeeds: rows.filter(r => r.seek.meetDirectedDeedUnmet >= 1).length,
    signLaunchLaunches: sum(r => r.seek.signLaunchLaunches),
    signLaunchSeeds: rows.filter(r => r.seek.signLaunchLaunches >= 1).length,
    signLaunchVoices: sum(r => r.seek.signLaunchVoices),
    signLaunchBlocks: sum(r => r.seek.signLaunchBlocks),
    signLaunchNoCompanion: sum(r => r.seek.signLaunchNoCompanion),
    compWideLaunches: sum(r => r.seek.compWideLaunches),
    compWideSeeds: rows.filter(r => r.seek.compWideLaunches >= 1).length,
    compWideVoices: sum(r => r.seek.compWideVoices),
    compWideVoiceLines: sum(r => r.seek.compWideVoiceLines),
    signLaunchVoiceLines: sum(r => r.seek.signLaunchVoiceLines),
    meetFirstPersonVoices: sum(r => r.seek.meetFirstPersonVoices),
    selfThirdLines: sum(r => r.seek.selfThirdLines),
    meetVoiceLines: sum(r => r.seek.meetVoice.length),
    meetDirectedVoiceLines: sum(r => r.seek.meetVoice.filter(x => x.directed).length),
    meetMaxPerDay: Math.max(0, ...rows.map(r => r.seek.meetMaxPerDay)),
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
  const primaryFaced = a.deedMet >= c.deedMet + (full ? 2 : 1);
  // compwide launches only fire deed-unmet by construction,
  // so compWideSeeds = compwide-on-deed-unmet seeds.
  const mechanism = a.compWideSeeds >= (full ? 2 : 1) &&
    a.signLaunchNoCompanion < c.signLaunchNoCompanion &&
    c.compWideLaunches === 0;
  const voice = c.compWideVoiceLines === 0 &&
    a.compWideVoices === a.compWideLaunches &&
    a.compWideVoiceLines === a.compWideLaunches &&
    a.signLaunchVoices === a.signLaunchLaunches &&
    a.signLaunchVoiceLines === a.signLaunchLaunches &&
    a.selfThirdLines === 0;
  const identity = c.compWideLaunches === 0 && c.compWideVoices === 0 &&
    c.dpLaunches === 0 && a.dpLaunches === 0;
  const guardrails = a.facedPooled >= c.facedPooled - 1 && a.wins >= c.wins - 1 &&
    a.villageLost <= c.villageLost + 1 &&
    a.medianGameDays >= c.medianGameDays - 5 &&
    a.starv <= c.starv;
  const go = gate && primaryFaced && mechanism && voice && identity && guardrails;
  return { n, full, control: c, armed: a, eligible, gate, insufficient,
    primaryFaced, mechanism, voice, identity, guardrails, go };
}
function pilotGate(control, armed) {
  const v = verdict(control, armed);
  const extend = v.control.errors === 0 && v.armed.errors === 0 &&
    v.control.sat >= 4 && v.eligible >= 4 &&
    v.armed.compWideLaunches >= 1 &&
    v.armed.signLaunchNoCompanion <= v.control.signLaunchNoCompanion &&
    v.armed.facedPooled >= v.control.facedPooled - 1 &&
    v.armed.sat >= v.control.sat &&
    v.armed.villageLost <= v.control.villageLost + 1;
  return Object.assign({}, v, { extend });
}
if (require.main === module) {
  const seeds = process.argv[2] ? process.argv[2].split(',').map(Number) : SEEDS;
  const dir = path.join(__dirname, '..', 'evidence', '2026-12-11', 'perseed-compwide-a');
  const control = rowsFor('control', seeds, dir);
  const armed = rowsFor('armed', seeds, dir);
  const v = verdict(control, armed);
  const pilot = seeds.length > 8
    ? pilotGate(control.slice(0, 8), armed.slice(0, 8)) : pilotGate(control, armed);
  const out = { pilot, verdict: v, controlRows: control, armedRows: armed };
  const outName = seeds.length <= 8 ? 'compwide-pilot-summary.json' : 'compwide-summary.json';
  fs.writeFileSync(path.join(__dirname, '..', 'evidence', '2026-12-11', outName),
    JSON.stringify(out, null, 2) + '\n');
  console.log(JSON.stringify({ pilotExtend: pilot.extend, verdict: v }, null, 2));
  for (const leg of ['control', 'armed'])
    for (const r of (leg === 'control' ? control : armed))
      console.log(leg, r.seed, 'sat', r.seatKind, 'd' + r.sitDay, 'offer d' + r.offerDay,
        'unlock d' + r.seek.unlockDay, 'elig', r.seek.eligible,
        'faced', r.seek.facedEnd, 'holderDays', r.seek.w5seekHolderDays,
        'partyDays', r.seek.partyStageDays,
        'directed', r.seek.directed, '/', r.seek.launches,
        'meetDir', r.seek.meetDirected, 'dirUnmet', r.seek.meetDirectedDeedUnmet, 'dirUnmetSeed', r.seek.meetDirectedDeedUnmet >= 1 ? 1 : 0, 'signLaunch', r.seek.signLaunchLaunches, 'slBlocks', r.seek.signLaunchBlocks, 'slNoComp', r.seek.signLaunchNoCompanion, 'compWide', r.seek.compWideLaunches, 'signs', r.seek.meetSignsNoted, 'scholarSigns', r.seek.scholarSignsNoted, 'scholarHaven', r.seek.scholarHavenSigns, 'dirScholar', r.seek.meetDirectedScholarSign, 'firstPerson', r.seek.meetFirstPersonVoices, 'selfThird', r.seek.selfThirdLines,
        'ground', r.seek.meetSignGroundPicks, 'empty', r.seek.meetEmptyReturns,
        'meetVoice', r.seek.meetVoice.length, 'won', r.won, 'lost', r.villageLost, 'err', r.errors);
  for (const r of armed) for (const s of r.seek.meetVoice)
    console.log('MEET', r.seed, 'd' + s.day, s.directed ? 'directed' : 'other', '|', s.line);
  for (const r of armed) for (const s of r.seek.voice)
    console.log('VOICE', r.seed, 'd' + s.day, 'ok', s.ok, '|', s.line);
}
module.exports = { meetMetrics, legSummary, verdict, pilotGate, SEEDS, ASK_RE, MEET_RE, MEET_DIRECTED_RE, SIGNLAUNCH_RE, COMPWIDE_RE, SELF_THIRD_RE, SIGNLAUNCH_SELF_RE };
