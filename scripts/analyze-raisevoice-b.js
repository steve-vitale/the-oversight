// analyze-raisevoice-b.js — arm sim-raisevoice-b analyzer
// (prereg evidence/2026-12-11/sim-raisevoice-b-prereg.md §5).
// Usage: node scripts/analyze-raisevoice-b.js --before
// <dir>[:<dir2>] --after <dir>[:<dir2>] --seeds <csv> [--out <json>]
//   node scripts/analyze-raisevoice-b.js --selftest
'use strict';
const fs = require('fs');
const path = require('path');
const REPO = path.join(__dirname, '..');
function argvVal(flag, dflt) {
  return process.argv.includes(flag) ? process.argv[process.argv.indexOf(flag) + 1] : dflt;
}
function loadLeg(dirArg, seeds) {
  const dirs = String(dirArg).split(':').map(d => path.isAbsolute(d) ? d : path.join(REPO, d));
  return seeds.map(seed => {
    for (const d of dirs) {
      const fp = path.join(d, 'raisevoice-b-s' + seed + '-field.json');
      if (fs.existsSync(fp)) return JSON.parse(fs.readFileSync(fp, 'utf8'));
    }
    throw new Error('missing per-seed file for seed ' + seed + ' in ' + dirs.join(':'));
  });
}
function median(a) {
  const s = a.slice().sort((x, y) => x - y);
  if (!s.length) return null;
  return s.length % 2 ? s[(s.length - 1) / 2] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2;
}
function maxLinksOf(r) {
  let m = 0;
  (r.secondlinkDaily || []).forEach(d => {
    const n = typeof d.activeLinks === 'number' ? d.activeLinks : (d.activeLinks || []).length;
    if (n > m) m = n;
  });
  return m;
}
function wall(rows) {
  return {
    seeds: rows.length,
    national: rows.filter(r => r.scaleRank === 'national' || r.scaleRank === 'global').length,
    table: null, // sitting not observed by this instrument
    wins: rows.filter(r => r.won).length,
    wave4: rows.filter(r => (r.maxWave || 1) >= 4).length,
    wave5: rows.filter(r => (r.maxWave || 1) >= 5).length,
    medianSurvival: median(rows.map(r => r.days || 0)),
    maxSurvival: Math.max.apply(null, rows.map(r => r.days || 0).concat([0])),
    lost: rows.filter(r => ['village-lost', 'village-dead', 'pop-zero'].includes(r.endReason)).length,
    maxStanding: Math.max.apply(null, rows.map(r => r.standing || 0).concat([0])),
    maxLinks: Math.max.apply(null, rows.map(maxLinksOf).concat([0])),
    deaths: rows.reduce((a, r) => a + (r.deaths || []).length, 0),
  };
}
function stagingsOf(r) {
  // Stagings derive from npcLinkRaiseTick pre/post pending sets:
  // the tick stages internally, bypassing Game.stageLinkRaise.
  // A pending in postRaises whose (vid,villageId,day) was not in
  // preRaises was staged by this tick; its line/prior/how were
  // captured in the tick snapshot.
  const out = [];
  (r.secondlinkEvents || []).forEach(e => {
    if (e.channel !== 'npcLinkRaiseTick') return;
    const pre = new Set((e.preRaises || []).map(x => x.vid + '|' + x.villageId + '|' + x.day));
    (e.postRaises || []).forEach(x => {
      if (!pre.has(x.vid + '|' + x.villageId + '|' + x.day) && x.line) {
        out.push({ day: x.day, vid: x.vid, targetId: x.villageId,
          prior: x.prior || null, how: x.how || null, line: x.line });
      }
    });
  });
  return out;
}
const TIER2 = [/times now and heard nothing back/, /keep asking about .* keeps going quiet/,
  /isn't the first time I've said/, /times I've brought up/,
  /not letting .* go just because nobody answered/, /Ask me how many times I've raised/];
const TIER1 = [/raised .* a while back and never heard back/, /asked about .* before\. It went quiet/,
  /Weeks ago I said/, /never answered me on/, /brought up .* once already/,
  /Last time I mentioned/];
const REFUSED = [/said no to/, /turned .* down before/, /was a no\. Hear me out/,
  /set .* aside once\. Pick it back up/, /haven't forgotten you said no/,
  /than when you refused/];
function classifyLine(line) {
  if (TIER2.some(re => re.test(line))) return 'expired2';
  if (TIER1.some(re => re.test(line))) return 'expired1';
  if (REFUSED.some(re => re.test(line))) return 'refused';
  return 'fresh';
}
function effCount(prior) {
  if (!prior || prior.outcome !== 'expired') return 0;
  return typeof prior.expiredCount === 'number' ? prior.expiredCount : 1;
}
function truthAudit(rows) {
  const bad = [];
  rows.forEach(r => stagingsOf(r).forEach((e, ei) => {
    const cls = classifyLine(e.line);
    const tag = 'seed ' + r.seed + ' staging ' + ei + ' ' + cls;
    const prior = e.prior || null;
    if (cls === 'expired1' && !(prior && prior.outcome === 'expired' && effCount(prior) === 1))
      bad.push(tag + ' tier1 without exactly-1 prior expiry: ' + JSON.stringify(prior) + ' ' + e.line);
    if (cls === 'expired2') {
      if (!(prior && prior.outcome === 'expired' && effCount(prior) >= 2))
        bad.push(tag + ' tier2 without >=2 prior expiries: ' + JSON.stringify(prior) + ' ' + e.line);
      const nums = (e.line.match(/\d+/g) || []).map(Number);
      nums.forEach(n => {
        if (n !== effCount(prior)) bad.push(tag + ' numeral ' + n + ' != counter ' + effCount(prior) + ': ' + e.line);
      });
    }
    if (cls === 'refused' && !(prior && prior.outcome === 'refused'))
      bad.push(tag + ' refused wording without prior refusal: ' + JSON.stringify(prior) + ' ' + e.line);
    if (cls === 'fresh' && prior && (prior.outcome === 'expired' || prior.outcome === 'refused'))
      bad.push(tag + ' fresh line despite prior ' + prior.outcome + ' (memory missing): ' + e.line);
  }));
  return bad;
}
function stripForIdentity(r) {
  const c = JSON.parse(JSON.stringify(r));
  delete c.mode; delete c.leg; delete c.raisevoiceEnv;
  const voiceLines = [];
  const deep = o => {
    if (Array.isArray(o)) { o.forEach(deep); return; }
    if (o && typeof o === 'object') {
      delete o.expiredCount;
      Object.keys(o).forEach(k => deep(o[k]));
    }
  };
  deep(c);
  (c.secondlinkEvents || []).forEach(e => {
    if (e.channel === 'stageLinkRaise' && e.line) { voiceLines.push(e.line); e.line = '<RAISEVOICE>'; }
    ['preRaises', 'postRaises'].forEach(k => {
      (e[k] || []).forEach(x => { if (x.line) { voiceLines.push(x.line); x.line = '<RAISEVOICE>'; } });
    });
  });
  (c.secondlinkDaily || []).forEach(d => {
    (d.pendingRaises || []).forEach(x => { if (x.line) { voiceLines.push(x.line); x.line = '<RAISEVOICE>'; } });
  });
  (c.sysSays || []).forEach(x => {
    if (typeof x.line === 'string') {
      voiceLines.forEach(v => {
        if (v && x.line.includes(v)) x.line = x.line.split(v).join('<RAISEVOICE>');
      });
    }
  });
  return JSON.stringify(c);
}
function distinct(vals) { return Array.from(new Set(vals)); }
function maxShare(vals) {
  if (!vals.length) return 0;
  const c = {};
  vals.forEach(v => { c[v] = (c[v] || 0) + 1; });
  return Math.max.apply(null, Object.values(c)) / vals.length;
}
function analyze(before, after, seeds) {
  const perSeed = seeds.map((seed, i) => ({
    seed,
    beforeStagings: stagingsOf(before[i]).length,
    afterStagings: stagingsOf(after[i]).length,
    identityOk: stripForIdentity(before[i]) === stripForIdentity(after[i]),
    beforeWon: !!before[i].won, afterWon: !!after[i].won,
    beforeDays: before[i].days, afterDays: after[i].days,
    beforeStanding: before[i].standing, afterStanding: after[i].standing,
    beforeMaxWave: before[i].maxWave, afterMaxWave: after[i].maxWave,
    beforeEnd: before[i].endReason, afterEnd: after[i].endReason,
    beforeMaxLinks: maxLinksOf(before[i]), afterMaxLinks: maxLinksOf(after[i]),
  }));
  const bSt = before.flatMap(stagingsOf), aSt = after.flatMap(stagingsOf);
  const bLines = bSt.map(e => e.line), aLines = aSt.map(e => e.line);
  const aCls = aSt.map(e => classifyLine(e.line));
  const bCls = bSt.map(e => classifyLine(e.line));
  const eligible = aSt.filter(e => e.prior && e.prior.outcome === 'expired');
  const eligibleMemory = eligible.filter(e => ['expired1', 'expired2'].includes(classifyLine(e.line)));
  const memoryWorded = aCls.filter(c => c !== 'fresh').length;
  let consec = 0, consecPair = 0;
  after.forEach(r => {
    const st = stagingsOf(r);
    for (let i = 1; i < st.length; i++) if (st[i].line === st[i - 1].line) consec++;
    const lastByPair = {};
    st.forEach(e => {
      const k = e.vid + '|' + e.targetId;
      if (lastByPair[k] === e.line) consecPair++;
      lastByPair[k] = e.line;
    });
  });
  let consecBefore = 0;
  before.forEach(r => {
    const st = stagingsOf(r);
    for (let i = 1; i < st.length; i++) if (st[i].line === st[i - 1].line) consecBefore++;
  });
  const truthBad = truthAudit(after);
  const wb = wall(before), wa = wall(after);
  const identityOk = perSeed.filter(x => x.identityOk).length;
  const validity = [];
  before.forEach((r, i) => {
    if (r.arm !== 'raisevoice-b') validity.push('before seed ' + seeds[i] + ' arm ' + r.arm);
    if (r.raisevoiceEnv !== '0') validity.push('before seed ' + seeds[i] + ' env ' + r.raisevoiceEnv);
    if (r.policy !== 'risk-aware') validity.push('before seed ' + seeds[i] + ' policy ' + r.policy);
    if ((r.instrumentErrors || []).length) validity.push('before seed ' + seeds[i] + ' errors ' + r.instrumentErrors.length);
    if (!r.allFights) validity.push('before seed ' + seeds[i] + ' no allFights');
    if ((r.sysSays || []).length !== r.sysSayCalls) validity.push('before seed ' + seeds[i] + ' sysSay capture ' + (r.sysSays || []).length + '!=' + r.sysSayCalls);
  });
  after.forEach((r, i) => {
    if (r.arm !== 'raisevoice-b') validity.push('after seed ' + seeds[i] + ' arm ' + r.arm);
    if (r.raisevoiceEnv !== null) validity.push('after seed ' + seeds[i] + ' env ' + r.raisevoiceEnv);
    if (r.policy !== 'risk-aware') validity.push('after seed ' + seeds[i] + ' policy ' + r.policy);
    if ((r.instrumentErrors || []).length) validity.push('after seed ' + seeds[i] + ' errors ' + r.instrumentErrors.length);
    if (!r.allFights) validity.push('after seed ' + seeds[i] + ' no allFights');
    if ((r.sysSays || []).length !== r.sysSayCalls) validity.push('after seed ' + seeds[i] + ' sysSay capture ' + (r.sysSays || []).length + '!=' + r.sysSayCalls);
  });
  const insufficient = bSt.length < 40 || eligible.length < 8;
  const bars = {
    insufficient,
    variety: aSt.length === bSt.length
      && perSeed.every(x => x.beforeStagings === x.afterStagings)
      && distinct(aLines).length >= 1.5 * distinct(bLines).length
      && maxShare(aLines) <= 0.12 && maxShare(aLines) < maxShare(bLines)
      && consec === 0 && consecPair === 0,
    memoryTruth: truthBad.length === 0
      && bCls.every(c => c === 'fresh')
      && eligible.length > 0 && eligibleMemory.length / eligible.length >= 0.8
      && memoryWorded >= 8,
    identity: identityOk === seeds.length,
    guardrails: wa.wins >= wb.wins - 1 && wa.national >= wb.national - 1
      && wa.wave5 >= wb.wave5 - 1 && wa.medianSurvival >= wb.medianSurvival - 5
      && wa.lost <= wb.lost + 1,
    validity: validity.length === 0,
  };
  const verdict = insufficient ? 'INSUFFICIENT-DATA'
    : (bars.variety && bars.memoryTruth && bars.identity && bars.guardrails && bars.validity) ? 'GO' : 'NO-GO';
  const lineCounts = vals => {
    const c = {};
    vals.forEach(v => { c[v] = (c[v] || 0) + 1; });
    return Object.entries(c).sort((x, y) => y[1] - x[1]).map(([line, n]) => ({ line, n }));
  };
  return {
    verdict, bars, perSeed,
    exposure: { beforeStagings: bSt.length, afterStagings: aSt.length,
      memoryEligible: eligible.length, eligibleMemory: eligibleMemory.length,
      memoryWorded, refusedPrior: aSt.filter(e => e.prior && e.prior.outcome === 'refused').length },
    variety: { beforeDistinct: distinct(bLines).length, afterDistinct: distinct(aLines).length,
      beforeMaxShare: maxShare(bLines), afterMaxShare: maxShare(aLines),
      consecutiveVerbatimAfter: consec, consecutiveVerbatimBefore: consecBefore,
      samePairConsecutiveAfter: consecPair,
      afterClassCounts: aCls.reduce((a, c) => { a[c] = (a[c] || 0) + 1; return a; }, {}),
      beforeClassCounts: bCls.reduce((a, c) => { a[c] = (a[c] || 0) + 1; return a; }, {}),
      afterLines: lineCounts(aLines), beforeLines: lineCounts(bLines) },
    truthBad, validity, identityOk, seeds: seeds.length,
    wallBefore: wb, wallAfter: wa,
  };
}
function selftest() {
  let n = 0; const ok = (c, m) => { if (!c) throw new Error('selftest: ' + m); n++; };
  const tail = 'We should link with them — we\'d be stronger together."';
  const mkRow = (seed, env, stagings) => ({
    seed, arm: 'raisevoice-b', policy: 'risk-aware', raisevoiceEnv: env,
    mode: env === '0' ? 'before' : 'after', leg: env === '0' ? 'before' : 'after',
    won: true, days: 90, standing: 300, maxWave: 5, scaleRank: 'regional', endReason: 'won',
    deaths: [], instrumentErrors: [], allFights: [],
    sysSays: stagings.map((e, i) => ({ day: e.day, seq: i + 1, line: e.line })),
    sysSayCalls: stagings.length,
    secondlinkDaily: [{ day: 90, activeLinks: 1, pendingRaises: [] }],
    secondlinkEvents: stagings,
  });
  const mkSt = (i, line, prior) => ({ day: 30 + i, channel: 'npcLinkRaiseTick',
    preRaises: [], postRaises: [{ vid: 'v' + (i % 4), villageId: 'stonebridge',
      day: 30 + i, prior: prior || null, how: 'rumor', line }] });
  const seeds = Array.from({ length: 16 }, (_, i) => 184101 + i);
  // GO-shaped: before verbatim fresh; after varied fresh + truthful memory.
  const beforeSt = () => Array.from({ length: 6 }, (_, i) =>
    mkSt(i, '"I\'ve heard good things about Stonebridge. ' + tail,
      i < 3 ? null : { outcome: 'expired', expiredCount: null, day: 10 }));
  const afterSt = s => Array.from({ length: 6 }, (_, i) => {
    if (i < 3) return mkSt(i, '"Fresh variant ' + ((s + i) % 6) + ' about Stonebridge. ' + tail, null);
    if (i < 5) return mkSt(i, '"I raised Stonebridge' + 'abcdefghijklmnop'[(s + i) % 16] + ' a while back and never heard back. ' + tail,
      { outcome: 'expired', expiredCount: 1, day: 10 });
    return mkSt(i, '"I\'ve raised Stonebridge' + 'abcdefghijklmnop'[(s + i) % 16] + ' 2 times now and heard nothing back. ' + tail,
      { outcome: 'expired', expiredCount: 2, day: 10 });
  });
  let before = seeds.map(s => mkRow(s, '0', beforeSt()));
  let after = seeds.map(s => mkRow(s, null, afterSt(s)));
  // identity: stagings differ only in line/prior.expiredCount — prior
  // outcome/day must match; align before priors to after shape.
  before.forEach((r, ri) => r.secondlinkEvents.forEach((e, i) => {
    e.postRaises[0].prior = after[ri].secondlinkEvents[i].postRaises[0].prior
      ? { outcome: 'expired', expiredCount: null, day: 10 } : null;
  }));
  let r = analyze(before, after, seeds);
  ok(r.verdict === 'GO', 'varied+memory after => GO, got ' + r.verdict + ' ' + JSON.stringify(r.bars) + ' ' + JSON.stringify(r.truthBad));
  // Verbatim after => NO-GO.
  const verbA = seeds.map(s => mkRow(s, null, beforeSt().map(e =>
    Object.assign({}, e, { postRaises: e.postRaises.map(x => Object.assign({}, x, { prior: x.prior ? { outcome: 'expired', expiredCount: 1, day: 10 } : null })) }))));
  r = analyze(before, verbA, seeds);
  ok(r.verdict === 'NO-GO', 'verbatim after => NO-GO, got ' + r.verdict);
  // Thin exposure => INSUFFICIENT.
  const thinB = seeds.map((s, i) => mkRow(s, '0', i < 2 ? beforeSt() : []));
  const thinA = seeds.map((s, i) => mkRow(s, null, i < 2 ? afterSt(s) : []));
  r = analyze(thinB, thinA, seeds);
  ok(r.verdict === 'INSUFFICIENT-DATA', 'thin => INSUFFICIENT, got ' + r.verdict);
  // Identity breach.
  after = seeds.map(s => mkRow(s, null, afterSt(s)));
  after[0].standing = 999;
  r = analyze(before, after, seeds);
  ok(r.verdict === 'NO-GO' && !r.bars.identity, 'identity breach caught');
  // Untruthful memory (tier2 numeral != counter; memory without prior).
  after = seeds.map(s => mkRow(s, null, afterSt(s)));
  after[0].secondlinkEvents[5].postRaises[0].line = '"I\'ve raised Stonebridge 7 times now and heard nothing back. ' + tail;
  after[0].sysSays[5].line = after[0].secondlinkEvents[5].postRaises[0].line;
  r = analyze(before, after, seeds);
  ok(r.verdict === 'NO-GO' && !r.bars.memoryTruth && r.truthBad.length > 0, 'untruthful numeral caught');
  after = seeds.map(s => mkRow(s, null, afterSt(s)));
  after[1].secondlinkEvents[0].postRaises[0].line = '"I raised Stonebridge a while back and never heard back. ' + tail;
  after[1].sysSays[0].line = after[1].secondlinkEvents[0].postRaises[0].line;
  r = analyze(before, after, seeds);
  ok(r.verdict === 'NO-GO' && r.truthBad.length > 0, 'memory without prior caught');
  console.log('analyze-raisevoice-b selftest: ' + n + '/' + n + ' passed');
}
if (require.main === module) {
  if (process.argv.includes('--selftest')) { selftest(); }
  else {
    const seeds = argvVal('--seeds', '').split(',').map(x => parseInt(x, 10)).filter(Number.isFinite);
    const before = loadLeg(argvVal('--before', ''), seeds);
    const after = loadLeg(argvVal('--after', ''), seeds);
    const res = analyze(before, after, seeds);
    const out = argvVal('--out', null);
    if (out) fs.writeFileSync(path.isAbsolute(out) ? out : path.join(REPO, out), JSON.stringify(res, null, 1));
    console.log(JSON.stringify(res, null, 1));
  }
}
module.exports = { analyze, stripForIdentity, classifyLine, truthAudit, stagingsOf };
