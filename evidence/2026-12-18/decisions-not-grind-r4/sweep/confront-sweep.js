// Confront sweep (w13 r4, scratch): re-reads the recorded offer causes under a
// grid of confrontCfg values. The verdict is a pure sum of the causes, so the
// recorded inputs give each config's exact clear rate on those offers.
//   node confront-sweep.js <dir> [--cfg base,hy,hn,tp,ts,cap]
const fs = require('fs'), path = require('path');
const dir = process.argv[2];
const T0 = { warm: 10, gentle: 10, cautious: 5, steady: 0, dry: 0, bold: -5, restless: -5, withdrawn: -5, prickly: -10, intense: -10, earnest: 10, stoic: 5, anxious: 5, fidgety: 0, mischievous: -5, sardonic: -10 };
const TEMPS = Object.keys(T0);
const offers = [], presses = [];
for (const f of fs.readdirSync(dir).filter(f => /\.json$/.test(f))) {
  const R = JSON.parse(fs.readFileSync(path.join(dir, f)));
  for (const o of R.offers) offers.push(Object.assign({ pol: R.pol, seed: R.seed }, o));
  for (const o of R.presses) presses.push(Object.assign({ pol: R.pol, seed: R.seed }, o));
}
const lean = (c, o, temper) => c.base + (o.honest >= 0 ? c.hy : c.hn) + o.trust * c.tp + (T0[temper || o.temper] || 0) * c.ts + Math.min(c.cap, Math.max(0, o.dist - 1) * (c.gp || 5));
const rate = (c, L, temper) => L.length ? L.filter(o => lean(c, o, temper) >= 0).length / L.length : NaN;
const anyT = (c, L) => TEMPS.reduce((s, t) => s + rate(c, L, t), 0) / TEMPS.length;   // every confronter temperament equally
const bins = {
  'honest+': o => o.honest >= 0, 'honest-': o => o.honest < 0,
  'trust<75': o => o.trust < 75, 'trust75-90': o => o.trust >= 75 && o.trust <= 90, 'trust91+': o => o.trust > 90,
  'dist<=5': o => o.dist <= 5, 'dist6-11': o => o.dist >= 6 && o.dist <= 11, 'dist12+': o => o.dist >= 12,
};
const middle = o => o.trust >= 75 && o.trust <= 90 && o.honest >= 0;   // the typical asker: median trust, an honest view          // the typical asker: neither a stranger nor a fast friend
function read(c) {
  const out = { all: rate(c, offers), allAnyTemper: anyT(c, offers), presses: rate(c, presses), middle: rate(c, offers.filter(middle)), middleAnyTemper: anyT(c, offers.filter(middle)) };
  for (const [k, f] of Object.entries(bins)) out[k] = rate(c, offers.filter(f));
  out.temper = {}; for (const t of TEMPS) out.temper[t] = rate(c, offers, t);
  out.honestGap = out['honest+'] - out['honest-']; out.trustGap = out['trust91+'] - out['trust<75']; out.distGap = out['dist12+'] - out['dist<=5']; out.temperGap = out.temper.warm - out.temper.prickly;
  return out;
}
const cur = { base: -20, hy: 20, hn: -10, tp: 0.3, ts: 1, cap: 15, gp: 5 };
const arg = process.argv.indexOf('--cfg');
if (arg > 0) { const v = process.argv[arg + 1].split(',').map(Number); const c = { base: v[0], hy: v[1], hn: v[2], tp: v[3], ts: v[4], cap: v[5], gp: v[6] || 5 }; console.log(JSON.stringify(read(c), (k, x) => typeof x === 'number' ? Math.round(x * 1000) / 1000 : x, 1)); process.exit(0); }
console.log('offers', offers.length, 'presses', presses.length, 'by policy', offers.filter(o => o.pol === 'playloop').length, offers.filter(o => o.pol === 'capable').length);
const q = (L, f) => { const v = L.map(f).sort((a, b) => a - b); return [0.1, 0.25, 0.5, 0.75, 0.9].map(p => v[Math.floor(p * (v.length - 1))]); };
console.log('trust q10..q90', q(offers, o => o.trust), 'dist', q(offers, o => o.dist), 'honest+ share', (offers.filter(o => o.honest >= 0).length / offers.length).toFixed(3));
const tc = {}; for (const o of offers) tc[o.temper] = (tc[o.temper] || 0) + 1; console.log('confronter temperaments (offers)', tc);
console.log('current', JSON.stringify(read(cur), (k, x) => typeof x === 'number' ? Math.round(x * 1000) / 1000 : x));
// Grid scoring: a confront is a decision when, across confronter
// temperaments, the whole offer set clears near 55%, the typical asker is
// neither ~always nor ~never, and every cause leads by a clear margin.
const rows = [];
const main = ['honest+', 'honest-', 'trust<75', 'trust75-90', 'trust91+', 'dist<=5', 'dist6-11', 'dist12+'];
for (const base of [-60, -55, -50, -45, -40, -35, -30, -25, -20]) for (const hy of [10, 15, 20]) for (const hn of [-20, -15, -10]) for (const tp of [0.2, 0.3, 0.4]) for (const ts of [1, 1.5]) for (const cap of [10, 15, 20]) for (const gp of [1, 2, 3, 5]) {
  const c = { base, hy, hn, tp, ts, cap, gp }; const r = read(c);
  const pen = main.filter(k => r[k] < 0.05 || r[k] > 0.95).length * 0.25 + Object.values(r.temper).filter(x => x < 0.1 || x > 0.95).length * 0.25;
  const score = Math.abs(r.allAnyTemper - 0.55) + Math.abs(r.middleAnyTemper - 0.6) + Math.max(0, 0.3 - r.honestGap) * 2 + Math.max(0, 0.2 - r.trustGap) * 2 + Math.max(0, 0.15 - r.distGap) * 2 + Math.max(0, 0.15 - r.temperGap) * 2 + pen;
  rows.push({ c, score, r });
}
rows.sort((a, b) => a.score - b.score);
const f2 = x => x.toFixed(2);
for (const x of rows.slice(0, 15)) console.log(x.score.toFixed(3), JSON.stringify(x.c), 'all', f2(x.r.allAnyTemper), 'typical', f2(x.r.middleAnyTemper), 'h+/-', f2(x.r['honest+']), f2(x.r['honest-']), 'trust', f2(x.r['trust<75']), f2(x.r['trust75-90']), f2(x.r['trust91+']), 'dist', f2(x.r['dist<=5']), f2(x.r['dist6-11']), f2(x.r['dist12+']), 'warm/prickly', f2(x.r.temper.warm), f2(x.r.temper.prickly));
const curRow = rows.findIndex(x => JSON.stringify(x.c) === JSON.stringify(cur)); console.log('current rank', curRow + 1, 'of', rows.length, 'score', rows[curRow].score.toFixed(3));
