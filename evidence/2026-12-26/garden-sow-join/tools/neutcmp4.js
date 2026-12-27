// gsprobe4 against gsprobe2: every field identical except the added bed.why.
const fs = require('fs'), d = 'D:/owtmp/w8/gs4/neut/'; let bad = 0;
for (const P of ['playloop', 'capable-answers']) {
  const a = JSON.parse(fs.readFileSync(d + 'gsprobe2-' + P + '.json')), b = JSON.parse(fs.readFileSync(d + 'gsprobe4-' + P + '.json'));
  const whys = {}; for (const x of b.bedLedger.beds) { if (x.why != null) whys[x.why] = (whys[x.why] || 0) + 1; delete x.why; }
  const diff = Object.keys(Object.assign({}, a, b)).filter(k => JSON.stringify(a[k]) !== JSON.stringify(b[k]));
  if (diff.length) bad++;
  console.log(P, 'identical:', diff.length === 0, 'diffKeys', diff.join(','), 'residentBeds', b.bedLedger.beds.filter(x => x.sower !== 'player').length, 'why', JSON.stringify(whys));
}
process.exit(bad ? 1 : 0);
