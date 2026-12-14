// fullseat-analyze-20261206.js — verdict vs prereg bars
// (arm sim-fullseat-a). Reads perseed-fullseat-a/fullseat-s*.json.
// Primary: classification completeness >=90% of lesser seats
// into named pillar classes, residual <=1, instrument errors 0.
// Taxonomy frozen in evidence/2026-12-06/sim-fullseat-a-prereg.md.
// Usage: node scripts/fullseat-analyze-20261206.js [seedsCsv]
'use strict';
const path = require('path');
const fs = require('fs');
const SEEDS = [167101,167102,167103,167104,167105,167106,167107,167108,
               167109,167110,167111,167112,167113,167114,167115,167116];
const WAVE_BARS = [5, 5, 4, 3, 2];
const CAPSTONES = ['military_tribute', 'trade_charter', 'feast_embassy'];

// Capstone state from a price snapshot's capstone reads.
function capstoneState(price) {
  if (!price) return 'unknown';
  if (price.capstoneDelivered) return 'delivered';
  const cap = price.capstone || {};
  let tributePayableShort = false;
  for (const k of CAPSTONES) {
    const c = cap[k];
    if (!c || !c.ready) continue;
    if (k === 'military_tribute' && (c.payable | 0) < 2) { tributePayableShort = true; continue; }
    return 'ready-undelivered';
  }
  return tributePayableShort ? 'tribute-payable-short' : 'none-ready';
}
function deliverable(price) {
  const s = capstoneState(price);
  return s === 'delivered' || s === 'ready-undelivered';
}

// Pure classifier over one sit-dawn price snapshot + seat kind.
// Exported for proof planted cases.
function classifyBlockers(seatKind, price) {
  if (seatKind === 'full') {
    const missing = price ? missingPillars(price) : ['snapshot'];
    return { primary: 'full', slots: [], capstoneState: capstoneState(price),
      distance: 0, standingShortfall: 0, inconsistent: missing.length > 0, missing };
  }
  if (seatKind !== 'lesser' || !price || !price.deed || !price.ladder)
    return { primary: 'residual-other', slots: [], capstoneState: capstoneState(price),
      distance: null, standingShortfall: null, inconsistent: true, missing: ['snapshot'] };
  const missing = missingPillars(price);
  const d = price.deed;
  const slots = [];
  for (let w = 1; w <= 5; w++)
    if ((d.w[w - 1] | 0) < WAVE_BARS[w - 1]) slots.push('deed-slot:w' + w);
  if ((d.contestsN | 0) < 3) slots.push('deed-slot:contests');
  if ((d.crisesN | 0) < 3) slots.push('deed-slot:crises');
  if (!d.scale) slots.push('deed-slot:scale-national');
  if (!d.stageOk) slots.push('deed-slot:stage');
  if (!d.foodDeeds) slots.push('deed-slot:food');
  const peak = price.ladder.peakStage | 0;
  const nc = price.ladder.nationalCounted;
  const standingShortfall = Math.max(0, 40 - (nc | 0));
  if (peak < 3) slots.push('standing-shortfall');
  const cs = capstoneState(price);
  if (cs !== 'delivered') slots.push('capstone-' + cs);
  // Frozen distance D (WAITFULL closability metric).
  let dist = 0;
  for (let w = 1; w <= 5; w++) dist += Math.max(0, WAVE_BARS[w - 1] - (d.w[w - 1] | 0));
  dist += Math.max(0, 3 - (d.contestsN | 0)) + Math.max(0, 3 - (d.crisesN | 0));
  if (!d.scale) dist += 1;
  if (!d.stageOk) dist += 1;
  if (!d.foodDeeds) dist += 1;
  if (peak < 3) dist += (nc | 0) >= 32 ? 1 : 2;
  if (!deliverable(price)) dist += 1;
  let primary;
  if (!missing.length) primary = 'residual-other';
  else if (missing.length === 3) primary = 'all-three-pillars';
  else primary = missing.join('+') + (missing.length === 1 ? '-only' : '');
  return { primary, slots, capstoneState: cs, distance: dist,
    standingShortfall, inconsistent: !missing.length, missing };
}
function missingPillars(price) {
  const missing = [];
  if (!price || !price.deed || !price.deed.ok) missing.push('deed');
  if (!price || !price.ladder || (price.ladder.peakStage | 0) < 3) missing.push('ladder');
  if (!price || !price.capstoneDelivered) missing.push('capstone');
  return missing;
}
function deedUnits(price) {
  if (!price || !price.deed) return null;
  return price.deed.w.reduce((t, x) => t + (x | 0), 0) +
    (price.deed.contestsN | 0) + (price.deed.crisesN | 0);
}

function classifySeed(j) {
  const daily = j.daily || [], ctx = j.ctx || {};
  const nationalEver = daily.some(d => d.nationalLive || d.scaleRank === 'national' || d.scaleRank === 'global');
  const regionalEver = daily.some(d => ['regional','national','global'].includes(d.scaleRank));
  const natDays = daily.filter(d => d.nationalLive).length;
  const seatDays = { none: 0, lesser: 0, full: 0 };
  for (const d of daily) if (d.seat && seatDays[d.seat.seat] != null) seatDays[d.seat.seat]++;
  const offer = daily.find(d => d.seat && d.seat.seat !== 'none') || null;
  const readyDay = (daily.find(d => d.preview && d.preview.ready) || {}).day;
  const sitOk = (j.sitAttempts || []).find(a => a.ret && a.ret.ok) || null;
  const satEver = !!sitOk || daily.some(d => d.pg && d.pg.tableDone) || !!j.tableDone;
  const seatKind = ctx.sitverbSeatKind || (sitOk && sitOk.before && sitOk.before.seat) || null;
  const sitDay = ctx.sitverbSeatDay != null ? ctx.sitverbSeatDay : (sitOk ? sitOk.day : null);
  const sitPrice = sitOk ? sitOk.before : null;
  const offerPrice = offer ? offer.price : null;
  const cls = satEver ? classifyBlockers(seatKind, sitPrice)
    : { primary: 'none', slots: [], capstoneState: null, distance: null, standingShortfall: null };
  const nationalBySit = sitDay == null ? nationalEver
    : daily.some(d => d.day <= sitDay && (d.nationalLive || d.scaleRank === 'national' || d.scaleRank === 'global'));
  // Standing trajectory.
  const traj = daily.filter(d => d.ladderFull && d.ladderFull.nationalCounted != null)
    .map(d => ({ day: d.day, nc: d.ladderFull.nationalCounted,
      stage: d.ladderFull.stage, peak: d.ladderFull.peakStage, rank: d.scaleRank }));
  const maxNc = traj.length ? Math.max.apply(null, traj.map(t => t.nc)) : null;
  const maxNcDay = traj.length ? (traj.find(t => t.nc === maxNc) || {}).day : null;
  const ncAt = day => { if (day == null) return null;
    const before = traj.filter(t => t.day <= day); return before.length ? before[before.length - 1].nc : null; };
  const deaths = j.deaths || [];
  const vpDeaths = deaths.filter(d => d.kind === 'villager' || d.kind === 'person').length;
  const starv = deaths.filter(d => (d.kind === 'villager' || d.kind === 'person') &&
    /starv/i.test(String(d.cause || ''))).length;
  const chooseCalls = (j.calls || {}).chooseTableOption || [];
  const pathCall = chooseCalls.find(c => c.args && String(c.args[0]).indexOf('path:') === 0) || null;
  return { seed: j.seed, gameDays: j.gameDays, endReason: j.endReason,
    won: !!j.won, villageLost: !!j.villageLost, maxWave: j.maxWave,
    nationalEver, nationalDays: natDays, regionalEver, nationalBySit,
    lesserEver: seatDays.lesser + seatDays.full > 0, fullEver: seatDays.full > 0,
    seatDays, satEver, seatKind, sitDay,
    offerDay: offer ? offer.day : null, offerSeat: offer ? offer.seat.seat : null,
    readyDay: readyDay != null ? readyDay : null,
    windowDays: (offer && sitDay != null) ? sitDay - offer.day : null,
    path: ctx.sitverbPath || ctx.doorpersonChosen || ctx.doorchoicePath ||
      (pathCall ? String(pathCall.args[0]).slice(5) : null),
    sitter: (j.doorWalks && j.doorWalks[0]) ? j.doorWalks[0].sitterName : (ctx.doorpersonName || null),
    temperament: ctx.doorpersonTemperament || null,
    occupation: ctx.doorpersonOccupation || null,
    primary: cls.primary, slots: cls.slots, capstoneState: cls.capstoneState,
    distance: cls.distance, standingShortfall: cls.standingShortfall,
    inconsistent: !!cls.inconsistent, missingPillars: cls.missing || [],
    satEarly: seatKind === 'lesser' ? (cls.distance != null && cls.distance <= 3 ? 'close' : 'far') : null,
    nationalNever: seatKind === 'lesser' ? !nationalBySit : null,
    sitPrice, offerPrice,
    offerClass: offerPrice ? classifyBlockers(offer.seat.seat === 'full' ? 'full' : 'lesser', offerPrice) : null,
    window: (offerPrice && sitPrice) ? {
      ncDelta: (sitPrice.ladder.nationalCounted | 0) - (offerPrice.ladder.nationalCounted | 0),
      deedDelta: deedUnits(sitPrice) - deedUnits(offerPrice),
      rankFrom: offerPrice.rank, rankTo: sitPrice.rank,
      capstoneFrom: capstoneState(offerPrice), capstoneTo: capstoneState(sitPrice),
      distFrom: classifyBlockers('lesser', offerPrice).distance,
      distTo: cls.distance } : null,
    traj: { maxNc, maxNcDay, ncAtOffer: ncAt(offer ? offer.day : null),
      ncAtSit: ncAt(sitDay),
      nc14BeforeSit: (sitDay != null && ncAt(sitDay) != null && ncAt(sitDay - 14) != null)
        ? ncAt(sitDay) - ncAt(sitDay - 14) : null,
      peakStage: traj.length ? Math.max.apply(null, traj.map(t => t.peak)) : null },
    deaths: deaths.length, vpDeaths, starv,
    errors: (j.instrumentErrors || []).length,
    says: j.says || [] };
}

function summarize(rows) {
  const med = a => { const s = a.slice().sort((x, y) => x - y);
    return s.length ? s[Math.floor(s.length / 2)] : null; };
  const lesser = rows.filter(r => r.seatKind === 'lesser');
  const countBy = (arr, f) => arr.reduce((m, r) => { const k = f(r); if (k != null) m[k] = (m[k] || 0) + 1; return m; }, {});
  const slotCounts = {};
  for (const r of lesser) for (const s of r.slots) slotCounts[s] = (slotCounts[s] || 0) + 1;
  return { n: rows.length,
    national: rows.filter(r => r.nationalEver).length,
    nationalDays: rows.reduce((t, r) => t + r.nationalDays, 0),
    regional: rows.filter(r => r.regionalEver).length,
    lesserEver: rows.filter(r => r.lesserEver).length,
    fullEver: rows.filter(r => r.fullEver).length,
    sat: rows.filter(r => r.satEver).length,
    satFull: rows.filter(r => r.seatKind === 'full').length,
    satLesser: lesser.length,
    wins: rows.filter(r => r.won).length,
    paths: countBy(rows, r => r.path),
    wave4: rows.filter(r => r.maxWave >= 4).length,
    wave5: rows.filter(r => r.maxWave >= 5).length,
    medianGameDays: med(rows.map(r => r.gameDays)),
    villageLost: rows.filter(r => r.villageLost).length,
    vpDeaths: rows.reduce((t, r) => t + r.vpDeaths, 0),
    starv: rows.reduce((t, r) => t + r.starv, 0),
    deaths: rows.reduce((t, r) => t + r.deaths, 0),
    errors: rows.reduce((t, r) => t + r.errors, 0),
    primaryCounts: countBy(lesser, r => r.primary),
    slotCounts,
    capstoneCounts: countBy(lesser, r => r.capstoneState),
    satEarly: countBy(lesser, r => r.satEarly),
    nationalNeverLesser: lesser.filter(r => r.nationalNever).length,
    distances: lesser.map(r => r.distance).sort((a, b) => a - b),
    standingShortfalls: lesser.map(r => r.standingShortfall).sort((a, b) => a - b) };
}

function verdict(rows) {
  const s = summarize(rows);
  const lesser = rows.filter(r => r.seatKind === 'lesser');
  const residual = lesser.filter(r => r.primary === 'residual-other').length;
  const classified = lesser.length - residual;
  const completeness = lesser.length ? classified / lesser.length : 1;
  const snapshotOk = rows.filter(r => r.satEver)
    .every(r => r.sitPrice && r.offerDay != null);
  const gate = rows.length >= 16 && s.errors === 0 && s.sat >= 8;
  const primaryPass = completeness >= 0.9 && residual <= 1 && snapshotOk;
  return { summary: s, gate, lesser: lesser.length, classified, residual,
    completeness, snapshotOk, primaryPass, go: gate && primaryPass };
}

if (require.main === module) {
  const seeds = process.argv[2] ? process.argv[2].split(',').map(Number) : SEEDS;
  const dir = path.join(__dirname, '..', 'evidence', '2026-12-06', 'perseed-fullseat-a');
  const rows = seeds.map(seed =>
    classifySeed(JSON.parse(fs.readFileSync(path.join(dir, 'fullseat-s' + seed + '.json'), 'utf8'))));
  const v = verdict(rows);
  const slim = rows.map(r => Object.assign({}, r, { says: undefined }));
  const out = { verdict: v, rows: slim };
  const outName = seeds.length <= 8 ? 'fullseat-pilot-summary.json' : 'fullseat-summary.json';
  fs.writeFileSync(path.join(__dirname, '..', 'evidence', '2026-12-06', outName),
    JSON.stringify(out, null, 2) + '\n');
  console.log(JSON.stringify(v, null, 2));
  for (const r of rows)
    console.log(r.seed, 'sat', r.seatKind, 'd' + r.sitDay, 'offer d' + r.offerDay,
      'win', r.windowDays, r.path, '|', r.primary, 'D=' + r.distance,
      'short=' + r.standingShortfall, 'cap=' + r.capstoneState,
      'natNever=' + r.nationalNever, '| slots', r.slots.join(','),
      '| nc max/offer/sit', r.traj.maxNc, r.traj.ncAtOffer, r.traj.ncAtSit,
      '| deed w', r.sitPrice ? r.sitPrice.deed.w.join('/') : '-',
      'cont', r.sitPrice ? r.sitPrice.deed.contestsN : '-',
      'cris', r.sitPrice ? r.sitPrice.deed.crisesN : '-',
      'rank', r.sitPrice ? r.sitPrice.rank : '-',
      'peak', r.sitPrice ? r.sitPrice.ladder.peakStage : '-',
      'vet/pay', r.sitPrice && r.sitPrice.capstone.military_tribute
        ? r.sitPrice.capstone.military_tribute.veterans + '/' + r.sitPrice.capstone.military_tribute.payable : '-',
      'won', r.won, 'lost', r.villageLost, 'err', r.errors);
}
module.exports = { classifySeed, classifyBlockers, capstoneState, summarize, verdict, SEEDS };
