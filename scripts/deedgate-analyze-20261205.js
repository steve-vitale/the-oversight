// deedgate-analyze-20261205.js — verdict vs prereg bars (arm
// sim-deedgate-a). Reads perseed-deedgate-a/deedgate-shaped-s*.json,
// classifies each seed under the frozen attribution hierarchies
// (sitting leg + full-seat leg), prints wall numbers + DIAG verdict.
// Usage: node scripts/deedgate-analyze-20261205.js [seedsCsv]
'use strict';
const path = require('path');
const fs = require('fs');
const SEEDS = [150901,150902,150903,150904,150905,150906,150907,150908,
               150909,150910,150911,150912,150913,150914,150915,150916];
const FULL_W = [5,5,4,3,2], LESSER_W = [4,4,3];

function deedMargins(deed) {
  if (!deed) return null;
  const w = deed.w || [0,0,0,0,0];
  const short = FULL_W.map((need, i) => Math.max(0, need - (w[i] | 0)));
  return { wShort: short, wShortTotal: short.reduce((a,b)=>a+b,0),
    contestsShort: Math.max(0, 3 - (deed.contestsN | 0)),
    crisesShort: Math.max(0, 3 - (deed.crisesN | 0)),
    scale: !!deed.scale, stageOk: !!deed.stageOk, foodDeeds: !!deed.foodDeeds };
}
function lesserMargins(snap) {
  const d = (snap && snap.seat && snap.seat.detail) || {};
  const w = [d.w1|0, d.w2|0, d.w3|0];
  return { wShort: LESSER_W.map((need,i)=>Math.max(0, need - w[i])),
    contestsShort: Math.max(0, 2 - (d.contestsN|0)),
    crisesShort: Math.max(0, 2 - (d.crisesN|0)),
    rank: d.rank || null, stage: d.stage|0, foodDeeds: !!d.foodDeeds,
    ladderPeakStage: d.ladderPeakStage|0, ladderCounted: d.ladderCounted|0 };
}

function classifySeed(j) {
  const daily = j.daily || [], calls = j.calls || {};
  const natDays = daily.filter(d => d.nationalLive).length;
  const nationalEver = daily.some(d => d.nationalLive || d.scaleRank === 'national' || d.scaleRank === 'global');
  const firstNat = daily.find(d => d.nationalLive) || null;
  const seatDays = { none: 0, lesser: 0, full: 0 };
  for (const d of daily) if (d.seat && seatDays[d.seat.seat] != null) seatDays[d.seat.seat]++;
  const lesserEver = seatDays.lesser + seatDays.full > 0;
  const fullEver = seatDays.full > 0;
  const firstLesser = daily.find(d => d.seat && d.seat.seat !== 'none') || null;
  const waitingEver = daily.some(d => d.pg && d.pg.tableWaiting);
  const announcedEver = daily.some(d => d.pg && d.pg.tableAnnounced);
  const satEver = daily.some(d => d.pg && d.pg.tableDone) || !!j.tableDone;
  const previewDays = daily.filter(d => d.preview).length;
  const previewReadyDays = daily.filter(d => d.preview && d.preview.ready).length;
  const firstPreviewReady = daily.find(d => d.preview && d.preview.ready) || null;
  const whyCounts = {};
  for (const d of daily) if (d.preview && !d.preview.ready)
    whyCounts[d.preview.why || '(blank)'] = (whyCounts[d.preview.why || '(blank)'] || 0) + 1;
  const takeSeatCalls = (calls.tableTakeSeat || []).length;
  const deliverCalls = (calls.ladderDeliverCapstone || []).length;
  const sceneCalls = (calls.tableScene || []).length;
  const deedOkDays = daily.filter(d => d.deed && d.deed.ok).length;
  const firstDeedOk = daily.find(d => d.deed && d.deed.ok) || null;
  const peakLadder = daily.reduce((m,d)=>Math.max(m, (d.seat && d.seat.detail && d.seat.detail.ladderPeakStage)|0), 0);
  const capReadyEver = daily.some(d => d.capstone && Object.values(d.capstone).some(c => c && c.ready));
  const capReadyPayableEver = daily.some(d => d.capstone && Object.entries(d.capstone).some(([k,c]) =>
    c && c.ready && (k !== 'military_tribute' || (c.payable|0) >= 2)));
  const capDelivered = daily.some(d => d.capstoneDelivered) ||
    daily.some(d => d.pg && d.pg.ladderCapstone);
  const last = daily[daily.length - 1] || {};
  // best deed day = min total shortfall (waves+contests+crises)
  let bestDeed = null, bestScore = Infinity;
  for (const d of daily) { if (!d.deed) continue;
    const m = deedMargins(d.deed);
    const score = m.wShortTotal + m.contestsShort + m.crisesShort +
      (m.scale?0:1) + (m.stageOk?0:1) + (m.foodDeeds?0:1);
    if (score < bestScore) { bestScore = score; bestDeed = { day: d.day, deed: d.deed, margins: m }; } }
  // frozen hierarchy (a) sitting
  let sitLeg, sitMargin = null;
  if (satEver) sitLeg = 'sat';
  else if (previewReadyDays > 0 && takeSeatCalls === 0) { sitLeg = 'policy-verb-absence:take-seat';
    sitMargin = { previewReadyDays, firstPreviewReadyDay: firstPreviewReady.day,
      previewSeat: firstPreviewReady.preview.seat }; }
  else if (lesserEver) { sitLeg = 'offer/entry-leg';
    sitMargin = { waitingEver, announcedEver, previewDays, whyCounts,
      arcEnd: last.pg ? last.pg.arc : null }; }
  else { sitLeg = 'lesser-bar'; sitMargin = lesserMargins(last); }
  // frozen hierarchy (b) full seat
  let fullLeg, fullMargin = null;
  if (fullEver) fullLeg = 'full-seat-ever';
  else if (deedOkDays > 0 && peakLadder >= 3 && capReadyEver && !capDelivered) {
    fullLeg = 'capstone-delivery-verb-absence';
    fullMargin = { deedOkDays, firstDeedOkDay: firstDeedOk.day, peakLadder,
      capReadyPayableEver, deliverCalls }; }
  else if (deedOkDays > 0 && peakLadder >= 3) { fullLeg = 'capstone-readiness';
    fullMargin = { deedOkDays, peakLadder, capReadyEver, capDelivered,
      capEnd: last.capstone || null }; }
  else if (deedOkDays === 0) { fullLeg = 'deed-bar';
    fullMargin = bestDeed ? { bestDay: bestDeed.day, w: bestDeed.deed.w,
      margins: bestDeed.margins, peakLadder, capReadyEver } : null; }
  else { fullLeg = 'ladder-peak'; fullMargin = { deedOkDays, peakLadder }; }

  const deaths = j.deaths || [];
  const starv = deaths.filter(d => /starv/i.test(String(d.cause || ''))).length;
  const villagerCombat = deaths.filter(d => !d.player &&
    /combat|expedition|wild/i.test(String(d.cause || ''))).length;
  return { seed: j.seed, leg: j.leg, days: j.days, gameDays: j.gameDays,
    endReason: j.endReason, won: !!j.won, villageLost: !!j.villageLost,
    maxWave: j.maxWave, nationalEver, nationalDays: natDays,
    firstNationalDay: firstNat ? firstNat.day : null,
    endRank: last.scaleRank || null, seatDays, lesserEver, fullEver,
    firstLesserDay: firstLesser ? firstLesser.day : null,
    firstLesserSeat: firstLesser ? firstLesser.seat.seat : null,
    waitingEver, announcedEver, satEver, previewDays, previewReadyDays,
    takeSeatCalls, deliverCalls, sceneCalls, deedOkDays,
    firstDeedOkDay: firstDeedOk ? firstDeedOk.day : null,
    peakLadder, capReadyEver, capReadyPayableEver, capDelivered,
    sitLeg, sitMargin, fullLeg, fullMargin,
    endDeed: last.deed || null, endLadder: last.ladder || null,
    livingEnd: last.living != null ? last.living : null,
    pantryEnd: last.pantryKcal != null ? last.pantryKcal : null,
    deaths: deaths.length, starv, villagerCombat,
    errors: (j.instrumentErrors || []).length };
}

function verdict(rows) {
  const nat = rows.filter(r => r.nationalEver);
  const sitAttributed = nat.filter(r => r.sitLeg === 'sat' || r.sitMargin).length;
  const fullAttributed = nat.filter(r => r.fullLeg === 'full-seat-ever' || r.fullMargin).length;
  const gate = { nationalEver: nat.length, gatePass: nat.length >= 6 &&
    rows.every(r => r.errors === 0) };
  const sitRate = nat.length ? sitAttributed / nat.length : 0;
  const fullRate = nat.length ? fullAttributed / nat.length : 0;
  return { n: rows.length, nationalEver: nat.length, gate,
    sitAttributed, fullAttributed, sitRate, fullRate,
    diagGo: gate.gatePass && sitRate >= 0.8 && fullRate >= 0.8 };
}

function summarize(rows) {
  const med = a => { const s = a.slice().sort((x,y)=>x-y);
    return s.length ? s[Math.floor(s.length/2)] : null; };
  return { seeds: rows.map(r=>r.seed),
    national: rows.filter(r=>r.nationalEver).length,
    nationalDays: rows.reduce((t,r)=>t+r.nationalDays,0),
    lesserEver: rows.filter(r=>r.lesserEver).length,
    fullEver: rows.filter(r=>r.fullEver).length,
    waiting: rows.filter(r=>r.waitingEver).length,
    announced: rows.filter(r=>r.announcedEver).length,
    sat: rows.filter(r=>r.satEver).length,
    wins: rows.filter(r=>r.won).length,
    wave4Unlocked: rows.filter(r=>r.maxWave>=4).length,
    wave5Unlocked: rows.filter(r=>r.maxWave>=5).length,
    medianGameDays: med(rows.map(r=>r.gameDays)),
    deaths: rows.reduce((t,r)=>t+r.deaths,0),
    starv: rows.reduce((t,r)=>t+r.starv,0),
    villagerCombat: rows.reduce((t,r)=>t+r.villagerCombat,0),
    sitLegs: rows.reduce((m,r)=>(m[r.sitLeg]=(m[r.sitLeg]||0)+1,m),{}),
    fullLegs: rows.reduce((m,r)=>(m[r.fullLeg]=(m[r.fullLeg]||0)+1,m),{}) };
}

if (require.main === module) {
  const seeds = process.argv[2] ? process.argv[2].split(',').map(Number) : SEEDS;
  const dir = path.join(__dirname, '..', 'evidence', '2026-12-05', 'perseed-deedgate-a');
  const rows = seeds.map(seed => {
    const f = path.join(dir, 'deedgate-shaped-s' + seed + '.json');
    return classifySeed(JSON.parse(fs.readFileSync(f, 'utf8')));
  });
  const out = { rows, summary: summarize(rows), verdict: verdict(rows) };
  const outF = path.join(__dirname, '..', 'evidence', '2026-12-05', 'deedgate-summary.json');
  fs.writeFileSync(outF, JSON.stringify(out, null, 2) + '\n');
  console.log(JSON.stringify({ summary: out.summary, verdict: out.verdict }, null, 2));
  for (const r of rows) console.log(r.seed, 'nat', r.nationalDays,
    'seat', JSON.stringify(r.seatDays), 'wait/ann/sat',
    r.waitingEver, r.announcedEver, r.satEver,
    'previewReady', r.previewReadyDays, 'deedOk', r.deedOkDays,
    'peakLad', r.peakLadder, 'capReady/pay/deliv',
    r.capReadyEver, r.capReadyPayableEver, r.capDelivered,
    '|', r.sitLeg, '|', r.fullLeg, '| end', r.endReason, r.gameDays,
    'deaths', r.deaths, 'starv', r.starv, 'vcomb', r.villagerCombat);
}
module.exports = { SEEDS, classifySeed, verdict, summarize, deedMargins, lesserMargins };
