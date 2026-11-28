#!/usr/bin/env node
// scripts/analyze-bundledefer-a.js — sim-bundledefer-a analyzer.
// Reads ONLY the per-seed JSONs the bundledefer driver wrote (never
// re-sims, never recomputes readiness from anywhere but the
// snapshot's own stored fields). The judge is the prereg §1 frozen
// bars, SPLIT per sitpolicy §8: lesser-reached >=6/8 AND
// seated-given-lesser >=3/4 AND tribute delivered >=1/8, with the
// pool floor, coverage, reconciliation, and instrument bars. Wins
// are reported, never judged. Feast/charter deliveries are
// descriptive (0/8 expected — the bundle is disabled); a nonzero
// feast delivery is an anomaly flag, never a pass.
//
// Usage:
//   node scripts/analyze-bundledefer-a.js [--outdir <dir>] [--json]
//   node scripts/analyze-bundledefer-a.js --selftest
// Exit 0 on GO, 1 on NO-GO (or selftest failure).
'use strict';
const fs = require('fs');
const path = require('path');
const REPO = path.join(__dirname, '..');
const OUTDIR = process.env.OUTDIR || path.join(REPO, 'evidence', '2026-11-28', 'perseed-bundledefer-a-arm');
const SEEDS = (process.env.SEEDS || '113601,113602,113603,113604,113605,113606,113607,113608')
  .split(',').map(s => parseInt(s.trim(), 10)).filter(Number.isFinite);

const CAPSTONE_KINDS = ['military_tribute', 'trade_charter', 'feast_embassy'];

// recomputeReady(kind, entry): the stored `ready` boolean,
// recomputed from the entry's OWN stored fields. Returns true/false,
// or null when the stored fields cannot decide (read error, missing
// inputs) — null is "not recomputable", never a mismatch.
function recomputeReady(kind, entry) {
  if (!entry || typeof entry !== 'object' || entry.error) return null;
  if (entry.reason === 'delivered') return false; // already delivered reads not-ready
  if (entry.reason === 'read-error' || entry.reason === 'unknown-capstone' || entry.reason === 'unknown-kind') return null;
  if (kind === 'military_tribute') {
    if (typeof entry.veterans !== 'number' || typeof entry.need !== 'number') return null;
    return entry.veterans >= entry.need;
  }
  if (kind === 'trade_charter') {
    if (typeof entry.charteredLinks !== 'number') return null;
    const scaleOk = !entry.scale ? true : (entry.scale === 'national' || entry.scale === 'global');
    return entry.charteredLinks > 0 && scaleOk;
  }
  if (kind === 'feast_embassy') {
    if (typeof entry.stage !== 'number' || typeof entry.needStage !== 'number' || typeof entry.bundle !== 'boolean') return null;
    return entry.stage >= entry.needStage && entry.bundle;
  }
  return null;
}

// recomputeDeliverable(kind, entry): the stored `deliverable`,
// recomputed from the entry's OWN stored fields.
function recomputeDeliverable(kind, entry) {
  if (!entry || typeof entry !== 'object' || entry.error) return null;
  const ready = recomputeReady(kind, entry);
  if (ready === null) return null;
  if (!ready) return false;
  if (kind === 'military_tribute') {
    if (typeof entry.payable !== 'number') return null;
    return entry.payable >= 2;
  }
  return true;
}

// reconcileRow(row): stored-vs-recomputed readiness on EVERY
// snapshot of the row, plus the end table vs the last snapshot.
// Returns mismatch strings (empty = clean).
function reconcileRow(row) {
  const mismatches = [];
  const snaps = row.snapshots || [];
  if (!snaps.length) { mismatches.push('no-snapshots'); return mismatches; }
  for (const s of snaps) {
    if (!s.readiness) { mismatches.push(`day ${s.day}: readiness-null`); continue; }
    for (const kind of CAPSTONE_KINDS) {
      const e = s.readiness[kind];
      if (!e) { mismatches.push(`day ${s.day} ${kind}: entry-missing`); continue; }
      if (e.error) continue; // read errors are counted by coverage/instrument, not reconciled
      const re = recomputeReady(kind, e);
      if (re !== null && !!e.ready !== re) mismatches.push(`day ${s.day} ${kind}: stored-ready=${!!e.ready} recomputed=${re}`);
      const rd = recomputeDeliverable(kind, e);
      if (rd !== null && !!e.deliverable !== rd) mismatches.push(`day ${s.day} ${kind}: stored-deliverable=${!!e.deliverable} recomputed=${rd}`);
    }
  }
  const last = snaps[snaps.length - 1];
  if (row.end && row.end.readiness) {
    if (JSON.stringify(row.end.readiness) !== JSON.stringify(last.readiness)) mismatches.push('row.end.readiness != last-snapshot-readiness');
  } else if (row.end) mismatches.push('row.end.readiness-null');
  if (row.end && row.end.delivered !== last.delivered) mismatches.push(`row.end.delivered=${row.end.delivered} != last-snapshot-delivered=${last.delivered}`);
  if (row.end && row.end.gate && last.gate && JSON.stringify(row.end.gate) !== JSON.stringify(last.gate)) mismatches.push('row.end.gate != last-snapshot-gate');
  return mismatches;
}

function modeReason(snaps, kind) {
  const counts = {};
  for (const s of snaps) {
    const e = s.readiness && s.readiness[kind];
    if (!e) continue;
    const r = e.error ? ('error:' + String(e.error).slice(0, 40)) : (e.reason || 'none');
    counts[r] = (counts[r] || 0) + 1;
  }
  let best = null, bestN = 0;
  for (const [r, n] of Object.entries(counts)) if (n > bestN) { best = r; bestN = n; }
  return { reason: best, days: bestN, counts };
}

function waveMaxOf(snaps) {
  // Highest wave faced, from the snapshots' OWN stored gate
  // counts (w1..w5 = waves faced). A snapshot with no gate
  // contributes nothing; a run that never faces wave 4 reads 3
  // or below. Used for the wave-reach comparison against the
  // frozen reference legs.
  let m = 0;
  for (const s of snaps || []) {
    const g = s.gate;
    if (!g) continue;
    for (let w = 5; w >= 1; w--) {
      if ((g['w' + w] | 0) > 0) { if (w > m) m = w; break; }
    }
  }
  return m;
}

function analyzeRow(row) {
  const snaps = row.snapshots || [];
  const last = snaps.length ? snaps[snaps.length - 1] : (row.end || {});
  const aliveDay80 = snaps.some(s => (s.day | 0) >= 80);
  const perKind = {};
  for (const kind of CAPSTONE_KINDS) {
    const readySnaps = snaps.filter(s => s.readiness && s.readiness[kind] && s.readiness[kind].ready);
    const delivSnaps = snaps.filter(s => s.readiness && s.readiness[kind] && s.readiness[kind].deliverable);
    const readyButNotDeliverable = snaps.filter(s => s.readiness && s.readiness[kind] && s.readiness[kind].ready && !s.readiness[kind].deliverable).length;
    const firstReady = readySnaps.length ? readySnaps[0].day : null;
    const firstDeliverable = delivSnaps.length ? delivSnaps[0].day : null;
    const lastEntry = (last.readiness && last.readiness[kind]) || null;
    perKind[kind] = {
      firstReadyDay: firstReady, readyDays: readySnaps.length,
      firstDeliverableDay: firstDeliverable, deliverableDays: delivSnaps.length,
      readyButNotDeliverableDays: readyButNotDeliverable,
      dominantBlocker: modeReason(snaps, kind),
      endReady: lastEntry ? !!lastEntry.ready : null,
      endReason: lastEntry ? (lastEntry.reason || null) : null,
      endEntry: lastEntry,
    };
  }
  const anyReady = CAPSTONE_KINDS.some(k => perKind[k].readyDays > 0);
  const anyDeliverable = CAPSTONE_KINDS.some(k => perKind[k].deliverableDays > 0);
  return {
    seed: row.seed, days: row.days, gameDays: row.gameDays, endReason: row.endReason,
    won: !!row.won, winDay: (typeof row.winDay === 'number') ? row.winDay : null,
    maxRank: row.maxRank, finalRank: row.finalRank,
    table: !!row.table, entered: !!row.entered, seated: !!row.seated,
    lesserReached: (row.markers && typeof row.markers.firstLesserDay === 'number'),
    lesserDay: (row.markers && typeof row.markers.firstLesserDay === 'number') ? row.markers.firstLesserDay : null,
    waveMax: waveMaxOf(snaps), wave4Reached: waveMaxOf(snaps) >= 4, wave5Reached: waveMaxOf(snaps) >= 5,
    seatDay: (typeof row.seatDay === 'number') ? row.seatDay : null,
    seatKind: row.seatKind || null, pathWalked: row.pathWalked || null,
    drainAnswers: row.drainAnswers || 0, sitOkCount: row.sitOkCount || 0,
    bundleAttempts: (row.bundleAttempts || []).slice(),
    bundleOkDays: (row.bundleAttempts || []).filter(a => a.ok).map(a => a.day),
    courtAnswers: (row.courtAnswers || []).slice(),
    courtCount: row.courtCount || 0, courtUnknown: row.courtUnknown || 0,
    deaths: (row.deaths && row.deaths.summary) ? row.deaths.summary : null,
    deathErrors: ((row.deaths && row.deaths.errors) || []).length,
    arcMax: row.arcMax,
    aliveDay80,
    finalSeat: (row.end && row.end.seat) || 'none',
    finalGateOk: (row.end && row.end.gate) ? !!row.end.gate.ok : null,
    finalLadderPeak: (row.end && typeof row.end.ladderPeak === 'number') ? row.end.ladderPeak : null,
    finalDelivered: (row.end && row.end.delivered) || null,
    deliveryAttempts: (row.deliveryAttempts || []).slice(),
    deliveryOkDays: (row.deliveryAttempts || []).filter(a => a.ok).map(a => a.day),
    paymentVerified: (typeof row.paymentVerified === 'boolean') ? row.paymentVerified : null,
    anyReady, anyDeliverable,
    perKind,
    firstRegionalDay: (row.markers && row.markers.firstRegionalDay) ?? null,
    firstNationalDay: (row.markers && row.markers.firstNationalDay) ?? null,
    firstWaitingDay: row.firstWaitingDay ?? null,
    firstEnteredDay: row.firstEnteredDay ?? null,
    waitingDays: row.waitingDays || 0,
    overtimeEnd: (last && typeof last.overtime === 'number') ? last.overtime : null,
    popEnd: (row.end && typeof row.end.pop === 'number') ? row.end.pop : null,
    gateErrors: row.gateErrors || 0,
    readinessErrors: row.readinessErrors || 0,
    firesideCount: row.firesideCount || 0,
    tableLinesCount: row.tableLinesCount || 0,
    reconciliation: reconcileRow(row),
  };
}

function medianOf(arr) {
  if (!arr.length) return null;
  const s = arr.slice().sort((a, b) => a - b);
  return s[Math.floor(s.length / 2)];
}

function judge(analyzed, rows) {
  // Prereg §1 frozen bars, SPLIT per sitpolicy §8: the ladder
  // (lesser-reached) and the sitting mechanism (seated-given-
  // lesser) are judged separately, and the delivery bar is
  // per-kind (tribute only — feast/charter are descriptive).
  const poolAlive80 = analyzed.filter(a => a.aliveDay80).length;
  const poolFloor = poolAlive80 >= 6;
  const totalSnaps = rows.reduce((n, r) => n + ((r.snapshots || []).length), 0);
  const completeSnaps = rows.reduce((n, r) => n + ((r.snapshots || []).filter(s => s.readiness && !s.readinessError).length), 0);
  const coverage = totalSnaps ? completeSnaps / totalSnaps : 0;
  const coverageOk = coverage >= 0.95;
  const mismatches = analyzed.reduce((n, a) => n + a.reconciliation.length, 0);
  const reconciliationOk = mismatches === 0;
  const instrumentErrors = rows.reduce((n, r) => n + ((r.errors || []).length) + (r.gateErrors || 0) + (r.readinessErrors || 0) + ((r.deaths && r.deaths.errors) ? r.deaths.errors.length : 0), 0);
  const instrumentOk = instrumentErrors === 0;
  const sniffTable = analyzed.some(a => a.table);
  const sniffRegional = analyzed.some(a => (a.maxRank === 'regional' || a.maxRank === 'national' || a.maxRank === 'global'));
  // Readiness machinery live: every kind returned a well-formed read
  // ({kind, ready boolean, reason string}) on at least one snapshot.
  let sniffReadiness = true;
  const sniffKinds = {};
  for (const kind of CAPSTONE_KINDS) {
    const ok = rows.some(r => (r.snapshots || []).some(s => {
      const e = s.readiness && s.readiness[kind];
      return e && !e.error && typeof e.ready === 'boolean' && typeof e.reason === 'string';
    }));
    sniffKinds[kind] = ok;
    if (!ok) sniffReadiness = false;
  }
  const sniffSeated = analyzed.some(a => a.seated);
  const sniffOk = sniffTable && sniffRegional && sniffReadiness && sniffSeated;
  // (a) LESSER >= 6/8: the village reaches the lesser rung.
  const lesserSeeds = analyzed.filter(a => a.lesserReached).map(a => a.seed);
  const lesserDays = analyzed.filter(a => a.lesserReached).map(a => a.lesserDay);
  const lesserOk = lesserSeeds.length >= 6;
  // (b) SEATED-GIVEN-LESSER >= 3/4: of the seeds that reach the
  // lesser rung, the scholar sits on at least three quarters.
  // The denominator is the reached count, not 8 — on a band that
  // reaches 6/8, >=5 sittings are needed (ceil(0.75*6) = 5).
  const seatedSeeds = analyzed.filter(a => a.seated).map(a => a.seed);
  const seatedOfLesser = seatedSeeds.filter(s => lesserSeeds.includes(s));
  const seatedNeed = Math.ceil(0.75 * lesserSeeds.length);
  const seatedOk = lesserSeeds.length > 0 && seatedOfLesser.length >= seatedNeed;
  // (c) TRIBUTE >= 1/8 delivered with payment verified. A
  // half-payment (delivered but payment not verified) fails.
  const tributeSeeds = analyzed.filter(a => a.finalDelivered === 'military_tribute' && a.paymentVerified === true).map(a => a.seed);
  const halfPayments = analyzed.filter(a => a.finalDelivered === 'military_tribute' && a.paymentVerified !== true).map(a => a.seed);
  const tributeOk = tributeSeeds.length >= 1 && halfPayments.length === 0;
  // Feast/charter: descriptive, 0/8 expected (the bundle is
  // disabled; charter resolves at national scale). A nonzero
  // feast delivery is an ANOMALY flag, never a pass.
  const feastSeeds = analyzed.filter(a => a.finalDelivered === 'feast_embassy').map(a => a.seed);
  const charterSeeds = analyzed.filter(a => a.finalDelivered === 'trade_charter').map(a => a.seed);
  // The variant never buys: ANY bundle attempt is an instrument
  // failure (the no-op fired where it must not).
  const bundleAttempts = analyzed.reduce((n, a) => n + (a.bundleAttempts || []).length, 0);
  const bundleOk = bundleAttempts === 0;
  const go = poolFloor && coverageOk && reconciliationOk && instrumentOk && bundleOk && lesserOk && seatedOk && tributeOk;
  let kind = 'DIAG-GO';
  if (!go) {
    if (!lesserOk) kind = 'DIAG-NO-GO LESSER';
    else if (!seatedOk) kind = 'DIAG-NO-GO SEATED-GIVEN-LESSER';
    else if (!tributeOk) kind = 'DIAG-NO-GO DELIVERED-TRIBUTE';
    else if (!bundleOk) kind = 'DIAG-NO-GO BUNDLE-FIRED';
    else if (!poolFloor) kind = 'DIAG-NO-GO THIN-POOL';
    else if (!coverageOk || !reconciliationOk) kind = 'DIAG-NO-GO ATTRIBUTION';
    else kind = 'DIAG-NO-GO INSTRUMENT';
  }
  if (go && !sniffOk) kind = 'DIAG-NO-GO THIN-POOL';
  return {
    verdict: kind, go,
    pool: { aliveDay80: poolAlive80, of: analyzed.length, floor: 6, pass: poolFloor },
    coverage: { complete: completeSnaps, total: totalSnaps, ratio: totalSnaps ? +(completeSnaps / totalSnaps).toFixed(4) : 0, pass: coverageOk },
    reconciliation: { mismatches, pass: reconciliationOk },
    instrument: { errors: instrumentErrors, pass: instrumentOk },
    bundle: { attempts: bundleAttempts, pass: bundleOk },
    lesser: { seeds: lesserSeeds, count: lesserSeeds.length, threshold: 6, medianDay: medianOf(lesserDays), days: lesserDays, pass: lesserOk },
    seatedGivenLesser: { seated: seatedOfLesser, of: lesserSeeds.length, need: seatedNeed, ratio: lesserSeeds.length ? +(seatedOfLesser.length / lesserSeeds.length).toFixed(3) : 0, pass: seatedOk },
    tribute: { seeds: tributeSeeds, count: tributeSeeds.length, threshold: 1, halfPayments, pass: tributeOk },
    feast: { seeds: feastSeeds, count: feastSeeds.length, expected: 0, anomaly: feastSeeds.length > 0 },
    charter: { seeds: charterSeeds, count: charterSeeds.length, expected: 0 },
    delivered: { seeds: analyzed.filter(a => a.finalDelivered).map(a => a.seed), count: analyzed.filter(a => a.finalDelivered).length, halfPayments, pass: tributeOk },
    seated: { seeds: seatedSeeds, count: seatedSeeds.length, pass: seatedOk },
    sniff: { tableWaitingAny: sniffTable, regionalAny: sniffRegional, readinessLive: sniffReadiness, readinessKinds: sniffKinds, seatedAny: sniffSeated, pass: sniffOk },
  };
}

// summarizeCorpus(dir): the frozen reference legs, read from
// their committed corpora (same row shape, same seeds) and
// summarized through the SAME analyzeRow + waveMaxOf used for
// this leg — so the comparison is computed, never hand-copied
// from the evidence prose. Returns null when the corpus is
// absent (the diagnostic still judges on its own frozen bars).
function summarizeCorpus(dir) {
  try {
    const rows = [];
    for (const seed of SEEDS) {
      const p = path.join(dir, `s${seed}.json`);
      if (!fs.existsSync(p)) return null;
      rows.push(JSON.parse(fs.readFileSync(p, 'utf8')));
    }
    const an = rows.map(analyzeRow);
    const ld = an.filter(a => a.lesserReached).map(a => a.lesserDay);
    return {
      seeds: an.length,
      lesser: an.filter(a => a.lesserReached).length,
      lesserDays: ld, medianLesserDay: medianOf(ld),
      wave4: an.filter(a => a.wave4Reached).length,
      wave5: an.filter(a => a.wave5Reached).length,
      seated: an.filter(a => a.seated).length,
      wins: an.filter(a => a.won).length,
      waveReach: an.map(a => a.waveMax),
      delivered: an.filter(a => a.finalDelivered).map(a => ({ seed: a.seed, kind: a.finalDelivered })),
    };
  } catch (e) { return null; }
}

function analyze(outdir, seeds) {
  const rows = [];
  const missing = [];
  for (const seed of seeds) {
    const p = path.join(outdir, `s${seed}.json`);
    if (!fs.existsSync(p)) { missing.push(seed); continue; }
    rows.push(JSON.parse(fs.readFileSync(p, 'utf8')));
  }
  if (missing.length) return { error: `missing rows: ${missing.join(',')}`, rows: [], analyzed: [] };
  const analyzed = rows.map(analyzeRow);
  const verdict = judge(analyzed, rows);
  // Pooled readiness finding: the separation, in numbers.
  const perKindPool = {};
  for (const kind of CAPSTONE_KINDS) {
    perKindPool[kind] = {
      seedsEverReady: analyzed.filter(a => a.perKind[kind].readyDays > 0).length,
      seedsEverDeliverable: analyzed.filter(a => a.perKind[kind].deliverableDays > 0).length,
      totalReadyDays: analyzed.reduce((n, a) => n + a.perKind[kind].readyDays, 0),
      totalDeliverableDays: analyzed.reduce((n, a) => n + a.perKind[kind].deliverableDays, 0),
      totalReadyButNotDeliverableDays: analyzed.reduce((n, a) => n + a.perKind[kind].readyButNotDeliverableDays, 0),
      firstReadyDays: analyzed.map(a => a.perKind[kind].firstReadyDay).filter(d => d !== null),
      firstDeliverableDays: analyzed.map(a => a.perKind[kind].firstDeliverableDay).filter(d => d !== null),
    };
  }
  const seated = analyzed.filter(a => a.seated).length;
  const lesser = analyzed.filter(a => a.lesserReached).length;
  const lesserDays = analyzed.filter(a => a.lesserReached).map(a => a.lesserDay);
  const wave4 = analyzed.filter(a => a.wave4Reached).length;
  const wave5 = analyzed.filter(a => a.wave5Reached).length;
  const waveReach = analyzed.map(a => ({ seed: a.seed, wave: a.waveMax }));
  const national = analyzed.filter(a => (a.maxRank === 'national' || a.maxRank === 'global')).length;
  const regional = analyzed.filter(a => (a.maxRank === 'regional' || a.maxRank === 'national' || a.maxRank === 'global')).length;
  const firstNationalDays = analyzed.map(a => a.firstNationalDay).filter(d => d !== null && d !== undefined);
  // Pooled death-cause shares (named causes only, verbatim strings).
  const byCause = {};
  let deathsTotal = 0, deathsNamed = 0;
  for (const a of analyzed) {
    if (!a.deaths) continue;
    deathsTotal += (a.deaths.deaths | 0);
    const unatt = (a.deaths.unattributed | 0);
    deathsNamed += (a.deaths.deaths | 0) - unatt;
    for (const [k, v] of Object.entries(a.deaths.byCause || {})) byCause[k] = (byCause[k] || 0) + v;
  }
  const wall = {
    seeds: analyzed.length, wins: analyzed.filter(a => a.won).length,
    winDays: analyzed.filter(a => a.won).map(a => ({ seed: a.seed, day: a.winDay, path: a.pathWalked })),
    national, regional, table: analyzed.filter(a => a.table).length,
    seated, entered: seated,
    lesser, lesserDays, medianLesserDay: medianOf(lesserDays),
    seatedGivenLesser: lesser ? +(analyzed.filter(a => a.seated && a.lesserReached).length / lesser).toFixed(3) : 0,
    wave4, wave5, waveReach,
    seatDays: analyzed.filter(a => a.seated).map(a => ({ seed: a.seed, day: a.seatDay, kind: a.seatKind, path: a.pathWalked })),
    pathsWalked: analyzed.filter(a => a.pathWalked).map(a => ({ seed: a.seed, path: a.pathWalked })),
    medianSurvival: medianOf(analyzed.map(a => a.days)),
    medianFirstNationalDay: medianOf(firstNationalDays),
    anyReadySeeds: analyzed.filter(a => a.anyReady).length,
    anyDeliverableSeeds: analyzed.filter(a => a.anyDeliverable).length,
    deliveredSeeds: analyzed.filter(a => a.finalDelivered).length,
    deliveryAttempts: analyzed.reduce((n, a) => n + (a.deliveryAttempts || []).length, 0),
    deliveryOkSeeds: analyzed.filter(a => (a.deliveryOkDays || []).length > 0).map(a => a.seed),
    deliveryOkDays: analyzed.flatMap(a => (a.deliveryOkDays || []).map(d => ({ seed: a.seed, day: d }))),
    paymentVerifiedSeeds: analyzed.filter(a => a.paymentVerified === true).map(a => a.seed),
    bundleOkSeeds: analyzed.filter(a => (a.bundleOkDays || []).length > 0).map(a => a.seed),
    bundleOkDays: analyzed.flatMap(a => (a.bundleOkDays || []).map(d => ({ seed: a.seed, day: d }))),
    courtAnswers: analyzed.reduce((n, a) => n + (a.courtCount || 0), 0),
    courtUnknown: analyzed.reduce((n, a) => n + (a.courtUnknown || 0), 0),
    drainAnswers: analyzed.reduce((n, a) => n + (a.drainAnswers || 0), 0),
    perKind: perKindPool,
    deathCauseShares: deathsTotal ? byCause : null,
    deathClassificationCompleteness: deathsTotal ? +(deathsNamed / deathsTotal).toFixed(4) : null,
    deathsTotal, deathsNamed,
    // Paired comparison against the two frozen reference legs,
    // read from their committed corpora (same row shape, same
    // seeds). Reference A = competent verbatim (before leg);
    // reference B = competent-sit (after leg). The diagnostic
    // question is whether this leg recovers toward A or stays
    // at B.
    comparison: {
      beforeCompetent: summarizeCorpus(path.join(REPO, 'evidence', '2026-11-28', 'perseed-sitpolicy-a-before-arm')),
      afterCompetentSit: summarizeCorpus(path.join(REPO, 'evidence', '2026-11-28', 'perseed-sitpolicy-a-arm')),
      thisLeg: {
        lesser, medianLesserDay: medianOf(lesserDays), wave4, wave5,
        seated, wins: analyzed.filter(a => a.won).length,
        waveReach: analyzed.map(a => a.waveMax),
      },
    },
  };
  return { verdict, wall, analyzed, rows };
}

function selftest() {
  let passed = 0, failed = 0;
  const fails = [];
  function check(name, cond, extra) {
    if (cond) { passed++; console.log('  PASS ' + name); }
    else { failed++; fails.push(name); console.log('  FAIL ' + name + (extra ? ' — ' + extra : '')); }
  }
  // Synthetic readiness entries (clearly fixtures).
  const tribReady = { kind: 'military_tribute', ready: true, reason: 'ready', veterans: 2, payable: 2, need: 2, deliverable: true };
  const tribSplit = { kind: 'military_tribute', ready: true, reason: 'ready', veterans: 2, payable: 1, need: 2, deliverable: false };
  const tribShort = { kind: 'military_tribute', ready: false, reason: 'veterans-short', veterans: 1, payable: 1, need: 2, deliverable: false };
  const chartReady = { kind: 'trade_charter', ready: true, reason: 'ready', charteredLinks: 1, scale: 'national', deliverable: true };
  const chartNoSeal = { kind: 'trade_charter', ready: false, reason: 'no-sealed-charter', charteredLinks: 0, scale: 'village', deliverable: false };
  const chartScaleShort = { kind: 'trade_charter', ready: false, reason: 'scale-short', charteredLinks: 1, scale: 'regional', deliverable: false };
  const feastReady = { kind: 'feast_embassy', ready: true, reason: 'ready', stage: 3, needStage: 3, bundle: true, deliverable: true };
  const feastNoBundle = { kind: 'feast_embassy', ready: false, reason: 'no-bundle-feast', stage: 3, needStage: 3, bundle: false, deliverable: false };
  const feastStageShort = { kind: 'feast_embassy', ready: false, reason: 'stage-short', stage: 2, needStage: 3, bundle: true, deliverable: false };
  const delivered = { kind: 'military_tribute', ready: false, reason: 'delivered', delivered: 'military_tribute', veterans: 2, payable: 2, need: 2, deliverable: false };

  check('tribute ready recomputes true', recomputeReady('military_tribute', tribReady) === true);
  check('tribute split recomputes ready true', recomputeReady('military_tribute', tribSplit) === true);
  check('tribute split deliverable recomputes false (payable 1)', recomputeDeliverable('military_tribute', tribSplit) === false);
  check('tribute ready deliverable recomputes true', recomputeDeliverable('military_tribute', tribReady) === true);
  check('tribute short recomputes false', recomputeReady('military_tribute', tribShort) === false);
  check('charter ready recomputes true', recomputeReady('trade_charter', chartReady) === true);
  check('charter no-seal recomputes false', recomputeReady('trade_charter', chartNoSeal) === false);
  check('charter scale-short recomputes false', recomputeReady('trade_charter', chartScaleShort) === false);
  check('feast ready recomputes true', recomputeReady('feast_embassy', feastReady) === true);
  check('feast no-bundle recomputes false', recomputeReady('feast_embassy', feastNoBundle) === false);
  check('feast stage-short recomputes false', recomputeReady('feast_embassy', feastStageShort) === false);
  check('delivered recomputes ready false', recomputeReady('military_tribute', delivered) === false);
  check('delivered recomputes deliverable false', recomputeDeliverable('military_tribute', delivered) === false);
  check('error entry recomputes null', recomputeReady('military_tribute', { kind: 'military_tribute', error: 'boom' }) === null);
  check('mismatched stored ready is caught', recomputeReady('military_tribute', Object.assign({}, tribReady, { ready: false })) === true);

  // reconcileRow on a synthetic row: all-ready series, then a corrupted one.
  const mkSnap = (day, readiness) => ({ day, rank: 'regional', arc: 4, tableWaiting: true, tableDone: false, tableAnnounced: true, stage: 2, pop: 12, pantry: 10000, pantrySrc: 'pantryKcalLive', waitingDays: 1, gate: null, gateError: null, seat: 'lesser', ladderPeak: 1, capstone: null, overtime: 0, readiness, readinessError: null, delivered: null });
  const goodRow = {
    seed: 113301, days: 150, gameDays: 150, endReason: 'horizon', won: false, maxRank: 'regional', finalRank: 'regional',
    table: true, entered: false, arcMax: 4, firstWaitingDay: 95, firstEnteredDay: null, waitingDays: 10,
    gateErrors: 0, readinessErrors: 0, errors: [],
    markers: { firstRegionalDay: 60, firstNationalDay: null, firstLesserDay: null, firstFullDay: null, firstOvertimeDay: null },
    end: { rank: 'regional', pop: 12, pantry: 10000, pantrySrc: 'pantryKcalLive', stage: 2, gate: null, seat: 'lesser', ladderPeak: 1, capstone: null, overtime: 0, readiness: { military_tribute: tribReady, trade_charter: chartNoSeal, feast_embassy: feastNoBundle }, delivered: null },
    snapshots: [
      mkSnap(80, { military_tribute: tribShort, trade_charter: chartNoSeal, feast_embassy: feastNoBundle }),
      mkSnap(90, { military_tribute: tribReady, trade_charter: chartNoSeal, feast_embassy: feastNoBundle }),
    ],
    fireside: [], firesideCount: 0, tableLines: [], tableLinesCount: 0, captureCount: 0, error: null,
  };
  // End readiness must equal the last snapshot's readiness.
  goodRow.end.readiness = goodRow.snapshots[1].readiness;
  check('reconcile clean row empty', reconcileRow(goodRow).length === 0, JSON.stringify(reconcileRow(goodRow)));
  const badRow = JSON.parse(JSON.stringify(goodRow));
  badRow.snapshots[1].readiness.military_tribute = Object.assign({}, tribReady, { ready: false });
  const badRec = reconcileRow(badRow);
  check('reconcile catches stored/recomputed mismatch', badRec.length > 0, JSON.stringify(badRec));
  const an = analyzeRow(goodRow);
  check('analyzeRow tribute firstReadyDay = 90', an.perKind.military_tribute.firstReadyDay === 90);
  check('analyzeRow tribute readyDays = 1', an.perKind.military_tribute.readyDays === 1);
  check('analyzeRow tribute deliverableDays = 1', an.perKind.military_tribute.deliverableDays === 1);
  check('analyzeRow charter never ready', an.perKind.trade_charter.firstReadyDay === null && an.perKind.trade_charter.readyDays === 0);
  check('analyzeRow anyReady true', an.anyReady === true);
  check('analyzeRow dominant blocker tribute = veterans-short', an.perKind.military_tribute.dominantBlocker.reason === 'veterans-short');
  check('analyzeRow dominant blocker charter = no-sealed-charter', an.perKind.trade_charter.dominantBlocker.reason === 'no-sealed-charter');

  // Split fixture: ready but never deliverable.
  const splitRow = JSON.parse(JSON.stringify(goodRow));
  splitRow.snapshots[1].readiness.military_tribute = tribSplit;
  splitRow.end.readiness = splitRow.snapshots[1].readiness;
  const anSplit = analyzeRow(splitRow);
  check('split row: tribute readyDays 1, deliverableDays 0', anSplit.perKind.military_tribute.readyDays === 1 && anSplit.perKind.military_tribute.deliverableDays === 0);
  check('split row: readyButNotDeliverableDays 1', anSplit.perKind.military_tribute.readyButNotDeliverableDays === 1);

  // waveMaxOf: highest wave from stored gate counts.
  check('waveMax: w4 faced reads 4', waveMaxOf([{ gate: { w1: 3, w2: 2, w3: 1, w4: 0, w5: 0 } }, { gate: { w1: 5, w2: 4, w3: 3, w4: 2, w5: 0 } }]) === 4);
  check('waveMax: no gate reads 0', waveMaxOf([{ gate: null }, {}]) === 0);
  check('waveMax: wave 5 reads 5', waveMaxOf([{ gate: { w1: 1, w2: 1, w3: 1, w4: 1, w5: 1 } }]) === 5);

  // Judge shapes (prereg §1 frozen bars, SPLIT). The good corpus
  // reaches lesser on 6/8, seats 5 of those 6, and delivers the
  // tribute on 2/8 (payment verified). The fixture rows are
  // synthetic.
  // mkJudgedRow seeds: lesser on 113601-113606, seated on
  // 113601-113605, delivered (tribute) on 113601-113602.
  const mkJudgedRow = (seed, alive80, complete) => {
    const r = JSON.parse(JSON.stringify(goodRow));
    r.seed = seed;
    r.snapshots = r.snapshots.map(s => Object.assign({}, s, { day: alive80 ? s.day : 40 }));
    if (!complete) { r.snapshots[0].readiness = null; r.snapshots[0].readinessError = 'readiness-error:military_tribute'; r.readinessErrors = 1; }
    const lesser = [113601, 113602, 113603, 113604, 113605, 113606].includes(seed);
    const seated = [113601, 113602, 113603, 113604, 113605].includes(seed);
    const delivered = [113601, 113602].includes(seed);
    r.markers = Object.assign({}, r.markers, { firstLesserDay: lesser ? 95 : null });
    r.entered = seated; r.seated = seated;
    r.seatDay = seated ? 95 : null; r.seatKind = seated ? 'lesser' : null;
    r.pathWalked = seated ? 'feared' : null;
    r.drainAnswers = seated ? 5 : 0; r.sitOkCount = seated ? 1 : 0;
    r.bundleAttempts = []; r.courtAnswers = []; r.courtUnknown = 0;
    r.deaths = { summary: { deaths: 0, byCause: {}, booksClose: true, unattributed: 0, rosteredDeaths: 0, guestDeaths: 0, joins: 0, leavers: 0 }, errors: [] };
    if (delivered) {
      r.deliveryAttempts = [{ day: 100, kind: 'deliver', capKind: 'military_tribute', ok: true, reason: 'delivered', veterans: ['vA', 'vB'], names: ['A', 'B'] }];
      r.deliveredDay = 100;
      r.paymentVerified = true;
      r.end.delivered = 'military_tribute';
      // The closing snapshot is read after runDays, so its delivered
      // agrees with end.delivered (same object, one read — the
      // driver's closing-snapshot rule).
      r.snapshots[r.snapshots.length - 1].delivered = 'military_tribute';
    } else {
      r.deliveryAttempts = [];
      r.deliveredDay = null;
      r.paymentVerified = null;
      r.end.delivered = null;
    }
    return r;
  };
  const goodRows = SEEDS.map(s => mkJudgedRow(s, true, true));
  const jGood = judge(goodRows.map(analyzeRow), goodRows);
  check('judge DIAG-GO on clean corpus (6 lesser, 5/6 seated, 2 tribute)', jGood.verdict === 'DIAG-GO', jGood.verdict);
  check('judge lesser counts 6', JSON.stringify(jGood.lesser.seeds) === JSON.stringify([113601, 113602, 113603, 113604, 113605, 113606]), JSON.stringify(jGood.lesser));
  check('judge seated-given-lesser counts 5/6', jGood.seatedGivenLesser.of === 6 && jGood.seatedGivenLesser.seated.length === 5 && jGood.seatedGivenLesser.need === 5, JSON.stringify(jGood.seatedGivenLesser));
  check('judge tribute counts 2', JSON.stringify(jGood.tribute.seeds) === JSON.stringify([113601, 113602]), JSON.stringify(jGood.tribute));
  check('judge bundle attempts 0', jGood.bundle.attempts === 0 && jGood.bundle.pass === true, JSON.stringify(jGood.bundle));
  const thinRows = SEEDS.map((s, i) => mkJudgedRow(s, i < 2, true));
  const jThin = judge(thinRows.map(analyzeRow), thinRows);
  check('judge THIN-POOL when <6 alive day 80', jThin.verdict === 'DIAG-NO-GO THIN-POOL', jThin.verdict);
  const badCovRows = goodRows.map(r => mkJudgedRow(r.seed, true, false));
  const jAttr = judge(badCovRows.map(analyzeRow), badCovRows);
  check('judge ATTRIBUTION on coverage miss', jAttr.verdict === 'DIAG-NO-GO ATTRIBUTION', jAttr.verdict);
  // BAR shapes: lesser 5/8, seated 4/6, tribute 0/8, half-payment,
  // bundle fired.
  const lesserShortRows = goodRows.map(r => {
    const c = mkJudgedRow(r.seed, true, true);
    if (c.seed === 113606) { c.markers = Object.assign({}, c.markers, { firstLesserDay: null }); }
    return c;
  });
  const jLesser = judge(lesserShortRows.map(analyzeRow), lesserShortRows);
  check('judge NO-GO LESSER when 5/8 lesser', jLesser.verdict === 'DIAG-NO-GO LESSER', jLesser.verdict);
  const seatedShortRows = goodRows.map(r => {
    const c = mkJudgedRow(r.seed, true, true);
    if (c.seed === 113605) { c.entered = false; c.seated = false; c.seatDay = null; c.seatKind = null; c.pathWalked = null; c.drainAnswers = 0; c.sitOkCount = 0; }
    return c;
  });
  const jSeat = judge(seatedShortRows.map(analyzeRow), seatedShortRows);
  check('judge NO-GO SEATED-GIVEN-LESSER when 4/6 seated', jSeat.verdict === 'DIAG-NO-GO SEATED-GIVEN-LESSER', jSeat.verdict);
  const delivShortRows = goodRows.map(r => {
    const c = mkJudgedRow(r.seed, true, true);
    if (c.seed === 113601 || c.seed === 113602) { c.deliveryAttempts = []; c.deliveredDay = null; c.paymentVerified = null; c.end.delivered = null; c.snapshots[c.snapshots.length - 1].delivered = null; }
    return c;
  });
  const jDeliv = judge(delivShortRows.map(analyzeRow), delivShortRows);
  check('judge NO-GO DELIVERED-TRIBUTE when 0/8 tribute', jDeliv.verdict === 'DIAG-NO-GO DELIVERED-TRIBUTE', jDeliv.verdict);
  const halfRows = goodRows.map(r => {
    const c = mkJudgedRow(r.seed, true, true);
    if (c.seed === 113601) c.paymentVerified = false;
    return c;
  });
  const jHalf = judge(halfRows.map(analyzeRow), halfRows);
  check('judge NO-GO DELIVERED-TRIBUTE on half-payment', jHalf.verdict === 'DIAG-NO-GO DELIVERED-TRIBUTE', jHalf.verdict);
  const bundleRows = goodRows.map(r => {
    const c = mkJudgedRow(r.seed, true, true);
    if (c.seed === 113601) { c.bundleAttempts = [{ day: 1, kind: 'bundle', ok: true, why: 'The bundle is bought.', spent: 8000, bundleStage: 0, pantryBefore: 47250 }]; }
    return c;
  });
  const jBundle = judge(bundleRows.map(analyzeRow), bundleRows);
  check('judge NO-GO BUNDLE-FIRED when a bundle attempt exists', jBundle.verdict === 'DIAG-NO-GO BUNDLE-FIRED', jBundle.verdict);

  console.log(`SELFTEST: ${passed} passed, ${failed} failed`);
  if (failed) { console.log('FAILURES: ' + fails.join('; ')); process.exit(1); }
}

async function main() {
  const args = process.argv.slice(2);
  if (args.includes('--selftest')) { selftest(); return; }
  const outdirIdx = args.indexOf('--outdir');
  const outdir = outdirIdx >= 0 ? args[outdirIdx + 1] : OUTDIR;
  const res = analyze(outdir, SEEDS);
  if (res.error) { console.error('ANALYZE FAILED: ' + res.error); process.exit(1); }
  const out = { verdict: res.verdict, wall: res.wall, perSeed: res.analyzed };
  console.log(JSON.stringify(out, null, 1));
  if (!res.verdict.go) { console.error('VERDICT: ' + res.verdict.verdict); process.exit(1); }
  console.log('VERDICT: ' + res.verdict.verdict);
}
if (require.main === module) main().catch(e => { console.error('ANALYZE FAILED:', (e && e.stack) || e); process.exit(1); });
module.exports = { recomputeReady, recomputeDeliverable, reconcileRow, analyzeRow, judge, analyze, waveMaxOf, summarizeCorpus, CAPSTONE_KINDS };
