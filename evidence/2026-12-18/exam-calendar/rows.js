// rows.js: compact per-run rows of the exam-calendar panel (dprobe.js output).
// node rows.js <outdir> > rows.json
'use strict';
const fs = require('fs'), path = require('path');
const dir = process.argv[2];
const rows = [];
for (const f of fs.readdirSync(dir).filter(f => /^run-.*\.json$/.test(f)).sort()) {
  const m = f.match(/^run-(t-[a-z0-9]+)-(.+)-(\d+)\.json$/); if (!m) continue;
  const j = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')); if (!j.depth) continue;
  const arr = {}; for (const q of j.depth.daily) { const w = q.wave || 0; for (let k = 2; k <= w; k++) if (arr[k] == null) arr[k] = q.d; }
  const fw = {}; for (const x of j.depth.fights) { const k = 'w' + (x.wave || '?'); const b = fw[k] = fw[k] || [0, 0, 0]; b[0]++; b[1] += x.lost || 0; b[2] += x.died || 0; }
  rows.push({ tree: m[1].slice(2), policy: m[2], seed: +m[3], region: j.region || null, day: j.outcome.gameDay, end: j.outcome.runEnd || j.outcome.endReason || null, won: !!j.outcome.won,
    arrival: arr, fights: fw, deaths: (j.deaths || []).map(d => [d.bearer ? 'b' : 'v', d.cause, d.wave, d.day]), kills: j.depth.kills.length });
}
process.stdout.write(JSON.stringify(rows));
