// calsum.js: the exam-calendar panel (dprobe.js rows), before against after.
// node calsum.js <outdir> [seedLo-seedHi] > summary.json ; text report on stderr
'use strict';
const fs = require('fs'), path = require('path');
const dir = process.argv[2] || 'D:/owtmp/w7/cal/out';
const [lo, hi] = (process.argv[3] || '0-99999999').split('-').map(Number);
const G = {};
for (const f of fs.readdirSync(dir).filter(f => /^run-.*\.json$/.test(f))) {
  const m = f.match(/^run-(t-[a-z0-9]+)-(.+)-(\d+)\.json$/); if (!m) continue;
  const seed = +m[3]; if (seed < lo || seed > hi) continue;
  let j; try { j = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')); } catch (e) { continue; }
  if (!j.depth) continue; j._seed = seed;
  const tag = m[1].replace('t-', '') + ' ' + m[2]; (G[tag] = G[tag] || []).push(j);
}
const r1 = x => Math.round(x * 10) / 10, med = xs => { const a = xs.filter(x => x != null).sort((p, q) => p - q); return a.length ? a[Math.floor(a.length / 2)] : null; };
const DAYS = [25, 50, 75, 100, 125, 150];
const out = {};
let txt = '';
for (const [tag, rs] of Object.entries(G).sort()) {
  const n = rs.length, O = { runs: n };
  O.outcome = { won: rs.filter(r => r.outcome.won).length, keptToEnd: rs.filter(r => r.outcome.havenKept && !r.outcome.over).length, lost: rs.filter(r => /village-lost/.test(r.outcome.endReason || '')).length, endDayMedian: med(rs.map(r => r.outcome.gameDay)), ends: {} };
  for (const r of rs) { const k = r.outcome.runEnd || r.outcome.endReason || '?'; O.outcome.ends[k] = (O.outcome.ends[k] || 0) + 1; }
  const waveAt = (r, d) => { if (r.outcome.over && r.outcome.gameDay < d) return 'end'; const x = r.depth.daily.filter(q => q.d <= d); return x.length ? 'w' + x[x.length - 1].wave : null; };
  O.waveByDay = Object.fromEntries(DAYS.map(d => { const c = {}; for (const r of rs) { const w = waveAt(r, d); c[w] = (c[w] || 0) + 1; } return [d, c]; }));
  O.arrival = {};
  for (let w = 2; w <= 6; w++) { const ds = rs.map(r => { const q = r.depth.daily.find(x => (x.wave || 0) >= w); return q ? q.d : null; }); const got = ds.filter(x => x != null); O.arrival['w' + w] = { reached: got.length, median: med(got), min: got.length ? Math.min(...got) : null, max: got.length ? Math.max(...got) : null }; }
  const W = {};
  for (const r of rs) for (const f of r.depth.fights) { const b = W['w' + (f.wave || '?')] = W['w' + (f.wave || '?')] || { n: 0, a: 0, al: 0, p: 0, pl: 0, won: 0, died: 0 }; b.n++; if (f.allies > 0) { b.p++; b.pl += f.lost || 0; } else { b.a++; b.al += f.lost || 0; } if (f.result === 'won' || f.result === 'routed') b.won++; b.died += f.died || 0; }
  O.fights = Object.fromEntries(Object.entries(W).sort().map(([w, b]) => [w, { perRun: r1(b.n / n), hpAlone: b.a ? r1(b.al / b.a) : null, hpParty: b.p ? r1(b.pl / b.p) : null, winPct: Math.round(100 * b.won / b.n), deaths: b.died }]));
  const C = {}, CW = {}; let dn = 0;
  for (const r of rs) for (const d of (r.deaths || [])) { dn++; const k = (d.bearer ? 'bearer:' : 'villager:') + d.cause; C[k] = (C[k] || 0) + 1; const kw = 'w' + d.wave; CW[kw] = (CW[kw] || 0) + 1; }
  O.deaths = { perRun: r1(dn / n), byCause: Object.fromEntries(Object.entries(C).sort((a, b) => b[1] - a[1])), byWave: CW };
  const K = { bearer: 0, villager: 0 }; for (const r of rs) for (const k of r.depth.kills) K[k[2]]++;
  O.kills = { bearerPerRun: r1(K.bearer / n), villagerPerRun: r1(K.villager / n) };
  const no45 = rs.filter(r => !r.depth.fights.some(f => (f.wave || 0) >= 4));
  O.avoid45 = { runsNoW45Fight: no45.length, won: no45.filter(r => r.outcome.won).length, kept: no45.filter(r => r.outcome.havenKept && !r.outcome.over).length };
  const reg = {}; for (const r of rs) { const k = r.region || '?'; const b = reg[k] = reg[k] || { n: 0, won: 0, lost: 0, endDay: [] }; b.n++; if (r.outcome.won) b.won++; if (/village-lost/.test(r.outcome.endReason || '')) b.lost++; b.endDay.push(r.outcome.gameDay); }
  for (const b of Object.values(reg)) { b.endDayMedian = med(b.endDay); delete b.endDay; }
  O.byRegion = reg;
  O.lostByDay = Object.fromEntries([30, 60, 90, 120, 150].map(d => [d, rs.filter(r => r.outcome.over && !r.outcome.won && r.outcome.gameDay <= d).length]));
  out[tag] = O;
  txt += `\n== ${tag} (${n} runs): won ${O.outcome.won}, kept to end ${O.outcome.keptToEnd}, lost ${O.outcome.lost}, end day median ${O.outcome.endDayMedian}; lost by day ${JSON.stringify(O.lostByDay)}\n`;
  txt += `  arrival ${JSON.stringify(O.arrival)}\n  waveByDay ${JSON.stringify(O.waveByDay)}\n  fights ${JSON.stringify(O.fights)}\n  deaths ${JSON.stringify(O.deaths)}\n  kills ${JSON.stringify(O.kills)} avoid45 ${JSON.stringify(O.avoid45)}\n  regions ${JSON.stringify(O.byRegion)}\n`;
}
process.stderr.write(txt);
process.stdout.write(JSON.stringify(out));
