// food-solution-power (playloop): Spearman rho between pantry intake per
// resident-day and power gained per resident, over runs, exactly as
// goals-eval measures it, with a seeded bootstrap interval (resample seeds).
// Usage: node rho-boot.js <runs.jsonl> [<runs.jsonl> ...] ; prints per file and the paired difference when given two.
const fs = require('fs');
const { spearman } = require(require('path').join(__dirname, '..', '..', '..', '..', 'scripts', 'goals-eval.js'));
const sum = a => a.reduce((x, y) => x + y, 0);
function load(f) {
  const rows = fs.readFileSync(f, 'utf8').trim().split('\n').map(JSON.parse).filter(r => r.policy === 'playloop' && (r.arm || 'none') === 'none');
  const m = {};
  for (const r of rows) {
    const intake = sum(Object.entries(r.stock || {}).filter(([k]) => !/fed-arm/.test(k)).map(([, n]) => n)) / Math.max(1, r.residentDays);
    const vs = r.villagers || [];
    m[r.seed] = [intake, vs.length ? sum(vs.map(v => v.levelsGained + v.abilitiesGained)) / vs.length : 0];
  }
  return m;
}
let s = 12345;
const rnd = () => { s = (s * 1103515245 + 12345) & 0x7fffffff; return s / 0x7fffffff; };
const files = process.argv.slice(2), sets = files.map(load);
const seeds = Object.keys(sets[0]).filter(k => sets.every(m => m[k]));
const rho = (m, ss) => spearman(ss.map(k => m[k][0]), ss.map(k => m[k][1]));
const B = 2000, q = (a, p) => a.slice().sort((x, y) => x - y)[Math.floor(p * (a.length - 1))];
const boots = sets.map(() => []), diff = [];
for (let b = 0; b < B; b++) {
  const ss = seeds.map(() => seeds[Math.floor(rnd() * seeds.length)]);
  const r = sets.map(m => rho(m, ss));
  r.forEach((x, i) => boots[i].push(x));
  if (sets.length === 2) diff.push(r[1] - r[0]);
}
files.forEach((f, i) => console.log(f, 'n=' + seeds.length, 'rho=' + rho(sets[i], seeds).toFixed(3), '95% [' + q(boots[i], 0.025).toFixed(3) + ', ' + q(boots[i], 0.975).toFixed(3) + ']', 'P(rho>=0.3)=' + (boots[i].filter(x => x >= 0.3).length / B).toFixed(2)));
if (diff.length) console.log('second minus first: ' + (rho(sets[1], seeds) - rho(sets[0], seeds)).toFixed(3), '95% [' + q(diff, 0.025).toFixed(3) + ', ' + q(diff, 0.975).toFixed(3) + ']');
