// askneed-analyze-20261219.js — ASKSWEEP+ASKGATE
// need-screened verdict (arm sim-askneed-a). Bars +
// need selection frozen in
// evidence/2026-12-19/sim-askneed-a-prereg.md.
// Usage: node scripts/askneed-analyze-20261219.js [seedsCsv] [outJson] [stage pilot|pooled]
'use strict';
const path = require('path');
const MG = require('./lib/maybe-gz'); // per-seed evidence may be gzipped in place
const fs = require('fs');
const W = require(path.join(__dirname, 'wave5gate-analyze-20261212'));

const RANK = { 'binding-none': 0, 'w5seek-plan': 1, 'tryday': 2,
  'away-engaged-exped': 3, 'stage-blocked': 4,
  'killer-not-candidate': 5, 'active-pair-other': 6,
  'askgate-closed': 6,
  'heard-none': 7, 'pool-none': 8, 'cand-unlaunchable': 9,
  'cand-unarmed': 9, 'part-unlaunchable': 10, 'part-unarmed': 10,
  'cooldown': 11, 'pantry': 12, 'no-cplan': 13, 'third-none': 14,
  'third-unlaunchable': 14, 'third-unarmed': 14, 'armor-block': 15,
  'exped-fail': 16, 'launched-blind': 17, 'launched-directed': 17 };

function classify(j) {
  const r = W.classifySeed(j);
  const rows = (j.daily || []).filter(d => d.gate && d.day <= r.endDay)
    .map(d => d.gate);
  r.leg = j.leg;
  r.maxLivingVets = rows.reduce((m, g) => Math.max(m, g.w4KillersLiving || 0), 0);
  r.vets2ever = r.maxLivingVets >= 2;
  r.defer5Days = r.gate.defer5Days || 0;
  const st = j.stats || {};
  r.va = { asks: st.vetaskAsks || 0, voices: st.vetaskVoices || 0,
    launches: st.vetaskLaunches || 0, trios: st.vetaskTrios || 0,
    blocks: st.vetaskBlocks || 0, contacts: st.vetaskContacts || 0,
    standdowns: st.vetaskStanddowns || 0 };
  r.seek = { directed: st.seekDirectedLaunches || 0,
    blind: st.seekBlindLaunches || 0,
    armorBlocks: st.seekArmorBlocks || 0 };
  r.gateStats = { sweepTries: st.askSweepTries || 0,
    sweepLaunches: st.askSweepLaunches || 0,
    gateOpenDays: st.askGateSweepOpenDays || 0,
    gateBlockedDays: st.askGateSweepBlockedDays || 0 };
  r.vaLines = (j.says || []).filter(s =>
    /straight out at Haven|stands down|second, or I|none of the blood|walk that sign|hunt the sign|fourth-draft country|fresh sign|kin of it|court it again|one meeting on this sign/i
      .test(s.line)).map(s => ({ day: s.day, line: s.line }));
  // Binding dawns from daily gate census.
  const bindingDays = rows.filter(g => g.defer5 && g.defer5.deferred &&
    g.rd5 && (g.rd5.short || []).indexOf('veterans') !== -1)
    .map(g => g.day);
  const log = (j.launchCensus && j.launchCensus.log) || [];
  const byDay = {};
  for (const n of log) (byDay[n.day] = byDay[n.day] || []).push(n);
  r.bindingDawns = bindingDays.length;
  r.bindingDays = bindingDays;
  r.maxConsecBinding = bindingDays.reduce((acc, day) => {
    acc.cur = (acc.prev != null && day === acc.prev + 1) ? acc.cur + 1 : 1;
    acc.prev = day; acc.max = Math.max(acc.max, acc.cur); return acc;
  }, { cur: 0, prev: null, max: 0 }).max;
  r.deepestByDawn = bindingDays.map(day => {
    const notes = (byDay[day] || []).filter(n => n.code !== 'binding-none');
    if (!notes.length) return { day, code: (byDay[day] || []).length
      ? 'binding-flipped-intraday' : 'no-initiator' };
    notes.sort((a, b) => (RANK[b.code] || 0) - (RANK[a.code] || 0));
    const top = notes[0];
    return { day, code: top.code, sub: top.sub || null,
      role: top.role || null,
      alts: (top.altsArmedArmored || []).length,
      untried: (top.untriedArmedArmored || []).length,
      pairAge: top.pairAge != null ? top.pairAge : null,
      notes: notes.length };
  });
  r.launchedDawns = r.deepestByDawn.filter(d =>
    d.code.indexOf('launched') === 0).length;
  r.blockedDawns = r.deepestByDawn.filter(d =>
    d.code.indexOf('launched') !== 0);
  const hist = {};
  for (const d of r.blockedDawns) hist[d.code] = (hist[d.code] || 0) + 1;
  r.blockedHist = hist;
  r.dominantGate = Object.keys(hist).sort((a, b) =>
    (hist[b] - hist[a]) || ((RANK[b] || 0) - (RANK[a] || 0)))[0] || null;
  r.neverLaunch = r.va.launches === 0;
  r.addressableDawns = r.deepestByDawn.filter(d =>
    d.code !== 'heard-none' && d.code !== 'pool-none').length;
  // NEED selection (prereg d/e/f): vets<2 across a
  // >=8 consecutive binding stretch; wave5 never
  // released; not diplomacy-bound national-miss.
  const bindRows = rows.filter(g => g.defer5 && g.defer5.deferred &&
    g.rd5 && (g.rd5.short || []).indexOf('veterans') !== -1);
  r.maxConsecNeedBinding = bindRows.reduce((acc, g) => {
    const okNeed = (g.w4KillersLiving || 0) < 2;
    acc.cur = okNeed && acc.prev != null && g.day === acc.prev + 1
      ? acc.cur + 1 : (okNeed ? 1 : 0);
    acc.prev = g.day; acc.max = Math.max(acc.max, acc.cur); return acc;
  }, { cur: 0, prev: null, max: 0 }).max;
  r.maxUnlockedWave = rows.reduce((m, g) =>
    Math.max(m, g.unlockedWave || 0), 0);
  r.maxDiplomacy = rows.reduce((m, g) => Math.max(m,
    ((g.standing || {}).diplomacy) || 0), 0);
  r.wave5Released = r.maxUnlockedWave >= 5;
  r.diplomacyBound = !r.national && r.maxDiplomacy === 0;
  r.askscreenSelected = r.neverLaunch && r.maxConsecBinding >= 8 &&
    r.addressableDawns >= 1;
  r.selected = r.askscreenSelected &&
    r.maxConsecNeedBinding >= 8 && !r.wave5Released &&
    !r.diplomacyBound;
  if (!r.neverLaunch) r.launchClass = 'launched';
  else if (!r.bindingDawns) {
    r.launchClass = 'never-binding';
    r.neverBindingSub = r.vets2ever ? 'veterans-met-first'
      : r.lost ? 'lost-first'
      : r.sat ? 'sat-first' : 'standing-short';
  } else if (r.blockedDawns.every(d => d.code === 'no-initiator'))
    r.launchClass = 'binding-no-initiator';
  else r.launchClass = 'binding-blocked';
  r.censusCalls = j.launchCensus ? (j.launchCensus.calls || 0) : null;
  r.censusNotes = log.length;
  r.havenTickDays = Object.keys(j.havenTickByDay || {}).length;
  return r;
}
function flagsExact(rows, leg) {
  return rows.every(r => {
    const f = r.flags; if (!f) return false;
    return f.launchcensus === (leg === 'equiv' ? '0' : '1') &&
      (leg === 'unset' ? (f.asksweep == null && f.askgate == null)
        : f.asksweep === (leg === 'treatment' ? '1' : '0') &&
          f.askgate === ((leg === 'treatment' || leg === 'gatealone') ? '1' : '0')) &&
      ['vetask','seekcontact','signweight','seekdecay']
        .every(k => f[k] == null) &&
      f.capvoice == null && f.capvoicetruth == null &&
      ['capspend','capreserve','capdamp','askatwarm','leadrestraint','opinionwarm','healhands']
        .every(k => f[k] == null) &&
      ['fragilefloor','chartercourt','tradepeer']
        .every(k => f[k] === '0') &&
      f.vetpair == null && f.soleshort === '0' &&
      ['w5seek','deedparty','meetsupply','signscholar','firstcontact',
       'holderbypass','askvoice','initstamp'].every(k => f[k] == null) &&
      ['signlaunch','compwide','holdersucc','rangerstamp','fragilesweep',
       'windowrestraint','vetseek','vettrick','vetreengage']
        .every(k => f[k] === '0');
  });
}
function pooled(rows, leg) {
  const p = W.pooled(rows);
  delete p.stackSilent; delete p.flagsOk;
  p.flagsOk = flagsExact(rows, leg);
  p.vets2ever = rows.filter(r => r.vets2ever).length;
  p.defer5Days = rows.reduce((t, r) => t + r.defer5Days, 0);
  p.va = {}; p.seek = {};
  for (const k of ['asks','voices','launches','trios','blocks','contacts','standdowns'])
    p.va[k] = rows.reduce((t, r) => t + r.va[k], 0);
  for (const k of ['directed','blind','armorBlocks'])
    p.seek[k] = rows.reduce((t, r) => t + r.seek[k], 0);
  p.neverLaunch = rows.filter(r => r.neverLaunch).length;
  p.launchClasses = {};
  for (const r of rows)
    p.launchClasses[r.launchClass] = (p.launchClasses[r.launchClass] || 0) + 1;
  p.bindingDawns = rows.reduce((t, r) => t + r.bindingDawns, 0);
  p.blockedDawns = rows.reduce((t, r) => t + r.blockedDawns.length, 0);
  p.blockedHist = {};
  for (const r of rows) for (const k of Object.keys(r.blockedHist))
    p.blockedHist[k] = (p.blockedHist[k] || 0) + r.blockedHist[k];
  const top = Object.keys(p.blockedHist).sort((a, b) =>
    p.blockedHist[b] - p.blockedHist[a])[0] || null;
  p.dominantGate = top;
  p.dominantShare = top && p.blockedDawns
    ? +(p.blockedHist[top] / p.blockedDawns).toFixed(3) : null;
  p.dominantNeverLaunchSeeds = top ? rows.filter(r =>
    r.neverLaunch && r.dominantGate === top).length : 0;
  // Silent/defective evidence on deepest notes.
  p.silentDawns = rows.reduce((t, r) => t + r.blockedDawns.filter(d =>
    d.alts > 0 || d.untried > 0 ||
    (d.code === 'active-pair-other' && d.pairAge >= 7)).length, 0);
  p.gateStats = {};
  for (const k of ['sweepTries','sweepLaunches','gateOpenDays','gateBlockedDays'])
    p.gateStats[k] = rows.reduce((t, r) => t + (r.gateStats[k] || 0), 0);
  p.heardNoneDawns = p.blockedHist['heard-none'] || 0;
  p.heardNoneShare = p.blockedDawns
    ? +(p.heardNoneDawns / p.blockedDawns).toFixed(3) : null;
  p.lesser = p.sat - rows.filter(r => r.sat && r.fullEver).length;
  p.peoplePerRun = rows.length ? +(p.personDeaths / rows.length).toFixed(3) : null;
  return p;
}
function judgeCensus(rows) {
  const p = pooled(rows, 'control');
  const residual = rows.filter(r => !r.launchClass).length;
  const gate = p.errors === 0 && p.flagsOk && p.residual === 0 &&
    residual === 0;
  const actionable = (p.dominantShare != null && p.dominantShare >= 0.5) ||
    p.dominantNeverLaunchSeeds >= 3;
  return { gate, residual, actionable, pooled: p };
}
function judgeLever(control, treatment, stage) {
  const c = pooled(control, 'control'), t = pooled(treatment, 'treatment');
  const bySeed = {};
  for (const r of control) bySeed[r.seed] = r;
  const heavyLost = treatment.filter(r => r.lost &&
    bySeed[r.seed] && !bySeed[r.seed].lost && r.va.contacts >= 4)
    .map(r => r.seed);
  const launchBar = stage === 'pooled' ? 5 : 3;
  const neverBar = stage === 'pooled' ? 5 : 3;
  const bars = {
    launches: t.va.launches >= c.va.launches + launchBar,
    neverLaunch: t.neverLaunch <= c.neverLaunch - neverBar,
    wins: t.wins >= c.wins - 1, national: t.national >= c.national - 1,
    sat: t.sat >= c.sat - 1,
    full: t.fullEver >= c.fullEver - 1, wave5: t.wave5 >= c.wave5 - 1,
    people: t.personDeaths <= Math.ceil(c.personDeaths * 1.10),
    lost: t.lost <= c.lost + 1,
    median: t.medianGameDays >= c.medianGameDays - 5,
    heavyContactLost: heavyLost.length === 0,
    gate: c.errors === 0 && t.errors === 0 && c.flagsOk && t.flagsOk &&
      c.residual === 0 && t.residual === 0,
  };
  const dLaunches = t.va.launches - c.va.launches;
  const dPeople = t.personDeaths - c.personDeaths;
  return { verdict: Object.values(bars).every(Boolean) ? 'GO' : 'NO-GO',
    stage: stage || 'pilot', bars, heavyLost, control: c, treatment: t,
    peoplePerLaunchGained: dLaunches > 0
      ? +(dPeople / dLaunches).toFixed(3) : null };
}
function identityCheck(controlJson, otherJson, stripCensus) {
  const strip = j => { const x = JSON.parse(JSON.stringify(j));
    delete x.leg; delete x.flags; delete x.anchorCommit;
    if (stripCensus) delete x.launchCensus; return x; };
  return JSON.stringify(strip(controlJson)) ===
    JSON.stringify(strip(otherJson));
}
if (require.main === module) {
  const seeds = (process.argv[2] || '').split(',').map(Number).filter(Boolean);
  const stage = process.argv[4] || 'pilot';
  const dir = path.join(__dirname, '..', 'evidence', '2026-12-19',
    'perseed-askneed-a');
  const raw = (lg, seed) => JSON.parse(MG.readText(path.join(dir, 'askneed-' + lg + '-s' + seed + '.json')));
  const load = lg => seeds.map(seed => classify(raw(lg, seed)));
  const control = load('control');
  if (stage === 'screen') {
    const selected = control.filter(r => r.selected).map(r => r.seed);
    const out = { seeds, stage, selected,
      incidence: selected.length + '/' + control.length,
      neverLaunch: control.filter(r => r.neverLaunch).length,
      pooled: pooled(control, 'control'), rows: { control } };
    if (process.argv[3]) fs.writeFileSync(process.argv[3],
      JSON.stringify(out, null, 2) + '\n');
    for (const r of control)
      console.log(JSON.stringify({ seed: r.seed, selected: r.selected,
        neverLaunch: r.neverLaunch, bindingDawns: r.bindingDawns,
        maxConsecBinding: r.maxConsecBinding,
        addressableDawns: r.addressableDawns,
        askscreenSelected: r.askscreenSelected,
        maxConsecNeedBinding: r.maxConsecNeedBinding,
        maxLivingVets: r.maxLivingVets,
        maxUnlockedWave: r.maxUnlockedWave,
        maxDiplomacy: r.maxDiplomacy, national: r.national,
        blockedHist: r.blockedHist, won: r.won, national: r.national,
        sat: r.sat, full: r.fullEver, wave5: r.wave5,
        gameDays: r.gameDays, personDeaths: r.personDeaths,
        lost: r.lost, errors: r.errors }));
    console.log(JSON.stringify({ selected, incidence: out.incidence,
      neverLaunch: out.neverLaunch, pooled: out.pooled }, null, 2));
    return;
  }
  const treatment = load('treatment');
  const identity = {};
  for (const seed of seeds.slice(0, 2)) {
    identity['equiv-' + seed] =
      identityCheck(raw('control', seed), raw('equiv', seed), true);
    identity['gatealone-' + seed] =
      identityCheck(raw('control', seed), raw('gatealone', seed), false);
    const fsx = require('fs');
    if (MG.exists(path.join(dir, 'askneed-unset-s' + seed + '.json')))
      identity['unset-' + seed] =
        identityCheck(raw('treatment', seed), raw('unset', seed), false);
    if (MG.exists(path.join(dir, 'askneed-optout-s' + seed + '.json')))
      identity['optout-' + seed] =
        identityCheck(raw('control', seed), raw('optout', seed), false);
  }
  const lever = judgeLever(control, treatment, stage);
  lever.bars.identity = Object.values(identity).every(Boolean);
  lever.verdict = Object.values(lever.bars).every(Boolean) ? 'GO' : 'NO-GO';
  const out = { seeds, stage, identity, lever,
    rows: { control, treatment } };
  if (process.argv[3]) fs.writeFileSync(process.argv[3],
    JSON.stringify(out, null, 2) + '\n');
  for (const [lg, rows] of [['control', control], ['treatment', treatment]])
    for (const r of rows)
      console.log(JSON.stringify({ leg: lg, seed: r.seed, cls: r.gate.cls,
        launchClass: r.launchClass, dominantGate: r.dominantGate,
        blockedHist: r.blockedHist, bindingDawns: r.bindingDawns,
        va: r.va, seek: r.seek, gateStats: r.gateStats,
        won: r.won, national: r.national, sat: r.sat, full: r.fullEver,
        wave4: r.wave4, wave5: r.wave5, gameDays: r.gameDays,
        personDeaths: r.personDeaths, starvation: r.starvation,
        lost: r.lost, errors: r.errors, vaLines: r.vaLines }));
  console.log(JSON.stringify({ identity, verdict: lever.verdict,
    stage, bars: lever.bars, heavyLost: lever.heavyLost,
    peoplePerLaunchGained: lever.peoplePerLaunchGained,
    control: lever.control, treatment: lever.treatment }, null, 2));
}
module.exports = { classify, pooled, judgeCensus, judgeLever, flagsExact, identityCheck, RANK };
