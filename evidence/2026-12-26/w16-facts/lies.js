'use strict';
// node lies.js <root> <seed> <policy> <days>: every false trade told, to show the two codes really differ in play. Read only.
const path = require('path'); const [root, seedS, pol, daysS] = process.argv.slice(2); process.chdir(root);
const { loadGame, setupGame, runDays, quietLog } = require(path.join(root, 'scripts/sim-harness'));
const policy = require(path.join(root, 'scripts/policies', pol))[pol];
(async () => { const { Game: G } = await loadGame({ seed: +seedS, mode: 'hauls', landing: 'varied', fullTelemetry: false }); const L = [];
  const o = G.makeLie; G.makeLie = function () { const r = o.apply(this, arguments); if (r && arguments[1] === 'occupation') L.push(r.truth + ' said ' + r.told); return r; };
  await quietLog(async () => { await setupGame(G); await runDays(G, { ...policy }, { days: +daysS }); });
  console.log(path.basename(root), seedS, pol, G.state.scholar.day, JSON.stringify(L)); process.exit(0);
})().catch(e => { console.error(e.stack); process.exit(1); });
