// node terms.js dir -> per sitting: price terms, the door, the bar, the oracle's best margin (w5-r4)
process.argv[2] = process.argv[2];
const { rows } = require('./sum.js');
const COMBAT = { lateKills: 'combat-only (wave-4/5 kills by Haven people)', veterans: 'combat-only (living people with a wave-4+ kill)' };
for (const pol of [...new Set(rows.map(r => r.policy))]) {
  const R = rows.filter(r => r.policy === pol && r.sit != null);
  console.log(`\n== ${pol}: ${R.length} sittings ==`);
  const agg = {};
  for (const r of R) {
    const t = {}; for (const p of String(r.terms || '').split(' ').filter(Boolean)) { const [k, rest] = p.split('='); const [have, n] = rest.split(':'); t[k] = { have: +have, n: +n }; }
    for (const [k, v] of Object.entries(t)) { const a = agg[k] = agg[k] || { n: 0, sum: 0, have: [], pts: [] }; a.n++; a.sum += v.n; a.have.push(v.have); a.pts.push(v.n); }
    const o = r.oracle;
    const need = o && o.margin != null && o.margin > -90 && r.open != null ? r.open - o.margin : null;
    console.log(`${r.seed} d${r.sit} ${r.seat} door ${r.door}/${r.branch} open ${r.open} close ${r.closeHave}/${r.closeBar} ${r.result}${r.failKind ? ' (' + r.failKind + ')' : ''} | oracle ${o ? (o.win ? 'WIN' : 'none') + ' best margin ' + o.margin + (o.capped ? ' (capped)' : '') + ' doors ' + (o.doors || []).map(d => d.door + ':' + (d.win ? 'W' : d.margin) + (d.capped ? '*' : '')).join(',') : '-'}`);
  }
  console.log('term means (have -> points):');
  for (const [k, a] of Object.entries(agg)) { const med = a.have.slice().sort((x, y) => x - y)[a.have.length >> 1]; console.log(`  ${k.padEnd(11)} median have ${med}, mean points ${(a.sum / a.n).toFixed(2)}, zeros ${a.have.filter(x => x === 0).length}/${a.n}${COMBAT[k] ? '  [' + COMBAT[k] + ']' : ''}`); }
}
