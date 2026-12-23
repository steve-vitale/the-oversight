// node agg.js <outBase>: paired A (base) vs B (candidate) per policy
const fs = require('fs'), path = require('path');
const OB = process.argv[2];
const load = (tag) => { const o = {}; const d = path.join(OB, tag); for (const f of fs.readdirSync(d).filter(f => f.endsWith('.json'))) { const r = JSON.parse(fs.readFileSync(path.join(d, f), 'utf8')); o[r.policy + ':' + r.seed] = r; } return o; };
const A = load('A'), B = load('B');
const pols = [...new Set(Object.values(A).map(r => r.policy))];
const mean = a => a.reduce((x, y) => x + y, 0) / (a.length || 1);
const sd = a => { const m = mean(a); return Math.sqrt(a.reduce((x, y) => x + (y - m) ** 2, 0) / Math.max(1, a.length - 1)); };
const out = {};
for (const p of pols) {
  const keys = Object.keys(A).filter(k => k.startsWith(p + ':') && B[k]);
  const pair = (f) => keys.map(k => [f(A[k]), f(B[k])]);
  const row = (name, f) => { const pr = pair(f).filter(([a, b]) => a != null && b != null && Number.isFinite(a) && Number.isFinite(b)); const d = pr.map(([a, b]) => b - a);
    const se = sd(d) / Math.sqrt(d.length || 1);
    return { name, n: pr.length, A: +mean(pr.map(x => x[0])).toFixed(4), B: +mean(pr.map(x => x[1])).toFixed(4), diff: +mean(d).toFixed(4), ci95: [+(mean(d) - 2.13 * se).toFixed(4), +(mean(d) + 2.13 * se).toFixed(4)], up: d.filter(x => x > 0).length, down: d.filter(x => x < 0).length }; };
  const sum = (o, f) => keys.reduce((t, k) => t + f(o[k]), 0);
  const r = out[p] = {
    pairs: keys.length,
    rows: [
      row('huntKcal/run', x => x.huntKcal),
      row('kills/run', x => x.kills),
      row('lowFood share (bearer <500 kcal)', x => x.days ? x.lowFoodDays / x.days : null),
      row('npcHungry share (hunger>=80)', x => x.npcSamples ? x.npcHungry / x.npcSamples : null),
      row('days survived', x => x.endDay),
    ],
    famine: { A: sum(A, x => x.policy === p && x.famine ? 1 : 0), B: sum(B, x => x.policy === p && x.famine ? 1 : 0) },
    lostAny: { A: keys.filter(k => A[k].villageLost).length, B: keys.filter(k => B[k].villageLost).length },
    endings: { A: keys.map(k => A[k].runEnd ? A[k].runEnd.why : '-').join(','), B: keys.map(k => B[k].runEnd ? B[k].runEnd.why : '-').join(',') },
    huntsBeganDry: { A: [sum(A, x => x.policy === p ? x.huntsDry : 0), sum(A, x => x.policy === p ? x.hunts : 0)], B: [sum(B, x => x.policy === p ? x.huntsDry : 0), sum(B, x => x.policy === p ? x.hunts : 0)] },
    runsWithDryHunt: { A: keys.filter(k => A[k].huntsDry > 0).length },
    killsByHandA: keys.reduce((o, k) => { for (const [h, n] of Object.entries(A[k].killsByHand || {})) o[h] = (o[h] || 0) + n; return o; }, {}),
    killsByHandB: keys.reduce((o, k) => { for (const [h, n] of Object.entries(B[k].killsByHand || {})) o[h] = (o[h] || 0) + n; return o; }, {}),
    huntHandA: keys.reduce((o, k) => { for (const [h, n] of Object.entries(A[k].huntHand || {})) o[h] = (o[h] || 0) + n; return o; }, {}),
    strikesA: [sum(A, x => x.policy === p ? x.strikes : 0), sum(A, x => x.policy === p ? x.strikesDry : 0), sum(A, x => x.policy === p ? x.shotsLoaded : 0)],
    ammoMeanA: ['stone', 'arrow', 'bolt'].map(m => m + ' ' + (sum(A, x => x.policy === p ? x.ammoSum[m] : 0) / Math.max(1, sum(A, x => x.policy === p ? x.ammoDays : 0))).toFixed(2) + ' max ' + Math.max(...keys.map(k => A[k].ammoMax[m]))).join('; '),
    rangedHeldDaysA: sum(A, x => x.policy === p ? x.rangedHeldDays : 0) + '/' + sum(A, x => x.policy === p ? x.days : 0),
    firstRangedDayA: keys.map(k => A[k].firstRangedDay).join(','),
    errors: { A: sum(A, x => x.policy === p ? (x.errors || []).length : 0), B: sum(B, x => x.policy === p ? (x.errors || []).length : 0) },
    perSeed: keys.map(k => [A[k].seed, A[k].huntKcal, B[k].huntKcal, A[k].huntsDry + '/' + A[k].hunts, A[k].runEnd ? A[k].runEnd.why : '-', B[k].runEnd ? B[k].runEnd.why : '-']),
  };
}
console.log(JSON.stringify(out, null, 1));
