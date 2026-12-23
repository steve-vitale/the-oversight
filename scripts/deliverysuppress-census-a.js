// sim-deliverysuppress-a census: early capstone-delivery suppression.
// Reads ONLY committed feastverb/feasttiming corpora. No sims, no src.
// Usage: node scripts/deliverysuppress-census-a.js [--json out.json]
'use strict';
const fs = require('fs');
const path = require('path');

const CORPORA = [
  { name: 'feastverb', dir: 'evidence/2026-12-19/sim-feastverb-a-corpus', seeds: [285101,285102,285103,285104,285105,285106,285107,285108] },
  { name: 'feasttiming', dir: 'evidence/2026-12-19/sim-feasttiming-a-corpus', seeds: [288101,288102,288103,288104,288105,288106,288107,288108] },
];

// Raw corpus files were gzipped in place (f1871449bf): read name or name.gz.
const GZ = require('./lib/maybe-gz');
function readJson(p) { try { return p ? GZ.readJson(p) : null; } catch (e) { return null; } }
function findFile(dir, kind, seed, ext) {
  const suf = `-${kind}-${seed}.${ext}`;
  return GZ.findPlain(dir, suf);
}
function rate(n, days) { return days > 0 ? +(n * 10 / days).toFixed(2) : null; }
function rowAt(rows, day) { // last row with row.day <= day
  let best = null;
  for (const r of rows || []) if (r.day <= day && (!best || r.day >= best.day)) best = r;
  return best;
}
function fightSplit(fights, anchor, endDay) {
  const pre = fights.filter(f => f.day < anchor);
  const post = fights.filter(f => f.day >= anchor);
  const byWave = (arr) => { const o = {}; for (const f of arr) o[f.wave] = (o[f.wave] || 0) + 1; return o; };
  return {
    preN: pre.length, postN: post.length,
    prePer10: rate(pre.length, Math.max(1, anchor - 1)),
    postPer10: rate(post.length, Math.max(1, endDay - anchor + 1)),
    preW34: pre.filter(f => f.wave >= 3).length, postW34: post.filter(f => f.wave >= 3).length,
    preW4: pre.filter(f => f.wave >= 4).length, postW4: post.filter(f => f.wave >= 4).length,
    preByWave: byWave(pre), postByWave: byWave(post),
    postDays: post.map(f => f.day),
  };
}

function censusSeed(corpus, leg, seed) {
  const dir = path.join(corpus.dir, leg);
  const bundle = readJson(findFile(dir, 'bundle', seed, 'json'));
  const regional = readJson(findFile(dir, 'regional', seed, 'json'));
  const traderoad = readJson(findFile(dir, 'traderoad', seed, 'json'));
  const lePath = findFile(dir, 'ladderevents', seed, 'txt');
  const leText = lePath ? GZ.readText(lePath) : '';
  const daily = (bundle && bundle.daily) || [];
  const fp = (bundle && bundle.fullpriceDaily) || [];
  const attempts = (bundle && bundle.attempts) || [];
  const endDay = daily.length ? daily[daily.length - 1].day : null;
  const assembly = attempts.find(a => a.ok && (a.fn === 'feastBundleBuyOut' || (a.fn === 'hostFeast' && a.bundleComplete)));
  const delivery = attempts.find(a => a.ok && a.fn === 'ladderDeliverCapstone');
  const deliveredRow = daily.find(r => r.delivered);
  const deliveryDay = delivery ? delivery.day : (deliveredRow ? (deliveredRow.deliveredDay || deliveredRow.day) : null);
  const deliveryKind = delivery ? delivery.arg : (deliveredRow ? deliveredRow.delivered : null);
  const wild = ((traderoad && traderoad.wildFights) || []).map(f => ({ day: f.day, wave: f.wave, cls: f.cls, outcome: f.outcome }));
  const scholarFights = [];
  for (const line of leText.split('\n')) {
    const m = line.match(/^d(\d+) FIGHT (\S+) wave=(\d+)/);
    if (m) scholarFights.push({ day: +m[1], mid: m[2], wave: +m[3] });
  }
  const natRow = daily.find(r => r.rank === 'national' || r.rank === 'global');
  const fpDel = deliveryDay != null ? rowAt(fp, deliveryDay) : null;
  const fpEnd = fp.length ? fp[fp.length - 1] : null;
  const reg = (regional && regional.daily) || [];
  const regDel = deliveryDay != null ? rowAt(reg, deliveryDay) : null;
  const regEnd = reg.length ? reg[reg.length - 1] : null;
  // +4 stage-hold test: after assembly, any day counted-bonus < 40 while stage 3
  let bbHoldDays = 0, bbMinCountedMinusBonus = null, stageAtAssembly = null;
  if (assembly) {
    const rA = rowAt(fp, assembly.day);
    stageAtAssembly = rA && rA.ladder ? rA.ladder.stage : null;
    for (const r of fp) {
      if (r.day < assembly.day || !r.ladder) continue;
      const bb = (r.ladder.detail && r.ladder.detail.bundleBonus) || 0;
      const minus = r.ladder.counted - bb;
      if (bbMinCountedMinusBonus == null || minus < bbMinCountedMinusBonus) bbMinCountedMinusBonus = minus;
      if (r.ladder.stage >= 3 && minus < 40) bbHoldDays++;
    }
  }
  const pantryAt = (day) => { const r = rowAt(daily, day); return r && r.feast ? r.feast.pantryKcal : null; };
  const tePath = findFile(dir, 'trustevents', seed, 'txt');
  const teText = tePath ? GZ.readText(tePath) : '';
  const tendedDays = [];
  for (const line of teText.split('\n')) {
    const m = line.match(/^d(\d+) .*\[tended\]/);
    if (m) tendedDays.push(+m[1]);
  }
  const charterEnd = daily.length ? daily[daily.length - 1].charter : null;
  return {
    corpus: corpus.name, leg, seed, endDay,
    assemblyDay: assembly ? assembly.day : null,
    assemblyKind: assembly ? assembly.fn : null,
    assemblySpent: assembly ? (assembly.spent || null) : null,
    deliveryDay, deliveryKind,
    rankAtDelivery: fpDel ? fpDel.rank : null,
    nationalDay: natRow ? natRow.day : null,
    finalRank: daily.length ? daily[daily.length - 1].rank : null,
    won: daily.some(r => r.won), sat: daily.some(r => r.tableDone),
    popEnd: daily.length ? daily[daily.length - 1].popAlive : null,
    tableWaitingDays: fp.filter(r => r.tableWaiting).length,
    tableWaitingBeforeDelivery: deliveryDay == null ? null : fp.filter(r => r.tableWaiting && r.day < deliveryDay).length,
    deedAtDelivery: fpDel && fpDel.deed ? { w1: fpDel.deed.w1, w2: fpDel.deed.w2, w3: fpDel.deed.w3, w4: fpDel.deed.w4, w5: fpDel.deed.w5, crises: fpDel.deed.crisesN, contests: fpDel.deed.contestsN } : null,
    deedEnd: fpEnd && fpEnd.deed ? { w1: fpEnd.deed.w1, w2: fpEnd.deed.w2, w3: fpEnd.deed.w3, w4: fpEnd.deed.w4, w5: fpEnd.deed.w5, crises: fpEnd.deed.crisesN, contests: fpEnd.deed.contestsN } : null,
    unlockedWaveAtDelivery: fpDel ? fpDel.unlockedWaveDerived : null,
    unlockedWaveEnd: fpEnd ? fpEnd.unlockedWaveDerived : null,
    linksAtDelivery: regDel ? regDel.activeLinks : null,
    linksEnd: regEnd ? regEnd.activeLinks : null,
    linksMax: reg.length ? Math.max(...reg.map(r => r.activeLinks || 0)) : null,
    proposeCallsEnd: regEnd ? regEnd.proposeCalls : null,
    proposeCallsAtDelivery: regDel ? regDel.proposeCalls : null,
    stageAtAssembly, bbHoldDays, bbMinCountedMinusBonus,
    pantryAssembly: assembly ? pantryAt(assembly.day) : null,
    pantryEnd: daily.length && daily[daily.length - 1].feast ? daily[daily.length - 1].feast.pantryKcal : null,
    tendedDays,
    leadSeasonedEnd: charterEnd ? charterEnd.leadSeasoned : null,
    linkTrustEnd: regEnd && regEnd.links ? regEnd.links.map(l => l.trust) : null,
    wild, scholarFights,
  };
}

// Dominant-mechanism classification for a treatment seed, paired control.
// A = mercy/tableActive family. Rules frozen in prereg; thresholds here
// operationalize them and are exercised by the proof test fixtures.
function classify(t, c) {
  if (!t || t.deliveryDay == null) return { cls: 'unclassified', why: 'no delivery in corpus' };
  const anchor = t.deliveryDay;
  const tw = fightSplit(t.wild, anchor, t.endDay);
  const cw = c ? fightSplit(c.wild, anchor, c.endDay) : null;
  const ts = fightSplit(t.scholarFights, anchor, t.endDay);
  const cs = c ? fightSplit(c.scholarFights, anchor, c.endDay) : null;
  const wildCollapse = tw.postPer10 != null && cw && cw.postPer10 > 0 && tw.postPer10 <= 0.5 * cw.postPer10;
  const deedStall = t.deedAtDelivery && t.deedEnd &&
    (t.deedEnd.w4 - t.deedAtDelivery.w4) <= 1 && t.deedAtDelivery.w4 < 3;
  const crisesStall = t.deedAtDelivery && t.deedEnd &&
    (t.deedEnd.crises - t.deedAtDelivery.crises) === 0 && t.deedAtDelivery.crises < 3;
  const climbStall = t.nationalDay == null || t.nationalDay > anchor + 45;
  const noSuppression = !wildCollapse && !deedStall && !climbStall;
  let cls, why;
  if (noSuppression) { cls = 'no-suppression-observed'; why = 'wild rate, deeds and climb all kept pace post-delivery'; }
  else if (wildCollapse && deedStall) { cls = 'A1+A4'; why = 'ambient wild-fight rate collapsed vs paired control post-delivery and w4 deed stalled (mercy readers + secondary veteran/wave stall)'; }
  else if (wildCollapse) { cls = 'A1'; why = 'ambient wild-fight rate collapsed vs paired control post-delivery'; }
  else if (deedStall || crisesStall) { cls = 'A4'; why = 'deed/crises stall post-delivery without wild-rate collapse vs control'; }
  else { cls = 'other'; why = 'climb stall only; no fight/deed signature'; }
  return { cls, why, tw, cw, ts, cs, wildCollapse, deedStall, crisesStall, climbStall };
}

function run() {
  const out = { rows: [], totals: {} };
  for (const corpus of CORPORA) {
    for (const seed of corpus.seeds) {
      const t = censusSeed(corpus, 'treatment', seed);
      const c = censusSeed(corpus, 'control', seed);
      const cl = classify(t, c);
      const cOwn = c.deliveryDay != null ? classify(c, null) : null;
      out.rows.push({ corpus: corpus.name, seed, treatment: strip(t), control: strip(c), classify: cl, controlOwnAnchor: cOwn });
    }
  }
  const stripFights = (r) => r;
  function strip(x) { const y = Object.assign({}, x); delete y.wild; delete y.scholarFights; y.wildN = x.wild.length; y.scholarN = x.scholarFights.length; return y; }
  for (const r of out.rows) {
    const a = r.treatment.deliveryDay;
    r.tendedPost = {
      treatment: r.treatment.tendedDays.filter(d => d >= a).length,
      control: r.control.tendedDays.filter(d => d >= a).length,
    };
    delete r.treatment.tendedDays; delete r.control.tendedDays;
  }
  const classes = {};
  for (const r of out.rows) classes[r.classify.cls] = (classes[r.classify.cls] || 0) + 1;
  const sum = (f) => out.rows.reduce((s, r) => s + f(r), 0);
  out.totals = {
    treatmentSeeds: out.rows.length, classes,
    aFamily: sum(r => /^A/.test(r.classify.cls) ? 1 : 0),
    preIdenticalSeeds: sum(r => (r.classify.tw.preN === r.classify.cw.preN && r.classify.ts.preN === r.classify.cs.preN) ? 1 : 0),
    postWildT: sum(r => r.classify.tw.postN), postWildC: sum(r => r.classify.cw.postN),
    postWildW4T: sum(r => r.classify.tw.postW4), postWildW4C: sum(r => r.classify.cw.postW4),
    postScholarT: sum(r => r.classify.ts.postN), postScholarC: sum(r => r.classify.cs.postN),
    tendedPostT: sum(r => r.tendedPost.treatment), tendedPostC: sum(r => r.tendedPost.control),
  };
  return out;
}

if (require.main === module) {
  const out = run();
  const ji = process.argv.indexOf('--json');
  if (ji >= 0 && process.argv[ji + 1]) fs.writeFileSync(process.argv[ji + 1], JSON.stringify(out, null, 1));
  for (const r of out.rows) {
    const t = r.treatment, c = r.control, cl = r.classify;
    console.log(`${r.corpus} ${r.seed} asm=${t.assemblyDay} del=${t.deliveryDay}(${t.deliveryKind}) rankDel=${t.rankAtDelivery} nat=${t.nationalDay} final=${t.finalRank} won=${t.won ? 1 : 0} end=${t.endDay} | wild pre/post per10 T ${cl.tw.prePer10}->${cl.tw.postPer10} (n ${cl.tw.preN}/${cl.tw.postN}, w4+ ${cl.tw.preW4}/${cl.tw.postW4}) C ${cl.cw.prePer10}->${cl.cw.postPer10} (n ${cl.cw.preN}/${cl.cw.postN}, w4+ ${cl.cw.preW4}/${cl.cw.postW4}) | scholarF T ${cl.ts.preN}/${cl.ts.postN} C ${cl.cs.preN}/${cl.cs.postN} | deed w4 ${t.deedAtDelivery && t.deedAtDelivery.w4}->${t.deedEnd && t.deedEnd.w4} crises ${t.deedAtDelivery && t.deedAtDelivery.crises}->${t.deedEnd && t.deedEnd.crises} | links ${t.linksAtDelivery}->${t.linksEnd}(max${t.linksMax}) propose ${t.proposeCallsAtDelivery}->${t.proposeCallsEnd} | Cdel=${c.deliveryDay}(${c.deliveryKind}) Cnat=${c.nationalDay} Cfinal=${c.finalRank} | ${cl.cls}`);
  }
  console.log('TOTALS', JSON.stringify(out.totals));
}
module.exports = { fightSplit, classify, censusSeed, CORPORA };
