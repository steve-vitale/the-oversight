// extsum.js : 120-day capable runs on scan hybrids (ext/) plus endpoints from out/
// (old = run-old-capable, new = run-new-capable) on the same seeds 73001-73006.
// Bearer thirst at Haven and the cistern's clean side, over days 1-60 and 61-120.
'use strict';
const fs = require('fs'), path = require('path');
const R = 'D:/owtmp/w7/depth';
const seeds = [73001, 73002, 73003, 73004, 73005, 73006];
const groups = { '58d8ab256 (old)': s => path.join(R, 'out', `run-old-capable-${s}.json`) };
for (const rev of ['390eaa055', 'a396043d0', 'd62f27ecb', '8ce002014']) groups[rev] = s => path.join(R, 'ext', `${rev}-${s}.json`);
groups['18abe05c3 (new)'] = s => path.join(R, 'out', `run-new-capable-${s}.json`);
const r1 = x => Math.round(x * 10) / 10;
const out = {};
for (const [g, fp] of Object.entries(groups)) {
  const L = [];
  for (const s of seeds) { const f = fp(s); if (!fs.existsSync(f)) continue; try { L.push(JSON.parse(fs.readFileSync(f, 'utf8'))); } catch (e) { console.error(g, s, e.message); } }
  if (!L.length) { out[g] = { runs: 0 }; continue; }
  const per = (fn) => r1(L.reduce((a, j) => a + fn(j), 0) / L.length);
  const days = (j, lo, hi, pred) => (j.depth.daily || []).filter(q => q.d >= lo && q.d <= hi && pred(q)).length;
  out[g] = {
    runs: L.length,
    medianEndDay: L.map(j => (j.outcome || {}).days).sort((a, b) => a - b)[L.length >> 1],
    villageLost: L.filter(j => /village-lost/.test((j.outcome || {}).endReason || '')).length,
    hydU50_d1_60: per(j => days(j, 1, 60, q => q.hyd < 50)), hydU50_d61_120: per(j => days(j, 61, 120, q => q.hyd < 50)),
    hyd0AtHavenCleanDry: per(j => days(j, 1, 120, q => q.hyd <= 0 && q.atHaven && q.wClean <= 0)),
    cleanDry_d1_120: per(j => days(j, 1, 120, q => q.wClean <= 0)),
    cleanDryDirtyHeld: per(j => days(j, 1, 120, q => q.wClean <= 0 && q.wDirty > 0)),
    heedDrank: per(j => (j.counters || {}).capHeedDrank || 0),
    wCapAtD30: (() => { const q = (L[0].depth.daily || []).find(x => x.d >= 30); return q ? q.wCap : null; })(),
  };
}
fs.writeFileSync(path.join(R, 'meas/ext-sum.json'), JSON.stringify(out, null, 1));
for (const [g, o] of Object.entries(out)) console.log(g.padEnd(18), JSON.stringify(o));
