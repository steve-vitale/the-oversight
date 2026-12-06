// analyze-seqfix-b.js — arm sim-seqfix-b analyzer (prereg
// evidence/2026-12-06/sim-seqfix-b-prereg.md §5). Judges paired
// before/after + reverse-order-after field corpora against the
// frozen bars: before-leg seq pollution (exact offset formula),
// after-leg per-seed seq determinism (union == 1..N contiguous),
// reverse-order byte-identity INCLUDING seq, before/after
// trajectory identity (strip seq only), guardrails, wall
// numbers, validity. Identity here is byte-exact incl seq —
// the root fix, not strip-seq (prereg §1 call).
// Usage: node scripts/analyze-seqfix-b.js --before <dir>[:<dir2>]
//   --after <dir>[:<dir2>] --rev <dir>[:<dir2>] --seeds <csv>
//   [--out <json>]
//   node scripts/analyze-seqfix-b.js --selftest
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
      const fp = path.join(d, 'seqfix-b-s' + seed + '-field.json');
      if (fs.existsSync(fp)) return JSON.parse(fs.readFileSync(fp, 'utf8'));
    }
    throw new Error('missing per-seed file for seed ' + seed + ' in ' + dirs.join(':'));
  });
}
// Seq union: every integer `seq` anywhere in the file
// (spearTrack copies depart seqs, so rows > unique).
function seqStats(r) {
  const set = new Set();
  let rows = 0;
  (function walk(o) {
    if (o && typeof o === 'object') {
      if (Number.isInteger(o.seq)) { set.add(o.seq); rows++; }
      for (const v of Object.values(o)) walk(v);
    }
  })(r);
  const u = Array.from(set).sort((a, b) => a - b);
  const contiguous = u.length > 0 && u.every((v, i) => v === u[0] + i);
  return {
    rows, unique: u.length,
    min: u.length ? u[0] : null, max: u.length ? u[u.length - 1] : null,
    contiguous,
    fromOne: contiguous && u[0] === 1,
  };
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
function stripLabels(r) {
  const c = JSON.parse(JSON.stringify(r));
  delete c.mode; delete c.leg; delete c.rowseqEnv;
  return c;
}
// Byte-identity INCLUDING seq (reverse-order bar).
function identityInclSeq(a, b) {
  return JSON.stringify(stripLabels(a)) === JSON.stringify(stripLabels(b));
}
// Trajectory identity across the fix boundary (seq numbering
// changes by design; nothing else may).
function trajectoryIdentity(a, b) {
  const strip = r => {
    const c = stripLabels(r);
    (function walk(o) {
      if (o && typeof o === 'object') {
        delete o.seq;
        for (const v of Object.values(o)) walk(v);
      }
    })(c);
    return JSON.stringify(c);
  };
  return strip(a) === strip(b);
}
function analyze(before, after, rev, seeds, processSplits) {
  // processSplits: seed indices where a NEW before-leg process
  // starts (pilot/confirm are separate processes; the pollution
  // offset formula is per-process, prereg S5). Default [0].
  // Process order = seeds order as passed (before/after legs run
  // in that order; rev leg ran reversed but files load by seed).
  let priorUnique = 0;
  const splits = new Set(processSplits && processSplits.length ? processSplits : [0]);
  const perSeed = seeds.map((seed, i) => {
    if (splits.has(i)) priorUnique = 0;
    const b = before[i], a = after[i], rv = rev[i];
    const bs = seqStats(b), as = seqStats(a), rs = seqStats(rv);
    const expectedBeforeMin = 1 + priorUnique;
    const pollutionOk = bs.unique > 0 && bs.contiguous && bs.min === expectedBeforeMin;
    priorUnique += bs.unique;
    const br = refusalStats(b), ar = refusalStats(a);
    return {
      seed,
      beforeSeq: bs, afterSeq: as, revSeq: rs,
      expectedBeforeMin, pollutionOk,
      determinismOk: as.fromOne && rs.fromOne,
      identityInclSeqOk: identityInclSeq(a, rv),
      trajectoryOk: trajectoryIdentity(b, a),
      beforeRefusals: br.total, beforeRefusalMaxPerDay: br.maxPerDay,
      afterRefusals: ar.total, afterRefusalMaxPerDay: ar.maxPerDay,
      beforeWon: !!b.won, afterWon: !!a.won,
      beforeDays: b.days, afterDays: a.days,
      beforeStanding: b.standing, afterStanding: a.standing,
      beforeMaxWave: b.maxWave, afterMaxWave: a.maxWave,
      beforeEnd: b.endReason, afterEnd: a.endReason,
      beforeScale: b.scaleRank, afterScale: a.scaleRank,
      deaths: (a.deaths || []).length,
    };
  });
  const wb = wall(before), wa = wall(after);
  const validity = [];
  const check = (cond, msg) => { if (!cond) validity.push(msg); };
  const legs = [['before', before, '0'], ['after', after, null], ['rev', rev, null]];
  for (const [name, rows, env] of legs) {
    rows.forEach((r, i) => {
      check(r.arm === 'seqfix-b', name + ' seed ' + seeds[i] + ' arm');
      check(r.policy === 'risk-aware', name + ' seed ' + seeds[i] + ' policy');
      check(r.rowseqEnv === env, name + ' seed ' + seeds[i] + ' rowseqEnv');
      check((r.sysSays || []).length === r.sysSayCalls, name + ' seed ' + seeds[i] + ' sysSay completeness');
      check((r.instrumentErrors || []).length === 0, name + ' seed ' + seeds[i] + ' instrumentErrors');
      check(Array.isArray(r.allFights), name + ' seed ' + seeds[i] + ' allFights');
      check(r.fleestayEnv === 'narrow', name + ' seed ' + seeds[i] + ' fleestayEnv');
      check(r.gearaccessOn === true && r.holderlaunchOn === true, name + ' seed ' + seeds[i] + ' pair on');
      check(r.leadshieldEnv === '0', name + ' seed ' + seeds[i] + ' leadshieldEnv');
      check(r.tierstrikeOn === true && r.partystartOn === true && r.senseexpedOn === true &&
        r.speargateOn === true && r.bowopenOn === true && r.fightally2On === true,
        name + ' seed ' + seeds[i] + ' substrate on');
      check(r.grantvoiceEnv === null && r.stayvoiceEnv === null && r.stayseverityEnv === null &&
        r.stayrepeatEnv === null && r.prizeorderEnv === null && r.corpsegearEnv === null &&
        r.gearvoiceEnv === null && r.courtAnswerEnv === null && r.counterAnswerEnv === null,
        name + ' seed ' + seeds[i] + ' unset labels');
    });
  }
  const withRows = perSeed.filter(r => r.beforeSeq.unique > 0 && r.afterSeq.unique > 0).length;
  const pollutedSlots = perSeed.filter((r, i) => !splits.has(i) &&
    perSeed.slice(0, i).every(x => x.beforeSeq.unique > 0)).length;
  const insufficient = withRows < 8 || pollutedSlots < 7;
  const refusalSpam = perSeed.some(r => r.beforeRefusalMaxPerDay > 1 || r.afterRefusalMaxPerDay > 1);
  const bars = {
    insufficientExposure: insufficient,
    pollution: perSeed.every(r => r.pollutionOk),
    determinism: perSeed.every(r => r.determinismOk),
    identityInclSeq: perSeed.every(r => r.identityInclSeqOk),
    trajectoryIdentity: perSeed.every(r => r.trajectoryOk),
    guardrails: wa.wins >= wb.wins - 1 && wa.national >= wb.national - 1 &&
      wa.wave5 >= wb.wave5 - 1 && wa.medianSurvival >= wb.medianSurvival - 5 &&
      wa.lost <= wb.lost + 1,
    noRefusalSpam: !refusalSpam,
    validity: validity.length === 0,
  };
  bars.go = !insufficient && bars.pollution && bars.determinism &&
    bars.identityInclSeq && bars.trajectoryIdentity &&
    bars.guardrails && bars.noRefusalSpam && bars.validity;
  return {
    seeds, perSeed, withRows, pollutedSlots,
    wallBefore: wb, wallAfter: wa, validityErrors: validity, bars,
  };
}
function selftest() {
  let pass = 0, fail = 0;
  const t = (name, cond) => { if (cond) pass++; else { fail++; console.log('FAIL ' + name); } };
  const mk = (seed, seqBase, n, env, extra) => Object.assign({
    seed, arm: 'seqfix-b', policy: 'risk-aware', mode: 'x', leg: 'x',
    rowseqEnv: env,
    sysSays: [], sysSayCalls: 0, instrumentErrors: [], allFights: [],
    rows: Array.from({ length: n }, (_, i) => ({ seq: seqBase + i, v: i })),
    fleestayEnv: 'narrow', gearaccessOn: true, holderlaunchOn: true,
    leadshieldEnv: '0', tierstrikeOn: true, partystartOn: true,
    senseexpedOn: true, speargateOn: true, bowopenOn: true, fightally2On: true,
    grantvoiceEnv: null, stayvoiceEnv: null, stayseverityEnv: null,
    stayrepeatEnv: null, prizeorderEnv: null, corpsegearEnv: null,
    gearvoiceEnv: null, courtAnswerEnv: null, counterAnswerEnv: null,
    won: true, days: 90, maxWave: 5, standing: 400, scaleRank: 'regional',
    endReason: 'won', deaths: [],
  }, extra);
  // 8 seeds: before offsets accumulate 0,3,6,...; after/rev from 1.
  const seeds = [1, 2, 3, 4, 5, 6, 7, 8];
  const before = seeds.map((s, i) => mk(s, 1 + i * 3, 3, '0'));
  const after = seeds.map(s => mk(s, 1, 3, null));
  const rev = seeds.map(s => mk(s, 1, 3, null));
  const r = analyze(before, after, rev, seeds);
  t('pollution exact offset', r.bars.pollution === true && r.perSeed[1].expectedBeforeMin === 4);
  t('determinism from one', r.bars.determinism === true);
  t('identity incl seq', r.bars.identityInclSeq === true);
  t('trajectory identity', r.bars.trajectoryIdentity === true);
  t('go', r.bars.go === true);
  // Broken: rev seq shifted by 1 (pollution shape) must fail identity.
  const revBad = seeds.map(s => mk(s, 2, 3, null));
  const r2 = analyze(before, after, revBad, seeds);
  t('identity fails on seq shift', r2.bars.identityInclSeq === false && r2.bars.go === false);
  t('determinism fails on seq shift', r2.bars.determinism === false);
  // Broken: trajectory diff under strip-seq must fail.
  const afterBad = seeds.map(s => mk(s, 1, 3, null, { standing: 401 }));
  const r3 = analyze(before, afterBad, rev, seeds);
  t('trajectory fails on standing diff', r3.bars.trajectoryIdentity === false);
  // Broken: before without pollution (reset leaked into before leg).
  const beforeClean = seeds.map(s => mk(s, 1, 3, '0'));
  const r4 = analyze(beforeClean, after, rev, seeds);
  t('pollution fails when before reset', r4.bars.pollution === false);
  // Insufficient: empty recorder.
  const empty = seeds.map(s => mk(s, 1, 0, '0'));
  const r5 = analyze(empty, after, rev, seeds);
  t('insufficient when no rows', r5.bars.insufficientExposure === true && r5.bars.go === false);
  // Pooled pilot+confirm: two before processes, split at index 8.
  const seeds16 = seeds.concat(seeds.map(x => x + 8));
  const before16 = before.concat(seeds.map((s2, i) => mk(s2 + 8, 1 + i * 3, 3, '0')));
  const after16 = after.concat(seeds.map(s2 => mk(s2 + 8, 1, 3, null)));
  const rev16 = rev.concat(seeds.map(s2 => mk(s2 + 8, 1, 3, null)));
  const r6 = analyze(before16, after16, rev16, seeds16, [0, 8]);
  t('pooled two-process pollution', r6.bars.pollution === true && r6.perSeed[8].expectedBeforeMin === 1);
  t('pooled two-process go', r6.bars.go === true);
  const r7 = analyze(before16, after16, rev16, seeds16);
  t('pooled without split fails pollution (process boundary is real)', r7.bars.pollution === false);
  console.log('selftest ' + pass + '/' + (pass + fail));
  process.exitCode = fail ? 1 : 0;
}
if (require.main === module) {
  if (process.argv.includes('--selftest')) selftest();
  else {
    const seeds = argvVal('--seeds', '').split(',').map(s => parseInt(s.trim(), 10)).filter(Number.isFinite);
    const before = loadLeg(argvVal('--before', 'evidence/2026-12-06/perseed-seqfix-b-before'), seeds);
    const after = loadLeg(argvVal('--after', 'evidence/2026-12-06/perseed-seqfix-b-after'), seeds);
    const rev = loadLeg(argvVal('--rev', 'evidence/2026-12-06/perseed-seqfix-b-after-rev'), seeds);
    const splits = argvVal('--process-splits', '0').split(',').map(x => parseInt(x.trim(), 10)).filter(Number.isFinite);
    const out = analyze(before, after, rev, seeds, splits);
    const outPath = argvVal('--out', null);
    if (outPath) fs.writeFileSync(path.isAbsolute(outPath) ? outPath : path.join(REPO, outPath),
      JSON.stringify(out, null, 2) + '\n');
    console.log(JSON.stringify(out, null, 2));
  }
}
module.exports = { analyze, seqStats, wall, identityInclSeq, trajectoryIdentity };
