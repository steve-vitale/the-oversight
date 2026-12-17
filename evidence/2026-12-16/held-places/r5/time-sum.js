// Round 5: where the play loop's game time goes, held ground on vs off
// (diag.js dT_<frame>: ticks each traced call took itself; 128 ticks to a
// day-part, 4 parts to a day), and why the bot's turn ended before a
// harness wait found it mid-journey (dWaitMidWhy_ / dWaitOnHeldWhy_, the
// policy's ctx.plLastStop).
// Usage: node time-sum.js on.json off.json
const [A, B] = process.argv.slice(2).map(f => require(require('path').resolve(f)));
const by = x => Object.fromEntries(x.runs.map(r => [r.seed, r]));
const RA = by(A), RB = by(B), seeds = A.seeds.filter(s => RB[s]), n = seeds.length;
const mean = (R, f) => seeds.reduce((t, s) => t + (f(R[s]) || 0), 0) / n;
const e = r => r.extra || {};
const line = (label, a, b) => console.log(`${label.slice(0, 50).padEnd(50)} ${a.toFixed(2).padStart(9)} ${b.toFixed(2).padStart(9)} ${(a - b).toFixed(2).padStart(9)}`);
console.log(`${n} seeds; per run, in day-parts (128 ticks), on / off / on-off`);
line('game nights per bot day', mean(RA, r => e(r).dPantryDays / r.days), mean(RB, r => e(r).dPantryDays / r.days));
const keys = new Set();
for (const s of seeds) for (const r of [RA[s], RB[s]]) for (const k of Object.keys(e(r))) if (/^dT_/.test(k)) keys.add(k);
// Group a frame key by its first meaningful press.
const group = k => {
  k = k.slice(3);
  if (/^heldAct_/.test(k)) return 'held: ' + k.slice(8);
  if (/^do_wait/.test(k)) return 'harness waits';
  if (/^sleep/.test(k)) return 'sleep';
  if (/^(journeyLeg|journeyWalk|journeyStart)/.test(k)) return 'walking';
  if (/^standoff/.test(k)) return 'standoff: ' + k.replace(/>.*/, '');
  if (/^(startCombat|tbEnd|pol_fight)/.test(k)) return 'fights';
  if (/^(fieldDo|areaDo|placeSkillDo|landmarkAct|do_forage|do_hunt|do_fish)/.test(k)) return 'working places';
  if (/^(counterDo|gardenDo)/.test(k)) return 'home: ' + k.replace(/>.*/, '');
  return 'other: ' + k.replace(/>.*/, '');
};
const G = {};
for (const k of keys) { const g = group(k); (G[g] || (G[g] = [])).push(k); }
const rows = Object.entries(G).map(([g, ks]) => [g, mean(RA, r => ks.reduce((t, k) => t + (e(r)[k] || 0), 0)) / 128, mean(RB, r => ks.reduce((t, k) => t + (e(r)[k] || 0), 0)) / 128]);
rows.sort((x, y) => Math.abs(y[1] - y[2]) - Math.abs(x[1] - x[2]));
for (const [g, a, b] of rows) line('  ' + g, a, b);
console.log('-- why the bot\'s turn had ended when a harness wait found it out');
const why = new Set();
for (const s of seeds) for (const r of [RA[s], RB[s]]) for (const k of Object.keys(e(r))) if (/^dWait(Mid|OnHeld)Why_/.test(k)) why.add(k);
for (const k of [...why].sort()) line('  ' + k.replace(/^dWait/, ''), mean(RA, r => e(r)[k]), mean(RB, r => e(r)[k]));
