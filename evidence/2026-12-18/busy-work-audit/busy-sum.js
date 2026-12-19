// Summarize busy-probe outputs: per verb key, presses per run-day, the share
// that changed state, repeats on an unchanged card, repeated no-ops, and the
// state paths most often changed. node busy-sum.js <dir> [filter]
const fs = require('fs'), path = require('path');
const dir = process.argv[2], re = new RegExp(process.argv[3] || '.');
const by = {}, off = {}; let days = 0, runs = 0;
for (const f of fs.readdirSync(dir).filter(f => /\.json$/.test(f))) {
  const R = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')); runs++; days += R.end.day;
  for (const [k, n] of Object.entries(R.offered || {})) off[k] = (off[k] || 0) + n;
  for (const p of R.presses) {
    const k = String(p.k).replace(/:village_\d+/g, ':v').replace(/:[a-z]+_[a-z0-9]{6,}/g, ':id');
    if (!re.test(k)) continue;
    const b = by[k] || (by[k] = { n: 0, eff: 0, rep: 0, repNoop: 0, sameDay: 0, okF: 0, paths: {}, ex: null, runs: new Set() });
    b.n++; b.runs.add(f);
    const BOOK = /^(havenLifeLog\.|saveSeq$|scholar\.playstyle$|scholar\.week1$|village\.asksToday$|village\.lastRefusal$)/; const TIME = /^scholar\.(dayTicks|actionClock|kcal|hydration|energy)$/;
    const real = (p.ch || []).filter(x => !BOOK.test(x)); const timeOnly = real.length && real.every(x => TIME.test(x)); if (timeOnly) b.timeOnly = (b.timeOnly || 0) + 1;
    if (real.length) b.eff++;
    if (p.rep) b.rep++; if (p.rep && !real.length) b.repNoop2 = (b.repNoop2 || 0) + 1; b.repNoop2 = b.repNoop2 || 0; if (p.same && p.rep) b.sameDay++;
    if (p.ok === false) b.okF++;
    for (const x of real) b.paths[x] = (b.paths[x] || 0) + 1;
    if (!b.ex) b.ex = p.card;
  }
}
console.log(dir, 'runs', runs, 'days', days);
const rows = Object.entries(by).sort((a, b) => b[1].n - a[1].n);
for (const [k, b] of rows) {
  const top = Object.entries(b.paths).sort((x, y) => y[1] - x[1]).slice(0, 4).map(([p, n]) => p + ' ' + Math.round(100 * n / b.n) + '%').join(', ');
  console.log(`${k.padEnd(40)} n ${String(b.n).padStart(5)} /day ${(b.n / days).toFixed(3)} runs ${b.runs.size} changed ${Math.round(100 * b.eff / b.n)}% repeat ${Math.round(100 * b.rep / b.n)}% noEffect ${Math.round(100 * (b.n - b.eff) / b.n)}% timeOnly ${Math.round(100 * (b.timeOnly||0) / b.n)}% repNoop ${Math.round(100 * b.repNoop2 / b.n)}% sameDayRep ${b.sameDay} refused ${b.okF} | ${top}`);
}
if (process.env.EX) for (const [k, b] of rows) console.log('EX', k, JSON.stringify(b.ex).slice(0, 400));
console.log('offered (evening samples):', JSON.stringify(Object.fromEntries(Object.entries(off).filter(([k]) => re.test(k) || /gather:(wave|shelter)|ask:(relief|mouths|merit)|garden:(glaze|raise)/.test(k)).sort((a, b) => b[1] - a[1]))));
