// summarize.js <outOff> <outOn>: the vile-need panel's tables from vnobs.js
// records. Prints JSON to stdout; writes nothing.
'use strict';
const fs = require('fs'), path = require('path');
const [OFF, ON] = process.argv.slice(2);
const read = (dir) => Object.fromEntries(fs.readdirSync(dir).filter(f => f.endsWith('.json')).map(f => [f.slice(0, -5), JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'))]));
const A = { off: read(OFF), on: read(ON) };
const out = {};
for (const pol of ['capable', 'playloop']) {
  const keys = Object.keys(A.off).filter(k => k.startsWith(pol + '-') && A.on[k]);
  const row = {};
  for (const arm of ['off', 'on']) {
    const r = { runs: 0, wins: 0, winDays: [], lost: 0, residentDays: 0, sharedResidentDays: 0, deaths: 0, heldRuns: {}, heldDays: {}, presses: {}, liftedKcal: 0, trustMean: [] };
    for (const k of keys) {
      const o = A[arm][k], other = A[arm === 'off' ? 'on' : 'off'][k];
      const last = x => x.roster.length ? x.roster[x.roster.length - 1][0] : 0;
      const shared = Math.min(last(o), last(other));
      r.runs++; if (o.end.won) { r.wins++; r.winDays.push(o.end.day); } if (o.end.lost) r.lost++;
      r.deaths += o.deaths; r.liftedKcal += o.liftedKcal || 0;
      for (const [d, n] of o.roster) { r.residentDays += n; if (d <= shared) r.sharedResidentDays += n; }
      for (const [id, n] of Object.entries(o.heldDays || {})) { r.heldRuns[id] = (r.heldRuns[id] || 0) + 1; r.heldDays[id] = (r.heldDays[id] || 0) + n; }
      for (const [id, n] of Object.entries(o.presses || {})) r.presses[id] = (r.presses[id] || 0) + n;
      if (o.trustMean != null) r.trustMean.push(o.trustMean);
    }
    r.winDays.sort((a, b) => a - b);
    r.trustMean = r.trustMean.length ? Math.round(r.trustMean.reduce((a, b) => a + b, 0) / r.trustMean.length * 10) / 10 : null;
    row[arm] = r;
  }
  row.differ = keys.filter(k => JSON.stringify(A.off[k].roster) !== JSON.stringify(A.on[k].roster) || JSON.stringify(A.off[k].end) !== JSON.stringify(A.on[k].end));
  row.neverHeldButDiffer = row.differ.filter(k => !Object.keys(A.on[k].heldDays || {}).length && !Object.keys(A.off[k].heldDays || {}).length);
  row.pressedOn = keys.filter(k => Object.keys(A.on[k].presses || {}).length);
  out[pol] = row;
}
console.log(JSON.stringify(out, null, 1));
