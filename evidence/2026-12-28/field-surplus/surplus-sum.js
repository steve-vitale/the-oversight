// surplus-sum.js <outdir> : sums surplus-obs over the runs in a folder.
'use strict';
const fs = require('fs'), path = require('path');
const dir = process.argv[2];
const files = fs.readdirSync(dir).filter(f => /^\d+\.json$/.test(f));
const calls = {}, fed = {}, joins = {}, gate = {}; let leaves = 0, refused = { n: 0, kcal: 0 }, D = 0;
const flag = { roomLe0: 0, foodOk: 0, hard: 0, hardAndBig: 0, notFoodOkBig: 0, drawn0: 0, throttle: 0, overCap: 0, headroom0: 0, headroomPos: 0, eligible: 0, tier: [0, 0, 0, 0] };
let resDays = 0, eligDays = 0;
const per = [];
for (const f of files) {
  const r = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')); const S = r.surplus; if (!S) continue;
  for (const k in S.calls) { const c = calls[k] || (calls[k] = { n: 0, ok: 0, pantry: 0, pack: 0, arg: 0, moved: 0 }); for (const q in c) c[q] += S.calls[k][q] || 0; }
  for (const k in S.fed) { const c = fed[k] || (fed[k] = { n: 0, kcal: 0 }); c.n += S.fed[k].n; c.kcal += S.fed[k].kcal; }
  for (const k in S.joins) joins[k] = (joins[k] || 0) + S.joins[k];
  leaves += S.leaves.n || 0; refused.n += S.refused.n; refused.kcal += S.refused.kcal;
  let big = 0, okBig = 0;
  for (const d of S.days) {
    D++;
    if (d.room <= 0) flag.roomLe0++;
    if (d.foodOk) flag.foodOk++;
    if (d.hard) flag.hard++;
    if (d.pantry >= 100000) { big++; if (d.hard) flag.hardAndBig++; if (!d.foodOk) flag.notFoodOkBig++; else okBig++; }
    if (!d.drawn) flag.drawn0++;
    if (d.throttle) flag.throttle++;
    if (d.cap && d.pantry > d.cap) flag.overCap++;
    if (d.headroom > 0) flag.headroomPos++; else flag.headroom0++;
    flag.tier[d.tier | 0]++;
    for (const k in (d.feedGate || {})) { gate[k] = (gate[k] || 0) + d.feedGate[k]; resDays += d.feedGate[k]; }
    eligDays += d.feedEligible || 0;
  }
  const last = S.days[S.days.length - 1] || {};
  per.push({ seed: r.seed, won: r.won, days: S.days.length, bigDays: big, okBig, endPantry: last.pantry, people: last.people, housing: last.housing, tier: last.tier, wood: last.wood, stone: last.stone, preserved: last.preserved });
}
console.log('runs', files.length, 'run-days', D);
console.log('flags', JSON.stringify(flag));
console.log('feed gate over resident-days', resDays, JSON.stringify(gate), 'eligible-after-tick', eligDays);
console.log('fed', JSON.stringify(fed));
console.log('joins', JSON.stringify(joins), 'leaves', leaves, 'pantryAdd refused', JSON.stringify(refused));
Object.entries(calls).sort((a, b) => Math.abs(b[1].pantry) + Math.abs(b[1].pack) - Math.abs(a[1].pantry) - Math.abs(a[1].pack)).forEach(([k, c]) => console.log(String(c.n).padStart(6), String(c.ok).padStart(6), ('pantry ' + Math.round(c.pantry / 1000) + 'k').padStart(14), ('pack ' + Math.round(c.pack / 1000) + 'k').padStart(12), c.arg ? 'arg ' + Math.round(c.arg / 1000) + 'k' : '', c.moved ? 'moved ' + c.moved : '', k));
per.forEach(p => console.log(JSON.stringify(p)));
