#!/usr/bin/env node
// A patch whose nearest side is walled off (w9 2026-12-25, the lead).
// The trace that found it: on seed 77223's Creekside grove a badger lived
// on the tile every visit, areaPrepare took the patch's nearest open side
// by straight line, found no path to it behind a band of trees, and the
// bearer read "Something cuts the work short" on lush ground every time,
// with nothing recorded, so the ranking sent them back.
// Proves:
//  1. with an animal on the place, the bearer walks the long way round to
//     an open side of the patch, at its real steps (one tick each);
//  2. a patch with no open side reached from here: areaPrepare refuses, it
//     costs no time and no food, and the bearer's own place record keeps
//     "no way from the side they came in" (state.places noWay, with the
//     tile they came from);
//  3. never as place lore: no forage account, empty or not, is added;
//  4. the stay's line says so ("No way through to the green from this
//     side."), not "Something cuts the work short";
//  5. the dawn ranking weighs that ground down on a route in by the same
//     side and flags the plan (the row's word), and not on another side;
//  6. reaching a patch there clears it.
// Usage: node scripts/test-patch-reach.js [seed]
'use strict';
const path = require('path');
const ROOT = path.join(__dirname, '..');
const { loadGame, setupGame, quietLog } = require(path.join(ROOT, 'scripts', 'sim-harness.js'));

let passed = 0, failed = 0;
function check(name, ok, extra) {
  if (ok) { passed++; console.log('ok - ' + name); }
  else { failed++; console.log('not ok - ' + name + (extra ? ' :: ' + extra : '')); }
}
const cheb = (a, b, c, d) => Math.max(Math.abs(a - c), Math.abs(b - d));

// The grove's own grid (seed 77223, tile 4,5), # cells block: the patch at
// (2,5) has its nearest side (3,4) shut behind trees; (1,5), (1,6), (2,6)
// and (3,6) are open around the south.
const GRID = [
  'tree grass dirt dirt grass plant dirt dirt grass',
  'grass dirt dirt grass plant grass bigtree bigtree bush',
  'grass grass dirt grass tree tree bigtree bigtree tree',
  'tree bush grass grass tree bush grass tree plant',
  'dirt tree tree bush grass tree tree dirt bush',
  'dirt grass plant tree dirt bush tree dirt tree',
  'plant dirt grass bush bigtree bigtree tree dirt tree',
  'plant tree dirt grass bigtree bigtree grass dirt grass',
  'tree grass dirt dirt bush bush plant grass dirt',
].map(r => r.split(' '));

(async () => {
  const seed = Number(process.argv[2]) || 7;
  const { Game: G } = await loadGame({ seed });
  await quietLog(() => setupGame(G, 'Columbus, Ohio'));
  const s = G.state.scholar;
  const hx = (G.state.village && G.state.village.px) != null ? G.state.village.px : 4;
  const hy = (G.state.village && G.state.village.py) != null ? G.state.village.py : 4;
  // A wild forage tile beside Haven, known, to stand on.
  let at = null;
  for (const [dx, dy] of [[0, 1], [1, 0], [-1, 0], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]]) {
    const x = hx + dx, y = hy + dy, t = G.tileAt(x, y);
    if (t && /^(forest|forest_floor|grove|meadow|field)$/.test(t.type) && !(G.isSafeTile && G.isSafeTile(x, y))) { at = { x, y }; break; }
  }
  check('a wild forage tile beside Haven to stand on', !!at);
  if (!at) { console.log(`\n${passed} passed, ${failed} failed`); process.exit(1); }
  for (let y = 0; y < G.map.tiles.length; y++) for (let x = 0; x < G.map.tiles[y].length; x++) G.tileAt(x, y).revealed = true;
  G.map.px = at.x; G.map.py = at.y;
  const t = G.playerTile();
  const detail = G.genDetail(G.map.px, G.map.py);
  function ground(grid) {
    for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) detail[y][x] = grid[y][x];
    t.detailRegrow = {}; t.plantSpecies = {}; t.bushSpecies = {}; t.bushNotes = {};
  }
  function badger(px, py) {
    s.mx = px; s.my = py; s.kcal = 2400; s.health = 100; s.hydration = 100; s.inventory = []; s.tools = []; s.equipped = {};
    const cfg = G.encPreyCfg('eurasian_badger');
    s.animal = { id: 'eurasian_badger', mx: 0, my: 8, aware: 0, hunger: 20, stamina: cfg.stamina, pstate: 'graze', edgeTurns: 0, wild: true, lastPX: px, lastPY: py, apprDist: cheb(0, 8, px, py) };
  }
  const key = at.x + ',' + at.y;
  const gains = () => JSON.stringify((G.state.placeGains || {})[key] || []);
  const rec = () => (G.state.places || {})[key] || {};
  // As if the journey came in from Haven (the record's "from").
  G.state.journey = { kind: 'forage', target: { x: at.x, y: at.y }, path: [{ x: at.x, y: at.y }], at: 1, day: s.day, startTicks: 0, from: { x: hx, y: hy } };

  // ---- 1. the long way round, at its real steps
  {
    ground(GRID);
    badger(8, 3);
    const t0 = s.dayTicks || 0, k0 = s.kcal;
    const want = G.findPath(8, 3, 1, 6);
    const ok = G.areaPrepare(2, 5);
    check('with an animal here, the bearer reaches the patch by its open side', ok && cheb(s.mx, s.my, 2, 5) <= 1, `ok ${ok} at ${s.mx},${s.my}`);
    check('...on a cell with a real way to it (never the shut side 3,4)', !(s.mx === 3 && s.my === 4));
    const steps = (s.dayTicks || 0) - t0;
    check('...and the long way round takes its real time, a tick a step', want && steps >= 8 && steps <= want.length + 2, `ticks ${steps}, path to (1,6) ${want && want.length}`);
    check('...and its walking food', s.kcal < k0);
    check('no "no way" is recorded for a patch reached', !rec().noWay && !G.areaNoWay());
  }

  // ---- 2-4. no open side reached from here
  const SHUT = GRID.map(r => r.slice());
  for (const [x, y] of [[1, 5], [1, 6], [2, 6], [3, 6], [1, 4]]) SHUT[y][x] = 'tree';
  // The shut patch (2,5) and one more in the shut north-west, (2,1), are
  // the only green on the place: whatever the stay gathers, it gathers
  // from ground it cannot reach.
  for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) if (/^(plant|bush)$/.test(SHUT[y][x]) && !(x === 2 && y === 5)) SHUT[y][x] = 'grass';
  SHUT[1][2] = 'plant';
  {
    ground(SHUT);
    badger(8, 3);
    const t0 = s.dayTicks || 0, k0 = s.kcal, g0 = gains();
    const ok = G.areaPrepare(2, 5);
    check('a patch with no open side from here: refused', ok === false);
    check('...the refusal says no way, for that cell', !!G.areaNoWay() && G.areaNoWay().cx === 2 && G.areaNoWay().cy === 5);
    check('...it costs no time and no food (no more than looking)', (s.dayTicks || 0) === t0 && s.kcal === k0, `ticks +${(s.dayTicks || 0) - t0} kcal ${s.kcal - k0}`);
    const nw = rec().noWay;
    check('...the bearer\'s own place record keeps it, with the side they came in', !!nw && nw.from === hx + ',' + hy && nw.day === s.day, JSON.stringify(nw));
    check('...and never as place lore: no forage account is added', gains() === g0);
    // The stay: the work choice's own line.
    ground(SHUT);
    badger(8, 3);
    const work = (G.fieldChoices() || []).find(c => /^work:/.test(c.id));
    let line = '';
    if (work) { const r = G.fieldDo(work.id); line = (r && r.line) || ''; }
    check('the stay\'s line says there is no way through from this side', !!work && /No way through to the green from this side\./.test(line), line || (work ? 'no line' : 'no work choice'));
    check('...and never "Something cuts the work short"', !/cuts the work short/.test(line));
    check('...still no forage account', gains() === g0);
  }

  // ---- 5. the dawn ranking, from Haven
  {
    s.animal = null;
    G.map.px = hx; G.map.py = hy; s.mx = 4; s.my = 4;
    delete G.state.journey;
    // Someone at the fire told of a rich haul there (as Catalina's 9,210
    // kcal on the traced grove), so the ground ranks first without the record.
    const teller = (G.state.village.roster || []).find(id => id !== G.villagerId);
    const told = G.placeTellYield('forage', at.x, at.y, { who: teller, kcal: 9000, items: {}, empty: false, trip: true, day: s.day });
    if (told) told.heard = true;
    const forage = () => (G.journeyKinds().find(k => k.id === 'forage') || { plans: [] }).plans;
    const withIt = forage();
    const saved = rec().noWay;
    delete G.state.places[key].noWay;
    const without = forage();
    G.state.places[key].noWay = saved;
    const rank = (ps) => ps.findIndex(p => p.target.x === at.x && p.target.y === at.y);
    const flagged = withIt.find(p => p.target.x === at.x && p.target.y === at.y);
    check('the ground ranks lower with the no-way record, from the same side', rank(without) >= 0 && (rank(withIt) < 0 || rank(withIt) > rank(without)), `with ${rank(withIt)} without ${rank(without)} of ${without.length}`);
    check('...and a plan to it carries the row\'s word', !flagged || flagged.noWay === true);
    const noFlag = without.find(p => p.target.x === at.x && p.target.y === at.y);
    check('...which a plan without the record does not', !!noFlag && !noFlag.noWay);
    // Another side: the record names a tile the route does not come in by.
    G.state.places[key].noWay = Object.assign({}, saved, { from: '99,99' });
    const other = forage();
    check('a route in by another side is not weighed down', rank(other) === rank(without) && !(other.find(p => p.target.x === at.x && p.target.y === at.y) || {}).noWay, `other ${rank(other)} without ${rank(without)}`);
    G.state.places[key].noWay = saved;
  }

  // ---- 6. reaching a patch there clears it
  {
    G.map.px = at.x; G.map.py = at.y;
    ground(GRID);
    badger(8, 3);
    const ok = G.areaPrepare(2, 5);
    check('reaching a patch there clears the no-way record', ok && !rec().noWay);
  }

  console.log(`\n${passed} passed, ${failed} failed`);
  process.exit(failed ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
