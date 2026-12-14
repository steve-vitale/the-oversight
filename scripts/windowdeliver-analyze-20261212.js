// windowdeliver-analyze-20261212.js — deliver-in-window
// retest verdict (arm sim-windowdeliver-a). Bars frozen in
// evidence/2026-12-12/sim-windowdeliver-a-prereg.md.
// Reuses fulldeed classifySeed/pooled for wall numbers;
// adds paired verdict + in-window delivery audit from the
// delivery before-snapshot.
// Usage: node scripts/windowdeliver-analyze-20261212.js
//   [seedsCsv] [outJson] [pilot|pooled]
'use strict';
const path = require('path');
const fs = require('fs');
const FD = require(path.join(__dirname, 'fulldeed-analyze-20261212'));

// In-window delivery audit from before-snapshot:
// seat lesser, preview not ready, peak>=3, deed terms
// waves/contests/crises/stageOk/foodDeeds true, tribute
// payable>=2, delivery day < sit day. strict = scale met.
function deliveriesOf(j) {
  const sitOk = (j.sitAttempts || []).find(a => a.ret && a.ret.ok) || null;
  const sitDay = sitOk ? sitOk.day : null;
  return ((j.calls || {}).ladderDeliverCapstone || []).map(c => {
    const b = c.before || {};
    const d = b.deed || {};
    const kind = (c.args || [])[0] || null;
    const cap = (b.capstone || {})[kind] || {};
    const peak = b.ladder ? (b.ladder.peakStage | 0) : 0;
    const inWindow = !!(c.ret && c.ret.ok) &&
      b.seat === 'lesser' &&
      !(b.preview && b.preview.ready) &&
      peak >= 3 &&
      d.waves && d.contests && d.crises && d.stageOk && d.foodDeeds &&
      (kind !== 'military_tribute' || (cap.payable | 0) >= 2) &&
      (sitDay == null || c.day < sitDay);
    return { day: c.day, kind, ok: !!(c.ret && c.ret.ok),
      reason: c.ret ? c.ret.reason : null, inWindow,
      strict: inWindow && !!d.scale,
      scaleRemaining: inWindow && !d.scale,
      seatBefore: b.seat || null, peak,
      previewReady: !!(b.preview && b.preview.ready),
      deed: d, payable: cap.payable != null ? cap.payable : null,
      veterans: cap.veterans != null ? cap.veterans : null,
      sitDay };
  });
}

function flagsExactLeg(rows, leg) {
  return rows.every(r => {
    const f = r.flags; if (!f) return false;
    const flipped = ['w5seek', 'deedparty', 'meetsupply', 'signscholar',
      'firstcontact', 'holderbypass', 'askvoice'];
    const pinned = ['signlaunch', 'compwide', 'holdersucc', 'rangerstamp',
      'fragilesweep', 'windowrestraint', 'waitfull', 'capfirst', 'retend',
      'retend2', 'fleestay', 'vetpair'];
    return flipped.every(k => f[k] == null) &&
      pinned.every(k => f[k] === '0') && f.initstamp == null &&
      f.soleshort === (leg === 'treatment' ? '1' : '0');
  });
}

function legSummary(rows) {
  const p = FD.pooled(rows);
  p.inWindowDeliveries = rows.reduce((t, r) =>
    t + r.deliveries.filter(d => d.inWindow).length, 0);
  p.strictDeliveries = rows.reduce((t, r) =>
    t + r.deliveries.filter(d => d.strict).length, 0);
  p.scaleRemainingDeliveries = rows.reduce((t, r) =>
    t + r.deliveries.filter(d => d.scaleRemaining).length, 0);
  p.allDeliveriesOk = rows.reduce((t, r) =>
    t + r.deliveries.filter(d => d.ok).length, 0);
  return p;
}

function verdict(controlRows, treatmentRows, phase) {
  const c = legSummary(controlRows), t = legSummary(treatmentRows);
  const gate = c.errors === 0 && t.errors === 0 &&
    c.n > 0 && c.n === t.n &&
    flagsExactLeg(controlRows, 'control') &&
    flagsExactLeg(treatmentRows, 'treatment') &&
    (c.initStamps + c.sweeps + c.launches) > 0 &&
    (t.initStamps + t.sweeps + t.launches) > 0;
  // Converting seeds: treatment full, control twin sat
  // lesser with capstone undelivered at sit.
  const converting = [];
  for (const tr of treatmentRows) {
    const cr = controlRows.find(r => r.seed === tr.seed);
    if (!cr) continue;
    const capUndelivered = cr.capstoneAtSit &&
      cr.capstoneAtSit.cls !== 'delivered:military_tribute' &&
      !String(cr.capstoneAtSit.cls).startsWith('delivered:');
    if (tr.cls === 'full' && cr.seatAtSit === 'lesser' && capUndelivered)
      converting.push(tr.seed);
  }
  const pilotGate = t.inWindowDeliveries >= 1 &&
    t.fullEver >= c.fullEver &&
    t.sat >= c.sat - 1 && t.wins >= c.wins - 1 &&
    t.national >= c.national - 1;
  const primary = t.fullEver >= c.fullEver + 2;
  const mechanism = t.inWindowDeliveries >= 2 && converting.length >= 1;
  const guardrails = {
    national: t.national >= c.national - 1,
    wins: t.wins >= c.wins - 1,
    sat: t.sat >= c.sat - 1,
    peopleDeaths: t.personDeaths <= Math.ceil(1.10 * c.personDeaths),
    median: t.medianGameDays >= c.medianGameDays - 5,
    lost: t.lost <= c.lost + 1,
    wave5: t.wave5 >= c.wave5 - 1,
  };
  const guardrailsOk = Object.values(guardrails).every(Boolean);
  const go = phase === 'pooled'
    ? gate && primary && mechanism && guardrailsOk
    : gate && pilotGate;
  return { verdict: go ? 'GO' : 'NO-GO', phase, gate, pilotGate,
    primary, mechanism, guardrails, guardrailsOk, converting,
    control: c, treatment: t };
}

if (require.main === module) {
  const seeds = (process.argv[2] || '').split(',').map(Number).filter(Boolean);
  const phase = process.argv[4] || (seeds.length <= 8 ? 'pilot' : 'pooled');
  const dir = path.join(__dirname, '..', 'evidence', '2026-12-12',
    'perseed-windowdeliver-a');
  const load = leg => seeds.map(seed => {
    const j = JSON.parse(fs.readFileSync(path.join(dir,
      'windowdeliver-' + leg + '-s' + seed + '.json'), 'utf8'));
    const row = FD.classifySeed(j);
    row.leg = leg;
    row.deliveries = deliveriesOf(j);
    row.ctx = j.ctx || null;
    row.sayCount = j.sayCount;
    return row;
  });
  const controlRows = load('control'), treatmentRows = load('treatment');
  for (const r of controlRows.concat(treatmentRows))
    console.log(JSON.stringify({ leg: r.leg, seed: r.seed, cls: r.cls,
      sub: r.sub, sitDay: r.sitDay, seat: r.seatAtSit,
      faced5: r.faced5AtSit, deedMetDay: r.deedMetDay,
      unlockDay: r.unlockDay, national: r.national, won: r.won,
      gameDays: r.gameDays, people: r.personDeaths,
      deliveries: r.deliveries.map(d => ({ day: d.day, kind: d.kind,
        ok: d.ok, inWindow: d.inWindow, strict: d.strict })),
      capstone: r.capstoneAtSit ? r.capstoneAtSit.cls : null,
      errors: r.errors }));
  const v = verdict(controlRows, treatmentRows, phase);
  const out = { seeds, phase, ...v,
    rows: { control: controlRows, treatment: treatmentRows } };
  if (process.argv[3])
    fs.writeFileSync(process.argv[3], JSON.stringify(out, null, 2) + '\n');
  console.log(JSON.stringify({ verdict: v.verdict, phase, gate: v.gate,
    pilotGate: v.pilotGate, primary: v.primary, mechanism: v.mechanism,
    guardrails: v.guardrails, converting: v.converting,
    control: v.control, treatment: v.treatment }, null, 2));
}
module.exports = { deliveriesOf, flagsExactLeg, legSummary, verdict };
