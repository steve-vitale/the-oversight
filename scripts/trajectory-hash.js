'use strict';
// Behaviour-neutral refactor proof (docs/STREAMLINING.md "Proof"): play the
// competent policy for N days on one seed, env flags as the browser has them,
// and print a sha256 of the whole game state every 10 days and at the end.
// Run it before and after a change on seeds 7, 42 and 99; identical lines
// mean the change did not move the run.
//
// state.pacing is excluded: it is wall-clock play-time telemetry
// (performance.now, game.js endDay), never read by game logic, and differs
// run to run. Everything else in the state is deterministic under the
// seeded harness (checked: two runs of seed 7 hash identically).
//
//   node scripts/trajectory-hash.js <seed> [days=30]
// Prints one JSON line. Writes nothing.
const crypto = require('crypto');
const { loadGame, setupGame, runDays, quietLog } = require('./sim-harness');
const { competent } = require('./policies/competent');

const hash = st => crypto.createHash('sha256')
  .update(JSON.stringify(st, (k, v) => (k === 'pacing' ? undefined : v))).digest('hex').slice(0, 16);

(async () => {
  const seed = Number(process.argv[2] || 7), days = Number(process.argv[3] || 30);
  const { Game } = await loadGame({ seed, mode: 'trajectory-hash' });
  await setupGame(Game);
  const marks = [];
  const pol = Object.assign({}, competent, {
    id: 'trajectory-hash',
    daily(G, ctx) {
      const r = competent.daily(G, ctx);
      const d = G.state.scholar.day;
      if (d % 10 === 0) marks.push(d + ':' + hash(G.state));
      return r;
    },
  });
  let r;
  await quietLog(async () => { r = await runDays(Game, pol, { days }); });
  console.log(JSON.stringify({ seed, days: r && r.days, marks, fin: hash(Game.state) }));
})().catch(e => { console.error(e); process.exitCode = 1; });
