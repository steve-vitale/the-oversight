// readout64.js <dir> : the registered read-out of B's 64 (register.md), L5 vs B5, paired by seed per bot.
const fs = require('fs'), path = require('path');
const dir = process.argv[2];
const R = {};
for (const f of fs.readdirSync(dir)) {
  const m = /^(L5|B5)-(capable|playloop)-(\d+)\.json$/.exec(f); if (!m) continue;
  const t = fs.readFileSync(path.join(dir, f), 'utf8').trim(); if (!t.startsWith('{')) continue;
  R[m[1] + '|' + m[2] + '|' + m[3]] = JSON.parse(t);
}
// seeded bootstrap (deterministic)
let s = 12345; const rnd = () => (s = (s * 1103515245 + 12345) % 2147483648) / 2147483648;
const boot = d => { const n = d.length, m = []; for (let b = 0; b < 1000; b++) { let t = 0; for (let i = 0; i < n; i++) t += d[Math.floor(rnd() * n)]; m.push(t); } m.sort((a, b) => a - b); return [m[25], m[974]]; };
const out = { arms: { L: 'rp-L5 492ed13d6d', B: 'rp-B5 775709b1d2' }, bots: {} };
for (const pol of ['capable', 'playloop']) {
  const seeds = []; for (let sd = 77001; sd <= 77064; sd++) if (R['L5|' + pol + '|' + sd] && R['B5|' + pol + '|' + sd]) seeds.push(sd);
  const P = sd => [R['L5|' + pol + '|' + sd], R['B5|' + pol + '|' + sd]];
  const S = (f) => { let a = 0, b = 0; for (const sd of seeds) { const [l, x] = P(sd); a += f(l) || 0; b += f(x) || 0; } return { L: a, B: b, diff: b - a }; };
  const lost = r => r.endReason === 'village-lost' ? 1 : 0;
  const o = { pairs: seeds.length };
  o.lostHavens = S(lost);
  o.lostHavensOnly = { L: seeds.filter(sd => lost(P(sd)[0]) && !lost(P(sd)[1])), B: seeds.filter(sd => !lost(P(sd)[0]) && lost(P(sd)[1])) };
  o.residentDays = S(r => r.residentDays);
  o.residentDaysCI = boot(seeds.map(sd => P(sd)[1].residentDays - P(sd)[0].residentDays));
  o.wins = S(r => r.won);
  o.winsCI = boot(seeds.map(sd => P(sd)[1].won - P(sd)[0].won));
  o.endReasons = { L: {}, B: {} };
  for (const sd of seeds) { const [l, b] = P(sd); o.endReasons.L[l.endReason] = (o.endReasons.L[l.endReason] || 0) + 1; o.endReasons.B[b.endReason] = (o.endReasons.B[b.endReason] || 0) + 1; }
  const D = r => r.deaths || [];
  o.deaths = S(r => (r.personDeathList || []).length);
  o.deathsAway = S(r => D(r).filter(x => x.away).length);
  const H = r => r.heal || [];
  o.hurtTurned = S(r => H(r).length);
  o.hurtDied = S(r => H(r).filter(h => h.diedDay != null && (h.healDay == null || h.diedDay <= h.healDay)).length);
  const med = a => { a = a.slice().sort((x, y) => x - y); return a.length ? a[Math.floor(a.length / 2)] : null; };
  const hv = (arm) => [].concat(...seeds.map(sd => H(P(sd)[arm])));
  o.healDaysMedian = { L: med(hv(0).filter(h => h.healDay != null).map(h => h.healDay - h.d)), B: med(hv(1).filter(h => h.healDay != null).map(h => h.healDay - h.d)) };
  o.neverHealed = { L: hv(0).filter(h => h.healDay == null).length, B: hv(1).filter(h => h.healDay == null).length };
  o.wentOutAgain = { L: hv(0).filter(h => h.expDay != null).length, B: hv(1).filter(h => h.expDay != null).length };
  o.daysToNextTripMedian = { L: med(hv(0).filter(h => h.expDay != null).map(h => h.expDay - h.d)), B: med(hv(1).filter(h => h.expDay != null).map(h => h.expDay - h.d)) };
  const W = r => r.walks || [];
  o.signAimed = S(r => W(r).filter(w => w[2] && w[2] !== 'stale').length);
  o.signPassed = S(r => W(r).filter(w => w[3] > 0 || w[4] > 0).length);
  o.signTripDeaths = S(r => (r.trips || []).filter(t => t.sign && /died/.test(t.end || '')).length);
  o.w5kills = S(r => (r.kills || []).filter(k => k[2] === 5).length);
  o.lWonBNot = seeds.filter(sd => P(sd)[0].won && !P(sd)[1].won).map(sd => { const b = P(sd)[1]; return { seed: sd, Bend: b.endReason, BtableSetAt: b.tableSetAt, BtableSetDay: b.tableSetDay, LwinDay: P(sd)[0].tableSitDay }; });
  o.bWonLNot = seeds.filter(sd => !P(sd)[0].won && P(sd)[1].won).map(sd => ({ seed: sd, Lend: P(sd)[0].endReason, LtableSetAt: P(sd)[0].tableSetAt }));
  out.bots[pol] = o;
}
console.log(JSON.stringify(out, null, 1));
