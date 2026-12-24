// analyze-askwarm-b.js — ask-at-warm + lead-restraint
// verdicts (arm sim-askwarm-b). Bars frozen in
// evidence/2026-12-18/sim-askwarm-b-prereg.md: 4 legs
// (control/a/b/ab) vs one shared baseline, per-variant
// primary + guardrails. Usage:
// node scripts/analyze-askwarm-b.js [seedsCsv] [outJson]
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
      if (lastArrivedDay != null && e.day - lastArrivedDay < 2) {
        // continuation attempts are not arrived trips; two
        // arrived trips <7d apart is spam.
        cwSenseBad++; cwNotes.push('arrived spacing ' + e.id + ' d' + e.day);
      }
      lastArrivedDay = e.day;
    }
  }
  const arrivedTrips = cwLog.filter(e => e.arrived).length;
  const restraintLeg = j.leg === 'b' || j.leg === 'ab';
  const capArrived = restraintLeg ? 12 : 6;
  const capAttempts = restraintLeg ? 24 : 12;
  const capGift = restraintLeg ? 4800 : 2400;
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
    if (lastDay != null && p.day - lastDay < 7) { senseBad++; senseNotes.push('throttle ' + p.id + ' d' + p.day); }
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
    if (p.askAtWarm && !(j.leg === 'a' || j.leg === 'ab')) {
      senseBad++; senseNotes.push('askAtWarm in wrong leg ' + p.id + ' d' + p.day);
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
    if (!((e.leadLinks || 0) >= 2 || e.courted || e.warm)) {
      lrSenseBad++; lrNotes.push('restraint no term ' + e.villageId);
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
    askAtWarmProposals: log.filter(p2 => p2.askAtWarm).length,
    restraintDeclines: lrLog.length, lrSenseBad, lrNotes, lrLog,
    declineLines: (j.says || []).filter(s2 => /idea is set aside/.test(s2.line)),
  };
  return r;
}

function flagsExact(rows, leg) {
  return rows.every(r => {
    const f = r.flags; if (!f) return false;
    return f.tradepeer === '1' && f.chartercourt === '1' &&
      f.courtwarm === '1' && f.opinionwarm === '1' &&
      f.askatwarm === ((leg === 'a' || leg === 'ab') ? '1' : null) &&
      f.leadrestraint === ((leg === 'b' || leg === 'ab') ? '1' : null) &&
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
    'restraintDeclines','lrSenseBad'])
    t[k] = rows.reduce((sum, r) => sum + (r.trade[k] || 0), 0);
  t.owTemplates = [...new Set(rows.flatMap(r => r.trade.owTemplates || []))];
  t.owTemplateCount = t.owTemplates.length;
  t.seedsBond1 = rows.filter(r => r.trade.maxBonds >= 1).length;
  t.seedsBond3 = rows.filter(r => r.trade.maxBonds >= 3).length;
  t.seedsSeasoned1 = rows.filter(r => r.trade.maxSeasoned >= 1).length;
  t.seedsSeasoned2 = rows.filter(r => r.trade.maxSeasoned >= 2).length;
  t.maxBondsList = rows.map(r => r.trade.maxBonds);
  t.maxSeasonedList = rows.map(r => r.trade.maxSeasoned);
  t.seedsReach1 = rows.filter(r => r.trade.reach >= 1).length;
  t.reachList = rows.map(r => r.trade.reach);
  p.trade = t;
  p.peoplePerRun = rows.length ? +(p.personDeaths / rows.length).toFixed(3) : null;
  return p;
}
function guardrails(c, t) {
  return t.national >= c.national - 1 && t.wins >= c.wins - 1 &&
    t.sat >= c.sat - 1 && t.fullEver >= c.fullEver - 1 &&
    t.wave5 >= c.wave5 - 1 && t.lost <= c.lost + 1 &&
    t.medianGameDays >= c.medianGameDays - 5 &&
    t.personDeaths <= Math.max(Math.ceil(c.personDeaths * 1.10),
      c.personDeaths + 5);
}
function primaryFor(leg, c, t, n) {
  if (leg === 'a') {
    return n === 8
      ? t.trade.seedsBond1 >= 5 && t.trade.seedsBond1 >= c.trade.seedsBond1 + 2 &&
        t.trade.bondsFormed >= c.trade.bondsFormed + 2
      : t.trade.seedsBond1 >= 10 && t.trade.seedsBond1 >= c.trade.seedsBond1 + 4 &&
        t.trade.bondsFormed >= c.trade.bondsFormed + 4;
  }
  return n === 8
    ? t.trade.seedsSeasoned2 >= 3 && t.trade.seedsSeasoned2 >= c.trade.seedsSeasoned2 + 3
    : t.trade.seedsSeasoned2 >= 5 && t.trade.seedsSeasoned2 >= c.trade.seedsSeasoned2 + 4;
}
function judgeLeg(control, rows, leg, n) {
  const c = pooled(control, 'control'), t = pooled(rows, leg);
  const gate = c.errors === 0 && t.errors === 0 && c.flagsOk && t.flagsOk &&
    c.residual === 0 && t.residual === 0 && c.n === n && t.n === n;
  const sense = t.trade.senseBad === 0 && c.trade.senseBad === 0 &&
    t.trade.voiceBad === 0 && c.trade.voiceBad === 0 &&
    t.trade.cwSenseBad === 0 && c.trade.cwSenseBad === 0 &&
    t.trade.lrSenseBad === 0 && c.trade.lrSenseBad === 0 &&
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
  for (const leg of ['a','b','ab'])
    if (legs[leg]) out[leg] = judgeLeg(legs.control, legs[leg], leg, n);
  return out;
}
function selftest() {
  const assert = require('assert');
  let n = 0; const ok = (name, f) => { f(); n++; console.log('ok ' + n + ' - ' + name); };
  const flags = leg => ({ tradepeer: '1', chartercourt: '1', courtwarm: '1',
    opinionwarm: '1',
    askatwarm: (leg === 'a' || leg === 'ab') ? '1' : null,
    leadrestraint: (leg === 'b' || leg === 'ab') ? '1' : null,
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
      trade: { bonds, seasoned, chartered: 0,
        charterReady: false, eligible: [], rank: 'regional',
        villages: bonds ? [{ id: 'alpha', opinion: 12, known: true, linked: false }] : [],
        bondList: Array.from({ length: bonds }, (_, i) => ({ other: 'v' + i, day: 40 + i })) } }],
    ctx: { tradePeerLog: [], courtWarmLog: [], leadRestraintLog: [] },
    calls: { proposeTrade: [] }, says: [], deaths: [],
    instrumentErrors: [], unlockBeats: [{ wave: 5, day: 80 }],
  }, over || {});
  ok('classify bonds/seasoned', () => {
    const r = classify(rec('ab', 2, 2));
    assert.strictEqual(r.trade.maxBonds, 2);
    assert.strictEqual(r.trade.maxSeasoned, 2);
    assert.strictEqual(r.trade.senseBad, 0);
  });
  ok('broken: opinion<10 proposal caught', () => {
    const j = rec('a', 0, 0);
    j.ctx.tradePeerLog = [{ day: 12, id: 'x', opinion: 9, outcome: 'link',
      early: true, leadLinks: 0, askAtWarm: true, courted: true, rank: 'village' }];
    assert.ok(classify(j).trade.senseBad >= 1);
  });
  ok('broken: askAtWarm non-courted caught, courted passes', () => {
    const mk = courted => { const j = rec('a', 0, 0);
      j.ctx.tradePeerLog = [{ day: 12, id: 'x', opinion: 11, outcome: 'link',
        early: true, leadLinks: 1, askAtWarm: true, courted, rank: 'village' }];
      return classify(j).trade.senseBad; };
    assert.ok(mk(false) >= 1); assert.strictEqual(mk(true), 0);
  });
  ok('broken: restraint on unknown fire caught', () => {
    const j = rec('b', 0, 0);
    j.ctx.leadRestraintLog = [{ day: 12, villageId: 'x', known: false,
      bonds: 0, leadLinks: 2, courted: false, warm: false }];
    assert.ok(classify(j).trade.lrSenseBad >= 1);
    const j2 = rec('b', 0, 0);
    j2.ctx.leadRestraintLog = [{ day: 12, villageId: 'x', known: true,
      bonds: 0, leadLinks: 2, courted: false, warm: false }];
    assert.strictEqual(classify(j2).trade.lrSenseBad, 0);
  });
  ok('broken: cap breach caught per leg', () => {
    const trips = k => Array.from({ length: k }, (_, i) => ({ day: 4 + i * 2,
      id: 'v' + i, opinionBefore: 0, opinionAfter: 2, arrived: true,
      giftKcal: 0, studied: false }));
    const ja = rec('a', 0, 0); ja.ctx.courtWarmLog = trips(7);
    assert.ok(classify(ja).trade.cwSenseBad >= 1); // a cap 6
    const jb = rec('b', 0, 0); jb.ctx.courtWarmLog = trips(12);
    assert.strictEqual(classify(jb).trade.cwSenseBad, 0); // b cap 12
    const jb2 = rec('b', 0, 0); jb2.ctx.courtWarmLog = trips(13);
    assert.ok(classify(jb2).trade.cwSenseBad >= 1);
  });
  ok('judge: AB GO shape, off-vs-off NO-GO', () => {
    const c = Array.from({ length: 8 }, () => classify(rec('control', 0, 0)));
    const ab = Array.from({ length: 8 }, (_, i) =>
      classify(rec('ab', i < 4 ? 2 : 0, i < 4 ? 2 : 0)));
    const v = judge({ control: c, ab }, 8).ab;
    assert.strictEqual(v.primary, true);
    assert.strictEqual(v.verdict, 'GO', JSON.stringify(
      { gate: v.gate, sense: v.sense, guard: v.guardrails }));
    const same = judge({ control: c, ab: c.map(r =>
      Object.assign({}, r, { leg: 'ab' })) }, 8).ab;
    assert.strictEqual(same.verdict, 'NO-GO');
  });
  ok('judge: A primary bond bar', () => {
    const c = Array.from({ length: 8 }, (_, i) =>
      classify(rec('control', i < 2 ? 1 : 0, 0)));
    const a = Array.from({ length: 8 }, (_, i) =>
      classify(rec('a', i < 6 ? 1 : 0, 0)));
    assert.strictEqual(judge({ control: c, a }, 8).a.primary, true);
    const a2 = Array.from({ length: 8 }, (_, i) =>
      classify(rec('a', i < 4 ? 1 : 0, 0)));
    assert.strictEqual(judge({ control: c, a: a2 }, 8).a.primary, false);
  });
  ok('broken: guardrail breach binds', () => {
    const c = Array.from({ length: 8 }, () => classify(rec('control', 0, 0)));
    const ab = Array.from({ length: 8 }, (_, i) => {
      const j = rec('ab', i < 4 ? 2 : 0, i < 4 ? 2 : 0);
      j.won = false; j.sitAttempts = []; j.daily[0].nationalLive = false;
      return classify(j);
    });
    const v = judge({ control: c, ab }, 8).ab;
    assert.strictEqual(v.guardrails, false);
    assert.strictEqual(v.pilotExtend, false);
  });
  console.log('SELFTEST PASS ' + n + '/' + n);
}
if (require.main === module) {
  if (process.argv[2] === '--selftest') { selftest(); process.exit(0); }
  const seeds = (process.argv[2] || '').split(',').map(Number).filter(Boolean);
  const dir = path.join(__dirname, '..', 'evidence', '2026-12-18',
    'perseed-askwarm-b');
  const load = leg => seeds.map(seed => classify(JSON.parse(
    MG.readText(path.join(dir, 'askwarm-b-' + leg + '-s' + seed + '.json')))));
  const legs = { control: load('control'), a: load('a'), b: load('b'), ab: load('ab') };
  const verdicts = judge(legs, seeds.length);
  const out = { seeds, legs, verdicts };
  if (process.argv[3]) fs.writeFileSync(process.argv[3],
    JSON.stringify(out, null, 2) + '\n');
  for (const leg of ['control','a','b','ab']) {
    const p = pooled(legs[leg], leg);
    console.log(JSON.stringify({ leg, n: p.n, national: p.national,
      sat: p.sat, full: p.fullEver, wins: p.wins, wave4: p.wave4,
      wave5: p.wave5, median: p.medianGameDays, lost: p.lost,
      people: p.personDeaths, errors: p.errors, residual: p.residual,
      flagsOk: p.flagsOk, trade: p.trade }));
  }
  for (const leg of ['a','b','ab']) {
    const v = verdicts[leg];
    console.log(JSON.stringify({ leg, verdict: v.verdict, gate: v.gate,
      sense: v.sense, guardrails: v.guardrails, primary: v.primary,
      pilotExtend: v.pilotExtend }));
  }
}
module.exports = { classify, pooled, judge, judgeLeg, flagsExact, guardrails, primaryFor };
