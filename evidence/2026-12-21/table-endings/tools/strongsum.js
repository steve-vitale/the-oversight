const fs = require('fs');
const base = {}; for (const f of fs.readdirSync('out/base').filter(f => /^capable-/.test(f))) { const o = JSON.parse(fs.readFileSync('out/base/' + f)); base[o.seed] = o; }
let n = 0, won = 0, bw = 0; const cats = {};
for (const f of fs.readdirSync('out/strong').filter(f => f.endsWith('.json'))) {
  const o = JSON.parse(fs.readFileSync('out/strong/' + f)), b = base[o.seed], t = o.tp.tl;
  n++; if (o.won) won++; if (b && b.won) bw++;
  const k = (b ? (b.runEnd || 'going').split(':')[0] : '?') + ' -> ' + (o.runEnd || 'going').split(':')[0]; cats[k] = (cats[k] || 0) + 1;
  const s = t.strong || {};
  console.log(o.seed, 'base', b && b.runEnd, b && b.day, '| strong', o.runEnd, o.day, s.day != null ? `sat d${s.day}${s.late ? ' (forced)' : ''} ${s.seat} predicted ${s.predicted && s.predicted.margin} door ${s.predicted && (s.predicted.line || [])[0]}` : 'never sat', '| searches', (t.strongSearches || []).map(x => x.day + ':' + x.margin).join(' '));
}
console.log(`strong: ${won}/${n} won; base on the same seeds ${bw}/${n}`); console.log(cats);
