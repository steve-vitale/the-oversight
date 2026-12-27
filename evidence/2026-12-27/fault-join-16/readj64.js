'use strict'; // node readj.js <folder> <first> <last>: refuses unless every run is in
const fs = require('fs'), [, , D, A, B] = process.argv, E = require('D:/owtmp/w15/j16n/scripts/goals-eval.js');
const sum = v => v.reduce((a, b) => a + b, 0), S = []; for (let s = +A; s <= +B; s++) S.push(s);
const T = { 15: 2.131, 1: 12.706, 3: 3.182 };
const iv = d => { const n = d.length, m = sum(d) / n, h = (T[n - 1] || (n > 30 ? 1.96 + 2.4 / (n - 1) : 2.131)) * Math.sqrt(sum(d.map(x => (x - m) ** 2)) / (n - 1)) / Math.sqrt(n); return `${m.toFixed(2)} [${(m - h).toFixed(2)}, ${(m + h).toFixed(2)}]`; };
const won = r => !!r.won || /^table-won/.test(r.runEnd || ''), fell = r => +(!!r.over && !won(r)), med = v => v.length ? v.slice().sort((x, y) => x - y)[v.length >> 1] : '-';
const miss = []; for (const b of (process.argv[5] ? [process.argv[5]] : ['capable', 'playloop'])) for (const a of ['base', 'join']) for (const s of S) for (const e of ['.json', '.hook.json']) if (!fs.existsSync(`${D}/${a}-${b}-${s}${e}`)) miss.push(1);
if (miss.length) { console.log('not all in, not read:', miss.length, 'files missing'); process.exit(2); }
const read = (a, b, s) => { const p = `${D}/${a}-${b}-${s}`, r = JSON.parse(fs.readFileSync(p + '.json')); r.h = JSON.parse(fs.readFileSync(p + '.hook.json')); r.s = s; return r; };
const at = (r, k) => { const e = r.h.L.find(x => x.crisis === k); return e ? e.day : null; }, nth = (r, n) => r.h.L.filter(x => x.crisis).map(x => x.day).sort((a, b) => a - b)[n - 1] || null;
for (const b of (process.argv[5] ? [process.argv[5]] : ['capable', 'playloop'])) {
  const R = {}; for (const a of ['base', 'join']) R[a] = S.map(s => read(a, b, s)); console.log('\n' + b);
  const P = S.map((_, i) => [R.base[i], R.join[i]]);
  console.log(' HARM resident-days', iv(P.map(([x, y]) => { const t = E.pairWindow(x, y); return sum(y.residentsByDay.slice(0, t)) - sum(x.residentsByDay.slice(0, t)); })), '| lost Havens', iv(P.map(([x, y]) => fell(y) - fell(x))), sum(R.base.map(fell)), '->', sum(R.join.map(fell)));
  console.log(' people dead', iv(P.map(([x, y]) => y.humanDeaths - x.humanDeaths)), sum(R.base.map(r => r.humanDeaths)), '->', sum(R.join.map(r => r.humanDeaths)), '| pairs that differ', P.filter(([x, y]) => JSON.stringify(x.residentsByDay) !== JSON.stringify(y.residentsByDay)).length);
  const K = [...new Set(P.flat().flatMap(r => r.h.crises))].sort();
  for (const k of K) console.log(`  crisis ${k}: ` + ['base', 'join'].map(a => { const d = R[a].map(r => at(r, k)).filter(x => x != null); return `${a} met in ${d.length}, median day ${med(d)}`; }).join('; '));
  for (const n of [1, 2, 3]) console.log(`  crisis number ${n}: ` + ['base', 'join'].map(a => { const d = R[a].map(r => nth(r, n)).filter(x => x != null); return `${a} in ${d.length}, median day ${med(d)}`; }).join('; ') + '; both arms, join minus base days ' + (() => { const d = P.map(([x, y]) => [nth(x, n), nth(y, n)]).filter(q => q[0] != null && q[1] != null).map(q => q[1] - q[0]); return d.length > 1 ? `${d.length}: ` + iv(d) : d.length; })());
  console.log(' wins', ['base', 'join'].map(a => `${a} ${sum(R[a].map(r => +won(r)))} on days ${R[a].filter(won).map(r => `${r.s}:${r.day}`).join(' ') || '-'}`).join('; '));
  for (const id of ['timeslot', 'influencer', 'audit', 'strike']) for (const a of ['base', 'join']) { const F = R[a].flatMap(r => r.h.L).filter(x => x.fight === id), c = {}; for (const f of F) { const k = f.end + '/' + f.it; c[k] = (c[k] || 0) + 1; } if (F.length) console.log(`  ${id} ${a}: ${F.length} fights ${JSON.stringify(c)}, rounds ${med(F.map(f => f.rounds))} (most ${Math.max(...F.map(f => f.rounds))}), friends dead ${sum(F.map(f => f.friendsDead))} of ${sum(F.map(f => f.friends))}${id === 'influencer' ? `, followers ${sum(F.map(f => f.fans))} (${sum(F.map(f => f.fansDead))} struck down)` : ''}, billed kcal ${sum(R[a].flatMap(r => r.h.L).filter(x => x.bill === id).map(x => x.kcal))}`); }
}
