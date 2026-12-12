// analyze-acceptvoice-b.js — arm sim-acceptvoice-b analyzer
// (prereg evidence/2026-12-11/sim-acceptvoice-b-prereg.md §5:
// outcome-equivalence; identity diagnostic only).
// Usage: node scripts/analyze-acceptvoice-b.js --before
// <dir>[:<dir2>] --after <dir>[:<dir2>] --seeds <csv> [--out <json>]
//   node scripts/analyze-acceptvoice-b.js --selftest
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
      const fp = path.join(d, 'acceptvoice-b-s' + seed + '-field.json');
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
// Pool shapes (templates, {V} = village name) — must mirror
// src/js/bond-initiation.js exactly; indices 0-1 are pre-existing.
const BOND_ACCEPT_POOL = [
  '"Stick together, then." They look steadier already.',
  '"Then we watch each other\'s backs. Properly." Something in them settles.',
  '"You mean it. Good — bonded, then." They say it like a promise kept.',
  '"Good. I\'d rather face it with you beside me." A breath let out.',
  '"Bonded, then. Whatever comes, we answer together." They nod, firm.',
  '"Then it\'s settled. We look out for each other." Relief, plain and real.',
];
const LINK_ACCEPT_POOLS = {
  'visit': [
    '"Good. Tell them I remember their fires — and that we\'re ready." You carry the proposal to {V}.',
    '"Good — I\'ve sat by their fires. They\'ll listen." You carry the proposal to {V}.',
    '"Good. Their fires were kind to me — they\'ll hear us out." You carry the proposal to {V}.',
    '"Then ask. I remember their welcome; I\'ll vouch for them." You carry the proposal to {V}.',
    '"Good. I know their hearths. This link will hold." You carry the proposal to {V}.',
    '"Ask them. I\'ve eaten with them — they keep faith." You carry the proposal to {V}.',
  ],
  'seen-nearby': [
    '"Good. I\'ve watched their fires from the road. They\'ll listen." You carry the proposal to {V}.',
    '"Good. Their fires are close enough to trust — go and ask." You carry the proposal to {V}.',
    '"Good. I\'ve seen their smoke every morning. They endure." You carry the proposal to {V}.',
    '"Then go. Their fires are near, and steady." You carry the proposal to {V}.',
    '"Good — close neighbors make strong ones. Ask." You carry the proposal to {V}.',
    '"I\'ve watched their ridge fires. They\'re still standing. Ask." You carry the proposal to {V}.',
  ],
  'rumor': [
    '"Good. What I\'ve heard of them, I believe. Go and ask." You carry the proposal to {V}.',
    '"Good — the word on them is kind. Go and ask." You carry the proposal to {V}.',
    '"Good. Every word I\'ve heard of them is decent. Ask." You carry the proposal to {V}.',
    '"Then ask. Their name travels well." You carry the proposal to {V}.',
    '"Good. People speak of them with respect. Go." You carry the proposal to {V}.',
    '"Ask. What\'s said of them, I trust." You carry the proposal to {V}.',
  ],
  'default': [
    '"Good. I know them — they\'ll listen." You carry the proposal to {V}.',
    '"Good. Go and ask — I\'ll stand behind it." You carry the proposal to {V}.',
    '"Good. I know them well enough. Ask." You carry the proposal to {V}.',
    '"Then ask. I\'ll stand by the asking." You carry the proposal to {V}.',
    '"Good. They\'re the right neighbors. Go and ask." You carry the proposal to {V}.',
    '"Ask them. I trust my read on this." You carry the proposal to {V}.',
  ],
};
LINK_ACCEPT_POOLS['told'] = LINK_ACCEPT_POOLS['rumor'];
function poolForHow(how) { return LINK_ACCEPT_POOLS[how] || LINK_ACCEPT_POOLS['default']; }
function bondAcceptsOf(r) {
  return (r.bondvoiceEvents || [])
    .filter(e => e.channel === 'acceptBondProposal' && e.ok && e.line)
    .map(e => ({ day: e.day, vid: e.vid, line: e.line }));
}
function linkAcceptsOf(r) {
  return (r.bondvoiceEvents || [])
    .filter(e => e.channel === 'acceptLinkRaise' && e.ok && e.line)
    .map(e => ({ day: e.day, vid: e.vid, villageId: e.villageId,
      villageName: e.villageName || null, how: e.how || null, line: e.line,
      template: e.villageName ? e.line.split(e.villageName).join('{V}') : e.line }));
}
function truthAudit(before, after) {
  const bad = [];
  after.forEach(r => {
    bondAcceptsOf(r).forEach((e, ei) => {
      const tag = 'after seed ' + r.seed + ' bond accept ' + ei;
      if (!BOND_ACCEPT_POOL.includes(e.line))
        bad.push(tag + ' not a bond-accept pool line: ' + e.line);
      if (/\d/.test(e.line)) bad.push(tag + ' numeral in line: ' + e.line);
    });
    linkAcceptsOf(r).forEach((e, ei) => {
      const tag = 'after seed ' + r.seed + ' link accept ' + ei + ' how=' + e.how;
      if (!poolForHow(e.how).includes(e.template))
        bad.push(tag + ' template not a pool shape for its how / pending village '
          + e.villageName + ': ' + e.line);
      if (/\d/.test(e.template)) bad.push(tag + ' numeral in template: ' + e.template);
      if (e.villageName && !e.line.endsWith('You carry the proposal to ' + e.villageName + '.'))
        bad.push(tag + ' carry does not name pending village: ' + e.line);
    });
  });
  before.forEach(r => {
    bondAcceptsOf(r).forEach((e, ei) => {
      if (e.line !== BOND_ACCEPT_POOL[0])
        bad.push('before seed ' + r.seed + ' bond accept ' + ei
          + ' not old verbatim: ' + e.line);
    });
    linkAcceptsOf(r).forEach((e, ei) => {
      if (!poolForHow(e.how).slice(0, 2).includes(e.template))
        bad.push('before seed ' + r.seed + ' link accept ' + ei + ' how=' + e.how
          + ' not in old 2-pool: ' + e.line);
    });
  });
  return bad;
}
function stripForIdentity(r) {
  const c = JSON.parse(JSON.stringify(r));
  delete c.mode; delete c.leg; delete c.acceptvoiceEnv;
  const voiceLines = [];
  (c.bondvoiceEvents || []).forEach(e => {
    if (e.line) { voiceLines.push(e.line); e.line = '<ACCEPTVOICE>'; }
    ['preBonds', 'postBonds'].forEach(k => {
      (e[k] || []).forEach(x => { if (x.line) { voiceLines.push(x.line); x.line = '<ACCEPTVOICE>'; } });
    });
  });
  (c.sysSays || []).forEach(x => {
    if (typeof x.line === 'string') {
      voiceLines.forEach(v => {
        if (v && x.line.includes(v)) x.line = x.line.split(v).join('<ACCEPTVOICE>');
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
function consecCounts(rows, ofFn, keyFn) {
  let consec = 0, consecSpeaker = 0;
  rows.forEach(r => {
    const evs = ofFn(r);
    for (let i = 1; i < evs.length; i++) if (keyFn(evs[i]) === keyFn(evs[i - 1])) consec++;
    const lastBySpeaker = {};
    evs.forEach(e => {
      if (lastBySpeaker[e.vid] === keyFn(e)) consecSpeaker++;
      lastBySpeaker[e.vid] = keyFn(e);
    });
  });
  return { consec, consecSpeaker };
}
function analyze(before, after, seeds) {
  const perSeed = seeds.map((seed, i) => ({
    seed,
    beforeLinkAccepts: linkAcceptsOf(before[i]).length,
    afterLinkAccepts: linkAcceptsOf(after[i]).length,
    beforeBondAccepts: bondAcceptsOf(before[i]).length,
    afterBondAccepts: bondAcceptsOf(after[i]).length,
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
  const bLink = before.flatMap(linkAcceptsOf), aLink = after.flatMap(linkAcceptsOf);
  const bBond = before.flatMap(bondAcceptsOf), aBond = after.flatMap(bondAcceptsOf);
  const bLT = bLink.map(e => e.template), aLT = aLink.map(e => e.template);
  const bBL = bBond.map(e => e.line), aBL = aBond.map(e => e.line);
  const linkConsec = consecCounts(after, linkAcceptsOf, e => e.template);
  const linkConsecBefore = consecCounts(before, linkAcceptsOf, e => e.template);
  const bondConsec = consecCounts(after, bondAcceptsOf, e => e.line);
  const truthBad = truthAudit(before, after);
  const wb = wall(before), wa = wall(after);
  const identityOk = perSeed.filter(x => x.identityOk).length;
  const validity = [];
  const checkLeg = (rows, env, label) => rows.forEach((r, i) => {
    if (r.arm !== 'acceptvoice-b') validity.push(label + ' seed ' + seeds[i] + ' arm ' + r.arm);
    if (r.acceptvoiceEnv !== env) validity.push(label + ' seed ' + seeds[i] + ' env ' + r.acceptvoiceEnv);
    if (r.bondvoice2Env !== null) validity.push(label + ' seed ' + seeds[i] + ' bondvoice2Env ' + r.bondvoice2Env);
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
  const insufficient = bLink.length < 30 || aLink.length < 30;
  const bondFieldStaged = aBond.length >= 8;
  const bars = {
    insufficient,
    linkVariety: aLink.length >= 0.5 * bLink.length && aLink.length <= 2.0 * bLink.length
      && distinct(aLT).length >= 5
      && distinct(aLT).length > distinct(bLT).length
      && maxShare(aLT) <= 0.40 && maxShare(aLT) < maxShare(bLT)
      && linkConsec.consec === 0 && linkConsec.consecSpeaker === 0,
    bondVariety: !bondFieldStaged || (distinct(aBL).length >= 4
      && maxShare(aBL) <= 0.40
      && bondConsec.consec === 0 && bondConsec.consecSpeaker === 0),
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
    : (bars.linkVariety && bars.bondVariety && bars.truth
      && bars.guardrails && bars.validity) ? 'GO' : 'NO-GO';
  // Pilot extension rule (prereg §5), evaluated on whatever n given.
  const extension = bars.validity && bars.truth && aLink.length >= 15
    && (distinct(aLT).length > distinct(bLT).length
      || maxShare(aLT) < maxShare(bLT))
    && wa.national >= wb.national - 2 && wa.wins >= wb.wins - 2
    && wa.lost <= wb.lost + 2 && wa.medianSurvival >= wb.medianSurvival - 10
    && wa.deaths <= wb.deaths * 1.25;
  const lineCounts = vals => {
    const c = {};
    vals.forEach(v => { c[v] = (c[v] || 0) + 1; });
    return Object.entries(c).sort((x, y) => y[1] - x[1]).map(([line, n]) => ({ line, n }));
  };
  const howCounts = evs => {
    const c = {};
    evs.forEach(e => { c[e.how || 'default'] = (c[e.how || 'default'] || 0) + 1; });
    return c;
  };
  return {
    verdict, bars, extension, perSeed,
    exposure: { beforeLinkAccepts: bLink.length, afterLinkAccepts: aLink.length,
      beforeBondAccepts: bBond.length, afterBondAccepts: aBond.length,
      bondFieldStaged,
      beforeHow: howCounts(bLink), afterHow: howCounts(aLink) },
    variety: { linkBeforeDistinct: distinct(bLT).length, linkAfterDistinct: distinct(aLT).length,
      linkBeforeMaxShare: maxShare(bLT), linkAfterMaxShare: maxShare(aLT),
      linkConsecutiveVerbatimAfter: linkConsec.consec,
      linkConsecutiveVerbatimBefore: linkConsecBefore.consec,
      linkSameSpeakerConsecutiveAfter: linkConsec.consecSpeaker,
      bondBeforeDistinct: distinct(bBL).length, bondAfterDistinct: distinct(aBL).length,
      bondBeforeMaxShare: maxShare(bBL), bondAfterMaxShare: maxShare(aBL),
      bondConsecutiveVerbatimAfter: bondConsec.consec,
      bondSameSpeakerConsecutiveAfter: bondConsec.consecSpeaker,
      afterLinkTemplates: lineCounts(aLT), beforeLinkTemplates: lineCounts(bLT),
      afterBondLines: lineCounts(aBL), beforeBondLines: lineCounts(bBL),
      afterLinkLinesSample: aLink.slice(0, 12).map(e => ({ seedDay: e.day, how: e.how, line: e.line })) },
    truthBad, validity, identityOk, seeds: seeds.length,
    wallBefore: wb, wallAfter: wa,
  };
}
function selftest() {
  let n = 0; const ok = (c, m) => { if (!c) throw new Error('selftest: ' + m); n++; };
  const mkRow = (seed, env, events) => ({
    seed, arm: 'acceptvoice-b', policy: 'risk-aware', censusEnv: '1', talkEnv: null, raiserEnv: null, turnpickEnv: null,
    acceptvoiceEnv: env, bondvoice2Env: null, raisevoiceEnv: null,
    mode: env === '0' ? 'before' : 'after', leg: env === '0' ? 'before' : 'after',
    won: true, days: 90, standing: 300, maxWave: 5, scaleRank: 'regional', endReason: 'won',
    deaths: [], instrumentErrors: [], allFights: [],
    sysSays: events.filter(e => e.line).map((e, i) => ({ day: e.day, seq: i + 1, line: e.line })),
    sysSayCalls: events.filter(e => e.line).length,
    secondlinkDaily: [{ day: 90, activeLinks: 1, pendingRaises: [], table: { seat: 'none', waiting: false, done: false, previewSeat: null, previewReady: false } }], sitSummary: {},
    secondlinkEvents: [], bondvoiceEvents: events,
  });
  const linkEv = (i, template, how) => ({ day: 30 + i, channel: 'acceptLinkRaise',
    vid: 'v' + (i % 4), villageId: 'stonebridge', villageName: 'Stonebridge',
    how: how || 'rumor', ok: true, line: template.replace('{V}', 'Stonebridge') });
  const bondEv = (i, line) => ({ day: 40 + i, channel: 'acceptBondProposal',
    vid: 'v' + (i % 4), ok: true, line });
  const seeds = Array.from({ length: 16 }, (_, i) => 193101 + i);
  // GO-shaped: before old 2-pool rumor + verbatim bond; after cycles 6.
  const beforeEv = () => Array.from({ length: 4 }, (_, i) =>
    linkEv(i, LINK_ACCEPT_POOLS.rumor[i % 2])).concat([bondEv(0, BOND_ACCEPT_POOL[0])]);
  const afterEv = s => Array.from({ length: 4 }, (_, i) =>
    linkEv(i, LINK_ACCEPT_POOLS.rumor[(s + i) % 6]))
    .concat([bondEv(0, BOND_ACCEPT_POOL[s % 6])]);
  let before = seeds.map(s => mkRow(s, '0', beforeEv()));
  let after = seeds.map(s => mkRow(s, '1', afterEv(s)));
  let r = analyze(before, after, seeds);
  ok(r.verdict === 'GO', 'varied after => GO, got ' + r.verdict + ' ' + JSON.stringify(r.bars) + ' ' + JSON.stringify(r.truthBad));
  // Verbatim after (old pools only) => NO-GO.
  r = analyze(before, seeds.map(s => mkRow(s, '1', beforeEv())), seeds);
  ok(r.verdict === 'NO-GO', 'verbatim after => NO-GO, got ' + r.verdict);
  // Thin link exposure => INSUFFICIENT.
  const thinB = seeds.map((s, i) => mkRow(s, '0', i < 2 ? beforeEv() : []));
  const thinA = seeds.map((s, i) => mkRow(s, '1', i < 2 ? afterEv(s) : []));
  r = analyze(thinB, thinA, seeds);
  ok(r.verdict === 'INSUFFICIENT-DATA', 'thin => INSUFFICIENT, got ' + r.verdict);
  // Identity divergence diagnostic only.
  after = seeds.map(s => mkRow(s, '1', afterEv(s)));
  after[0].standing = 999;
  r = analyze(before, after, seeds);
  ok(r.verdict === 'GO' && r.identityOk === 15, 'identity diagnostic-only, got ' + r.verdict + ' id ' + r.identityOk);
  // Deaths guardrail breach => NO-GO despite variety.
  after = seeds.map(s => mkRow(s, '1', afterEv(s)));
  before.forEach(row => { row.deaths = new Array(100); });
  after.forEach(row => { row.deaths = new Array(120); });
  r = analyze(before, after, seeds);
  ok(r.verdict === 'NO-GO' && !r.bars.guardrails, 'deaths breach caught');
  before.forEach(row => { row.deaths = []; });
  // National guardrail breach => NO-GO.
  after = seeds.map(s => mkRow(s, '1', afterEv(s)));
  before.forEach(row => { row.scaleRank = 'national'; });
  r = analyze(before, after, seeds);
  ok(r.verdict === 'NO-GO' && !r.bars.guardrails, 'national breach caught');
  before.forEach(row => { row.scaleRank = 'regional'; });
  // Wrong-how template (visit wording under rumor) => truth NO-GO.
  after = seeds.map(s => mkRow(s, '1', afterEv(s)));
  after[1].bondvoiceEvents[0] = linkEv(0, LINK_ACCEPT_POOLS.visit[2], 'rumor');
  after[1].sysSays[0].line = after[1].bondvoiceEvents[0].line;
  r = analyze(before, after, seeds);
  ok(r.verdict === 'NO-GO' && !r.bars.truth, 'wrong-how caught: ' + JSON.stringify(r.truthBad));
  // Wrong-village carry => truth NO-GO.
  after = seeds.map(s => mkRow(s, '1', afterEv(s)));
  after[1].bondvoiceEvents[0].line =
    LINK_ACCEPT_POOLS.rumor[2].replace('{V}', 'Ashford');
  after[1].sysSays[0].line = after[1].bondvoiceEvents[0].line;
  r = analyze(before, after, seeds);
  ok(r.verdict === 'NO-GO' && r.truthBad.length > 0, 'wrong village caught: ' + JSON.stringify(r.truthBad));
  // Bond field-staged but verbatim => NO-GO (bond bar bites at >=8).
  after = seeds.map(s => mkRow(s, '1', afterEv(s)
    .concat([bondEv(1, BOND_ACCEPT_POOL[0])])));
  r = analyze(before, after, seeds);
  ok(r.exposure.bondFieldStaged && r.verdict === 'NO-GO' && !r.bars.bondVariety,
    'bond verbatim at floor caught, got ' + r.verdict);
  console.log('analyze-acceptvoice-b selftest: ' + n + '/' + n + ' passed');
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
module.exports = { analyze, classifyTable, stripForIdentity, truthAudit,
  bondAcceptsOf, linkAcceptsOf, BOND_ACCEPT_POOL, LINK_ACCEPT_POOLS, poolForHow };
