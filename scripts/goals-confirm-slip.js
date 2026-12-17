#!/usr/bin/env node
// goals-confirm-slip.js: does a goal-seed slip hold on 64 confirmation
// seeds? (Steve 2026-12-16 chose "screen 16, confirm 64" for goal slips;
// coordinator 2026-12-16: "A slip counts only if it holds with confidence
// on those 64: for rho use a bootstrap interval; for grew share, a
// two-proportion test.") A stopgap for w8's two slips until w11's tool is
// on the base; it reads two goals-eval runs.jsonl files (base and tip, run
// with --seeds on non-goal seeds) and recomputes the two measures exactly
// as scripts/goals-eval.js does:
//   - food-solution-power: Spearman rho, per run in the plain arm, of food
//     intake per resident-day (stock minus the fed arm's) against power
//     (levels + abilities gained) per villager; met at rho >= 0.3
//   - villagers-own-paths: share of villagers who lived 30+ days and grew
//     (a level or an ability); met at >= 0.75
// Confidence: 95% bootstrap intervals, resampling runs (2,000 draws, fixed
// seed), for each side and for base minus tip; for grew share also the
// two-proportion z test the coordinator asked for (villagers pooled; runs
// cluster them, so the run bootstrap is the stricter read). A slip is
// confirmed when the base meets the bar and the tip does not, and base
// minus tip is above zero with confidence (rho: the bootstrap interval of
// the difference; grew share: the z test at p < 0.05 and the run
// bootstrap). Whether the tip's whole interval is under the bar is
// reported beside it.
//
// Usage: node scripts/goals-confirm-slip.js <base runs.jsonl> <tip runs.jsonl> [--policies capable,playloop]
'use strict';
const fs = require('fs');
const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const [baseFile, tipFile] = args.filter((a, i) => !a.startsWith('--') && !(i > 0 && args[i - 1].startsWith('--')));
if (!baseFile || !tipFile) { console.error('usage: goals-confirm-slip.js <base runs.jsonl> <tip runs.jsonl>'); process.exit(2); }
const policies = opt('--policies', 'capable,playloop').split(',');
// the plain arm at the eval's run length (--days, default 90; run-length's
// longer runs share the arm name in a full eval)
const DAYS = Number(opt('--days', 90));
const load = f => fs.readFileSync(f, 'utf8').trim().split('\n').filter(Boolean).map(l => JSON.parse(l)).filter(r => r.arm === 'none' && !r.error && r.days === DAYS);

const mean = a => a.reduce((t, x) => t + x, 0) / a.length;
const sum = a => a.reduce((t, x) => t + x, 0);
function spearman(xs, ys) {
  const rank = a => { const idx = a.map((v, i) => [v, i]).sort((p, q) => p[0] - q[0]); const r = new Array(a.length); let i = 0; while (i < idx.length) { let j = i; while (j + 1 < idx.length && idx[j + 1][0] === idx[i][0]) j++; for (let k = i; k <= j; k++) r[idx[k][1]] = (i + j) / 2 + 1; i = j + 1; } return r; };
  if (xs.length < 3) return null;
  const rx = rank(xs), ry = rank(ys), mx = mean(rx), my = mean(ry);
  let num = 0, dx = 0, dy = 0;
  for (let i = 0; i < rx.length; i++) { num += (rx[i] - mx) * (ry[i] - my); dx += (rx[i] - mx) ** 2; dy += (ry[i] - my) ** 2; }
  return dx && dy ? num / Math.sqrt(dx * dy) : 0;
}
// the per-run pieces of each measure
function rhoPoint(r) {
  const intake = sum(Object.entries(r.stock || {}).filter(([k]) => !/fed-arm/.test(k)).map(([, n]) => n)) / Math.max(1, r.residentDays);
  const vs = r.villagers || [];
  return [intake, vs.length ? sum(vs.map(v => v.levelsGained + v.abilitiesGained)) / vs.length : 0];
}
function grewCounts(r) {
  const vs = (r.villagers || []).filter(v => v.days >= 30);
  return [vs.filter(v => v.levelsGained > 0 || v.abilitiesGained > 0).length, vs.length];
}
const rho = runs => { const p = runs.map(rhoPoint); return spearman(p.map(x => x[0]), p.map(x => x[1])); };
const grew = runs => { const c = runs.map(grewCounts); const n = sum(c.map(x => x[1])); return n ? sum(c.map(x => x[0])) / n : null; };

let s = 20261216;
const rnd = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
const resample = runs => runs.map(() => runs[Math.floor(rnd() * runs.length)]);
function boot(base, tip, f, B) {
  const bs = [], ts = [], ds = [];
  for (let i = 0; i < B; i++) { const b = f(resample(base)), t = f(resample(tip)); if (b == null || t == null) continue; bs.push(b); ts.push(t); ds.push(b - t); }
  const ci = a => { const x = a.slice().sort((p, q) => p - q); return [x[Math.floor(0.025 * x.length)], x[Math.floor(0.975 * x.length) - 1]].map(v => +v.toFixed(3)); };
  return { base: ci(bs), tip: ci(ts), diff: ci(ds) };
}
function twoProp(x1, n1, x2, n2) {
  const p1 = x1 / n1, p2 = x2 / n2, p = (x1 + x2) / (n1 + n2);
  const z = (p1 - p2) / Math.sqrt(p * (1 - p) * (1 / n1 + 1 / n2));
  const phi = x => 0.5 * (1 + erf(x / Math.SQRT2));
  return { z: +z.toFixed(2), pOneSided: +(1 - phi(z)).toFixed(4) };
}
function erf(x) { const t = 1 / (1 + 0.3275911 * Math.abs(x)); const y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x); return x >= 0 ? y : -y; }

const B = load(baseFile), T = load(tipFile);
const out = {};
for (const pol of policies) {
  const b = B.filter(r => r.policy === pol), t = T.filter(r => r.policy === pol);
  const rb = rho(b), rt = rho(t), bootR = boot(b, t, rho, 2000);
  const gb = grewCounts, cb = b.map(gb), ct = t.map(gb);
  const xb = sum(cb.map(x => x[0])), nb = sum(cb.map(x => x[1])), xt = sum(ct.map(x => x[0])), nt = sum(ct.map(x => x[1]));
  const bootG = boot(b, t, grew, 2000);
  out[pol] = {
    runs: { base: b.length, tip: t.length },
    'food-solution-power': { bar: 0.3, base: +rb.toFixed(3), tip: +rt.toFixed(3), ci95: bootR,
      tipUnderBarWithConfidence: bootR.tip[1] < 0.3,
      confirmed: rb >= 0.3 && rt < 0.3 && bootR.diff[0] > 0 },
    'villagers-own-paths': { bar: 0.75, base: +(xb / nb).toFixed(3), tip: +(xt / nt).toFixed(3), villagers: { base: nb, tip: nt }, twoProportion: twoProp(xb, nb, xt, nt), ci95: bootG,
      tipUnderBarWithConfidence: bootG.tip[1] < 0.75,
      confirmed: xb / nb >= 0.75 && xt / nt < 0.75 && twoProp(xb, nb, xt, nt).pOneSided < 0.05 && bootG.diff[0] > 0 },
  };
}
process.stdout.write(JSON.stringify(out, null, 1) + '\n');
