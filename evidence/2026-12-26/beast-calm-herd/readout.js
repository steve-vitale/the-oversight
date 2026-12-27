// Beast Calm herd 16 read-out (agent tool): base b0f8b04b27 vs candidate 869d09b05b,
// seeds 79601-79616 x 4 policies. Exposure first, then paired outcomes.
const fs = require('fs');
const D = 'D:/owtmp/w13/bc/panel/', OUT = process.argv[2] || 'D:/owtmp/w13/bc/readout.txt';
const POL = ['capable', 'playloop', 'maker', 'caregiver'], KCAL = 300;
const seeds = Array.from({ length: 16 }, (_, i) => 79601 + i);
const rd = (arm, pol, s) => { try { return JSON.parse(fs.readFileSync(`${D}${arm}-${pol}-${s}.json`, 'utf8')); } catch (e) { return null; } };
const mean = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0;
const med = a => { const b = a.slice().sort((x, y) => x - y); return b.length ? b[b.length >> 1] : 0; };
const L = []; const P = s => { L.push(s); console.log(s); };
const fires = r => Object.entries(((r.j || r).evocount || {}).trig || {}).filter(([k]) => /herd_dream/.test(k)).reduce((a, [, v]) => a + v, 0);
for (const arm of ['base', 'cand']) {
  const runs = []; for (const pol of POL) for (const s of seeds) { const j = rd(arm, pol, s); if (j) runs.push({ pol, s, j }); }
  const g = runs.map(r => r.j.gc || {});
  P(`\n## ${arm}: ${runs.length} runs, observer errors ${runs.reduce((a, r) => a + (r.j.evocount.errs || 0) + ((r.j.gc || {}).errs || 0), 0)}`);
  P(`Beast Calm lessons: bearer ${g.reduce((a, x) => a + ((x.worked || {}).p || 0), 0)}, residents ${g.reduce((a, x) => a + ((x.worked || {}).v || 0), 0)}; deepenings ${JSON.stringify(g.reduce((o, x) => { for (const [k, v] of Object.entries(x.deep || {})) o[k] = (o[k] || 0) + v; return o; }, {}))} (p/v + depth reached)`);
  const lv = {}; for (const x of g) for (const l of (x.levelsEnd || [])) lv[l] = (lv[l] || 0) + 1;
  P(`resident holders on day 120 by depth ${JSON.stringify(lv)}; runs with a resident holder ${g.filter(x => (x.heldEnd || {}).v).length}; bearer holders ${g.reduce((a, x) => a + ((x.heldEnd || {}).p || 0), 0)}`);
  const turns = {}; for (const r of runs) for (const x of r.j.evocount.evolved) if (x.from === 'beast_calm') { const k = `${x.to} (${x.who})`; turns[k] = (turns[k] || 0) + 1; }
  P(`turns from Beast Calm: ${JSON.stringify(turns)}`);
  const f = runs.map(fires);
  P(`Herd Dream fires: total ${f.reduce((a, b) => a + b, 0)}, runs with any ${f.filter(Boolean).length} of ${runs.length}, mean ${mean(f).toFixed(2)}, median ${med(f)}, max ${Math.max(0, ...f)}; food at ${KCAL} kcal: mean ${(mean(f) * KCAL).toFixed(0)} kcal/run, max ${Math.max(0, ...f) * KCAL}`);
  P('  by policy: ' + POL.map(p => { const a = runs.filter(r => r.pol === p).map(fires); return `${p} ${a.reduce((x, y) => x + y, 0)} (${a.filter(Boolean).length} runs)`; }).join(', '));
  const reg = {}; for (const r of runs) { const k = (r.j.start || {}).region || '?'; reg[k] = reg[k] || [0, 0, 0]; reg[k][0]++; reg[k][1] += fires(r); }
  P('  by region (runs, fires, kcal/run): ' + Object.entries(reg).sort().map(([k, [n, x]]) => `${k} ${n}, ${x}, ${Math.round(x * KCAL / n)}`).join('; '));
}
let st = 12345; const rnd = () => (st = (st * 1103515245 + 12345) % 2147483648) / 2147483648;
function boot(d) { const n = d.length, m = mean(d), out = []; for (let i = 0; i < 10000; i++) { let t = 0; for (let j = 0; j < n; j++) t += d[Math.floor(rnd() * n)]; out.push(t / n); } out.sort((a, b) => a - b); return [m, out[249], out[9749]]; }
const MET = { residentDays: [j => j.residentDays, -1], havenLost: [j => j.communityLost ? 1 : 0, +1], humanDeaths: [j => j.humanDeaths, +1], hungry: [j => j.hungry, +1], lowPantryDays: [j => j.lowPantryDays, +1], pantryEnd: [j => j.pantryEnd, -1], won: [j => j.won ? 1 : 0, 0] };
const sg = (x, d = 2) => (x >= 0 ? '+' : '') + x.toFixed(d);
const trips = [];
for (const pol of POL.concat(['ALL'])) {
  const pairs = (pol === 'ALL' ? POL : [pol]).flatMap(p => seeds.map(s => [rd('base', p, s), rd('cand', p, s)])).filter(p => p[0] && p[1]);
  P(`\n### ${pol} (${pairs.length} paired)`);
  P('| metric | base | cand | diff | 95% interval | verdict |');
  for (const [k, [fn, bad]] of Object.entries(MET)) {
    const a = pairs.map(p => fn(p[0])), b = pairs.map(p => fn(p[1])), d = b.map((x, i) => x - a[i]);
    const [m, lo, hi] = boot(d); const harm = bad < 0 ? hi < 0 : bad > 0 ? lo > 0 : false;
    if (harm) trips.push(pol + ' ' + k);
    P(`| ${k} | ${mean(a).toFixed(2)} | ${mean(b).toFixed(2)} | ${sg(m)} | [${sg(lo)}, ${sg(hi)}] | ${harm ? 'BAD SIDE' : ''} |`);
  }
}
P('\nintervals wholly on the bad side: ' + (trips.join(', ') || 'none'));
P('KNOWN FAULT: the bots see a Table price no player sees; win counts are not a player verdict.');
fs.writeFileSync(OUT, L.join('\n') + '\n');
