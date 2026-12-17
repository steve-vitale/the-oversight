const path = require('path'); const ROOT = process.env.ROOT;
const { loadGame, setupGame, quietLog, runDays } = require(path.join(ROOT, 'scripts/sim-harness.js'));
const pol = require(path.join(ROOT, 'scripts/policies/capable.js')); const policy = pol.capable || pol;
(async () => { const tally = {};
  for (const seed of String(process.env.SEEDS).split(',').map(Number)) {
    const { Game: G } = await loadGame({ seed }); await quietLog(() => setupGame(G, 'Columbus, Ohio'));
    const w = Object.assign({}, policy, { daily(Gm, ctx) { const r = policy.daily ? policy.daily.call(policy, Gm, ctx) : undefined; const d = Gm.state.scholar.day; const v = Gm.state.village;
      if (d % 10 === 0 && d <= 80) { const t = tally[d] = tally[d] || { n: 0, tasks: {}, prod: 0 }; t.n++;
        for (const id of v.roster || []) { const a = (v.assignments || {})[id]; const k = a && a.task || 'none'; t.tasks[k] = (t.tasks[k] || 0) + 1; }
        for (const id of v.roster || []) t.prod += ((v.contribLog || {})[id] || {}).produced || 0; }
      return r; } });
    if (policy.setup) w.setup = policy.setup.bind(policy);
    await quietLog(() => runDays(G, w, { days: 80, ctx: {} }));
  }
  for (const [d, t] of Object.entries(tally)) console.log(d, 'runs', t.n, 'prod/run', Math.round(t.prod / t.n), JSON.stringify(Object.fromEntries(Object.entries(t.tasks).map(([k, n]) => [k, +(n / t.n).toFixed(1)]))));
})();
