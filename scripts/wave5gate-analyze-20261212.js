// wave5gate-analyze-20261212.js — wave-5 unlock census
// verdict (arm sim-wave5gate-a). Terminal classes + bars
// frozen in evidence/2026-12-12/sim-wave5gate-a-prereg.md.
// Usage: node scripts/wave5gate-analyze-20261212.js [seedsCsv] [outJson]
'use strict';
const path = require('path');
const fs = require('fs');

const CLASSES = ['A-unlocked', 'D-w3', 'B1-readiness-held',
  'B2-plenty-cap-held', 'C-w4-never-faced', 'B-standing-short',
  'D-both-incomplete', 'residual'];

// classifyGate(rows, ctx): rows = daily gate census rows
// (day<=endDay), ctx {unlockBeatDay}. Pure; staged-fixture
// tested. Returns class + census summary for one seed.
function classifyGate(rows, ctx) {
  ctx = ctx || {};
  const usable = (rows || []).filter(r => r && r.standing &&
    r.unlockedWave != null);
  const out = { usableRows: usable.length,
    totalRows: (rows || []).length };
  if (!usable.length) { out.cls = 'residual';
    out.residualWhy = 'no-usable-census'; return out; }
  const t5 = usable[0].t5 || 200;
  const unlockRow = usable.find(r => r.unlockedWave >= 5) || null;
  out.unlockDay = unlockRow ? unlockRow.day
    : (ctx.unlockBeatDay != null ? ctx.unlockBeatDay : null);
  const maxBy = key => usable.reduce((best, r) =>
    (best == null || (r[key] || 0) > (best[key] || 0)) ? r : best, null);
  const rawRow = usable.reduce((best, r) =>
    (best == null || r.standing.total > best.standing.total) ? r : best, null);
  const capRow = maxBy('capped');
  out.rawMax = rawRow.standing.total; out.rawMaxDay = rawRow.day;
  out.cappedMax = capRow.capped; out.cappedMaxDay = capRow.day;
  out.gatedMax = Math.max(...usable.map(r => r.gated || 0));
  out.atMax = { day: capRow.day, standing: capRow.standing,
    capped: capRow.capped, gated: capRow.gated,
    rd5: capRow.rd5, defer5: capRow.defer5,
    engaged4: capRow.engaged ? capRow.engaged[4] : null,
    linksTotal: capRow.linksTotal, linksSeasoned: capRow.linksSeasoned,
    linksRegional: capRow.linksRegional,
    feastLogN: capRow.feastLogN, feastMajorN: capRow.feastMajorN,
    w4KillersLiving: capRow.w4KillersLiving,
    w4KillersAll: capRow.w4KillersAll,
    scaleRank: capRow.scaleRank, nationalLive: capRow.nationalLive };
  out.shortfall = t5 - out.cappedMax;
  out.w4FacedDay = (() => { const r = usable.find(x =>
    x.engaged && (x.engaged[4] | 0) > 0); return r ? r.day : null; })();
  out.w4Faced = out.w4FacedDay != null;
  out.w3Day = (() => { const r = usable.find(x =>
    x.day >= (x.dayFloor || 25) && x.ledgerPts &&
    (x.ledgerPts[2] | 0) >= (x.bar2 != null ? x.bar2 : 5));
    return r ? r.day : null; })();
  out.cross = {};
  for (const th of [100, 150, 200]) {
    const rr = usable.find(x => x.standing.total >= th);
    const cr = usable.find(x => (x.capped || 0) >= th);
    out.cross['raw' + th] = rr ? rr.day : null;
    out.cross['capped' + th] = cr ? cr.day : null;
  }
  out.wave4Day = (() => { const r = usable.find(x =>
    x.unlockedWave >= 4); return r ? r.day : null; })();
  out.defer5Days = usable.filter(x => x.defer5 && x.defer5.deferred).length;
  out.capBindDays = usable.filter(x => x.standing.total >= t5 &&
    (x.capped || 0) < t5).length;
  out.rd5ShortAtMax = capRow.rd5 ? (capRow.rd5.short || []) : null;
  out.rd5ReadyAtMax = capRow.rd5 ? !!capRow.rd5.ready : null;
  // readiness short-bar day counts while capped>=t5
  out.rd5ShortDays = {};
  for (const r of usable) if ((r.capped || 0) >= t5 && r.rd5)
    for (const s of (r.rd5.short || []))
      out.rd5ShortDays[s] = (out.rd5ShortDays[s] || 0) + 1;
  if (out.unlockDay != null) { out.cls = 'A-unlocked'; return out; }
  if (out.w3Day == null) { out.cls = 'D-w3'; return out; }
  if (out.cappedMax >= t5 && out.w4Faced) {
    const readyRows = usable.filter(x => (x.capped || 0) >= t5 &&
      x.rd5 && x.rd5.ready);
    if (readyRows.length === usable.filter(x =>
        (x.capped || 0) >= t5).length && readyRows.length) {
      out.cls = 'residual';
      out.residualWhy = 'capped+faced+ready yet never unlocked';
    } else out.cls = 'B1-readiness-held';
    return out;
  }
  if (out.rawMax >= t5 && out.cappedMax < t5 && out.w4Faced) {
    out.cls = 'B2-plenty-cap-held'; return out;
  }
  if (out.rawMax >= t5 && !out.w4Faced) {
    out.cls = 'C-w4-never-faced';
    out.sub = out.cappedMax >= t5 ? 'capped-met' : 'cap-held';
    return out;
  }
  if (out.w4Faced) { out.cls = 'B-standing-short'; return out; }
  out.cls = 'D-both-incomplete';
  return out;
}

function classifySeed(j) {
  const dailyAll = (j.daily || []).slice().sort((a, b) => a.day - b.day);
  const byDay = new Map();
  for (const d of dailyAll) if (!byDay.has(d.day)) byDay.set(d.day, d);
  const rows = [...byDay.values()].sort((a, b) => a.day - b.day);
  const sitOk = (j.sitAttempts || []).find(a => a.ret && a.ret.ok) || null;
  const sitDay = sitOk ? sitOk.day : null;
  const endDay = sitDay != null ? sitDay : j.gameDays;
  const gateRows = rows.filter(d => d.day <= endDay && d.gate)
    .map(d => d.gate);
  const beat = (j.unlockBeats || []).find(b => (b.wave | 0) >= 5);
  const gate = classifyGate(gateRows,
    { unlockBeatDay: beat ? beat.day : null });
  const facedSet = new Set();
  for (const d of rows) for (const id of ((d.w5 || {}).facedW5 || []))
    facedSet.add(id);
  return {
    seed: j.seed, gameDays: j.gameDays, endDay, sitDay,
    sat: !!sitOk, won: !!j.won, lost: !!j.villageLost,
    endReason: j.endReason || null,
    national: rows.some(d => d.nationalLive),
    fullEver: rows.some(d => d.seat && d.seat.seat === 'full'),
    wave4: gate.wave4Day != null, wave5: gate.cls === 'A-unlocked',
    facedEver: facedSet.size,
    gate, flags: j.flags || null,
    censusDays: gateRows.length,
    expectedDays: endDay,
    initStamps: (j.stats && j.stats.initStamps) || 0,
    sweeps: (j.stats && j.stats.firstContactSweeps) || 0,
    deedpartyLaunches: (j.stats && j.stats.deedpartyLaunches) || 0,
    holderBypassTicks: (j.stats && j.stats.holderBypassTicks) || 0,
    starvation: (j.deaths || []).filter(d => d.cause === 'starvation').length,
    deaths: (j.deaths || []).length,
    personDeaths: (j.deaths || []).filter(d =>
      d.kind === 'person' || d.kind === 'villager').length,
    monsterDeaths: (j.deaths || []).filter(d => d.kind === 'monster').length,
    peopleCauses: (() => { const c = {}; for (const d of (j.deaths || []))
      if (d.kind === 'person' || d.kind === 'villager')
        c[d.cause || 'unknown'] = (c[d.cause || 'unknown'] || 0) + 1;
      return c; })(),
    says: (j.says || []).length,
    errors: (j.instrumentErrors || []).length,
    errorList: j.instrumentErrors || [],
  };
}

function flagsExact(rows) {
  return rows.every(r => {
    const f = r.flags; if (!f) return false;
    return ['w5seek', 'deedparty', 'meetsupply', 'signscholar',
      'firstcontact', 'holderbypass', 'signlaunch', 'holdersucc',
      'rangerstamp', 'fragilesweep', 'windowrestraint']
      .every(k => f[k] === '0') && f.initstamp == null;
  });
}

function pooled(rows) {
  const classes = {}; for (const c of CLASSES) classes[c] = 0;
  for (const r of rows) classes[r.gate.cls]++;
  const never = rows.filter(r => r.gate.cls !== 'A-unlocked');
  const med = rows.map(r => r.gameDays).sort((a, b) => a - b);
  const censusDays = rows.reduce((t, r) => t + r.censusDays, 0);
  const expectedDays = rows.reduce((t, r) => t + r.expectedDays, 0);
  const usable = rows.reduce((t, r) => t + r.gate.usableRows, 0);
  const shortDays = {};
  for (const r of rows) for (const k of Object.keys(r.gate.rd5ShortDays || {}))
    shortDays[k] = (shortDays[k] || 0) + r.gate.rd5ShortDays[k];
  const within = th => never.filter(r =>
    r.gate.shortfall != null && r.gate.shortfall > 0 &&
    r.gate.shortfall <= th).length;
  return {
    n: rows.length, classes,
    residual: classes.residual,
    neverUnlock: never.length,
    neverUnlockSeeds: never.map(r => r.seed),
    errors: rows.reduce((t, r) => t + r.errors, 0),
    flagsOk: flagsExact(rows),
    stackSilent: rows.every(r => r.initStamps === 0 && r.sweeps === 0 &&
      r.deedpartyLaunches === 0 && r.holderBypassTicks === 0),
    censusCoverage: expectedDays ? +(censusDays / expectedDays).toFixed(3) : null,
    usableShare: censusDays ? +(usable / censusDays).toFixed(3) : null,
    national: rows.filter(r => r.national).length,
    sat: rows.filter(r => r.sat).length,
    fullEver: rows.filter(r => r.fullEver).length,
    wins: rows.filter(r => r.won).length,
    wave4: rows.filter(r => r.wave4).length,
    wave5: rows.filter(r => r.wave5).length,
    medianGameDays: med.length ? med[Math.floor(med.length / 2)] : null,
    lost: rows.filter(r => r.lost).length,
    starvation: rows.reduce((t, r) => t + r.starvation, 0),
    personDeaths: rows.reduce((t, r) => t + r.personDeaths, 0),
    monsterDeaths: rows.reduce((t, r) => t + r.monsterDeaths, 0),
    peopleCauses: (() => { const c = {}; for (const r of rows)
      for (const k of Object.keys(r.peopleCauses || {}))
        c[k] = (c[k] || 0) + r.peopleCauses[k]; return c; })(),
    rawMaxList: rows.map(r => r.gate.rawMax),
    cappedMaxList: rows.map(r => r.gate.cappedMax),
    within34: within(34), within25: within(25), within20: within(20),
    capBindSeeds: rows.filter(r => (r.gate.capBindDays || 0) > 0).length,
    defer5Seeds: rows.filter(r => (r.gate.defer5Days || 0) > 0).length,
    rd5ShortDays: shortDays,
    componentAtMax: rows.map(r => ({ seed: r.seed, cls: r.gate.cls,
      war: r.gate.atMax && r.gate.atMax.standing.war,
      diplomacy: r.gate.atMax && r.gate.atMax.standing.diplomacy,
      plenty: r.gate.atMax && r.gate.atMax.standing.plenty,
      capped: r.gate.cappedMax, shortfall: r.gate.shortfall })),
  };
}

function verdict(rows, judgedN) {
  const p = pooled(rows);
  const gate = p.errors === 0 && p.flagsOk && p.stackSilent &&
    p.n === judgedN && p.n > 0;
  const completeness = p.residual === 0 &&
    p.censusCoverage != null && p.censusCoverage >= 0.90 &&
    p.usableShare != null && p.usableShare >= 0.95;
  const contact = judgedN >= 16 ? p.neverUnlock >= 4 : null;
  let v;
  if (!gate || !completeness) v = 'NO-GO';
  else if (contact === false) v = 'INSUFFICIENT-DATA';
  else v = 'GO';
  return { verdict: v, gate, completeness, contact,
    pilotKill: !gate || !completeness, pooled: p };
}

if (require.main === module) {
  const seeds = (process.argv[2] || '').split(',').map(Number).filter(Boolean);
  const dir = path.join(__dirname, '..', 'evidence', '2026-12-12',
    'perseed-wave5gate-a');
  const rows = seeds.map(seed => classifySeed(JSON.parse(
    fs.readFileSync(path.join(dir, 'wave5gate-s' + seed + '.json'), 'utf8'))));
  const out = { seeds, rows, ...verdict(rows, seeds.length) };
  if (process.argv[3]) fs.writeFileSync(process.argv[3],
    JSON.stringify(out, null, 2) + '\n');
  for (const r of rows)
    console.log(JSON.stringify({ seed: r.seed, cls: r.gate.cls,
      sub: r.gate.sub || null, unlockDay: r.gate.unlockDay,
      sitDay: r.sitDay, endDay: r.endDay, lost: r.lost, won: r.won,
      national: r.national, full: r.fullEver,
      rawMax: r.gate.rawMax, cappedMax: r.gate.cappedMax,
      gatedMax: r.gate.gatedMax, shortfall: r.gate.shortfall,
      atMax: r.gate.atMax, cross: r.gate.cross,
      w4FacedDay: r.gate.w4FacedDay, w3Day: r.gate.w3Day,
      wave4Day: r.gate.wave4Day, defer5Days: r.gate.defer5Days,
      capBindDays: r.gate.capBindDays,
      rd5ShortDays: r.gate.rd5ShortDays,
      personDeaths: r.personDeaths, monsterDeaths: r.monsterDeaths,
      errors: r.errors }));
  console.log(JSON.stringify({ verdict: out.verdict, gate: out.gate,
    completeness: out.completeness, contact: out.contact,
    pilotKill: out.pilotKill, pooled: out.pooled }, null, 2));
}
module.exports = { classifyGate, classifySeed, pooled, verdict,
  flagsExact, CLASSES };
