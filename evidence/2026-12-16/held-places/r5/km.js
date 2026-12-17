// Villages lost by game day (nights), counting only runs observed that far.
const [fa, fb] = process.argv.slice(2);
const A = require(require('path').resolve(fa)), B = require(require('path').resolve(fb));
const nights = r => r.extra.dPantryDays || 0;
const tab = X => { const out = {}; for (const D of [50, 60, 65, 70, 75, 80, 85]) { let lost = 0, seen = 0; for (const r of X.runs) { const n = nights(r); if (r.endReason === 'village-lost' && n <= D) { lost++; seen++; } else if (n >= D) seen++; } out[D] = `${lost}/${seen}`; } return out; };
console.log('lost by game night D (lost / runs observed to D or lost before it)');
console.log('on ', JSON.stringify(tab(A)));
console.log('off', JSON.stringify(tab(B)));
const ln = X => X.runs.filter(r => r.endReason === 'village-lost').map(nights).sort((a, b) => a - b);
console.log('loss nights on ', ln(A).join(' '));
console.log('loss nights off', ln(B).join(' '));
const all = X => { const v = X.runs.map(nights).sort((a, b) => a - b); return 'min ' + v[0] + ' median ' + v[v.length >> 1] + ' max ' + v[v.length - 1]; };
console.log('nights per run on ', all(A)); console.log('nights per run off', all(B));
