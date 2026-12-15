// Paired comparison of the C5 sweep arms (and the C4 dusk arm as baseline).
// Usage: node compare.js [dir]  (dir holds sweep-60d-{tell,notell}{,-b}.json)
const path = require('path');
const dir = path.resolve(__dirname, process.argv[2] || '.');
const f = n => require(path.join(dir, n));
const T = [...f('sweep-60d-tell.json').runs, ...f('sweep-60d-tell-b.json').runs];
const N = [...f('sweep-60d-notell.json').runs, ...f('sweep-60d-notell-b.json').runs];
const C = [...require('../time-of-day/sweep-60d-dusk.json').runs, ...require('../time-of-day/sweep-60d-dusk-b.json').runs];
const ex = r => r.extra || {};
const mean = (a, g) => (a.reduce((s, r) => s + (+g(r) || 0), 0) / a.length).toFixed(1);
const surv = r => r.endReason === 'survived' || r.won;
console.log('survived  tell', T.filter(surv).length, ' notell', N.filter(surv).length, ' C4', C.filter(surv).length, ' of', T.length);
let a = 0, b = 0; for (let i = 0; i < T.length; i++) { if (surv(T[i]) && !surv(N[i])) a++; if (surv(N[i]) && !surv(T[i])) b++; }
console.log('discordant: tell-only', a, ' notell-only', b);
console.log('notell identical to C4:', N.every((r, i) => r.seed === C[i].seed && r.endReason === C[i].endReason && r.gameDays === C[i].gameDays));
for (const k of ['fireTellings', 'firePlaces', 'fireListeners', 'vHauls', 'vHaulKcal', 'pantryKcalEnd', 'roster', 'plJourneys'])
  console.log(k.padEnd(14), 'tell', mean(T, r => ex(r)[k]).padStart(8), ' notell', mean(N, r => ex(r)[k]).padStart(8));
console.log('gameDays      tell', mean(T, r => r.gameDays), ' notell', mean(N, r => r.gameDays));
for (let i = 0; i < T.length; i++) console.log(String(T[i].seed).padEnd(6), 'tell', T[i].endReason.padEnd(13), T[i].gameDays, String(ex(T[i]).vHaulKcal).padStart(6), '| notell', N[i].endReason.padEnd(13), N[i].gameDays, String(ex(N[i]).vHaulKcal).padStart(6));
