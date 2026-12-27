// The first 16 rerun under gprobe2 must match the first read exactly (addendum).
const fs = require('fs'), A = 'D:/owtmp/w8/g16/out/', B = 'D:/owtmp/w8/g32/out/';
const F = ['day', 'communityLost', 'residentDays', 'humanDeaths', 'won'];
let n = 0, bad = [];
for (const f of fs.readdirSync(A).filter(f => f.endsWith('.json'))) {
  const a = JSON.parse(fs.readFileSync(A + f)), bp = B + f;
  if (!fs.existsSync(bp)) { bad.push(f + ' missing'); continue; }
  const b = JSON.parse(fs.readFileSync(bp)); n++;
  // gprobe2's two added read-only fields (addendum: held, steps) are left out
  if (b.gate) { delete b.gate.held; delete b.gate.steps; }
  // every field the two probes share must be identical, plus the outcome fields
  const shared = Object.keys(a).filter(k => k in b);
  for (const k of new Set(F.concat(shared))) if (JSON.stringify(a[k]) !== JSON.stringify(b[k])) bad.push(f + ' ' + k);
}
console.log(JSON.stringify({ compared: n, mismatches: bad.length, bad: bad.slice(0, 20) }));
