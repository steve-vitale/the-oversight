// gsprobe2 against hprobe10 (79801, both bots): identical apart from bedLedger.
const fs = require('fs');
for (const P of ['playloop', 'capable-answers']) {
  const a = JSON.parse(fs.readFileSync(`D:/owtmp/w8/gs16/neut/hprobe10-${P}.json`, 'utf8'));
  const b = JSON.parse(fs.readFileSync(`D:/owtmp/w8/gs16/neut/gsprobe2-${P}.json`, 'utf8'));
  const g = b.bedLedger; delete b.bedLedger;
  const diff = []; for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) if (JSON.stringify(a[k]) !== JSON.stringify(b[k])) diff.push(k);
  console.log(P, 'identical:', !diff.length, 'diffKeys', diff.join(','), 'beds', g ? g.beds.length : 'none');
  if (diff.length || !g) process.exitCode = 1;
}
