// paired comparison vs a reference arm: node cmp2.js ref arm1 arm2 ...
const fs = require('fs');
const rd = l => { try { return fs.readFileSync('D:/owtmp/w9/diag/out/' + l + '.jsonl', 'utf8').trim().split('\n').filter(Boolean).map(JSON.parse).filter(r => !r.error); } catch (e) { return []; } };
const [ref, ...arms] = process.argv.slice(2);
const R = new Map(rd(ref).map(r => [r.seed, r]));
const stat = xs => { const m = xs.reduce((a, b) => a + b, 0) / xs.length; const sd = Math.sqrt(xs.reduce((t, x) => t + (x - m) ** 2, 0) / Math.max(1, xs.length - 1)); return { m, se: sd / Math.sqrt(xs.length) }; };
const lostBy = (r, d) => r.end <= d && r.over ? 1 : 0;
for (const a of [ref, ...arms]) {
  const L = rd(a); if (!L.length) { console.log(a, 'no data'); continue; }
  const e = stat(L.map(r => r.end));
  const pairs = L.filter(r => R.has(r.seed)).map(r => r.end - R.get(r.seed).end);
  const d = pairs.length ? stat(pairs) : { m: 0, se: 0 };
  const l90 = L.filter(r => lostBy(r, 90)).length / L.length;
  const feeds = L.reduce((t, r) => t + (r.feed ? r.feed.n : 0), 0) / L.length;
  const fp = L.reduce((t, r) => t + (r.feed ? r.feed.pantry : 0), 0) / L.length;
  const shares = L.reduce((t, r) => t + (r.shares || 0), 0) / L.length;
  const slips = L.reduce((t, r) => t + (r.shareLog || []).filter(x => x[3]).length, 0);
  console.log(a.padEnd(16), 'n', String(L.length).padStart(3), ' end', e.m.toFixed(1), '±' + e.se.toFixed(1), ' vs ' + ref + ' ' + (d.m >= 0 ? '+' : '') + d.m.toFixed(1) + '±' + d.se.toFixed(1),
    ' over<=90', (100 * l90).toFixed(0) + '%', ' feeds/run', feeds.toFixed(1), ' feedPantry', Math.round(fp), ' shareNights', shares.toFixed(1), ' slips', slips);
}
