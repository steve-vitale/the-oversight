#!/usr/bin/env node
'use strict';
// Proof: MECHANISM D (journey-crisis r298 adoption closeout, 2026-12-04).
//
// THE QUESTION (pilot seed 14600 d27, read in full): buffering hp 336,
// player (7,4) moveLeft 3, monster (3,4), east edge path cost 1. The
// first flee CROSSED the barrier — "BARRIER CROSSED ... they're right
// behind you — through the barrier! The chase continues." + "The
// Buffering is flagging — it won't follow much further." (pursuit
// stamina 1; one more crossing ends the chase). But markFleeFailed
// treated the pursued crossing as a REFUSED exit, so L3 forbade
// re-fleeing for the rest of the fight-day: 41 failed close probes,
// 117 L3 waits, a 199-event mutual stall. Pilot-wide: 12 fight stall
// days, waited_close_L3 1392, every stall geometry edge-reachable.
//
// GREEN: a flee that changes the map position is a crossing, not a
// refusal — it clears the failed mark and the stuck counter, so the
// close path flees again and the chase ends at the next barrier.
// A flee that leaves the map position unchanged is still a refusal
// and still arms L3 (mechanism C regression).
//
// Staging mirrors test-journey-crisis-r298-fight-L3-20261128.js. The
// barrier stub is faithful to tbBarrierExit's chase branch: crossing
// east moves the map node, re-enters the player at (7,4), repositions
// the monster west, decrements pursuit; at pursuit 0 the chaser gives
// up and the fight ends. A blocked push returns true (consumed)
// without moving the map. Exits nonzero on failure.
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

function mockFight(Game, playerXY, monsterXY, monsterHp, moveLeft) {
  const mdef = (Game.data.monsters || []).find(d => d && d.wave === 1) || {};
  const mid = mdef.id || 'deer';
  const fighters = [
    { key: 'p', kind: 'player', mx: playerXY[0], my: playerXY[1], hp: 100, maxHp: 100, alive: true, moveLeft: moveLeft == null ? 3 : moveLeft, acted: false },
    { key: 'm_0', kind: 'monster', monsterId: mid, mdef, mx: monsterXY[0], my: monsterXY[1], hp: monsterHp || 336, alive: true, moveLeft: 3, acted: false, speed: 2 },
  ];
  Game.tbfight = { id: 9005, over: false, round: 1, fighters, order: ['p', 'm_0'], turnIdx: 0 };
  return Game.tbfight;
}

function freshTurnMv(Game, mv) {
  const p = Game.tbFighter('p');
  if (p) { p.moveLeft = mv; p.acted = false; }
  const f = Game.tbfight;
  if (f) f.turnIdx = 0;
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

  let failedMoves = 0;
  let barrierCalls = 0;
  let crossings = 0;
  let pursuit = 2; // chasePersistence default; flagging at 1, gives up at 0
  let crossingWorks = true;
  Game.tbTerrainCost = () => 1;
  Game.tbPlayerMove = (cx, cy) => {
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
    barrierCalls++;
    const p = Game.tbFighter('p');
    if (!crossingWorks || dx <= 0 || !p || p.mx !== 8) return true; // consumed, refused
    crossings++;
    pursuit--;
    Game.map.px += 1;
    p.moveLeft = 0;
    if (pursuit <= 0) {
      try { if (Game.tbfight) Game.tbfight.over = true; } catch (e) {}
      return true;
    }
    // Chase continues on the new node: player re-enters east, monster west.
    p.mx = 7; p.my = 4;
    const m = Game.tbFighter('m_0');
    if (m) { m.mx = 2; m.my = 4; }
    return true;
  };
  Game.tbPlayerStrike = () => true;
  Game.equippedWeapon = () => ({ range: 1, bonus: 0 });
  // Close ground unpathable; only the east edge tile is reachable.
  Game.findPath = (sx, sy, tx, ty) => {
    if (tx === 8 && ty === 4 && sx === 7 && sy === 4) return [[8, 4]];
    return null;
  };

  // ---- 1. MECHANISM D (14600 d27 shape): crossing succeeds, chase on. ----
  {
    const ctx = {};
    failedMoves = 0; barrierCalls = 0; crossings = 0; pursuit = 2; crossingWorks = true;
    Game.map = { px: 4, py: 4 };
    mockFight(Game, [7, 4], [3, 4], 336, 3);
    for (let t = 0; t < 14 && Game.tbfight && !Game.tbfight.over; t++) {
      freshTurnMv(Game, 3);
      oracleV2.fight(Game, ctx);
    }
    check('d27: the chase ENDS (second crossing, pursuit exhausted)',
      !!(Game.tbfight && Game.tbfight.over) && crossings === 2,
      'over=' + (Game.tbfight && Game.tbfight.over) + ' crossings=' + crossings);
    check('d27: a pursued crossing is not counted as a failed flee',
      (ctx.fledFailed || 0) === 0, 'fledFailed=' + ctx.fledFailed);
    check('d27: the crossing is counted (fledCrossed)',
      (ctx.fledCrossed || 0) >= 1, 'fledCrossed=' + ctx.fledCrossed);
    check('d27: L3 never traps the policy (no L3 waits)',
      (ctx.waited_close_L3 || 0) === 0, 'waited_close_L3=' + ctx.waited_close_L3);
    check('d27: failed moves stay below the >=10/day stall bar',
      failedMoves < 10, 'failedMoves=' + failedMoves);
    check('d27: the map actually moved (two nodes east)',
      Game.map.px === 6, 'map=' + Game.map.px + ',' + Game.map.py);
  }

  // ---- 2. REGRESSION: refused exit still arms L3 (mechanism C). ----
  {
    const ctx = {};
    failedMoves = 0; barrierCalls = 0; crossings = 0; pursuit = 2; crossingWorks = false;
    Game.map = { px: 4, py: 4 };
    mockFight(Game, [7, 4], [3, 4], 336, 3);
    for (let t = 0; t < 12; t++) {
      freshTurnMv(Game, 3);
      oracleV2.fight(Game, ctx);
    }
    check('refused: the failed flee is marked exactly once (the probe)',
      (ctx.fledFailed || 0) === 1, 'fledFailed=' + ctx.fledFailed);
    check('refused: no crossing counted, map unmoved',
      (ctx.fledCrossed || 0) === 0 && Game.map.px === 4,
      'fledCrossed=' + ctx.fledCrossed + ' map=' + Game.map.px + ',' + Game.map.py);
    check('refused: L3 waits fire instead of re-fleeing',
      (ctx.waited_close_L3 || 0) >= 3, 'waited_close_L3=' + ctx.waited_close_L3);
    check('refused: failed moves stay below the >=10/day stall bar',
      failedMoves < 10, 'failedMoves=' + failedMoves);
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
