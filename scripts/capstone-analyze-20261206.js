// capstone-analyze-20261206.js — verdict vs prereg bars
// (arm sim-capstone-a). Reads perseed-capstone-a/capstone-s*.json.
// Primary: classification completeness >=90% of lesser
// sitters into named capstone classes, residual <=1,
// instrument errors 0. Taxonomy frozen in
// evidence/2026-12-06/sim-capstone-a-prereg.md.
// Usage: node scripts/capstone-analyze-20261206.js [seedsCsv]
'use strict';
const path = require('path');
const fs = require('fs');
const { classifyBlockers } = require('./fullseat-analyze-20261206');
const SEEDS = [174101,174102,174103,174104,174105,174106,174107,174108,
               174109,174110,174111,174112,174113,174114,174115,174116];
const ROADS = ['military_tribute', 'trade_charter', 'feast_embassy'];
const VOICE_RE = /capstone|tribute|charter|embassy|bundle|ledger still wants/i;

function roadReady(cap, road) {
  const c = cap && cap[road];
  return !!(c && c.ready);
}
function roadDeliverable(cap, road) {
  const c = cap && cap[road];
  if (!c || !c.ready) return false;
  if (road === 'military_tribute' && (c.payable | 0) < 2) return false;
  return true;
}
function anyDeliverable(cap) { return ROADS.some(r => roadDeliverable(cap, r)); }

// Pure primary classifier over window facts (frozen order).
// facts: {hasWindow, delivered, deliverableDaysWin,
//   tributeReadyDaysWin, maxPayableWin, deliverablePreOffer,
//   deedOkDaysWin, overlapDays, deliverableAtSit,
//   lastDeliverableDay, sitDay, nearest}
function classifyWindow(f) {
  if (!f || !f.hasWindow)
    return { primary: 'residual-unclassified', subflags: ['missing-window-or-sit-snapshot'] };
  if (f.delivered)
    return { primary: 'other-named:capstone-delivered', subflags: [] };
  if ((f.deliverableDaysWin | 0) > 0) {
    const sub = [];
    if ((f.overlapDays | 0) > 0) sub.push('overlap-but-no-delivery');
    else if ((f.deedOkDaysWin | 0) > 0) sub.push('deed-ok-but-no-overlap');
    else sub.push('deed-never-ok-in-window');
    if (f.deliverableAtSit) sub.push('deliverable-at-sit');
    else if (f.lastDeliverableDay != null && f.sitDay != null &&
             f.lastDeliverableDay < f.sitDay)
      sub.push('deliverable-window-closed-before-sit');
    return { primary: 'ready-but-undelivered', subflags: sub };
  }
  if ((f.tributeReadyDaysWin | 0) > 0 && (f.maxPayableWin | 0) < 2)
    return { primary: 'payable-short',
      subflags: ['max-payable-' + (f.maxPayableWin | 0),
                 'shortfall-' + (2 - (f.maxPayableWin | 0))] };
  if (f.deliverablePreOffer)
    return { primary: 'ready-only-outside-window', subflags: [] };
  const sub = [];
  const n = f.nearest || {};
  if (n.maxVeterans != null) sub.push('tribute-max-veterans-' + n.maxVeterans);
  if (n.maxChartered != null) sub.push('charter-max-chartered-' + n.maxChartered);
  if (n.maxTradeActive != null) sub.push('charter-max-trade-active-' + n.maxTradeActive);
  sub.push(n.nationalEver ? 'national-ever' : 'national-never');
  sub.push(n.bundleEver ? 'feast-bundle-ever' : 'feast-bundle-never');
  if (n.stage3Days != null) sub.push('stage3-days-' + n.stage3Days);
  return { primary: 'never-ready', subflags: sub };
}

// D decomposition at a price snapshot (fullseat D formula).
function distParts(price) {
  if (!price || !price.deed || !price.ladder) return null;
  const d = price.deed, bars = [5, 5, 4, 3, 2];
  const parts = { waves: 0, contests: Math.max(0, 3 - (d.contestsN | 0)),
    crises: Math.max(0, 3 - (d.crisesN | 0)), scale: d.scale ? 0 : 1,
    stage: d.stageOk ? 0 : 1, food: d.foodDeeds ? 0 : 1, ladder: 0, capstone: 0 };
  for (let w = 0; w < 5; w++) parts.waves += Math.max(0, bars[w] - (d.w[w] | 0));
  const peak = price.ladder.peakStage | 0;
  if (peak < 3) parts.ladder = (price.ladder.nationalCounted | 0) >= 32 ? 1 : 2;
  if (!price.capstoneDelivered && !anyDeliverable(price.capstone)) parts.capstone = 1;
  parts.total = Object.keys(parts).reduce((t, k) => t + parts[k], 0);
  return parts;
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
  const hasWindow = offerDay != null && sitDay != null && sitDay >= offerDay && !!sitPrice;
  const inWin = day => hasWindow && day != null && day >= offerDay && day <= sitDay;
  const winDaily = hasWindow ? daily.filter(d => inWin(d.day)) : [];
  const preDaily = hasWindow ? daily.filter(d => d.day < offerDay) : [];
  // Per-road ready/deliverable census days. Sit snapshot counts
  // as a window day for deliverable-at-sit (prereg); ready-day
  // counts are census days, sit snapshot reported separately.
  const roads = {};
  for (const road of ROADS) {
    const readyWin = winDaily.filter(d => roadReady(d.capstoneFull, road));
    const delivWin = winDaily.filter(d => roadDeliverable(d.capstoneFull, road));
    const readyPre = preDaily.filter(d => roadReady(d.capstoneFull, road));
    const delivPre = preDaily.filter(d => roadDeliverable(d.capstoneFull, road));
    roads[road] = {
      readyDaysWin: readyWin.length, deliverableDaysWin: delivWin.length,
      readyDaysPre: readyPre.length, deliverableDaysPre: delivPre.length,
      firstReadyDay: readyPre.length ? readyPre[0].day : (readyWin.length ? readyWin[0].day : null),
      firstDeliverableDay: delivPre.length ? delivPre[0].day : (delivWin.length ? delivWin[0].day : null),
      lastDeliverableDayWin: delivWin.length ? delivWin[delivWin.length - 1].day : null,
      readyAtSit: sitPrice ? roadReady(sitPrice.capstone, road) : null,
      deliverableAtSit: sitPrice ? roadDeliverable(sitPrice.capstone, road) : null,
      reasonAtSit: sitPrice && sitPrice.capstone && sitPrice.capstone[road]
        ? sitPrice.capstone[road].reason : null,
    };
  }
  const trib = d => (d.capstoneFull && d.capstoneFull.military_tribute) || {};
  const maxOf = (rows, f) => rows.length ? Math.max.apply(null, rows.map(f)) : null;
  const maxVeteransWin = maxOf(winDaily, d => trib(d).veterans | 0);
  const maxPayableWin = maxOf(winDaily, d => trib(d).payable | 0);
  const maxVeteransAll = maxOf(daily, d => trib(d).veterans | 0);
  const maxPayableAll = maxOf(daily, d => trib(d).payable | 0);
  const payableShortDaysWin = winDaily.filter(d =>
    roadReady(d.capstoneFull, 'military_tribute') && (trib(d).payable | 0) < 2).length;
  const deedOkDaysWin = winDaily.filter(d => d.price && d.price.deed && d.price.deed.ok).length;
  const overlapDays = winDaily.filter(d =>
    d.price && d.price.deed && d.price.deed.ok && anyDeliverable(d.capstoneFull)).length;
  const deliverableDaysWin = winDaily.filter(d => anyDeliverable(d.capstoneFull)).length +
    ((sitPrice && anyDeliverable(sitPrice.capstone) &&
      !winDaily.some(d => d.day === sitDay && anyDeliverable(d.capstoneFull))) ? 1 : 0);
  const lastDelivWin = ROADS.map(r => roads[r].lastDeliverableDayWin)
    .filter(x => x != null);
  const delivered = !!(sitPrice && sitPrice.capstoneDelivered) ||
    daily.some(d => d.capstoneDelivered);
  const deliverCalls = ((j.calls || {}).ladderDeliverCapstone || [])
    .map(c => ({ day: c.day, kind: c.args && c.args[0], ok: !!(c.ret && c.ret.ok),
      reason: c.ret ? c.ret.reason : null }));
  const buyoutCalls = ((j.calls || {}).feastBundleBuyOut || []).length;
  // Charter/feast prerequisite maxima (window + all).
  const capOf = d => d.cap || {};
  const nearest = {
    maxVeterans: maxVeteransAll, maxPayable: maxPayableAll,
    maxChartered: maxOf(daily, d => capOf(d).charteredActive | 0),
    maxTradeActive: maxOf(daily, d => capOf(d).tradeActive | 0),
    maxTradeActiveWin: maxOf(winDaily, d => capOf(d).tradeActive | 0),
    nationalEver,
    bundleEver: daily.some(d => (capOf(d).bundleEntries || []).length > 0),
    stage3Days: daily.filter(d => (capOf(d).stage | 0) >= 3).length,
    stage3DaysWin: winDaily.filter(d => (capOf(d).stage | 0) >= 3).length,
    maxPantryWin: maxOf(winDaily, d => capOf(d).pantryKcal | 0),
    nationalShape: (daily.find(d => capOf(d).nationalShape) || {}).cap
      ? daily.find(d => capOf(d).nationalShape).cap.nationalShape : null,
  };
  const cls = seatKind === 'lesser'
    ? classifyWindow({ hasWindow, delivered, deliverableDaysWin,
        tributeReadyDaysWin: roads.military_tribute.readyDaysWin,
        maxPayableWin: maxPayableWin == null ? 0 : maxPayableWin,
        deliverablePreOffer: ROADS.some(r => roads[r].deliverableDaysPre > 0),
        deedOkDaysWin, overlapDays,
        deliverableAtSit: sitPrice ? anyDeliverable(sitPrice.capstone) : false,
        lastDeliverableDay: lastDelivWin.length ? Math.max.apply(null, lastDelivWin) : null,
        sitDay, nearest })
    : { primary: seatKind === 'full' ? 'full' : 'none', subflags: [] };
  const voiceWin = (j.says || []).filter(s => inWin(s.day) && VOICE_RE.test(s.line));
  const voicePreSit = voiceWin.filter(s => s.day < sitDay);
  const voiceSitDay = voiceWin.filter(s => s.day === sitDay);
  const deaths = j.deaths || [];
  const vpDeaths = deaths.filter(d => d.kind === 'villager' || d.kind === 'person').length;
  const starv = deaths.filter(d => (d.kind === 'villager' || d.kind === 'person') &&
    /starv/i.test(String(d.cause || ''))).length;
  const chooseCalls = (j.calls || {}).chooseTableOption || [];
  const pathCall = chooseCalls.find(c => c.args && String(c.args[0]).indexOf('path:') === 0) || null;
  const distSit = sitPrice ? classifyBlockers(seatKind === 'full' ? 'full' : 'lesser', sitPrice).distance : null;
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
    roads, delivered,
    deliveredKind: sitPrice ? sitPrice.capstoneDelivered : null,
    maxVeteransWin, maxPayableWin, maxVeteransAll, maxPayableAll,
    veteransAtSit: sitPrice && sitPrice.capstone.military_tribute
      ? sitPrice.capstone.military_tribute.veterans : null,
    payableAtSit: sitPrice && sitPrice.capstone.military_tribute
      ? sitPrice.capstone.military_tribute.payable : null,
    payableShortDaysWin, deedOkDaysWin, overlapDays, deliverableDaysWin,
    deliverCalls, buyoutCalls, nearest,
    distSit, distPartsSit: distParts(sitPrice),
    deedWAtSit: sitPrice && sitPrice.deed ? sitPrice.deed.w : null,
    rankAtSit: sitPrice ? sitPrice.rank : null,
    voiceWinCount: voiceWin.length,
    voicePreSitCount: voicePreSit.length,
    voiceSitDayCount: voiceSitDay.length,
    voicePreSit: voicePreSit.slice(0, 12),
    voiceSitDay: voiceSitDay.slice(0, 12),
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
  const roadTotals = {};
  for (const road of ROADS) roadTotals[road] = {
    readyDaysWin: rows.reduce((t, r) => t + r.roads[road].readyDaysWin, 0),
    deliverableDaysWin: rows.reduce((t, r) => t + r.roads[road].deliverableDaysWin, 0),
    readyDaysPre: rows.reduce((t, r) => t + r.roads[road].readyDaysPre, 0),
    seedsReadyWin: rows.filter(r => r.roads[road].readyDaysWin > 0).length,
    seedsDeliverableWin: rows.filter(r => r.roads[road].deliverableDaysWin > 0).length,
  };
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
    subflagCounts: subCounts, roadTotals,
    deliverAttempts: rows.reduce((t, r) => t + r.deliverCalls.length, 0),
    deliverOk: rows.reduce((t, r) => t + r.deliverCalls.filter(c => c.ok).length, 0),
    buyoutCalls: rows.reduce((t, r) => t + r.buyoutCalls, 0),
    voicePreSit: lesser.reduce((t, r) => t + r.voicePreSitCount, 0),
    voiceSitDay: lesser.reduce((t, r) => t + r.voiceSitDayCount, 0) };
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
  const dir = path.join(__dirname, '..', 'evidence', '2026-12-06', 'perseed-capstone-a');
  const rows = seeds.map(seed => {
    const j = JSON.parse(fs.readFileSync(path.join(dir, 'capstone-s' + seed + '.json'), 'utf8'));
    return classifySeed(j);
  });
  const v = verdict(rows);
  const slim = rows.map(r => Object.assign({}, r, { says: undefined, sitPrice: undefined }));
  const out = { verdict: v, rows: slim };
  const outName = seeds.length <= 8 ? 'capstone-pilot-summary.json' : 'capstone-summary.json';
  fs.writeFileSync(path.join(__dirname, '..', 'evidence', '2026-12-06', outName),
    JSON.stringify(out, null, 2) + '\n');
  console.log(JSON.stringify(v, null, 2));
  for (const r of rows)
    console.log(r.seed, 'sat', r.seatKind, 'd' + r.sitDay, 'offer d' + r.offerDay,
      'win', r.windowDays, r.path, '|', r.primary, r.subflags.join(','),
      '| roads rdy/deliv win trib', r.roads.military_tribute.readyDaysWin + '/' + r.roads.military_tribute.deliverableDaysWin,
      'chart', r.roads.trade_charter.readyDaysWin + '/' + r.roads.trade_charter.deliverableDaysWin,
      'feast', r.roads.feast_embassy.readyDaysWin + '/' + r.roads.feast_embassy.deliverableDaysWin,
      '| vet/pay maxWin', r.maxVeteransWin + '/' + r.maxPayableWin,
      'atSit', r.veteransAtSit + '/' + r.payableAtSit,
      'deedOkWin', r.deedOkDaysWin, 'overlap', r.overlapDays,
      'deliverCalls', r.deliverCalls.length,
      'D', r.distSit, JSON.stringify(r.distPartsSit),
      'voice pre/sit', r.voicePreSitCount + '/' + r.voiceSitDayCount,
      'won', r.won, 'lost', r.villageLost, 'err', r.errors);
}
module.exports = { classifySeed, classifyWindow, roadReady, roadDeliverable,
  anyDeliverable, distParts, summarize, verdict, SEEDS, ROADS };
