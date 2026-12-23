// node midrun.js <root> <seed> <days> <out.json>: a real playloop run to mid-run, its state written as a save blob
'use strict';
const path = require('path'), fs = require('fs');
const [ROOT, SEED, DAYS, OUT] = process.argv.slice(2);
const { loadGame, setupGame, quietLog, runDays } = require(path.join(ROOT, 'scripts/sim-harness.js'));
(async () => {
  const pmod = require(path.join(ROOT, 'scripts/policies/playloop.js'));
  const policy = pmod.playloop || pmod;
  const { Game: G } = await loadGame({ seed: Number(SEED) });
  await quietLog(() => setupGame(G, 'Columbus, Ohio'));
  const ctx = {}; const w = Object.assign({}, policy); if (policy.setup) { w.setup = policy.setup.bind(policy); w.setup(G, ctx); }
  await quietLog(async () => { await runDays(G, w, { days: Number(DAYS), ctx }); });
  if (G.over) throw Error('run over: ' + JSON.stringify(G.state.runEnd));
  G.state.villagerId = G.villagerId;
  const v = G.state.village || {};
  const ovs = (G.state.otherVillages || []).map(o => ({ id: o.id, name: o.name, opinion: Math.round(o.opinion || 0), allies: o.allies }));
  fs.writeFileSync(OUT, JSON.stringify(G.state));
  console.log(JSON.stringify({ day: G.state.scholar.day, bearer: G.villagerId, roster: (v.roster || []).length, ovs, rows: G.havenGatherings ? G.havenGatherings().length : null, allies: (G.mshipState ? G.mshipState().allies : null) }));
})().catch(e => { console.error(e.stack || e); process.exit(1); });
