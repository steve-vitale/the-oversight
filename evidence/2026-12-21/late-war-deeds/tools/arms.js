// per arm and policy: runs, sat, oracle-winnable, won, ends; plus per-seed won/winnable pairs
const fs = require('fs'); const arms = process.argv.slice(2); const T = {};
for (const a of arms) { const dir = 'D:/owtmp/w5/r5/out/' + a; if (!fs.existsSync(dir)) continue;
  for (const f of fs.readdirSync(dir)) { const o = JSON.parse(fs.readFileSync(dir + '/' + f)); const pol = f.split('-')[0], seed = +f.split('-')[2]; const tp = o.tp;
    const k = a + ' ' + pol; const t = T[k] = T[k] || { runs: 0, sat: 0, winnable: 0, won: 0, k45won: [], ends: {} };
    t.runs++; if (tp.tl.sit) t.sat++; if (tp.tl.oracle && tp.tl.oracle.win) t.winnable++;
    const won = tp.runEndFull && tp.runEndFull.reason === 'table-won'; if (won) { t.won++; t.k45won.push(seed + ':' + (tp.tl.sit ? tp.tl.sit.snap.kills45 : '?') + ':' + tp.table.path); }
    const e = o.over ? (tp.runEndFull ? tp.runEndFull.reason : '?') : 'going'; t.ends[e] = (t.ends[e] || 0) + 1; } }
for (const k of Object.keys(T).sort()) { const t = T[k]; console.log(k.padEnd(18), `runs ${t.runs} sat ${t.sat} winnable ${t.winnable} won ${t.won}`, JSON.stringify(t.ends), k.includes('averse') ? 'wins(seed:k45:door) ' + t.k45won.join(' ') : ''); }
