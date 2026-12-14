// capvoicetruth-analyze-20261212.js — CAPVOICE truth audit
// verdict (arm sim-capvoice-a). Bars frozen in
// evidence/2026-12-12/sim-capvoice-a-prereg.md. Each
// capstone utterance judged against say-time snapshot:
// false = capstone claim wrong; silent-on-blocker =
// other full-seat gate closed and line does not name
// every such blocker; truthful otherwise.
// Usage: node scripts/capvoicetruth-analyze-20261212.js
//   [seedsCsv] [outJson] [pilot|pooled]
'use strict';
const path = require('path');
const fs = require('fs');
const FD = require(path.join(__dirname, 'fulldeed-analyze-20261212'));

function otherBlockers(missing) {
  return (missing || []).filter(m =>
    !/no capstone deed delivered/.test(String(m)));
}
function classifyUtterance(u) {
  const line = u.line || '';
  const snap = u.snap || {};
  const st = snap.state || null;
  const blockers = otherBlockers(snap.missing);
  const problems = [];
  if (!st) problems.push('no-state-snapshot');
  else if (st.kind === 'deliverable') {
    if (!/deliverable now|can be delivered now|ready to deliver/.test(line))
      problems.push('deliverable-claim-missing');
    for (const n of (st.names || []))
      if (line.indexOf(n) < 0) problems.push('payable-name-missing:' + n);
    if (st.tribute && line.indexOf(st.tribute.payable + ' payable') < 0)
      problems.push('payable-count-missing');
  } else if (st.kind === 'short') {
    const p = st.tribute ? st.tribute.payable : null;
    const need = st.tribute ? st.tribute.need : null;
    if (!/cannot be delivered|not payable|almost is not delivered/i.test(line))
      problems.push('short-claim-missing');
    if (p != null && line.indexOf(p + ' of') < 0 && line.indexOf(p + ' of the ' + need) < 0)
      problems.push('short-count-missing');
    if (/deliverable now|can be delivered now/.test(line))
      problems.push('short-claims-deliverable');
  } else problems.push('unknown-kind:' + st.kind);
  const unnamed = blockers.filter(b => line.indexOf(b) < 0);
  let cls = 'truthful';
  if (problems.length) cls = 'false';
  else if (unnamed.length) cls = 'silent-on-blocker';
  return { day: u.day, line, cls, problems, blockers, unnamed,
    state: st, seat: snap.price ? snap.price.seat : null,
    deed: snap.price ? snap.price.deed : null };
}
function utterancesOf(j) {
  return (j.capvoiceLines || []).map(classifyUtterance);
}
// Silence audit: census days seat=lesser with a capvoice
// state (deliverable/short) but no utterance that day.
function silenceOf(j) {
  const spoke = new Set((j.capvoiceLines || []).map(u => u.day));
  const out = [];
  for (const d of (j.daily || [])) {
    const cv = d.capVoice || {};
    const seat = d.seat ? d.seat.seat : null;
    if (seat !== 'lesser' || !cv.state) continue;
    const day = d.day != null ? d.day : (d.price ? d.price.day : null);
    if (day == null || spoke.has(day)) continue;
    const stamp = cv.stamp || {};
    let reason = 'other';
    if ((stamp.count | 0) >= 3) reason = 'cap-3';
    else if (stamp.key && String(stamp.key).indexOf(cv.state.key) === 0) reason = 'stamp-same-state';
    out.push({ day, state: cv.state.key, stampKey: stamp.key || null,
      stampCount: stamp.count || 0, reason,
      blockers: otherBlockers(cv.missing) });
  }
  return out;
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
      f.capvoicetruth === (leg === 'treatment' ? '1' : '0');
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
  const pilotGate = t.truthRate === 1 && t.utterances >= 3 && identity &&
    t.sat >= c.sat - 1 && t.wins >= c.wins - 1 && t.national >= c.national - 1;
  const primary = t.truthRate === 1 && t.utterances >= 6 &&
    t.blockerContact >= 2 && c.silentOnBlocker >= 1;
  const guardrails = {
    national: t.national >= c.national - 1,
    wins: t.wins >= c.wins - 1,
    sat: t.sat >= c.sat - 1,
    full: t.full >= c.full - 1,
    wave5: t.wave5 >= c.wave5 - 1,
    peopleDeaths: t.personDeaths <= Math.ceil(1.10 * c.personDeaths),
    median: t.medianGameDays >= c.medianGameDays - 5,
    lost: t.lost <= c.lost + 1,
  };
  const guardrailsOk = Object.values(guardrails).every(Boolean);
  const go = phase === 'pooled'
    ? gate && primary && identity && guardrailsOk
    : gate && pilotGate;
  return { verdict: go ? 'GO' : 'NO-GO', phase, gate, pilotGate, primary,
    identity, identityDiffs, guardrails, guardrailsOk, control: c, treatment: t };
}
if (require.main === module) {
  const seeds = (process.argv[2] || '').split(',').map(Number).filter(Boolean);
  const phase = process.argv[4] || (seeds.length <= 8 ? 'pilot' : 'pooled');
  const dir = path.join(__dirname, '..', 'evidence', '2026-12-12',
    'perseed-capvoicetruth-a');
  const load = leg => seeds.map(seed => {
    const j = JSON.parse(fs.readFileSync(path.join(dir,
      'capvoicetruth-' + leg + '-s' + seed + '.json'), 'utf8'));
    const row = FD.classifySeed(j);
    row.leg = leg;
    row.utterances = utterancesOf(j);
    row.silence = silenceOf(j);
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
      silenceDays: r.silence.length, errors: r.errors }));
  const v = verdict(controlRows, treatmentRows, phase);
  const out = { seeds, phase, ...v,
    rows: { control: controlRows, treatment: treatmentRows } };
  if (process.argv[3])
    fs.writeFileSync(process.argv[3], JSON.stringify(out, null, 2) + '\n');
  console.log(JSON.stringify({ verdict: v.verdict, phase, gate: v.gate,
    pilotGate: v.pilotGate, primary: v.primary, identity: v.identity,
    identityDiffs: v.identityDiffs, guardrails: v.guardrails,
    control: v.control, treatment: v.treatment }, null, 2));
}
module.exports = { otherBlockers, classifyUtterance, utterancesOf,
  silenceOf, flagsExactLeg, legSummary, verdict };
