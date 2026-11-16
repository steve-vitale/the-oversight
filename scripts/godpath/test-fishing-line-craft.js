'use strict';
// A FISHING LINE YOU CAN MAKE (2026-11-16). The whole-game reference bot
// found fishing unreachable: fishing_line was an item with no recipe, so
// only starting kits and trades held one. Proven through the live runtime:
// - every new run has SEEN a line (recipe L1): a blind, risky try;
// - 2 fiber + 1 stone craft the real fishing_line item (itemId), which
//   opens fish();
// - a successful blind craft teaches L2 (the hands learn).
// Failing control: without the recipe the same materials make nothing and
// fish() still refuses.
const K = require('./lib'), T = K.reporter('fishing-line-craft');

(async () => {
  const G = await K.load({ seed: 20261116, narration: true });
  K.newRun(G);
  const s = G.state.scholar;
  const quiet = (fn) => { const w = console.warn; console.warn = () => {}; try { return fn(); } finally { console.warn = w; } };
  const give = () => { const s = G.state.scholar;
    s.inventory.push({ material: 'fiber', units: 2, name: 'Plant fiber', kcalEach: 0, spoilDay: 9999, kg: 0.1 });
    s.inventory.push({ material: 'stone', units: 1, name: 'Stone', kcalEach: 0, spoilDay: 9999, kg: 0.3 });
  };
  s.inventory = s.inventory.filter(i => i.itemId !== 'fishing_line');

  T.section('seen, not known');
  T.ok('the recipe exists and makes durable gear', !!(G.data.recipes.find(r => r.id === 'fishing_line') || {}).durable);
  T.ok('a new run has seen a line (L1)', ((G.state.codex.recipes || {}).fishing_line || {}).level === 1);
  T.ok('no line, no fishing', quiet(() => G.fish()) === null);

  T.section('craft it');
  let made = false, tries = 0;
  while (!made && tries < 20) { tries++; give(); quiet(() => G.craft('fishing_line')); made = G.hasItem('fishing_line'); }
  T.ok('fiber and stone make a real fishing line', made, `tries ${tries}`);
  T.ok('the crafted line is the real item (itemId)', s.inventory.some(i => i.itemId === 'fishing_line'));
  T.ok('a successful blind craft teaches L2', ((G.state.codex.recipes || {}).fishing_line || {}).level >= 2);
  T.ok('the line opens fishing (fish() runs)', quiet(() => G.fish()) !== null);

  T.section('failing control: no recipe');
  K.newRun(G);
  const s2 = G.state.scholar;
  s2.inventory = s2.inventory.filter(i => i.itemId !== 'fishing_line');
  const keep = G.data.recipes;
  G.data.recipes = keep.filter(r => r.id !== 'fishing_line');
  for (let i = 0; i < 5; i++) { give(); quiet(() => G.craft('fishing_line')); }
  T.ok('without the recipe the materials make nothing', !G.hasItem('fishing_line'));
  T.ok('and fishing still refuses', quiet(() => G.fish()) === null);
  const kept = G.state.scholar.inventory.filter(i => i.material === 'fiber' && i.units > 0).length > 0;
  T.ok('control is live: the materials reached the pack and stayed unused', kept);
  G.data.recipes = keep;

  T.done();
})().catch(e => { console.error('HARNESS ERROR:', e); process.exit(2); });
