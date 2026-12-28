#!/usr/bin/env node
// test-stash-takes-play.js (C8, world lane 2026-12-28): the classic stash's
// and caches' Take buttons in the play loop. Haven's stash lists what it holds
// to take (storage.js stashRows, read by the play loop's pack, which calls
// takeMaterial/takeTool/takeWeapon/takeArmor/takeMedicine); at your own buried
// stash the place draws one thing without digging it all up (fieldStores.js
// 'draw', storage.js takeFromCache). Real game (sim-harness).
// PREPARED: deposits made through the stash's own donate calls; a stash buried
// through buryCache on a wild tile.
// Usage: node scripts/test-stash-takes-play.js [seed]
'use strict';
const path = require('path');
const { loadGame, setupGame, quietLog } = require(path.join(__dirname, 'sim-harness.js'));
let pass = 0, fail = 0;
const ok = (name, cond, extra) => { if (cond) { pass++; console.log('ok - ' + name); } else { fail++; console.log('FAIL - ' + name + (extra ? ' :: ' + extra : '')); } };

(async () => {
  const { Game: G } = await loadGame({ seed: Number(process.argv[2]) || 7 });
  await quietLog(() => setupGame(G, 'Columbus, Ohio'));
  const s = G.state.scholar, st = G.stashState();
  for (const k of Object.keys(st.materials)) st.materials[k] = 0;
  st.tools = []; st.weapons = []; st.armor = []; st.medicine = [];
  ok('control: an empty stash lists nothing', G.stashRows().length === 0, JSON.stringify(G.stashRows()));
  G.addMaterial('wood', 7); await quietLog(() => G.donateMaterial('wood', 7));
  st.medicine.push({ itemId: 'bandage', name: 'Bandage', units: 1, doses: 0 });
  const rows = G.stashRows();
  const wood = rows.find(r => r.kind === 'mat' && r.id === 'wood');
  ok('a deposit is listed by its own name and count', !!wood && wood.n === 7 && /wood/i.test(wood.name), JSON.stringify(rows));
  ok('control: an empty bottle is not offered', !rows.some(r => r.kind === 'medicine'), JSON.stringify(rows));
  const had = G.materialCount('wood');
  await quietLog(() => G.takeMaterial(wood.id, 5));
  ok('the row\'s take moves five into the pack', G.materialCount('wood') === had + 5 && G.stashRows().find(r => r.id === 'wood').n === 2, JSON.stringify({ had, now: G.materialCount('wood') }));

  // ---- a buried stash ----
  let P = null; for (let y = 0; y < G.map.tiles.length && !P; y++) for (let x = 0; x < G.map.tiles[y].length && !P; x++) if (G.isWildTile(x, y)) P = { x, y };
  G.map.px = P.x; G.map.py = P.y; s.insideHaven = false; G.state.journey = null;
  s.inventory = [{ id: 'dried_meat', name: 'Dried meat', units: 4, kcalEach: 300, kg: 0.1 }];
  const buried = await quietLog(() => G.fieldStoreDo('bury:food:0:4'));
  const cache = (G.playerCaches() || []).find(c => c.node && c.node.x === P.x && c.node.y === P.y);
  ok('fixture: a stash buried here', buried.ok !== false && !!cache, JSON.stringify({ buried, caches: G.playerCaches() }));
  const draw = G.fieldStoreActions().find(a => /^draw:/.test(a.id));
  ok('standing on it, the place offers drawing one thing', !!draw && /Take one dried meat from it/.test(draw.label) && /4 buried here/.test(draw.sub), JSON.stringify(G.fieldStoreActions().map(a => a.id + ' ' + a.label)));
  const r = await quietLog(() => G.fieldStoreDo(draw.id));
  const packN = (s.inventory.find(i => i.name === 'Dried meat') || {}).units || 0;
  ok('drawing takes one from the stash into the pack, the rest stays buried', r.ok && packN === 1 && cache.items[0].units === 3 && G.playerCaches().includes(cache), JSON.stringify({ r, packN, left: cache.items[0].units }));
  G.map.px = (P.x + 3) % G.map.tiles[0].length;
  ok('control: away from it there is nothing to draw', !G.fieldStoreActions().some(a => /^draw:/.test(a.id)));
  const away = await quietLog(() => G.fieldStoreDo(draw.id));
  ok('control: a draw from elsewhere is refused (takeFromCache\'s own place gate)', !away.ok && cache.items[0].units === 3);

  console.log(`\ntest-stash-takes-play: ${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
