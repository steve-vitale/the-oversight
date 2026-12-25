#!/usr/bin/env node
// The play-loop bot on the AB3 playloop 75903 layout (2026-12-24): the bearer
// on creek tile 8,5, the way back a washed-out bank on 7,5 that hands can
// scramble, the other ways fast creeks. Proves:
//  - the bot meets the fast creek at most once (its outward step), turns
//    for home, meets the bank, takes the crossing the card
//    offers (game.js blockCrossing) and gets home: no stuck-blocked day;
//  - walled in (7,5 a fast creek too, no wood), it stops pressing: the
//    game says there is no way home ('nohome'), the bot counts it and stays,
//    and never takes "no journey" for being home;
//  - strandWatch counts a stranding when three day-ends in a row find the
//    bearer away, on one tile and hungry, and logs where.
// Control: PL_NOWAYHOME=0 is the old reading (no journey = home); the
// walled case then fails.
// Usage: node scripts/test-playloop-stranded.js [seed]
'use strict';
const path = require('path');
const ROOT = path.join(__dirname, '..');
const { loadGame, setupGame, quietLog } = require(path.join(ROOT, 'scripts', 'sim-harness.js'));
const PL = require(path.join(ROOT, 'scripts', 'policies', 'playloop.js'));

let pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; console.log('ok - ' + name); }
  else { fail++; console.log('FAIL - ' + name + (extra ? ' :: ' + extra : '')); }
}

(async () => {
  const seed = Number(process.argv[2]) || 7;
  const { Game } = await loadGame({ seed });
  await quietLog(() => setupGame(Game, 'Columbus, Ohio'));
  const s = Game.state.scholar, v = Game.state.village;
  const hx = v.px ?? 4, hy = v.py ?? 4;
  if (Game.checkEncounter) Game.checkEncounter = () => null;
  if (Game.standoffTryLeave) Game.standoffTryLeave = () => ({ ok: true });
  if (Game.playerMonster) Game.playerMonster = () => null;
  function board(walled) {
    for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) {
      const t = Game.tileAt(x, y); if (!t) continue;
      delete t.blockFrom; delete t.needsBridge; delete t.bridged; delete t.bridgeFrom;
      if (t.type !== 'haven') t.type = 'meadow';
      t.revealed = true;
    }
    for (const [x, y] of [[7, 4], [8, 4], [6, 5], [7, 5], [8, 5], [7, 6], [8, 6]]) Game.tileAt(x, y).type = 'creek';
    for (const [x, y] of [[8, 4], [8, 6]]) Game.tileAt(x, y).needsBridge = true;
    if (walled) Game.tileAt(7, 5).needsBridge = true;
    else Game.tileAt(7, 5).blockFrom = { dx: 1, dy: 0, type: 'washed_out' };
    Game.map.px = 8; Game.map.py = 5;
    Game.state.journey = { kind: 'explore', at: 5, path: [{ x: 5, y: 4 }, { x: 6, y: 4 }, { x: 7, y: 4 }, { x: 7, y: 5 }, { x: 8, y: 5 }, { x: 8, y: 6 }], target: { x: 8, y: 6 } };
    s.inventory = (s.inventory || []).filter(i => !(i && i.material === 'wood'));
    s.kcal = 2000;
  }
  const n = (ctx, k) => ctx[k] | 0;

  // --- the 75903 layout: the bank is crossed and the bearer gets home ---
  board(false);
  const ctx1 = { plToday: { kind: 'explore', worked: true, target: null } };
  const P = PL.strand.surface(Game);
  await quietLog(() => PL.day.continueDay(P, ctx1));
  ok('the bot meets the washed-out bank on the way home', n(ctx1, 'plBlocked_washed_out') >= 1, JSON.stringify(ctx1));
  ok('it takes the crossing the card offers and gets home', Game.map.px === hx && Game.map.py === hy && ctx1.plLastStop === 'home', `at ${Game.map.px},${Game.map.py} stop ${ctx1.plLastStop}`);
  ok('no stuck-blocked day', n(ctx1, 'plStuckBlocked') === 0);
  // It may still try its outward step once (the explore target was 8,6),
  // meet the creek and turn: what 75903 did every day was press it again.
  ok('the fast creek is met at most once, then it turns', n(ctx1, 'plBlocked_creek') <= 1);

  // --- walled in: it stops pressing and says so ---
  board(true);
  const ctx2 = { plToday: { kind: 'explore', worked: true, target: null } };
  await quietLog(() => PL.day.continueDay(P, ctx2));
  ok('walled: the bot reads no way home', n(ctx2, 'plNoWayHome') >= 1 && ctx2.plLastStop === 'nohome', JSON.stringify({ stop: ctx2.plLastStop, nw: ctx2.plNoWayHome }));
  ok('walled: the creek is met at most once and it is not pressed until the day ends', n(ctx2, 'plBlocked_creek') <= 1 && n(ctx2, 'plStuckBlocked') === 0, JSON.stringify(ctx2));
  ok('walled: it stays where it is', Game.map.px === 8 && Game.map.py === 5);
  // the next day, no journey: away is not home
  const ctx3 = { plToday: { kind: 'explore', worked: true, target: null } };
  await quietLog(() => PL.day.continueDay(P, ctx3));
  ok('walled, next day: no journey is not taken for home', ctx3.plLastStop === 'nohome' && n(ctx3, 'plNoWayHome') >= 1, 'stop ' + ctx3.plLastStop);

  // --- strandWatch: three day-ends away, on one tile, hungry ---
  board(true);
  const ctx4 = {};
  const d0 = s.day;
  for (let i = 0; i < 4; i++) { s.day = d0 + i; s.kcal = 300; PL.strand.strandWatch(P, ctx4); }
  ok('strandWatch: one stranding from the third day-end on, two stranded days', n(ctx4, 'plStrandings') === 1 && n(ctx4, 'plStrandedDays') === 2, JSON.stringify(ctx4));
  ok('strandWatch: logs where and when', !!(ctx4.plStrandLog && ctx4.plStrandLog[0] && ctx4.plStrandLog[0].x === 8 && ctx4.plStrandLog[0].y === 5 && ctx4.plStrandLog[0].day === d0 + 2));
  const ctx5 = {};
  for (let i = 0; i < 4; i++) { s.day = d0 + i; s.kcal = 2300; PL.strand.strandWatch(P, ctx5); }
  ok('strandWatch: a fed bearer on one tile is not stranded', n(ctx5, 'plStrandings') === 0);
  s.day = d0;

  console.log(`\nplayloop-stranded: ${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e.stack); process.exit(1); });
