// analyze-showendvoice-b.js — arm sim-showendvoice-b analyzer
// (prereg evidence/2026-12-06/sim-showendvoice-b-prereg.md §5).
// Usage: node scripts/analyze-showendvoice-b.js --before
// <dir>[:<dir2>] --after <dir>[:<dir2>] --seeds <csv> [--out <json>]
//   node scripts/analyze-showendvoice-b.js --selftest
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
      const fp = path.join(d, 'showendvoice-b-s' + seed + '-field.json');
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
function wall(rows) {
  return {
    seeds: rows.length,
    national: rows.filter(r => r.scaleRank === 'national' || r.scaleRank === 'global').length,
    wins: rows.filter(r => r.won).length,
    wave4: rows.filter(r => (r.maxWave || 1) >= 4).length,
    wave5: rows.filter(r => (r.maxWave || 1) >= 5).length,
    medianSurvival: median(rows.map(r => r.days || 0)),
    lost: rows.filter(r => ['village-lost', 'village-dead', 'pop-zero'].includes(r.endReason)).length,
    maxStanding: Math.max.apply(null, rows.map(r => r.standing || 0).concat([0])),
    deaths: rows.reduce((a, r) => a + (r.deaths || []).length, 0),
  };
}
function distinct(vals) { return Array.from(new Set(vals)); }
function maxShare(vals) {
  if (!vals.length) return 0;
  const c = {};
  vals.forEach(v => { c[v] = (c[v] || 0) + 1; });
  return Math.max.apply(null, Object.values(c)) / vals.length;
}
// Surface of a landing event's pooled lines. Beat copy present =>
// surface 'beat' (show-specific, not pooled, excluded from
// variety counts but identity-stripped as captured landing line).
function surfaceOf(e) {
  if (e.kind === 'summons') return e.outcome === 'won' ? 'summonsWon'
    : e.outcome === 'lost' ? 'summonsLost' : 'refused';
  if (e.outcome === 'won') return e.beatHas && e.beatHas.win ? 'beat' : 'wonFallback';
  if (e.outcome === 'lost') return e.beatHas && e.beatHas.lose ? 'beat' : 'lostFallback';
  if (e.outcome === 'mixed') return e.beatHas && e.beatHas.mixed ? 'beat' : 'mixedFallback';
  return 'refused';
}
function landingShapes(rows) {
  const out = [];
  rows.forEach(r => (r.showEndEvents || []).forEach(e => {
    const surf = surfaceOf(e);
    if (surf === 'beat') return;
    // Favor-announcement lines (apAdjustFavor |n|>=3) ride along in
    // the capture; they are not a pooled surface.
    (e.landingLines || []).filter(l => !/^[\u{1F4C8}\u{1F4C9}]/u.test(l)).forEach(l => out.push(surf + '|' + l));
  }));
  return out;
}
function firstLines(rows) {
  return rows.flatMap(r => (r.broadcastStarts || []).filter(b => b.firstLine).map(b => b.firstLine));
}
function stripForIdentity(r) {
  const c = JSON.parse(JSON.stringify(r));
  delete c.mode; delete c.leg; delete c.showendvoiceEnv;
  const voiceLines = {};
  const bump = line => { if (line) voiceLines[line] = (voiceLines[line] || 0) + 1; };
  (c.showEndEvents || []).forEach(e => {
    (e.landingLines || []).forEach(bump);
    if (e.landingLines) e.landingLines = e.landingLines.map(() => '<SHOWENDVOICE>');
    if (e.lines) e.lines = e.lines.map(l =>
      /presses something humming|Prize: the System|Broadcast over|───/.test(l) ? l : '<SHOWENDVOICE>');
  });
  (c.broadcastEvents || []).forEach(e => { bump(e.sysLine); e.voice = '<SHOWENDVOICE>'; e.text = '<SHOWENDVOICE>'; e.sysLine = '<SHOWENDVOICE>'; });
  (c.broadcastStarts || []).forEach(b => { if (b.firstLine) b.firstLine = '<SHOWENDVOICE>'; });
  (c.sysSays || []).forEach(x => {
    if (voiceLines[x.line] > 0) { voiceLines[x.line]--; x.line = '<SHOWENDVOICE>'; }
  });
  return JSON.stringify(c);
}
const PACKAGE_GUARANTEE = /(care package (will|is yours|guaranteed)|guaranteed? (a )?care package)/i;
const NO_COST_REFUSAL = /(no cost|nothing (happens|it costs)|costs? (you )?nothing|free to refuse)/i;
const ACT_CLAIM = /(interpretive dance|song about hunger|juggl|turnip|speech about|reenact)/i;
function truthAudit(rows) {
  const bad = [];
  rows.forEach(r => (r.showEndEvents || []).forEach((e, ei) => {
    const surf = surfaceOf(e);
    const tag = 'seed ' + r.seed + ' event ' + ei + ' ' + surf;
    (e.landingLines || []).filter(l => !/^[\u{1F4C8}\u{1F4C9}]/u.test(l)).forEach(l => {
      if (PACKAGE_GUARANTEE.test(l)) bad.push(tag + ' guarantees care package: ' + l);
      if (surf === 'summonsWon' && !/numbers tick/.test(l) && !/no care package/i.test(l))
        bad.push(tag + ' missing numbers-tick anchor: ' + l);
      if (surf === 'summonsWon' && ACT_CLAIM.test(l)) bad.push(tag + ' claims specific act: ' + l);
      if (surf === 'summonsLost' && /\+1 showbiz favor/.test(l) === false
        && !/(phoned|phone it|minimum viable|smallest possible|eleven percent)/i.test(l))
        bad.push(tag + ' missing phoned-in anchor: ' + l);
      if (surf === 'summonsLost' && !/\+1 showbiz favor/.test(l)
        && !/numbers don't move up/.test(l))
        bad.push(tag + ' missing numbers-dont-move anchor: ' + l);
      if (surf === 'refused' && !/say no/i.test(l)) bad.push(tag + ' missing say-no anchor: ' + l);
      if (surf === 'refused' && NO_COST_REFUSAL.test(l)) bad.push(tag + ' claims no-cost refusal: ' + l);
      if (/no care package/i.test(l) && surf !== 'summonsWon')
        bad.push(tag + ' no-package line on wrong surface: ' + l);
    });
  }));
  return bad;
}
function analyze(before, after, seeds) {
  const perSeed = seeds.map((seed, i) => ({
    seed,
    beforeLandings: (before[i].showEndEvents || []).length,
    afterLandings: (after[i].showEndEvents || []).length,
    beforeBroadcasts: (before[i].broadcastStarts || []).length,
    afterBroadcasts: (after[i].broadcastStarts || []).length,
    identityOk: stripForIdentity(before[i]) === stripForIdentity(after[i]),
    beforeWon: !!before[i].won, afterWon: !!after[i].won,
    beforeDays: before[i].days, afterDays: after[i].days,
    beforeStanding: before[i].standing, afterStanding: after[i].standing,
    beforeMaxWave: before[i].maxWave, afterMaxWave: after[i].maxWave,
    beforeEnd: before[i].endReason, afterEnd: after[i].endReason,
  }));
  const bShapes = landingShapes(before), aShapes = landingShapes(after);
  const bFirst = firstLines(before), aFirst = firstLines(after);
  const bLand = perSeed.reduce((a, x) => a + x.beforeLandings, 0);
  const aLand = perSeed.reduce((a, x) => a + x.afterLandings, 0);
  const bBc = perSeed.reduce((a, x) => a + x.beforeBroadcasts, 0);
  // Verbatim control: per-surface distinct == 1 in before leg
  // (summonsLost carries main+note = 2 shapes, one per line slot).
  const surfDistinct = {};
  bShapes.forEach(s => {
    const surf = s.split('|')[0];
    (surfDistinct[surf] = surfDistinct[surf] || new Set()).add(s);
  });
  const controlOk = Object.keys(surfDistinct).every(surf =>
    surfDistinct[surf].size <= (surf === 'summonsLost' ? 2 : surf === 'summonsWon' ? 2 : 1));
  const truthBad = truthAudit(after);
  const wb = wall(before), wa = wall(after);
  const identityOk = perSeed.filter(x => x.identityOk).length;
  const validity = [];
  before.forEach((r, i) => {
    if (r.arm !== 'showendvoice-b') validity.push('before seed ' + seeds[i] + ' arm ' + r.arm);
    if (r.showendvoiceEnv !== '0') validity.push('before seed ' + seeds[i] + ' env ' + r.showendvoiceEnv);
    if (r.policy !== 'risk-aware') validity.push('before seed ' + seeds[i] + ' policy ' + r.policy);
  });
  after.forEach((r, i) => {
    if (r.arm !== 'showendvoice-b') validity.push('after seed ' + seeds[i] + ' arm ' + r.arm);
    if (r.showendvoiceEnv !== null) validity.push('after seed ' + seeds[i] + ' env ' + r.showendvoiceEnv);
    if (r.policy !== 'risk-aware') validity.push('after seed ' + seeds[i] + ' policy ' + r.policy);
  });
  const insufficient = bLand < 8 || bBc < 12;
  const bars = {
    insufficient,
    variety: aLand === bLand && perSeed.every(x => x.beforeLandings === x.afterLandings)
      && controlOk && distinct(aShapes).length >= 4 && maxShare(aShapes) <= 0.5
      && distinct(aFirst).length >= 4 && maxShare(aFirst) <= 0.5,
    truth: truthBad.length === 0,
    identity: identityOk === seeds.length,
    guardrails: wa.wins >= wb.wins - 1 && wa.national >= wb.national - 1
      && wa.wave5 >= wb.wave5 - 1 && wa.medianSurvival >= wb.medianSurvival - 5
      && wa.lost <= wb.lost + 1,
    validity: validity.length === 0,
  };
  const verdict = insufficient ? 'INSUFFICIENT-DATA'
    : (bars.variety && bars.truth && bars.identity && bars.guardrails && bars.validity) ? 'GO' : 'NO-GO';
  return {
    verdict, bars, perSeed,
    exposure: { beforeLandings: bLand, afterLandings: aLand, beforeBroadcasts: bBc,
      afterBroadcasts: perSeed.reduce((a, x) => a + x.afterBroadcasts, 0),
      beforeBroadcastBeats: before.reduce((a, r) => a + (r.broadcastEvents || []).length, 0),
      afterBroadcastBeats: after.reduce((a, r) => a + (r.broadcastEvents || []).length, 0) },
    landing: { beforeDistinct: distinct(bShapes).length, afterDistinct: distinct(aShapes).length,
      afterMaxShare: maxShare(aShapes), beforeMaxShare: maxShare(bShapes),
      afterShapes: distinct(aShapes), controlOk,
      surfDistinctBefore: Object.fromEntries(Object.entries(surfDistinct).map(([k, v]) => [k, v.size])) },
    broadcast: { beforeFirstDistinct: distinct(bFirst).length, afterFirstDistinct: distinct(aFirst).length,
      beforeFirstMaxShare: maxShare(bFirst), afterFirstMaxShare: maxShare(aFirst),
      beforeDistinctLines: distinct(before.flatMap(r => (r.broadcastEvents || []).map(e => e.sysLine))).length,
      afterDistinctLines: distinct(after.flatMap(r => (r.broadcastEvents || []).map(e => e.sysLine))).length,
      afterFirstLines: distinct(aFirst) },
    truthBad, validity, identityOk, seeds: seeds.length,
    wallBefore: wb, wallAfter: wa,
  };
}
function selftest() {
  let n = 0; const ok = (c, m) => { if (!c) throw new Error('selftest: ' + m); n++; };
  const mkRow = (seed, env, landLine, firstLine) => ({
    seed, arm: 'showendvoice-b', policy: 'risk-aware', showendvoiceEnv: env,
    mode: env === '0' ? 'before' : 'after', leg: env === '0' ? 'before' : 'after',
    won: true, days: 90, standing: 300, maxWave: 5, scaleRank: 'regional', endReason: 'won',
    deaths: [], sysSays: [{ day: 40, seq: 1, line: landLine }, { day: 40, seq: 2, line: firstLine }],
    showEndEvents: [{ day: 40, kind: 'summons', showId: null, outcome: 'won', participant: 'player',
      beatHas: { win: false, lose: false, mixed: false }, lines: [landLine], landingLines: [landLine] }],
    broadcastEvents: [{ day: 40, beat: 'SHOW_WON', voice: 'v', text: 't', sysLine: firstLine }],
    broadcastStarts: [{ day: 40, kind: 'summons', showId: null, firstLine }],
  });
  const seeds = Array.from({ length: 16 }, (_, i) => 177101 + i);
  // GO-shaped: varied after lines.
  let before = seeds.map(s => mkRow(s, '0', '📺 Stunt delivered. The numbers tick up.', '📺 PBP: first'));
  let after = seeds.map((s, i) => mkRow(s, null,
    '📺 Variant ' + (i % 6) + ' — the numbers tick up.', '📺 PBP: first ' + (i % 6)));
  let r = analyze(before, after, seeds);
  ok(r.verdict === 'GO', 'varied after => GO, got ' + r.verdict + ' ' + JSON.stringify(r.bars));
  // Verbatim after => NO-GO.
  after = seeds.map(s => mkRow(s, null, '📺 Stunt delivered. The numbers tick up.', '📺 PBP: first'));
  r = analyze(before, after, seeds);
  ok(r.verdict === 'NO-GO', 'verbatim after => NO-GO');
  // Thin exposure => INSUFFICIENT.
  const thinB = seeds.map((s, i) => i < 4 ? mkRow(s, '0', '📺 Stunt delivered. The numbers tick up.', '📺 PBP: first')
    : Object.assign(mkRow(s, '0', 'x', 'y'), { showEndEvents: [], broadcastStarts: [], broadcastEvents: [], sysSays: [] }));
  const thinA = seeds.map((s, i) => i < 4 ? mkRow(s, null, '📺 V' + i + ' numbers tick up.', '📺 PBP: f' + i)
    : Object.assign(mkRow(s, null, 'x', 'y'), { showEndEvents: [], broadcastStarts: [], broadcastEvents: [], sysSays: [] }));
  r = analyze(thinB, thinA, seeds);
  ok(r.verdict === 'INSUFFICIENT-DATA', 'thin => INSUFFICIENT, got ' + r.verdict);
  // Identity breach.
  after = seeds.map((s, i) => mkRow(s, null, '📺 Variant ' + (i % 6) + ' — the numbers tick up.', '📺 PBP: first ' + (i % 6)));
  after[0].standing = 999;
  r = analyze(before, after, seeds);
  ok(r.verdict === 'NO-GO' && !r.bars.identity, 'identity breach caught');
  // Untruthful line (package guarantee).
  after = seeds.map((s, i) => mkRow(s, null, '📺 Variant ' + (i % 6) + ' numbers tick up, care package will arrive.', '📺 PBP: first ' + (i % 6)));
  r = analyze(before, after, seeds);
  ok(r.verdict === 'NO-GO' && !r.bars.truth, 'package guarantee caught');
  // Control variety (before already varied) => NO-GO.
  before = seeds.map((s, i) => mkRow(s, '0', '📺 Before variant ' + (i % 6) + ' numbers tick up.', '📺 PBP: first'));
  after = seeds.map((s, i) => mkRow(s, null, '📺 Variant ' + (i % 6) + ' — the numbers tick up.', '📺 PBP: first ' + (i % 6)));
  r = analyze(before, after, seeds);
  ok(r.verdict === 'NO-GO' && !r.landing.controlOk, 'control variety caught');
  console.log('analyze-showendvoice-b selftest: ' + n + '/' + n + ' passed');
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
module.exports = { analyze, stripForIdentity, surfaceOf };
