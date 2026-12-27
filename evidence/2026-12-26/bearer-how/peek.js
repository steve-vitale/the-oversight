// Agent tool: after a capable run, print the bearer's gifts' use tallies (read only).
const path = require('path'); const root = process.argv[2];
const H = require(path.join(root, 'scripts/sim-harness.js'));
(async () => {
  const L = await H.loadGame({ seed: 79721 }); const G = L.Game || L.game || L;
  await H.setupGame(G);
  const pol = require(path.join(root, 'scripts/policies/capable.js')).capable;
  await H.runDays(G, pol, { days: 40 });
  const s = G.state.scholar;
  console.log(JSON.stringify((s.abilities || []).concat(s.backgroundAbilities || []).map(a => [a.id, a.level, a.how || null])));
})().catch(e => { console.error(e); process.exit(1); });
