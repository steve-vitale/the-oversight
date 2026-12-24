// analyze-shapecommit-b.js — shape-commitment verdicts
// (arm sim-shapecommit-b). Bars frozen in
// evidence/2026-12-19/sim-shapecommit-b-prereg.md:
// 4 legs (control/commit/urgency/early) vs one shared
// AB baseline, national primary + guardrails. Usage:
// node scripts/analyze-shapecommit-b.js [seedsCsv] [outJson]
//   | --selftest
'use strict';
const path = require('path');
const MG = require('./lib/maybe-gz'); // per-seed evidence may be gzipped in place
const fs = require('fs');
const W = require(path.join(__dirname, 'wave5gate-analyze-20261212'));

function classify(j) {
  const r = W.classifySeed(j);
  const rows = (j.daily || []).slice().sort((a, b) => a.day - b.day)
    .filter(d => d.day <= r.endDay);
  const tradeRows = rows.filter(d => d.trade);
  const bondKeys = new Set();
  let maxBonds = 0, maxSeasoned = 0, seasonedDays = 0,
    charterReadyDays = 0, eligibleDays = 0, charteredDays = 0;
  for (const d of tradeRows) {
    const t = d.trade;
    maxBonds = Math.max(maxBonds, t.bonds || 0);
    maxSeasoned = Math.max(maxSeasoned, t.seasoned || 0);
    seasonedDays += t.seasoned || 0; // seasoned bond-days
    if (t.charterReady) charterReadyDays++;
    if (t.chartered > 0) charteredDays++;
    if (t.eligible && t.eligible.length) eligibleDays++;
    for (const b of (t.bondList || []))
      bondKeys.add(b.other + '@' + b.day);
  }
  // Primary: distinct villages opinion>=10 while known +
  // unlinked + pre-national (daily census).
  const reachKeys = new Set(); let maxUnlinkedOpinion = null;
  const targetMax = {};
  for (const d of tradeRows) {
    const t = d.trade;
    if (t.rank === 'national' || t.rank === 'global') continue;
    for (const v of (t.villages || [])) {
      if (!v.known || v.linked) continue;
      if (maxUnlinkedOpinion == null || v.opinion > maxUnlinkedOpinion)
        maxUnlinkedOpinion = v.opinion;
      if (targetMax[v.id] == null || v.opinion > targetMax[v.id])
        targetMax[v.id] = v.opinion;
      if (v.opinion >= 10) reachKeys.add(v.id);
    }
  }
  const ctx = j.ctx || {};
  const log = ctx.tradePeerLog || [];
  const cwLog = ctx.courtWarmLog || [];
  let cwSenseBad = 0; const cwNotes = [];
  let lastArrivedDay = null, giftTotal = 0;
  const arrivedIds = new Set();
  for (const e of cwLog) {
    if ((e.opinionBefore || 0) >= 10) { cwSenseBad++; cwNotes.push('opinion>=10 target ' + e.id); }
    if ((e.giftKcal || 0) > 800) { cwSenseBad++; cwNotes.push('gift>800 ' + e.id); } // 700 request, whole-unit rounding allowance
    giftTotal += e.giftKcal || 0;
    // sim-opinionrejudge-b correction: audit trust AT study,
    // not trustAfter (post-study -10 cratered it in both legs
    // of sim-opinionwarm-b). Missing trustAtStudy on a studied
    // trip is itself a sense failure. trustAfter is reported
    // (cwTrustAfterLow) but never gated.
    if (e.studied && (e.trustAtStudy == null || e.trustAtStudy < 10)) { cwSenseBad++; cwNotes.push('study trustAtStudy<10 ' + e.id + ' d' + e.day + ' trustAtStudy=' + e.trustAtStudy + ' trustAfter=' + e.trustAfter); }
    if (e.arrived) {
      arrivedIds.add(e.id); // revisits are the design
      if (lastArrivedDay != null && e.day - lastArrivedDay < (j.leg === 'urgency' ? 1 : 2)) {
        // continuation attempts are not arrived trips; two
        // arrived trips <7d apart is spam.
        cwSenseBad++; cwNotes.push('arrived spacing ' + e.id + ' d' + e.day);
      }
      lastArrivedDay = e.day;
    }
  }
  const arrivedTrips = cwLog.filter(e => e.arrived).length;
  const restraintLeg = true; // LEADRESTRAINT=1 all legs (AB substrate)
  const capArrived = j.leg === 'urgency' ? 18 : 12;
  const capAttempts = j.leg === 'urgency' ? 36 : 24;
  const capGift = j.leg === 'urgency' ? 7200 : 4800;
  if (arrivedTrips > capArrived) { cwSenseBad++; cwNotes.push('arrived>' + capArrived); }
  if (cwLog.length > capAttempts) { cwSenseBad++; cwNotes.push('attempts>' + capAttempts); }
  if (giftTotal > capGift) { cwSenseBad++; cwNotes.push('giftTotal>' + capGift); }
  for (const e of cwLog) {
    const gain = (e.opinionAfter || 0) - (e.opinionBefore || 0);
    if (gain > 8) { cwSenseBad++; cwNotes.push('trip gain>8 ' + e.id); }
  }
  const owVoice = (j.says || []).filter(s2 => /regard for Haven warms/.test(s2.line));
  const owVoiceBad = owVoice.filter(s2 => !/Opinion \+\d+, now -?\d+/.test(s2.line));
  const owTemplates = [...new Set(owVoice.map(s2 => s2.line
    .replace(/^.*?'s regard/, "X's regard")
    .replace(/Opinion \+\d+, now -?\d+/, 'Opinion +N, now M')))];
  // Sense audits on the proposal log.
  let senseBad = 0; const senseNotes = [];
  const declinedAt = {};
  let lastDay = null;
  for (const p of log) {
    if ((p.opinion || 0) < 10) { senseBad++; senseNotes.push('opinion<10 ' + p.id + ' d' + p.day); }
    const throttleFloor = (j.leg === 'urgency' && p.bonds === 2) ? 2 : 7;
    if (lastDay != null && p.day - lastDay < throttleFloor) { senseBad++; senseNotes.push('throttle ' + p.id + ' d' + p.day); }
    lastDay = p.day;
    if (declinedAt[p.id] != null && p.day - declinedAt[p.id] < 28) {
      senseBad++; senseNotes.push('cooldown re-ask ' + p.id + ' d' + p.day);
    }
    if (p.outcome === 'declined') declinedAt[p.id] = p.day;
    if (p.early && (p.leadLinks == null || p.leadLinks < 2) &&
        !(p.askAtWarm && p.courted)) {
      senseBad++; senseNotes.push('early leadLinks<2 non-askwarm ' + p.id + ' d' + p.day);
    }
    if (p.askAtWarm && !p.courted) {
      senseBad++; senseNotes.push('askAtWarm non-courted ' + p.id + ' d' + p.day);
    }
    if (p.early && ['regional','national','global'].includes(p.rank)) {
      senseBad++; senseNotes.push('early at regional+ ' + p.id + ' d' + p.day);
    }
  }
  // Charter-voice truth: strict lines carry tariff + clause.
  const voice = (j.says || []).filter(s => /charter road/i.test(s.line));
  const voiceBad = voice.filter(s =>
    !/1,000/.test(s.line) || !/no mutual defense/i.test(s.line));
  const lrLog = ctx.leadRestraintLog || [];
  let lrSenseBad = 0; const lrNotes = [];
  for (const e of lrLog) {
    if (!restraintLeg) { lrSenseBad++; lrNotes.push('restraint in wrong leg'); }
    if (!e.known) { lrSenseBad++; lrNotes.push('restraint unknown fire ' + e.villageId); }
    if ((e.bonds || 0) >= 3) { lrSenseBad++; lrNotes.push('restraint bonds>=3 ' + e.villageId); }
    if (!((e.leadLinks || 0) >= 2 || e.courted || e.warm ||
        e.reason === 'shape-commit-trade')) {
      lrSenseBad++; lrNotes.push('restraint no term ' + e.villageId);
    }
    if (e.reason === 'shape-commit-trade' &&
        !((j.leg === 'commit' || j.leg === 'early') &&
          e.shape === 'trade' && e.mode === j.leg)) {
      lrSenseBad++; lrNotes.push('shape-commit restraint wrong leg/shape ' + e.villageId);
    }
  }
  const relLog = ctx.restraintReleaseLog || [];
  let relSenseBad = 0; const relNotes = [];
  for (const e of relLog) {
    relSenseBad++; relNotes.push('release log in no-release arm ' + e.villageId);
  }
  // Shape-commit log audit.
  const scLog = ctx.shapeCommitLog || [];
  let scSenseBad = 0; const scNotes = [];
  let commitEntries = 0;
  for (const e of scLog) {
    if (j.leg === 'control') { scSenseBad++; scNotes.push('shape log in control'); }
    if (e.mode !== j.leg) { scSenseBad++; scNotes.push('shape mode mismatch ' + e.type); }
    if (e.type === 'commit') {
      commitEntries++;
      if (j.leg === 'commit' && !((e.shape === 'trade' && e.bonds >= 2) ||
          (e.shape === 'lead' && e.leadLinks >= 2 && e.bonds < 2))) {
        scSenseBad++; scNotes.push('commit threshold breach ' + e.shape);
      }
      if (j.leg === 'early' && !((e.shape === 'trade' && e.bonds >= 1 && e.leadLinks < 2) ||
          (e.shape === 'lead' && e.leadLinks >= 2 && e.bonds < 2))) {
        scSenseBad++; scNotes.push('early threshold breach ' + e.shape);
      }
      if (j.leg === 'urgency') { scSenseBad++; scNotes.push('commit in urgency leg'); }
    }
    if ((e.type === 'urgency-court' || e.type === 'urgency-ask') &&
        !(j.leg === 'urgency' && e.bonds === 2)) {
      scSenseBad++; scNotes.push('urgency entry wrong leg/bonds ' + e.type);
    }
    if ((e.type === 'suppress-court' || e.type === 'suppress-ask') &&
        !((j.leg === 'commit' || j.leg === 'early') && e.shape === 'lead')) {
      scSenseBad++; scNotes.push('suppress wrong leg/shape ' + e.type);
    }
  }
  if (commitEntries > 1) { scSenseBad++; scNotes.push('multiple commits'); }
  const lrReasons = {}, relReasons = {};
  for (const e of lrLog) lrReasons[e.reason] = (lrReasons[e.reason] || 0) + 1;
  for (const e of relLog) relReasons[e.reason] = (relReasons[e.reason] || 0) + 1;
  r.leg = j.leg;
  r.trade = {
    bondsFormed: bondKeys.size, bondKeys: [...bondKeys],
    maxBonds, maxSeasoned, seasonedDays, charterReadyDays,
    charteredDays, eligibleDays, tradeCensusDays: tradeRows.length,
    proposals: log.length,
    formedCtx: ctx.tradePeerFormed || 0,
    countered: ctx.tradePeerCountered || 0,
    declined: ctx.tradePeerDeclinedCount || 0,
    walked: ctx.tradePeerWalked || 0,
    checks: ctx.tradePeerChecks || 0,
    proposeCalls: ((j.calls || {}).proposeTrade || []).length,
    earlyProposals: log.filter(p => p.early).length,
    log, senseBad, senseNotes,
    voiceLines: voice.length, voiceBad: voiceBad.length,
    voiceSample: voice.slice(0, 3),
    reach: reachKeys.size, reachIds: [...reachKeys],
    maxUnlinkedOpinion, targetMax,
    cwAttempts: cwLog.length, cwArrived: cwLog.filter(e => e.arrived).length,
    cwArrivedFires: arrivedIds.size,
    cwBlocked: cwLog.filter(e => !e.arrived).length,
    cwBlockedReasons: cwLog.filter(e => !e.arrived).map(e => e.blockedReason || 'unrecorded'),
    owVoiceLines: owVoice.length, owVoiceBad: owVoiceBad.length,
    owTemplates,
    cwTrustAfterLow: cwLog.filter(e => e.studied && (e.trustAfter || 0) < 10).length,
    cwTrustAtStudy: cwLog.filter(e => e.studied).map(e => e.trustAtStudy),
    owVoiceSample: owVoice.slice(0, 3),
    cwStudied: cwLog.filter(e => e.studied).length,
    cwGiftKcal: giftTotal, cwSenseBad, cwNotes, cwLog,
    preNationalProposals: log.filter(p2 =>
      p2.rank !== 'national' && p2.rank !== 'global').length,
    askAtWarmProposals: log.filter(p2 => p2.askAtWarm).length,
    restraintDeclines: lrLog.length, lrSenseBad, lrNotes, lrLog, lrReasons,
    releaseEvents: relLog.length, relSenseBad, relNotes, relLog, relReasons,
    declineLines: (j.says || []).filter(s2 => /idea is set aside/.test(s2.line)),
    scLog, scSenseBad, scNotes,
    commitShape: (scLog.find(e => e.type === 'commit') || {}).shape || null,
    commitDay: (scLog.find(e => e.type === 'commit') || {}).day != null
      ? scLog.find(e => e.type === 'commit').day : null,
    suppressions: ctx.shapeCommitSuppressed || {},
    urgencyEvents: scLog.filter(e => /^urgency-/.test(e.type)).length,
    thirdBondDay: (() => { const ds = [...bondKeys].map(k => +k.split('@')[1]).sort((a,b)=>a-b);
      return ds.length >= 3 ? ds[2] : null; })(),
    maxLeadLinks: tradeRows.reduce((m, d) => Math.max(m, d.trade.leadLinks || 0), 0),
  };
  return r;
}

function flagsExact(rows, leg) {
  return rows.every(r => {
    const f = r.flags; if (!f) return false;
    return f.tradepeer === '1' && f.chartercourt === '1' &&
      f.courtwarm === '1' && f.opinionwarm === '1' &&
      f.askatwarm === '1' && f.leadrestraint === '1' &&
      f.restraintrelease == null &&
      f.shapecommit === (leg !== 'control' ? leg : null) &&
      f.vetask == null && f.vetpair == null && f.soleshort === '0' &&
      ['w5seek','deedparty','meetsupply','signscholar','firstcontact',
       'holderbypass','askvoice','initstamp'].every(k => f[k] == null) &&
      ['signlaunch','compwide','holdersucc','rangerstamp','fragilesweep',
       'windowrestraint','vetseek','vettrick','vetreengage']
        .every(k => f[k] === '0');
  });
}
function pooled(rows, leg) {
  const p = W.pooled(rows);
  delete p.stackSilent; delete p.flagsOk;
  p.flagsOk = flagsExact(rows, leg);
  const t = {};
  for (const k of ['bondsFormed','seasonedDays','charterReadyDays',
    'charteredDays','eligibleDays','proposals','formedCtx','countered',
    'declined','walked','checks','proposeCalls','senseBad','earlyProposals',
    'voiceLines','voiceBad','reach','cwAttempts','cwArrived','cwStudied',
    'cwGiftKcal','cwSenseBad','preNationalProposals','cwBlocked',
    'owVoiceLines','owVoiceBad','cwTrustAfterLow','askAtWarmProposals',
    'restraintDeclines','lrSenseBad','releaseEvents','relSenseBad','scSenseBad','urgencyEvents'])
    t[k] = rows.reduce((sum, r) => sum + (r.trade[k] || 0), 0);
  t.lrReasons = {}; t.relReasons = {};
  for (const r of rows) {
    for (const k of Object.keys(r.trade.lrReasons || {})) t.lrReasons[k] = (t.lrReasons[k] || 0) + r.trade.lrReasons[k];
    for (const k of Object.keys(r.trade.relReasons || {})) t.relReasons[k] = (t.relReasons[k] || 0) + r.trade.relReasons[k];
  }
  t.owTemplates = [...new Set(rows.flatMap(r => r.trade.owTemplates || []))];
  t.owTemplateCount = t.owTemplates.length;
  t.seedsBond1 = rows.filter(r => r.trade.maxBonds >= 1).length;
  t.seedsBond3 = rows.filter(r => r.trade.maxBonds >= 3).length;
  t.seedsSeasoned1 = rows.filter(r => r.trade.maxSeasoned >= 1).length;
  t.seedsSeasoned2 = rows.filter(r => r.trade.maxSeasoned >= 2).length;
  t.seedsSeasoned3 = rows.filter(r => r.trade.maxSeasoned >= 3).length;
  t.commitShapes = rows.map(r => r.trade.commitShape);
  t.commitDays = rows.map(r => r.trade.commitDay);
  t.thirdBondDays = rows.map(r => r.trade.thirdBondDay);
  t.maxLeadList = rows.map(r => r.trade.maxLeadLinks);
  t.maxBondsList = rows.map(r => r.trade.maxBonds);
  t.maxSeasonedList = rows.map(r => r.trade.maxSeasoned);
  t.seedsReach1 = rows.filter(r => r.trade.reach >= 1).length;
  t.reachList = rows.map(r => r.trade.reach);
  p.trade = t;
  p.peoplePerRun = rows.length ? +(p.personDeaths / rows.length).toFixed(3) : null;
  const notWon = rows.filter(r => !r.won).map(r => r.gameDays).sort((a,b)=>a-b);
  p.notWonN = notWon.length;
  p.medianGameDaysNotWon = notWon.length
    ? (notWon.length % 2 ? notWon[(notWon.length-1)/2]
      : (notWon[notWon.length/2-1] + notWon[notWon.length/2]) / 2) : null;
  return p;
}
function guardrails(c, t) {
  const medianTerm = (c.notWonN < 2 || t.notWonN < 2)
    ? true // vacuous-pass per prereg, reported
    : t.medianGameDaysNotWon >= c.medianGameDaysNotWon - 10;
  return t.wins >= c.wins - 1 &&
    t.sat >= c.sat - 1 && t.fullEver >= c.fullEver - 1 &&
    t.wave5 >= c.wave5 - 1 && t.lost <= c.lost + 1 && medianTerm &&
    t.personDeaths <= Math.max(Math.ceil(c.personDeaths * 1.10),
      c.personDeaths + 5);
}
function primaryFor(leg, c, t, n) {
  return n === 8
    ? t.national >= 5 && t.national >= c.national + 3
    : t.national >= 9 && t.national >= c.national + 5;
}
function judgeLeg(control, rows, leg, n) {
  const c = pooled(control, 'control'), t = pooled(rows, leg);
  const gate = c.errors === 0 && t.errors === 0 && c.flagsOk && t.flagsOk &&
    c.residual === 0 && t.residual === 0 && c.n === n && t.n === n;
  const sense = t.trade.senseBad === 0 && c.trade.senseBad === 0 &&
    t.trade.voiceBad === 0 && c.trade.voiceBad === 0 &&
    t.trade.cwSenseBad === 0 && c.trade.cwSenseBad === 0 &&
    t.trade.lrSenseBad === 0 && c.trade.lrSenseBad === 0 &&
    t.trade.relSenseBad === 0 && c.trade.relSenseBad === 0 &&
    t.trade.scSenseBad === 0 && c.trade.scSenseBad === 0 &&
    t.trade.owVoiceBad === 0 && c.trade.owVoiceBad === 0;
  const guard = guardrails(c, t);
  const primary = primaryFor(leg, c, t, n);
  return { leg, verdict: (gate && sense && guard && primary) ? 'GO' : 'NO-GO',
    gate, sense, guardrails: guard, primary,
    pilotExtend: n === 8 && gate && sense && guard && primary,
    control: c, treatment: t };
}
function judge(legs, n) {
  const out = {};
  for (const leg of ['commit','urgency','early'])
    if (legs[leg]) out[leg] = judgeLeg(legs.control, legs[leg], leg, n);
  return out;
}
function selftest() {
  const assert = require('assert');
  let n = 0; const ok = (name, f) => { f(); n++; console.log('ok ' + n + ' - ' + name); };
  const flags = leg => ({ tradepeer: '1', chartercourt: '1', courtwarm: '1',
    opinionwarm: '1', askatwarm: '1', leadrestraint: '1',
    restraintrelease: null,
    shapecommit: leg !== 'control' ? leg : null,
    vetask: null, vetpair: null, soleshort: '0',
    w5seek: null, deedparty: null, meetsupply: null, signscholar: null,
    firstcontact: null, holderbypass: null, askvoice: null, initstamp: null,
    signlaunch: '0', compwide: '0', holdersucc: '0', rangerstamp: '0',
    fragilesweep: '0', windowrestraint: '0', vetseek: '0',
    vettrick: '0', vetreengage: '0' });
  const rec = (leg, bonds, seasoned, over) => Object.assign({
    seed: 1, leg, gameDays: 100, endReason: 'won', won: true,
    villageLost: false, flags: flags(leg), stats: {},
    sitAttempts: [{ day: 95, ret: { ok: true } }],
    daily: [{ day: 90, nationalLive: true,
      gate: { day: 90, standing: { total: 250 }, unlockedWave: 5,
        capped: 250, gated: 250, t5: 200, engaged: { 4: 1 },
        ledgerPts: { 2: 9 }, bar2: 5, dayFloor: 25 },
      seat: { seat: 'full' }, w5: { facedW5: [] },
      trade: { bonds, seasoned, chartered: 0, leadLinks: 2,
        charterReady: false, eligible: [], rank: 'regional',
        villages: bonds ? [{ id: 'alpha', opinion: 12, known: true, linked: false }] : [],
        bondList: Array.from({ length: bonds }, (_, i) => ({ other: 'v' + i, day: 40 + i })) } }],
    ctx: { tradePeerLog: [], courtWarmLog: [], leadRestraintLog: [],
      restraintReleaseLog: [], shapeCommitLog: [], shapeCommitSuppressed: {} },
    calls: { proposeTrade: [] }, says: [], deaths: [],
    instrumentErrors: [], unlockBeats: [{ wave: 5, day: 80 }],
  }, over || {});
  ok('classify bonds/seasoned', () => {
    const r = classify(rec('commit', 2, 2));
    assert.strictEqual(r.trade.maxBonds, 2);
    assert.strictEqual(r.trade.maxSeasoned, 2);
    assert.strictEqual(r.trade.senseBad, 0);
    assert.strictEqual(r.trade.scSenseBad, 0);
  });
  ok('broken: opinion<10 proposal caught', () => {
    const j = rec('commit', 0, 0);
    j.ctx.tradePeerLog = [{ day: 12, id: 'x', opinion: 9, outcome: 'link',
      early: true, leadLinks: 0, askAtWarm: true, courted: true, rank: 'village' }];
    assert.ok(classify(j).trade.senseBad >= 1);
  });
  ok('broken: restraint on unknown fire caught, shape-commit known passes', () => {
    const j = rec('commit', 2, 0);
    j.ctx.leadRestraintLog = [{ day: 12, villageId: 'x', known: false,
      bonds: 2, leadLinks: 0, courted: false, warm: false,
      mode: 'commit', shape: 'trade', reason: 'shape-commit-trade' }];
    assert.ok(classify(j).trade.lrSenseBad >= 1);
    const j2 = rec('commit', 2, 0);
    j2.ctx.leadRestraintLog = [{ day: 12, villageId: 'x', known: true,
      bonds: 2, leadLinks: 0, courted: false, warm: false,
      mode: 'commit', shape: 'trade', reason: 'shape-commit-trade' }];
    assert.strictEqual(classify(j2).trade.lrSenseBad, 0);
    const j3 = rec('control', 2, 0);
    j3.ctx.leadRestraintLog = [{ day: 12, villageId: 'x', known: true,
      bonds: 2, leadLinks: 0, courted: false, warm: false,
      mode: 'commit', shape: 'trade', reason: 'shape-commit-trade' }];
    assert.ok(classify(j3).trade.lrSenseBad >= 1);
  });
  ok('broken: commit threshold / urgency bonds / control shape log caught', () => {
    const j = rec('commit', 1, 0);
    j.ctx.shapeCommitLog = [{ day: 12, mode: 'commit', type: 'commit',
      shape: 'trade', bonds: 1, leadLinks: 0 }];
    assert.ok(classify(j).trade.scSenseBad >= 1);
    const j2 = rec('early', 1, 0);
    j2.ctx.shapeCommitLog = [{ day: 12, mode: 'early', type: 'commit',
      shape: 'trade', bonds: 1, leadLinks: 1 }];
    assert.strictEqual(classify(j2).trade.scSenseBad, 0);
    const j3 = rec('urgency', 1, 0);
    j3.ctx.shapeCommitLog = [{ day: 12, mode: 'urgency',
      type: 'urgency-court', bonds: 1 }];
    assert.ok(classify(j3).trade.scSenseBad >= 1);
    const j4 = rec('control', 0, 0);
    j4.ctx.shapeCommitLog = [{ day: 12, mode: 'commit', type: 'commit',
      shape: 'lead', bonds: 0, leadLinks: 2 }];
    assert.ok(classify(j4).trade.scSenseBad >= 1);
  });
  ok('broken: cap breach caught per leg', () => {
    const trips = k => Array.from({ length: k }, (_, i) => ({ day: 4 + i * 2,
      id: 'v' + i, opinionBefore: 0, opinionAfter: 2, arrived: true,
      giftKcal: 0, studied: false }));
    const jc = rec('control', 0, 0); jc.ctx.courtWarmLog = trips(13);
    assert.ok(classify(jc).trade.cwSenseBad >= 1); // AB cap 12
    const ju = rec('urgency', 2, 0);
    ju.ctx.courtWarmLog = Array.from({ length: 18 }, (_, i) => ({ day: 4 + i,
      id: 'v' + i, opinionBefore: -15, opinionAfter: -13, arrived: true,
      giftKcal: 0, studied: false }));
    assert.strictEqual(classify(ju).trade.cwSenseBad, 0); // urgency cap 18, spacing 1
    const ju2 = rec('urgency', 2, 0); ju2.ctx.courtWarmLog = trips(19);
    assert.ok(classify(ju2).trade.cwSenseBad >= 1);
  });
  ok('judge: variant GO shape, off-vs-off NO-GO', () => {
    const c = Array.from({ length: 8 }, (_, i) => {
      const j = rec('control', 2, 2); j.daily[0].nationalLive = i < 2;
      return classify(j); });
    const t = Array.from({ length: 8 }, (_, i) => {
      const j = rec('commit', 3, 3); j.daily[0].nationalLive = i < 6;
      return classify(j); });
    const v = judge({ control: c, commit: t }, 8).commit;
    assert.strictEqual(v.primary, true);
    assert.strictEqual(v.verdict, 'GO', JSON.stringify(
      { gate: v.gate, sense: v.sense, guard: v.guardrails }));
    const same = judge({ control: c, commit: c.map(r =>
      Object.assign({}, r, { leg: 'commit' })) }, 8).commit;
    assert.strictEqual(same.verdict, 'NO-GO');
  });
  ok('broken: guardrail breach binds despite primary', () => {
    const c = Array.from({ length: 8 }, (_, i) => {
      const j = rec('control', 2, 2); j.daily[0].nationalLive = i < 2;
      return classify(j); });
    const t = Array.from({ length: 8 }, (_, i) => {
      const j = rec('early', 3, 3); j.daily[0].nationalLive = i < 6;
      j.won = i < 4; j.sitAttempts = i < 4 ? [{ day: 95, ret: { ok: true } }] : [];
      return classify(j); });
    const v = judge({ control: c, early: t }, 8).early;
    assert.strictEqual(v.primary, true);
    assert.strictEqual(v.guardrails, false);
    assert.strictEqual(v.pilotExtend, false);
  });
  console.log('SELFTEST PASS ' + n + '/' + n);
}
if (require.main === module) {
  if (process.argv[2] === '--selftest') { selftest(); process.exit(0); }
  const seeds = (process.argv[2] || '').split(',').map(Number).filter(Boolean);
  const dir = path.join(__dirname, '..', 'evidence', '2026-12-19',
    'perseed-shapecommit-b');
  const load = leg => seeds.map(seed => classify(JSON.parse(
    MG.readText(path.join(dir, 'shapecommit-b-' + leg + '-s' + seed + '.json')))));
  const legs = { control: load('control'), commit: load('commit'),
    urgency: load('urgency'), early: load('early') };
  const verdicts = judge(legs, seeds.length);
  const out = { seeds, legs, verdicts };
  if (process.argv[3]) fs.writeFileSync(process.argv[3],
    JSON.stringify(out, null, 2) + '\n');
  for (const leg of ['control','commit','urgency','early']) {
    const p = pooled(legs[leg], leg);
    console.log(JSON.stringify({ leg, n: p.n, national: p.national,
      sat: p.sat, full: p.fullEver, wins: p.wins, wave4: p.wave4,
      wave5: p.wave5, median: p.medianGameDays, lost: p.lost,
      people: p.personDeaths, errors: p.errors, residual: p.residual,
      flagsOk: p.flagsOk, trade: p.trade }));
  }
  for (const leg of ['commit','urgency','early']) {
    const v = verdicts[leg];
    console.log(JSON.stringify({ leg, verdict: v.verdict, gate: v.gate,
      sense: v.sense, guardrails: v.guardrails, primary: v.primary,
      pilotExtend: v.pilotExtend }));
  }
}
module.exports = { classify, pooled, judge, judgeLeg, flagsExact, guardrails, primaryFor };
