// readout.js <dir> -> the seen-word 16 read-out by the registered rule (register.md, 26bbd4e0db).
// Paired by seed, per bot. 95% intervals from a bootstrap over seeds, 1000 samples, fixed generator seed.
const fs = require('fs'), path = require('path');
const dir = process.argv[2] || '.';
const BOTS = ['capable', 'maker', 'merchant', 'caregiver', 'playloop'];
const SEEDS = []; for (let s = 96401; s <= 96416; s++) SEEDS.push(s);
const load = (arm, pol, s) => { const f = path.join(dir, `${arm}-${pol}-${s}.out`); if (!fs.existsSync(f)) return { err: 'missing' };
  const l = fs.readFileSync(f, 'utf8').split('\n').find(x => x.startsWith('@@')); if (!l) return { err: 'no result' };
  try { return JSON.parse(l.slice(2)); } catch (e) { return { err: 'bad json' }; } };
function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function boot(diffs) { const n = diffs.length; if (!n) return { n: 0, mean: null, lo: null, hi: null };
  const mean = diffs.reduce((a, b) => a + b, 0) / n; const r = rng(20261225); const ms = [];
  for (let i = 0; i < 1000; i++) { let t = 0; for (let j = 0; j < n; j++) t += diffs[Math.floor(r() * n)]; ms.push(t / n); }
  ms.sort((a, b) => a - b); return { n, mean, lo: ms[24], hi: ms[974] }; }
const fmt = b => b.n ? `${b.mean >= 0 ? '+' : ''}${b.mean.toFixed(2)} [${b.lo.toFixed(2)}, ${b.hi.toFixed(2)}] (n=${b.n})` : 'n=0';
const lastDay = o => Math.max(0, ...Object.keys(o.resByDay || {}).map(Number));
const sharedRes = (a, b) => { const L = Math.min(lastDay(a), lastDay(b)); let x = 0, y = 0; for (let d = 0; d <= L; d++) { x += (a.resByDay || {})[d] || 0; y += (b.resByDay || {})[d] || 0; } return [x, y]; };
const lost = o => o.endReason === 'village-lost' ? 1 : 0;
const shortKills = o => (o.kills7 || []).filter(k => k[3] === 1);
const out = { errors: [], bots: {} };
for (const pol of BOTS) {
  const P = [];
  for (const s of SEEDS) { const a = load('SA', pol, s), b = load('SB', pol, s);
    if (a.err) out.errors.push(`SA ${pol} ${s}: ${a.err}`); if (b.err) out.errors.push(`SB ${pol} ${s}: ${b.err}`);
    if (!a.err && !b.err) P.push({ s, a, b }); }
  const d = f => boot(P.map(p => f(p.b) - f(p.a)));
  const sumA = f => P.reduce((t, p) => t + f(p.a), 0), sumB = f => P.reduce((t, p) => t + f(p.b), 0);
  const R = {};
  // 1. harm guards
  const rd = P.map(p => sharedRes(p.a, p.b)); R.sharedResidentDays = { A: rd.reduce((t, x) => t + x[0], 0), B: rd.reduce((t, x) => t + x[1], 0), diff: boot(rd.map(x => x[1] - x[0])) };
  R.lostHavens = { A: sumA(lost), B: sumB(lost), diff: d(lost) };
  R.guardBad = { residentDays: R.sharedResidentDays.diff.hi != null && R.sharedResidentDays.diff.hi < 0, lostHavens: R.lostHavens.diff.lo != null && R.lostHavens.diff.lo > 0 };
  // 2. mechanism
  const wt = o => (o.seen || {}).waitTold | 0, wd = o => (o.seen || {}).waitDays | 0;
  R.mechanism = { waitDaysA: sumA(wd), waitDaysB: sumB(wd), waitToldA: sumA(wt), waitToldB: sumB(wt), diff: d(wt), above0: R && d(wt).lo > 0 };
  // 3. outcome observations (unmeasured: no bot acts on told sign)
  R.shortKills = { A: sumA(o => shortKills(o).length), B: sumB(o => shortKills(o).length), diff: d(o => shortKills(o).length) };
  R.shortKillsTold = { A: sumA(o => shortKills(o).filter(k => k[4] === 1).length), B: sumB(o => shortKills(o).filter(k => k[4] === 1).length) };
  R.shortKindsDown = { diff: d(o => new Set(shortKills(o).map(k => k[1])).size) };
  const waitToMet = o => { const r = []; for (const w of ['1', '2', '3', '4', '5']) { const a = (o.waveShort || {})[w], m = (o.waveMet || {})[w]; if (a != null && m != null) r.push(m - a); } return r; };
  R.daysShortToMet = { A: [].concat(...P.map(p => waitToMet(p.a))), B: [].concat(...P.map(p => waitToMet(p.b))) };
  R.daysShortToMet = { meanA: R.daysShortToMet.A.length ? +(R.daysShortToMet.A.reduce((a, b) => a + b, 0) / R.daysShortToMet.A.length).toFixed(1) : null, nA: R.daysShortToMet.A.length, meanB: R.daysShortToMet.B.length ? +(R.daysShortToMet.B.reduce((a, b) => a + b, 0) / R.daysShortToMet.B.length).toFixed(1) : null, nB: R.daysShortToMet.B.length,
    wavesMet: d(o => waitToMet(o).length) };
  // 4. everything else, intervals, no verdict
  R.wins = { A: sumA(o => o.won | 0), B: sumB(o => o.won | 0), diff: d(o => o.won | 0), note: 'KNOWN FAULT: the bots see a Table price no player sees' };
  R.bearerDeaths = { A: sumA(o => (o.deaths || []).length), B: sumB(o => (o.deaths || []).length), diff: d(o => (o.deaths || []).length) };
  R.peopleDied = { A: sumA(o => o.peopleDied | 0), B: sumB(o => o.peopleDied | 0), diff: d(o => o.peopleDied | 0) };
  const both = P.filter(p => p.a.tableSetDay != null && p.b.tableSetDay != null);
  R.tableSetDay = { setA: P.filter(p => p.a.tableSetDay != null).length, setB: P.filter(p => p.b.tableSetDay != null).length, bothSet: boot(both.map(p => p.b.tableSetDay - p.a.tableSetDay)) };
  const faced = o => { const f = o.facedByWave || {}; return Object.values(f).reduce((a, b) => a + b, 0); };
  R.kindsFaced = { diff: d(faced), byWave: Object.fromEntries(['w1', 'w2', 'w3', 'w4', 'w5'].map(w => [w, d(o => ((o.facedByWave || {})[w]) | 0)])) };
  const sc = k => o => (o.seen || {})[k] | 0;
  R.signB = Object.fromEntries(['found', 'reached', 'told', 'toldDay', 'shownFirst', 'shownDanger', 'old'].map(k => [k, sumB(sc(k))]));
  R.signA = Object.fromEntries(['found', 'told'].map(k => [k, sumA(sc(k))]));
  R.endReasons = { A: P.reduce((t, p) => (t[p.a.endReason] = (t[p.a.endReason] || 0) + 1, t), {}), B: P.reduce((t, p) => (t[p.b.endReason] = (t[p.b.endReason] || 0) + 1, t), {}) };
  R.pairs = P.length;
  out.bots[pol] = R;
}
if (process.argv.includes('--json')) { process.stdout.write(JSON.stringify(out)); return; }
console.log('errors/missing:', out.errors.length ? out.errors.join('; ') : 'none');
console.log('\n== 1. harm guards (B minus A; bad side: resident-days below 0, lost Havens above 0)');
for (const [p, R] of Object.entries(out.bots)) console.log(`${p.padEnd(9)} resident-days ${R.sharedResidentDays.A}->${R.sharedResidentDays.B} ${fmt(R.sharedResidentDays.diff)} | lost Havens ${R.lostHavens.A}->${R.lostHavens.B} ${fmt(R.lostHavens.diff)} | wholly bad: ${R.guardBad.residentDays || R.guardBad.lostHavens ? 'YES' : 'no'}`);
console.log('\n== 2. mechanism: waiting days with a wanted kind told in the last 3 days');
for (const [p, R] of Object.entries(out.bots)) console.log(`${p.padEnd(9)} waiting days ${R.mechanism.waitDaysA}/${R.mechanism.waitDaysB}, told ${R.mechanism.waitToldA}->${R.mechanism.waitToldB} ${fmt(R.mechanism.diff)} above 0: ${R.mechanism.diff.lo > 0}`);
console.log('\n== 3. outcome observations (unmeasured: no bot acts on told sign)');
for (const [p, R] of Object.entries(out.bots)) console.log(`${p.padEnd(9)} short-wave kills ${R.shortKills.A}->${R.shortKills.B} ${fmt(R.shortKills.diff)}, of them told in 3 days ${R.shortKillsTold.A}->${R.shortKillsTold.B}; short kinds down ${fmt(R.shortKindsDown.diff)}; days short->met ${R.daysShortToMet.meanA} (n${R.daysShortToMet.nA}) -> ${R.daysShortToMet.meanB} (n${R.daysShortToMet.nB}); waves met ${fmt(R.daysShortToMet.wavesMet)}`);
console.log('\n== 4. everything else (intervals, no verdict)');
for (const [p, R] of Object.entries(out.bots)) { console.log(`${p.padEnd(9)} wins ${R.wins.A}->${R.wins.B} ${fmt(R.wins.diff)} (KNOWN FAULT) | bearer deaths ${R.bearerDeaths.A}->${R.bearerDeaths.B} ${fmt(R.bearerDeaths.diff)} | people died ${R.peopleDied.A}->${R.peopleDied.B} ${fmt(R.peopleDied.diff)}`);
  console.log(`${''.padEnd(9)} Table set ${R.tableSetDay.setA}/${R.tableSetDay.setB}, day when both ${fmt(R.tableSetDay.bothSet)} | kinds faced ${fmt(R.kindsFaced.diff)} | ends A ${JSON.stringify(R.endReasons.A)} B ${JSON.stringify(R.endReasons.B)}`);
  console.log(`${''.padEnd(9)} sign B ${JSON.stringify(R.signB)} A ${JSON.stringify(R.signA)}`); }
