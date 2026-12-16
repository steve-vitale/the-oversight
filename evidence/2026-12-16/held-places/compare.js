// Summarise the held-places sweeps (driver.js): matched seeds, arm vs arm,
// per policy. Usage: node compare.js <a.json> <b.json> [labelA] [labelB]
const fs = require('fs');
const zlib = require('zlib');
const read = f => JSON.parse(f.endsWith('.gz') ? zlib.gunzipSync(fs.readFileSync(f)).toString('utf8') : fs.readFileSync(f, 'utf8'));
const [A, B] = process.argv.slice(2, 4).map(read);
const LA = process.argv[4] || 'A', LB = process.argv[5] || 'B';
const mean = a => a.length ? a.reduce((s, x) => s + x, 0) / a.length : 0;
const r1 = x => Math.round(x * 10) / 10;
const people = d => { let n = 0; for (const [k, v] of Object.entries(d || {})) if (/^(player|villager|person):/.test(k)) n += v; return n; };
const keys = ['days', 'gameDays'];
const extra = ['pantryKcalEnd', 'bearerHealthEnd', 'roster', 'heldPlaces', 'heldCleared', 'heldClearedBy_you', 'heldClearedBy_villager', 'heldClearedBy_haven', 'heldKnown',
  'heldIntel_seen', 'heldIntel_scouted', 'heldIntel_told', 'heldIntel_neighbour', 'held_scouts', 'held_creeps', 'held_creepAlerts', 'held_slips', 'held_slipAlerts', 'held_takes', 'held_takeKcal', 'held_creepKcal', 'held_havenTries', 'held_havenClears',
  'plHeldFights', 'plHeldCreeps', 'plHeldCreepAlerts', 'plHeldTakes', 'plHeldScouts', 'plCaught', 'plMonsterMet', 'capHeldRoads', 'capHeldFights', 'capHeldCreeps', 'capHeldCreepAlerts', 'capHeldTakes', 'capHeldTurnedBack', 'capFights'];
for (const pid of A.policies) {
  const ra = A.runs.filter(r => r.policy === pid), rb = B.runs.filter(r => r.policy === pid);
  const seeds = ra.map(r => r.seed).filter(s => rb.some(r => r.seed === s));
  const pick = (runs, s) => runs.find(r => r.seed === s);
  console.log(`\n== ${pid}: ${seeds.length} matched seeds (${LA} vs ${LB})`);
  const row = (name, f) => {
    const a = seeds.map(s => f(pick(ra, s))), b = seeds.map(s => f(pick(rb, s)));
    const up = seeds.filter((s, i) => a[i] > b[i]).length, dn = seeds.filter((s, i) => a[i] < b[i]).length;
    console.log(`  ${name.padEnd(24)} ${String(r1(mean(a))).padStart(10)} ${String(r1(mean(b))).padStart(10)}   ${LA}>${LB} ${up}, < ${dn}`);
  };
  console.log(`  ${'metric'.padEnd(24)} ${LA.padStart(10)} ${LB.padStart(10)}`);
  for (const k of keys) row(k, r => r[k] || 0);
  row('won', r => r.won || 0);
  row('villageLost', r => r.endReason === 'village-lost' ? 1 : 0);
  row('peopleDeaths', r => people(r.deaths));
  row('bearerDeaths(player:*)', r => { let n = 0; for (const [k, v] of Object.entries(r.deaths || {})) if (/^player:/.test(k)) n += v; return n; });
  row('waveReach', r => r.waveReach || 0);
  for (const k of extra) {
    if (!ra.some(r => r.extra && r.extra[k] != null) && !rb.some(r => r.extra && r.extra[k] != null)) continue;
    row(k, r => (r.extra && r.extra[k]) || 0);
  }
}
