// capreserve-analyze-20261212.js — CAPRESERVE verdict
// (arm sim-capreserve-a). Bars frozen in
// evidence/2026-12-12/sim-capreserve-a-prereg.md.
// Co-primaries per leg: cap-material-silence days
// (eligible, stamp count>=3, no utterance, material
// signature != last voiced) and numeric-spend utterances
// (signature == previous utterance's). Plus last-gate
// census + spam bars. Truth via capvoicetruth classifier.
// Usage: node scripts/capreserve-analyze-20261212.js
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
    sig: materialSig(u.snap && u.snap.state ? u.snap.state.key : '?',
      u.snap ? u.snap.missing : []),
    blockers: CV.otherBlockers(u.snap ? u.snap.missing : []).length,
  }));
  let numericSpend = 0;
  utts.forEach((u, i) => { u.numericSpend = i > 0 && u.sig === utts[i - 1].sig; if (u.numericSpend) numericSpend++; });
  const spoke = new Set(utts.map(u => u.day));
  let lastVoiced = null, capDays = 0, capMaterialDays = 0;
  const capMaterialEvents = [];
  let prevSig = null;
  for (const d of (j.daily || [])) {
    const cv = d.capVoice || {};
    const seat = d.seat ? d.seat.seat : null;
    if (seat !== 'lesser' || !cv.state) continue;
    const sig = materialSig(cv.state.key, cv.missing);
    if (spoke.has(d.day)) lastVoiced = sig;
    const stamp = cv.stamp || {};
    if ((stamp.count | 0) >= 3 && !spoke.has(d.day)) {
      capDays++;
      if (sig !== lastVoiced) {
        capMaterialDays++;
        if (sig !== prevSig) capMaterialEvents.push({ day: d.day, sig });
      }
    }
    prevSig = sig;
  }
  // Last-gate census: eligible deliverable+zero-blocker days
  // reached vs utterance carrying that signature.
  let lastGateReachedDay = null;
  for (const d of (j.daily || [])) {
    const cv = d.capVoice || {};
    const seat = d.seat ? d.seat.seat : null;
    if (seat !== 'lesser' || !cv.state) continue;
    if (cv.state.kind === 'deliverable' &&
        CV.otherBlockers(cv.missing).length === 0) {
      lastGateReachedDay = d.day; break;
    }
  }
  const lastGateVoiced = utts.some(u => /last gate/.test(u.line));
  const deliverableReached = (j.daily || []).some(d => {
    const cv = d.capVoice || {};
    return d.seat && d.seat.seat === 'lesser' && cv.state &&
      cv.state.kind === 'deliverable';
  });
  // Spam census: consecutive-dawn pairs, same-sig re-voices.
  let consecPairs = 0;
  utts.forEach((u, i) => { if (i > 0 && u.day === utts[i - 1].day + 1) consecPairs++; });
  const sigCounts = {};
  for (const u of utts) sigCounts[u.sig] = (sigCounts[u.sig] || 0) + 1;
  const sameSigRevoices = Object.values(sigCounts)
    .reduce((t, n) => t + Math.max(0, n - 1), 0);
  const maxSameSigRevoices = Math.max(0,
    ...Object.values(sigCounts).map(n => n - 1));
  return { utts, numericSpend, capDays, capMaterialDays, capMaterialEvents,
    primary: numericSpend + capMaterialDays,
    lastGateReachedDay, lastGateVoiced, deliverableReached,
    consecPairs, sameSigRevoices, maxSameSigRevoices };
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
      f.capreserve === (leg === 'treatment' ? '1' : null);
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
  p.capDays = rows.reduce((t, r) => t + r.spend.capDays, 0);
  p.capMaterialDays = rows.reduce((t, r) => t + r.spend.capMaterialDays, 0);
  p.primary = p.numericSpend + p.capMaterialDays;
  p.maxBlockers = Math.max(0, ...rows.flatMap(r => r.spend.utts.map(u => u.blockers)));
  p.maxLineChars = Math.max(0, ...utts.map(u => u.line.length));
  p.maxUtterancesPerSeed = Math.max(0, ...rows.map(r => r.spend.utts.length));
  p.maxConsecPairsPerSeed = Math.max(0, ...rows.map(r => r.spend.consecPairs));
  p.maxSameSigRevoicesPerSeed = Math.max(0,
    ...rows.map(r => r.spend.maxSameSigRevoices));
  p.lastGateReached = rows.filter(r => r.spend.lastGateReachedDay != null).length;
  p.lastGateVoicedSeeds = rows.filter(r =>
    r.spend.lastGateReachedDay != null && r.spend.lastGateVoiced).length;
  p.deliverableReached = rows.filter(r => r.spend.deliverableReached).length;
  p.silenceDays = rows.reduce((t, r) => t + r.silence.length, 0);
  const sr = {};
  for (const r of rows) for (const s of r.silence) sr[s.reason] = (sr[s.reason] || 0) + 1;
  p.silenceReasons = sr;
  return p;
}
const IDENTITY = ['won', 'national', 'sat', 'fullEver', 'deedMetAtSit',
  'faced5AtSit', 'wave5', 'lost', 'gameDays', 'personDeaths', 'deaths'];
function verdict(controlRows, treatmentRows, phase) {
  const c = legSummary(controlRows), t = legSummary(treatmentRows);
  const gate = c.errors === 0 && t.errors === 0 && c.n > 0 && c.n === t.n &&
    flagsExactLeg(controlRows, 'control') &&
    flagsExactLeg(treatmentRows, 'treatment') &&
    (c.initStamps + c.sweeps + c.launches) > 0 &&
    (t.initStamps + t.sweeps + t.launches) > 0;
  const identityDiffs = [];
  for (const tr of treatmentRows) {
    const cr = controlRows.find(r => r.seed === tr.seed);
    if (!cr) { identityDiffs.push({ seed: tr.seed, field: 'missing-twin' }); continue; }
    for (const f of IDENTITY)
      if (cr[f] !== tr[f]) identityDiffs.push({ seed: tr.seed, field: f, control: cr[f], treatment: tr[f] });
    const cf = cr.cls === 'full', tf = tr.cls === 'full';
    if (cf !== tf) identityDiffs.push({ seed: tr.seed, field: 'full', control: cf, treatment: tf });
  }
  const identity = identityDiffs.length === 0;
  const spamOk = t.maxUtterancesPerSeed <= 6 &&
    t.maxConsecPairsPerSeed <= 2 &&
    t.maxSameSigRevoicesPerSeed <= 1;
  const lastGateOk = t.lastGateVoicedSeeds === t.lastGateReached;
  const pilotGate = t.capMaterialDays === 0 && t.numericSpend === 0 &&
    t.truthRate === 1 &&
    t.utterances >= 3 && c.capMaterialDays >= 1 && identity &&
    lastGateOk && spamOk &&
    t.sat >= c.sat - 1 && t.wins >= c.wins - 1 && t.national >= c.national - 1;
  const primary = t.capMaterialDays === 0 && t.numericSpend === 0 &&
    c.capMaterialDays >= 2 &&
    t.truthRate === 1 && t.utterances >= 6 && t.blockerContact >= 2 &&
    lastGateOk;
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
  const go = phase === 'pooled'
    ? gate && primary && identity && guardrailsOk
    : gate && pilotGate;
  return { verdict: go ? 'GO' : 'NO-GO', phase, gate, pilotGate, primary, spamOk, lastGateOk,
    identity, identityDiffs, guardrails, guardrailsOk, control: c, treatment: t };
}
if (require.main === module) {
  const seeds = (process.argv[2] || '').split(',').map(Number).filter(Boolean);
  const phase = process.argv[4] || (seeds.length <= 8 ? 'pilot' : 'pooled');
  const dir = path.join(__dirname, '..', 'evidence', '2026-12-12',
    'perseed-capreserve-a');
  const load = leg => seeds.map(seed => {
    const j = JSON.parse(MG.readText(path.join(dir,
      'capreserve-' + leg + '-s' + seed + '.json')));
    const row = FD.classifySeed(j);
    row.leg = leg;
    row.utterances = CV.utterancesOf(j);
    row.silence = CV.silenceOf(j);
    row.spend = spendOf(j);
    row.ctx = j.ctx || null;
    row.sayCount = j.sayCount;
    return row;
  });
  const controlRows = load('control'), treatmentRows = load('treatment');
  for (const r of controlRows.concat(treatmentRows))
    console.log(JSON.stringify({ leg: r.leg, seed: r.seed, cls: r.cls,
      sitDay: r.sitDay, seat: r.seatAtSit, national: r.national,
      won: r.won, gameDays: r.gameDays, people: r.personDeaths,
      utterances: r.utterances.map(u => ({ day: u.day, cls: u.cls,
        blockers: u.blockers.length })),
      numericSpend: r.spend.numericSpend, capDays: r.spend.capDays,
      capMaterialDays: r.spend.capMaterialDays,
      lastGateReachedDay: r.spend.lastGateReachedDay,
      lastGateVoiced: r.spend.lastGateVoiced,
      consecPairs: r.spend.consecPairs,
      sameSigRevoices: r.spend.sameSigRevoices,
      capMaterialEvents: r.spend.capMaterialEvents,
      silenceDays: r.silence.length, errors: r.errors }));
  const v = verdict(controlRows, treatmentRows, phase);
  const out = { seeds, phase, ...v,
    rows: { control: controlRows, treatment: treatmentRows } };
  if (process.argv[3])
    fs.writeFileSync(process.argv[3], JSON.stringify(out, null, 2) + '\n');
  console.log(JSON.stringify({ verdict: v.verdict, phase, gate: v.gate,
    pilotGate: v.pilotGate, primary: v.primary, spamOk: v.spamOk, lastGateOk: v.lastGateOk, identity: v.identity,
    identityDiffs: v.identityDiffs, guardrails: v.guardrails,
    control: v.control, treatment: v.treatment }, null, 2));
}
module.exports = { materialSig, spendOf, flagsExactLeg, legSummary, verdict };
