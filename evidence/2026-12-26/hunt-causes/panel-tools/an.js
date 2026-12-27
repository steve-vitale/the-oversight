// Hunt 16 analysis (agent tool): exposure, then paired outcomes with bootstrap 95% intervals.
const fs = require('fs'), D = 'D:/owtmp/w13/hk16/panel/';
const runs = {}; for (const f of fs.readdirSync(D).filter(f => /^(base|cand)-\w+-\d+\.json$/.test(f))) { const [, arm, pol, seed] = f.match(/^(\w+)-(\w+)-(\d+)\.json$/); runs[arm + ':' + pol + ':' + seed] = JSON.parse(fs.readFileSync(D + f, 'utf8')); }
let rng = 12345; const rnd = () => { rng = (rng * 1103515245 + 12345) & 0x7fffffff; return rng / 0x7fffffff; };
const M = { tableWon: r => (((r.hk || {}).ending || {}).kind === 'table-won') ? 1 : 0, deathEnd: r => /lone-death|mantle-failed|village-lost/.test(((r.hk || {}).ending || {}).kind || '') ? 1 : 0, residentDays: r => r.residentDays, havensLost: r => (((r.hk || {}).ending || {}).villageLost) ? 1 : 0, famineLost: r => r.famineLost ? 1 : 0, humanDeaths: r => r.humanDeaths, hungry: r => r.hungry, lowPantryDays: r => r.lowPantryDays, pantryEnd: r => r.pantryEnd, won: r => r.won ? 1 : 0, endDay: r => r.day };
const harmUp = { tableWon: false, deathEnd: true, residentDays: false, havensLost: true, famineLost: true, humanDeaths: true, hungry: true, lowPantryDays: true, pantryEnd: false, won: false, endDay: null };
const out = { exposure: {}, paired: {} };
for (const pol of ['capable', 'playloop']) {
  const seeds = [...new Set(Object.keys(runs).filter(k => k.includes(':' + pol + ':')).map(k => k.split(':')[2]))].filter(s => runs['base:' + pol + ':' + s] && runs['cand:' + pol + ':' + s]).sort();
  for (const arm of ['base', 'cand']) {
    const E = { runs: seeds.length, strikes: 0, kills: 0, apexKcal: 0, preyKcal: 0, apexKills: 0, carcass: {}, bySpecies: {} };
    for (const s of seeds) { const h = runs[arm + ':' + pol + ':' + s].hk || {}; for (const [sp, n] of Object.entries(h.strikes || {})) { E.strikes += n; (E.bySpecies[sp] = E.bySpecies[sp] || [0, 0])[1] += n; } for (const [sp, n] of Object.entries(h.kills || {})) { E.kills += n; (E.bySpecies[sp] = E.bySpecies[sp] || [0, 0])[0] += n; } E.apexKcal += (h.kcal || {}).apex || 0; E.preyKcal += (h.kcal || {}).prey || 0; E.apexKills += h.apexKills || 0; for (const [k, v] of Object.entries(h.carcass || {})) { E.carcass[k] = E.carcass[k] || { n: 0, kcal: 0 }; E.carcass[k].n += v.n; E.carcass[k].kcal += v.kcal; } }
    out.exposure[pol + ':' + arm] = E;
    const K = {}; for (const s of seeds) { const k = ((runs[arm + ':' + pol + ':' + s].hk || {}).ending || {}).kind || '?'; K[k] = (K[k] || 0) + 1; }
    (out.endings = out.endings || {})[pol + ':' + arm] = K;
  }
  for (const [m, f] of Object.entries(M)) {
    const d = seeds.map(s => f(runs['cand:' + pol + ':' + s]) - f(runs['base:' + pol + ':' + s]));
    const mean = a => a.reduce((x, y) => x + y, 0) / a.length;
    const bs = []; for (let i = 0; i < 4000; i++) { const smp = d.map(() => d[Math.floor(rnd() * d.length)]); bs.push(mean(smp)); } bs.sort((a, b) => a - b);
    const lo = bs[100], hi = bs[3899];
    const base = mean(seeds.map(s => f(runs['base:' + pol + ':' + s]))), cand = mean(seeds.map(s => f(runs['cand:' + pol + ':' + s])));
    const trip = harmUp[m] === true ? lo > 0 : harmUp[m] === false ? hi < 0 : false;
    out.paired[pol + ':' + m] = { n: seeds.length, base: +base.toFixed(2), cand: +cand.toFixed(2), diff: +mean(d).toFixed(2), ci: [+lo.toFixed(2), +hi.toFixed(2)], harmful: trip };
  }
}
console.log(JSON.stringify(out, null, 1));
