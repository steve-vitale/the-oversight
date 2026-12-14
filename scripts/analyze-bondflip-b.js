// analyze-bondflip-b.js — arm sim-bondflip-b analyzer
// (prereg evidence/2026-12-11/sim-bondflip-b-prereg.md §5 (outcome-equivalence; identity diagnostic only)).
// Usage: node scripts/analyze-bondflip-b.js --before
// <dir>[:<dir2>] --after <dir>[:<dir2>] --seeds <csv> [--out <json>]
//   node scripts/analyze-bondflip-b.js --selftest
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
      const fp = path.join(d, 'bondflip-b-s' + seed + '-field.json');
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
function classifyTable(r) {
  const rows = Array.isArray(r && r.secondlinkDaily) ? r.secondlinkDaily : [];
  const sit = (r && r.sitSummary) || {};
  let offeredDay = null, doneDay = null, lastPreview = null, kindAtDone = null;
  for (const row of rows) {
    const t = row && row.table; if (!t) continue;
    if (offeredDay == null && (t.waiting || t.previewSeat)) offeredDay = row.day;
    if (t.previewSeat) lastPreview = t.previewSeat;
    if (doneDay == null && t.done) { doneDay = row.day; kindAtDone = lastPreview; }
  }
  const sat = doneDay != null || (sit.sitverbSat || 0) > 0;
  const kind = sit.sitverbSeatKind || kindAtDone || null;
  const cls = !sat ? (offeredDay != null ? 'offered-not-sat' : 'never-offered')
    : kind === 'full' ? 'sat-full' : kind === 'lesser' ? 'sat-lesser' : 'sat-unknown-kind';
  return { class: cls, offeredDay, satDay: sit.sitverbSeatDay || doneDay, kind,
    offered: offeredDay != null, sat };
}
function wall(rows) {
  return {
    seeds: rows.length,
    national: rows.filter(r => r.scaleRank === 'national' || r.scaleRank === 'global').length,
    secondLink: rows.filter(r => maxLinksOf(r) >= 2).length,
    tableOffered: rows.filter(r => classifyTable(r).offered).length,
    tableSat: rows.filter(r => classifyTable(r).sat).length,
    tableFull: rows.filter(r => classifyTable(r).class === 'sat-full').length,
    tableLesser: rows.filter(r => classifyTable(r).class === 'sat-lesser').length,
    tableUnknownKind: rows.filter(r => classifyTable(r).class === 'sat-unknown-kind').length,
    wins: rows.filter(r => r.won).length,
    wave4: rows.filter(r => (r.maxWave || 1) >= 4).length,
    wave5: rows.filter(r => (r.maxWave || 1) >= 5).length,
    medianSurvival: median(rows.map(r => r.days || 0)),
    maxSurvival: Math.max.apply(null, rows.map(r => r.days || 0).concat([0])),
    lost: rows.filter(r => ['village-lost', 'village-dead', 'pop-zero'].includes(r.endReason)).length,
    maxStanding: Math.max.apply(null, rows.map(r => r.standing || 0).concat([0])),
    maxLinks: Math.max.apply(null, rows.map(maxLinksOf).concat([0])),
    deaths: rows.reduce((a, r) => a + (r.deaths || []).length, 0),
    deathsPerRun: rows.length ? rows.reduce((a, r) => a + (r.deaths || []).length, 0) / rows.length : 0,
  };
}
const OLD_BOND_POOL = [
  '"Can I ask you something? ... I want us to stick together. Properly. Watch each other\'s backs."',
  '"I\'ve been thinking. You and me — we should be bonded. Not just neighbors. Will you stick with me?"',
  '"Hey. I want to ask it plain: will you be my bonded friend? I\'ll watch your back if you watch mine."',
];
const OLD_DECLINE = '"Not them. Not now." The idea is set aside, not forgotten.';
const MEMORY = [/asked once and you said no/, /turned me down before/,
  /Last time was a no/, /haven't forgotten your answer/,
  /asked too soon before/, /You said not then/];
function classifyBondLine(line) {
  return MEMORY.some(re => re.test(line)) ? 'memory' : 'fresh';
}
function bondStagingsOf(r) {
  // Stagings derive from npcBondTick pre/post bondRequests sets
  // (the tick stages internally) plus direct stageBondProposal
  // calls; deduped by vid|day|line.
  const out = [];
  const seen = new Set();
  const push = e => {
    const k = e.vid + '|' + e.day + '|' + e.line;
    if (seen.has(k) || !e.line) return;
    seen.add(k); out.push(e);
  };
  (r.bondvoiceEvents || []).forEach(e => {
    if (e.channel === 'npcBondTick') {
      const pre = new Set((e.preBonds || []).map(x => x.vid + '|' + x.day));
      (e.postBonds || []).forEach(x => {
        if (!pre.has(x.vid + '|' + x.day)) {
          push({ day: x.day, vid: x.vid, prior: x.prior || null, line: x.line });
        }
      });
    } else if (e.channel === 'stageBondProposal' && e.staged) {
      push({ day: e.day, vid: e.vid, prior: e.prior || null, line: e.line });
    }
  });
  return out;
}
function declinesOf(r) {
  return (r.bondvoiceEvents || [])
    .filter(e => e.channel === 'declineLinkRaise' && e.ok && e.line)
    .map(e => ({ day: e.day, vid: e.vid, villageId: e.villageId,
      villageName: e.villageName || null, prior: e.prior || null, line: e.line }));
}
function declineTemplate(e) {
  return e.villageName ? e.line.split(e.villageName).join('{V}') : e.line;
}
function truthAudit(before, after) {
  const bad = [];
  after.forEach(r => {
    bondStagingsOf(r).forEach((e, ei) => {
      const cls = classifyBondLine(e.line);
      const tag = 'after seed ' + r.seed + ' bond staging ' + ei + ' ' + cls;
      const prior = e.prior || null;
      if (cls === 'memory' && !(prior && prior.outcome === 'refused'))
        bad.push(tag + ' memory wording without prior refusal: ' + JSON.stringify(prior) + ' ' + e.line);
      if (cls === 'fresh' && prior && prior.outcome === 'refused')
        bad.push(tag + ' fresh line despite prior refusal (memory missing): ' + e.line);
      if (/\d/.test(e.line)) bad.push(tag + ' numeral in line: ' + e.line);
    });
    declinesOf(r).forEach((e, ei) => {
      const tag = 'after seed ' + r.seed + ' decline ' + ei;
      if (/\d/.test(e.line)) bad.push(tag + ' numeral in line: ' + e.line);
      // A decline line naming a village must name the pending one:
      // the template must be a known pool shape with {V} filled by
      // the captured pending village name (or the generic shapes).
      const t = declineTemplate(e);
      const known = [OLD_DECLINE,
        '"Not {V}, then. Not now." The idea is set aside, not forgotten.',
        '"All right. {V} can wait." They let it go for now.',
        '"Your call. Not {V}." The idea is set aside, not forgotten.',
        '"Not now, then." They nod and let it rest.',
        '"Fine. We leave {V} be — for now." The idea is set aside, not forgotten.'];
      if (!known.includes(t))
        bad.push(tag + ' decline line not a pool shape for pending village '
          + e.villageName + ': ' + e.line);
    });
  });
  before.forEach(r => {
    bondStagingsOf(r).forEach((e, ei) => {
      if (!OLD_BOND_POOL.includes(e.line))
        bad.push('before seed ' + r.seed + ' bond staging ' + ei
          + ' not in old 3-pool: ' + e.line);
    });
    declinesOf(r).forEach((e, ei) => {
      if (e.line !== OLD_DECLINE)
        bad.push('before seed ' + r.seed + ' decline ' + ei
          + ' not old verbatim: ' + e.line);
    });
  });
  return bad;
}
function stripForIdentity(r) {
  const c = JSON.parse(JSON.stringify(r));
  delete c.mode; delete c.leg; delete c.bondvoice2Env;
  const voiceLines = [];
  (c.bondvoiceEvents || []).forEach(e => {
    if (e.line) { voiceLines.push(e.line); e.line = '<BONDVOICE2>'; }
    ['preBonds', 'postBonds'].forEach(k => {
      (e[k] || []).forEach(x => { if (x.line) { voiceLines.push(x.line); x.line = '<BONDVOICE2>'; } });
    });
  });
  (c.sysSays || []).forEach(x => {
    if (typeof x.line === 'string') {
      voiceLines.forEach(v => {
        if (v && x.line.includes(v)) x.line = x.line.split(v).join('<BONDVOICE2>');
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
    beforeStagings: bondStagingsOf(before[i]).length,
    afterStagings: bondStagingsOf(after[i]).length,
    beforeDeclines: declinesOf(before[i]).length,
    afterDeclines: declinesOf(after[i]).length,
    identityOk: stripForIdentity(before[i]) === stripForIdentity(after[i]),
    beforeWon: !!before[i].won, afterWon: !!after[i].won,
    beforeDays: before[i].days, afterDays: after[i].days,
    beforeStanding: before[i].standing, afterStanding: after[i].standing,
    beforeMaxWave: before[i].maxWave, afterMaxWave: after[i].maxWave,
    beforeEnd: before[i].endReason, afterEnd: after[i].endReason,
    beforeMaxLinks: maxLinksOf(before[i]), afterMaxLinks: maxLinksOf(after[i]),
    beforeNational: before[i].scaleRank, afterNational: after[i].scaleRank,
    beforeTable: classifyTable(before[i]).class, afterTable: classifyTable(after[i]).class,
    beforeDeaths: (before[i].deaths || []).length, afterDeaths: (after[i].deaths || []).length,
  }));
  const bSt = before.flatMap(bondStagingsOf), aSt = after.flatMap(bondStagingsOf);
  const bLines = bSt.map(e => e.line), aLines = aSt.map(e => e.line);
  const bDec = before.flatMap(declinesOf), aDec = after.flatMap(declinesOf);
  const aDecT = aDec.map(declineTemplate);
  const eligible = aSt.filter(e => e.prior && e.prior.outcome === 'refused');
  const eligibleMemory = eligible.filter(e => classifyBondLine(e.line) === 'memory');
  let consec = 0, consecSpeaker = 0, consecDeclinePair = 0;
  after.forEach(r => {
    const st = bondStagingsOf(r);
    for (let i = 1; i < st.length; i++) if (st[i].line === st[i - 1].line) consec++;
    const lastBySpeaker = {};
    st.forEach(e => {
      if (lastBySpeaker[e.vid] === e.line) consecSpeaker++;
      lastBySpeaker[e.vid] = e.line;
    });
    const lastByPair = {};
    declinesOf(r).forEach(e => {
      const k = e.vid + '|' + e.villageId;
      if (lastByPair[k] === e.line) consecDeclinePair++;
      lastByPair[k] = e.line;
    });
  });
  let consecBefore = 0;
  before.forEach(r => {
    const st = bondStagingsOf(r);
    for (let i = 1; i < st.length; i++) if (st[i].line === st[i - 1].line) consecBefore++;
  });
  const truthBad = truthAudit(before, after);
  const wb = wall(before), wa = wall(after);
  const identityOk = perSeed.filter(x => x.identityOk).length;
  const validity = [];
  const checkLeg = (rows, env, label) => rows.forEach((r, i) => {
    if (r.arm !== 'bondflip-b') validity.push(label + ' seed ' + seeds[i] + ' arm ' + r.arm);
    if (r.bondvoice2Env !== env) validity.push(label + ' seed ' + seeds[i] + ' env ' + r.bondvoice2Env);
    if (r.raisevoiceEnv !== null) validity.push(label + ' seed ' + seeds[i] + ' raisevoiceEnv ' + r.raisevoiceEnv);
    if (r.talkEnv !== null) validity.push(label + ' seed ' + seeds[i] + ' talkEnv ' + r.talkEnv);
    if (r.raiserEnv !== null) validity.push(label + ' seed ' + seeds[i] + ' raiserEnv ' + r.raiserEnv);
    if (r.turnpickEnv !== null) validity.push(label + ' seed ' + seeds[i] + ' turnpickEnv ' + r.turnpickEnv);
    if (r.censusEnv !== '1') validity.push(label + ' seed ' + seeds[i] + ' censusEnv ' + r.censusEnv);
    if (!Array.isArray(r.secondlinkDaily) || !r.secondlinkDaily.every(x => x && x.table && 'seat' in x.table)) validity.push(label + ' seed ' + seeds[i] + ' table fields');
    if (r.policy !== 'risk-aware') validity.push(label + ' seed ' + seeds[i] + ' policy ' + r.policy);
    if ((r.instrumentErrors || []).length) validity.push(label + ' seed ' + seeds[i] + ' errors ' + r.instrumentErrors.length);
    if (!r.allFights) validity.push(label + ' seed ' + seeds[i] + ' no allFights');
    if ((r.sysSays || []).length !== r.sysSayCalls) validity.push(label + ' seed ' + seeds[i] + ' sysSay capture ' + (r.sysSays || []).length + '!=' + r.sysSayCalls);
  });
  checkLeg(before, '0', 'before');
  checkLeg(after, '1', 'after');
  const insufficient = bSt.length < 30 || aSt.length < 30;
  const declineStaged = aDec.length >= 8;
  const bars = {
    insufficient,
    variety: aSt.length >= 0.5 * bSt.length && aSt.length <= 2.0 * bSt.length
      && distinct(aLines).length >= 1.5 * distinct(bLines).length
      && distinct(aLines).length >= 5
      && maxShare(aLines) <= 0.40 && maxShare(aLines) < maxShare(bLines)
      && consec === 0 && consecSpeaker === 0,
    decline: !declineStaged || (distinct(aDecT).length >= 3
      && maxShare(aDecT) <= 0.60
      && consecDeclinePair === 0),
    truth: truthBad.length === 0,
    identityDiagnosticOnly: identityOk, // NOT a bar (prereg §4)
    guardrails: wa.wins >= wb.wins - 1 && wa.national >= wb.national - 1
      && wa.secondLink >= wb.secondLink - 1
      && wa.wave5 >= wb.wave5 - 1 && wa.medianSurvival >= wb.medianSurvival - 5
      && wa.lost <= wb.lost + 1 && wa.tableFull >= wb.tableFull - 2
      && wa.deaths <= wb.deaths * 1.10,
    validity: validity.length === 0,
  };
  const verdict = insufficient ? 'INSUFFICIENT-DATA'
    : (bars.variety && bars.decline && bars.truth
      && bars.guardrails && bars.validity) ? 'GO' : 'NO-GO';
  // Pilot extension rule (prereg §5), evaluated on whatever n given.
  const extension = bars.validity && bars.truth && aSt.length >= 10
    && (distinct(aLines).length > distinct(bLines).length
      || maxShare(aLines) < maxShare(bLines))
    && wa.national >= wb.national - 2 && wa.wins >= wb.wins - 2
    && wa.lost <= wb.lost + 2 && wa.medianSurvival >= wb.medianSurvival - 10
    && wa.deaths <= wb.deaths * 1.25;
  const lineCounts = vals => {
    const c = {};
    vals.forEach(v => { c[v] = (c[v] || 0) + 1; });
    return Object.entries(c).sort((x, y) => y[1] - x[1]).map(([line, n]) => ({ line, n }));
  };
  return {
    verdict, bars, extension, perSeed,
    exposure: { beforeStagings: bSt.length, afterStagings: aSt.length,
      memoryEligible: eligible.length, eligibleMemory: eligibleMemory.length,
      beforeDeclines: bDec.length, afterDeclines: aDec.length,
      declineFieldStaged: declineStaged,
      bondAcceptsAfter: after.flatMap(r => (r.bondvoiceEvents || [])
        .filter(e => e.channel === 'acceptBondProposal' && e.ok)).length,
      bondDeclinesAfter: after.flatMap(r => (r.bondvoiceEvents || [])
        .filter(e => e.channel === 'declineBondProposal' && e.ok)).length,
      bondAcceptsBefore: before.flatMap(r => (r.bondvoiceEvents || [])
        .filter(e => e.channel === 'acceptBondProposal' && e.ok)).length,
      bondDeclinesBefore: before.flatMap(r => (r.bondvoiceEvents || [])
        .filter(e => e.channel === 'declineBondProposal' && e.ok)).length,
      memoryEligibleBefore: bSt.filter(e => e.prior && e.prior.outcome === 'refused').length },
    variety: { beforeDistinct: distinct(bLines).length, afterDistinct: distinct(aLines).length,
      beforeMaxShare: maxShare(bLines), afterMaxShare: maxShare(aLines),
      consecutiveVerbatimAfter: consec, consecutiveVerbatimBefore: consecBefore,
      sameSpeakerConsecutiveAfter: consecSpeaker,
      declineDistinctTemplatesAfter: distinct(aDecT).length,
      declineMaxShareAfter: maxShare(aDecT),
      declineSamePairConsecutiveAfter: consecDeclinePair,
      afterLines: lineCounts(aLines), beforeLines: lineCounts(bLines),
      afterDeclineLines: lineCounts(aDec.map(e => e.line)) },
    truthBad, validity, identityOk, seeds: seeds.length,
    wallBefore: wb, wallAfter: wa,
  };
}
function selftest() {
  let n = 0; const ok = (c, m) => { if (!c) throw new Error('selftest: ' + m); n++; };
  const freshAfter = [
    OLD_BOND_POOL[0], OLD_BOND_POOL[1], OLD_BOND_POOL[2],
    '"I keep thinking we look out for each other anyway. Make it real? Stick with me."',
    '"No speeches. You\'re who I want at my back. Will you be bonded with me?"',
    '"When it goes bad out there, I want us answering for each other. Bond with me?"'];
  const mkRow = (seed, env, events) => ({
    seed, arm: 'bondflip-b', policy: 'risk-aware', censusEnv: '1', talkEnv: null, raiserEnv: null, turnpickEnv: null,
    bondvoice2Env: env, raisevoiceEnv: null,
    mode: env === '0' ? 'before' : 'after', leg: env === '0' ? 'before' : 'after',
    won: true, days: 90, standing: 300, maxWave: 5, scaleRank: 'regional', endReason: 'won',
    deaths: [], instrumentErrors: [], allFights: [],
    sysSays: events.flatMap(e => e.postBonds
      ? e.postBonds.map(x => ({ day: x.day, line: x.line }))
      : (e.line ? [{ day: e.day, line: e.line }] : []))
      .map((e, i) => ({ day: e.day, seq: i + 1, line: e.line })),
    sysSayCalls: events.flatMap(e => e.postBonds
      ? e.postBonds : (e.line ? [e] : [])).length,
    secondlinkDaily: [{ day: 90, activeLinks: 1, pendingRaises: [], table: { seat: 'none', waiting: false, done: false, previewSeat: null, previewReady: false } }], sitSummary: {},
    secondlinkEvents: [], bondvoiceEvents: events,
  });
  const mkSt = (i, line, prior) => ({ day: 30 + i, channel: 'npcBondTick',
    preBonds: [], postBonds: [{ vid: 'v' + (i % 4), day: 30 + i, prior: prior || null, line }] });
  const seeds = Array.from({ length: 16 }, (_, i) => 190101 + i);
  // GO-shaped: before old 3-pool; after 6 fresh + truthful memory.
  const beforeSt = () => Array.from({ length: 6 }, (_, i) =>
    mkSt(i, OLD_BOND_POOL[i % 3], i < 5 ? null : { outcome: 'refused', day: 10 }));
  const afterSt = s => Array.from({ length: 6 }, (_, i) => {
    if (i < 5) return mkSt(i, freshAfter[(s + i) % 6], null);
    return mkSt(i, '"I asked once and you said no. I\'m asking again — stick with me?"',
      { outcome: 'refused', day: 10 });
  });
  let before = seeds.map(s => mkRow(s, '0', beforeSt()));
  let after = seeds.map(s => mkRow(s, '1', afterSt(s)));
  // identity: stagings differ only in line; priors align.
  before.forEach((r, ri) => r.bondvoiceEvents.forEach((e, i) => {
    e.postBonds[0].prior = after[ri].bondvoiceEvents[i].postBonds[0].prior;
  }));
  let r = analyze(before, after, seeds);
  ok(r.verdict === 'GO', 'varied+memory after => GO, got ' + r.verdict + ' ' + JSON.stringify(r.bars) + ' ' + JSON.stringify(r.truthBad));
  // Verbatim after (old pool only) => NO-GO.
  const verbA = seeds.map(s => mkRow(s, '1', beforeSt()));
  r = analyze(before, verbA, seeds);
  ok(r.verdict === 'NO-GO', 'verbatim after => NO-GO, got ' + r.verdict);
  // Thin exposure => INSUFFICIENT.
  const thinB = seeds.map((s, i) => mkRow(s, '0', i < 2 ? beforeSt() : []));
  const thinA = seeds.map((s, i) => mkRow(s, '1', i < 2 ? afterSt(s) : []));
  r = analyze(thinB, thinA, seeds);
  ok(r.verdict === 'INSUFFICIENT-DATA', 'thin => INSUFFICIENT, got ' + r.verdict);
  // Identity divergence is diagnostic only (ledger coupling):
  // standing divergence alone must NOT fail the verdict.
  after = seeds.map(s => mkRow(s, '1', afterSt(s)));
  after[0].standing = 999;
  r = analyze(before, after, seeds);
  ok(r.verdict === 'GO' && r.identityOk === 15, 'identity diagnostic-only, got ' + r.verdict + ' id ' + r.identityOk);
  // Deaths guardrail breach (+>10%) => NO-GO despite variety.
  after = seeds.map(s => mkRow(s, '1', afterSt(s)));
  before.forEach(row => { row.deaths = new Array(100); });
  after.forEach(row => { row.deaths = new Array(120); });
  r = analyze(before, after, seeds);
  ok(r.verdict === 'NO-GO' && !r.bars.guardrails, 'deaths breach caught');
  before.forEach(row => { row.deaths = []; });
  // National guardrail breach => NO-GO.
  after = seeds.map(s => mkRow(s, '1', afterSt(s)));
  before.forEach(row => { row.scaleRank = 'national'; });
  r = analyze(before, after, seeds);
  ok(r.verdict === 'NO-GO' && !r.bars.guardrails, 'national breach caught');
  before.forEach(row => { row.scaleRank = 'regional'; });
  // Untruthful memory (memory without prior refusal).
  after = seeds.map(s => mkRow(s, '1', afterSt(s)));
  after[1].bondvoiceEvents[0].postBonds[0].line =
    '"You turned me down before. I still think we\'d watch each other\'s backs well."';
  after[1].sysSays[0].line = after[1].bondvoiceEvents[0].postBonds[0].line;
  r = analyze(before, after, seeds);
  ok(r.verdict === 'NO-GO' && !r.bars.truth && r.truthBad.length > 0, 'memory without prior caught');
  // Wrong-village decline caught.
  after = seeds.map(s => mkRow(s, null, afterSt(s).concat([{
    day: 40, channel: 'declineLinkRaise', vid: 'v1', villageId: 'stonebridge',
    villageName: 'Stonebridge', ok: true, prior: null,
    line: '"Not Ashford, then. Not now." The idea is set aside, not forgotten.' }])));
  before = seeds.map(s => mkRow(s, '0', beforeSt().concat([{
    day: 40, channel: 'declineLinkRaise', vid: 'v1', villageId: 'stonebridge',
    villageName: 'Stonebridge', ok: true, prior: null, line: OLD_DECLINE }])));
  before.forEach((row, ri) => row.bondvoiceEvents.forEach((e, i) => {
    if (e.postBonds) e.postBonds[0].prior = after[ri].bondvoiceEvents[i].postBonds[0].prior;
  }));
  r = analyze(before, after, seeds);
  ok(r.verdict === 'NO-GO' && r.truthBad.some(x => /decline/.test(x)), 'wrong village caught: ' + JSON.stringify(r.truthBad));
  console.log('analyze-bondflip-b selftest: ' + n + '/' + n + ' passed');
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
module.exports = { analyze, classifyTable, stripForIdentity, classifyBondLine, truthAudit,
  bondStagingsOf, declinesOf, declineTemplate, OLD_BOND_POOL, OLD_DECLINE };
