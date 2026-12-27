"use strict";
// node readout.js <folder> <armA> <armB>: paired by seed, per bot. 95% interval: 2000 bootstrap samples over seeds, fixed generator.
const fs = require('fs'), path = require('path'); const [dir, A, B] = process.argv.slice(2);
const get = (r, p, s) => { try { return JSON.parse(fs.readFileSync(path.join(dir, `${r}-${p}-${s}.json`), 'utf8')); } catch (e) { return null; } };
const sum = a => a.reduce((x, y) => x + y, 0), mean = a => sum(a) / Math.max(1, a.length);
let g = 1; const rnd = () => { g = (g * 16807) % 2147483647; return g / 2147483647; };
const ci = d => { g = 20261226; const m = []; for (let i = 0; i < 2000; i++) m.push(mean(d.map(() => d[Math.floor(rnd() * d.length)]))); m.sort((x, y) => x - y); return [m[50], m[1949]]; };
const last = r => r.rows[r.rows.length - 1] || {};
// Shared window: a win cuts both arms at the win; a fallen run counts nobody after its fall.
// A run still going when it stopped ends the window too: days only one arm played are not shared.
// OLD=1 gives the first reading, which cut at a win only, and missed a win between two dawns.
const cut = (a, b) => Math.min(...[a, b].map(r => process.env.OLD ? (r.won && r.wonDay != null ? r.wonDay : Infinity) : r.lost ? Infinity : last(r).day));
const rd = (r, T) => sum(r.rows.filter(x => x.day <= T).map(x => x.res));
const avg = (r, T, k) => mean(r.rows.filter(x => x.day <= T).map(x => x[k] || 0));
const M = {
  'resident-days, shared window (HARM)': [-1, rd], 'lost Havens (HARM)': [1, r => r.lost ? 1 : 0],
  'residents left': [0, r => r.residentsLeft], 'wins': [0, r => r.won ? 1 : 0], 'days played': [0, r => last(r).day || 0],
  'deaths, Haven': [0, r => r.deaths.filter(d => d[2] === 'haven').length], 'deaths, others': [0, r => r.deaths.filter(d => d[2] !== 'haven').length],
  'hungry nights per 100': [0, r => 100 * r.hungry / Math.max(1, r.nights)], 'kcal eaten a night': [0, r => r.ate / Math.max(1, r.nights)],
  'pantry kcal, mean': [0, (r, T) => avg(r, T, 'pantry')], 'clean water, mean': [0, (r, T) => avg(r, T, 'water')], 'trust, mean': [0, (r, T) => avg(r, T, 'trust')],
  'talks a day': [0, r => r.talks / Math.max(1, r.rows.length)], 'turns a talk': [0, r => r.turns / Math.max(1, r.talks)], 'lessons shown': [0, r => (r.choices.teach || 0)],
  'social practice, you': [0, r => last(r).socialYou || 0], 'social practice, them, each': [0, r => (last(r).socialThem || 0) / Math.max(1, r.residentsLeft)],
  'work brought in a day': [0, (r, T) => avg(r, T, 'produced')], 'cases': [0, r => last(r).cases || 0], 'votes held': [0, r => last(r).trials || 0], 'exiles': [0, r => last(r).exiles || 0],
};
for (const p of ['capable', 'playloop']) {
  const P = []; for (let s = +(process.env.S0 || 727401), e = s + 15; s <= e; s++) { const a = get(A, p, s), b = get(B, p, s); if (a && b) P.push([a, b, cut(a, b)]); }
  if (!P.length) continue;
  console.log(`\n${p}: ${P.length} pairs, ${P.filter(([a, b]) => JSON.stringify(a.rows) === JSON.stringify(b.rows)).length} with the same daily rows`);
  for (const [n, [bad, f]] of Object.entries(M)) { const a = P.map(q => f(q[0], q[2])), b = P.map(q => f(q[1], q[2])), d = a.map((x, i) => b[i] - x), [lo, hi] = ci(d);
    const clear = lo > 0 || hi < 0; console.log(`${n.padEnd(38)} ${mean(a).toFixed(2).padStart(10)} -> ${mean(b).toFixed(2).padStart(10)}  diff ${mean(d).toFixed(2)} [${lo.toFixed(2)}, ${hi.toFixed(2)}]${clear ? (bad && Math.sign(mean(d)) === bad ? '  CLEAR HARM' : '  clear move') : ''}`); }
  for (const i of [0, 1]) { const c = {}; for (const q of P) for (const d of q[i].deaths) c[d[1]] = (c[d[1]] || 0) + 1; console.log('deaths by cause', [A, B][i], JSON.stringify(c)); }
}
