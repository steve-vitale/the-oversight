'use strict'; // node reado.js <folder> <first> <last> : refuses unless every run is in
const fs = require('fs'), [, , D, A, B] = process.argv, E = require('D:/owtmp/w15/base04/scripts/goals-eval.js'), ARMS = ['a', 'b', 'c'], BOTS = ['capable', 'playloop'];
const sum = v => v.reduce((a, b) => a + b, 0), S = []; for (let s = +A; s <= +B; s++) S.push(s);
const iv = d => { const n = d.length, m = sum(d) / n, h = (n === 16 ? 2.131 : NaN) * Math.sqrt(sum(d.map(x => (x - m) ** 2)) / (n - 1)) / Math.sqrt(n); return `${m.toFixed(2)} [${(m - h).toFixed(2)}, ${(m + h).toFixed(2)}]`; };
const won = r => !!r.won || /^table-won/.test(r.runEnd || ''), fell = r => +(!!r.over && !won(r)), med = v => v.slice().sort((x, y) => x - y)[v.length >> 1];
const miss = []; for (const b of BOTS) for (const a of ARMS) for (const s of S) if (!fs.existsSync(`${D}/${a}-${b}-${s}.json`)) miss.push(`${a}-${b}-${s}`);
if (miss.length) { console.log('not all in, not read:', miss.length, 'missing'); process.exit(2); }
const lines = p => fs.readFileSync(p, 'utf8').trim().split('\n').filter(Boolean).map(x => JSON.parse(x));
const c = l => { const o = {}; for (const e of l) o[e] = (o[e] || 0) + 1; return JSON.stringify(o); };
const add = l => { const o = {}; for (const e of l) for (const k in e || {}) if (typeof e[k] === 'number') o[k] = Math.round((o[k] || 0) + e[k]); return JSON.stringify(o); };
for (const b of BOTS) {
  const R = {}; for (const a of ARMS) R[a] = S.map(s => { const p = `${D}/${a}-${b}-${s}`, r = JSON.parse(fs.readFileSync(p + '.json')); r.L = lines(p + '.jsonl'); r.O = lines(p + '.own'); return r; });
  console.log('\n' + b);
  for (const a of ARMS) {
    const L = R[a].flatMap(r => r.L), an = L.filter(e => e.answer), fi = an.filter(e => e.answer === 'fight' && e.said !== 'no-fighters'), O = R[a].flatMap(r => r.O), F = O.filter(e => e.said), w = (k, q) => (sum(F.map(e => (e[k] || {})[q] * (k === 'them' ? e.theirs : (e[k] || {}).n) || 0)) / Math.max(1, sum(F.map(e => (k === 'them' ? e.theirs : (e[k] || {}).n || 0))))).toFixed(2);
    console.log(` ${a}: days ${sum(R[a].map(r => r.day))}; raids ${L.filter(e => e.raid != null).length}; answered ${c(an.map(e => (e.at ? '' : 'away ') + e.answer))}; errors ${L.filter(e => e.error).length}; Haven's dead in all ${sum(R[a].map(r => r.humanDeaths || 0))} ${add(R[a].map(r => r.deathCauses))}`);
    console.log(`   fights ${fi.length}: ${c(F.map(e => e.said))}; bearer health ${med(fi.map(e => e.hp0))} -> ${med(fi.map(e => e.bearerHp == null ? e.hp1 : e.bearerHp))}, bearers died ${fi.filter(e => e.bearerDied).length}; of Haven ${sum(fi.map(e => e.ours.length))} went: dead ${sum(fi.map(e => e.dead))}, hurt ${sum(fi.map(e => e.hurt))}, fell back ${sum(F.map(e => e.fled))}; theirs dead ${sum(F.map(e => e.theirDead))} of ${sum(F.map(e => e.theirs))}; stores lost in fights ${sum(fi.map(e => Math.max(0, e.food0 - e.food1)))}`);
    console.log(`   weapon each / share of a blow stopped / bare hands: theirs ${w('them', 'bonus')} ${w('them', 'stops')} ${sum(F.map(e => e.them.bare))}; Haven's before ${w('before', 'bonus')} ${w('before', 'stops')} ${sum(F.map(e => e.before.bare))}, out ${w('out', 'bonus')} ${w('out', 'stops')} ${sum(F.map(e => (e.out || {}).bare || 0))}; wood whittled ${sum(F.map(e => e.wood || 0))}; joined with their things ${O.filter(e => e.bringTheirThings).length}; things carried home from the dead ${sum(O.map(e => e.raidDeadThings || 0))}`);
  }
  for (const [x, y] of [['a', 'b'], ['b', 'c'], ['a', 'c']]) { const P = S.map((_, i) => [R[x][i], R[y][i]]);
    console.log(` ${x} -> ${y}: resident-days, shared window ${iv(P.map(([p, q]) => { const t = E.pairWindow(p, q); return sum(q.residentsByDay.slice(0, t)) - sum(p.residentsByDay.slice(0, t)); }))} | lost Havens ${iv(P.map(([p, q]) => fell(q) - fell(p)))} ${sum(R[x].map(fell))} -> ${sum(R[y].map(fell))} | Haven gone (villageLost, or nobody left) ${iv(P.map(([p, q]) => +!!q.communityLost - +!!p.communityLost))}, community lost ${R[x].filter(r => r.communityLost).length} -> ${R[y].filter(r => r.communityLost).length} | wins ${sum(R[x].map(r => +won(r)))} -> ${sum(R[y].map(r => +won(r)))}`); }
}
