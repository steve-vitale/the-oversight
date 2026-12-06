// journey-scale-r337-analyze.js — paired verdict vs frozen
// prereg bars (Lane A scale r337). Reads
// perseed-journey-scale-r337-{off,on}/r337-s*.json.
// Usage: node scripts/journey-scale-r337-analyze.js [seedsCsv]
// Writes evidence/2026-12-06/journey-scale-r337-summary.json
// (or -pilot-summary.json when <=4 seeds).
'use strict';
const path = require('path');
const fs = require('fs');
const SEEDS = [175101, 175102, 175103, 175104, 175105, 175106, 175107, 175108];
const BOND_WORDS = { 0: /\b(0|zero|none|no) of (the )?three\b/i,
  1: /\b(1|one) of (the )?three\b/i, 2: /\b(2|two) of (the )?three\b/i };

function classifySeed(j) {
  const daily = j.daily || [];
  const charterRows = daily.filter(d => d && d.charter);
  const maxBonds = charterRows.length
    ? Math.max.apply(null, charterRows.map(d => d.charter.tradeBonds | 0)) : null;
  const capBonds = daily.length
    ? Math.max.apply(null, daily.map(d => (d.cap && d.cap.tradeActive) | 0)) : null;
  const charterReadyDays = charterRows.filter(d => d.charter.charterReady).length;
  const nationalShape = (charterRows.find(d => d.charter.nationalShape) || {}).charter
    ? charterRows.find(d => d.charter.nationalShape).charter.nationalShape : null;
  const eligibleDays = charterRows.filter(d =>
    ['regional', 'national', 'global'].includes(d.charter.rank) &&
    (d.charter.tradeBonds | 0) < 3 &&
    (d.charter.eligible || []).length >= 1 &&
    !d.charter.capstoneDelivered).length;
  const proposals = ((j.calls || {}).proposeTrade || []).map(c => ({
    day: c.day, target: c.args && c.args[0],
    ret: c.ret && typeof c.ret === 'object' ? 'link' : c.ret,
    threw: c.threw || null }));
  const counters = ((j.calls || {}).answerCounter || []).length;
  const voice = j.charterVoice || [];
  const untruthful = voice.filter(v => {
    const nameOk = (v.eligibleNames || []).some(n => n && v.line.includes(n));
    const bondRe = BOND_WORDS[v.bonds];
    const bondOk = bondRe ? bondRe.test(v.line) : false;
    const clauseOk = /no mutual defense/i.test(v.line) && /1,000/.test(v.line);
    return !(nameOk && bondOk && clauseOk);
  }).map(v => ({ day: v.day, line: v.line, bonds: v.bonds, eligibleNames: v.eligibleNames }));
  const nationalEver = daily.some(d => d.nationalLive ||
    d.scaleRank === 'national' || d.scaleRank === 'global');
  const regionalEver = daily.some(d =>
    ['regional', 'national', 'global'].includes(d.scaleRank));
  const seatKind = (j.ctx && j.ctx.sitverbSeatKind) || null;
  const deaths = j.deaths || [];
  const residual = (!daily.length || !charterRows.length ||
    !(j.calls && Array.isArray(j.calls.proposeTrade))) ? 1 : 0;
  return { seed: j.seed, arm: j.arm, gameDays: j.gameDays,
    endReason: j.endReason, won: !!j.won, villageLost: !!j.villageLost,
    maxWave: j.maxWave, nationalEver, regionalEver, nationalShape,
    seatKind, maxBonds, capBonds, charterReadyDays, eligibleDays,
    proposals, proposalCount: proposals.length,
    formed: proposals.filter(p => p.ret === 'link').length,
    countered: proposals.filter(p => p.ret === 'counter').length,
    declined: proposals.filter(p => p.ret == null).length,
    counterAnswers: counters,
    voiceCount: voice.length, voiceDays: voice.map(v => v.day),
    untruthful, deaths: deaths.length,
    vpDeaths: deaths.filter(d => d.kind === 'villager' || d.kind === 'person').length,
    starv: deaths.filter(d => (d.kind === 'villager' || d.kind === 'person') &&
      /starv/i.test(String(d.cause || ''))).length,
    errors: (j.instrumentErrors || []).length, residual,
    censusRows: daily.length };
}

function summarize(rows) {
  const n = rows.length;
  return { n,
    seedsWithBond: rows.filter(r => (r.maxBonds | 0) >= 1).length,
    seeds3Bonds: rows.filter(r => (r.maxBonds | 0) >= 3).length,
    charterReadySeeds: rows.filter(r => r.charterReadyDays > 0).length,
    nationalTradeSeeds: rows.filter(r => r.nationalShape === 'trade').length,
    proposals: rows.reduce((t, r) => t + r.proposalCount, 0),
    formed: rows.reduce((t, r) => t + r.formed, 0),
    countered: rows.reduce((t, r) => t + r.countered, 0),
    declined: rows.reduce((t, r) => t + r.declined, 0),
    wins: rows.filter(r => r.won).length,
    national: rows.filter(r => r.nationalEver).length,
    regional: rows.filter(r => r.regionalEver).length,
    villageLost: rows.filter(r => r.villageLost).length,
    voiceLines: rows.reduce((t, r) => t + r.voiceCount, 0),
    voiceSeeds: rows.filter(r => r.voiceCount > 0).length,
    eligibleSeeds: rows.filter(r => r.eligibleDays > 0).length,
    untruthful: rows.reduce((t, r) => t + r.untruthful.length, 0),
    errors: rows.reduce((t, r) => t + r.errors, 0),
    residual: rows.reduce((t, r) => t + r.residual, 0),
    vpDeaths: rows.reduce((t, r) => t + r.vpDeaths, 0),
    starv: rows.reduce((t, r) => t + r.starv, 0) };
}

function verdict(offRows, onRows) {
  const off = summarize(offRows), on = summarize(onRows);
  const full = offRows.length >= 8 && onRows.length >= 8;
  const gate = off.errors + on.errors === 0 &&
    off.residual + on.residual === 0 &&
    offRows.concat(onRows).every(r => r.censusRows > 0);
  const primaryClauses = {
    onSeedsWithBondGte3: on.seedsWithBond >= 3,
    onBeatsOff: on.seedsWithBond > off.seedsWithBond,
    deepRoad: on.seeds3Bonds >= 1 || on.charterReadySeeds >= 1 ||
      on.nationalTradeSeeds >= 1 };
  const primary = full && primaryClauses.onSeedsWithBondGte3 &&
    primaryClauses.onBeatsOff && primaryClauses.deepRoad;
  const pooledEligible = off.eligibleSeeds + on.eligibleSeeds;
  const pooledVoiceSeeds = offRows.concat(onRows)
    .filter(r => r.eligibleDays > 0 && r.voiceCount > 0).length;
  const voice = pooledEligible > 0 &&
    pooledVoiceSeeds >= Math.ceil(pooledEligible / 2) &&
    off.untruthful + on.untruthful === 0;
  const guardrail = on.wins >= off.wins - 2 && on.national >= off.national - 2;
  return { off, on, full, gate, primaryClauses, primary,
    pooledEligible, pooledVoiceSeeds, voice, guardrail,
    go: gate && primary && voice && guardrail };
}

if (require.main === module) {
  const seeds = process.argv[2] ? process.argv[2].split(',').map(Number) : SEEDS;
  const base = path.join(__dirname, '..', 'evidence', '2026-12-06');
  const load = arm => seeds.map(seed => classifySeed(JSON.parse(
    fs.readFileSync(path.join(base, 'perseed-journey-scale-r337-' + arm,
      'r337-s' + seed + '.json'), 'utf8'))));
  const offRows = load('off'), onRows = load('on');
  const v = verdict(offRows, onRows);
  const outName = seeds.length <= 4
    ? 'journey-scale-r337-pilot-summary.json'
    : 'journey-scale-r337-summary.json';
  fs.writeFileSync(path.join(base, outName),
    JSON.stringify({ verdict: v, offRows, onRows }, null, 2) + '\n');
  console.log(JSON.stringify(v, null, 2));
  for (const r of offRows.concat(onRows))
    console.log(r.arm, r.seed, 'days', r.gameDays, r.endReason,
      'won', r.won, 'nat', r.nationalEver, r.nationalShape,
      'bonds', r.maxBonds, 'readyDays', r.charterReadyDays,
      'eligDays', r.eligibleDays, 'prop', r.proposalCount,
      '(f' + r.formed + '/c' + r.countered + '/d' + r.declined + ')',
      'voice', r.voiceCount, 'untruth', r.untruthful.length,
      'seat', r.seatKind, 'err', r.errors, 'res', r.residual);
  process.exit(v.gate ? 0 : 1);
}
module.exports = { classifySeed, summarize, verdict, SEEDS };
