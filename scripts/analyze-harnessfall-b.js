// analyze-harnessfall-b.js — arm sim-harnessfall-b analyzer (prereg
// evidence/2026-12-06/sim-harnessfall-b-prereg.md §5). Judges paired
// before/after field corpora against the frozen bars: refusal-line
// spam (pooled + max per seed-day), mechanism (blocked skips /
// fallthroughs, refusal lines == skips after), identity on
// unexposed seeds, guardrails, wall numbers, validity.
// Usage: node scripts/analyze-harnessfall-b.js --before <dir>[:<dir2>]
//   --after <dir>[:<dir2>] --seeds <csv> [--out <json>]
//   node scripts/analyze-harnessfall-b.js --selftest
'use strict';
const fs = require('fs');
const path = require('path');
const REPO = path.join(__dirname, '..');
const REFUSAL_RE = /don't have the body for that/;

function argvVal(flag, dflt) {
  return process.argv.includes(flag) ? process.argv[process.argv.indexOf(flag) + 1] : dflt;
}
function loadLeg(dirArg, seeds) {
  const dirs = String(dirArg).split(':').map(d => path.isAbsolute(d) ? d : path.join(REPO, d));
  return seeds.map(seed => {
    for (const d of dirs) {
      const fp = path.join(d, 'harnessfall-b-s' + seed + '-field.json');
      if (fs.existsSync(fp)) return JSON.parse(fs.readFileSync(fp, 'utf8'));
    }
    throw new Error('missing per-seed file for seed ' + seed + ' in ' + dirs.join(':'));
  });
}
function refusalStats(r) {
  const perDay = {};
  let total = 0;
  for (const x of (r.sysSays || [])) {
    if (REFUSAL_RE.test(x.line || '')) { total++; perDay[x.day] = (perDay[x.day] || 0) + 1; }
  }
  const days = Object.keys(perDay).map(d => ({ day: +d, count: perDay[d] }))
    .sort((a, b) => b.count - a.count);
  return { total, maxPerDay: days.length ? days[0].count : 0, days };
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
    maxStanding: Math.max.apply(null, rows.map(r => r.standing || 0)),
    deaths: rows.reduce((a, r) => a + (r.deaths || []).length, 0),
  };
}
function stripForIdentity(r) {
  const c = JSON.parse(JSON.stringify(r));
  delete c.mode; delete c.leg; delete c.fallthroughEnv;
  return JSON.stringify(c);
}
function analyze(before, after, seeds) {
  const perSeed = seeds.map((seed, i) => {
    const b = before[i], a = after[i];
    const br = refusalStats(b), ar = refusalStats(a);
    const skips = (a.harnessSummary || {}).harnessContestBlockedSkips || 0;
    const unexposed = br.total === 0 && skips === 0;
    return {
      seed,
      beforeRefusals: br.total, beforeMaxPerDay: br.maxPerDay, beforeDays: br.days.slice(0, 5),
      afterRefusals: ar.total, afterMaxPerDay: ar.maxPerDay, afterDays: ar.days.slice(0, 5),
      afterBlockedSkips: skips,
      afterFallthroughs: (a.harnessSummary || {}).harnessContestFallthroughs || 0,
      afterFallthroughRefusals: (a.harnessSummary || {}).harnessContestFallthroughRefusals || 0,
      beforeAllBlocked: (b.harnessSummary || {}).harnessContestAllBlocked || 0,
      afterAllBlocked: (a.harnessSummary || {}).harnessContestAllBlocked || 0,
      unexposed,
      identityOk: unexposed ? stripForIdentity(b) === stripForIdentity(a) : null,
      beforeWon: !!b.won, afterWon: !!a.won,
      beforeDays: b.days, afterDays: a.days,
      beforeStanding: b.standing, afterStanding: a.standing,
      beforeMaxWave: b.maxWave, afterMaxWave: a.maxWave,
      beforeEnd: b.endReason, afterEnd: a.endReason,
    };
  });
  const sum = (rows, k) => rows.reduce((x, r) => x + r[k], 0);
  const beforePooled = sum(perSeed, 'beforeRefusals');
  const afterPooled = sum(perSeed, 'afterRefusals');
  const afterMaxPerDay = Math.max.apply(null, perSeed.map(r => r.afterMaxPerDay).concat([0]));
  const skipsPooled = sum(perSeed, 'afterBlockedSkips');
  const fallPooled = sum(perSeed, 'afterFallthroughs');
  const wb = wall(before), wa = wall(after);
  const validity = [];
  const check = (cond, msg) => { if (!cond) validity.push(msg); };
  before.forEach((r, i) => {
    check(r.arm === 'harnessfall-b', 'before seed ' + seeds[i] + ' arm');
    check(r.policy === 'competent', 'before seed ' + seeds[i] + ' policy');
    check(r.fallthroughEnv === '0', 'before seed ' + seeds[i] + ' fallthroughEnv');
    check((r.sysSays || []).length === r.sysSayCalls, 'before seed ' + seeds[i] + ' sysSay completeness');
    check((r.instrumentErrors || []).length === 0, 'before seed ' + seeds[i] + ' instrumentErrors');
    check(Array.isArray(r.allFights), 'before seed ' + seeds[i] + ' allFights');
  });
  after.forEach((r, i) => {
    check(r.arm === 'harnessfall-b', 'after seed ' + seeds[i] + ' arm');
    check(r.policy === 'competent', 'after seed ' + seeds[i] + ' policy');
    check(r.fallthroughEnv === null, 'after seed ' + seeds[i] + ' fallthroughEnv');
    check((r.sysSays || []).length === r.sysSayCalls, 'after seed ' + seeds[i] + ' sysSay completeness');
    check((r.instrumentErrors || []).length === 0, 'after seed ' + seeds[i] + ' instrumentErrors');
    check(Array.isArray(r.allFights), 'after seed ' + seeds[i] + ' allFights');
  });
  const insufficient = beforePooled < 100;
  const bars = {
    insufficientExposure: insufficient,
    spam: !insufficient && afterMaxPerDay <= 1 && afterPooled <= beforePooled * 0.1,
    mechanism: skipsPooled >= 1 && fallPooled >= 1 && afterPooled === skipsPooled,
    identity: perSeed.every(r => r.identityOk !== false),
    guardrails: wa.wins >= wb.wins - 1 && wa.national >= wb.national - 1 &&
      wa.wave5 >= wb.wave5 - 1 && wa.medianSurvival >= wb.medianSurvival - 5 &&
      wa.lost <= wb.lost + 1,
    validity: validity.length === 0,
  };
  bars.go = !insufficient && bars.spam && bars.mechanism && bars.identity &&
    bars.guardrails && bars.validity;
  return {
    seeds, perSeed, beforePooled, afterPooled, afterMaxPerDay,
    skipsPooled, fallPooled,
    fallthroughRefusalsPooled: sum(perSeed, 'afterFallthroughRefusals'),
    wallBefore: wb, wallAfter: wa, validityErrors: validity, bars,
  };
}
function selftest() {
  let pass = 0, fail = 0;
  const t = (name, cond) => { if (cond) pass++; else { fail++; console.log('FAIL ' + name); } };
  const mk = (seed, refusals, skips, extra) => Object.assign({
    seed, arm: 'harnessfall-b', policy: 'competent', mode: 'x', leg: 'x',
    fallthroughEnv: extra && extra.env !== undefined ? extra.env : null,
    sysSays: refusals.map(d => ({ day: d, line: "📺 You don't have the body for that — it takes 200 kcal" })),
    sysSayCalls: refusals.length, instrumentErrors: [], allFights: [],
    harnessSummary: { harnessContestBlockedSkips: skips, harnessContestFallthroughs: skips ? 1 : 0, harnessContestAllBlocked: 0 },
    won: true, days: 90, maxWave: 5, standing: 400, scaleRank: 'regional',
    endReason: 'won', deaths: [],
  }, extra && extra.fields);
  const spamDays = Array.from({ length: 400 }, () => 73);
  const before = [mk(1, spamDays, 0, { env: '0' }), mk(2, [], 0, { env: '0' })];
  const after = [mk(1, [73], 1), mk(2, [], 0)];
  const r = analyze(before, after, [1, 2]);
  t('pooled before 400', r.beforePooled === 400);
  t('after max/day 1', r.afterMaxPerDay === 1);
  t('spam bar', r.bars.spam === true);
  t('mechanism bar', r.bars.mechanism === true);
  t('identity unexposed', r.perSeed[1].identityOk === true);
  t('go', r.bars.go === true);
  const r2 = analyze([mk(1, [73], 0, { env: '0' })], [mk(1, [73], 1)], [1]);
  t('insufficient when before<100', r2.bars.insufficientExposure === true && r2.bars.go === false);
  const r3 = analyze(before, [mk(1, [73, 73], 1), mk(2, [], 0)], [1, 2]);
  t('mechanism fails when refusals != skips', r3.bars.mechanism === false);
  const r4 = analyze(before, [mk(1, [73], 1), mk(2, [], 0, { fields: { standing: 401 } })], [1, 2]);
  t('identity fails on unexposed diff', r4.bars.identity === false);
  console.log('selftest ' + pass + '/' + (pass + fail));
  process.exitCode = fail ? 1 : 0;
}
if (require.main === module) {
  if (process.argv.includes('--selftest')) selftest();
  else {
    const seeds = argvVal('--seeds', '').split(',').map(s => parseInt(s.trim(), 10)).filter(Number.isFinite);
    const before = loadLeg(argvVal('--before', 'evidence/2026-12-06/perseed-harnessfall-b-before'), seeds);
    const after = loadLeg(argvVal('--after', 'evidence/2026-12-06/perseed-harnessfall-b-after'), seeds);
    const out = analyze(before, after, seeds);
    const outPath = argvVal('--out', null);
    if (outPath) fs.writeFileSync(path.isAbsolute(outPath) ? outPath : path.join(REPO, outPath),
      JSON.stringify(out, null, 2) + '\n');
    console.log(JSON.stringify(out, null, 2));
  }
}
module.exports = { analyze, refusalStats, wall, REFUSAL_RE };
