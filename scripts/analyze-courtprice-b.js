// analyze-courtprice-b.js — OPINIONWARM national-cost
// separation (arm sim-courtprice-b). Bands frozen in
// evidence/2026-12-18/sim-courtprice-b-prereg.md.
// Usage: node scripts/analyze-courtprice-b.js [seedsCsv]
//   [outJson]   |   --selftest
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
    // sim-courtprice-b correction: audit trust AT study,
    // not trustAfter (post-study -10 cratered it in both legs
    // of sim-opinionwarm-b). Missing trustAtStudy on a studied
    // trip is itself a sense failure. trustAfter is reported
    // (cwTrustAfterLow) but never gated.
    if (e.studied && (e.trustAtStudy == null || e.trustAtStudy < 10)) { cwSenseBad++; cwNotes.push('study trustAtStudy<10 ' + e.id + ' d' + e.day + ' trustAtStudy=' + e.trustAtStudy + ' trustAfter=' + e.trustAfter); }
    if (e.arrived) {
      arrivedIds.add(e.id); // revisits are the design
      if (lastArrivedDay != null && e.day - lastArrivedDay < 2) {
        // continuation attempts are not arrived trips; two
        // arrived trips <7d apart is spam.
        cwSenseBad++; cwNotes.push('arrived spacing ' + e.id + ' d' + e.day);
      }
      lastArrivedDay = e.day;
    }
  }
  const arrivedTrips = cwLog.filter(e => e.arrived).length;
  if (arrivedTrips > 6) { cwSenseBad++; cwNotes.push('arrived>6'); }
  if (cwLog.length > 12) { cwSenseBad++; cwNotes.push('attempts>12'); }
  if (giftTotal > 2400) { cwSenseBad++; cwNotes.push('giftTotal>2400'); }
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
    if (lastDay != null && p.day - lastDay < 7) { senseBad++; senseNotes.push('throttle ' + p.id + ' d' + p.day); }
    lastDay = p.day;
    if (declinedAt[p.id] != null && p.day - declinedAt[p.id] < 28) {
      senseBad++; senseNotes.push('cooldown re-ask ' + p.id + ' d' + p.day);
    }
    if (p.outcome === 'declined') declinedAt[p.id] = p.day;
    if (p.early && (p.leadLinks == null || p.leadLinks < 2)) {
      senseBad++; senseNotes.push('early leadLinks<2 ' + p.id + ' d' + p.day);
    }
    if (p.early && ['regional','national','global'].includes(p.rank)) {
      senseBad++; senseNotes.push('early at regional+ ' + p.id + ' d' + p.day);
    }
  }
  // Charter-voice truth: strict lines carry tariff + clause.
  const voice = (j.says || []).filter(s => /charter road/i.test(s.line));
  const voiceBad = voice.filter(s =>
    !/1,000/.test(s.line) || !/no mutual defense/i.test(s.line));
  // Mechanism pricing (secondary): courting scholar-days
  // + ladder timing from daily census.
  const cwDays = new Set(cwLog.map(e => e.day)).size;
  let firstRegionalDay = null, firstNationalDay = null,
    maxLeadLinks = 0, dayLead2 = null; const leadChanges = [];
  let lastLead = null;
  for (const d of rows) {
    const rank = d.trade && d.trade.rank;
    if (firstRegionalDay == null && (rank === 'regional' || rank === 'national' || rank === 'global')) firstRegionalDay = d.day;
    if (firstNationalDay == null && d.nationalLive) firstNationalDay = d.day;
    const ll = d.trade && d.trade.leadLinks;
    if (ll != null) {
      maxLeadLinks = Math.max(maxLeadLinks, ll);
      if (dayLead2 == null && ll >= 2) dayLead2 = d.day;
      if (ll !== lastLead) { leadChanges.push([d.day, ll]); lastLead = ll; }
    }
  }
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
    cwDays, firstRegionalDay, firstNationalDay,
    maxLeadLinks, dayLead2, leadChanges,
  };
  return r;
}
function flagsExact(rows, leg) {
  return rows.every(r => {
    const f = r.flags; if (!f) return false;
    return f.tradepeer === '1' && f.chartercourt === '1' && f.courtwarm === '1' && f.courtprice === (leg === 'treatment' ? '1' : null) &&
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
    'cwGiftKcal','cwSenseBad','cwDays','preNationalProposals','cwBlocked','owVoiceLines','owVoiceBad','cwTrustAfterLow'])
    t[k] = rows.reduce((s, r) => s + (r.trade[k] || 0), 0);
  t.owTemplates = [...new Set(rows.flatMap(r => r.trade.owTemplates || []))];
  t.owTemplateCount = t.owTemplates.length;
  t.cwTrustAtStudy = rows.flatMap(r => r.trade.cwTrustAtStudy || []);
  t.seedsBond1 = rows.filter(r => r.trade.maxBonds >= 1).length;
  t.seedsBond3 = rows.filter(r => r.trade.maxBonds >= 3).length;
  t.seedsSeasoned1 = rows.filter(r => r.trade.maxSeasoned >= 1).length;
  t.maxBondsList = rows.map(r => r.trade.maxBonds);
  t.seedsReach1 = rows.filter(r => r.trade.reach >= 1).length;
  t.reachList = rows.map(r => r.trade.reach);
  t.maxUnlinkedOpinionList = rows.map(r => r.trade.maxUnlinkedOpinion);
  p.trade = t;
  p.peoplePerRun = rows.length ? +(p.personDeaths / rows.length).toFixed(3) : null;
  return p;
}
function guardrails(c, t) {
  // Other terms only: national is the primary, judged by
  // decision bands, never double-judged as a guardrail.
  return t.wins >= c.wins - 1 &&
    t.sat >= c.sat - 1 && t.fullEver >= c.fullEver - 1 &&
    t.wave5 >= c.wave5 - 1 && t.lost <= c.lost + 1 &&
    t.medianGameDays >= c.medianGameDays - 5 &&
    t.personDeaths <= Math.max(Math.ceil(c.personDeaths * 1.10),
      c.personDeaths + 5);
}
function band(pooledDelta, pilotDelta) {
  if (pooledDelta >= -1) return 'NOISE/CEILING';
  if (pooledDelta <= -3 && pilotDelta < 0) return 'COST-CONFIRMED';
  return 'INCONCLUSIVE'; // -2, or <=-3 with pilot >=0
}
function mechanism(control, treatment) {
  const rows = control.map((c, i) => {
    const t = treatment[i];
    return { seed: c.seed,
      controlNational: !!c.national, treatmentNational: !!t.national,
      discordant: !!c.national && !t.national,
      extraAttempts: t.trade.cwAttempts - c.trade.cwAttempts,
      extraArrived: t.trade.cwArrived - c.trade.cwArrived,
      extraGiftKcal: t.trade.cwGiftKcal - c.trade.cwGiftKcal,
      extraCourtingDays: t.trade.cwDays - c.trade.cwDays,
      control: { attempts: c.trade.cwAttempts, arrived: c.trade.cwArrived,
        giftKcal: c.trade.cwGiftKcal, courtingDays: c.trade.cwDays,
        firstRegionalDay: c.trade.firstRegionalDay,
        firstNationalDay: c.trade.firstNationalDay,
        maxLeadLinks: c.trade.maxLeadLinks, dayLead2: c.trade.dayLead2,
        leadChanges: c.trade.leadChanges, proposals: c.trade.proposals,
        bondsFormed: c.trade.bondsFormed, earlyProposals: c.trade.earlyProposals },
      treatment: { attempts: t.trade.cwAttempts, arrived: t.trade.cwArrived,
        giftKcal: t.trade.cwGiftKcal, courtingDays: t.trade.cwDays,
        firstRegionalDay: t.trade.firstRegionalDay,
        firstNationalDay: t.trade.firstNationalDay,
        maxLeadLinks: t.trade.maxLeadLinks, dayLead2: t.trade.dayLead2,
        leadChanges: t.trade.leadChanges, proposals: t.trade.proposals,
        bondsFormed: t.trade.bondsFormed, earlyProposals: t.trade.earlyProposals } };
  });
  const mean = (rs, k) => rs.length
    ? +(rs.reduce((a, r) => a + r[k], 0) / rs.length).toFixed(2) : null;
  const summarize = rs => ({ n: rs.length,
    meanExtraAttempts: mean(rs, 'extraAttempts'),
    meanExtraArrived: mean(rs, 'extraArrived'),
    meanExtraGiftKcal: mean(rs, 'extraGiftKcal'),
    meanExtraCourtingDays: mean(rs, 'extraCourtingDays') });
  return { rows,
    treatmentMiss: summarize(rows.filter(r => !r.treatmentNational)),
    treatmentHit: summarize(rows.filter(r => r.treatmentNational)),
    discordant: summarize(rows.filter(r => r.discordant)),
    rest: summarize(rows.filter(r => !r.discordant)) };
}
function judge(control, treatment, judgedN, pilotDelta) {
  const c = pooled(control, 'control'), t = pooled(treatment, 'treatment');
  const paired = control.length === treatment.length &&
    control.every((r, i) => r.seed === treatment[i].seed);
  const gate = c.errors === 0 && t.errors === 0 && c.flagsOk && t.flagsOk &&
    c.residual === 0 && t.residual === 0 && c.n === judgedN &&
    t.n === judgedN && paired &&
    control.every(r => r.trade.owVoiceLines === 0);
  const sense = t.trade.senseBad === 0 && t.trade.voiceBad === 0 &&
    c.trade.voiceBad === 0 && t.trade.cwSenseBad === 0 &&
    c.trade.cwSenseBad === 0 && t.trade.owVoiceBad === 0 &&
    (t.trade.owVoiceLines < 6 || t.trade.owTemplateCount >= 2);
  const guard = guardrails(c, t);
  const nationalDelta = t.national - c.national;
  // Extension: GATE+SENSE only — NOT national/guardrails
  // (national delta is the primary question; prereg).
  const pilotExtend = gate && sense;
  const reachReplication = t.trade.reach >= 6 &&
    t.trade.reach >= c.trade.reach + 5 &&
    t.trade.seedsReach1 >= 5 &&
    t.trade.seedsReach1 >= c.trade.seedsReach1 + 3;
  const verdict = judgedN === 16
    ? band(nationalDelta, pilotDelta == null ? nationalDelta : pilotDelta)
    : (pilotExtend ? 'PILOT-EXTEND' : 'KILLED-AT-PILOT');
  return { verdict, gate, sense, guardrails: guard,
    nationalDelta, pilotDelta: pilotDelta == null ? null : pilotDelta,
    pilotExtend, reachReplication,
    mechanism: mechanism(control, treatment),
    control: c, treatment: t };
}
function selftest() {
  const assert = require('assert');
  let n = 0; const ok = (name, f) => { f(); n++; console.log('ok ' + n + ' - ' + name); };
  const flags = leg => ({ tradepeer: '1', chartercourt: '1', courtwarm: '1', courtprice: leg === 'treatment' ? '1' : null,
    vetask: null, vetpair: null, soleshort: '0',
    w5seek: null, deedparty: null, meetsupply: null, signscholar: null,
    firstcontact: null, holderbypass: null, askvoice: null, initstamp: null,
    signlaunch: '0', compwide: '0', holdersucc: '0', rangerstamp: '0',
    fragilesweep: '0', windowrestraint: '0', vetseek: '0',
    vettrick: '0', vetreengage: '0' });
  const rec = (leg, bonds, over) => Object.assign({
    seed: 1, leg, gameDays: 100, endReason: 'won', won: true,
    villageLost: false, flags: flags(leg), stats: {},
    sitAttempts: [{ day: 95, ret: { ok: true } }],
    daily: [{ day: 90, nationalLive: true,
      gate: { day: 90, standing: { total: 250 }, unlockedWave: 5,
        capped: 250, gated: 250, t5: 200, engaged: { 4: 1 },
        ledgerPts: { 2: 9 }, bar2: 5, dayFloor: 25 },
      seat: { seat: 'full' }, w5: { facedW5: [] },
      trade: { bonds, seasoned: bonds ? 1 : 0, chartered: 0,
        charterReady: false, eligible: [], rank: 'regional',
        villages: bonds ? [{ id: 'alpha', opinion: 12, known: true, linked: false }] : [],
        bondList: bonds ? [{ other: 'alpha', day: 60 }] : [] } }],
    ctx: leg === 'treatment'
      ? { tradePeerChecks: 90, tradePeerLog: bonds
          ? [{ day: 60, id: 'alpha', opinion: 20, outcome: 'link' }] : [] }
      : {},
    calls: { proposeTrade: [] }, says: [], deaths: [],
    instrumentErrors: [], unlockBeats: [{ wave: 5, day: 80 }],
  }, over || {});
  ok('classify bonds/seasoned', () => {
    const r = classify(rec('treatment', 1));
    assert.strictEqual(r.trade.bondsFormed, 1);
    assert.strictEqual(r.trade.maxBonds, 1);
    assert.strictEqual(r.trade.seasonedDays, 1);
    assert.strictEqual(r.trade.senseBad, 0);
  });
  ok('sense: opinion<10 + throttle + cooldown caught', () => {
    const j = rec('treatment', 0);
    j.ctx.tradePeerLog = [
      { day: 60, id: 'a', opinion: 5, outcome: 'declined' },
      { day: 63, id: 'a', opinion: 20, outcome: 'declined' }];
    const r = classify(j);
    assert.ok(r.trade.senseBad >= 3, JSON.stringify(r.trade.senseNotes));
  });
  ok('voice untruthful caught', () => {
    const j = rec('control', 0);
    j.says = [{ day: 70, line: 'The charter road is great.' }];
    assert.strictEqual(classify(j).trade.voiceBad, 1);
  });
  ok('verdict bands edges', () => {
    assert.strictEqual(band(-3, -1), 'COST-CONFIRMED');
    assert.strictEqual(band(-5, -3), 'COST-CONFIRMED');
    assert.strictEqual(band(-3, 0), 'INCONCLUSIVE');
    assert.strictEqual(band(-2, -2), 'INCONCLUSIVE');
    assert.strictEqual(band(-1, -3), 'NOISE/CEILING');
    assert.strictEqual(band(0, 0), 'NOISE/CEILING');
    assert.strictEqual(band(2, -1), 'NOISE/CEILING');
  });
  ok('extension on GATE+SENSE only: national breach still extends, sense fail stops', () => {
    const c = Array.from({ length: 8 }, () => classify(rec('control', 0)));
    // treatment loses national on all 8 (delta -8) but GATE+SENSE clean
    const t = Array.from({ length: 8 }, () => {
      const j = rec('treatment', 1); j.daily[0].nationalLive = false;
      return classify(j);
    });
    const v = judge(c, t, 8);
    assert.strictEqual(v.nationalDelta, -8);
    assert.strictEqual(v.pilotExtend, true);
    assert.strictEqual(v.verdict, 'PILOT-EXTEND');
    // broken control: sense fail (low trustAtStudy) stops extension
    const tBad = Array.from({ length: 8 }, (_, i) => {
      const j = rec('treatment', 1);
      if (i === 0) j.ctx = { courtWarmLog: [{ day: 10, id: 'a',
        opinionBefore: 0, opinionAfter: 5, arrived: true, giftKcal: 0,
        studied: true, trustAtStudy: 2, trustAfter: 12 }] };
      return classify(j);
    });
    assert.strictEqual(judge(c, tBad, 8).pilotExtend, false);
    assert.strictEqual(judge(c, tBad, 8).verdict, 'KILLED-AT-PILOT');
    // broken control: gate fail (flags doctored) stops extension
    const tGate = Array.from({ length: 8 }, (_, i) => {
      const j = rec('treatment', 1);
      if (i === 0) j.flags = Object.assign({}, j.flags, { courtprice: null });
      return classify(j);
    });
    assert.strictEqual(judge(c, tGate, 8).gate, false);
    assert.strictEqual(judge(c, tGate, 8).pilotExtend, false);
  });
  ok('other guardrails exclude national; mechanism pricing pairs', () => {
    const c = Array.from({ length: 8 }, () => classify(rec('control', 0)));
    const t = Array.from({ length: 8 }, (_, i) => {
      const j = rec('treatment', 1);
      if (i < 4) j.daily[0].nationalLive = false; // national miss, rest same
      j.ctx = Object.assign({}, j.ctx, { courtWarmLog: [
        { day: 10, id: 'a', opinionBefore: 0, opinionAfter: 2, arrived: true, giftKcal: 100 },
        { day: 12, id: 'a', opinionBefore: 2, opinionAfter: 4, arrived: true, giftKcal: 0 }] });
      return classify(j);
    });
    const v = judge(c, t, 8);
    assert.strictEqual(v.guardrails, true); // national not double-judged
    assert.strictEqual(v.mechanism.rows.length, 8);
    assert.strictEqual(v.mechanism.discordant.n, 4);
    assert.strictEqual(v.mechanism.discordant.meanExtraAttempts, 2);
    assert.strictEqual(v.mechanism.discordant.meanExtraGiftKcal, 100);
    assert.strictEqual(v.mechanism.discordant.meanExtraCourtingDays, 2);
    assert.strictEqual(v.mechanism.treatmentHit.n, 4);
    // pooled band through judge: delta -4, pilot -2 => COST
    const c16 = Array.from({ length: 16 }, () => classify(rec('control', 0)));
    const t16 = Array.from({ length: 16 }, (_, i) => {
      const j = rec('treatment', 1);
      if (i < 4) j.daily[0].nationalLive = false;
      return classify(j);
    });
    assert.strictEqual(judge(c16, t16, 16, -2).verdict, 'COST-CONFIRMED');
    assert.strictEqual(judge(c16, t16, 16, 0).verdict, 'INCONCLUSIVE');
  });
  ok('trustAtStudy audit: cratered trustAfter passes, low/missing trustAtStudy flagged', () => {
    const mk = (entry) => { const j = rec('treatment', 0);
      j.ctx = { courtWarmLog: [Object.assign({ day: 10, id: 'a', opinionBefore: 0, opinionAfter: 5, arrived: true, giftKcal: 0, studied: true }, entry)] };
      return classify(j).trade; };
    assert.strictEqual(mk({ trustAtStudy: 12, trustAfter: 2 }).cwSenseBad, 0); // opinionwarm shape
    assert.strictEqual(mk({ trustAtStudy: 12, trustAfter: 2 }).cwTrustAfterLow, 1);
    assert.ok(mk({ trustAtStudy: 2, trustAfter: 12 }).cwSenseBad >= 1); // broken control
    assert.ok(mk({ trustAfter: 12 }).cwSenseBad >= 1); // missing field flagged
  });
  ok('voice variation sense: >=6 lines one template fails, two pass', () => {
    const line = (mid, now) => ({ day: 10, line: "Ashford's regard for Haven warms — " + mid + ' (Opinion +2, now ' + now + '.)' });
    const mkT = (says) => { const j = rec('treatment', 1); j.says = says; return classify(j); };
    const c = Array.from({ length: 8 }, () => classify(rec('control', 0)));
    const one = Array.from({ length: 8 }, (_, i) => mkT(i === 0
      ? [2,4,6,8,10,12].map(now => line('they ask after your people by name now.', now)) : []));
    assert.strictEqual(one[0].trade.owTemplates.length, 1);
    assert.strictEqual(judge(c, one, 8).sense, false);
    const two = Array.from({ length: 8 }, (_, i) => mkT(i === 0
      ? [line('they make room for you at the fire and ask how Haven is faring.', 2),
         line('they ask after your people by name now.', 4),
         line('they ask after your people by name now.', 6),
         line('they speak of Haven as a neighbor they would stand beside.', 8),
         line('they speak of Haven as a neighbor they would stand beside.', 10),
         line('they speak of Haven as a neighbor they would stand beside.', 12)] : []));
    assert.strictEqual(two[0].trade.owTemplates.length, 3);
    assert.strictEqual(judge(c, two, 8).sense, true);
  });
  console.log('SELFTEST PASS ' + n + '/' + n);
}
if (require.main === module) {
  if (process.argv[2] === '--selftest') { selftest(); process.exit(0); }
  const seeds = (process.argv[2] || '').split(',').map(Number).filter(Boolean);
  const dir = path.join(__dirname, '..', 'evidence', '2026-12-18',
    'perseed-courtprice-b');
  const load = leg => seeds.map(seed => classify(JSON.parse(
    MG.readText(path.join(dir, 'courtprice-b-' + leg + '-s' + seed + '.json')))));
  const control = load('control'), treatment = load('treatment');
  const pilotDelta = seeds.length === 16
    ? judge(control.slice(0, 8), treatment.slice(0, 8), 8).nationalDelta
    : null;
  const out = { seeds, control, treatment,
    ...judge(control, treatment, seeds.length, pilotDelta) };
  if (process.argv[3]) fs.writeFileSync(process.argv[3],
    JSON.stringify(out, null, 2) + '\n');
  for (const r of [...control, ...treatment])
    console.log(JSON.stringify({ seed: r.seed, leg: r.leg, cls: r.gate.cls,
      sitDay: r.sitDay, won: r.won, national: r.national, full: r.fullEver,
      wave5: r.wave5, trade: { bondsFormed: r.trade.bondsFormed,
        maxBonds: r.trade.maxBonds, maxSeasoned: r.trade.maxSeasoned,
        seasonedDays: r.trade.seasonedDays,
        charterReadyDays: r.trade.charterReadyDays,
        eligibleDays: r.trade.eligibleDays,
        proposals: r.trade.proposals, countered: r.trade.countered,
        declined: r.trade.declined, walked: r.trade.walked,
        senseBad: r.trade.senseBad, voice: r.trade.voiceLines },
      personDeaths: r.personDeaths, errors: r.errors }));
  console.log(JSON.stringify({ verdict: out.verdict, gate: out.gate,
    sense: out.sense, guardrails: out.guardrails,
    nationalDelta: out.nationalDelta, pilotDelta: out.pilotDelta,
    pilotExtend: out.pilotExtend, reachReplication: out.reachReplication,
    mechanism: { treatmentMiss: out.mechanism.treatmentMiss,
      treatmentHit: out.mechanism.treatmentHit,
      discordant: out.mechanism.discordant, rest: out.mechanism.rest },
    control: out.control, treatment: out.treatment }, null, 2));
}
module.exports = { classify, pooled, judge, flagsExact, guardrails, band, mechanism };
