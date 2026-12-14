// trustvoice-analyze-20261205.js — verdict vs prereg bars
// (arm sim-trustvoice-a). Reads perseed-trustvoice-a/
// trustvoice-{control,armed}-s<seed>.json. Audit definitions
// frozen in sim-trustvoice-a-prereg.md: misnamed formation line,
// truthful armed formation line, young/old drift warnings,
// identity per seed, wall numbers both legs, young-crossing pool
// from daily census. Usage:
//   node scripts/trustvoice-analyze-20261205.js [seedsCsv]
'use strict';
const path = require('path');
const fs = require('fs');
const DIR = path.join(__dirname, '..', 'evidence', '2026-12-05', 'perseed-trustvoice-a');
const SEEDS = process.argv[2]
  ? process.argv[2].split(',').map(s => parseInt(s.trim(), 10)).filter(Number.isFinite)
  : Array.from({ length: 16 }, (_, i) => 161101 + i);

function load(leg, seed) {
  const f = path.join(DIR, 'trustvoice-' + leg + '-s' + seed + '.json');
  if (!fs.existsSync(f)) return null;
  return JSON.parse(fs.readFileSync(f, 'utf8'));
}
function oldCold(links) {
  return (links || []).filter(l => l.primary === 'haven' && !l.conquered &&
    l.age >= 30 && l.trust < 40);
}
function seasonedSubs(links) {
  return (links || []).filter(l => l.primary === 'haven' && l.seasoned);
}
function isFormation(line) { return /three fires bow/i.test(line); }
function isDrift(line) { return /drifting from ours|bond with .* cooling/i.test(line); }
function auditFormation(v) {
  const oc = oldCold(v.links);
  const seas = seasonedSubs(v.links).length;
  const misnamed = /these bonds are young/i.test(v.line) && oc.length > 0;
  let truthful;
  if (seas >= 3) truthful = !/these bonds are young/i.test(v.line) && !/old and cold|gone cold/i.test(v.line);
  else if (oc.length > 0) truthful = !/these bonds are young/i.test(v.line) &&
    oc.some(l => l.name && v.line.indexOf(l.name) >= 0);
  else truthful = true; // young-only: youth claim honest
  return { day: v.day, line: v.line, oldCold: oc.map(l => ({ name: l.name, age: l.age, trust: l.trust })),
    seasonedSubs: seas, misnamed, truthful };
}
function auditDrift(v) {
  const named = (v.links || []).filter(l => l.name && v.line.indexOf(l.name) >= 0);
  const l = named[0] || null;
  return { day: v.day, line: v.line, name: l ? l.name : null,
    age: l ? l.age : null, trust: l ? l.trust : null,
    young: l ? l.age < 30 : null,
    honest: l ? (l.trust < 40) : false };
}
function youngCrossingPool(run) {
  // daily census: link observed trust>=40, later trust<40 while age<30
  const seen = {}; let pool = 0; const events = [];
  for (const snap of run.daily || []) {
    for (const l of snap.links || []) {
      if (l.status !== 'active' || l.conquered) continue;
      if (!(l.primary === 'haven' || l.a === 'haven' || l.b === 'haven')) continue;
      const k = l.id || l.other;
      if (l.trust >= 40) seen[k] = true;
      else if (seen[k] && l.age < 30) { pool++; events.push({ day: snap.day, other: l.other, age: l.age, trust: l.trust }); seen[k] = false; }
    }
  }
  return { pool, events };
}
function legSummary(leg) {
  const per = [];
  for (const seed of SEEDS) {
    const r = load(leg, seed);
    if (!r) { per.push({ seed, missing: true }); continue; }
    const form = (r.voice || []).filter(v => isFormation(v.line)).map(auditFormation);
    const drift = (r.voice || []).filter(v => isDrift(v.line)).map(auditDrift);
    const last = (r.daily || [])[(r.daily || []).length - 1] || {};
    per.push({
      seed, anchorCommit: r.anchorCommit, flags: r.flags,
      instrumentErrors: (r.instrumentErrors || []).length,
      gameDays: r.gameDays, won: r.won, villageLost: r.villageLost,
      maxWave: r.maxWave, deaths: (r.deaths || []).length,
      deathCauses: (r.deaths || []).map(d => d.cause).sort(),
      staged: ((r.calls || {}).stageNationalBeat || []).length,
      answered: ((r.calls || {}).answerNationalChoice || []).length,
      nationalEver: (r.daily || []).some(d => d.nationalLive),
      tableOffered: !!(r.tableWaiting || r.tableDone) ||
        (r.daily || []).some(d => d.pg && (d.pg.tableWaiting || d.pg.tableAnnounced)),
      endRank: last.scaleRank || null, endLiving: last.living != null ? last.living : null,
      seat: last.seat ? last.seat.seat : null,
      formation: form, drift,
      formationCount: form.length,
      misnamed: form.filter(f => f.misnamed).length,
      truthful: form.filter(f => f.truthful).length,
      driftYoung: drift.filter(d => d.young === true).length,
      driftOld: drift.filter(d => d.young === false).length,
      driftUnmatched: drift.filter(d => d.young === null).length,
      youngPool: youngCrossingPool(r),
    });
  }
  const ok = per.filter(p => !p.missing);
  const sum = k => ok.reduce((t, p) => t + (p[k] || 0), 0);
  const days = ok.map(p => p.gameDays).sort((a, b) => a - b);
  return { leg, seeds: SEEDS, present: ok.length, per,
    totals: {
      instrumentErrors: sum('instrumentErrors'),
      formation: sum('formationCount'), misnamed: sum('misnamed'),
      truthful: sum('truthful'),
      driftYoung: sum('driftYoung'), driftOld: sum('driftOld'),
      driftUnmatched: sum('driftUnmatched'),
      youngPool: ok.reduce((t, p) => t + p.youngPool.pool, 0),
      stagedSeeds: ok.filter(p => p.staged > 0).length,
      nationalEver: ok.filter(p => p.nationalEver).length,
      tableOffered: ok.filter(p => p.tableOffered).length,
      wave5: ok.filter(p => p.maxWave >= 5).length,
      wave4: ok.filter(p => p.maxWave >= 4).length,
      won: ok.filter(p => p.won).length,
      villageLost: ok.filter(p => p.villageLost).length,
      deaths: sum('deaths'),
      medianGameDays: days.length ? days[Math.floor(days.length / 2)] : null,
    } };
}
function identity(control, armed) {
  const diffs = [];
  for (const c of control.per) {
    const a = armed.per.find(p => p.seed === c.seed);
    if (!a || c.missing || a.missing) { diffs.push({ seed: c.seed, missing: true }); continue; }
    const fields = ['gameDays', 'won', 'villageLost', 'maxWave', 'deaths',
      'staged', 'answered', 'nationalEver', 'endRank', 'endLiving'];
    const bad = fields.filter(f => c[f] !== a[f]);
    if (JSON.stringify(c.deathCauses) !== JSON.stringify(a.deathCauses)) bad.push('deathCauses');
    if (bad.length) diffs.push({ seed: c.seed, fields: bad,
      control: Object.fromEntries(bad.map(f => [f, c[f]])),
      armed: Object.fromEntries(bad.map(f => [f, a[f]])) });
  }
  return diffs;
}
if (require.main === module) {
  const control = legSummary('control');
  const armed = legSummary('armed');
  const diffs = identity(control, armed);
  const bars = {
    primary: armed.totals.misnamed === 0 && control.totals.misnamed >= 1,
    primaryFallbackPoolAbsent: control.totals.misnamed === 0,
    drift: armed.totals.driftYoung >= 1 && armed.totals.driftYoung > control.totals.driftYoung,
    driftFallbackPoolAbsent: armed.totals.youngPool === 0 && control.totals.youngPool === 0,
    identity: diffs.length === 0,
    truthfulness: armed.totals.formation > 0 && armed.totals.truthful === armed.totals.formation,
    instrumentErrors: control.totals.instrumentErrors + armed.totals.instrumentErrors,
  };
  bars.go = (bars.primary || (bars.primaryFallbackPoolAbsent && armed.totals.formation >= 8 && bars.truthfulness)) &&
    (bars.drift || bars.driftFallbackPoolAbsent) && bars.identity && bars.truthfulness &&
    bars.instrumentErrors === 0;
  const out = { seeds: SEEDS, control, armed, identityDiffs: diffs, bars };
  const outFile = path.join(__dirname, '..', 'evidence', '2026-12-05', 'trustvoice-summary.json');
  fs.writeFileSync(outFile, JSON.stringify(out, null, 2) + '\n');
  console.log(JSON.stringify({ seeds: SEEDS.length,
    control: control.totals, armed: armed.totals,
    identityDiffs: diffs, bars }, null, 2));
}
module.exports = { auditFormation, auditDrift, oldCold, youngCrossingPool, legSummary, identity };
