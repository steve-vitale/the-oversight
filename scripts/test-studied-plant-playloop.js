#!/usr/bin/env node
// A plant you have studied but not learned (examine-recognition; knowing
// lane 2026-12-28). The classic grid marked a looked-at, unnamed plant
// ("you've studied this one, it's not just green", examine.js observedPlant)
// and drew a plant-food item a step clearer (plantVisualDepth 1). The play
// loop said only "unfamiliar". Now the place's forage patch says how much of
// its unfamiliar green you have studied, and the pack says it of an item.
// Proves on the real engine:
//   - before: the patch says unfamiliar, no studied; the item no studied;
//   - a real close look (examineCell, the place's Examine) on the green:
//     the patch says studied, the name still unknown; the pack's item from
//     that plant says "studied, not yet named";
//   - a known plant's item never says it.
// Usage: node scripts/test-studied-plant-playloop.js
'use strict';
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');
const { loadGame, setupGame, quietLog } = require(path.join(ROOT, 'scripts', 'sim-harness.js'));
const PH = require(path.join(ROOT, 'scripts', 'lib', 'playloop-html.js'));

let pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; console.log('ok - ' + name); }
  else { fail++; console.log('FAIL - ' + name + (extra ? ' :: ' + extra : '')); }
}

(async () => {
  const { Game: G } = await loadGame({ seed: 64201 });
  await quietLog(() => setupGame(G, 'Columbus, Ohio'));
  const s = G.state.scholar;
  const hx = (G.state.village && G.state.village.px) != null ? G.state.village.px : 4;
  const hy = (G.state.village && G.state.village.py) != null ? G.state.village.py : 4;
  let at = null;
  for (const [dx, dy] of [[0, 1], [1, 0], [-1, 0], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]]) {
    const x = hx + dx, y = hy + dy, t = G.tileAt(x, y);
    if (t && /^(forest|forest_floor|grove|meadow|field)$/.test(t.type) && !(G.isSafeTile && G.isSafeTile(x, y))) { at = { x, y }; break; }
  }
  ok('scene: a wild forage tile beside Haven', !!at);
  G.map.px = at.x; G.map.py = at.y;
  const t = G.playerTile();
  const d = G.genDetail(G.map.px, G.map.py);
  // Prepared: one patch of an unknown green, nobody else here.
  for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) d[y][x] = 'grass';
  t.detailRegrow = {}; t.plantSpecies = {}; t.bushSpecies = {}; t.bushNotes = {};
  const unknown = (G.data.plants || []).find(p => !G.plantKnown(p.id) && p.edibility !== 'avoid' && !(G.greenWarns && G.greenWarns(p.id)));
  const known = (G.data.plants || []).find(p => G.plantKnown(p.id));
  ok('scene: an unknown green and a known one', !!unknown && !!known);
  for (const [x, y] of [[3, 3], [4, 3], [3, 4]]) { d[y][x] = 'plant'; t.plantSpecies[x + ',' + y] = unknown.id; }
  s.mx = 4; s.my = 4; s.animal = null; G.state.village.positions = {};
  const patch = () => (G.fieldChoices() || []).find(c => /^patch:/.test(c.id));
  let p = patch();
  ok('before: the patch says unfamiliar, nothing studied', p && /unfamiliar/.test(p.promise) && !/studied/.test(p.promise), p && p.promise);

  // The pack: an item from that green, and one from a known plant.
  PH.install(G);
  (0, eval)(fs.readFileSync(path.join(ROOT, 'src', 'js', 'playloop-pack.js'), 'utf8'));
  const P = globalThis.Scattering.PlayLoopPack, PL = globalThis.Scattering.PlayLoop;
  const item = { itemId: unknown.id, plantId: unknown.id, name: 'Green leaves', units: 3, kcalEach: 20, kg: 0.05, lump: true };
  const kItem = { itemId: known.id, plantId: known.id, name: known.name, units: 2, kcalEach: 30, kg: 0.05 };
  s.inventory = [item, kItem];
  const packText = () => { P.open(PL.ui); const h = PH.render(G); const L = P.lines(); let out = ''; for (const l of L.filter(x => x.items.length)) out += PH.text(PH.press(G, `[data-pk-line="${l.id}"]`)) + ' || '; P.close(PL.ui); return out; };
  let txt = packText();
  ok('before: the pack says nothing studied', !/studied, not yet named/.test(txt), txt.slice(0, 300));

  // A real close look at the green.
  await quietLog(() => G.examineCell(3, 3));
  ok('scene: the green is observed, still not known', globalThis.Scattering.Examine.observedPlant(unknown.id) && !G.plantKnown(unknown.id));
  p = patch();
  ok('after: the patch says its unfamiliar green is studied', p && /unfamiliar, studied/.test(p.promise) && !p.promise.toLowerCase().includes(String(unknown.name).toLowerCase()), p && p.promise);
  txt = packText();
  ok('after: the pack says the item is studied, not yet named', /studied, not yet named/.test(txt), txt.slice(0, 400));
  ok('a known plant\'s item never says it', (txt.match(/studied, not yet named/g) || []).length === 1, txt.slice(0, 400));
  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
