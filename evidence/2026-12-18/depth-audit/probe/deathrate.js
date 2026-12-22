// deathrate.js <dir> : deaths per 1000 run-days by group and cause class.
'use strict';
const fs = require('fs'), path = require('path');
const dir = process.argv[2]; const G = {};
for (const f of fs.readdirSync(dir)) {
  if (!/^run-.*\.json$/.test(f)) continue;
  let j; try { j = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')); } catch (e) { console.error('skip', f, e.message); continue; }
  const g = f.replace(/^run-/, '').replace(/-\d+\.json$/, '');
  const o = G[g] = G[g] || { runs: 0, days: 0, c: {} };
  o.runs++; o.days += Math.min(120, (j.outcome || {}).days || 0);
  for (const d of (j.deaths || [])) { const k = (d.bearer ? 'bearer' : (d.kind || '?')) + ':' + d.cause; o.c[k] = (o.c[k] || 0) + 1; }
}
const out = {};
for (const [g, o] of Object.entries(G)) {
  const per = n => Math.round(n / o.days * 10000) / 10;
  const sum = re => Object.entries(o.c).filter(([k]) => re.test(k)).reduce((a, [, v]) => a + v, 0);
  out[g] = { runs: o.runs, runDays: o.days,
    per1000: { starvation: per(sum(/starv/)), thirst: per(sum(/thirst|dehydr/)), monsterVillager: per(sum(/^villager:(monster|The )/)), bearerAll: per(sum(/^bearer:/)), all: per(sum(/./)) },
    counts: o.c };
}
if (process.argv[3]) fs.writeFileSync(process.argv[3], JSON.stringify(out, null, 1));
for (const [g, o] of Object.entries(out)) console.log(g.padEnd(28), o.runDays, JSON.stringify(o.per1000));
