const path = require('path');
const root = process.argv[2], seed = +process.argv[3], pol = process.argv[4] || 'reference';
const { runComparison, POLICY_REGISTRY } = require(path.join(root, 'scripts/sweep-compare'));
const P = POLICY_REGISTRY[pol]; const s0 = P.setup;
P.setup = function (G) {
  const log = []; G.__famLog = log;
  const oUp = G.titanMusterUpkeep || (G._titanTest && G._titanTest.titanMusterUpkeep);
  const oEnd = G.endDay.bind(G);
  G.endDay = function () {
    const v = G.state.village || {}; const t = G.state.titans || {};
    const ms = Object.fromEntries(Object.entries(t.musters || {}).filter(([k, m]) => m).map(([k, m]) => [k, (m.allies || []).length + '+' + (m.haven || []).length]));
    log.push([G.state.scholar.day, Math.round(v.pantryKcal || 0), (v.roster || []).length, JSON.stringify(ms)].join(' '));
    return oEnd.apply(G, arguments);
  };
  return s0 ? s0.apply(this, arguments) : undefined;
};
(async () => {
  const rep = await runComparison({ label: 'diag', seeds: [seed], policies: [pol], days: 150, extraMetrics: (G) => ({ log: (G.__famLog || []).slice(-25) }) });
  const r = rep.runs[0];
  console.log(JSON.stringify({ seed, log: r.extra && r.extra.log }));
})();
