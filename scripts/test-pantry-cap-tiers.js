#!/usr/bin/env node
// test-pantry-cap-tiers.js: each bins tier multiplies Haven's own pantry cap
// once (w9 2026-12-18, from w14's broken-build search: the bins wrote
// pantryCapKcal() x 1.5, and pantryCapKcal() already held the Longhouse
// x1.25, so each tier grew x1.875 and compounded: 120k, 150k, 281k, 527k,
// 989k, 1.85M on seed 9401). On the real engine, with the Longhouse up:
// 1. the bins built by Haven's hands (foodStore.js storageBuildWork) and
// 2. the bins you build yourself (food.js expandStorage)
// both leave the cap at 120,000 x 1.5^tier x 1.25, tier after tier.
// Failing control: the old rule (x1.5 of the cap with the Longhouse in it)
// gives a different cap from the second tier on. Mutant: pantry-bins-
// compound-longhouse in scripts/mutants.json.
// Usage: node scripts/test-pantry-cap-tiers.js [seed]
'use strict';
const path = require('path');
const { loadGame, setupGame, quietLog } = require(path.join(__dirname, 'sim-harness.js'));
let pass = 0, fail = 0;
const ok = (name, cond, extra) => { if (cond) { pass++; console.log('ok - ' + name); } else { fail++; console.log('FAIL - ' + name + (extra ? ' :: ' + extra : '')); } };

(async () => {
  const seed = Number(process.argv[2]) || 9401;
  const { Game: G } = await loadGame({ seed });
  await quietLog(() => setupGame(G, 'Columbus, Ohio'));
  G.say = () => {};
  const v = G.state.village, s = G.state.scholar;
  const want = n => Math.round(Math.round(120000 * Math.pow(1.5, n)) * 1.25);
  const fresh = () => { v.havenTier = 1; v.storageTier = 0; v.pantryCapKcal = 120000; delete v.storageBuild; };
  // 1. Haven's hands.
  fresh();
  ok('with the Longhouse up the cap is 120,000 x 1.25', G.pantryCapKcal() === want(0), String(G.pantryCapKcal()));
  const caps = [G.pantryCapKcal()];
  const hands = (v.roster || []).find(id => id !== G.villagerId);
  for (let n = 1; n <= 4; n++) {
    v.storageBuild = { tier: n - 1, need: 1, done: 0, startDay: s.day, hands: {} };
    G.storageBuildWork(hands);
    caps.push(G.pantryCapKcal());
  }
  ok('each tier Haven\'s hands build multiplies the cap by 1.5 once, never the Longhouse again', caps.every((c, n) => c === want(n)), JSON.stringify({ caps, want: caps.map((c, n) => want(n)) }));
  // the old rule, for the record: what it would have written
  let old = 120000; const oldCaps = [Math.round(old * 1.25)];
  for (let n = 1; n <= 4; n++) { old = Math.round(Math.round(old * 1.25) * 1.5); oldCaps.push(Math.round(old * 1.25)); }
  ok('failing control: the old rule (x1.5 of the cap with the Longhouse in it) differs from tier 2 on', oldCaps[2] !== want(2) && oldCaps[4] > want(4) * 1.5, JSON.stringify(oldCaps));
  // 2. Your own hands.
  fresh();
  G.map.px = v.px ?? 4; G.map.py = v.py ?? 4;
  const mine = [G.pantryCapKcal()];
  for (let n = 1; n <= 3; n++) {
    s.inventory = (s.inventory || []).filter(i => !i.material);
    for (const m of ['branch', 'stone', 'vine']) s.inventory.push({ material: m, units: 99, name: m, kcalEach: 0, spoilDay: 9999, kg: 0.1 });
    G.expandStorage();
    mine.push(G.pantryCapKcal());
  }
  ok('each tier you build yourself does the same', mine.every((c, n) => c === want(n)) && v.storageTier === 3, JSON.stringify({ mine, tier: v.storageTier }));
  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
