// cmp: the cast-time 16, baseline against candidate, per bot: resident-days, lost Havens, the garden's kcal per person-day (agg7's units).
const fs = require('fs'), cp = require('child_process'), R = 'D:/owtmp/w8/ct16';
const read = d => fs.readdirSync(d).filter(x => x.endsWith('.json')).map(f => JSON.parse(fs.readFileSync(d + '/' + f, 'utf8')));
const res = {};
for (const root of ['base', 'cand']) {
  const runs = read(R + '/out-' + root), agg = JSON.parse(cp.execFileSync('node', ['D:/owtmp/w8/gp7/agg7.js', R + '/out-' + root]).toString());
  for (const p of ['playloop', 'capable-answers']) {
    const X = runs.filter(o => o.policy === p), a = agg[p] || {};
    const lost = X.filter(o => o.villageLost || o.communityLost || (o.runEnd && o.runEnd.why)).map(o => o.seed + ':' + ((o.runEnd && (o.runEnd.why || o.runEnd.reason)) || (o.villageLost ? 'village-lost' : 'community-lost')));
    (res[p] = res[p] || {})[root] = {
      runs: X.length, residentDays: X.reduce((t, o) => t + (o.residentDays || 0), 0), alive: X.reduce((t, o) => t + (o.alive || 0), 0),
      humanDeaths: X.reduce((t, o) => t + (o.humanDeaths || 0), 0), lostHavens: lost.length, lost,
      garden: a.kcalPerPersonDay, gardenKcal: a.kcal, harvests: a.harvests, npcCasts: a.casts && a.casts.npc.n, playerCasts: a.casts && a.casts.player.n,
      heldPartsEst: a.casts ? Math.floor(a.casts.npc.n * 16 / 128) : null, personDays: a.personDays, runsWithBed: a.runsWithBed, perRunStrict: a.perRunStrict };
  }
}
console.log(JSON.stringify(res, null, 1));
