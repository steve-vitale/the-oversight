// lbread.js: the registered read-out of lb/ (P6 vs F6, playloop, 93101-93164).
const fs = require('fs');
const A = {}; for (const f of fs.readdirSync('lb').filter(f => f.endsWith('.json'))) { const r = JSON.parse(fs.readFileSync('lb/' + f)); (A[r.root.replace('rp-', '')] = A[r.root.replace('rp-', '')] || {})[r.seed] = r; }
const seeds = Object.keys(A.P6).map(Number).filter(s => A.F6[s]).sort((a, b) => a - b);
let g = 12345; const rnd = () => { g = (g * 1103515245 + 12345) % 2147483648; return g / 2147483648; };
function boot(fn) { // paired: mean over seeds of fn(F)-fn(P)
  const d = seeds.map(s => fn(A.F6[s]) - fn(A.P6[s])).filter(x => Number.isFinite(x));
  const m = d.reduce((a, b) => a + b, 0) / d.length; const ms = [];
  for (let i = 0; i < 1000; i++) { let t = 0; for (let j = 0; j < d.length; j++) t += d[Math.floor(rnd() * d.length)]; ms.push(t / d.length); }
  ms.sort((a, b) => a - b); return { n: d.length, diff: +m.toFixed(3), lo: +ms[25].toFixed(3), hi: +ms[974].toFixed(3) };
}
const sum = (arm, fn) => seeds.reduce((a, s) => a + fn(A[arm][s]), 0);
const out = {};
const M = {
  wins: r => r.won ? 1 : 0,
  lostHaven: r => r.endReason === 'village-lost' ? 1 : 0,
  residentDays: r => r.residentDays,
  tableSet: r => r.tableSetDay != null ? 1 : 0,
  bearerDeaths: r => (r.deaths || []).length,
  peopleDied: r => r.peopleDied || 0,
};
const TH = { w1: 4, w2: 4, w3: 3, w4: 2, w5: 1 };
const kinds = r => Object.values(r.facedByWave || {}).reduce((a, b) => a + b, 0);
for (const w of Object.keys(TH)) M['faced_' + w] = r => (r.facedByWave || {})[w] || 0;
M.facedAll = kinds;
for (const [k, fn] of Object.entries(M)) out[k] = { P: sum('P6', fn), F: sum('F6', fn), paired: boot(fn) };
// table set day where both set
const both = seeds.filter(s => A.P6[s].tableSetDay != null && A.F6[s].tableSetDay != null);
out.tableSetDayBoth = { n: both.length, P: both.reduce((a, s) => a + A.P6[s].tableSetDay, 0) / both.length, F: both.reduce((a, s) => a + A.F6[s].tableSetDay, 0) / both.length };
// never set: waves short by facedByWave (contests/crises not collected)
out.neverSet = {};
for (const arm of ['P6', 'F6']) out.neverSet[arm] = seeds.filter(s => A[arm][s].tableSetDay == null).map(s => { const r = A[arm][s]; return { seed: s, end: r.endReason, day: r.gameDays, wavesShort: Object.keys(TH).filter(w => ((r.facedByWave || {})[w] || 0) < TH[w]) }; });
// started fights by how
out.started = {};
for (const arm of ['P6', 'F6']) {
  const by = {};
  for (const s of seeds) for (const f of (A[arm][s].started || [])) { const b = by[f.how] = by[f.how] || { fights: 0, died: 0, hpEnd: 0, hpN: 0, runs: new Set() }; b.fights++; b.died += f.died ? 1 : 0; b.runs.add(s); if (f.hpEnd != null) { b.hpEnd += f.hpEnd; b.hpN++; } }
  for (const k in by) { by[k].hpEndMean = by[k].hpN ? +(by[k].hpEnd / by[k].hpN).toFixed(1) : null; by[k].runs = by[k].runs.size; delete by[k].hpEnd; delete by[k].hpN; }
  out.started[arm] = by;
}
const startedDeaths = r => (r.started || []).filter(f => f.died).length;
out.startedDeathsPaired = boot(startedDeaths);
out.startedFightsPaired = boot(r => (r.started || []).length);
out.ledgerDeaths = seeds.flatMap(s => (A.F6[s].started || []).filter(f => f.how === 'ledger' && f.died).map(f => ({ seed: s, d: f.d, mid: f.mid, hp0: f.hp0, shown: f.shown })));
out.allStartedDeaths = {}; for (const arm of ['P6', 'F6']) out.allStartedDeaths[arm] = seeds.flatMap(s => (A[arm][s].started || []).filter(f => f.died).map(f => ({ seed: s, d: f.d, how: f.how, mid: f.mid, hp0: f.hp0, shown: f.shown })));
const lc = { read: 0, face: 0, refused: 0, seek: 0, runsRead: 0, runsFace: 0 };
for (const s of seeds) { const c = A.F6[s].ledgerCtx || {}; lc.read += c.read || 0; lc.face += c.face || 0; lc.refused += c.refused || 0; lc.seek += c.seek || 0; if (c.read) lc.runsRead++; if (c.face) lc.runsFace++; }
out.ledgerCtxF = lc;
out.stalls = ['P6', 'F6'].map(a => seeds.filter(s => A[a][s].endReason === 'survived' && A[a][s].gameDays < 120).length);
out.seeds = seeds.length;
console.log(JSON.stringify(out, null, 1));
