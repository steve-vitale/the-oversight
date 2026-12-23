// Paired comparison of hold-probe arms: node hold-cmp.js <dirA> <dirB>  (B - A)
const fs = require('fs'), path = require('path');
const [A, B] = process.argv.slice(2);
const load = d => { const o = {}; for (const f of fs.readdirSync(d).filter(f => /^\d+\.json$/.test(f))) o[f] = JSON.parse(fs.readFileSync(path.join(d, f))); return o; };
const a = load(A), b = load(B); const keys = Object.keys(a).filter(k => b[k]).sort();
let s = 12345; const rnd = () => { s = (s * 1103515245 + 12345) & 0x7fffffff; return s / 0x7fffffff; };   // fixed-seed resampler (analysis only)
const metric = {
  accepted: R => R.accepted, refused: R => R.refused, appsShown: R => R.appsShown, maxRefusedOnePerson: R => R.maxPerPerson,
  residentsPerDay: R => R.resDays / Math.max(1, R.nDays), starved: R => R.starved, lost: R => R.end.lost ? 1 : 0, won: R => R.end.won ? 1 : 0,
  asksPerEvening: R => R.asksShown / Math.max(1, R.evenings), lastDay: R => R.end.day,
};
console.log('paired runs', keys.length, '(', B, 'minus', A, ')');
for (const [name, f] of Object.entries(metric)) {
  const da = keys.map(k => f(a[k])), db = keys.map(k => f(b[k])), d = keys.map((k, i) => db[i] - da[i]);
  const mean = x => x.reduce((p, q) => p + q, 0) / x.length;
  const bs = []; for (let r = 0; r < 10000; r++) { let t = 0; for (let i = 0; i < d.length; i++) t += d[Math.floor(rnd() * d.length)]; bs.push(t / d.length); }
  bs.sort((x, y) => x - y);
  const up = d.filter(x => x > 0).length, dn = d.filter(x => x < 0).length;
  console.log(`${name.padEnd(20)} A ${mean(da).toFixed(3).padStart(8)}  B ${mean(db).toFixed(3).padStart(8)}  diff ${mean(d).toFixed(3).padStart(7)}  95% [${bs[250].toFixed(3)}, ${bs[9749].toFixed(3)}]  B>A ${up} B<A ${dn}`);
}
