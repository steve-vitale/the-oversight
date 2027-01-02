#!/usr/bin/env node
// Stranded on a creek tile (AB3 playloop 75903, 2026-12-24): the bearer
// walked east onto 8,5 over a washed-out bank on 7,5's east side, which
// guards only the way back. 8,4 and 8,6 are fast creeks and x=9 is off the
// board. The planner called every way out a wall, journeyHeadHome returned
// null without a word, the outward journey stayed the next step and "Turn
// for home" walked into the creek at 8,6 every day for 17 days. Hands can
// scramble the washed-out bank (clearBlockage). Proves, on that exact
// layout and a truly walled-in control:
//  - one reader (blockCrossing) says what each block takes, and the planner,
//    clearBlockage and the play screen's card agree with it;
//  - the way home is planned through the bank at its real cost, and the
//    journey stops at it: nothing is crossed unseen or charged before the
//    choice;
//  - crossing it is charged what clearBlockage charges, and the bearer gets
//    home;
//  - a seen block and its cost are on the plan (plan.crossings, its ticks
//    and kcal) before setting out, never first met on arrival;
//  - walled in: head-home says so and names the creek, the outward journey
//    is ended (not left as the next step), journeyWalk(home) says 'nohome';
//  - with 4 wood the same walls are a bridge, at a bridge's cost;
//  - a block on ground the bearer has not seen is not planned for.
// Usage: node scripts/test-stranded.js [seed]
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
  const v = Game.state.village;
  const hx = v.px ?? 4, hy = v.py ?? 4;
  // Nothing on the board but the layout under test; no monsters, no
  // encounters, so a leg is only the walk and the block.
  if (Game.checkEncounter) Game.checkEncounter = () => null;
  if (Game.standoffTryLeave) Game.standoffTryLeave = () => ({ ok: true });
  if (Game.playerMonster) Game.playerMonster = () => null;
  const lines = [];
  const say0 = Game.say;
  Game.say = function (m) { lines.push(String(m)); return say0.apply(this, arguments); };
  function board(opts) {
    opts = opts || {};
    Game.state.metBlocks = null; // a fresh board: no block met on it yet (w10 home-around)
    for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) {
      const t = Game.tileAt(x, y); if (!t) continue;
      delete t.blockFrom; delete t.needsBridge; delete t.bridged; delete t.bridgeFrom;
      if (t.type !== 'haven') t.type = 'meadow';
      t.revealed = true;
    }
    for (const [x, y] of [[6, 2], [7, 2], [8, 2], [7, 3], [8, 3], [7, 4], [8, 4], [6, 5], [7, 5], [8, 5], [7, 6], [8, 6], [7, 7], [8, 7]]) Game.tileAt(x, y).type = 'creek';
    for (const [x, y] of [[8, 4], [8, 6]]) Game.tileAt(x, y).needsBridge = true;
    if (opts.walled) Game.tileAt(7, 5).needsBridge = true;
    else Game.tileAt(7, 5).blockFrom = { dx: 1, dy: 0, type: 'washed_out' }; // guards the approach from 8,5
    Game.map.px = 8; Game.map.py = 5;
    // The outward journey 75903 held: Haven to 8,5, next step the creek at 8,6.
    Game.state.journey = { kind: 'explore', at: 5, path: [{ x: 5, y: 4 }, { x: 6, y: 4 }, { x: 7, y: 4 }, { x: 7, y: 5 }, { x: 8, y: 5 }, { x: 8, y: 6 }], target: { x: 8, y: 6 } };
    s.inventory = (s.inventory || []).filter(i => !(i && i.material === 'wood'));
    if (opts.wood) Game.addWood(opts.wood);
    s.kcal = 2000;
    lines.length = 0;
  }
  // A build without the reader (the failing control) fails its assertions
  // instead of stopping the script.
  const BC = (...a) => typeof Game.blockCrossing === 'function' ? Game.blockCrossing(...a) : undefined;
  const NWH = () => typeof Game.journeyNoWayHome === 'function' ? Game.journeyNoWayHome() : undefined;
  const onPath = (p, x, y) => !!(p && p.path && p.path.some(t => t.x === x && t.y === y));

  // --- the 75903 layout ---
  await quietLog(() => board());
  ok('layout: no wood in the pack', Game.woodCount() === 0, 'wood ' + Game.woodCount());
  const c75 = BC(7, 5, 8, 5);
  ok('the reader: the washed-out bank from 8,5 can be scrambled, 32 ticks and 80 kcal', !!(c75 && c75.can && c75.how === 'scramble' && c75.ticks === 32 && c75.kcal === 80), JSON.stringify(c75));
  ok('the reader: the bank does not guard the way in from 7,4', BC(7, 5, 7, 4) === null);
  const c86 = BC(8, 6, 8, 5);
  ok('the reader: the fast creek with no wood is a wall, in words', !!(c86 && !c86.can && /4 wood/.test(c86.why)), JSON.stringify(c86));
  const hp = Game.journeyHomePlan();
  ok('a way home is planned from 8,5', !!(hp && hp.path && hp.path.length), JSON.stringify(hp && hp.path));
  ok('it goes back over the washed-out bank at 7,5', onPath(hp, 7, 5));
  ok('it does not cross a fast creek', !onPath(hp, 8, 6) && !onPath(hp, 8, 4));
  const cr = (hp && hp.crossings) || [];
  ok('the plan names the bank and its cost before setting out (scramble, 80 kcal, 32 ticks)', cr.length === 1 && cr[0].x === 7 && cr[0].y === 5 && cr[0].how === 'scramble' && cr[0].kcal === 80 && cr[0].ticks === 32, JSON.stringify(cr));
  ok('and counts it in the plan\'s time and food', !!hp && hp.ticks === hp.legs * Game.JOURNEY_LEG_STEPS + 32 && hp.kcal >= 80 + hp.legs * Game.JOURNEY_LEG_STEPS, JSON.stringify({ ticks: hp && hp.ticks, kcal: hp && hp.kcal, legs: hp && hp.legs }));
  const k0 = s.kcal, t0 = s.dayTicks || 0, d0 = s.day;
  const r1 = await quietLog(() => Game.journeyWalk(true));
  ok('turn for home stops at the bank, not the creek', r1.stop === 'blocked' && r1.blocked && r1.blocked.blockType === 'washed_out' && r1.blocked.x === 7 && r1.blocked.y === 5, JSON.stringify(r1));
  ok('the outward journey is gone: the journey is the way home', !!(Game.state.journey && Game.state.journey.kind === 'home'));
  ok('nothing is crossed unseen: still on 8,5, the bank still there', Game.map.px === 8 && Game.map.py === 5 && !!Game.tileAt(7, 5).blockFrom);
  ok('nothing is charged before the choice', s.kcal === k0 && (s.dayTicks || 0) === t0 && s.day === d0, `kcal ${k0}->${s.kcal} ticks ${t0}->${s.dayTicks}`);
  const k1 = s.kcal;
  await quietLog(() => Game.clearBlockage(7, 5));
  ok('scrambling across charges what the reader said (80 kcal)', k1 - s.kcal === 80, 'kcal ' + (k1 - s.kcal));
  ok('the bank is passable after', BC(7, 5, 8, 5) === null);
  let r2 = null, guard = 0;
  while (guard++ < 8) { r2 = await quietLog(() => Game.journeyWalk(true)); if (r2.stop !== 'arrived') break; }
  ok('and the bearer gets home', r2 && r2.stop === 'home' && Game.map.px === hx && Game.map.py === hy, JSON.stringify(r2) + ' at ' + Game.map.px + ',' + Game.map.py);

  // --- walled in: 7,5 is a fast creek too ---
  await quietLog(() => board({ walled: true }));
  ok('walled: no way home is planned', Game.journeyHomePlan() === null);
  const none = NWH();
  ok('walled: the game says there is no way home and names the creek', /No way home/.test(none || '') && /creek runs fast/.test(none || '') && /4 wood/.test(none || ''), none);
  const h0 = await quietLog(() => Game.journeyHeadHome());
  ok('walled: head-home returns no journey', h0 === null);
  ok('walled: the outward journey is ended, not left as the next step', Game.state.journey === null, JSON.stringify(Game.state.journey));
  ok('walled: it is said aloud', lines.some(l => /No way home/.test(l)), lines.slice(-3).join(' | '));
  const k2 = s.kcal;
  const r3 = await quietLog(() => Game.journeyWalk(true));
  ok('walled: turn for home answers nohome, with the reason', r3.stop === 'nohome' && /creek runs fast/.test(r3.why || ''), JSON.stringify(r3));
  ok('walled: and walks nowhere', Game.map.px === 8 && Game.map.py === 5 && s.kcal === k2);

  // --- walled, with 4 wood: the creek is a bridge, at a bridge's cost ---
  await quietLog(() => board({ walled: true, wood: 4 }));
  const cb = BC(7, 5, 8, 5);
  ok('with 4 wood the creek is a bridge: 96 ticks, 60 kcal, 4 wood', !!(cb && cb.can && cb.how === 'bridge' && cb.ticks === 96 && cb.kcal === 60 && cb.wood === 4), JSON.stringify(cb));
  const hb = Game.journeyHomePlan();
  ok('with 4 wood a way home is planned over one bridge', !!hb && [onPath(hb, 7, 5), onPath(hb, 8, 4), onPath(hb, 8, 6)].filter(Boolean).length === 1, JSON.stringify(hb && hb.path));
  const rb = await quietLog(() => Game.journeyWalk(true));
  // the body's day drain billed at a part's turn is not the bridge's price
  // (early stakes 2027-01-01, game.js bodyDrainTick)
  const paid = () => { const d = s.dayDrain; return d && d.day === s.day ? (d.kcal || 0) : 0; };
  const kb = s.kcal + paid(), wb = Game.woodCount();
  ok('it stops at the creek first', rb.stop === 'blocked' && rb.blocked && rb.blocked.blockType === 'creek', JSON.stringify(rb));
  await quietLog(() => Game.clearBlockage(rb.blocked.x, rb.blocked.y));
  ok('clearBlockage on the creek bridges it, as the card says (4 wood, 60 kcal)', wb - Game.woodCount() === 4 && kb - (s.kcal + paid()) === 60 && !!Game.tileAt(rb.blocked.x, rb.blocked.y).bridged, `wood ${wb}->${Game.woodCount()} kcal ${kb}->${s.kcal + paid()}`);

  // --- the cost is real: a short way around beats clearing a tree ---
  // Home is two legs west over a fallen tree (32 ticks, 4 legs' worth), or
  // four legs around it: the plan goes around.
  await quietLog(() => board());
  Game.state.journey = null;
  Game.map.px = hx - 2; Game.map.py = hy;
  Game.tileAt(hx - 1, hy).blockFrom = { dx: -1, dy: 0, type: 'fallen_tree' };
  const ha = Game.journeyHomePlan();
  ok('a short way around is planned over clearing a tree (the crossing costs its time)', !!ha && !onPath(ha, hx - 1, hy) && ha.path.length === 4, JSON.stringify(ha && ha.path));
  for (const [x, y] of [[hx - 2, hy - 1], [hx - 2, hy + 1]]) Game.tileAt(x, y).blockFrom = { dx: 0, dy: y < hy ? 1 : -1, type: 'rockfall' };
  const ht = Game.journeyHomePlan();
  ok('with the way around walled, the plan crosses the tree', !!ht && onPath(ht, hx - 1, hy), JSON.stringify(ht && ht.path));
  ok('and the plan says so: a fallen tree to clear, 60 kcal', !!ht && (ht.crossings || []).length === 1 && ht.crossings[0].how === 'cut' && ht.crossings[0].kcal === 60, JSON.stringify(ht && ht.crossings));
  ok('the way around carries no crossing', !!ha && (ha.crossings || []).length === 0);

  // --- one reader: the planner's walls are the card's dead ends ---
  let agree = 0, cases = 0;
  for (const wood of [0, 4]) for (const kind of ['fallen_tree', 'rubble', 'washed_out', 'creek']) {
    await quietLog(() => board({ wood }));
    const t = Game.tileAt(7, 5);
    delete t.blockFrom; delete t.needsBridge;
    if (kind === 'creek') t.needsBridge = true; else t.blockFrom = { dx: 1, dy: 0, type: kind };
    // wall 8,4 and 8,6 for good (a block no hands clear) so 7,5 is the only way
    for (const [x, y, dy] of [[8, 4, 1], [8, 6, -1]]) { const w = Game.tileAt(x, y); delete w.needsBridge; w.blockFrom = { dx: 0, dy, type: 'rockfall' }; }
    const c = BC(7, 5, 8, 5);
    const planned = onPath(Game.journeyHomePlan(), 7, 5);
    cases++; if (!!(c && c.can) === planned) agree++;
  }
  ok('the planner plans through a block exactly when the reader (and so the card) offers a way past', agree === cases, agree + '/' + cases);

  // --- a block on ground not seen is not planned for ---
  // 8,4 and 8,6 walled for good, 7,5 unseen with a fast creek on it: the
  // planner cannot know the creek, so it names no creek at 7,5 and the
  // blind way home runs through it, to be met when walked.
  await quietLog(() => board());
  for (const [x, y, dy] of [[8, 4, 1], [8, 6, -1]]) { const w = Game.tileAt(x, y); delete w.needsBridge; w.blockFrom = { dx: 0, dy, type: 'rockfall' }; }
  const t75 = Game.tileAt(7, 5); delete t75.blockFrom; t75.needsBridge = true; t75.revealed = false;
  const seen0 = Game.mapSeen;
  Game.mapSeen = function (x, y) { if (x === 7 && y === 5) return false; return seen0.apply(this, arguments); };
  const hu = Game.journeyHomePlan();
  ok('an unseen creek is not planned around: the blind way home runs through it', onPath(hu, 7, 5), JSON.stringify(hu && hu.path));
  const ru = await quietLog(() => Game.journeyWalk(true));
  ok('and it is met when walked, as a block', ru.stop === 'blocked' && ru.blocked && ru.blocked.x === 7 && ru.blocked.y === 5, JSON.stringify(ru));
  Game.mapSeen = seen0;

  // --- walled in, with an unseen pocket: the line names only seen walls ---
  // 7,5 and 8,4 are fast creeks (seen). 8,6 is unseen, with a rockfall on
  // its north side; past it 7,6 and 8,7 are fast creeks too, so there is no
  // way home even blind. The line may name the creeks, never the rockfall
  // on ground the bearer has not seen.
  await quietLog(() => board({ walled: true }));
  const t86 = Game.tileAt(8, 6); delete t86.needsBridge; t86.blockFrom = { dx: 0, dy: -1, type: 'rockfall' }; t86.revealed = false;
  for (const [x, y] of [[7, 6], [8, 7]]) Game.tileAt(x, y).needsBridge = true;
  Game.mapSeen = function (x, y) { if (x === 8 && y === 6) return false; return seen0.apply(this, arguments); };
  const pocket = NWH();
  ok('walled with an unseen pocket: no way home, the creek named, the unseen rockfall not', /No way home/.test(pocket || '') && /creek runs fast/.test(pocket || '') && !/hands cannot clear/.test(pocket || ''), pocket);
  Game.mapSeen = seen0;

  console.log(`\nstranded: ${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e.stack); process.exit(1); });
