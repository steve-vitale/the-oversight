'use strict';
// node read.js <root> <folder of <arm>-<policy>-<seed>.json/.jsonl> <first seed> <last seed>
const fs = require('fs'), path = require('path');
const [root, dir, a, b] = process.argv.slice(2), E = require(path.resolve(root, 'scripts/goals-eval.js'));
const sum = v => v.reduce((x, y) => x + y, 0), mean = v => sum(v) / v.length;
let s = 1; const rnd = () => { s = (s * 48271) % 2147483647; return s / 2147483647; };
const ci = v => { const m = []; for (let i = 0; i < 10000; i++) m.push(mean(v.map(() => v[Math.floor(rnd() * v.length)]))); m.sort((x, y) => x - y); return [m[250], m[9749]]; };
const show = v => `${mean(v).toFixed(2)} [${ci(v).map(x => x.toFixed(2)).join(', ')}]`;
const won = r => !!r.won || /^table-won/.test(r.runEnd || ''), fell = r => !!r.over && !won(r), DEADLY = ['lion', 'amur_tiger', 'african_buffalo'];
for (const pol of ['capable', 'playloop']) {
  const P = [];
  for (let seed = +a; seed <= +b; seed++) { const get = arm => { const p = path.join(dir, `${arm}-${pol}-${seed}`), r = JSON.parse(fs.readFileSync(p + '.json')); r.food = JSON.parse(fs.readFileSync(p + '.jsonl', 'utf8').trim().split('\n').pop()); return r; }; P.push([get('before'), get('after')]); }
  const win = P.map(([x, y]) => { const T = E.pairWindow(x, y); return sum(y.residentsByDay.slice(0, T)) - sum(x.residentsByDay.slice(0, T)); });
  const two = f => `${sum(P.map(p => f(p[0])))} -> ${sum(P.map(p => f(p[1])))}`;
  console.log(`\n${pol}: ${P.length} pairs`);
  console.log(`  DECIDES resident-days, shared window, after minus before, a run: ${show(win)}`);
  console.log(`  DECIDES lost Havens ${two(r => +fell(r))}; paired difference a run ${show(P.map(([x, y]) => fell(y) - fell(x)))}`);
  console.log(`  whole-run resident-days ${two(r => r.residentDays)}; Table wins ${two(r => +won(r))}; people dead ${two(r => r.humanDeaths)}; days ${two(r => r.residentsByDay.length)}`);
  for (const k of ['own', 'asked']) {
    const kc = f => two(r => sum(Object.entries(r.food[k] || {}).filter(([i]) => f(i)).map(([, v]) => v[1]))), n = f => two(r => sum(Object.entries(r.food[k] || {}).filter(([i]) => f(i)).map(([, v]) => v[0])));
    console.log(`  hunts, ${k}: deadly kinds ${n(i => DEADLY.includes(i))} kills, ${kc(i => DEADLY.includes(i))} kcal; all kinds ${n(() => 1)} kills, ${kc(() => 1)} kcal; runs with any deadly kill ${two(r => +DEADLY.some(d => (r.food[k] || {})[d]))}`);
    for (const d of DEADLY) console.log(`    ${d} ${n(i => i === d)}`);
  }
}
