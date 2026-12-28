// compare.js <dirA> <dirB> : the B arm against A on the same seeds.
'use strict';
const fs = require('fs'), path = require('path');
function arm(dir) {
  const o = { runs: 0, won: 0, winDays: [], fed: 0, fedKcal: 0, resFed: 0, levels: 0, abil: 0, vill: 0, spoiled: 0, raid: 0, hungry: 0, resDays: 0, deaths: 0, endPantry: 0, apps: [0, 0], joins: 0 };
  for (const f of fs.readdirSync(dir).filter(f => /^\d+\.json$/.test(f))) {
    const r = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
    o.runs++; if (r.won) { o.won++; o.winDays.push(r.surplus.days.length); }
    for (const k in r.surplus.fed) { o.fed += r.surplus.fed[k].n; o.fedKcal += r.surplus.fed[k].kcal; if (/^resident/.test(k)) o.resFed += r.surplus.fed[k].n; }
    for (const v of r.villagers || []) { o.levels += v.levelsGained || 0; o.abil += v.abilitiesGained || 0; o.vill++; }
    for (const k in r.foodLedger.out) { if (/sweepSpoiled/.test(k)) o.spoiled += r.foodLedger.out[k]; if (/raidCheck/.test(k)) o.raid += r.foodLedger.out[k]; }
    o.hungry += r.hungry || 0; o.resDays += r.residentDays || 0; o.deaths += r.humanDeaths || 0;
    const ds = r.surplus.days; o.endPantry += (ds[ds.length - 1] || {}).pantry || 0;
    o.apps[0] += (r.asks || {})['app:accept'] || 0; o.apps[1] += (r.asks || {})['app:refuse'] || 0;
    for (const k in r.surplus.joins) o.joins += r.surplus.joins[k];
  }
  o.winDays.sort((a, b) => a - b); o.medianWinDays = o.winDays[o.winDays.length >> 1];
  o.levelsPerVillager = +(o.levels / o.vill).toFixed(2); o.abilPerVillager = +(o.abil / o.vill).toFixed(2);
  for (const k of ['fedKcal', 'spoiled', 'raid', 'endPantry']) o[k] = Math.round(o[k] / 1000) + 'k';
  delete o.winDays; return o;
}
const A = arm(process.argv[2]), B = arm(process.argv[3]);
for (const k in A) console.log(k.padEnd(18), String(JSON.stringify(A[k])).padStart(14), String(JSON.stringify(B[k])).padStart(14));
const per = d => Object.fromEntries(fs.readdirSync(d).filter(f => /^\d+\.json$/.test(f)).map(f => { const r = JSON.parse(fs.readFileSync(path.join(d, f), 'utf8')); return [r.seed, (r.won ? 'W' : 'L') + r.surplus.days.length]; }));
const pa = per(process.argv[2]), pb = per(process.argv[3]);
console.log('per seed', Object.keys(pa).map(s => s + ':' + pa[s] + '/' + pb[s]).join(' '));
