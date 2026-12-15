// Ablation: the capable bot with abilities stripped (player, villagers, all)
// against the same seeds untouched. Usage: node ablation/compare.js
const fs = require('fs'), path = require('path');
const D = __dirname;
const arms = ['none', 'player', 'villagers', 'all', 'skills', 'everything'];
const load = a => fs.readdirSync(D).filter(f => f.startsWith(a + '-') && f.endsWith('.json')).map(f => require(path.join(D, f))).sort((x, y) => x.seed - y.seed);
const base = load('none');
const mean = (rs, g) => rs.reduce((t, r) => t + (+g(r) || 0), 0) / (rs.length || 1);
const wins = r => (r.outcome.combat.win || 0) + (r.outcome.combat.victory || 0) + (r.outcome.combat.won || 0);
const fights = r => Object.values(r.outcome.combat).reduce((a, b) => a + b, 0);
console.log('arm        n  over  lastDay  pantryEnd  alive  health  deaths  fights  combat results');
for (const a of arms) {
  const rs = load(a); if (!rs.length) continue;
  const res = {}; for (const r of rs) for (const [k, n] of Object.entries(r.outcome.combat)) res[k] = (res[k] || 0) + n;
  console.log(`${a.padEnd(10)} ${String(rs.length).padStart(2)} ${String(rs.filter(r => r.over).length).padStart(5)} ${mean(rs, r => r.day).toFixed(1).padStart(8)} ${mean(rs, r => r.outcome.pantryEnd).toFixed(0).padStart(10)} ${mean(rs, r => r.outcome.alive).toFixed(1).padStart(6)} ${mean(rs, r => r.outcome.health).toFixed(0).padStart(7)} ${mean(rs, r => r.outcome.deaths).toFixed(1).padStart(7)} ${mean(rs, fights).toFixed(1).padStart(7)}  ${JSON.stringify(res)}`);
}
// paired, per seed
for (const a of arms.slice(1)) {
  const rs = load(a); if (!rs.length) continue;
  let worse = 0, better = 0; const dAlive = [], dPantry = [];
  for (const r of rs) { const b = base.find(x => x.seed === r.seed); if (!b) continue; dAlive.push(r.outcome.alive - b.outcome.alive); dPantry.push(r.outcome.pantryEnd - b.outcome.pantryEnd); if (r.over && !b.over) worse++; if (b.over && !r.over) better++; }
  const m = x => x.reduce((s, y) => s + y, 0) / (x.length || 1), se = x => { const mm = m(x); return Math.sqrt(x.reduce((s, y) => s + (y - mm) ** 2, 0) / Math.max(1, x.length - 1) / Math.max(1, x.length)); };
  console.log(`${a}: lost when baseline held ${worse}, held when baseline lost ${better}; alive diff ${m(dAlive).toFixed(2)} ± ${se(dAlive).toFixed(2)}; pantry diff ${m(dPantry).toFixed(0)} ± ${se(dPantry).toFixed(0)}`);
}
