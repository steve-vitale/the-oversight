#!/usr/bin/env node
// test-player-craft-tally.js: the player's craft holds by the same cause
// tally as a villager's bench (villager-learning.js villagerCraftSucceeds;
// Lead 2026-12-22 (a): the odds unchanged, the first attempt paying at 0.5
// or more; Steve 2026-12-17 "very few things dice-driven", 2026-10-14
// "Villagers and players should get the same XP, when in doubt we treat
// them the same way"). Blind tries say nothing of the tally.
// Usage: node scripts/test-player-craft-tally.js [seed]
'use strict';
const { loadGame, setupGame, quietLog } = require('./sim-harness.js');
const seed = Number(process.argv[2] || 9401);
let pass = 0, fail = 0;
const check = (name, ok, info) => { if (ok) pass++; else fail++; console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}${ok || info == null ? '' : ' — ' + info}`); };
(async () => {
  const { Game: G } = await loadGame({ seed });
  await quietLog(() => setupGame(G, 'Columbus, Ohio'));
  const said = [];
  G.say = (l) => { said.push(String(l)); };
  const s = G.state.scholar;
  // cook_spit takes one stick: no stone, vine or fiber, so no knapping or
  // cordage hands lift it; blind (L1) 0.35, known (L2) 0.85.
  const rid = 'cook_spit';
  const codex = G.state.codex; codex.recipes = codex.recipes || {};
  const ksk = codex.skills || {};
  for (const k of Object.keys(ksk)) if (k === 'steady_hands') delete ksk[k];
  G.state.scholar.abilities = (G.state.scholar.abilities || []).filter(a => (a && (a.id || a)) !== 'still_hands');
  const rate = G.modTarget('craft.success', 0.35);
  check('control: nothing lifts the blind odds for this test', Math.abs(rate - 0.35) < 1e-9, rate);
  // The coin is pinned high (0.99): the old roll would fail every try, so
  // whatever holds, the tally held it (the failing control is the old code).
  const tries = (n, lvl) => {
    let ok = 0;
    const mr = Math.random;
    Math.random = () => 0.99;
    try {
      for (let i = 0; i < n; i++) {
        codex.recipes[rid] = { level: lvl };
        s.inventory.push({ material: 'stick', name: 'Stick', units: 1, kg: 0.2 });
        s.ticks = 0;
        const before = s.inventory.filter(x => x.itemId === rid || x.id === rid).length + (s.tools || []).filter(x => (x.id || x.itemId) === rid).length;
        const r = G.craft(rid);
        if (r) ok++;
        void before;
      }
    } finally { Math.random = mr; }
    return { ok };
  };
  said.length = 0;
  const blind = tries(20, 1);
  check('blind (L1), the coin pinned against it: 7 of 20 still hold, the old 0.35 share', blind.ok === 7, blind.ok);
  check('the blind card promises nothing about the tally', !said.some(l => /tally|practice|closer|next time|next one/i.test(l)), said.find(l => /tally|practice|closer/i.test(l)));
  check('a failed attempt leaves its practice in the tally', ((((G.state.causeTally || {}).craft) || {})['p:' + rid] || 0) > 0);
  delete (((G.state.causeTally || {}).craft) || {})['p:' + rid];
  const known = tries(20, 2);
  check('materials known (L2): 17 of 20 hold, the old 0.85', known.ok === 17, known.ok);
  delete (((G.state.causeTally || {}).craft) || {})['p:' + rid];
  const first = tries(1, 2);
  check('the first known attempt pays (the tally starts half full, 0.5 + 0.85)', first.ok === 1);
  console.log(`\nplayer-craft-tally: ${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})();
