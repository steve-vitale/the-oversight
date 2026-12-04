#!/usr/bin/env node
'use strict';
// Proof: the r287-residual MECHANISM C lever (journey-crisis r298, L3).
//
// THE QUESTION (r287 run note, 14603 d83 read in full): two fights in one
// day (buffering, then redactor). Player (4,6), moveLeft 3, redactor (2,3)
// hp 227; edge paths west 4 / east 4 / south 2 — edge-REACHABLE, not a
// sealed pocket. The close's findPath returns null (unpathable ground,
// 3 squares out, weapon range 1) — "Too far — 3 squares left." x6. The
// flee's pushThrough fails x5. The buffering monster REWINDS ("It stutters
// backward — three seconds ago it was THERE." x3), changing its tile —
// and L2's gate only waits when the geometry is IDENTICAL to the last
// failed flee. Every rewind re-arms the close probe: one more failed
// call, one more flee, then the wait re-engages. Ten failed calls across
// the day, six of them silent. The fight DOES progress through the ally
// (Karen hits buffering 7x ~180 damage) and dissolves at the day
// boundary — but the day burns on failed calls.
//
// GREEN: once a flee has failed for a fight-day key, a repeated failed
// close WAITS instead of re-fleeing — regardless of geometry change —
// and holds the probe for two turns, so a long refused fight burns ~1
// failed call per 3 turns instead of 1 per turn. The first flee at a key
// is never gated. A monster that closes in is still struck (the range
// check runs before the close branch), and a moved monster re-opens the
// probe after the hold. Failed tbPlayerMove calls per stall fight drop
// far below the >=10/day bar.
//
// Staging mirrors test-journey-crisis-r287-fight-levers-20261124.js. The
// movement contract is stubbed faithfully (findPath + tbTerrainCost +
// moveLeft, as the real tbPlayerMove decides it); the barrier is stubbed
// with a per-direction working set — a blocked push returns true
// (consumed, as the real tbBarrierExit does for world edge / blockage /
// sealed) WITHOUT ending the fight, so the policy must read
// Game.tbfight.over, never the return value. The monster REWINDS between
// turns (its tile changes every turn, still out of range) — the mechanism
// C shape. Exits nonzero on failure.
const assert = require('assert');
const K = require('./godpath/lib');
const { oracleV2 } = require('./policies/oracleV2');

let pass = 0, fail = 0;
function check(name, condition, extra) {
  if (!condition) {
    fail++;
    console.log('  FAIL ' + name + (extra ? ' :: ' + extra : ''));
    return;
  }
  pass++;
  console.log('  ok ' + name);
}

function mockFight(Game, playerXY, monsterXY, monsterHp, playerHp, moveLeft) {
  const mdef = (Game.data.monsters || []).find(d => d && d.wave === 1) || {};
  const mid = mdef.id || 'deer';
  const fighters = [
    { key: 'p', kind: 'player', mx: playerXY[0], my: playerXY[1], hp: playerHp == null ? 100 : playerHp, maxHp: 100, alive: true, moveLeft: moveLeft == null ? 1 : moveLeft, acted: false },
    { key: 'm_0', kind: 'monster', monsterId: mid, mdef, mx: monsterXY[0], my: monsterXY[1], hp: monsterHp || 227, alive: true, moveLeft: 3, acted: false, speed: 2 },
  ];
  Game.tbfight = { id: 9004, over: false, round: 1, fighters, order: ['p', 'm_0'], turnIdx: 0 };
  return Game.tbfight;
}

function freshTurnMv(Game, mv) {
  const p = Game.tbFighter('p');
  if (p) { p.moveLeft = mv; p.acted = false; }
  const f = Game.tbfight;
  if (f) f.turnIdx = 0;
}

// Move the live monster fighter in the CURRENT fight object (no re-mock:
// the real game keeps one fight object across turns, so the fight-start
// block runs once and the stuck key stays stable). This is the rewind.
function moveMonster(Game, x, y) {
  const m = Game.tbFighter('m_0');
  if (m) { m.mx = x; m.my = y; }
  return m;
}

async function main() {
  const Game = await K.load({ seed: parseInt(process.env.SEED || '4242', 10) });
  K.newRun(Game);
  const realMove = Game.tbPlayerMove.bind(Game);
  const realAfter = Game.tbAfterPlayerAction ? Game.tbAfterPlayerAction.bind(Game) : null;
  const realBarrier = Game.tbBarrierExit ? Game.tbBarrierExit.bind(Game) : null;
  const realFindPath = Game.findPath ? Game.findPath.bind(Game) : null;
  const realTerrainCost = Game.tbTerrainCost ? Game.tbTerrainCost.bind(Game) : null;
  const realStrike = Game.tbPlayerStrike ? Game.tbPlayerStrike.bind(Game) : null;
  const realWeapon = Game.equippedWeapon ? Game.equippedWeapon.bind(Game) : null;

  const moveTargets = []; // every tbPlayerMove target, in order
  const barrierCalls = [];
  const strikeTargets = [];
  let failedMoves = 0;
  let workingDirs = new Set();
  Game.tbTerrainCost = () => 1;
  Game.tbPlayerMove = (cx, cy) => {
    moveTargets.push([cx, cy]);
    const p = Game.tbFighter('p');
    if (!p || p.moveLeft <= 0) { failedMoves++; return false; }
    const path = Game.findPath(p.mx, p.my, cx, cy);
    if (!path || !path.length) { failedMoves++; return false; }
    let cost = 0;
    for (const [tx, ty] of path) cost += Game.tbTerrainCost(tx, ty);
    if (cost > p.moveLeft) { failedMoves++; return false; }
    for (const [tx, ty] of path) { p.moveLeft -= Game.tbTerrainCost(tx, ty); p.mx = tx; p.my = ty; }
    return true;
  };
  Game.tbAfterPlayerAction = () => {};
  Game.tbBarrierExit = (dx, dy) => {
    const p = Game.tbFighter('p');
    const dir = dx < 0 ? 'w' : dx > 0 ? 'e' : dy < 0 ? 'n' : 's';
    barrierCalls.push({ dx, dy, dir, at: [p ? p.mx : null, p ? p.my : null] });
    if (workingDirs.has(dir)) {
      try { if (Game.tbfight) Game.tbfight.over = true; } catch (e) {}
      return true;
    }
    return true; // consumed the push attempt; the fight continues
  };
  Game.tbPlayerStrike = (key) => { strikeTargets.push(key); return true; };
  Game.equippedWeapon = () => ({ range: 1, bonus: 0 });
  Game.map = { px: 4, py: 4 }; // mid-map: every outward world neighbor exists

  // ---- 1. MECHANISM C (r287 seed 14603 d83). ----
  // Player (4,6) moveLeft 3, redactor hp 227. The close's ground is
  // unpathable (findPath null for the monster's adjacent ring) but the
  // south edge (4,8) is reachable at cost 2 — edge-REACHABLE, not a
  // sealed pocket. Every push is blocked. The monster REWINDS to a new
  // tile every turn (still 2-3 squares out). Without L3 this burns a
  // close probe + a flee every turn (10 failed calls on the real day);
  // with L3 the first failed flee arms the gate and the rest wait.
  {
    const ctx = {};
    moveTargets.length = 0; barrierCalls.length = 0; strikeTargets.length = 0; failedMoves = 0;
    workingDirs = new Set(); // every push blocked (far-side blockage)
    Game.findPath = (sx, sy, tx, ty) => {
      // Only the south edge tile is pathable, from the start tile (4,6).
      if (sx === 4 && sy === 6 && tx === 4 && ty === 8) return [[4, 7], [4, 8]];
      return null;
    };
    // Mock ONCE: the real game keeps one fight object across turns (the
    // fight-start block runs once; the stuck key stays stable).
    mockFight(Game, [4, 6], [2, 3], 227, 100, 3);
    // The rewind cycle: a new monster tile every turn, always out of range.
    const rewinds = [[2, 3], [3, 3], [2, 4], [3, 4], [2, 3], [3, 3], [2, 4], [3, 4], [2, 3], [3, 3]];
    for (let t = 0; t < 10; t++) {
      if (t > 0) moveMonster(Game, rewinds[t][0], rewinds[t][1]);
      freshTurnMv(Game, 3);
      oracleV2.fight(Game, ctx);
    }
    const p = Game.tbFighter('p');
    check('d83: exactly ONE flee fails for the fight-day (the probe)',
      (ctx.fledFailed || 0) === 1, 'fledFailed=' + ctx.fledFailed);
    check('d83: the unreachable flee fires at most once (no re-flee after the refused exit)',
      (ctx.fled_unreachable || 0) <= 1, 'fled_unreachable=' + ctx.fled_unreachable);
    check('d83: the barrier is pushed at most twice in 10 rewind turns',
      barrierCalls.length <= 2, 'barrierCalls=' + barrierCalls.length);
    check('d83: failed moves stay far below the >=10/day stall bar',
      failedMoves <= 7, 'failedMoves=' + failedMoves);
    check('d83: the L3 wait fires (geometry-change-tolerant, not just same-geometry)',
      (ctx.waited_close_L3 || 0) >= 4, 'waited_close_L3=' + ctx.waited_close_L3);
    check('d83: the player ends on the south edge (4,8) — moved once by the flee, never again',
      p && p.mx === 4 && p.my === 8, 'player=' + (p ? p.mx + ',' + p.my : null));
    check('d83: the edge tile (4,8) is moved to exactly once (the flee) — never ping-ponged',
      moveTargets.filter(([x, y]) => x === 4 && y === 8).length === 1,
      'moves=' + JSON.stringify(moveTargets));
    check('d83: no move ever targets the start tile (4,6) — no own-tile fallback',
      !moveTargets.some(([x, y]) => x === 4 && y === 6),
      'moves=' + JSON.stringify(moveTargets));
    // The hold never blocks a strike: the monster closes to adjacent.
    moveMonster(Game, 4, 7);
    freshTurnMv(Game, 3);
    oracleV2.fight(Game, ctx);
    check('d83: a monster that closes in gets struck despite the hold',
      ctx.struck >= 1 && strikeTargets.includes('m_0'),
      'struck=' + ctx.struck + ' strikes=' + JSON.stringify(strikeTargets));
  }

  // ---- 2. REGRESSION: r287 L2 (d73 sealed pocket) still works. ----
  // Player (4,7) moveLeft 3, influencer (4,5) hp 696, ALL edge paths null,
  // the close findPath null. The old policy retried the same failed close
  // 22 times a day. L2 waits at unchanged geometry — and L3 must NOT fire
  // here: the flee never pushes (no path to any edge), so no flee ever
  // fails and waited_close_L3 stays 0.
  {
    const ctx = {};
    moveTargets.length = 0; barrierCalls.length = 0; strikeTargets.length = 0; failedMoves = 0;
    workingDirs = new Set(); // no exit anywhere (sealed pocket)
    Game.findPath = () => null; // sealed pocket: no path anywhere
    mockFight(Game, [4, 7], [4, 5], 696, 100, 3);
    for (let t = 1; t <= 8; t++) {
      freshTurnMv(Game, 3);
      oracleV2.fight(Game, ctx);
    }
    check('d73: failed moves are only the close probes (4)',
      failedMoves === 4, 'failedMoves=' + failedMoves);
    check('d73: the close wait fires (geometry unchanged after the failed flee)',
      (ctx.waited_close || 0) >= 1, 'waited_close=' + ctx.waited_close);
    check('d73: L3 never fires where no flee failed (no false gate)',
      (ctx.waited_close_L3 || 0) === 0, 'waited_close_L3=' + ctx.waited_close_L3);
    check('d73: the player never moves',
      (() => { const p = Game.tbFighter('p'); return p && p.mx === 4 && p.my === 7; })(),
      'player=' + (() => { const p = Game.tbFighter('p'); return p ? p.mx + ',' + p.my : null; })());
  }

  // ---- 3. REGRESSION: r287 L1 edge wait still works (d43 shape). ----
  // Player (0,1) moveLeft 0, spool (7,5) hp 325, west push blocked.
  // The flee waits (no move attempt at moveLeft 0); the close waits once
  // the flee has failed at this geometry.
  {
    const ctx = {};
    moveTargets.length = 0; barrierCalls.length = 0; strikeTargets.length = 0; failedMoves = 0;
    workingDirs = new Set(); // every push blocked (far-side blockage)
    Game.findPath = (sx, sy, tx, ty) => {
      if ((tx === 0 && ty === 2) || (tx === 0 && ty === 0)) return [[tx, ty]];
      if (tx === 6 && ty === 5) return [[1, 1], [2, 2], [3, 3], [4, 4], [5, 5], [6, 5]];
      return null;
    };
    mockFight(Game, [0, 1], [7, 5], 325, 100, 0);
    for (let t = 1; t <= 8; t++) {
      freshTurnMv(Game, 0);
      oracleV2.fight(Game, ctx);
    }
    const p = Game.tbFighter('p');
    check('d43: the player never moves off (0,1)',
      p && p.mx === 0 && p.my === 1, 'player=' + (p ? p.mx + ',' + p.my : null));
    check('d43: failed moves are only the close probes (4), not a daily spam',
      failedMoves === 4, 'failedMoves=' + failedMoves);
    check('d43: the edge wait fires (moveLeft 0, push blocked)',
      (ctx.waited_edge || 0) >= 1, 'waited_edge=' + ctx.waited_edge);
    check('d43: a wait is never counted as a flee',
      !ctx.fled_unreachable && !ctx.fled,
      'fled=' + ctx.fled + ' fled_unreachable=' + ctx.fled_unreachable);
  }

  Game.tbPlayerMove = realMove;
  Game.tbAfterPlayerAction = realAfter;
  Game.tbBarrierExit = realBarrier;
  if (realFindPath) Game.findPath = realFindPath;
  if (realTerrainCost) Game.tbTerrainCost = realTerrainCost;
  if (realStrike) Game.tbPlayerStrike = realStrike;
  if (realWeapon) Game.equippedWeapon = realWeapon;
  Game.tbfight = null;
  console.log(`\nRESULT: ${pass} pass, ${fail} fail`);
  if (fail) process.exitCode = 1;
}

main().catch(error => { console.error(error.stack); process.exitCode = 1; });
