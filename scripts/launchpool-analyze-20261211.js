// launchpool-analyze-20261211.js — launch-pool census
// classifier + funnel (arm sim-launchpool-a). Pure
// functions over perseed JSON; classifier precedence is
// frozen in evidence/2026-12-11/sim-launchpool-a-prereg.md.
// Usage: node scripts/launchpool-analyze-20261211.js [seedsCsv]
'use strict';
const path = require('path');
const fs = require('fs');

const MEET_RE = /Producer country|range that way|walk the sign|gone cold|Too old to walk|range blind|ranging blind|sign ground|walked the sign|No Producer showed|I met|I saw|I slipped past|brought word of/;

// One seed-day record -> classification. Input shape is the
// normalized day built by dayRecords() (proof fixtures use
// the same shape directly).
function classifyDay(d) {
  const out = { seed: d.seed, day: d.day, faced5: d.faced5,
    deedUnmet: d.faced5 < 2, pool: false, directed: false,
    blocker: null, subclass: null };
  if (!out.deedUnmet) { out.blocker = 'deed-met'; return out; }
  if (!d.freshUsable.length) {
    out.blocker = d.freshHavenOnly ? 'haven-tile-sign-only'
      : d.staleOnly ? 'stale-sign-only' : 'no-sign';
    return out;
  }
  out.pool = true;
  if (d.directedLaunches > 0) { out.directed = true; out.blocker = 'directed'; return out; }
  const aimSign = d.aims.filter(a => a.result === 'sign');
  if (aimSign.length) {
    out.blocker = 'aimed-but-not-credited';
    const walked = d.expeditions.some(e => e.launched && aimSign.some(a =>
      a.sign && e.tx === a.sign.x && e.ty === a.sign.y));
    out.subclass = walked ? 'sign-tile-walked-no-credit(homebody-shape)'
      : 'launch-failed-after-aim';
    return out;
  }
  if (d.aims.length) {
    const allArrivedToday = d.freshUsable.every(sg => sg.day === d.day);
    if (allArrivedToday) {
      out.blocker = 'sign-arrived-after-launch';
      out.subclass = d.aims.some(a => a.result === 'stale')
        ? 'stale-at-launch' : 'null-at-launch';
      return out;
    }
    const anyStamped = d.aims.some(a => (a.members || []).some(m =>
      m.w5seek && (m.needWave | 0) === 5));
    if (!anyStamped) { out.blocker = 'launcher-unstamped-w5seek'; return out; }
    out.blocker = 'other-named';
    out.subclass = 'aim-null-despite-stamp-and-fresh-sign';
    return out;
  }
  if (d.deedExpeditions > 0) {
    out.blocker = 'party-launched-undirected-aim-missed';
    return out;
  }
  const holders = d.holders || [];
  const pantryPerLiving = d.living > 0 && d.pantryKcal != null
    ? d.pantryKcal / d.living : null;
  if (holders.length && holders.every(h => h.sick || h.health < 70)) {
    out.blocker = 'food-wound-gate'; out.subclass = 'all-holders-sick-or-health<70';
    return out;
  }
  if (pantryPerLiving != null && pantryPerLiving < 4500 && holders.length) {
    out.blocker = 'food-wound-gate';
    out.subclass = 'pantry<4500kcal/living';
    return out;
  }
  const departHold = (d.departs || []).some(x => x.ret === 'hold' &&
    x.planPre && x.planPre.w5seek);
  const partyWait = holders.some(h => h.atHaven && !h.onExped &&
    h.stage === 'party' && h.party === 0);
  if (partyWait && departHold) {
    out.blocker = 'party-too-small';
    out.subclass = 'party-stage-companion-wait-depart-hold';
    return out;
  }
  out.blocker = 'no-party-launched';
  if (!holders.length) {
    out.subclass = 'no-w5seek-holder(seat=' + (d.seat || 'none') +
      ',unlocked=' + d.unlockedWave + ')';
  } else if (holders.every(h => h.onExped || h.away)) {
    out.subclass = 'holder-away-on-expedition';
  } else if (holders.every(h => h.stage === 'gear' || h.onExped || h.away)) {
    out.subclass = 'holder-gear-stage';
  } else if (partyWait) {
    out.subclass = 'party-stage-no-depart-hold(dawn-not-chosen/companion)';
  } else if (departHold) {
    out.subclass = 'depart-hold-other';
  } else {
    out.subclass = 'dawn-not-chosen-or-no-depart-call';
  }
  return out;
}

function dayRecords(j) {
  const byDay = {};
  const rec = day => byDay[day] || (byDay[day] = {
    seed: j.seed, day, faced5: 0, unlockedWave: null, seat: null,
    living: null, pantryKcal: null, freshUsable: [], freshHavenOnly: false,
    staleOnly: false, anySign: false, holders: [], aims: [],
    directedLaunches: 0, deedExpeditions: 0, expeditions: [], departs: [],
    census: false });
  const seenDays = new Set();
  for (const d of j.daily || []) {
    if (seenDays.has(d.day)) continue; // final duplicate census row
    seenDays.add(d.day);
    const r = rec(d.day);
    const w5 = d.w5 || {};
    const haven = w5.haven || { hx: 4, hy: 4 };
    r.census = true;
    r.faced5 = (w5.facedW5 || []).length;
    r.unlockedWave = w5.unlockedWave != null ? w5.unlockedWave : d.unlockedWave;
    r.seat = d.seat ? d.seat.seat : null;
    r.living = d.living; r.pantryKcal = d.pantryKcal;
    r.holders = w5.holders || ((w5.plans || []).filter(p => p.w5seek).map(p => ({
      vid: p.vid, stage: p.stage, party: p.party, sick: false, health: 100,
      away: false, onExped: false, atHaven: false })));
    const signs = w5.meetSigns || [];
    r.anySign = signs.length > 0;
    r.freshUsable = signs.filter(sg => d.day - sg.day <= 14 &&
      !(sg.x === haven.hx && sg.y === haven.hy));
    const freshHaven = signs.filter(sg => d.day - sg.day <= 14 &&
      sg.x === haven.hx && sg.y === haven.hy);
    r.freshHavenOnly = !r.freshUsable.length && freshHaven.length > 0;
    r.staleOnly = !r.freshUsable.length && !freshHaven.length && signs.length > 0;
    r.signs = signs;
    r.rank = d.scaleRank; r.national = !!d.nationalLive;
  }
  for (const a of j.aimEv || []) if (byDay[a.day]) byDay[a.day].aims.push(a);
  for (const l of j.launchedEv || []) {
    if (byDay[l.day] && l.result === 'sign') byDay[l.day].directedLaunches++;
  }
  for (const e of j.expeditionsEv || []) {
    if (!byDay[e.day]) continue;
    byDay[e.day].expeditions.push(e);
    if (e.launched && e.planW5seek) byDay[e.day].deedExpeditions++;
  }
  for (const x of j.departEv || []) if (byDay[x.day]) byDay[x.day].departs.push(x);
  return Object.values(byDay).filter(r => r.census).sort((a, b) => a.day - b.day);
}

function analyzeSeed(j) {
  const days = dayRecords(j);
  const cls = days.map(classifyDay);
  const last = (j.daily || [])[(j.daily || []).length - 1] || {};
  const sitOk = (j.sitAttempts || []).find(a => a.ret && a.ret.ok) || null;
  const facedEver = new Set();
  for (const d of j.daily || []) for (const id of ((d.w5 || {}).facedW5 || [])) facedEver.add(id);
  const st = j.stats || {};
  return {
    seed: j.seed, days, cls,
    gameDays: j.gameDays, won: !!j.won, lost: !!j.villageLost,
    maxWave: j.maxWave,
    national: (j.daily || []).some(d => d.nationalLive),
    regional: (j.daily || []).some(d => d.networkLive),
    seat: last.seat ? last.seat.seat : null,
    sat: !!sitOk, sitDay: sitOk ? sitOk.day : null,
    lesserEver: (j.daily || []).some(d => d.seat && d.seat.seat === 'lesser'),
    fullEver: (j.daily || []).some(d => d.seat && d.seat.seat === 'full'),
    wave5Unlocked: (j.daily || []).some(d => (d.unlockedWave | 0) >= 5),
    wave4Unlocked: (j.daily || []).some(d => (d.unlockedWave | 0) >= 4),
    faced: facedEver.size,
    deedMet: facedEver.size >= 2 && !!sitOk,
    deaths: (j.deaths || []).length,
    deathCauses: (j.deaths || []).reduce((m, d) => {
      m[d.kind || 'unknown'] = (m[d.kind || 'unknown'] || 0) + 1; return m; }, {}),
    errors: (j.instrumentErrors || []).length,
    meetDirectedStat: st.meetDirectedLaunches || 0,
    directedEvents: (j.launchedEv || []).filter(l => l.result === 'sign').length,
    aimCalls: (j.aimEv || []).length,
    signsNoted: st.meetSignsNoted || 0,
    scholarSigns: st.scholarSignsNoted || 0,
    meetVoice: (j.says || []).filter(s => MEET_RE.test(s.line || ''))
      .map(s => ({ day: s.day, line: s.line })),
    holderVoice: (j.says || []).filter(s =>
      /two different Producers|lesser seat, unless|full seat wants two|ledger wants two/i.test(s.line || ''))
      .map(s => ({ day: s.day, line: s.line })),
  };
}

function summarize(rows) {
  const allCls = rows.flatMap(r => r.cls);
  const allDays = rows.flatMap(r => r.days);
  const pool = allCls.filter(c => c.pool);
  const nonDir = pool.filter(c => !c.directed);
  const blockers = {};
  for (const c of nonDir) {
    const k = c.blocker + (c.subclass ? ' :: ' + c.subclass : '');
    blockers[k] = (blockers[k] || 0) + 1;
  }
  const blockerTop = {};
  for (const c of nonDir) blockerTop[c.blocker] = (blockerTop[c.blocker] || 0) + 1;
  const funnel = {
    seedDays: allDays.length,
    deedUnmet: allCls.filter(c => c.deedUnmet).length,
    deedUnmetW5Unlocked: allDays.filter(d => d.faced5 < 2 && (d.unlockedWave | 0) >= 5).length,
    deedUnmetLesser: allDays.filter(d => d.faced5 < 2 && d.seat === 'lesser').length,
    deedUnmetHolder: allDays.filter(d => d.faced5 < 2 && d.holders.length).length,
    deedUnmetAnySign: allDays.filter(d => d.faced5 < 2 && d.anySign).length,
    pool: pool.length,
    havenOnly: allCls.filter(c => c.blocker === 'haven-tile-sign-only').length,
    staleOnly: allCls.filter(c => c.blocker === 'stale-sign-only').length,
    noSignDeedUnmet: allCls.filter(c => c.blocker === 'no-sign').length,
    poolAimCalled: pool.filter(c => {
      const d = allDays.find(x => x.seed === c.seed && x.day === c.day);
      return d && d.aims.length > 0; }).length,
    poolDirected: pool.filter(c => c.directed).length,
    poolNonDirected: nonDir.length,
  };
  const sorted = Object.entries(blockerTop).sort((a, b) => b[1] - a[1]);
  const named = nonDir.filter(c => c.blocker !== 'other-named').length;
  const median = a => { const s = a.slice().sort((x, y) => x - y);
    return s.length ? s[Math.floor(s.length / 2)] : null; };
  const wall = {
    seeds: rows.length,
    national: rows.filter(r => r.national).length,
    regional: rows.filter(r => r.regional).length,
    lesserEver: rows.filter(r => r.lesserEver).length,
    fullEver: rows.filter(r => r.fullEver).length,
    sat: rows.filter(r => r.sat).length,
    wins: rows.filter(r => r.won).length,
    lost: rows.filter(r => r.lost).length,
    wave4: rows.filter(r => r.wave4Unlocked).length,
    wave5: rows.filter(r => r.wave5Unlocked).length,
    facedPooled: rows.reduce((t, r) => t + r.faced, 0),
    deedMet: rows.filter(r => r.deedMet).length,
    medianGameDays: median(rows.map(r => r.gameDays)),
    deaths: rows.reduce((t, r) => t + r.deaths, 0),
    directedSeeds: rows.filter(r => r.directedEvents > 0).length,
    directedEvents: rows.reduce((t, r) => t + r.directedEvents, 0),
    directedStat: rows.reduce((t, r) => t + r.meetDirectedStat, 0),
    aimCalls: rows.reduce((t, r) => t + r.aimCalls, 0),
    signsNoted: rows.reduce((t, r) => t + r.signsNoted, 0),
    errors: rows.reduce((t, r) => t + r.errors, 0),
  };
  const go = pool.length < 5 || (nonDir.length > 0 &&
    named / nonDir.length >= 0.8 && sorted.length &&
    sorted[0][1] / nonDir.length >= 0.4);
  return { funnel, blockers, blockerTop: sorted, namedShare:
    nonDir.length ? named / nonDir.length : null,
    topShare: nonDir.length && sorted.length ? sorted[0][1] / nonDir.length : null,
    wall, go: !!go };
}

if (require.main === module) {
  const seeds = process.argv[2]
    ? process.argv[2].split(',').map(s => parseInt(s, 10))
    : Array.from({ length: 8 }, (_, i) => 187101 + i);
  const dir = path.join(__dirname, '..', 'evidence', '2026-12-11', 'perseed-launchpool-a');
  const rows = seeds.map(seed => analyzeSeed(JSON.parse(
    fs.readFileSync(path.join(dir, 'launchpool-armed-s' + seed + '.json'), 'utf8'))));
  const sum = summarize(rows);
  console.log(JSON.stringify({ seeds, summary: sum,
    perSeed: rows.map(r => ({ seed: r.seed, gameDays: r.gameDays, won: r.won,
      lost: r.lost, national: r.national, seat: r.seat, sat: r.sat,
      sitDay: r.sitDay, faced: r.faced, deedMet: r.deedMet,
      wave5: r.wave5Unlocked, deaths: r.deaths, deathCauses: r.deathCauses,
      signsNoted: r.signsNoted, scholarSigns: r.scholarSigns,
      aimCalls: r.aimCalls, directedEvents: r.directedEvents,
      poolDays: r.cls.filter(c => c.pool).length,
      poolDirected: r.cls.filter(c => c.pool && c.directed).length,
      blockers: r.cls.filter(c => c.pool && !c.directed)
        .map(c => c.day + ':' + c.blocker + (c.subclass ? '/' + c.subclass : '')),
      meetVoice: r.meetVoice, holderVoice: r.holderVoice.slice(0, 4) })) }, null, 2));
}
module.exports = { classifyDay, dayRecords, analyzeSeed, summarize };
