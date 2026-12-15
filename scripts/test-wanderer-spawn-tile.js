#!/usr/bin/env node
// Wanderer contact spawns on YOUR tile (journeys step 1, 2026-12-14).
// checkEncounter used to shadow the tile px/py with the player's cell
// (mx/my), so the wanderer landed on world tile (cell x, cell y) while the
// log said "Something big is HERE." This proves it lands on the player's
// tile, at least 4 cells away, and fails if the old shadowing comes back.
// Usage: node scripts/test-wanderer-spawn-tile.js [seed]
const path = require('path');
const ROOT = path.join(__dirname, '..');
const { loadGame, setupGame, quietLog } = require(path.join(ROOT, 'scripts', 'sim-harness.js'));

let pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; console.log('ok - ' + name); }
  else { fail++; console.log('FAIL - ' + name + (extra ? ' :: ' + extra : '')); }
}

(async () => {
  const seed = Number(process.argv[2]) || 7;
  const { Game } = await loadGame({ seed });
  await quietLog(() => setupGame(Game, 'Columbus, Ohio'));
  const s = Game.state.scholar;

  // Find a wild tile whose coords differ from the cell we will stand on.
  let tile = null;
  for (let y = 0; y < 9 && !tile; y++) for (let x = 0; x < 9 && !tile; x++) {
    if (!Game.isSafeTile(x, y) && !Game.monsterAt(x, y) && !(x === 1 && y === 7)) tile = { x, y };
  }
  ok('found a wild tile to stand on', !!tile);
  Game.map.px = tile.x; Game.map.py = tile.y;
  s.mx = 1; s.my = 7; // cell coords that are NOT the tile coords
  if (!Game.isSafeTile(1, 7)) {
    // make sure the wrong tile is empty so a misplaced spawn would be visible there
    ok('the cell-coordinate tile starts empty', !Game.monsterAt(1, 7));
  }
  s.day = Math.max(s.day || 1, 5);
  Game.state.wandererNextDay = 9999; // no new wanderer cast during the call
  Game.wanderer = { x: tile.x, y: tile.y, dir: 1, monsterId: 'bulldozer', veteran: false, bornDay: 1 };

  // Every roll high: no ordinary spawn, no slip-away, so the wanderer branch runs.
  const realRandom = Math.random;
  Math.random = () => 0.99;
  try { await quietLog(() => Game.checkEncounter()); }
  finally { Math.random = realRandom; }

  const here = Game.monsterAt(tile.x, tile.y);
  ok('the wanderer is on the player\'s tile', !!here && here.id === 'bulldozer',
     here ? here.id : 'none at ' + tile.x + ',' + tile.y);
  // worldTick may add its own population spawns elsewhere; only the
  // wanderer (a bulldozer here) is under test.
  const onWrong = Game.worldMonsters().filter(m => m.tx === 1 && m.ty === 7 && m.id === 'bulldozer');
  ok('nothing spawned on the tile named by the player\'s cell', onWrong.length === 0, onWrong.length + ' there');
  const onHere = Game.worldMonsters().filter(m => m.tx === tile.x && m.ty === tile.y && m.id === 'bulldozer');
  ok('exactly one wanderer landed here', onHere.length === 1, String(onHere.length));
  if (here) {
    const d = Math.abs(here.mx - s.mx) + Math.abs(here.my - s.my);
    ok('it spawned at a distance (>= 4 cells from you)', d >= 4, 'distance ' + d);
  }
  ok('the wanderer slot is freed after contact', Game.wanderer === null);

  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
