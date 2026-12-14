#!/usr/bin/env node
'use strict';
// Proof: MECHANISM E (journey-crisis r298 adoption, 2026-12-04) — the L3 hold must ESCALATE.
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

  // ---- MECHANISM E (pilot2 seed 14601 d149): a 199-turn mutual stall.
  // Player (4,6) moveLeft 3, monster rewinds out of range every turn,
  // every push blocked. L3's fixed 2-turn hold burns 1 failed close
  // probe per 3 turns forever: 42 failed calls on the real day
  // (bar >=10). The hold must escalate (2,4,8,16,...) so a fight that
  // will not resolve burns <10 failed calls however long it lasts,
  // while a monster that closes in is still struck immediately.
  {
    const ctx = {};
    moveTargets.length = 0; barrierCalls.length = 0; strikeTargets.length = 0; failedMoves = 0;
    workingDirs = new Set();
    Game.findPath = (sx, sy, tx, ty) => {
      if (sx === 4 && sy === 6 && tx === 4 && ty === 8) return [[4, 7], [4, 8]];
      return null;
    };
    mockFight(Game, [4, 6], [2, 3], 40, 100, 3);
    const rewinds = [[2, 3], [3, 3], [2, 4], [3, 4]];
    for (let t = 0; t < 200; t++) {
      if (t > 0) moveMonster(Game, rewinds[t % 4][0], rewinds[t % 4][1]);
      freshTurnMv(Game, 3);
      oracleV2.fight(Game, ctx);
    }
    check('d149: failed moves stay below the >=10/day stall bar over 200 turns',
      failedMoves < 10, 'failedMoves=' + failedMoves);
    check('d149: L3 waits carry the stall (not failed probes)',
      (ctx.waited_close_L3 || 0) > 150, 'waited_close_L3=' + ctx.waited_close_L3);
    check('d149: exactly one flee fails (the probe)',
      (ctx.fledFailed || 0) === 1, 'fledFailed=' + ctx.fledFailed);
    moveMonster(Game, 4, 7);
    freshTurnMv(Game, 3);
    oracleV2.fight(Game, ctx);
    check('d149: a monster that closes in gets struck despite the long hold',
      ctx.struck >= 1 && strikeTargets.includes('m_0'),
      'struck=' + ctx.struck);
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
