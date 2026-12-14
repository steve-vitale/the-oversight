// analyze-arenafall-b.js — arm sim-arenafall-b analyzer (prereg
// evidence/2026-12-06/sim-arenafall-b-prereg.md §5). Judges paired
// before/after field corpora against the frozen bars: no-advance
// spin count (wrapper-counted null + arenaNoLog, pooled + max per
// seed-day), mechanism (guard counters terminate every after
// no-advance), identity on unexposed seeds (byte-exact incl seq),
// guardrails, wall numbers, validity.
// Usage: node scripts/analyze-arenafall-b.js --before <dir>[:<dir2>]
//   --after <dir>[:<dir2>] --seeds <csv> [--out <json>]
//   node scripts/analyze-arenafall-b.js --selftest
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
      const fp = path.join(d, 'arenafall-b-s' + seed + '-field.json');
      if (fs.existsSync(fp)) return JSON.parse(fs.readFileSync(fp, 'utf8'));
    }
    throw new Error('missing per-seed file for seed ' + seed + ' in ' + dirs.join(':'));
  });
}
function noAdvanceStats(r) {
  const cc = r.chooseCounts || {};
  const total = (cc.null || 0) + (cc.arenaNoLog || 0);
  const days = (r.chooseNoAdvanceDays || []).slice().sort((a, b) => b.count - a.count);
  return { total, nulls: cc.null || 0, arenaNoLog: cc.arenaNoLog || 0,
    maxPerDay: days.length ? days[0].count : 0, days };
}
function guardCounters(r) {
  const risk = r.riskSummary || {}, arena = r.arenaSummary || {};
  return {
    riskNoAdvance: risk.riskContestNoAdvance || 0,
    riskThrew: risk.riskContestThrew || 0,
    harnessNoAdvance: arena.harnessContestNoAdvance || 0,
    arenaBreaks: arena.harnessContestArenaBreaks || 0,
  };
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
  delete c.mode; delete c.leg; delete c.noadvanceEnv;
  return JSON.stringify(c);
}
function analyze(before, after, seeds) {
  const perSeed = seeds.map((seed, i) => {
    const b = before[i], a = after[i];
    const bn = noAdvanceStats(b), an = noAdvanceStats(a);
    const bg = guardCounters(b), ag = guardCounters(a);
    const afterGuardTotal = ag.riskNoAdvance + ag.harnessNoAdvance + ag.arenaBreaks;
    const unexposed = bn.total === 0 && afterGuardTotal === 0 && ag.riskThrew === 0;
    return {
      seed,
      beforeNoAdvance: bn.total, beforeNulls: bn.nulls, beforeArenaNoLog: bn.arenaNoLog,
      beforeMaxPerDay: bn.maxPerDay, beforeDays: bn.days.slice(0, 5),
      afterNoAdvance: an.total, afterNulls: an.nulls, afterArenaNoLog: an.arenaNoLog,
      afterMaxPerDay: an.maxPerDay, afterDays: an.days.slice(0, 5),
      beforeChooseCalls: (b.chooseCounts || {}).calls || 0,
      afterChooseCalls: (a.chooseCounts || {}).calls || 0,
      beforeArenaLog: (b.chooseCounts || {}).arenaLog || 0,
      afterArenaLog: (a.chooseCounts || {}).arenaLog || 0,
      afterGuard: ag, beforeGuard: bg, afterGuardTotal,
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
  const beforePooled = sum(perSeed, 'beforeNoAdvance');
  const afterPooled = sum(perSeed, 'afterNoAdvance');
  const afterMaxPerDay = Math.max.apply(null, perSeed.map(r => r.afterMaxPerDay).concat([0]));
  const guardPooled = sum(perSeed, 'afterGuardTotal');
  const threwPooled = perSeed.reduce((x, r) => x + r.afterGuard.riskThrew, 0);
  const wb = wall(before), wa = wall(after);
  const validity = [];
  const check = (cond, msg) => { if (!cond) validity.push(msg); };
  before.forEach((r, i) => {
    check(r.arm === 'arenafall-b', 'before seed ' + seeds[i] + ' arm');
    check(r.policy === 'risk-aware', 'before seed ' + seeds[i] + ' policy');
    check(r.noadvanceEnv === '0', 'before seed ' + seeds[i] + ' noadvanceEnv');
    check((r.sysSays || []).length === r.sysSayCalls, 'before seed ' + seeds[i] + ' sysSay completeness');
    check((r.instrumentErrors || []).length === 0, 'before seed ' + seeds[i] + ' instrumentErrors');
    check(Array.isArray(r.allFights), 'before seed ' + seeds[i] + ' allFights');
    check(!!r.chooseCounts, 'before seed ' + seeds[i] + ' chooseCounts');
  });
  after.forEach((r, i) => {
    check(r.arm === 'arenafall-b', 'after seed ' + seeds[i] + ' arm');
    check(r.policy === 'risk-aware', 'after seed ' + seeds[i] + ' policy');
    check(r.noadvanceEnv === null, 'after seed ' + seeds[i] + ' noadvanceEnv');
    check((r.sysSays || []).length === r.sysSayCalls, 'after seed ' + seeds[i] + ' sysSay completeness');
    check((r.instrumentErrors || []).length === 0, 'after seed ' + seeds[i] + ' instrumentErrors');
    check(Array.isArray(r.allFights), 'after seed ' + seeds[i] + ' allFights');
    check(!!r.chooseCounts, 'after seed ' + seeds[i] + ' chooseCounts');
  });
  const insufficient = beforePooled < 100;
  const bars = {
    insufficientExposure: insufficient,
    spin: !insufficient && afterMaxPerDay <= 2 && afterPooled <= beforePooled * 0.1,
    mechanism: guardPooled >= 1 && afterPooled <= guardPooled + threwPooled,
    identity: perSeed.every(r => r.identityOk !== false),
    guardrails: wa.wins >= wb.wins - 1 && wa.national >= wb.national - 1 &&
      wa.wave5 >= wb.wave5 - 1 && wa.medianSurvival >= wb.medianSurvival - 5 &&
      wa.lost <= wb.lost + 1,
    validity: validity.length === 0,
  };
  bars.go = !insufficient && bars.spin && bars.mechanism && bars.identity &&
    bars.guardrails && bars.validity;
  return {
    seeds, perSeed, beforePooled, afterPooled, afterMaxPerDay,
    guardPooled, threwPooled,
    wallBefore: wb, wallAfter: wa, validityErrors: validity, bars,
  };
}
function selftest() {
  let pass = 0, fail = 0;
  const t = (name, cond) => { if (cond) pass++; else { fail++; console.log('FAIL ' + name); } };
  const mk = (seed, na, guard, extra) => Object.assign({
    seed, arm: 'arenafall-b', policy: 'risk-aware', mode: 'x', leg: 'x',
    noadvanceEnv: extra && extra.env !== undefined ? extra.env : null,
    sysSays: [], sysSayCalls: 0, instrumentErrors: [], allFights: [],
    chooseCounts: { calls: na + 5, blocked: 0, null: na, arenaNoLog: 0, arenaLog: 1, done: 3, phase: 1, other: 0, threw: 0 },
    chooseNoAdvanceDays: na ? [{ day: 73, count: na }] : [],
    riskSummary: { riskContestNoAdvance: guard, riskContestThrew: 0 },
    arenaSummary: { harnessContestNoAdvance: 0, harnessContestArenaBreaks: 0 },
    won: true, days: 90, maxWave: 5, standing: 400, scaleRank: 'regional',
    endReason: 'won', deaths: [],
  }, extra && extra.fields);
  const before = [mk(1, 400, 0, { env: '0' }), mk(2, 0, 0, { env: '0' })];
  const after = [mk(1, 1, 1), mk(2, 0, 0)];
  const r = analyze(before, after, [1, 2]);
  t('pooled before 400', r.beforePooled === 400);
  t('after max/day 1', r.afterMaxPerDay === 1);
  t('spin bar', r.bars.spin === true);
  t('mechanism bar', r.bars.mechanism === true);
  t('identity unexposed', r.perSeed[1].identityOk === true);
  t('go', r.bars.go === true);
  const r2 = analyze([mk(1, 1, 0, { env: '0' })], [mk(1, 1, 1)], [1]);
  t('insufficient when before<100', r2.bars.insufficientExposure === true && r2.bars.go === false);
  const r3 = analyze(before, [mk(1, 5, 1), mk(2, 0, 0)], [1, 2]);
  t('mechanism fails when after no-advance unterminated', r3.bars.mechanism === false);
  const r4 = analyze(before, [mk(1, 1, 1), mk(2, 0, 0, { fields: { standing: 401 } })], [1, 2]);
  t('identity fails on unexposed diff', r4.bars.identity === false);
  const r5 = analyze(before, [mk(1, 3, 3), mk(2, 0, 0)], [1, 2]);
  t('spin fails when after max/day 3', r5.bars.spin === false);
  console.log('selftest ' + pass + '/' + (pass + fail));
  process.exitCode = fail ? 1 : 0;
}
if (require.main === module) {
  if (process.argv.includes('--selftest')) selftest();
  else {
    const seeds = argvVal('--seeds', '').split(',').map(s => parseInt(s.trim(), 10)).filter(Number.isFinite);
    const before = loadLeg(argvVal('--before', 'evidence/2026-12-06/perseed-arenafall-b-before'), seeds);
    const after = loadLeg(argvVal('--after', 'evidence/2026-12-06/perseed-arenafall-b-after'), seeds);
    const out = analyze(before, after, seeds);
    const outPath = argvVal('--out', null);
    if (outPath) fs.writeFileSync(path.isAbsolute(outPath) ? outPath : path.join(REPO, outPath),
      JSON.stringify(out, null, 2) + '\n');
    console.log(JSON.stringify(out, null, 2));
  }
}
module.exports = { analyze, noAdvanceStats, wall };
