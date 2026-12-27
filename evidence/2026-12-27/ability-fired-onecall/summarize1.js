// summarize1.js <outOld> <outNew> <D>: the ability-fired panel's tables from
// afobs1.js records (one runDays call a run), everything cut at game day D.
// Same rows as ../ability-fired-panel/summarize.js. Prints JSON; writes nothing.
'use strict';
const fs = require('fs'), path = require('path');
const [OLD, NEW, DS] = process.argv.slice(2);
const D = Number(DS || 130);
const read = (dir) => Object.fromEntries(fs.readdirSync(dir).filter(f => f.endsWith('.json')).map(f => [f.slice(0, -5), JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'))]));
const A = { old: read(OLD), new: read(NEW) };
// The roster at each day's end, up to game day D (and no later than atD).
const rosterTo = (o) => o.roster.filter(([d]) => d <= Math.min(D, o.atD.day));
const lastDay = (o) => { const r = rosterTo(o); return r.length ? r[r.length - 1][0] : 0; };
const out = { D };
for (const pol of ['capable', 'playloop']) {
  const keys = Object.keys(A.old).filter(k => k.startsWith(pol + '-') && A.new[k]);
  const row = {};
  for (const arm of ['old', 'new']) {
    const r = { runs: 0, wins: 0, winDays: [], lost: 0, residentDays: 0, sharedResidentDays: 0, deaths: 0, presses: {}, witnessedLegacy: {}, witnessedOther: 0, knowLegacy: {}, endedBeforeD: 0, gameDaysRun: [] };
    for (const k of keys) {
      const o = A[arm][k], other = A[arm === 'old' ? 'new' : 'old'][k];
      const shared = Math.min(lastDay(o), lastDay(other));
      r.runs++; r.gameDaysRun.push(o.gameDays);
      if (o.atD.won) { r.wins++; r.winDays.push(o.atD.day); }
      if (o.atD.lost) r.lost++;
      if (!o.atD.over && o.atD.day < D) r.endedBeforeD++;
      r.deaths += o.deathDays.filter(d => d <= D).length;
      for (const [d, n] of rosterTo(o)) { r.residentDays += n; if (d <= shared) r.sharedResidentDays += n; }
      for (const [d, id, ret, kc] of o.pressLog) {
        if (d > D) continue;
        const q = r.presses[id] = r.presses[id] || { calls: 0, retTrue: 0, retFalse: 0, retNull: 0, kcalNet: 0 };
        q.calls++; q['ret' + ret[0].toUpperCase() + ret.slice(1)]++; q.kcalNet += kc;
      }
      for (const [d, id] of o.learnLog) { if (d > D) continue; if (id) r.witnessedLegacy[id] = (r.witnessedLegacy[id] || 0) + 1; else r.witnessedOther++; }
      for (const [id, n] of Object.entries(o.atD.knowLegacy || {})) r.knowLegacy[id] = (r.knowLegacy[id] || 0) + n;
    }
    r.winDays.sort((a, b) => a - b);
    r.gameDaysRun.sort((a, b) => a - b);
    row[arm] = r;
  }
  const cut = (o) => JSON.stringify([rosterTo(o), o.atD.won, o.atD.lost, o.atD.day]);
  row.differ = keys.filter(k => cut(A.old[k]) !== cut(A.new[k]));
  row.pressedSeeds = keys.filter(k => A.new[k].pressLog.some(p => p[0] <= D) || A.old[k].pressLog.some(p => p[0] <= D));
  out[pol] = row;
}
console.log(JSON.stringify(out, null, 1));
