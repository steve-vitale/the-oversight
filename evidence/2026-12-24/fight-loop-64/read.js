'use strict';
// node read.js <root of either arm> <folder with <arm>-<policy>-<seed>.json and .jsonl> <first seed> <last seed>
const fs = require('fs'), path = require('path');
const [root, dir, a, b] = process.argv.slice(2);
const E = require(path.resolve(root, 'scripts/goals-eval.js'));
const sum = v => v.reduce((x, y) => x + y, 0), mean = v => sum(v) / v.length;
let s = 1; const rnd = () => { s = (s * 48271) % 2147483647; return s / 2147483647; };
const ci = v => { const m = []; for (let i = 0; i < 10000; i++) m.push(mean(v.map(() => v[Math.floor(rnd() * v.length)]))); m.sort((x, y) => x - y); return [m[250], m[9749]]; };
const f1 = x => x.toFixed(2), show = v => `${f1(mean(v))} [${ci(v).map(f1).join(', ')}]`;
const won = r => !!r.won || /^table-won/.test(r.runEnd || ''), fell = r => !!r.over && !won(r);
for (const pol of ['capable', 'playloop']) {
  const P = [];
  for (let seed = +a; seed <= +b; seed++) {
    const get = arm => { const p = path.join(dir, `${arm}-${pol}-${seed}`); const r = JSON.parse(fs.readFileSync(p + '.json')); r.log = fs.existsSync(p + '.jsonl') ? fs.readFileSync(p + '.jsonl', 'utf8').trim().split('\n').filter(Boolean).map(JSON.parse) : []; return r; };
    try { P.push([get('before'), get('after')]); } catch (e) { console.log('missing', pol, seed, e.message); }
  }
  if (!P.length) continue;
  const win = P.map(([x, y]) => { const T = E.pairWindow(x, y); return sum(y.residentsByDay.slice(0, T)) - sum(x.residentsByDay.slice(0, T)); });
  const rd = E.pairRd(P.map(p => p[0]), P.map(p => p[1])), two = f => `${sum(P.map(p => f(p[0])))} -> ${sum(P.map(p => f(p[1])))}`;
  console.log(`\n${pol}: ${P.length} pairs`);
  console.log(`  DECIDES resident-days, shared window, after minus before, a run: ${show(win)}; pooled loss ${(100 * rd.loss).toFixed(1)}%`);
  console.log(`  DECIDES lost Havens: ${two(r => +fell(r))}; paired difference a run ${show(P.map(([x, y]) => fell(y) - fell(x)))}`);
  console.log(`  whole-run resident-days ${two(r => r.residentDays)}; Table wins ${two(r => +won(r))}; people dead ${two(r => r.humanDeaths)}`);
  const down = r => r.log.filter(x => x.bearerDown), causes = {};
  P.forEach(p => p.forEach((r, i) => down(r).forEach(x => { const k = x.bearerDown + (x.fight ? (x.fight.people ? ' (people)' : x.fight.strangers ? ' (stranger)' : ' (monster fight)') : ''); (causes[k] = causes[k] || [0, 0])[i]++; })));
  console.log(`  bearers down ${two(r => down(r).length)}`);
  for (const [k, v] of Object.entries(causes).sort((x, y) => y[1][0] + y[1][1] - x[1][0] - x[1][1])) console.log(`    ${v[0]} -> ${v[1]}  ${k}`);
  const days = r => (r.residentsByDay || []).length, met = r => r.log.filter(x => x.peopleFight && x.foes >= 2);
  const inIt = r => down(r).filter(x => x.fight && x.fight.foes >= 2);
  console.log(`  two or more came for you ${two(r => met(r).length)}; in how many runs ${two(r => +!!met(r).length)}; days played ${two(days)}`);
  console.log(`    of those: all or some armed ${two(r => met(r).filter(x => x.armed).length)}, friends beside you ${two(r => met(r).filter(x => x.friends).length)}; bearers down in one ${two(r => inIt(r).length)}`);
  const ends = {}; P.forEach(p => p.forEach((r, i) => r.log.filter(x => x.fightEnd && x.foes >= 2).forEach(x => { (ends[x.fightEnd] = ends[x.fightEnd] || [0, 0])[i]++; })));
  for (const [k, v] of Object.entries(ends)) console.log(`    ${v[0]} -> ${v[1]}  ended ${k}`);
  for (const k of ['monsters', 'people', 'strangers']) console.log(`  fights with ${k} ${two(r => r.log.filter(x => x.fightEnd && x[k]).length)}`);
}
