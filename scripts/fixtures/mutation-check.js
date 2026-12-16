#!/usr/bin/env node
// Fixture for scripts/test-mutation-harness.js: a check that loads the game
// through the shared harness and asserts two facts the mutants there break.
'use strict';
const { loadGame } = require('../sim-harness.js');
(async () => {
  const { Game: G } = await loadGame({ seed: 7 });
  const cap = G.data.gardening.capacityByTier[0];
  const thumb = (G.data.abilities || []).find(a => a.id === 'green_thumb');
  const ok = cap === 2 && thumb && typeof G.gardenCapacity === 'function';
  console.log(ok ? 'fixture ok' : 'fixture FAIL cap=' + cap);
  process.exit(ok ? 0 : 1);
})().catch(e => { console.error(e); process.exit(1); });
