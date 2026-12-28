// C4 screening: the playloop bot over 16 matched seeds; meetings by day part
// and kind, hunt yield by day part. Usage: node driver.js <repo-root> <out.json>
const path = require('path'), fs = require('fs');
const R = path.join(process.argv[2], 'scripts') + '/';
const { runComparison, printTable } = require(R + 'sweep-compare.js');
const { playloop, playloopSummary } = require(R + 'policies/playloop.js');
(async () => {
  const rep = await runComparison({
    label: 'C4 time of day screening (knowing lane)',
    seeds: (process.env.SEEDS || '9201,9202,9203,9204,9205,9206,9207,9208,9209,9210,9211,9212,9213,9214,9215,9216').split(',').map(Number),
    policies: ['playloop'], days: Number(process.env.DAYS || 60),
    extraMetrics: (Game, result) => {
      const s = Game.state.scholar || {}, v = Game.state.village || {};
      const pk = (v.pantry || []).reduce((t, i) => t + (i.kcalEach || 0) * (i.units || 1), 0);
      const base = { pantryKcalEnd: Math.round(pk), roster: (v.roster || []).length };
      let dark = 0;
      for (const r of Object.values(Game.state.places || {})) dark += r.darkVisits || 0;
      base.darkVisits = dark;
      if (result && result.policyId === 'playloop') { const c = playloopSummary(playloop.lastCtx); for (const [k, x] of Object.entries(c)) base[k] = x; }
      return base;
    },
  });
  printTable(rep);
  fs.writeFileSync(process.argv[3], JSON.stringify(rep, null, 1));
  console.log('wrote', process.argv[3]);
})().catch(e => { console.error(e); process.exit(1); });
