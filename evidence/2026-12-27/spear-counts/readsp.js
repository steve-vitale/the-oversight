'use strict'; // node readsp.js <folder> <first> <last> : refuses unless every run is in
const fs = require('fs'), [, , D, A, B] = process.argv, E = require('D:/owtmp/w15/base04/scripts/goals-eval.js');
const sum = v => v.reduce((a, b) => a + b, 0), S = []; for (let s = +A; s <= +B; s++) S.push(s);
const iv = d => { const n = d.length, m = sum(d) / n, h = (n === 16 ? 2.131 : NaN) * Math.sqrt(sum(d.map(x => (x - m) ** 2)) / (n - 1)) / Math.sqrt(n); return `${m.toFixed(2)} [${(m - h).toFixed(2)}, ${(m + h).toFixed(2)}]`; };
const won = r => !!r.won || /^table-won/.test(r.runEnd || ''), fell = r => +(!!r.over && !won(r));
const miss = []; for (const b of ['capable', 'playloop']) for (const a of ['base', 'fix']) for (const s of S) if (!fs.existsSync(`${D}/${a}-${b}-${s}.json`)) miss.push(`${a}-${b}-${s}`);
if (miss.length) { console.log('not all in, not read:', miss.length, 'missing'); process.exit(2); }
const read = (a, b, s) => { const p = `${D}/${a}-${b}-${s}`, r = JSON.parse(fs.readFileSync(p + '.json')); r.L = JSON.parse(fs.readFileSync(p + '.jsonl', 'utf8')); return r; };
const add = l => { const o = {}; for (const e of l) for (const k in e || {}) if (typeof e[k] === 'number') o[k] = Math.round((o[k] || 0) + e[k]); return JSON.stringify(o); };
for (const b of ['capable', 'playloop']) {
  const R = { base: S.map(s => read('base', b, s)), fix: S.map(s => read('fix', b, s)) }, P = S.map((_, i) => [R.base[i], R.fix[i]]);
  console.log('\n' + b);
  console.log(' resident-days, shared window', iv(P.map(([x, y]) => { const t = E.pairWindow(x, y); return sum(y.residentsByDay.slice(0, t)) - sum(x.residentsByDay.slice(0, t)); })), '| lost Havens', iv(P.map(([x, y]) => fell(y) - fell(x))), sum(R.base.map(fell)), '->', sum(R.fix.map(fell)), '| wins', sum(R.base.map(r => +won(r))), '->', sum(R.fix.map(r => +won(r))), '| community lost', R.base.filter(r => r.communityLost).length, '->', R.fix.filter(r => r.communityLost).length);
  for (const a of ['base', 'fix']) {
    const l = R[a].map(r => r.L), t = (k, w) => sum(l.map(x => x[k][w])), pd = sum(l.map(x => x.personDays));
    console.log(` ${a}: days ${sum(R[a].map(r => r.day))}; dead ${sum(R[a].map(r => r.humanDeaths || 0))} ${add(R[a].map(r => r.deathCauses))}; days holding only a spear ${sum(l.map(x => x.spearDays))} of ${pd}; board blows with one ${t('blows', 'spear')} (did ${t('hurt', 'spear')}), other ${t('blows', 'other')} (did ${t('hurt', 'other')}); work kcal ${add(R[a].map(r => r.taskKcal))}`);
  }
}
