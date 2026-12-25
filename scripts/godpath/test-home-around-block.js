#!/usr/bin/env node
// test-home-around-block.js: "Turn for home" after the way home met a block
// it cannot pass plans the way home again around it (journeys.js
// journeyWalk, journeyHomePlan(avoid)). Found by test-playloop-policy on the
// far-days merge (2026-12-24): a home path planned blind through fog ran
// into a fast creek (no bridge, no wood, no swimmer) and every "Turn for
// home" walked back into the same creek; the play loop's block card came
// back unchanged.
// On the real engine: Haven at h; the bearer two steps off on the diagonal;
// the step east of them a creek that needs a bridge, the step south open
// ground; both in fog, so the first plan goes blind and takes the creek.
// 1. The first walk home is blocked at the creek.
// 2. Turning for home plans around it and reaches Haven.
// 3. Nothing walks through the block on the way around; the creek is kept
//    as met (state.metBlocks), so a fresh way home goes around it too.
// 4. A block since bridged is a way again.
// Failing control (same game): the plan without the met block still goes
// into the creek.
// Mutant: home-replan-ignores-block (scripts/mutants.json).
// Usage: node scripts/godpath/test-home-around-block.js [seed]
'use strict';
const K = require('./lib');

(async () => {
  const seed = Number(process.argv[2]) || 7;
  const T = K.reporter('home-around-block');
  const G = await K.load({ seed });
  await K.newRun(G);
  G.say = () => {};
  const v = G.state.village;
  const h = { x: v.px != null ? v.px : 4, y: v.py != null ? v.py : 4 };
  const A = { x: h.x - 1, y: h.y - 1 }, C = { x: h.x, y: h.y - 1 }, S = { x: h.x - 1, y: h.y };
  const fog = new Set([C.x + ',' + C.y, S.x + ',' + S.y]);
  const seen0 = G.mapSeen;
  G.mapSeen = (x, y) => (fog.has(x + ',' + y) ? false : (seen0 ? seen0.call(G, x, y) : true));
  const setUp = (southBlocked) => {
    for (const q of [A, C, S]) { const t = G.tileAt(q.x, q.y); delete t.blockFrom; t.bridged = false; t.needsBridge = false; t.revealed = !fog.has(q.x + ',' + q.y); }
    const ct = G.tileAt(C.x, C.y); ct.type = 'creek'; ct.needsBridge = true;
    const st = G.tileAt(S.x, S.y); if (st.type === 'creek') st.type = 'meadow';
    if (southBlocked) st.blockFrom = { type: 'fallen_tree', dx: 0, dy: -1 };
    G.state.journey = null; G.map.px = A.x; G.map.py = A.y;
    if (G.tbfight) G.tbfight = null;
  };
  G.woodCount = () => 0;
  G.hasAbility = (id) => (id === 'swimmer' ? false : false);
  T.ok('fixture: Haven, the bearer and two fogged steps on the board', !!(G.tileAt(A.x, A.y) && G.tileAt(C.x, C.y) && G.tileAt(S.x, S.y)));

  // 1-2
  setUp(false);
  const first = G.journeyHomePlan();
  T.ok('the first plan goes blind through the creek', first && first.path[0].x === C.x && first.path[0].y === C.y, JSON.stringify(first && first.path));
  const r1 = G.journeyWalk(true);
  T.ok('the first walk home is blocked at the creek', r1.stop === 'blocked' && r1.blocked && r1.blocked.blockType === 'creek', JSON.stringify(r1));
  T.ok('the creek is kept as met', !!(G.state.metBlocks && G.state.metBlocks[C.x + ',' + C.y] != null), JSON.stringify(G.state.metBlocks));
  T.ok('control: a plan that ignores the met block still takes the creek', (() => { const m = G.state.metBlocks; G.state.metBlocks = null; const p = G.journeyHomePlan(); G.state.metBlocks = m; return p && p.path[0].x === C.x && p.path[0].y === C.y; })());
  T.ok('a fresh way home (no journey) goes around the met creek too', (() => { const j = G.state.journey; G.state.journey = null; const p = G.journeyHomePlan(); G.state.journey = j; return p && !(p.path[0].x === C.x && p.path[0].y === C.y); })());
  const stood = []; const tt = G.travelTo; G.travelTo = function (x, y) { const r = tt.apply(this, arguments); stood.push(G.map.px + ',' + G.map.py); return r; };
  const r2 = G.journeyWalk(true);
  G.travelTo = tt;
  T.ok('nothing walked through the block: the creek was never stood on', stood.indexOf(C.x + ',' + C.y) < 0 && stood.length >= 2, stood.join(' '));
  T.ok('turning for home plans around the creek and reaches Haven', r2.stop === 'home' && G.map.px === h.x && G.map.py === h.y, JSON.stringify(r2) + ' at ' + G.map.px + ',' + G.map.py);

  // 4. bridged since (a fresh run: the walk above showed the ground around)
  await K.newRun(G);
  G.say = () => {};
  setUp(false);
  G.tileAt(S.x, S.y).blockFrom = { type: 'fallen_tree', dx: 0, dy: -1 };
  G.journeyWalk(true);
  G.tileAt(C.x, C.y).bridged = true;
  const st4 = []; const tt4 = G.travelTo; G.travelTo = function (x, y) { const r = tt4.apply(this, arguments); st4.push(G.map.px + ',' + G.map.py); return r; };
  const r4 = G.journeyWalk(true);
  G.travelTo = tt4;
  T.ok('a creek bridged since is a way again: home over the bridge', r4.stop === 'home' && G.map.px === h.x && G.map.py === h.y && st4[0] === C.x + ',' + C.y, JSON.stringify(r4) + ' ' + st4.join(' '));
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
