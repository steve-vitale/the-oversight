// Paired comparison of the 64-seed holdout panel (holdout/{tell,notell}-0..7.json).
const path = require('path');
const H = path.join(__dirname, 'holdout');
const load = arm => [].concat(...[0, 1, 2, 3, 4, 5, 6, 7].map(i => require(path.join(H, `${arm}-${i}.json`)).runs));
const T = load('tell'), N = load('notell');
const ex = r => r.extra || {};
const mean = (a, g) => (a.reduce((s, r) => s + (+g(r) || 0), 0) / a.length);
const surv = r => r.endReason === 'survived' || !!r.won;
let a = 0, b = 0; for (let i = 0; i < T.length; i++) { if (T[i].seed !== N[i].seed) throw new Error('unpaired'); if (surv(T[i]) && !surv(N[i])) a++; if (surv(N[i]) && !surv(T[i])) b++; }
const binom = (k, n) => { let p = 0; const c = (n, r) => { let x = 1; for (let i = 0; i < r; i++) x = x * (n - i) / (i + 1); return x; }; for (let i = 0; i <= k; i++) p += c(n, i); return Math.min(1, 2 * p / Math.pow(2, n)); };
console.log(`seeds ${T.length} (${T[0].seed}..${T[T.length - 1].seed})`);
console.log('survived  tell', T.filter(surv).length, ' notell', N.filter(surv).length);
console.log('wins      tell', T.filter(r => r.won).length, ' notell', N.filter(r => r.won).length);
console.log('discordant: tell-only', a, ' notell-only', b, ' two-sided sign test p =', binom(Math.min(a, b), a + b).toFixed(3));
const keys = ['fireTellings', 'firePlaces', 'fireListeners', 'talks', 'talkHeard', 'talkTold', 'vHauls', 'vHaulKcal', 'pantryKcalEnd', 'roster', 'bearerHealthEnd', 'plJourneys', 'plActions'];
for (const k of keys) console.log(k.padEnd(16), 'tell', mean(T, r => ex(r)[k]).toFixed(1).padStart(9), ' notell', mean(N, r => ex(r)[k]).toFixed(1).padStart(9));
console.log('gameDays'.padEnd(16), 'tell', mean(T, r => r.gameDays).toFixed(1).padStart(9), ' notell', mean(N, r => r.gameDays).toFixed(1).padStart(9));
const d = T.map((r, i) => r.gameDays - N[i].gameDays); const md = mean(d.map(x => ({ x })), o => o.x); const sd = Math.sqrt(d.reduce((s, x) => s + (x - md) ** 2, 0) / (d.length - 1));
console.log('paired gameDays diff', md.toFixed(2), '± se', (sd / Math.sqrt(d.length)).toFixed(2));
const ends = arm => { const c = {}; for (const r of arm) c[r.endReason] = (c[r.endReason] || 0) + 1; return JSON.stringify(c); };
console.log('ends tell', ends(T)); console.log('ends notell', ends(N));
