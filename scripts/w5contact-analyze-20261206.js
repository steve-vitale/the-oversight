// w5contact-analyze-20261206.js — verdict vs prereg bars
// (arm sim-w5contact-a). Reads perseed-w5contact-a/w5contact-s*.json.
// Primary: classification completeness >=90% of lesser
// sitters into named classes, residual-unclassified <=1,
// instrument errors 0. Taxonomy frozen in
// evidence/2026-12-06/sim-w5contact-a-prereg.md.
// Usage: node scripts/w5contact-analyze-20261206.js [seedsCsv]
'use strict';
const path = require('path');
const fs = require('fs');
const { classifyBlockers } = require('./fullseat-analyze-20261206');
const SEEDS = [169101,169102,169103,169104,169105,169106,169107,169108,
               169109,169110,169111,169112,169113,169114,169115,169116];

// Pure primary classifier over window facts (frozen order).
// facts: {hasWindow, facedAtSit, supplyAvailable, seeks,
//   evadeOnly, unlockedInWindow, supplyOutsideWindow}
function classifyWindow(f) {
  if (!f || !f.hasWindow || f.facedAtSit == null)
    return { primary: 'residual-unclassified', subflags: ['missing-window-or-sit-snapshot'] };
  const sub = [];
  if (f.facedAtSit === 1) {
    if (!f.supplyAvailable) sub.push('no-supply-in-window');
    if (!f.seeks) sub.push('no-seek-in-window');
    return { primary: 'contact-insufficient', subflags: sub };
  }
  if (f.facedAtSit >= 2)
    return { primary: 'other-named:w5-deed-met', subflags: sub };
  // faced == 0
  if (!f.supplyAvailable) {
    if (!f.unlockedInWindow) sub.push('never-unlocked-in-window');
    else sub.push('unlocked-no-spawn-or-cast');
    if (f.supplyOutsideWindow) sub.push('supply-only-outside-window');
    return { primary: 'no-supply', subflags: sub };
  }
  if (!f.seeks) return { primary: 'supply-no-seek', subflags: sub };
  if (f.evadeOnly) sub.push('evade-only');
  return { primary: 'seek-no-contact', subflags: sub };
}
function isSeek(e) {
  return !!(e && e.launched &&
    (e.planTargetWave === 5 || (e.planNeedWave | 0) >= 5 ||
     e.monsterWaveAtTarget === 5));
}

function classifySeed(j) {
  const daily = j.daily || [], ctx = j.ctx || {};
  const nationalEver = daily.some(d => d.nationalLive || d.scaleRank === 'national' || d.scaleRank === 'global');
  const regionalEver = daily.some(d => ['regional','national','global'].includes(d.scaleRank));
  const seatDays = { none: 0, lesser: 0, full: 0 };
  for (const d of daily) if (d.seat && seatDays[d.seat.seat] != null) seatDays[d.seat.seat]++;
  const offer = daily.find(d => d.seat && d.seat.seat !== 'none') || null;
  const sitOk = (j.sitAttempts || []).find(a => a.ret && a.ret.ok) || null;
  const satEver = !!sitOk || daily.some(d => d.pg && d.pg.tableDone) || !!j.tableDone;
  const seatKind = ctx.sitverbSeatKind || (sitOk && sitOk.before && sitOk.before.seat) || null;
  const sitDay = ctx.sitverbSeatDay != null ? ctx.sitverbSeatDay : (sitOk ? sitOk.day : null);
  const sitPrice = sitOk ? sitOk.before : null;
  const offerDay = offer ? offer.day : null;
  const hasWindow = offerDay != null && sitDay != null && sitDay >= offerDay;
  const inWin = day => hasWindow && day != null && day >= offerDay && day <= sitDay;
  const winDaily = hasWindow ? daily.filter(d => inWin(d.day)) : [];
  // supply
  const supplyCensusDays = winDaily.filter(d => d.w5 && (d.w5.w5alive || []).length > 0).length;
  const spawnsW5Win = (j.spawns || []).filter(e => e.wave === 5 && inWin(e.day));
  const castsW5Win = (j.casts || []).filter(e => e.wave === 5 && inWin(e.day));
  const supplyAvailable = supplyCensusDays > 0 || spawnsW5Win.length > 0 || castsW5Win.length > 0;
  const supplyOutsideWindow =
    daily.some(d => !inWin(d.day) && d.w5 && (d.w5.w5alive || []).length > 0) ||
    (j.spawns || []).some(e => e.wave === 5 && !inWin(e.day)) ||
    (j.casts || []).some(e => e.wave === 5 && !inWin(e.day));
  const unlockedInWindow = winDaily.some(d => d.w5 && (d.w5.unlockedWave | 0) >= 5);
  const unlockDay = (daily.find(d => d.w5 && (d.w5.unlockedWave | 0) >= 5) || {}).day;
  // seek
  const launchesWin = (j.expeditionsEv || []).filter(e => e.launched && inWin(e.day));
  const seeksWin = launchesWin.filter(isSeek);
  const attemptsWin = (j.expeditionsEv || []).filter(e => inWin(e.day)).length;
  // contact
  const facedAtSit = (sitPrice && sitPrice.deed) ? (sitPrice.deed.w[4] | 0) : null;
  const facedAtOffer = (offer && offer.price && offer.price.deed) ? (offer.price.deed.w[4] | 0) : null;
  const deedW5Win = (j.deedFights || []).filter(e => e.wave === 5 && inWin(e.day));
  const fieldW5Win = (j.fieldFightsEv || []).filter(e => e.wave === 5 && inWin(e.day));
  const evadesW5Win = fieldW5Win.filter(e => e.outcome === 'evade');
  const killsW5Win = (j.killsEv || []).filter(e => e.wave === 5 && inWin(e.day));
  const evadeOnly = evadesW5Win.length > 0 && deedW5Win.length === 0;
  const cls = seatKind === 'lesser'
    ? classifyWindow({ hasWindow, facedAtSit, supplyAvailable,
        seeks: seeksWin.length, evadeOnly, unlockedInWindow, supplyOutsideWindow })
    : { primary: seatKind === 'full' ? 'full' : 'none', subflags: [] };
  // distance-to-full trajectory (fullseat D formula)
  const distAt = price => price ? classifyBlockers('lesser', price).distance : null;
  const winDists = winDaily.map(d => distAt(d.price)).filter(x => x != null);
  // known/rumored at offer
  const offerW5 = offer ? offer.w5 : null;
  const deaths = j.deaths || [];
  const vpDeaths = deaths.filter(d => d.kind === 'villager' || d.kind === 'person').length;
  const starv = deaths.filter(d => (d.kind === 'villager' || d.kind === 'person') &&
    /starv/i.test(String(d.cause || ''))).length;
  const chooseCalls = (j.calls || {}).chooseTableOption || [];
  const pathCall = chooseCalls.find(c => c.args && String(c.args[0]).indexOf('path:') === 0) || null;
  return { seed: j.seed, gameDays: j.gameDays, endReason: j.endReason,
    won: !!j.won, villageLost: !!j.villageLost, maxWave: j.maxWave,
    nationalEver, regionalEver,
    lesserEver: seatDays.lesser + seatDays.full > 0, fullEver: seatDays.full > 0,
    seatDays, satEver, seatKind, sitDay, offerDay,
    windowDays: hasWindow ? sitDay - offerDay : null,
    path: ctx.sitverbPath || ctx.doorpersonChosen || ctx.doorchoicePath ||
      (pathCall ? String(pathCall.args[0]).slice(5) : null),
    sitter: (j.doorWalks && j.doorWalks[0]) ? j.doorWalks[0].sitterName : (ctx.doorpersonName || null),
    primary: cls.primary, subflags: cls.subflags,
    facedAtOffer, facedAtSit,
    unlockDay: unlockDay != null ? unlockDay : null,
    unlockedInWindow, supplyAvailable, supplyCensusDays,
    spawnsW5Win: spawnsW5Win.length, castsW5Win: castsW5Win.length,
    spawnsW5All: (j.spawns || []).filter(e => e.wave === 5).length,
    castsW5All: (j.casts || []).filter(e => e.wave === 5).length,
    castsAll: (j.casts || []).length,
    aliveW5MaxWin: winDaily.reduce((m, d) => Math.max(m, d.w5 ? (d.w5.w5alive || []).length : 0), 0),
    poolW5AtSit: (() => { const d = winDaily[winDaily.length - 1];
      return d && d.w5 ? d.w5.poolW5 : null; })(),
    knownAtOffer: offerW5 ? { faced: offerW5.facedW5, slain: offerW5.slainW5,
      lastSeen: offerW5.lastSeenW5, knowHolders: offerW5.knowW5Holders,
      planTargetW5: offerW5.planTargetW5 } : null,
    planTargetW5DaysWin: winDaily.filter(d => d.w5 && d.w5.planTargetW5 > 0).length,
    planStagesWin: winDaily.reduce((m, d) => {
      for (const p of ((d.w5 && d.w5.plans) || [])) m[p.stage] = (m[p.stage] || 0) + 1;
      return m; }, {}),
    attemptsWin, launchesWin: launchesWin.length,
    genericLaunchesWin: launchesWin.length - seeksWin.length,
    seeksWin: seeksWin.length,
    seekDetail: seeksWin.map(e => ({ day: e.day, vid: e.vid, tx: e.tx, ty: e.ty,
      planTarget: e.planTarget, planNeedWave: e.planNeedWave,
      monsterAtTarget: e.monsterAtTarget, nearestW5Dist: e.nearestW5Dist })),
    deedW5Win: deedW5Win.map(e => ({ day: e.day, id: e.id })),
    fieldW5Win: fieldW5Win.map(e => ({ day: e.day, vid: e.vid, id: e.id, outcome: e.outcome })),
    evadesW5Win: evadesW5Win.length,
    killsW5Win: killsW5Win.map(e => ({ day: e.day, id: e.id, via: e.via })),
    distOffer: distAt(offer ? offer.price : null),
    distSit: distAt(sitPrice),
    distMinWin: winDists.length ? Math.min.apply(null, winDists) : null,
    deaths: deaths.length, vpDeaths, starv,
    sitPrice, errors: (j.instrumentErrors || []).length,
    says: j.says || [] };
}

function summarize(rows) {
  const med = a => { const s = a.slice().sort((x, y) => x - y);
    return s.length ? s[Math.floor(s.length / 2)] : null; };
  const lesser = rows.filter(r => r.seatKind === 'lesser');
  const countBy = (arr, f) => arr.reduce((m, r) => { const k = f(r); if (k != null) m[k] = (m[k] || 0) + 1; return m; }, {});
  const subCounts = {};
  for (const r of lesser) for (const s of r.subflags) subCounts[s] = (subCounts[s] || 0) + 1;
  return { n: rows.length,
    national: rows.filter(r => r.nationalEver).length,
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
    medianWindowDays: med(lesser.map(r => r.windowDays).filter(x => x != null)),
    villageLost: rows.filter(r => r.villageLost).length,
    vpDeaths: rows.reduce((t, r) => t + r.vpDeaths, 0),
    starv: rows.reduce((t, r) => t + r.starv, 0),
    deaths: rows.reduce((t, r) => t + (r.deaths || 0), 0),
    errors: rows.reduce((t, r) => t + r.errors, 0),
    classCounts: countBy(lesser, r => r.primary),
    subflagCounts: subCounts };
}

function verdict(rows) {
  const s = summarize(rows);
  const lesser = rows.filter(r => r.seatKind === 'lesser');
  const residual = lesser.filter(r => r.primary === 'residual-unclassified').length;
  const classified = lesser.length - residual;
  const completeness = lesser.length ? classified / lesser.length : 1;
  const snapshotOk = rows.filter(r => r.satEver)
    .every(r => r.sitPrice && r.offerDay != null);
  const gate = rows.length >= 16 && s.errors === 0 && s.sat >= 8 && lesser.length >= 6;
  const primaryPass = completeness >= 0.9 && residual <= 1 && snapshotOk;
  return { summary: s, gate, lesser: lesser.length, classified, residual,
    completeness, snapshotOk, primaryPass, go: gate && primaryPass };
}

if (require.main === module) {
  const seeds = process.argv[2] ? process.argv[2].split(',').map(Number) : SEEDS;
  const dir = path.join(__dirname, '..', 'evidence', '2026-12-06', 'perseed-w5contact-a');
  const rows = seeds.map(seed => {
    const j = JSON.parse(fs.readFileSync(path.join(dir, 'w5contact-s' + seed + '.json'), 'utf8'));
    return classifySeed(j);
  });
  const v = verdict(rows);
  const slim = rows.map(r => Object.assign({}, r, { says: undefined, sitPrice: undefined }));
  const out = { verdict: v, rows: slim };
  const outName = seeds.length <= 8 ? 'w5contact-pilot-summary.json' : 'w5contact-summary.json';
  fs.writeFileSync(path.join(__dirname, '..', 'evidence', '2026-12-06', outName),
    JSON.stringify(out, null, 2) + '\n');
  console.log(JSON.stringify(v, null, 2));
  for (const r of rows)
    console.log(r.seed, 'sat', r.seatKind, 'd' + r.sitDay, 'offer d' + r.offerDay,
      'win', r.windowDays, r.path, '|', r.primary, r.subflags.join(','),
      '| faced offer/sit', r.facedAtOffer, r.facedAtSit,
      'unlock d' + r.unlockDay, 'supply', r.supplyAvailable,
      '(censusDays', r.supplyCensusDays, 'spawn', r.spawnsW5Win, 'cast', r.castsW5Win + ')',
      'launches', r.launchesWin, 'seeks', r.seeksWin,
      'planW5days', r.planTargetW5DaysWin,
      'evade', r.evadesW5Win, 'kills', r.killsW5Win.length,
      'D offer/min/sit', r.distOffer, r.distMinWin, r.distSit,
      'won', r.won, 'lost', r.villageLost, 'err', r.errors);
}
module.exports = { classifySeed, classifyWindow, isSeek, summarize, verdict, SEEDS };
