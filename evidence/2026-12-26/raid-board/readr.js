'use strict'; // node readr.js <folder> <first> <last> : refuses unless every run is in
const fs = require('fs'), [, , D, A, B] = process.argv, E = require('D:/owtmp/w15/base04/scripts/goals-eval.js');
const sum = v => v.reduce((a, b) => a + b, 0), S = []; for (let s = +A; s <= +B; s++) S.push(s);
const T = { 15: 2.131, 1: 12.706, 3: 3.182 };
const iv = d => { const n = d.length, m = sum(d) / n, h = (T[n - 1] || 2.131) * Math.sqrt(sum(d.map(x => (x - m) ** 2)) / (n - 1)) / Math.sqrt(n); return `${m.toFixed(2)} [${(m - h).toFixed(2)}, ${(m + h).toFixed(2)}]`; };
const won = r => !!r.won || /^table-won/.test(r.runEnd || ''), fell = r => +(!!r.over && !won(r)), med = v => v.slice().sort((x, y) => x - y)[v.length >> 1];
const miss = []; for (const b of ['capable', 'playloop']) for (const a of ['base', 'board']) for (const s of S) if (!fs.existsSync(`${D}/${a}-${b}-${s}.json`)) miss.push(`${a}-${b}-${s}`);
if (miss.length) { console.log('not all in, not read:', miss.length, 'missing'); process.exit(2); }
const read = (a, b, s) => { const p = `${D}/${a}-${b}-${s}`, r = JSON.parse(fs.readFileSync(p + '.json')); r.L = fs.readFileSync(p + '.jsonl', 'utf8').trim().split('\n').map(x => Object.assign(JSON.parse(x), { s })); return r; };
const c = l => { const o = {}; for (const e of l) o[e] = (o[e] || 0) + 1; return JSON.stringify(o); };
for (const b of ['capable', 'playloop']) {
  const R = {}; for (const a of ['base', 'board']) R[a] = S.map(s => read(a, b, s)); console.log('\n' + b);
  for (const a of ['base', 'board']) {
    const L = R[a].flatMap(r => r.L), raids = L.filter(e => e.raid != null), an = L.filter(e => e.answer), fi = an.filter(e => e.answer === 'fight' && e.said !== 'no-fighters');
    console.log(` ${a}: days ${sum(R[a].map(r => r.day))}; raids ${raids.length} (prepared ${raids.filter(e => e.prepared).length}, no band ${L.filter(e => e.noBand).length}) in ${new Set(raids.map(e => e.s)).size} runs, band ${med(raids.map(e => e.theirs))} (most ${Math.max(0, ...raids.map(e => e.theirs))}); answered ${c(an.map(e => (e.at ? '' : 'away ') + e.answer))}; unanswered ${L.filter(e => e.unanswered != null).length}; errors ${L.filter(e => e.error).length}`);
    console.log(`   fights ${fi.length}: ${c(fi.map(e => (e.board ? 'board ' : 'line ') + e.end))}; rounds ${med(fi.map(e => e.rounds || 0))} (most ${Math.max(0, ...fi.map(e => e.rounds || 0))}); bearer health ${med(fi.map(e => e.hp0))} -> ${med(fi.map(e => e.bearerHp == null ? e.hp1 : e.bearerHp))}; bearers died ${fi.filter(e => e.bearerDied).length}; Haven dead ${sum(fi.map(e => e.dead))}, hurt ${sum(fi.map(e => e.hurt))} of ${sum(fi.map(e => e.ours.length))}; theirs dead ${sum(fi.map(e => e.theirDead || 0))}, ran ${sum(fi.map(e => e.theirRan || 0))}, gave up ${sum(fi.map(e => e.theirKnelt || 0))} of ${sum(fi.map(e => e.theirs))}; food ${sum(fi.map(e => e.food1 - e.food0))}`);
  }
  const P = S.map((_, i) => [R.base[i], R.board[i]]);
  const after = r => Math.min(...r.L.filter(e => e.raid != null).map(e => e.raid), 1e9);
  console.log(' resident-days from the first raid on', iv(P.map(([x, y]) => { const t = E.pairWindow(x, y), d = Math.min(after(x), after(y)); return sum(y.residentsByDay.slice(d, t)) - sum(x.residentsByDay.slice(d, t)); })));
  for (const n of [3, 4, 5, 8]) console.log(`   band of ${n}: ` + ['base', 'board'].map(a => a + ' ' + c(R[a].flatMap(r => r.L).filter(e => e.answer && e.theirs === n).map(e => e.answer + ' ' + e.end + (e.bearerDied ? ' (bearer died)' : '')))).join('; '));
  console.log(' resident-days, shared window', iv(P.map(([x, y]) => { const t = E.pairWindow(x, y); return sum(y.residentsByDay.slice(0, t)) - sum(x.residentsByDay.slice(0, t)); })), '| lost Havens', iv(P.map(([x, y]) => fell(y) - fell(x))), sum(R.base.map(fell)), '->', sum(R.board.map(fell)), '| wins', sum(R.base.map(r => +won(r))), '->', sum(R.board.map(r => +won(r))));
}
