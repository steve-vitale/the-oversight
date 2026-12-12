// sweepgate-analyze-20261212.js — sweep-gate census verdict
// (arm sim-sweepgate-a). Pure classifier over perseed JSON;
// buckets frozen in
// evidence/2026-12-12/sim-sweepgate-a-prereg.md (+addendum).
// Usage: node scripts/sweepgate-analyze-20261212.js [seedsCsv] [outJson]
'use strict';
const path = require('path');
const fs = require('fs');

const BUCKETS = ['deed-met', 'sweep-fired', 'no-fit-holder',
  'fresh-sign', 'sweep-blocked', 'gate-never-asked', 'residual'];
const SWEEP_RE = /blind sweep|sweep far|range far|No fresh Producer sign|No sign worth walking/;
const STAMP_RE = /takes up the|take it up|carrying that errand|Producer errand|unclaimed errand/;

function fitOf(h) {
  return !!(h && !h.dead && !h.sick && (h.health == null || h.health >= 70));
}

// INITSTAMP candidate gates in code order (initStampTick).
// Returns {passed, firstFail} for one census candidate.
function candidateGates(c) {
  const gates = [
    ['alive', !c.dead && !c.noPerson],
    ['fit', !c.sick && (c.health == null || c.health >= 70)],
    ['not-away', !c.away],
    ['at-haven', !!c.atHaven],
    ['not-engaged', !c.engaged],
    ['not-expedition', !c.exped],
    ['range', c.maxD == null || c.maxD >= 1],
    ['armed', !!c.armed],
    ['not-table-stage', c.planStage !== 'table'],
  ];
  let passed = 0, firstFail = null;
  for (const [name, ok] of gates) {
    if (ok) passed++;
    else if (!firstFail) firstFail = name;
  }
  return { passed, firstFail };
}
function noFitSub(row) {
  if (row.holderSet && row.holderSet.seatFacedW5 == null)
    return 'other-named:seat-detail-absent';
  const cands = (row.candidates || []).filter(c => c && !c.scholar);
  if (!cands.length) return 'no-stamp-candidate-alive';
  const scored = cands.map(c => ({ c, ...candidateGates(c) }));
  scored.sort((a, b) => (b.passed - a.passed) ||
    ((b.c.armed ? 1 : 0) - (a.c.armed ? 1 : 0)) ||
    ((b.c.health || 0) - (a.c.health || 0)) ||
    (a.c.vid < b.c.vid ? -1 : a.c.vid > b.c.vid ? 1 : 0));
  const best = scored[0];
  if (!best.firstFail) return 'other-named:eligible-but-not-stamped';
  switch (best.firstFail) {
    case 'alive': return 'no-stamp-candidate-alive';
    case 'fit': return 'candidate-unfit-hp-sick';
    case 'not-away': case 'at-haven': case 'not-expedition':
      return 'candidate-absent-Haven';
    default: return 'other-named:' + best.firstFail;
  }
}

// Stopping term for one HavenTick gate-ledger entry, or
// null when the tick fired / is not a stopping tick.
// Terms in firstContactDawnAsk code order.
function tickStop(ev) {
  if (!ev || (ev.dSweeps || 0) > 0) return null;
  const pre = ev.pre;
  if (!pre) return 'other-named:stamped-mid-tick';
  const day = ev.day;
  const stage = ev.postStage != null ? ev.postStage : pre.stage;
  if (!ev.postW5seek) return 'other-named:plan-unstamped';
  if (stage !== 'party' && stage !== 'hunt') return 'stage';
  if (pre.dead) return 'other-named:holder-dead';
  if (pre.tryDay === day) return 'other-named:tryday';
  if (pre.faced5 != null && pre.faced5 >= 2) return 'other-named:deed-met-midday';
  if ((pre.uw | 0) < 5) return 'other-named:pre-unlock';
  if (pre.lastSweepDay != null && day - pre.lastSweepDay < 5) return 'cooldown';
  if (pre.freshSign) return 'fresh-sign';
  if (pre.away || pre.engaged || pre.exped) return 'holder-busy';
  // Past pre-terms: try-stamp must have landed; block term
  // replica-evaluated in code order.
  if (ev.postTryDay !== day) return 'other-named:no-try-stamp';
  if ((ev.dBlocks || 0) <= 0) return 'other-named:try-no-block-no-sweep';
  if (pre.pantryDays != null && pre.pantryDays < 3) return 'food';
  const hl = pre.holderLaunch;
  if (!hl) return 'other-named:replica-missing';
  if (!hl.ok || !hl.armed)
    return 'wound:' + (!hl.armed ? 'unarmed' : (hl.reasons[0] || 'unlaunchable'));
  if (!pre.companion) return 'other-named:replica-missing';
  if (!pre.companion.eligibleId) return 'companion';
  if (pre.maxD != null && pre.maxD < 1) return 'wound:range';
  if (pre.targetIsHaven) return 'other-named:geometry';
  return 'other-named:start-failed';
}

function neverAskedSub(row, fitIds) {
  const cands = (row.candidates || []).filter(c => c && fitIds.has(c.vid));
  if (!cands.length) return 'other-named:no-census-holder';
  const blocksOf = c => {
    const b = [];
    if (c.exped) b.push('on-expedition');
    if (c.away || !c.atHaven) b.push('away-absent');
    if (c.engaged) b.push('engaged');
    if (c.profile !== 'wanderer' && c.profile !== 'explorer') b.push('profile');
    if (c.indoorObj) b.push('indoor-objective');
    if (c.dangerTrigger) b.push('danger-trigger');
    return b;
  };
  cands.sort((a, b) => blocksOf(a).length - blocksOf(b).length);
  const b = blocksOf(cands[0]);
  return b.length ? b[0] : 'other-named:upstream';
}

function classifySeed(j) {
  const dailyAll = (j.daily || []).slice().sort((a, b) => a.day - b.day);
  const byDay = new Map();
  for (const d of dailyAll) if (!byDay.has(d.day)) byDay.set(d.day, d);
  const rows = [...byDay.values()].sort((a, b) => a.day - b.day);
  const sitOk = (j.sitAttempts || []).find(a => a.ret && a.ret.ok) || null;
  const sitDay = sitOk ? sitOk.day : null;
  const endDay = sitDay != null ? sitDay : j.gameDays;
  let unlockDay = null;
  for (const d of rows) {
    const uw = ((d.w5 || {}).unlockedWave != null) ? d.w5.unlockedWave : d.unlockedWave;
    if (uw >= 5) { unlockDay = d.day; break; }
  }
  if (unlockDay == null) {
    const beat = (j.unlockBeats || []).find(b => (b.wave | 0) >= 5);
    if (beat) unlockDay = beat.day;
  }
  const gateByDay = new Map();
  for (const ev of (j.sweepGateEv || [])) {
    if (!gateByDay.has(ev.day)) gateByDay.set(ev.day, []);
    gateByDay.get(ev.day).push(ev);
  }
  const bondsByDay = new Map();
  for (const b of (j.bondsEv || [])) {
    if (!bondsByDay.has(b.day)) bondsByDay.set(b.day, []);
    bondsByDay.get(b.day).push(b);
  }
  const days = [];
  const buckets = {}; for (const b of BUCKETS) buckets[b] = 0;
  const subs = {};
  let deedMetDay = null;
  if (unlockDay != null) {
    for (let day = unlockDay; day <= endDay; day++) {
      const row = byDay.get(day) || null;
      const prev = byDay.get(day - 1) || null;
      const facedEntering = prev && prev.faced5 != null ? prev.faced5
        : (row && row.faced5 != null ? row.faced5 : null);
      if (deedMetDay == null && row && row.faced5 != null && row.faced5 >= 2)
        deedMetDay = day;
      const evs = gateByDay.get(day) || [];
      const sweeps = evs.reduce((t, e) => t + (e.dSweeps || 0), 0);
      const blocks = evs.reduce((t, e) => t + (e.dBlocks || 0), 0);
      // Fit holders observed that day: census + gate ledger
      // + bonds snapshots.
      const fitIds = new Set();
      if (row) for (const h of ((row.w5 || {}).holders || []))
        if (fitOf(h)) fitIds.add(h.vid);
      if (row && row.holderSet) for (const vid of (row.holderSet.fitHolders || []))
        fitIds.add(vid);
      for (const ev of evs) if (ev.pre && fitOf(ev.pre)) fitIds.add(ev.vid);
      for (const b of (bondsByDay.get(day) || [])) {
        for (const vid of ((b.pre || {}).fitHolders || [])) fitIds.add(vid);
        for (const vid of ((b.post || {}).fitHolders || [])) fitIds.add(vid);
      }
      const fresh = !!(row && row.freshSign) ||
        evs.some(e => e.pre && e.pre.freshSign);
      const tickedFit = evs.some(e => fitIds.has(e.vid));
      let bucket, sub = null;
      const tags = [];
      if (!row) { bucket = 'residual'; sub = 'missing-census'; }
      else if (facedEntering != null && facedEntering >= 2) bucket = 'deed-met';
      else if (sweeps > 0) {
        bucket = 'sweep-fired';
        if (!fitIds.size) tags.push('fired-without-fit-holder');
      } else if (!fitIds.size) {
        bucket = 'no-fit-holder'; sub = noFitSub(row);
        if (blocks > 0) tags.push('block-without-fit-holder');
      } else if (fresh && blocks === 0) {
        bucket = 'fresh-sign';
        tags.push(tickedFit ? 'tick-reached' : 'no-tick');
      } else if (evs.length) {
        // First stopping tick in recorded order; fresh-sign
        // stops only count when no block that day (handled
        // above), tryday stops defer to the earlier stop.
        let stop = null;
        for (const ev of evs) {
          const s = tickStop(ev);
          if (!s) continue;
          if (s === 'other-named:tryday' && stop) continue;
          if (!stop) stop = s;
          if (stop !== 'other-named:tryday') break;
        }
        if (stop === 'fresh-sign') bucket = 'fresh-sign';
        else if (stop) { bucket = 'sweep-blocked'; sub = stop; }
        else { bucket = 'residual'; sub = 'tick-no-stop'; }
      } else {
        bucket = 'gate-never-asked'; sub = neverAskedSub(row, fitIds);
      }
      buckets[bucket]++;
      if (sub) subs[bucket + '/' + sub] = (subs[bucket + '/' + sub] || 0) + 1;
      days.push({ day, bucket, sub, tags, fitHolders: [...fitIds],
        faced5: row ? row.faced5 : null, sweeps, blocks,
        ticks: evs.length, freshSign: fresh });
    }
  }
  const facedSet = new Set();
  for (const d of rows) for (const id of ((d.w5 || {}).facedW5 || [])) facedSet.add(id);
  let facedAtSit = null;
  if (sitDay != null) {
    const r = rows.filter(d => d.day <= sitDay);
    facedAtSit = r.length ? ((r[r.length - 1].w5 || {}).facedW5 || []).length : 0;
  }
  const sweepLines = (j.says || []).filter(s => SWEEP_RE.test(s.line || ''))
    .map(s => ({ day: s.day, line: s.line }));
  const stampLines = (j.says || []).filter(s => STAMP_RE.test(s.line || ''))
    .map(s => ({ day: s.day, line: s.line }));
  return {
    seed: j.seed, gameDays: j.gameDays, won: !!j.won, lost: !!j.villageLost,
    national: rows.some(d => d.nationalLive),
    fullEver: rows.some(d => d.seat && d.seat.seat === 'full'),
    wave5: unlockDay != null, unlockDay, sitDay, sat: !!sitOk, endDay,
    facedEver: facedSet.size, facedAtSit,
    deedMetAtSit: !!(sitOk && facedAtSit >= 2), deedMetDay,
    windowDays: days.length, buckets, subs, days,
    fitHolderDays: days.filter(d => d.fitHolders.length).length,
    zeroFitHolder: unlockDay != null &&
      !days.some(d => d.fitHolders.length),
    sweeps: (j.stats && j.stats.firstContactSweeps) || 0,
    voices: (j.stats && j.stats.firstContactVoices) || 0,
    blocks: (j.stats && j.stats.firstContactBlocks) || 0,
    noCompanion: (j.stats && j.stats.firstContactNoCompanion) || 0,
    initStamps: (j.stats && j.stats.initStamps) || 0,
    sweepLines, stampLines,
    starvation: (j.deaths || []).filter(d => d.cause === 'starvation').length,
    deaths: (j.deaths || []).length,
    errors: (j.instrumentErrors || []).length,
    errorList: j.instrumentErrors || [],
  };
}

function pooled(rows) {
  const med = rows.map(r => r.gameDays).sort((a, b) => a - b);
  const buckets = {}; for (const b of BUCKETS) buckets[b] = 0;
  const subs = {};
  for (const r of rows) {
    for (const b of BUCKETS) buckets[b] += r.buckets[b] || 0;
    for (const k of Object.keys(r.subs)) subs[k] = (subs[k] || 0) + r.subs[k];
  }
  const classified = BUCKETS.reduce((t, b) => t + buckets[b], 0);
  const otherNamed = Object.keys(subs)
    .filter(k => k.includes('other-named'))
    .reduce((t, k) => t + subs[k], 0);
  const errors = rows.reduce((t, r) => t + r.errors, 0);
  const go = buckets.residual === 0 && classified > 0 &&
    otherNamed <= classified / 2 && errors === 0;
  return {
    n: rows.length, classifiedDays: classified, buckets, subs,
    otherNamedDays: otherNamed, residual: buckets.residual,
    verdict: go ? 'GO' : 'NO-GO', errors,
    national: rows.filter(r => r.national).length,
    fullEver: rows.filter(r => r.fullEver).length,
    wins: rows.filter(r => r.won).length,
    wave5: rows.filter(r => r.wave5).length,
    facedPooled: rows.reduce((t, r) => t + r.facedEver, 0),
    deedMetAtSit: rows.filter(r => r.deedMetAtSit).length,
    deedMetEver: rows.filter(r => r.deedMetDay != null).length,
    sat: rows.filter(r => r.sat).length,
    medianGameDays: med.length ? med[Math.floor(med.length / 2)] : null,
    lost: rows.filter(r => r.lost).length,
    starvation: rows.reduce((t, r) => t + r.starvation, 0),
    deaths: rows.reduce((t, r) => t + r.deaths, 0),
    sweeps: rows.reduce((t, r) => t + r.sweeps, 0),
    voices: rows.reduce((t, r) => t + r.voices, 0),
    blocks: rows.reduce((t, r) => t + r.blocks, 0),
    noCompanion: rows.reduce((t, r) => t + r.noCompanion, 0),
    initStamps: rows.reduce((t, r) => t + r.initStamps, 0),
    zeroFitSeeds: rows.filter(r => r.zeroFitHolder).map(r => r.seed),
    neverUnlockSeeds: rows.filter(r => !r.wave5).map(r => r.seed),
  };
}

if (require.main === module) {
  const seeds = (process.argv[2] || '').split(',').map(Number).filter(Boolean);
  const dir = path.join(__dirname, '..', 'evidence', '2026-12-12', 'perseed-sweepgate-a');
  const rows = seeds.map(seed => classifySeed(JSON.parse(
    fs.readFileSync(path.join(dir, 'sweepgate-armed-s' + seed + '.json'), 'utf8'))));
  const out = { seeds, rows, pooled: pooled(rows) };
  if (process.argv[3]) fs.writeFileSync(process.argv[3], JSON.stringify(out, null, 2) + '\n');
  for (const r of rows)
    console.log(JSON.stringify({ seed: r.seed, uw5: r.wave5, unlockDay: r.unlockDay,
      endDay: r.endDay, window: r.windowDays, buckets: r.buckets, subs: r.subs,
      faced: r.facedEver, deedMetDay: r.deedMetDay, sat: r.sat, won: r.won,
      national: r.national, full: r.fullEver, sweeps: r.sweeps, blocks: r.blocks,
      errors: r.errors }));
  console.log(JSON.stringify(out.pooled, null, 2));
  for (const r of rows) for (const s of r.sweepLines)
    console.log('SWEEP seed ' + r.seed + ' d' + s.day + ': ' + s.line);
}
module.exports = { classifySeed, pooled, tickStop, noFitSub, candidateGates, BUCKETS };
