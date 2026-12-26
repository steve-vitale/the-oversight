// Reads the party fights: node read-party.js <before.jsonl> <after.jsonl>. 95% intervals by resampling seeds.
const fs = require('fs'), rd = p => { const m = new Map(); for (const l of fs.readFileSync(p, 'utf8').trim().split('\n')) { const x = JSON.parse(l); m.set(x.seed + ' ' + x.id, x); } return m; };
const A = rd(process.argv[2]), B = rd(process.argv[3]), keys = [...A.keys()].filter(k => B.has(k)), seeds = [...new Set(keys.map(k => +k.split(' ')[0]))];
const QUIET = ['lockpick_raccoon', 'nightcourt', 'spool', 'gavel'], foes = [...new Set(keys.map(k => k.split(' ')[1]))];
const M = { down: x => x.down, hLost: x => x.hLost, ran: x => x.ran, bDead: x => +x.bDead, bLost: x => x.bLost, rounds: x => x.rounds, won: x => +(x.res === 'won'), routed: x => +(x.res === 'routed'), fled: x => +(x.res === 'fled'), marked: x => x.marked };
let S = 20261225; const R = () => (S = (S * 1103515245 + 12345) % 2147483648) / 2147483648;
const line = (name, ids) => {
  const out = [], per = seeds.map(s => ids.map(i => [A.get(s + ' ' + i), B.get(s + ' ' + i)]).filter(([a, b]) => a && b));
  const n = per.reduce((t, l) => t + l.length, 0);
  for (const [k, f] of Object.entries(M)) {
    const a = per.flat().reduce((t, [x]) => t + f(x), 0), b = per.flat().reduce((t, [, x]) => t + f(x), 0), d = per.map(l => l.reduce((t, [x, y]) => t + f(y) - f(x), 0)), X = [];
    for (let i = 0; i < 5000; i++) { let t = 0, c = 0; for (let j = 0; j < d.length; j++) { const q = Math.floor(R() * d.length); t += d[q]; c += per[q].length; } X.push(t / c); }
    X.sort((p, q) => p - q); out.push(`${k} ${a}->${b} [${X[125].toFixed(2)}, ${X[4874].toFixed(2)}]`);
  }
  console.log(name.padEnd(17), n + ' pairs', out.join(' | '));
};
for (const f of foes) line(f, [f]);
const moves = foes.filter(f => keys.some(k => k.endsWith(' ' + f) && (A.get(k).marked || B.get(k).marked)));
line('SAID TO MARK', foes.filter(f => !QUIET.includes(f))); line('SAID NOT TO', QUIET);
line('DID MARK', moves); line('NEVER MARKED', foes.filter(f => !moves.includes(f)));
