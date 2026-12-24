// node snap2.js <root> <seed> <days csv> : a real playloop run (sim-harness, Columbus), the save blob written at each scholar day
'use strict';
const path = require('path'), fs = require('fs');
const [ROOT, SEED, MARKS] = process.argv.slice(2);
const { loadGame, setupGame, quietLog, runDays } = require(path.join(ROOT, 'scripts/sim-harness.js'));
(async () => {
  const pmod = require(path.join(ROOT, 'scripts/policies/playloop.js')); const policy = pmod.playloop || pmod;
  const { Game: G } = await loadGame({ seed: Number(SEED) });
  await quietLog(() => setupGame(G, 'Columbus, Ohio'));
  const ctx = {}; const w = Object.assign({}, policy); if (policy.setup) { w.setup = policy.setup.bind(policy); w.setup(G, ctx); }
  for (const m of MARKS.split(',').map(Number)) {
    while (G.state.scholar.day < m && !G.over) await quietLog(async () => { await runDays(G, w, { days: 1, ctx }); });
    if (G.over) { console.log('over', G.state.scholar.day); break; }
    G.state.villagerId = G.villagerId;
    const f = `save-${SEED}-d${G.state.scholar.day}.json`;
    fs.writeFileSync(f, JSON.stringify(G.state));
    const ovs = (G.state.otherVillages || []).filter(v => v.id !== 'haven');
    console.log(JSON.stringify({ file: f, day: G.state.scholar.day, known: ovs.filter(v => G.knowsVillage(v)).length, links: G.villageLinks('haven').length, asks: G.havenAsks().length }));
  }
})().catch(e => { console.error(e.stack || e); process.exit(1); });
