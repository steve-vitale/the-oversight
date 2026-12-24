// capflip-analyze-20261218.js — CAP flip verdict
// (arm sim-capflip-a). Bars frozen in
// evidence/2026-12-18/sim-capflip-a-prereg.md.
// Two legs: control CAPSPEND=CAPRESERVE=CAPDAMP=0
// (exact shipped-old) / treatment all three UNSET
// (new shipped defaults). Lag/spam/truth metrics
// verbatim from capdamp124 analyzer (spendOf /
// legSummary imported, not reinvented).
// Usage: node scripts/capflip-analyze-20261218.js
//   <corpusDir> <seedsCsv> <inherited|organic> [outJson]
'use strict';
const path = require('path');
const MG = require('./lib/maybe-gz'); // per-seed evidence may be gzipped in place
const fs = require('fs');
const FD = require(path.join(__dirname, 'fulldeed-analyze-20261212'));
const CV = require(path.join(__dirname, 'capvoicetruth-analyze-20261212'));
const CD = require(path.join(__dirname, 'capdamp124-analyze-20261218'));

function flagsExactLeg(rows, leg) {
  return rows.every(r => {
    const f = r.flags; if (!f) return false;
    const flipped = ['w5seek', 'deedparty', 'meetsupply', 'signscholar',
      'firstcontact', 'holderbypass', 'askvoice'];
    const pinned = ['signlaunch', 'compwide', 'holdersucc', 'rangerstamp',
      'fragilesweep', 'windowrestraint', 'waitfull', 'capfirst', 'retend',
      'retend2', 'fleestay', 'vetpair', 'soleshort'];
    const cap = leg === 'control' ? '0' : null;
    return flipped.every(k => f[k] == null) &&
      pinned.every(k => f[k] === '0') && f.initstamp == null &&
      f.capvoicetruth == null && f.capvoice == null &&
      f.capspend === cap && f.capreserve === cap && f.capdamp === cap;
  });
}
const IDENTITY = ['won', 'national', 'sat', 'fullEver', 'deedMetAtSit',
  'faced5AtSit', 'wave5', 'lost', 'gameDays', 'personDeaths', 'deaths'];
function identityDiffsOf(controlRows, treatmentRows) {
  const diffs = [];
  for (const tr of treatmentRows) {
    const cr = controlRows.find(r => r.seed === tr.seed);
    if (!cr) { diffs.push({ seed: tr.seed, field: 'missing-twin' }); continue; }
    for (const f of IDENTITY)
      if (cr[f] !== tr[f]) diffs.push({ seed: tr.seed, field: f, control: cr[f], treatment: tr[f] });
    const cf = cr.cls === 'full', tf = tr.cls === 'full';
    if (cf !== tf) diffs.push({ seed: tr.seed, field: 'full', control: cf, treatment: tf });
  }
  return diffs;
}
function spamOkOf(t) {
  return t.maxUtterancesPerSeed <= 6 &&
    t.maxConsecPairsPerSeed <= 1 &&
    t.maxSameSigRevoicesPerSeed <= 1 &&
    t.minGapViolations === 0;
}
function truthOkOf(t) {
  // 0 utterances = vacuous pass (prereg, organic leg).
  return t.utterances === 0 || t.truthRate === 1;
}
function verdict(controlRows, treatmentRows, legKind) {
  const c = CD.legSummary(controlRows), t = CD.legSummary(treatmentRows);
  const gate = [c, t].every(p => p.errors === 0 && p.n > 0) &&
    c.n === t.n &&
    flagsExactLeg(controlRows, 'control') &&
    flagsExactLeg(treatmentRows, 'treatment') &&
    [c, t].every(p => (p.initStamps + p.sweeps + p.launches) > 0);
  const identityDiffs = identityDiffsOf(controlRows, treatmentRows);
  const identity = identityDiffs.length === 0;
  const spamOk = spamOkOf(t);
  const truthOk = truthOkOf(t);
  const lastGateOk = t.lastGateVoicedSeeds === t.lastGateReached;
  let terms, termDetail;
  if (legKind === 'inherited') {
    termDetail = {
      emptyLagZero: t.emptyLagDays === 0,
      maxLagPerSeed: t.maxLagPerSeed <= 4,
      minGapZero: t.minGapViolations === 0,
      spam: spamOk, truth: truthOk, lastGate: lastGateOk,
      identity,
    };
  } else {
    termDetail = {
      identity, spam: spamOk, truth: truthOk,
      emptyLagNotWorse: t.emptyLagDays <= c.emptyLagDays,
      peopleFlat: t.personDeaths === c.personDeaths,
      medianFlat: t.medianGameDays === c.medianGameDays,
      lostFlat: t.lost === c.lost,
    };
  }
  terms = Object.values(termDetail).every(Boolean);
  return { verdict: gate && terms ? 'GO' : 'NO-GO', legKind, gate,
    terms, termDetail, spamOk, truthOk, lastGateOk, identity,
    identityDiffs, control: c, treatment: t };
}
function loadRows(dir, leg, seeds) {
  return seeds.map(seed => {
    const j = JSON.parse(MG.readText(path.join(dir,
      'capflip-' + leg + '-s' + seed + '.json')));
    const row = FD.classifySeed(j);
    row.leg = leg;
    row.flags = j.flags || null;
    row.utterances = CV.utterancesOf(j);
    row.silence = CV.silenceOf(j);
    row.spend = CD.spendOf(j);
    row.ctx = j.ctx || null;
    row.sayCount = j.sayCount;
    row.capLines = (j.capvoiceLines || []).map(u => ({ day: u.day, line: u.line }));
    row.deathCauses = (j.deaths || []).map(d => d.cause);
    return row;
  });
}
if (require.main === module) {
  const dir = process.argv[2];
  const seeds = (process.argv[3] || '').split(',').map(Number).filter(Boolean);
  const legKind = process.argv[4] || 'organic';
  if (!dir || !seeds.length) { console.error('usage: capflip-analyze <dir> <seedsCsv> <inherited|organic> [outJson]'); process.exit(2); }
  const controlRows = loadRows(dir, 'control', seeds);
  const treatmentRows = loadRows(dir, 'treatment', seeds);
  for (const r of controlRows.concat(treatmentRows))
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
  const v = verdict(controlRows, treatmentRows, legKind);
  const out = { seeds, legKind, ...v,
    rows: { control: controlRows, treatment: treatmentRows } };
  if (process.argv[5])
    fs.writeFileSync(process.argv[5], JSON.stringify(out, null, 2) + '\n');
  console.log(JSON.stringify({ verdict: v.verdict, legKind, gate: v.gate,
    terms: v.terms, termDetail: v.termDetail, identityDiffs: v.identityDiffs,
    control: v.control, treatment: v.treatment }, null, 2));
}
module.exports = { flagsExactLeg, identityDiffsOf, spamOkOf, truthOkOf, verdict, loadRows };
