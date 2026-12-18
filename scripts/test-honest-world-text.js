#!/usr/bin/env node
// Text that says what the world did (review 2026-12-17,
// evidence/2026-12-17/sense-review #17). Proves on the real engine:
//   the hushwolf event's "New monster" line comes with a real pack set down
//   two or three places from Haven, and without a free place it says no new
//   monster; the storm's lines claim no food that is never taken; titan
//   lairs are placed east of Haven whatever place the bearer stands on, and
//   the scouts say where in words (name, distance, direction from Haven),
//   never map coordinates or an internal id; day one has a sky.
// Usage: node scripts/test-honest-world-text.js [seed]
const path = require('path');
const ROOT = path.join(__dirname, '..');
const { loadGame, setupGame, quietLog } = require(path.join(ROOT, 'scripts', 'sim-harness.js'));
const { captureSays } = require(path.join(ROOT, 'scripts', 'godpath', 'lib.js'));

let pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; console.log('ok - ' + name); }
  else { fail++; console.log('FAIL - ' + name + (extra ? ' :: ' + extra : '')); }
}
const seed = Number(process.argv.slice(2).find(a => /^\d+$/.test(a))) || 7;

(async () => {
  const { Game: G } = await loadGame({ seed });
  await quietLog(() => setupGame(G, 'Columbus, Ohio'));
  const s = G.state.scholar, v = G.state.village;
  const hx = v.px != null ? v.px : 4, hy = v.py != null ? v.py : 4;

  // ---- day one's sky ----
  const tbl = (G.season(1) || {}).weather || {};
  ok('day one has a sky, from the landing season', typeof G.state.weather === 'string' && Object.keys(tbl).includes(G.state.weather), String(G.state.weather));

  // ---- the hushwolf pack ----
  const clearAll = () => { for (const m of G.worldMonsters().slice()) G.removeWorldMonster(m); s.monster = null; };
  clearAll();
  let said = captureSays(G);
  const mon = G.evHushwolfPack({ id: 'hushwolf_pack' });
  said.restore();
  const hw = G.worldMonsters().filter(m => m.id === 'hushwolf');
  const d = mon ? Math.abs(mon.tx - hx) + Math.abs(mon.ty - hy) : -1;
  ok('the howls are a real pack, two or three places from Haven', hw.length === 1 && mon === hw[0] && d >= 2 && d <= 3, JSON.stringify({ n: hw.length, d }));
  ok('and the line says a new monster only then', said.some(l => /New monster: hushwolf/.test(l)));
  // No free place: every candidate taken.
  clearAll();
  const filler = (G.data.monsters || []).find(m => m.id === 'algorithm');
  for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) {
    const dd = Math.abs(x - hx) + Math.abs(y - hy);
    if (dd >= 2 && dd <= 3 && !G.isSafeTile(x, y)) G.spawnWorldMonster(filler, x, y, {});
  }
  said = captureSays(G);
  const mon2 = G.evHushwolfPack({ id: 'hushwolf_pack' });
  said.restore();
  ok('no free place: no pack, and no claim of one', !mon2 && !G.worldMonsters().some(m => m.id === 'hushwolf') && !said.some(l => /New monster/.test(l)));
  clearAll();

  // ---- the storm ----
  said = captureSays(G);
  G.evStormFront({ id: 'storm_front' });
  G.map.px = hx; G.map.py = hy; s.insideHaven = true;
  const k0 = s.kcal;
  G.resolveStormFront();
  said.restore();
  ok('the storm claims no food it never takes', !said.some(l => /kcal you.ll never see|400.800 kcal/.test(l)) && s.kcal === k0, JSON.stringify(said.filter(l => /kcal/.test(l))));

  // ---- titan lairs ----
  const place = (px, py) => {
    clearAll();
    G.map.px = px; G.map.py = py;
    G.state.titans = G.state.titans || {};
    const st = G.titanPlacementTile(3);
    return st;
  };
  const a = place(0, 0), b = place(8, 8);
  ok('a lair is placed from Haven, not from where the bearer stands', a && b && a.x === b.x && a.y === b.y, JSON.stringify({ a, b }));
  const w = G.titanSiteWords(a.x, a.y);
  ok('where it is, said in words from Haven', /of Haven$/.test(w) && !/\d+,\d+/.test(w), w);
  // An out-of-map piece repaired: the scouts' line names it and where.
  clearAll();
  G.map.px = hx; G.map.py = hy;
  G.state.titans = { omens: { finale: { stage: 2 } }, musters: {}, slain: {}, campaigns: { finale: { started: true, crew: true } } };
  const broken = { id: 'finale_opening', tx: 15, ty: 3, hp: 100, maxHp: 100, titan: true };
  G.state.worldMonsters.push(broken);
  said = captureSays(G);
  G.titanSelfActions();
  said.restore();
  const line = said.find(l => /Scouts correct/.test(l)) || '';
  ok('the repair line says where in words, no id, no coordinates', line && line.includes(G.titanSiteWords(broken.tx, broken.ty)) && !/finale_opening|finale opening|tile \d/.test(line), line);

  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
