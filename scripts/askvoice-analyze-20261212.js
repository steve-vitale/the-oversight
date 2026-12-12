// askvoice-analyze-20261212.js — paired ASKVOICE verdict
// (arm sim-askvoice-a). Gate-ledger classifier reused verbatim
// from companionsupply-analyze-20261212.js; paired bars frozen
// in evidence/2026-12-12/sim-askvoice-a-prereg.md: truthfulness
// of faced claim vs ledger at say time, block voice == residual
// block-days, identity modulo voice, variety, guardrails flat.
// Usage: node scripts/askvoice-analyze-20261212.js [seedsCsv] [outJson]
'use strict';
const path = require('path');
const fs = require('fs');

const BUCKETS = ['deed-met', 'sweep-fired', 'no-fit-holder',
  'fresh-sign', 'sweep-blocked', 'gate-never-asked', 'residual'];
const SWEEP_RE = /blind sweep|sweep far|range far|No fresh Producer sign|No sign worth walking/;
const STAMP_RE = /takes up the|take it up|carrying that errand|Producer errand|unclaimed errand/;
// Deedparty ask templates only (win-plan deedpartyAskVoice):
// stamp/sweep/table lines also say 'seen by one' — excluded.
const ASK_RE = /Walk with me\?|beside me when a Producer|seen by (one|the first one|a second one) with me|deed is met — two|ledger asks nothing more/;
const BLOCK_RE = /Nobody asked can walk|No one asked can go|everybody asked has to stay/;
// Faced claim class parsed from ask-line markers (prereg (a)).
// Order matters: faced>=2 and faced-0 markers before faced-1
// ("a second Producer" also appears in old control template).
function claimedClass(line) {
  if (/already counts two Producers faced|deed is met|Two Producers already faced/.test(line)) return 2;
  if (/faced none yet|Not one Producer faced yet/.test(line)) return 0;
  if (/One Producer faced, one to go|a second Producer|faced one kind|one Producer faced\. Come/.test(line)) return 1;
  // Old control templates: "second Producer faced" claims 1;
  // neutral templates claim nothing parseable.
  if (/second Producer faced/.test(line)) return 1;
  return null;
}
function facedClass(f) { return f == null ? null : (f >= 2 ? 2 : f); }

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
      if (!row) tags.push('missing-census-classified-from-ledger');
      if (!row && !evs.length && !(bondsByDay.get(day) || []).length) {
        bucket = 'residual'; sub = 'missing-census';
      } else if (facedEntering != null && facedEntering >= 2) bucket = 'deed-met';
      else if (sweeps > 0) {
        bucket = 'sweep-fired';
        if (!fitIds.size) tags.push('fired-without-fit-holder');
      } else if (!fitIds.size && row) {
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
      } else if (row) {
        bucket = 'gate-never-asked'; sub = neverAskedSub(row, fitIds);
      } else { bucket = 'residual'; sub = 'missing-census-unclassifiable'; }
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
  const holderProfiles = {};
  for (const d of rows) for (const c of (d.candidates || []))
    if (c && c.w5seek && c.profile) holderProfiles[c.vid] = c.profile;
  const sweepLines = (j.says || []).filter(s => SWEEP_RE.test(s.line || ''))
    .map(s => ({ day: s.day, line: s.line }));
  const stampLines = (j.says || []).filter(s => STAMP_RE.test(s.line || ''))
    .map(s => ({ day: s.day, line: s.line }));
  const askLines = (j.says || []).filter(s => ASK_RE.test(s.line || ''))
    .map(s => ({ day: s.day, faced5: s.faced5 != null ? s.faced5 : null,
      claimed: claimedClass(s.line || ''), line: s.line }));
  const blockLines = (j.says || []).filter(s => BLOCK_RE.test(s.line || ''))
    .map(s => ({ day: s.day, faced5: s.faced5 != null ? s.faced5 : null, line: s.line }));
  const residualDays = [...new Set((j.sweepGateEv || [])
    .filter(e => (e.dResidualBlocks || 0) > 0).map(e => e.day))].sort((x, y) => x - y);
  return {
    seed: j.seed, leg: j.leg, gameDays: j.gameDays, won: !!j.won, lost: !!j.villageLost,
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
    holderBypassTicks: (j.stats && j.stats.holderBypassTicks) || 0,
    deedpartyLaunches: (j.stats && j.stats.deedpartyLaunches) || 0,
    deedpartyWidened: (j.stats && j.stats.deedpartyWidened) || 0,
    deedpartyFallbacks: (j.stats && j.stats.deedpartyFallbacks) || 0,
    deedpartyVoices: (j.stats && j.stats.deedpartyVoices) || 0,
    sweepLines, stampLines, askLines, blockLines, residualDays,
    deedpartyResidualBlocks: (j.stats && j.stats.deedpartyResidualBlocks) || 0,
    deedpartyBlockVoices: (j.stats && j.stats.deedpartyBlockVoices) || 0,
    starvation: (j.deaths || []).filter(d => d.cause === 'starvation').length,
    deaths: (j.deaths || []).length,
    villageDeaths: (j.deaths || []).length,
    personDeaths: (j.deaths || []).filter(d => d.kind === 'person' || d.kind === 'villager').length,
    holderProfiles,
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
    facedCapped2: rows.reduce((t, r) => t + Math.min(2, r.facedEver), 0),
    companionBlockDays: subs['sweep-blocked/companion'] || 0,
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
    holderBypassTicks: rows.reduce((t, r) => t + r.holderBypassTicks, 0),
    deedpartyLaunches: rows.reduce((t, r) => t + (r.deedpartyLaunches || 0), 0),
    deedpartyWidened: rows.reduce((t, r) => t + (r.deedpartyWidened || 0), 0),
    deedpartyFallbacks: rows.reduce((t, r) => t + (r.deedpartyFallbacks || 0), 0),
    deedpartyVoices: rows.reduce((t, r) => t + (r.deedpartyVoices || 0), 0),
    askLines: rows.reduce((t, r) => t + (r.askLines || []).length, 0),
    blockLines: rows.reduce((t, r) => t + (r.blockLines || []).length, 0),
    residualBlocks: rows.reduce((t, r) => t + (r.deedpartyResidualBlocks || 0), 0),
    residualBlockDays: rows.reduce((t, r) => t + (r.residualDays || []).length, 0),
    blockVoices: rows.reduce((t, r) => t + (r.deedpartyBlockVoices || 0), 0),
    askTruth: (() => { let ok = 0, bad = 0, unparsed = 0;
      for (const r of rows) for (const s of (r.askLines || [])) {
        if (s.claimed == null) unparsed++;
        else if (s.claimed === facedClass(s.faced5)) ok++; else bad++; }
      return { ok, bad, unparsed }; })(),
    askByClass: (() => { const c = { 0: 0, 1: 0, 2: 0, null: 0 };
      for (const r of rows) for (const s of (r.askLines || []))
        c[s.claimed == null ? 'null' : s.claimed]++;
      return c; })(),
    askVariety: (() => { const counts = {};
      for (const r of rows) for (const s of (r.askLines || [])) {
        const norm = (s.line || '').replace(/^[A-Z][a-z]+/, 'H')
          .replace(/\b[A-Z][a-z]+\b/g, 'N');
        counts[norm] = (counts[norm] || 0) + 1; }
      const vals = Object.values(counts);
      const tot = vals.reduce((t, x) => t + x, 0);
      return { distinct: vals.length, total: tot,
        maxShare: tot ? +(Math.max(...vals) / tot).toFixed(3) : null,
        counts }; })(),
    profileNeverAsked: subs['gate-never-asked/profile'] || 0,
    stampLines: rows.reduce((t, r) => t + r.stampLines.length, 0),
    villageDeathsPerRun: rows.length ? +(rows.reduce((t, r) => t + r.villageDeaths, 0) / rows.length).toFixed(3) : null,
    personDeaths: rows.reduce((t, r) => t + r.personDeaths, 0),
    neverAsked: buckets['gate-never-asked'],
    noFitDays: buckets['no-fit-holder'],
    preDeedDays: classified - buckets['deed-met'],
    holderProfileCounts: (() => { const c = {}; for (const r of rows)
      for (const vid of Object.keys(r.holderProfiles || {})) {
        const pr = r.holderProfiles[vid]; c[pr] = (c[pr] || 0) + 1; } return c; })(),
    rangerHolderShare: (() => { let tot = 0, rng = 0; for (const r of rows)
      for (const vid of Object.keys(r.holderProfiles || {})) { tot++;
        if (r.holderProfiles[vid] === 'wanderer' || r.holderProfiles[vid] === 'explorer') rng++; }
      return tot ? +(rng / tot).toFixed(3) : null; })(),
    zeroFitSeeds: rows.filter(r => r.zeroFitHolder).map(r => r.seed),
    neverUnlockSeeds: rows.filter(r => !r.wave5).map(r => r.seed),
  };
}

function verdict(controlRows, armedRows) {
  const c = pooled(controlRows), a = pooled(armedRows);
  const gate = c.errors === 0 && a.errors === 0 && c.residual === 0
    && a.residual === 0 && c.n === a.n && c.n > 0;
  // (a) truthfulness armed 100%, contact floor ask>=6 pooled
  const truth = a.askTruth.bad === 0 && a.askTruth.unparsed === 0
    && a.askLines > 0;
  const askContact = a.askLines >= 6;
  // (b) block voice == residual block-days, none control/spurious
  const spurious = armedRows.some(r => (r.blockLines || [])
    .some(s => !(r.residualDays || []).includes(s.day)));
  const dupBlockDay = armedRows.some(r => {
    const days = (r.blockLines || []).map(s => s.day);
    return new Set(days).size !== days.length; });
  const block = a.blockLines === a.blockVoices
    && a.blockVoices === a.residualBlockDays
    && a.blockVoices <= a.residualBlocks
    && c.blockLines === 0 && c.blockVoices === 0
    && !spurious && !dupBlockDay;
  const blockContact = a.residualBlockDays >= 1;
  // (c) identity modulo voice, per seed
  const ID_FIELDS = ['won','national','sat','fullEver','deedMetAtSit',
    'deedMetDay','facedEver','wave5','lost','gameDays','deaths',
    'personDeaths','starvation','sweeps','blocks','noCompanion',
    'deedpartyLaunches','deedpartyWidened','deedpartyFallbacks',
    'deedpartyVoices','deedpartyResidualBlocks','initStamps'];
  const bySeed = new Map(controlRows.map(r => [r.seed, r]));
  const identityDiffs = [];
  for (const r of armedRows) {
    const o = bySeed.get(r.seed);
    if (!o) { identityDiffs.push({ seed: r.seed, field: 'missing-control' }); continue; }
    for (const f of ID_FIELDS)
      if (o[f] !== r[f]) identityDiffs.push({ seed: r.seed, field: f, control: o[f], armed: r[f] });
  }
  const identity = identityDiffs.length === 0 && armedRows.length === controlRows.length;
  // (d) variety
  const variety = a.askVariety.distinct >= 3
    && a.askVariety.maxShare != null && a.askVariety.maxShare <= 0.67;
  // (e) guardrails flat (implied by identity, reported)
  const guardrails = a.wins === c.wins && a.national === c.national
    && a.fullEver === c.fullEver && a.deedMetAtSit === c.deedMetAtSit
    && a.deaths === c.deaths && a.medianGameDays === c.medianGameDays;
  const voice = a.stampLines === a.initStamps && c.stampLines === c.initStamps
    && a.voices === a.sweeps && c.voices === c.sweeps
    && a.askLines === a.deedpartyVoices && c.askLines === c.deedpartyVoices;
  const insufficient = !askContact || !blockContact;
  const pilotKill = !gate || !truth || !identity || !block || !voice;
  let v = 'NO-GO';
  if (!gate) v = 'INVALID';
  else if (truth && block && identity && guardrails && voice && insufficient
    && (!askContact || variety))
    v = 'INSUFFICIENT-DATA';
  else if (truth && block && identity && variety && guardrails && voice) v = 'GO';
  return { verdict: v, gate, truth, askContact, block, blockContact,
    spurious, dupBlockDay, identity, identityDiffs, variety,
    guardrails, voice, insufficient, pilotKill, control: c, armed: a };
}
if (require.main === module) {
  const seeds = (process.argv[2] || '').split(',').map(Number).filter(Boolean);
  const dir = path.join(__dirname, '..', 'evidence', '2026-12-12', 'perseed-askvoice-a');
  const load = leg => seeds.map(seed => classifySeed(JSON.parse(
    fs.readFileSync(path.join(dir, 'askvoice-' + leg + '-s' + seed + '.json'), 'utf8'))));
  const controlRows = load('control'), armedRows = load('armed');
  const out = { seeds, controlRows, armedRows, ...verdict(controlRows, armedRows) };
  if (process.argv[3]) fs.writeFileSync(process.argv[3], JSON.stringify(out, null, 2) + '\n');
  for (const r of controlRows.concat(armedRows))
    console.log(JSON.stringify({ seed: r.seed, leg: r.leg, uw5: r.wave5,
      unlockDay: r.unlockDay, endDay: r.endDay, window: r.windowDays,
      buckets: r.buckets, subs: r.subs, faced: r.facedEver,
      deedMetDay: r.deedMetDay, sat: r.sat, won: r.won,
      national: r.national, full: r.fullEver, sweeps: r.sweeps,
      blocks: r.blocks, initStamps: r.initStamps,
      holderProfiles: r.holderProfiles, deaths: r.deaths,
      personDeaths: r.personDeaths, errors: r.errors }));
  console.log(JSON.stringify({ verdict: out.verdict, gate: out.gate,
    truth: out.truth, askContact: out.askContact, block: out.block,
    blockContact: out.blockContact, spurious: out.spurious,
    identity: out.identity, identityDiffs: out.identityDiffs,
    variety: out.variety, guardrails: out.guardrails,
    voice: out.voice, insufficient: out.insufficient,
    pilotKill: out.pilotKill,
    control: out.control, armed: out.armed }, null, 2));
  for (const r of armedRows) for (const s of r.stampLines)
    console.log('STAMP armed seed ' + r.seed + ' d' + s.day + ': ' + s.line);
  for (const r of controlRows) for (const s of r.stampLines)
    console.log('STAMP control seed ' + r.seed + ' d' + s.day + ': ' + s.line);
  for (const r of armedRows) for (const s of r.sweepLines)
    console.log('SWEEP armed seed ' + r.seed + ' d' + s.day + ': ' + s.line);
  for (const r of controlRows) for (const s of r.sweepLines)
    console.log('SWEEP control seed ' + r.seed + ' d' + s.day + ': ' + s.line);
  for (const r of armedRows) for (const s of r.askLines)
    console.log('ASK armed seed ' + r.seed + ' d' + s.day + ' faced5=' + s.faced5 + ' claimed=' + s.claimed + ': ' + s.line);
  for (const r of controlRows) for (const s of r.askLines)
    console.log('ASK control seed ' + r.seed + ' d' + s.day + ' faced5=' + s.faced5 + ' claimed=' + s.claimed + ': ' + s.line);
  for (const r of armedRows) for (const s of r.blockLines)
    console.log('BLOCK armed seed ' + r.seed + ' d' + s.day + ': ' + s.line);
  for (const r of controlRows) for (const s of r.blockLines)
    console.log('BLOCK control seed ' + r.seed + ' d' + s.day + ': ' + s.line);
}
module.exports = { classifySeed, pooled, verdict, tickStop, noFitSub, candidateGates, BUCKETS, claimedClass, facedClass, ASK_RE, BLOCK_RE };
