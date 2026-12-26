// Pair-fault panel read-out: base 12b2eed1e9 vs candidate 939f6d7adb, 16 seeds x 4 policies.
// Merge rule (the lead): clear harm = a paired 95% interval wholly on the bad side
// for resident-days or lost Havens; the other guards are watched.
const fs = require('fs');
const D = 'D:/owtmp/w13/pfc/panel/';
const POL = ['capable', 'playloop', 'maker', 'caregiver'];
const seeds = (process.argv[2] || '78701-78716').split(',').flatMap(r => { const [a, b] = r.split('-').map(Number); return Array.from({ length: (b || a) - a + 1 }, (_, i) => a + i); });
const rd = (arm, pol, s) => { try { return JSON.parse(fs.readFileSync(`${D}${arm}-${pol}-${s}.json`, 'utf8')); } catch (e) { return null; } };
let st = 12345; const rnd = () => (st = (st * 1103515245 + 12345) % 2147483648) / 2147483648;
function boot(d) {
  const n = d.length, m = d.reduce((a, b) => a + b, 0) / n, out = [];
  for (let i = 0; i < 10000; i++) { let t = 0; for (let j = 0; j < n; j++) t += d[Math.floor(rnd() * n)]; out.push(t / n); }
  out.sort((a, b) => a - b); return [m, out[249], out[9749]];
}
const MET = {
  residentDays: [j => j.residentDays, -1], havenLost: [j => j.communityLost ? 1 : 0, +1],
  won: [j => j.won ? 1 : 0, 0], humanDeaths: [j => j.humanDeaths, +1], hungry: [j => j.hungry, +1],
  maxHungryDays: [j => j.maxHungryDays, +1], lowPantryDays: [j => j.lowPantryDays, +1],
  fightsWon: [j => (j.combat || {}).won || 0, 0], obsErrs: [j => (j.syncount || {}).errs || 0, +1],
};
const f = (x, d = 2) => (x >= 0 ? '+' : '') + x.toFixed(d);
const trips = {};
for (const pol of POL) {
  const pairs = seeds.map(s => [rd('base', pol, s), rd('cand', pol, s)]).filter(p => p[0] && p[1]);
  console.log(`\n## ${pol} (${pairs.length} paired seeds)`);
  console.log('| metric | base | cand | diff | 95% interval | bad side | verdict |');
  for (const [k, [fn, bad]] of Object.entries(MET)) {
    const a = pairs.map(p => fn(p[0])), b = pairs.map(p => fn(p[1])), d = pairs.map((p, i) => b[i] - a[i]);
    const [m, lo, hi] = boot(d), ma = a.reduce((x, y) => x + y, 0) / a.length, mb = b.reduce((x, y) => x + y, 0) / b.length;
    const harm = bad < 0 ? hi < 0 : bad > 0 ? lo > 0 : false;
    const deciding = k === 'residentDays' || k === 'havenLost';
    if (deciding && harm) (trips[pol] = trips[pol] || []).push(k);
    console.log(`| ${k}${deciding ? ' (deciding)' : ''} | ${ma.toFixed(2)} | ${mb.toFixed(2)} | ${f(m)} | [${f(lo)}, ${f(hi)}] | ${bad < 0 ? 'lower' : bad > 0 ? 'higher' : '-'} | ${harm ? (deciding ? 'CLEAR HARM' : 'watch: bad side') : ''} |`);
  }
}
console.log('\nclear-harm trips: ' + JSON.stringify(trips));
// Exposure and the observer's counts, summed per arm, for keys that differ.
const sum = (arm, path) => { const o = {}; for (const pol of POL) for (const s of seeds) { const j = rd(arm, pol, s); if (!j) continue; let x = j.syncount || {}; for (const p of path) x = (x || {})[p]; for (const [k, v] of Object.entries(x || {})) if (typeof v === 'number') o[pol + ' ' + k] = (o[pol + ' ' + k] || 0) + v; } return o; };
const show = (title, path, filt) => {
  const a = sum('base', path), b = sum('cand', path), ks = [...new Set([...Object.keys(a), ...Object.keys(b)])].filter(k => (a[k] || 0) !== (b[k] || 0) && (!filt || filt.test(k))).sort();
  console.log(`\n### ${title} (base -> cand, keys that differ: ${ks.length})`);
  for (const k of ks) console.log(`${k}: ${a[k] || 0} -> ${b[k] || 0}`);
};
const PAIRS = /fevers_end|paid_to_leave|sand_and_knuckles|method_madness|stand_together|puppet|undying|refuses|walk/;
show('pair held-days, bearer', ['days', 'p'], PAIRS);
show('pair held-days, residents', ['days', 'v'], PAIRS);
show('pair_payoff tele', ['Y']);
show('trigger fires', ['X', 'fires'], /synergy:|puppet|method/);
show('most fires in one fight', ['X', 'maxPerFight'], /synergy:|puppet|method/);
show('status-tick kills', ['K']);
show('bird strike damage', ['B', 'dmg']); show('bird strike kills', ['B', 'kills']);
show('death refusals', ['R']);
show('Walk In (pTry/pEnd/vTry/vEnd)', ['W']);
show('deeds, residents', ['G', 'deeds', 'v']); show('deeds, bearer', ['G', 'deeds', 'p']);
