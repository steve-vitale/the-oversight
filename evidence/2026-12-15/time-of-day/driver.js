// Time of day in the play loop (ledger C4): the playloop bot with and
// without its dusk outings. Env: SEEDS, DAYS, OUT, PL_NODUSK. Writes once,
// on purpose, into this folder.
const path = require('path');
const fs = require('fs');
const R = path.join(__dirname, '..', '..', '..', 'scripts') + '/';
const { runComparison, printTable } = require(R + 'sweep-compare.js');
const { playloop, playloopSummary } = require(R + 'policies/playloop.js');
(async () => {
  const rep = await runComparison({
    label: 'C4 time of day' + (process.env.PL_NODUSK ? ' (no dusk)' : ''),
    seeds: (process.env.SEEDS || '7,42,99,1234,555,777,2026,31337').split(',').map(Number),
    policies: ['playloop'], days: Number(process.env.DAYS || 60),
    extraMetrics: (Game, result) => {
      const s = Game.state.scholar || {}, v = Game.state.village || {};
      const pk = (v.pantry || []).reduce((t, i) => t + (i.kcalEach || 0) * (i.units || 1), 0);
      const base = { pantryKcalEnd: Math.round(pk), bearerHealthEnd: Math.round(s.health || 0), roster: (v.roster || []).length, bearers: (Game.lineage ? Game.lineage().length : 0) };
      let dark = 0;
      for (const r of Object.values(Game.state.places || {})) dark += r.darkVisits || 0;
      base.darkVisits = dark;
      if (result && result.policyId === 'playloop') { const c = playloopSummary(playloop.lastCtx); for (const [k, x] of Object.entries(c)) base[k] = x; }
      return base;
    },
  });
  printTable(rep);
  fs.writeFileSync(process.env.OUT, JSON.stringify(rep, null, 1));
  console.log('wrote', process.env.OUT);
})().catch(e => { console.error(e); process.exit(1); });
