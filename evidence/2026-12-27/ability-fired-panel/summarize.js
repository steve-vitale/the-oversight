// summarize.js <outOld> <outNew>: the panel's tables from afobs.js records.
// Prints JSON to stdout; writes nothing.
'use strict';
const fs = require('fs'), path = require('path');
const [OLD, NEW] = process.argv.slice(2);
const read = (dir) => Object.fromEntries(fs.readdirSync(dir).filter(f => f.endsWith('.json')).map(f => [f.slice(0, -5), JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'))]));
const A = { old: read(OLD), new: read(NEW) };
const out = {};
for (const pol of ['capable', 'playloop']) {
  const keys = Object.keys(A.old).filter(k => k.startsWith(pol + '-') && A.new[k]);
  const row = {};
  for (const arm of ['old', 'new']) {
    const r = { runs: 0, wins: 0, winDays: [], lost: 0, residentDays: 0, sharedResidentDays: 0, deaths: 0, presses: {}, witnessedLegacy: {}, witnessedOther: 0, knowLegacy: {} };
    for (const k of keys) {
      const o = A[arm][k], other = A[arm === 'old' ? 'new' : 'old'][k];
      const shared = Math.min(o.roster.length ? o.roster[o.roster.length - 1][0] : 0, other.roster.length ? other.roster[other.roster.length - 1][0] : 0);
      r.runs++; if (o.end.won) { r.wins++; r.winDays.push(o.end.day); } if (o.end.lost) r.lost++;
      r.deaths += o.deaths;
      for (const [d, n] of o.roster) { r.residentDays += n; if (d <= shared) r.sharedResidentDays += n; }
      for (const [id, p] of Object.entries(o.presses)) { const q = r.presses[id] = r.presses[id] || { calls: 0, retTrue: 0, retFalse: 0, retNull: 0, kcalNet: 0 }; for (const f of Object.keys(q)) q[f] += p[f] || 0; }
      for (const [id, n] of Object.entries(o.witnessed.legacy)) r.witnessedLegacy[id] = (r.witnessedLegacy[id] || 0) + n;
      r.witnessedOther += o.witnessed.other;
      for (const [id, n] of Object.entries(o.knowLegacy || {})) r.knowLegacy[id] = (r.knowLegacy[id] || 0) + n;
    }
    r.winDays.sort((a, b) => a - b);
    row[arm] = r;
  }
  row.differ = keys.filter(k => JSON.stringify(A.old[k].roster) !== JSON.stringify(A.new[k].roster) || JSON.stringify(A.old[k].end) !== JSON.stringify(A.new[k].end));
  row.pressedSeeds = keys.filter(k => Object.keys(A.new[k].presses).length || Object.keys(A.old[k].presses).length);
  out[pol] = row;
}
console.log(JSON.stringify(out, null, 1));
