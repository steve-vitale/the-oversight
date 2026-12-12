// fulldeed-analyze-20261212.js — full-after-deed pricing
// census verdict (arm sim-fulldeed-a). Bars frozen in
// evidence/2026-12-12/sim-fulldeed-a-prereg.md. Gate
// enumeration from tableSeat/deedGateReady/ladder code.
// People deaths = lives; monster deaths = activity.
// Usage: node scripts/fulldeed-analyze-20261212.js [seedsCsv] [outJson] [pilot|pooled]
'use strict';
const path = require('path');
const fs = require('fs');

const WAVE_NEED = [5, 5, 4, 3, 2];

// gatesUnmet(price): every unmet full-seat gate in a
// priceSnapshot-shaped object {deed, ladder, capstone,
// capstoneDelivered, seat}. Returns [{gate,have,need,dist}].
function gatesUnmet(price) {
  const out = [];
  if (!price || !price.deed) return [{ gate: 'residual:no-deed-snapshot', have: null, need: null, dist: null }];
  const d = price.deed;
  const w = d.w || [0, 0, 0, 0, 0];
  for (let i = 0; i < 5; i++)
    if ((w[i] | 0) < WAVE_NEED[i])
      out.push({ gate: 'w' + (i + 1) + '-faced', have: w[i] | 0, need: WAVE_NEED[i], dist: WAVE_NEED[i] - (w[i] | 0) });
  if ((d.contestsN | 0) < 3)
    out.push({ gate: 'contests', have: d.contestsN | 0, need: 3, dist: 3 - (d.contestsN | 0) });
  if ((d.crisesN | 0) < 3)
    out.push({ gate: 'crises', have: d.crisesN | 0, need: 3, dist: 3 - (d.crisesN | 0) });
  if (!(d.rank === 'national' || d.rank === 'global'))
    out.push({ gate: 'scale-national', have: d.rank || 'village', need: 'national', dist: null });
  if ((d.stage | 0) < 2)
    out.push({ gate: 'integration-stage', have: d.stage | 0, need: 2, dist: 2 - (d.stage | 0) });
  if (!d.foodDeeds)
    out.push({ gate: 'food-deed-sentiment', have: 0, need: 1, dist: 1 });
  const lad = price.ladder || {};
  if ((lad.peakStage | 0) < 3)
    out.push({ gate: 'ladder-peak-national', have: lad.peakStage | 0, need: 3,
      dist: lad.nationalCounted != null ? Math.max(0, 40 - lad.nationalCounted) : null,
      nationalCounted: lad.nationalCounted != null ? lad.nationalCounted : null });
  if (!price.capstoneDelivered)
    out.push({ gate: 'capstone-undelivered', have: null, need: 1, dist: 1 });
  return out;
}

// capstoneClass(price): delivered / ready-payable /
// ready-not-payable (scholar split) / never-ready, with
// per-route distances.
function capstoneClass(price) {
  if (!price) return { cls: 'residual:no-price', routes: null };
  if (price.capstoneDelivered)
    return { cls: 'delivered:' + price.capstoneDelivered, routes: null };
  const cap = price.capstone || {};
  const trib = cap.military_tribute || {};
  const chart = cap.trade_charter || {};
  const emb = cap.feast_embassy || {};
  const routes = {
    tribute: { ready: !!trib.ready, veterans: trib.veterans != null ? trib.veterans : null,
      payable: trib.payable != null ? trib.payable : null, reason: trib.reason || null },
    charter: { ready: !!chart.ready, charteredLinks: chart.charteredLinks != null ? chart.charteredLinks : null,
      reason: chart.reason || null },
    embassy: { ready: !!emb.ready, bundle: !!emb.bundle,
      stage: emb.stage != null ? emb.stage : null, reason: emb.reason || null },
  };
  const payableReady = (trib.ready && (trib.payable | 0) >= 2) || chart.ready || emb.ready;
  if (payableReady) return { cls: 'ready-payable-undelivered', routes };
  if (trib.ready) return { cls: 'ready-not-payable-scholar-split', routes };
  return { cls: 'never-ready', routes };
}

function priceOfRow(row) {
  // Daily census row -> price-shaped (clone price snapshot).
  return row ? (row.price || null) : null;
}

function classifySeed(j) {
  const dailyAll = (j.daily || []).slice().sort((a, b) => a.day - b.day);
  const byDay = new Map();
  for (const d of dailyAll) if (!byDay.has(d.day)) byDay.set(d.day, d);
  const rows = [...byDay.values()].sort((a, b) => a.day - b.day);
  const sitOk = (j.sitAttempts || []).find(a => a.ret && a.ret.ok) || null;
  const sitDay = sitOk ? sitOk.day : null;
  const sitPrice = sitOk ? (sitOk.before || null) : null;
  const seatAtSit = sitPrice ? (sitPrice.seat || null) : null;
  const faced5AtSit = sitPrice && sitPrice.deed && sitPrice.deed.w
    ? (sitPrice.deed.w[4] | 0) : null;
  const endDay = sitDay != null ? sitDay : j.gameDays;
  let unlockDay = null, deedMetDay = null, fullFirstDay = null;
  let lesserEver = false, nationalDay = null;
  for (const d of rows) {
    const uw = ((d.w5 || {}).unlockedWave != null) ? d.w5.unlockedWave : d.unlockedWave;
    if (unlockDay == null && uw >= 5) unlockDay = d.day;
    const f5 = d.faced5 != null ? d.faced5
      : (d.price && d.price.deed && d.price.deed.w ? d.price.deed.w[4] : null);
    if (deedMetDay == null && f5 != null && f5 >= 2) deedMetDay = d.day;
    const seat = d.seat ? d.seat.seat : (d.price ? d.price.seat : null);
    if (fullFirstDay == null && seat === 'full' && (sitDay == null || d.day <= sitDay))
      fullFirstDay = d.day;
    if (seat === 'lesser') lesserEver = true;
    if (nationalDay == null && d.nationalLive) nationalDay = d.day;
  }
  if (unlockDay == null) {
    const beat = (j.unlockBeats || []).find(b => (b.wave | 0) >= 5);
    if (beat) unlockDay = beat.day;
  }
  if (deedMetDay == null && faced5AtSit != null && faced5AtSit >= 2)
    deedMetDay = sitDay;
  const fullEver = fullFirstDay != null || seatAtSit === 'full';
  const gatesAtSit = sitPrice ? gatesUnmet(sitPrice) : null;
  const capAtSit = sitPrice ? capstoneClass(sitPrice) : null;

  // Daily gate-distance census, deed-met window (or full
  // window when deed never met: reported, not barred).
  const gateDays = {}, gateClosest = {};
  let censusDaysInWindow = 0, windowDays = 0;
  const winStart = deedMetDay != null ? deedMetDay : null;
  if (winStart != null && endDay != null && endDay >= winStart) {
    windowDays = endDay - winStart + 1;
    for (let day = winStart; day <= endDay; day++) {
      const row = byDay.get(day);
      const price = day === sitDay && sitPrice ? sitPrice : priceOfRow(row);
      if (!price || !price.deed) continue;
      censusDaysInWindow++;
      for (const g of gatesUnmet(price)) {
        gateDays[g.gate] = (gateDays[g.gate] || 0) + 1;
        if (g.dist != null && (gateClosest[g.gate] == null || g.dist < gateClosest[g.gate]))
          gateClosest[g.gate] = g.dist;
      }
    }
  }
  // Census coverage to sit/end.
  const firstDay = rows.length ? rows[0].day : null;
  const covered = rows.filter(d => d.day <= endDay).length;
  const span = (firstDay != null && endDay >= firstDay) ? endDay - firstDay + 1 : 0;
  const coverage = span > 0 ? covered / span : 0;

  let cls, sub = null;
  const tags = [];
  if (j.villageLost && !sitOk) cls = 'lost';
  else if (!sitOk) {
    cls = 'never-sat';
    sub = fullEver ? 'full-ever-never-sat'
      : lesserEver ? 'lesser-ever-never-sat' : 'seat-none-ever';
    const last = rows[rows.length - 1] || {};
    const pg = last.pg || {};
    tags.push('arc:' + (pg.arc != null ? pg.arc : 'unknown'));
    tags.push(pg.tableWaiting ? 'offer-waiting' : 'offer-never-waiting');
    tags.push(pg.tableAnnounced ? 'announced' : 'never-announced');
  } else if (!sitPrice || !sitPrice.deed || seatAtSit == null || seatAtSit === 'none') {
    cls = 'residual';
    sub = !sitPrice ? 'missing-sit-snapshot' : 'sat-seat-' + seatAtSit;
  } else if (seatAtSit === 'full') cls = 'full';
  else if (fullEver) { cls = 'full-ever-lesser-at-sit'; sub = 'slipped:' +
    (gatesAtSit.map(g => g.gate).join('+') || 'none-named'); }
  else if (faced5AtSit >= 2) {
    cls = 'deed-met-but-lesser';
    sub = gatesAtSit.length === 1 ? 'sole:' + gatesAtSit[0].gate
      : 'compound:' + gatesAtSit.map(g => g.gate).join('+');
    if (capAtSit) tags.push('capstone:' + capAtSit.cls);
  } else {
    cls = 'deed-unmet-at-sit';
    sub = unlockDay == null ? 'wave5-never-unlocked'
      : faced5AtSit === 0 ? 'unlocked-no-contact' : 'contact-faced-1';
    if (unlockDay != null && sitDay != null && sitDay - unlockDay <= 7)
      tags.push('sat-before-runway');
    const blocks = (j.stats && j.stats.firstContactBlocks) || 0;
    const noComp = (j.stats && j.stats.firstContactNoCompanion) || 0;
    if (blocks > 0) tags.push('holder-companion-blocks:' + blocks);
    if (noComp > 0) tags.push('no-companion:' + noComp);
  }
  const people = (j.deaths || []).filter(d => d.kind === 'person' || d.kind === 'villager');
  const causes = {};
  for (const d of people) causes[d.cause || 'unknown'] = (causes[d.cause || 'unknown'] || 0) + 1;
  const voice = (j.says || []).filter(s =>
    /lesser seat|full seat|ledger still wants|deed is met|capstone|tribute|charter|embassy/i.test(s.line || ''))
    .map(s => ({ day: s.day, line: s.line }));
  return {
    seed: j.seed, cls, sub, tags,
    gameDays: j.gameDays, won: !!j.won, lost: !!j.villageLost,
    sat: !!sitOk, sitDay, seatAtSit, faced5AtSit,
    deedMetAtSit: !!(sitOk && faced5AtSit >= 2),
    deedMetDay, unlockDay, fullEver, fullFirstDay,
    runway: (deedMetDay != null && sitDay != null) ? sitDay - deedMetDay : null,
    unlockToSit: (unlockDay != null && sitDay != null) ? sitDay - unlockDay : null,
    national: nationalDay != null || rows.some(d => d.nationalLive),
    nationalDay,
    wave5: unlockDay != null,
    wave4: rows.some(d => (((d.w5 || {}).unlockedWave != null)
      ? d.w5.unlockedWave : d.unlockedWave) >= 4),
    gatesAtSit, capstoneAtSit: capAtSit,
    sitPrice: sitPrice ? { deed: sitPrice.deed, ladder: sitPrice.ladder,
      capstoneDelivered: sitPrice.capstoneDelivered,
      fullShortfall: sitPrice.preview ? sitPrice.preview.fullShortfall : null } : null,
    gateDays, gateClosest, windowDays, censusDaysInWindow,
    coverage: +coverage.toFixed(3),
    flags: j.flags || null,
    initStamps: (j.stats && j.stats.initStamps) || 0,
    sweeps: (j.stats && j.stats.firstContactSweeps) || 0,
    launches: (j.stats && j.stats.deedpartyLaunches) || 0,
    blocks: (j.stats && j.stats.firstContactBlocks) || 0,
    personDeaths: people.length, peopleCauses: causes,
    monsterDeaths: (j.deaths || []).filter(d => d.kind === 'monster').length,
    starvation: (j.deaths || []).filter(d => d.cause === 'starvation').length,
    deaths: (j.deaths || []).length,
    voice,
    errors: (j.instrumentErrors || []).length,
    errorList: j.instrumentErrors || [],
  };
}

function flagsExact(rows) {
  return rows.every(r => {
    const f = r.flags; if (!f) return false;
    const flipped = ['w5seek', 'deedparty', 'meetsupply', 'signscholar',
      'firstcontact', 'holderbypass', 'askvoice'];
    const pinned = ['signlaunch', 'compwide', 'holdersucc', 'rangerstamp',
      'fragilesweep', 'windowrestraint', 'waitfull', 'capfirst', 'retend',
      'retend2', 'fleestay', 'soleshort', 'vetpair'];
    return flipped.every(k => f[k] == null) &&
      pinned.every(k => f[k] === '0') && f.initstamp == null;
  });
}

function pooled(rows) {
  const med = rows.map(r => r.gameDays).sort((a, b) => a - b);
  const classes = {}, subs = {}, gateCounts = {}, capClasses = {};
  for (const r of rows) {
    classes[r.cls] = (classes[r.cls] || 0) + 1;
    if (r.sub) subs[r.cls + '/' + r.sub] = (subs[r.cls + '/' + r.sub] || 0) + 1;
    if (r.cls === 'deed-met-but-lesser' || r.cls === 'full-ever-lesser-at-sit')
      for (const g of (r.gatesAtSit || []))
        gateCounts[g.gate] = (gateCounts[g.gate] || 0) + 1;
    if (r.capstoneAtSit && r.cls !== 'full')
      capClasses[r.capstoneAtSit.cls] = (capClasses[r.capstoneAtSit.cls] || 0) + 1;
  }
  const causes = {};
  for (const r of rows) for (const k of Object.keys(r.peopleCauses))
    causes[k] = (causes[k] || 0) + r.peopleCauses[k];
  return {
    n: rows.length, classes, subs, gateCounts, capClasses,
    residual: classes.residual || 0,
    errors: rows.reduce((t, r) => t + r.errors, 0),
    national: rows.filter(r => r.national).length,
    sat: rows.filter(r => r.sat).length,
    full: rows.filter(r => r.cls === 'full').length,
    fullEver: rows.filter(r => r.fullEver).length,
    wins: rows.filter(r => r.won).length,
    wave5: rows.filter(r => r.wave5).length,
    wave4: rows.filter(r => r.wave4).length,
    deedMetAtSit: rows.filter(r => r.deedMetAtSit).length,
    deedMetButLesser: classes['deed-met-but-lesser'] || 0,
    deedUnmet: classes['deed-unmet-at-sit'] || 0,
    medianGameDays: med.length ? med[Math.floor(med.length / 2)] : null,
    lost: rows.filter(r => r.lost).length,
    starvation: rows.reduce((t, r) => t + r.starvation, 0),
    personDeaths: rows.reduce((t, r) => t + r.personDeaths, 0),
    peopleCauses: causes,
    monsterDeaths: rows.reduce((t, r) => t + r.monsterDeaths, 0),
    initStamps: rows.reduce((t, r) => t + r.initStamps, 0),
    sweeps: rows.reduce((t, r) => t + r.sweeps, 0),
    launches: rows.reduce((t, r) => t + r.launches, 0),
    minCoverage: rows.length ? Math.min(...rows.map(r => r.coverage)) : null,
  };
}

function verdict(rows, phase) {
  const p = pooled(rows);
  const gate = p.errors === 0 && p.n > 0 && flagsExact(rows) &&
    (p.initStamps + p.sweeps + p.launches) > 0;
  const completeness = p.residual === 0 &&
    rows.every(r => r.cls && r.coverage >= 0.95) &&
    rows.filter(r => r.sat).every(r => r.gatesAtSit != null);
  const contact = phase === 'pilot'
    ? (p.deedMetAtSit >= 1 || p.deedUnmet >= 1)
    : p.deedMetAtSit >= 3;
  return { verdict: gate && completeness && contact ? 'GO' : 'NO-GO',
    phase, gate, completeness, contact, flagsOk: flagsExact(rows), pooled: p };
}

if (require.main === module) {
  const seeds = (process.argv[2] || '').split(',').map(Number).filter(Boolean);
  const phase = process.argv[4] || (seeds.length <= 8 ? 'pilot' : 'pooled');
  const dir = path.join(__dirname, '..', 'evidence', '2026-12-12', 'perseed-fulldeed-a');
  const rows = seeds.map(seed => classifySeed(JSON.parse(
    fs.readFileSync(path.join(dir, 'fulldeed-s' + seed + '.json'), 'utf8'))));
  const out = { seeds, rows, ...verdict(rows, phase) };
  if (process.argv[3]) fs.writeFileSync(process.argv[3], JSON.stringify(out, null, 2) + '\n');
  for (const r of rows)
    console.log(JSON.stringify({ seed: r.seed, cls: r.cls, sub: r.sub, tags: r.tags,
      sitDay: r.sitDay, seat: r.seatAtSit, faced5: r.faced5AtSit,
      deedMetDay: r.deedMetDay, unlockDay: r.unlockDay, runway: r.runway,
      gates: (r.gatesAtSit || []).map(g => g.gate + ':' + g.have + '/' + g.need),
      capstone: r.capstoneAtSit ? r.capstoneAtSit.cls : null,
      national: r.national, won: r.won, gameDays: r.gameDays,
      people: r.personDeaths, coverage: r.coverage, errors: r.errors }));
  console.log(JSON.stringify({ verdict: out.verdict, phase, gate: out.gate,
    completeness: out.completeness, contact: out.contact,
    flagsOk: out.flagsOk, pooled: out.pooled }, null, 2));
}
module.exports = { classifySeed, pooled, verdict, flagsExact, gatesUnmet, capstoneClass, WAVE_NEED };
