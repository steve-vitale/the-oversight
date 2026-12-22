// downgrade census: kind, the oracle's verdict, sit timing, last-beat effect (w5-r4)
const { rows } = require('./sum.js');
const pol = process.argv[3] || 'capable';
const R = rows.filter(r => r.policy === pol && r.sit != null);
const tally = {};
for (const r of R) {
  const o = r.oracle || {};
  const win = r.result === 'won';
  const oracleWin = !!o.win;
  const lateSit = r.ctx && (r.ctx.capPriceWaits || 0) > 0 && r.sit >= 125 && (r.ctx.capSeatDay === r.sit);
  const k = win ? 'won' : (oracleWin ? 'downgraded, winnable at that sitting' : 'downgraded, no line wins that sitting');
  (tally[k] = tally[k] || []).push(r);
}
for (const [k, L] of Object.entries(tally)) {
  console.log(`${k}: ${L.length}`);
  for (const r of L) {
    const ch = (r.f && require('fs').existsSync(process.argv[2] + '/' + r.f)) ? JSON.parse(require('fs').readFileSync(process.argv[2] + '/' + r.f, 'utf8')).tp.tl.choices.filter(c => c.path === r.door) : [];
    const last = ch.filter(c => !/read-/.test(c.id)).slice(-1)[0];
    const prev = ch.length > 1 ? ch[ch.length - 2] : null;
    const main = r.closeBar != null ? Object.keys((last && last.meters) || {})[0] : null;
    console.log(`  ${r.seed} sit d${r.sit} ${r.seat} ${r.door} open ${r.open} close ${r.closeHave}/${r.closeBar} kind ${r.failKind || '-'} priceWaits ${(r.ctx || {}).capPriceWaits || 0} fullHolds ${(r.ctx || {}).capFullSeatHolds || 0} last answer ${last ? last.id.replace('beat:', '') : '-'} | oracle doors ${(r.oracle && r.oracle.doors || []).map(d => d.door + ':' + (d.win ? 'W' : d.margin)).join(',')}`);
  }
}
