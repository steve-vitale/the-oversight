// summarize.js: paired base/cand panel for SIM-QUEUE 58 (finite followers).
'use strict';
const fs = require('fs'), O = 'D:/owtmp/goal/followers-out/h';
const KEYS = ['won', 'over', 'lastDay', 'roster', 'havenDeaths', 'kcalMean', 'lowKcalDays', 'firstLesser', 'firstFull', 'fights', 'fightRounds', 'maxFightRounds', 'followersCame', 'followersFell', 'summonerWon', 'summonerOther', 'secs'];
function rng(s) { return () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const out = {};
for (const pol of ['playloop', 'capable']) {
  const pairs = [];
  for (let s = 95101; s <= 95164; s++) {
    const f = a => `${O}/${pol}-${a}-${s}.json`;
    if (fs.existsSync(f('base')) && fs.existsSync(f('cand'))) pairs.push([JSON.parse(fs.readFileSync(f('base'))), JSON.parse(fs.readFileSync(f('cand')))]);
  }
  const row = { pairs: pairs.length };
  for (const k of KEYS) {
    const v = r => r[k] == null ? null : +r[k];
    const ok = pairs.filter(([a, b]) => v(a) != null && v(b) != null);
    const d = ok.map(([a, b]) => v(b) - v(a));
    const mean = x => x.length ? x.reduce((p, q) => p + q, 0) / x.length : null;
    const R = rng(1), bs = [];
    for (let i = 0; i < 1000 && d.length; i++) { let t = 0; for (let j = 0; j < d.length; j++) t += d[Math.floor(R() * d.length)]; bs.push(t / d.length); }
    bs.sort((p, q) => p - q);
    row[k] = { n: ok.length, base: mean(ok.map(p => v(p[0]))), cand: mean(ok.map(p => v(p[1]))), diff: mean(d), ci: d.length ? [bs[25], bs[974]] : null, differ: d.filter(x => x !== 0).length };
  }
  const met = a => pairs.reduce((t, p) => { for (const k in p[a].met) t[k] = (t[k] || 0) + p[a].met[k]; return t; }, {});
  row.met = { base: met(0), cand: met(1) };
  row.identical = pairs.filter(([a, b]) => JSON.stringify(Object.assign({}, a, { secs: 0 })) === JSON.stringify(Object.assign({}, b, { secs: 0 }))).length;
  out[pol] = row;
}
fs.writeFileSync('D:/owtmp/goal/followers-out/summary.json', JSON.stringify(out, null, 1));
for (const pol in out) {
  const r = out[pol]; console.log(`\n${pol}: ${r.pairs} pairs, ${r.identical} identical runs; met base ${JSON.stringify(r.met.base)} cand ${JSON.stringify(r.met.cand)}`);
  for (const k of KEYS) { const x = r[k]; if (!x.n) continue; console.log(`  ${k.padEnd(15)} base ${x.base.toFixed(2).padStart(8)} cand ${x.cand.toFixed(2).padStart(8)} diff ${x.diff.toFixed(2).padStart(7)} CI [${x.ci[0].toFixed(2)}, ${x.ci[1].toFixed(2)}] differ ${x.differ}/${x.n}`); }
}
