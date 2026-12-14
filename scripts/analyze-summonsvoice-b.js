// analyze-summonsvoice-b.js — arm sim-summonsvoice-b analyzer
// (prereg evidence/2026-12-06/sim-summonsvoice-b-prereg.md §5).
// Judges paired before/after field corpora against the frozen
// bars: summons exposure, brief/opening/note variety,
// verbatim-repeat rate, truthful anchors, identity modulo the
// exact voice strip (prereg §4), guardrails, wall, validity.
// Usage: node scripts/analyze-summonsvoice-b.js --before
// <dir>[:<dir2>] --after <dir>[:<dir2>] --seeds <csv>
// [--out <json>]
//   node scripts/analyze-summonsvoice-b.js --selftest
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
      const fp = path.join(d, 'summonsvoice-b-s' + seed + '-field.json');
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
function events(r) { return (r.summonsEvents || []).filter(e => !e.refused); }
function distinct(vals) { return Array.from(new Set(vals)); }
function maxShare(vals) {
  if (!vals.length) return 0;
  const c = {};
  vals.forEach(v => { c[v] = (c[v] || 0) + 1; });
  return Math.max.apply(null, Object.values(c)) / vals.length;
}
// Chosen notes: sysSays lines equal to '📺 ' + a captured note,
// classified by choice index (0 stunt, 1 phone, 2 refuse).
function chosenNotes(r) {
  const out = [[], [], []];
  const noteChoice = {};
  events(r).forEach(e => (e.choices || []).forEach((c, i) => {
    if (c.note) (noteChoice['📺 ' + c.note] = noteChoice['📺 ' + c.note] || []).push(i);
  }));
  const budget = {};
  Object.keys(noteChoice).forEach(k => { budget[k] = noteChoice[k].length; });
  (r.sysSays || []).forEach(x => {
    const idxs = noteChoice[x.line];
    if (idxs && budget[x.line] > 0) {
      budget[x.line]--;
      out[idxs[0]].push(x.line.slice(3));
    }
  });
  return out;
}
function stripForIdentity(r) {
  const c = JSON.parse(JSON.stringify(r));
  delete c.mode; delete c.leg; delete c.summonsvoiceEnv;
  const voiceLines = {}; // exact sysSay line -> remaining strip budget
  const bump = line => { if (line) voiceLines[line] = (voiceLines[line] || 0) + 1; };
  (c.summonsEvents || []).forEach(e => {
    (e.opening || []).forEach(bump);
    if (e.brief) bump(e.brief);
    (e.choices || []).forEach(ch => { if (ch.note) bump('📺 ' + ch.note); });
    if (e.brief) e.brief = '<SUMMONSVOICE>';
    if (e.opening) e.opening = e.opening.map(() => '<SUMMONSVOICE>');
    (e.choices || []).forEach(ch => { if (ch.note) ch.note = '<SUMMONSVOICE>'; });
  });
  (c.sysSays || []).forEach(x => {
    if (voiceLines[x.line] > 0) { voiceLines[x.line]--; x.line = '<SUMMONSVOICE>'; }
  });
  return JSON.stringify(c);
}
const PACKAGE_GUARANTEE = /(care package (will|is yours|guaranteed)|guaranteed? (a )?care package|shakes a care package loose(?! if))/i;
const NO_COST_REFUSAL = /(no cost|nothing (happens|it costs)|costs? (you )?nothing|free to refuse)/i;
function truthAudit(rows) {
  const bad = [];
  rows.forEach(r => events(r).forEach((e, ei) => {
    const tag = 'seed ' + r.seed + ' event ' + ei;
    if (!/sixty seconds/.test(e.brief || '')) bad.push(tag + ' brief missing sixty-seconds anchor');
    if (!/Your body is the budget\./.test(e.brief || '')) bad.push(tag + ' brief missing body-budget anchor');
    if (PACKAGE_GUARANTEE.test(e.brief || '')) bad.push(tag + ' brief guarantees care package');
    const anchors = [/numbers tick/, /chat clocks it/, /say no/];
    (e.choices || []).forEach((c, ci) => {
      if (!anchors[ci] || !anchors[ci].test(c.note || '')) bad.push(tag + ' choice ' + ci + ' note missing anchor');
      if (PACKAGE_GUARANTEE.test(c.note || '')) bad.push(tag + ' choice ' + ci + ' note guarantees care package');
      if (ci === 2 && NO_COST_REFUSAL.test(c.note || '')) bad.push(tag + ' refuse note claims no cost');
    });
  }));
  return bad;
}
function analyze(before, after, seeds) {
  const perSeed = seeds.map((seed, i) => {
    const b = before[i], a = after[i];
    return {
      seed,
      beforeBriefs: events(b).length, afterBriefs: events(a).length,
      beforeRefused: (b.summonsEvents || []).filter(e => e.refused).length,
      afterRefused: (a.summonsEvents || []).filter(e => e.refused).length,
      identityOk: stripForIdentity(b) === stripForIdentity(a),
      beforeWon: !!b.won, afterWon: !!a.won,
      beforeDays: b.days, afterDays: a.days,
      beforeStanding: b.standing, afterStanding: a.standing,
      beforeMaxWave: b.maxWave, afterMaxWave: a.maxWave,
      beforeEnd: b.endReason, afterEnd: a.endReason,
    };
  });
  const briefsOf = rows => rows.flatMap(r => events(r).map(e => e.brief));
  const openingsOf = rows => rows.flatMap(r => events(r).map(e => JSON.stringify(e.opening || [])));
  const bBriefs = briefsOf(before), aBriefs = briefsOf(after);
  const bOpen = openingsOf(before), aOpen = openingsOf(after);
  const notesOf = rows => {
    const all = [[], [], []];
    rows.forEach(r => chosenNotes(r).forEach((arr, i) => all[i].push.apply(all[i], arr)));
    return all;
  };
  const bNotes = notesOf(before), aNotes = notesOf(after);
  const wb = wall(before), wa = wall(after);
  const validity = [];
  const check = (cond, msg) => { if (!cond) validity.push(msg); };
  before.forEach((r, i) => {
    check(r.arm === 'summonsvoice-b', 'before seed ' + seeds[i] + ' arm');
    check(r.policy === 'risk-aware', 'before seed ' + seeds[i] + ' policy');
    check(r.summonsvoiceEnv === '0', 'before seed ' + seeds[i] + ' summonsvoiceEnv');
    check((r.sysSays || []).length === r.sysSayCalls, 'before seed ' + seeds[i] + ' sysSay completeness');
    check((r.instrumentErrors || []).length === 0, 'before seed ' + seeds[i] + ' instrumentErrors');
    check(Array.isArray(r.allFights), 'before seed ' + seeds[i] + ' allFights');
    check(Array.isArray(r.summonsEvents), 'before seed ' + seeds[i] + ' summonsEvents');
  });
  after.forEach((r, i) => {
    check(r.arm === 'summonsvoice-b', 'after seed ' + seeds[i] + ' arm');
    check(r.policy === 'risk-aware', 'after seed ' + seeds[i] + ' policy');
    check(r.summonsvoiceEnv === null, 'after seed ' + seeds[i] + ' summonsvoiceEnv');
    check((r.sysSays || []).length === r.sysSayCalls, 'after seed ' + seeds[i] + ' sysSay completeness');
    check((r.instrumentErrors || []).length === 0, 'after seed ' + seeds[i] + ' instrumentErrors');
    check(Array.isArray(r.allFights), 'after seed ' + seeds[i] + ' allFights');
    check(Array.isArray(r.summonsEvents), 'after seed ' + seeds[i] + ' summonsEvents');
  });
  // Mechanics identity on captured events (labels/subs/next/costs).
  let mechanicsOk = true;
  seeds.forEach((seed, i) => {
    const shape = r => JSON.stringify((r.summonsEvents || []).map(e => ({
      day: e.day, count: e.count, refused: !!e.refused,
      choices: (e.choices || []).map(c => [c.label, c.sub, c.next, c.reqKcal, c.kcal, c.trauma]),
    })));
    if (shape(before[i]) !== shape(after[i])) mechanicsOk = false;
  });
  const truthBad = truthAudit(after);
  const bars = {
    exposureFloor: bBriefs.length >= 6,
    briefCountEqual: aBriefs.length === bBriefs.length &&
      perSeed.every(p => p.beforeBriefs === p.afterBriefs),
    controlVerbatim: bBriefs.length === 0 || distinct(bBriefs).length === 1,
    distinctBriefs: distinct(aBriefs).length >= 4,
    maxBriefShare: maxShare(aBriefs) <= 0.5,
    distinctOpenings: distinct(aOpen).length >= 3,
    distinctStuntNotes: aNotes[0].length < 4 || distinct(aNotes[0]).length >= 3,
    truth: truthBad.length === 0,
    mechanics: mechanicsOk,
    identity: perSeed.every(p => p.identityOk),
    guardrails: wa.wins >= wb.wins - 1 && wa.national >= wb.national - 1 &&
      wa.wave5 >= wb.wave5 - 1 && wa.medianSurvival >= wb.medianSurvival - 5 &&
      wa.lost <= wb.lost + 1,
    validity: validity.length === 0,
  };
  let verdict;
  if (!bars.validity) verdict = 'INVALID';
  else if (!bars.exposureFloor) verdict = 'INSUFFICIENT-DATA';
  else if (Object.values(bars).every(Boolean)) verdict = 'GO';
  else verdict = 'NO-GO';
  return {
    verdict, bars, validity, truthBad,
    exposure: {
      beforeBriefs: bBriefs.length, afterBriefs: aBriefs.length,
      beforeDistinctBriefs: distinct(bBriefs).length,
      afterDistinctBriefs: distinct(aBriefs).length,
      afterMaxBriefShare: maxShare(aBriefs),
      beforeDistinctOpenings: distinct(bOpen).length,
      afterDistinctOpenings: distinct(aOpen).length,
      beforeNotesTaken: bNotes.map(a => a.length),
      afterNotesTaken: aNotes.map(a => a.length),
      afterDistinctNotes: aNotes.map(a => distinct(a).length),
    },
    distinctAfterBriefs: distinct(aBriefs),
    distinctAfterOpenings: distinct(aOpen).map(s => JSON.parse(s)),
    distinctAfterNotes: aNotes.map(a => distinct(a)),
    wallBefore: wb, wallAfter: wa,
    identitySeeds: perSeed.filter(p => p.identityOk).length + '/' + seeds.length,
    perSeed,
  };
}
function selftest() {
  let n = 0;
  const ok = (c, m) => { if (!c) throw new Error('selftest FAIL: ' + m); n++; };
  const OLD_BRIEF = '📺 The brief: a promo stunt, live, sixty seconds, for the ratings. X\n\nYour body is the budget. Y';
  const mkEvent = (brief, stunt) => ({
    day: 40, count: 0, refused: false,
    opening: ['📺 RATINGS SUMMONS — a', '📺 "MOMENT"'],
    brief,
    choices: [
      { label: 'Do the stunt', sub: '200 kcal, 4 trauma — full commitment', next: 'WIN', reqKcal: 200, kcal: -200, trauma: 4, note: stunt },
      { label: 'Phone it in', sub: '2 trauma, minimum viable effort', next: 'LOSE', reqKcal: null, kcal: null, trauma: 2, note: 'small. The chat clocks it.' },
      { label: 'Refuse on camera', sub: 'the no is the content', next: 'REFUSE', reqKcal: null, kcal: null, trauma: null, note: 'you say no.' },
    ],
  });
  const mkRow = (seed, env, evts, extra) => Object.assign({
    seed, arm: 'summonsvoice-b', policy: 'risk-aware', summonsvoiceEnv: env,
    mode: env === '0' ? 'before' : 'after', leg: env === '0' ? 'before' : 'after',
    sysSays: evts.flatMap(e => [{ day: e.day, line: e.opening[0] }, { day: e.day, line: e.opening[1] },
      { day: e.day, line: e.brief }, { day: e.day, line: '📺 ' + e.choices[0].note }]),
    instrumentErrors: [], allFights: [], summonsEvents: evts,
    won: true, days: 90, standing: 300, maxWave: 5, endReason: 'won', scaleRank: 'regional', deaths: [{}],
  }, extra || {});
  const seeds = [1, 2, 3, 4, 5, 6, 7, 8];
  const briefVar = i => OLD_BRIEF.replace('X', 'variant ' + i);
  const stuntVar = i => 'commit ' + i + '. The numbers tick up.';
  const before = seeds.map(s => mkRow(s, '0', [mkEvent(OLD_BRIEF, stuntVar(0))]));
  before.forEach(r => { r.sysSayCalls = r.sysSays.length; });
  const after = seeds.map((s, i) => {
    const e = mkEvent(briefVar(i % 6), stuntVar(i % 6));
    e.opening = ['📺 RATINGS SUMMONS — open ' + (i % 6), '📺 "MOMENT ' + (i % 6) + '"'];
    const r = mkRow(s, null, [e]); r.sysSayCalls = r.sysSays.length; return r;
  });
  const good = analyze(before, after, seeds);
  ok(good.verdict === 'GO', 'varied corpus GO, got ' + good.verdict + ' ' + JSON.stringify(good.bars));
  ok(good.identitySeeds === '8/8', 'identity modulo strip 8/8');
  // Verbatim after leg => NO-GO (variety bars).
  const verbatim = seeds.map(s => { const r = mkRow(s, null, [mkEvent(OLD_BRIEF, stuntVar(0))]); r.sysSayCalls = r.sysSays.length; return r; });
  ok(analyze(before, verbatim, seeds).verdict === 'NO-GO', 'verbatim after NO-GO');
  // Thin exposure => INSUFFICIENT-DATA, never GO.
  const thinB = seeds.map(s => { const r = mkRow(s, '0', s <= 2 ? [mkEvent(OLD_BRIEF, stuntVar(0))] : []); r.sysSayCalls = r.sysSays.length; return r; });
  const thinA = seeds.map((s, i) => { const r = mkRow(s, null, s <= 2 ? [mkEvent(briefVar(i), stuntVar(i))] : []); r.sysSayCalls = r.sysSays.length; return r; });
  ok(analyze(thinB, thinA, seeds).verdict === 'INSUFFICIENT-DATA', 'thin exposure INSUFFICIENT');
  // Identity breach outside voice => NO-GO.
  const breach = JSON.parse(JSON.stringify(after));
  breach[0].standing = 999;
  const br = analyze(before, breach, seeds);
  ok(br.verdict === 'NO-GO' && !br.bars.identity, 'identity breach NO-GO');
  // Untruthful note (package guarantee) => truth bar fails.
  const lie = JSON.parse(JSON.stringify(after));
  lie[0].summonsEvents[0].choices[0].note = 'commit. The numbers tick up. A care package will arrive.';
  lie[0].sysSays[3].line = '📺 ' + lie[0].summonsEvents[0].choices[0].note;
  const lr = analyze(before, lie, seeds);
  ok(!lr.bars.truth && lr.verdict === 'NO-GO', 'package guarantee truth fail');
  // Mechanics drift (cost change) => mechanics bar fails.
  const drift = JSON.parse(JSON.stringify(after));
  drift[0].summonsEvents[0].choices[0].kcal = -100;
  ok(!analyze(before, drift, seeds).bars.mechanics, 'cost drift mechanics fail');
  // Control variety => controlVerbatim fails.
  const ctrlVar = seeds.map((s, i) => { const r = mkRow(s, '0', [mkEvent(briefVar(i % 3), stuntVar(0))]); r.sysSayCalls = r.sysSays.length; return r; });
  ok(!analyze(ctrlVar, after, seeds).bars.controlVerbatim, 'control variety detected');
  console.log('analyze-summonsvoice-b selftest: ' + n + '/' + n + ' ok');
}
if (require.main === module) {
  if (process.argv.includes('--selftest')) { selftest(); }
  else {
    const seeds = argvVal('--seeds', '').split(',').map(s => parseInt(s, 10)).filter(Number.isFinite);
    const before = loadLeg(argvVal('--before', ''), seeds);
    const after = loadLeg(argvVal('--after', ''), seeds);
    const res = analyze(before, after, seeds);
    const out = argvVal('--out', null);
    if (out) fs.writeFileSync(path.isAbsolute(out) ? out : path.join(REPO, out), JSON.stringify(res, null, 2) + '\n');
    console.log(JSON.stringify({ verdict: res.verdict, bars: res.bars, exposure: res.exposure,
      wallBefore: res.wallBefore, wallAfter: res.wallAfter, identitySeeds: res.identitySeeds,
      validity: res.validity, truthBad: res.truthBad }, null, 2));
  }
}
module.exports = { analyze, stripForIdentity, truthAudit };
