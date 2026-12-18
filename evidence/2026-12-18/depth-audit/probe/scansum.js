// scansum.js: the merge scan, first 60 game days, capable, seeds 73001-73006.
// Endpoints come from the main panel's 120-day runs, cut at day 60.
'use strict';
const fs = require('fs');
const S = 'D:/owtmp/w7/depth/scan/', M = 'D:/owtmp/w7/depth/out/';
const seeds = [73001, 73002, 73003, 73004, 73005, 73006];
const order = ['58d8ab256', '84fb382e9', '726a00615', 'fe3ce9a3d', '0839ff1f4', '9dc188a5c', '7715e1773', '390eaa055', '0d9e4bf7b', 'a396043d0', 'd62f27ecb', 'b3b164196', '8ce002014', '18abe05c3'];
const file = (r, s) => r === '58d8ab256' ? M + 'run-old-capable-' + s + '.json' : r === '18abe05c3' ? M + 'run-new-capable-' + s + '.json' : S + r + '-' + s + '.json';
const mean = (a) => a.length ? a.reduce((x, y) => x + y, 0) / a.length : null;
const r1 = (x) => x == null ? null : Math.round(x * 10) / 10;
const rows = [];
for (const r of order) {
  const runs = [];
  for (const s of seeds) { try { runs.push(JSON.parse(fs.readFileSync(file(r, s), 'utf8'))); } catch (e) { /* not run yet */ } }
  if (!runs.length) { rows.push({ rev: r, n: 0 }); continue; }
  const cut = (j) => j.depth.daily.filter(q => q.d <= 60);
  const at = (j, d) => { const x = j.depth.daily.filter(q => q.d <= d); return x.length ? x[x.length - 1] : null; };
  const m = (f) => r1(mean(runs.map(f).filter(x => x != null)));
  const dd = (j) => (j.deaths || []).filter(d => d.day <= 60);
  rows.push({ rev: r, n: runs.length,
    worldKcalDay: m(j => { const x = at(j, 60); return x ? x.foodW / Math.max(1, cut(j).length) : null; }),
    playerKcalDay: m(j => { const x = at(j, 60); return x ? x.foodP / Math.max(1, cut(j).length) : null; }),
    cover25: m(j => { const x = at(j, 25); return x && x.roster ? x.pantry / (x.roster * 2000) : null; }),
    cover50: m(j => { const x = at(j, 50); return x && x.roster ? x.pantry / (x.roster * 2000) : null; }),
    lostBy60: runs.filter(j => /village-lost/.test(j.outcome.endReason || '') && j.outcome.gameDay <= 60).length,
    hydU50: m(j => cut(j).filter(q => q.hyd < 50).length), bearerHungry: m(j => cut(j).filter(q => q.kcal < 500).length),
    havenShortW: m(j => cut(j).filter(q => (q.wClean + q.wDirty) < q.roster).length), heedDrank: m(j => (j.counters || {}).capHeedDrank || 0), tripsCut: m(j => ((j.counters || {}).thirstHomeDetours || 0) + ((j.counters || {}).capHeedHome || 0)), cleanDry: m(j => cut(j).filter(q => q.wClean <= 0).length), wCap: m(j => { const x = at(j, 30); return x ? x.wCap : null; }),
    wave25: m(j => { const x = at(j, 25); return x ? x.wave : null; }), wave50: m(j => { const x = at(j, 50); return x ? x.wave : null; }),
    vKills: m(j => j.depth.kills.filter(k => k[0] <= 60 && k[2] === 'villager').length), bKills: m(j => j.depth.kills.filter(k => k[0] <= 60 && k[2] === 'bearer').length),
    hpPerFight: m(j => { const f = j.depth.fights.filter(x => x.d <= 60); return f.length ? mean(f.map(x => x.lost || 0)) : null; }),
    vMonsterDeaths: m(j => dd(j).filter(d => !d.bearer && /monster/.test(d.cause)).length),
    starveThirst: m(j => dd(j).filter(d => /starv|thirst|dehydr|hunger/.test(d.cause)).length),
    bearerDeaths: m(j => dd(j).filter(d => d.bearer).length) });
}
const cols = Object.keys(rows.find(x => x.n) || {});
console.log(cols.join('\t'));
for (const x of rows) console.log(cols.map(c => x[c] == null ? '-' : x[c]).join('\t'));
if (process.argv[2]) fs.writeFileSync(process.argv[2], JSON.stringify(rows));
