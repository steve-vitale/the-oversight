// capdampscreen-analyze-20261218.js — CAPDAMPSCREEN verdict
// (arm sim-capdampscreen-a). Bars frozen in
// evidence/2026-12-18/sim-capdampscreen-a-prereg.md:
// 16 seeds outright, pooled terms, contact =
// control lag>=24 + empty-lag>=8 (no seed-count)
// + damped dawns>=4 or mid max>=7.
// Lag-corrected cap-material silence: eligible census
// day, no utterance, sig != last voiced, same sig at
// previous eligible census (transition day = grace).
// Three legs: control CAPSPEND / mid +CAPRESERVE /
// treatment +CAPDAMP. Truth via capvoicetruth classifier.
// Usage: node scripts/capdampscreen-analyze-20261218.js
//   [seedsCsv] [outJson] [pilot|pooled]
'use strict';
const path = require('path');
const MG = require('./lib/maybe-gz'); // per-seed evidence may be gzipped in place
const fs = require('fs');
const FD = require(path.join(__dirname, 'fulldeed-analyze-20261212'));
const CV = require(path.join(__dirname, 'capvoicetruth-analyze-20261212'));

function materialSig(stateKey, missing) {
  const cats = CV.otherBlockers(missing).map(m =>
    String(m).replace(/ — Ladder — [\s\S]*$/, '').replace(/\d+/g, '#'));
  return stateKey + '|mat:' + cats.join(';');
}
function spendOf(j) {
  const utts = (j.capvoiceLines || []).map(u => ({
    day: u.day, line: u.line,
    kind: u.snap && u.snap.state ? u.snap.state.kind : null,
    sig: materialSig(u.snap && u.snap.state ? u.snap.state.key : '?',
      u.snap ? u.snap.missing : []),
    blockers: CV.otherBlockers(u.snap ? u.snap.missing : []).length,
  }));
  let numericSpend = 0;
  utts.forEach((u, i) => { u.numericSpend = i > 0 && u.sig === utts[i - 1].sig; if (u.numericSpend) numericSpend++; });
  const uttByDay = new Map(utts.map(u => [u.day, u]));
  let lastVoiced = null, lastVoiceDay = null;
  let lagDays = 0, emptyLagDays = 0, capZoneLagDays = 0, dampedDawns = 0;
  const lagEvents = [];
  let prevDay = null, prevSig = null;
  for (const d of (j.daily || [])) {
    const cv = d.capVoice || {};
    const seat = d.seat ? d.seat.seat : null;
    if (seat !== 'lesser' || !cv.state) { prevDay = null; prevSig = null; continue; }
    const sig = materialSig(cv.state.key, cv.missing);
    const blockers = CV.otherBlockers(cv.missing).length;
    const u = uttByDay.get(d.day);
    if (u) { lastVoiced = u.sig; lastVoiceDay = u.day; }
    else if (sig !== lastVoiced) {
      const stamp = cv.stamp || {};
      if (prevDay === d.day - 1 && prevSig === sig) {
        lagDays++;
        if (blockers === 0) emptyLagDays++;
        if ((stamp.count | 0) >= 3) capZoneLagDays++;
        if (lagEvents.length === 0 || lagEvents[lagEvents.length - 1].sig !== sig)
          lagEvents.push({ day: d.day, sig, blockers });
      }
      // Damped dawn (treatment contact): would-be voice
      // deferred by the 4-day min-gap.
      if (blockers > 0 && lastVoiceDay != null &&
          d.day - lastVoiceDay >= 1 && d.day - lastVoiceDay < 4 &&
          ((stamp.count | 0) < 5)) dampedDawns++;
    }
    prevDay = d.day; prevSig = sig;
  }
  let lastGateCensusDay = null;
  for (const d of (j.daily || [])) {
    const cv = d.capVoice || {};
    const seat = d.seat ? d.seat.seat : null;
    if (seat !== 'lesser' || !cv.state) continue;
    if (cv.state.kind === 'deliverable' &&
        CV.otherBlockers(cv.missing).length === 0) {
      lastGateCensusDay = d.day; break;
    }
  }
  // Reached-at-dawn (capdampscreen metric fix): deliverable
  // + zero blockers in the pre-voice dawn snapshot. Falls
  // back to census only for legacy fixtures w/o dawn rows.
  let lastGateReachedDay = null;
  if (Array.isArray(j.dawnCapStates)) {
    for (const d of j.dawnCapStates)
      if (d.seat === 'lesser' && d.kind === 'deliverable' && d.blockers === 0) {
        lastGateReachedDay = d.day; break;
      }
  } else lastGateReachedDay = lastGateCensusDay;
  const lesserDays = (j.daily || []).filter(d => d.seat && d.seat.seat === 'lesser').length;
  const capStateDays = (j.daily || []).filter(d => d.seat && d.seat.seat === 'lesser' &&
    d.capVoice && d.capVoice.state).length;
  const lastGateVoiced = utts.some(u => /last gate/.test(u.line));
  const deliverableReached = (j.daily || []).some(d => {
    const cv = d.capVoice || {};
    return d.seat && d.seat.seat === 'lesser' && cv.state &&
      cv.state.kind === 'deliverable';
  });
  let consecPairs = 0, minGapViolations = 0;
  utts.forEach((u, i) => {
    if (i === 0) return;
    if (u.day === utts[i - 1].day + 1) consecPairs++;
    if (u.blockers > 0 && u.day - utts[i - 1].day < 4) minGapViolations++;
  });
  const sigCounts = {};
  for (const u of utts) sigCounts[u.sig] = (sigCounts[u.sig] || 0) + 1;
  const maxSameSigRevoices = Math.max(0,
    ...Object.values(sigCounts).map(n => n - 1));
  return { utts, numericSpend, lagDays, emptyLagDays, capZoneLagDays,
    dampedDawns, lagEvents, lastGateReachedDay, lastGateCensusDay, lesserDays, capStateDays, lastGateVoiced,
    deliverableReached, consecPairs, minGapViolations,
    maxSameSigRevoices };
}
function flagsExactLeg(rows, leg) {
  return rows.every(r => {
    const f = r.flags; if (!f) return false;
    const flipped = ['w5seek', 'deedparty', 'meetsupply', 'signscholar',
      'firstcontact', 'holderbypass', 'askvoice'];
    const pinned = ['signlaunch', 'compwide', 'holdersucc', 'rangerstamp',
      'fragilesweep', 'windowrestraint', 'waitfull', 'capfirst', 'retend',
      'retend2', 'fleestay', 'vetpair', 'soleshort'];
    return flipped.every(k => f[k] == null) &&
      pinned.every(k => f[k] === '0') && f.initstamp == null &&
      f.capvoicetruth == null && f.capvoice == null &&
      f.capspend === '1' &&
      f.capreserve === (leg === 'control' ? null : '1') &&
      f.capdamp === (leg === 'treatment' ? '1' : null);
  });
}
function legSummary(rows) {
  const p = FD.pooled(rows);
  const utts = rows.flatMap(r => r.utterances);
  p.utterances = utts.length;
  p.truthful = utts.filter(u => u.cls === 'truthful').length;
  p.silentOnBlocker = utts.filter(u => u.cls === 'silent-on-blocker').length;
  p.falseLines = utts.filter(u => u.cls === 'false').length;
  p.truthRate = utts.length ? p.truthful / utts.length : null;
  p.blockerContact = utts.filter(u => u.blockers.length > 0).length;
  p.numericSpend = rows.reduce((t, r) => t + r.spend.numericSpend, 0);
  p.lagDays = rows.reduce((t, r) => t + r.spend.lagDays, 0);
  p.emptyLagDays = rows.reduce((t, r) => t + r.spend.emptyLagDays, 0);
  p.capZoneLagDays = rows.reduce((t, r) => t + r.spend.capZoneLagDays, 0);
  p.dampedDawns = rows.reduce((t, r) => t + r.spend.dampedDawns, 0);
  p.lagSeeds = rows.filter(r => r.spend.lagDays > 0).length;
  p.maxLagPerSeed = Math.max(0, ...rows.map(r => r.spend.lagDays));
  p.maxBlockers = Math.max(0, ...rows.flatMap(r => r.spend.utts.map(u => u.blockers)));
  p.maxLineChars = Math.max(0, ...utts.map(u => u.line.length));
  p.maxUtterancesPerSeed = Math.max(0, ...rows.map(r => r.spend.utts.length));
  p.maxConsecPairsPerSeed = Math.max(0, ...rows.map(r => r.spend.consecPairs));
  p.minGapViolations = rows.reduce((t, r) => t + r.spend.minGapViolations, 0);
  p.maxSameSigRevoicesPerSeed = Math.max(0,
    ...rows.map(r => r.spend.maxSameSigRevoices));
  p.lastGateReached = rows.filter(r => r.spend.lastGateReachedDay != null).length;
  p.lastGateVoicedSeeds = rows.filter(r =>
    r.spend.lastGateReachedDay != null && r.spend.lastGateVoiced).length;
  p.deliverableReached = rows.filter(r => r.spend.deliverableReached).length;
  p.lastGateCensusReached = rows.filter(r => r.spend.lastGateCensusDay != null).length;
  p.lesserDays = rows.reduce((t, r) => t + (r.spend.lesserDays || 0), 0);
  p.capStateDays = rows.reduce((t, r) => t + (r.spend.capStateDays || 0), 0);
  p.silenceDays = rows.reduce((t, r) => t + r.silence.length, 0);
  const sr = {};
  for (const r of rows) for (const s of r.silence) sr[s.reason] = (sr[s.reason] || 0) + 1;
  p.silenceReasons = sr;
  return p;
}
const IDENTITY = ['won', 'national', 'sat', 'fullEver', 'deedMetAtSit',
  'faced5AtSit', 'wave5', 'lost', 'gameDays', 'personDeaths', 'deaths'];
function contactOf(c, m, t, scale) {
  const sc = scale || 2;
  return c.lagDays >= 24 && c.emptyLagDays >= 8 &&
    (t.dampedDawns >= 2 * sc || m.maxUtterancesPerSeed >= 7);
}
// Frozen screen selection (prereg): control lag>=3 AND
// empty-lag>=1, seed order; 8 selected guarantee pooled
// contact silence terms (24/8) by construction.
function selectSeeds(screenRows) {
  return screenRows.filter(r => r.lagDays >= 3 && r.emptyLagDays >= 1)
    .map(r => r.seed).sort((a, b) => a - b);
}
function verdict(controlRows, midRows, treatmentRows, phase) {
  const c = legSummary(controlRows), m = legSummary(midRows),
    t = legSummary(treatmentRows);
  const scale = Math.max(1, Math.round(c.n / 8)); // 8 pilot / 16 pooled
  const gate = [c, m, t].every(p => p.errors === 0 && p.n > 0) &&
    c.n === m.n && c.n === t.n &&
    flagsExactLeg(controlRows, 'control') &&
    flagsExactLeg(midRows, 'mid') &&
    flagsExactLeg(treatmentRows, 'treatment') &&
    [c, m, t].every(p => (p.initStamps + p.sweeps + p.launches) > 0);
  const identityDiffs = [];
  for (const tr of treatmentRows.concat(midRows)) {
    const cr = controlRows.find(r => r.seed === tr.seed);
    if (!cr) { identityDiffs.push({ seed: tr.seed, leg: tr.leg, field: 'missing-twin' }); continue; }
    for (const f of IDENTITY)
      if (cr[f] !== tr[f]) identityDiffs.push({ seed: tr.seed, leg: tr.leg, field: f, control: cr[f], other: tr[f] });
    const cf = cr.cls === 'full', tf = tr.cls === 'full';
    if (cf !== tf) identityDiffs.push({ seed: tr.seed, leg: tr.leg, field: 'full', control: cf, other: tf });
  }
  const identity = identityDiffs.length === 0;
  const contact = contactOf(c, m, t, scale);
  const spamOk = t.maxUtterancesPerSeed <= 6 &&
    t.maxConsecPairsPerSeed <= 1 &&
    t.maxSameSigRevoicesPerSeed <= 1 &&
    t.minGapViolations === 0;
  const lastGateOk = t.lastGateVoicedSeeds === t.lastGateReached;
  const terms = t.emptyLagDays === 0 && t.maxLagPerSeed <= 4 &&
    t.lagDays <= Math.max(4, c.lagDays / 2) && t.numericSpend === 0 &&
    t.truthRate === 1 && t.utterances >= 3 * scale &&
    t.blockerContact >= 2 &&
    lastGateOk && spamOk && identity;
  const pilotGate = gate && contact && terms &&
    t.sat >= c.sat - 1 && t.wins >= c.wins - 1 && t.national >= c.national - 1;
  const guardrails = {
    national: t.national >= c.national - 1,
    wins: t.wins >= c.wins - 1,
    sat: t.sat >= c.sat - 1,
    full: t.full >= c.full - 1,
    wave5: t.wave5 >= c.wave5 - 1,
    peopleDeaths: t.personDeaths <= Math.ceil(1.10 * c.personDeaths),
    median: t.medianGameDays >= c.medianGameDays - 5,
    lost: t.lost <= c.lost + 1,
    sense: t.maxBlockers <= 5 && t.maxLineChars <= 700,
    spam: spamOk,
  };
  const guardrailsOk = Object.values(guardrails).every(Boolean);
  const go = gate && contact && terms && guardrailsOk;
  return { verdict: go ? 'GO' : 'NO-GO', phase, gate, contact, pilotGate,
    terms, spamOk, lastGateOk, identity, identityDiffs, guardrails,
    guardrailsOk, control: c, mid: m, treatment: t };
}
if (require.main === module) {
  const seeds = (process.argv[2] || '').split(',').map(Number).filter(Boolean);
  const phase = process.argv[4] || (seeds.length <= 8 ? 'pilot' : 'pooled');
  const dir = process.env.CORPUS_DIR || path.join(__dirname, '..',
    'evidence', '2026-12-18', 'perseed-capdampscreen-a', 'paired');
  const load = leg => seeds.map(seed => {
    const j = JSON.parse(MG.readText(path.join(dir,
      'capdampscreen-' + leg + '-s' + seed + '.json')));
    const row = FD.classifySeed(j);
    row.leg = leg;
    row.utterances = CV.utterancesOf(j);
    row.silence = CV.silenceOf(j);
    row.spend = spendOf(j);
    row.ctx = j.ctx || null;
    row.sayCount = j.sayCount;
    return row;
  });
  const controlRows = load('control'), midRows = load('mid'),
    treatmentRows = load('treatment');
  for (const r of controlRows.concat(midRows, treatmentRows))
    console.log(JSON.stringify({ leg: r.leg, seed: r.seed, cls: r.cls,
      sitDay: r.sitDay, seat: r.seatAtSit, national: r.national,
      won: r.won, gameDays: r.gameDays, people: r.personDeaths,
      utterances: r.utterances.map(u => ({ day: u.day, cls: u.cls,
        blockers: u.blockers.length })),
      numericSpend: r.spend.numericSpend, lagDays: r.spend.lagDays,
      emptyLagDays: r.spend.emptyLagDays, dampedDawns: r.spend.dampedDawns,
      lastGateReachedDay: r.spend.lastGateReachedDay,
      lastGateVoiced: r.spend.lastGateVoiced,
      consecPairs: r.spend.consecPairs,
      minGapViolations: r.spend.minGapViolations,
      lagEvents: r.spend.lagEvents,
      silenceDays: r.silence.length, errors: r.errors }));
  const v = verdict(controlRows, midRows, treatmentRows, phase);
  const out = { seeds, phase, ...v,
    rows: { control: controlRows, mid: midRows, treatment: treatmentRows } };
  if (process.argv[3])
    fs.writeFileSync(process.argv[3], JSON.stringify(out, null, 2) + '\n');
  console.log(JSON.stringify({ verdict: v.verdict, phase, gate: v.gate,
    contact: v.contact, pilotGate: v.pilotGate, terms: v.terms,
    spamOk: v.spamOk, lastGateOk: v.lastGateOk, identity: v.identity,
    identityDiffs: v.identityDiffs, guardrails: v.guardrails,
    control: v.control, mid: v.mid, treatment: v.treatment }, null, 2));
}
module.exports = { materialSig, spendOf, flagsExactLeg, legSummary, verdict, contactOf, selectSeeds };
