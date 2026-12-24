const MG = require('./lib/maybe-gz'); // per-seed evidence may be gzipped in place
// feastgate-analyze-a: paired control vs FEASTGATE variant
// (prereg evidence/2026-12-19/sim-feastgate-a-prereg.md).
// Usage: MODE=w4|nat node scripts/feastgate-analyze-a.js <controlDir>
//   <treatDir> [outJson]  (SEEDS env csv; default pilot 292101-292108)
'use strict';
const fs = require('fs'); const path = require('path');
const { classifyVillage } = require('./fullprice-classify-a');
const { timing } = require('./bundle-classify-a');

function w4GateDayOf(fullpriceDaily) {
  for (const r of (fullpriceDaily || [])) {
    if (!r || r.err) continue;
    if (((r.deed && r.deed.w4) | 0) >= 3) return r.day;
  }
  return null;
}
function natGateDayOf(rows) {
  for (const r of (rows || [])) {
    if (r && (r.rank === 'national' || r.rank === 'global')) return r.day;
  }
  return null;
}
function gateOpenDayOf(mode, fullpriceDaily, rows) {
  return mode === 'nat' ? natGateDayOf(rows) : w4GateDayOf(fullpriceDaily);
}
function summarizeLeg(dir, seeds, mode) {
  const per = {}; let bundleSeeds = 0, wins = 0, natEver = 0, sat = 0,
    lesserSat = 0, fullSat = 0, fullPriced = 0, people = 0, lost = 0,
    starv = 0, exiled = 0, w4f = 0, w5f = 0, buyAtt = 0, buyOk = 0,
    hostAtt = 0, servedComplete = 0, embassyReady = 0, embassyDeliv = 0, lesserPriced = 0, gateViolations = 0,
    gateNever = 0, gateAfterSat = 0, gateOpenNoBundle = 0;
  const days = []; const finalRank = {}; const byCause = {};
  for (const seed of seeds) {
    const bp = JSON.parse(MG.readText(path.join(dir, `sim-feastgate-a-b-bundle-${seed}.json`)));
    const tr = JSON.parse(MG.readText(path.join(dir, `sim-feastgate-a-b-trust-${seed}.json`)));
    const c = tr.census || {}; const rows = bp.daily || [];
    const attempts = bp.attempts || [];
    const bundleDay = (() => {
      for (const r of rows) if (r.feast && r.feast.bundleFlag) return r.day;
      const last = rows[rows.length - 1];
      const e = last && last.feast && (last.feast.feastLog || []).find(f => f.bundle);
      return e ? e.day : null;
    })();
    const bundleEntry = (() => {
      const last = rows[rows.length - 1];
      return last && last.feast ? (last.feast.feastLog || []).find(f => f.bundle) || null : null;
    })();
    const t = timing(rows);
    const fp = classifyVillage(bp.fullpriceDaily || []);
    const w4GateDay = w4GateDayOf(bp.fullpriceDaily || []);
    const natGateDay = natGateDayOf(rows);
    const gateOpenDay = mode ? gateOpenDayOf(mode, bp.fullpriceDaily || [], rows) : null;
    const lesserSatDay = t.satDay != null && t.fullPricedDay == null ? t.satDay : null;
    const causes = (c.deathCensus || {}).byCause || {};
    let seedStarv = 0;
    for (const k of Object.keys(causes)) {
      byCause[k] = (byCause[k] || 0) + causes[k];
      if (/starv|hunger|famine/i.test(k)) seedStarv += causes[k];
    }
    const seedBuyAtt = attempts.filter(a => a.fn === 'feastBundleBuyOut').length;
    const seedBuyOk = attempts.filter(a => a.fn === 'feastBundleBuyOut' && a.ok).length;
    const seedHostAtt = attempts.filter(a => a.fn === 'hostFeast').length;
    const seedServed = attempts.filter(a => a.fn === 'hostFeast' && a.bundleComplete).length;
    const seedEmbReady = rows.some(r => r.capstones && r.capstones.feast_embassy && r.capstones.feast_embassy.ready);
    per[seed] = { bundle: bundleDay != null, bundleDay,
      bundleBuyout: bundleEntry ? !!bundleEntry.buyout : null,
      bundleStage: bundleEntry ? bundleEntry.bundleStage : null,
      buyoutAttempts: seedBuyAtt, buyoutOk: seedBuyOk,
      hostFeastAttempts: seedHostAtt, servedComplete: seedServed,
      embassyReady: seedEmbReady, delivered: fp.delivered,
      nationalDay: t.nationalRankDay, lesserPricedDay: t.lesserPricedDay,
      fullPricedDay: t.fullPricedDay, satDay: t.satDay, lesserSatDay,
      fullpriceVerdict: fp.verdict, finalRank: (rows[rows.length - 1] || {}).rank,
      day: c.day, popAlive: c.popAlive, deaths: (c.deathCensus || {}).deaths ?? null,
      byCause: causes, starvationDeaths: seedStarv, won: !!c.won,
      teleOnly: (c.deathCensus || {}).teleOnly, booksClose: (c.deathCensus || {}).booksClose,
      fightsByWave: tr.fightsByWave || {}, envFEASTVERB: (bp.envState || {}).FEASTVERB ?? null,
      envFEASTTIMING: (bp.envState || {}).FEASTTIMING ?? null,
      envFEASTGATE: (bp.envState || {}).FEASTGATE ?? null,
      w4GateDay, natGateDay, gateOpenDay,
      gateAfterSat: (gateOpenDay != null && t.satDay != null && gateOpenDay > t.satDay),
      gateNever: mode ? gateOpenDay == null : null,
      gateOpenNoBundle: (mode ? (gateOpenDay != null && bundleDay == null) : null),
      gateViolation: (mode ? (bundleDay != null && (gateOpenDay == null || bundleDay < gateOpenDay)) : false),
      rows: rows.length };
    if (bundleDay != null) bundleSeeds++;
    if (c.won) wins++;
    if (t.nationalRankDay != null) natEver++;
    if (t.satDay != null) sat++;
    if (lesserSatDay != null) lesserSat++;
    if (fp.verdict === 'priced-full-sat') fullSat++;
    if (t.fullPricedDay != null) fullPriced++;
    people += c.popAlive || 0; lost += (c.deathCensus || {}).deaths || 0;
    starv += seedStarv;
    if (rows.some(r => r.exiled)) exiled++;
    days.push(c.day || 0);
    const fr = (rows[rows.length - 1] || {}).rank; finalRank[fr] = (finalRank[fr] || 0) + 1;
    w4f += (tr.fightsByWave || {})['4'] || 0; w5f += (tr.fightsByWave || {})['5'] || 0;
    buyAtt += seedBuyAtt; buyOk += seedBuyOk; hostAtt += seedHostAtt;
    servedComplete += seedServed;
    if (seedEmbReady) embassyReady++;
    if (fp.delivered && fp.delivered.kind === 'feast_embassy') embassyDeliv++;
    if (t.lesserPricedDay != null) lesserPriced++;
    if (per[seed].gateViolation) gateViolations++;
    if (per[seed].gateNever) gateNever++;
    if (per[seed].gateAfterSat) gateAfterSat++;
    if (per[seed].gateOpenNoBundle) gateOpenNoBundle++;
  }
  days.sort((a, b) => a - b);
  const medianDay = days.length ? (days.length % 2 ? days[(days.length - 1) / 2]
    : (days[days.length / 2 - 1] + days[days.length / 2]) / 2) : null;
  return { per, bundleSeeds, wins, nationalEver: natEver, sat, lesserSat,
    fullSat, fullPriced, peopleLiving: people, lost, starvationDeaths: starv,
    exiled, wave4Fights: w4f, wave5Fights: w5f, medianDay, days, finalRank,
    byCause, buyoutAttempts: buyAtt, buyoutOk: buyOk, hostFeastAttempts: hostAtt,
    servedComplete, embassyReady, embassyDelivered: embassyDeliv, lesserPriced, gateViolations,
    gateNever, gateAfterSat, gateOpenNoBundle, mode: mode || null };
}

function judge(control, treat, n) {
  const delta = treat.bundleSeeds - control.bundleSeeds;
  const guard = {
    wins: treat.wins >= control.wins - 1,
    national: treat.nationalEver >= control.nationalEver - 1,
    sat: treat.sat >= control.sat - 1,
    starvation: treat.starvationDeaths <= control.starvationDeaths + 2,
    people: treat.peopleLiving >= 0.9 * control.peopleLiving,
  };
  const guardPass = Object.values(guard).every(Boolean);
  const bar = n <= 8 ? { treatMin: 5, deltaMin: 4 } : { treatMin: 10, deltaMin: 8 };
  const primary = treat.bundleSeeds >= bar.treatMin && delta >= bar.deltaMin;
  const nearMiss = n <= 8 && guardPass &&
    ((treat.bundleSeeds >= 3 && treat.bundleSeeds <= 4) || delta === 3);
  return { delta, guard, guardPass, bar, primary,
    verdict: primary && guardPass && !(treat.gateViolations > 0) ? 'GO' : (nearMiss && !(treat.gateViolations > 0) ? 'NEAR-MISS' : 'NO-GO') };
}

if (require.main === module) {
  const seeds = process.env.SEEDS ? process.env.SEEDS.split(',').map(Number)
    : [292101, 292102, 292103, 292104, 292105, 292106, 292107, 292108];
  const mode = process.env.MODE;
  if (mode !== 'w4' && mode !== 'nat') throw new Error('MODE=w4|nat required');
  const control = summarizeLeg(process.argv[2], seeds, null);
  const treat = summarizeLeg(process.argv[3], seeds, mode);
  const out = { seeds, mode, control, treatment: treat, judge: judge(control, treat, seeds.length) };
  console.log(JSON.stringify(out, null, 1));
  if (process.argv[4]) fs.writeFileSync(process.argv[4], JSON.stringify(out, null, 1));
}
module.exports = { summarizeLeg, judge, gateOpenDayOf, w4GateDayOf, natGateDayOf };
