// Field depth in the play loop: the playloop bot with and without the
// place scene's field choices (PL_NOFIELD=1 takes the old Hunt/Forage/Fish
// rows). Env: SEEDS, DAYS, OUT, PL_NOFIELD. Writes once, on purpose, into
// this folder. Same shape as evidence/2026-12-15/time-of-day/driver.js.
const path = require('path');
const fs = require('fs');
const R = path.join(__dirname, '..', '..', '..', 'scripts') + '/';
const { runComparison, printTable } = require(R + 'sweep-compare.js');
const { playloop, playloopSummary } = require(R + 'policies/playloop.js');
(async () => {
  const rep = await runComparison({
    label: 'field depth' + (process.env.PL_NOFIELD ? ' (old rows)' : ' (field choices)'),
    seeds: (process.env.SEEDS || '101,202,303,404,505,606,707,808,909,1010,1111,1212,1313,1414,1515,1616').split(',').map(Number),
    policies: ['playloop'], days: Number(process.env.DAYS || 60),
    extraMetrics: (Game, result) => {
      const s = Game.state.scholar || {}, v = Game.state.village || {};
      const pk = (v.pantry || []).reduce((t, i) => t + (i.kcalEach || 0) * (i.units || 1), 0);
      const base = { pantryKcalEnd: Math.round(pk), bearerHealthEnd: Math.round(s.health || 0), roster: (v.roster || []).length, bearers: (Game.lineage ? Game.lineage().length : 0) };
      if (result && result.policyId === 'playloop') { const c = playloopSummary(playloop.lastCtx); for (const [k, x] of Object.entries(c)) base[k] = x; }
      return base;
    },
  });
  printTable(rep);
  fs.writeFileSync(process.env.OUT, JSON.stringify(rep, null, 1));
  console.log('wrote', process.env.OUT);
})().catch(e => { console.error(e); process.exit(1); });
