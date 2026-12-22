const { rows } = require('./sum.js');
const pol = process.argv[3] || 'capable', D = +(process.argv[4] || 70);
const R = rows.filter(r => r.policy === pol);
const grp = { won: R.filter(r => r.end.cat === 'table-won'), downgraded: R.filter(r => r.end.cat === 'table-downgraded'), famine: R.filter(r => r.end.cat === 'haven-lost' && /famine/.test(r.end.sub)) };
const at = (r) => { const s = (r.samples || []).filter(x => x.day <= D); return s[s.length - 1] || null; };
const med = a => { a = a.filter(x => x != null && !isNaN(x)).sort((x, y) => x - y); return a.length ? a[a.length >> 1] : null; };
console.log(`${pol} at day ~${D} (last 10-day sample at or before it; runs alive then)`);
for (const [k, L] of Object.entries(grp)) {
  const S = L.map(r => ({ r, s: at(r) })).filter(x => x.s && x.s.day >= D - 10);
  const f = (fn) => med(S.map(fn));
  console.log(`${k.padEnd(11)} n=${L.length} alive@${D}=${S.length} roster ${f(x => x.s.roster)} pantry ${f(x => x.s.pantry)} wave ${f(x => x.s.facts && x.s.facts.wave)} w4 ${f(x => x.s.seatDetail && x.s.seatDetail.w4)} w5 ${f(x => x.s.seatDetail && x.s.seatDetail.w5)} lateKills ${f(x => x.s.facts && x.s.facts.lateKills)} vets ${f(x => x.s.facts && x.s.facts.veterans)} ladderPts ${f(x => x.s.ladder && x.s.ladder.counted)} contests ${f(x => x.s.seatDetail && x.s.seatDetail.contestsN)} bearersLost ${f(x => x.s.facts && x.s.facts.bearers)} practice ${f(x => x.s.facts && x.s.facts.practice)} discovered ${f(x => x.s.facts && x.s.facts.discovered)} | whole run: hungryShare ${med(L.map(r => r.residentDays ? r.hungry / r.residentDays : null))?.toFixed(2)} lowPantryDays/sampled ${med(L.map(r => r.lowPantry != null ? r.lowPantryDays : r.lowPantryDays))} end day ${med(L.map(r => r.end.day))} seat-ready ${L.filter(r => r.announce != null).length}`);
}
