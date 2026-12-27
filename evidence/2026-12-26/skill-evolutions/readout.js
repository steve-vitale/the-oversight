// Skill-evolution 16 read-out (agent tool): base f68a0f3f3b vs candidate 7c9b2787f9,
// seeds 79301-79316 x 4 policies. Exposure first, then paired outcomes.
const fs = require('fs');
const D = 'D:/owtmp/w13/fu/panel/';
const POL = ['capable', 'playloop', 'maker', 'caregiver'];
const seeds = Array.from({ length: 16 }, (_, i) => 79301 + i);
const rd = (arm, pol, s) => { try { return JSON.parse(fs.readFileSync(`${D}${arm}-${pol}-${s}.json`, 'utf8')); } catch (e) { return null; } };
const SM = JSON.parse(fs.readFileSync('D:/owtmp/w13/fu/skillmap.json', 'utf8'));
const EV = JSON.parse(fs.readFileSync('D:/owtmp/w13/fu/root-cand/src/data/evolutions.json', 'utf8'));
const fams = EV.families || {}, evs = EV.evolutions || [];
const laneOfEvo = id => { const e = evs.find(x => x.id === id); return e ? ((fams[e.family] || {}).lane || e.lane || '?') : '?'; };
const famOfEvo = id => { const e = evs.find(x => x.id === id); return e ? e.family : '?'; };
const HF = ['care', 'combat', 'fieldcraft', 'craft', 'social', 'investigation', 'exploration'];
const mean = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0;
const L = [];
const P = s => { L.push(s); console.log(s); };
for (const arm of ['base', 'cand']) {
  const runs = []; for (const pol of POL) for (const s of seeds) { const j = rd(arm, pol, s); if (j) runs.push({ pol, s, j, e: j.evocount || {} }); }
  P(`\n## ${arm}: ${runs.length} runs, observer errors ${runs.reduce((a, r) => a + (r.e.errs || 0), 0)}`);
  // Tops: people at level 3 in a skill of each family, at run end.
  P('| family | runs with a top (any) | runs, bearer | people (bearer+residents) | residents | skills topped (people) |');
  for (const f of HF) {
    let rAny = 0, rP = 0, ppl = 0, res = 0; const bySk = {};
    for (const r of runs) {
      const who = new Set(); let p = false;
      for (const [sid, list] of Object.entries((r.e.end || {}).tops || {})) if ((SM[sid] || []).includes(f)) for (const w of list) { who.add(w); if (w === 'p') p = true; bySk[sid] = (bySk[sid] || 0) + 1; }
      if (who.size) rAny++; if (p) rP++; ppl += who.size; res += who.size - (p ? 1 : 0);
    }
    P(`| ${f} | ${rAny} | ${rP} | ${ppl} | ${res} | ${Object.entries(bySk).sort((a, b) => b[1] - a[1]).map(([k, v]) => k + ' ' + v).join(', ')} |`);
  }
  // Evolutions taken, by family x route x who.
  const tk = {}; for (const r of runs) for (const x of (r.e.evolved || [])) { const k = `${x.fam} | ${x.route} | ${x.who}`; tk[k] = (tk[k] || 0) + 1; }
  P('\n| evolutions taken: family | route | who (p bearer, v resident) | total | per run |');
  for (const [k, v] of Object.entries(tk).sort()) P(`| ${k} | ${v} | ${(v / runs.length).toFixed(2)} |`);
  // Human evolutions held at run end.
  let ppl2 = 0, runs2 = 0, pplAny = 0; const hist = {};
  for (const r of runs) {
    const end = r.e.end || {}; const per = [['p', end.p || []]].concat(Object.entries(end.v || {}));
    let tot = 0;
    for (const [, list] of per) { const n = list.filter(id => laneOfEvo(id) === 'human').length; tot += n; if (n >= 2) ppl2++; if (n >= 1) pplAny++; }
    if (tot >= 2) runs2++; hist[tot] = (hist[tot] || 0) + 1;
  }
  P(`\nhuman evolutions held at end: people with 1+ ${pplAny}, people with 2+ ${ppl2}, runs with 2+ in the community ${runs2}; runs by count ${JSON.stringify(hist)}`);
  // Herd Dream.
  const hd = runs.map(r => Object.entries(r.e.trig || {}).filter(([k]) => /herd_dream/.test(k)).reduce((a, [, v]) => a + v, 0));
  const srt = hd.slice().sort((a, b) => a - b);
  P(`Herd Dream fires: total ${hd.reduce((a, b) => a + b, 0)}, runs with any ${hd.filter(x => x).length}, mean ${mean(hd).toFixed(2)}/run, median ${srt[srt.length >> 1]}, max ${srt[srt.length - 1]}; food at 300 kcal: mean ${(mean(hd) * 300).toFixed(0)} kcal/run, max ${srt[srt.length - 1] * 300}`);
  const byPol = POL.map(p => { const a = runs.filter(r => r.pol === p).map(r => Object.entries(r.e.trig || {}).filter(([k]) => /herd_dream/.test(k)).reduce((x, [, v]) => x + v, 0)); return `${p} ${a.reduce((x, y) => x + y, 0)} (${a.filter(x => x).length} runs)`; });
  P(`  by policy: ${byPol.join(', ')}`);
  // fear_aura.
  const F = runs.flatMap(r => r.e.fights || []); const fy = F.filter(f => f.fear > 0), fn = F.filter(f => !f.fear);
  const med = a => { const b = a.slice().sort((x, y) => x - y); return b.length ? b[b.length >> 1] : 0; };
  P(`fight rounds (observer reads f.round; ${F.filter(x => x.rounds > 200).length} fights read over 200, both arms have them): median with a hesitate ${med(fy.map(x => x.rounds))}, without ${med(fn.map(x => x.rounds))}; mean of fights under 200 rounds: with ${mean(fy.filter(x => x.rounds <= 200).map(x => x.rounds)).toFixed(2)}, without ${mean(fn.filter(x => x.rounds <= 200).map(x => x.rounds)).toFixed(2)}`);
  P(`fear_aura: hesitate lines ${runs.reduce((a, r) => a + (r.e.fearLines || 0), 0)}; fights ${F.length}, with a hesitate ${fy.length} (mean ${mean(fy.map(f => f.fear)).toFixed(2)} lines, ${mean(fy.map(f => f.rounds)).toFixed(2)} rounds), without ${fn.length} (${mean(fn.map(f => f.rounds)).toFixed(2)} rounds)`);
  P(`fear_aura holders at end ${runs.reduce((a, r) => a + ((r.e.end || {}).fearHolders || 0), 0)}, of them also Method Madness ${runs.reduce((a, r) => a + ((r.e.end || {}).fearMadness || 0), 0)}`);
}
// Paired outcomes.
let st = 12345; const rnd = () => (st = (st * 1103515245 + 12345) % 2147483648) / 2147483648;
function boot(d) { const n = d.length, m = mean(d), out = []; for (let i = 0; i < 10000; i++) { let t = 0; for (let j = 0; j < n; j++) t += d[Math.floor(rnd() * n)]; out.push(t / n); } out.sort((a, b) => a - b); return [m, out[249], out[9749]]; }
const MET = { residentDays: [j => j.residentDays, -1], havenLost: [j => j.communityLost ? 1 : 0, +1], humanDeaths: [j => j.humanDeaths, +1], hungry: [j => j.hungry, +1], lowPantryDays: [j => j.lowPantryDays, +1], pantryEnd: [j => j.pantryEnd, -1], won: [j => j.won ? 1 : 0, 0] };
const f = (x, d = 2) => (x >= 0 ? '+' : '') + x.toFixed(d);
const trips = [];
for (const pol of POL.concat(['ALL'])) {
  const pairs = (pol === 'ALL' ? POL : [pol]).flatMap(p => seeds.map(s => [rd('base', p, s), rd('cand', p, s)])).filter(p => p[0] && p[1]);
  P(`\n### ${pol} (${pairs.length} paired)`);
  P('| metric | base | cand | diff | 95% interval | verdict |');
  for (const [k, [fn, bad]] of Object.entries(MET)) {
    const a = pairs.map(p => fn(p[0])), b = pairs.map(p => fn(p[1])), d = b.map((x, i) => x - a[i]);
    const [m, lo, hi] = boot(d); const harm = bad < 0 ? hi < 0 : bad > 0 ? lo > 0 : false;
    if (harm) trips.push(pol + ' ' + k);
    P(`| ${k} | ${mean(a).toFixed(2)} | ${mean(b).toFixed(2)} | ${f(m)} | [${f(lo)}, ${f(hi)}] | ${harm ? 'BAD SIDE' : ''} |`);
  }
}
P('\nintervals wholly on the bad side: ' + (trips.join(', ') || 'none'));
P('KNOWN FAULT: the bots see a Table price no player sees; win counts are not a player verdict.');
fs.writeFileSync('D:/owtmp/w13/fu/readout.txt', L.join('\n') + '\n');
