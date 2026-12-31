#!/usr/bin/env node
// The world map beside the detail grid (the agreed sketch, Steve 2026-12-27:
// main play screen "World map + detail grid"). Game.worldInset(r) is the
// world map around the bearer that the green field draws in the board's
// corner; the detail grid is the field itself. It must keep the world
// map's fog: ground the bearer has not seen has no type, no village and no
// Haven ("If you don't know, it doesn't show."), the bearer is at its
// centre, and Haven is marked on its own tile once seen.
// Usage: node scripts/test-green-world-inset.js
'use strict';
const K = require('./godpath/lib');
const T = K.reporter('green-world-inset');

(async () => {
  const G = await K.load({ seed: Number(process.env.TEST_SEED || 7) });
  K.newRun(G);
  T.ok('the field has a world inset', typeof G.worldInset === 'function');
  if (typeof G.worldInset !== 'function') return T.done();
  const v = G.state.village, hx = v.px ?? 4, hy = v.py ?? 4;

  T.section('at Haven');
  let w = G.worldInset(2);
  T.ok('five tiles square around the bearer', w.rows.length === 5 && w.rows.every(r => r.length === 5), JSON.stringify(w.rows.map(r => r.length)));
  T.ok('the bearer is at its centre', w.rows[2][2].you && w.rows[2][2].x === G.map.px && w.rows[2][2].y === G.map.py);
  T.ok('Haven is marked where the bearer stands at Haven', w.rows[2][2].haven === (G.map.px === hx && G.map.py === hy));

  T.section('fog');
  const cells = w.rows.flat();
  const fog = cells.filter(c => !c.you && G.mapSeen(c.x, c.y) == null);
  T.ok('a new run has unseen ground around Haven', fog.length > 0, fog.length);
  T.ok('unseen ground shows no type, village or Haven', fog.every(c => c.seen === null && c.type === null && !c.village && !c.haven), JSON.stringify(fog.filter(c => c.type || c.village || c.haven).slice(0, 2)));
  // Reveal one unseen tile as a villager's account would (shared): it shows its type.
  const f = fog.find(c => G.tileAt(c.x, c.y));
  T.ok('an unseen tile with ground under it exists', !!f);
  if (f) {
    G.state.scholar.seenTiles[f.x + ',' + f.y] = { k: 's' };
    const c = G.worldInset(2).rows.flat().find(q => q.x === f.x && q.y === f.y);
    T.ok('once seen, the tile shows its type as the world map does', c.seen === 'shared' && c.type === G.tileAt(f.x, f.y).type, JSON.stringify(c));
    delete G.state.scholar.seenTiles[f.x + ',' + f.y];
  }

  T.section('away from Haven');
  const from = { x: G.map.px, y: G.map.py };
  let stepped = null;
  for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    G.travelTo(from.x + dx, from.y + dy);
    if (G.map.px !== from.x || G.map.py !== from.y) { stepped = [dx, dy]; break; }
  }
  T.ok('the bearer walks one world tile off Haven', !!stepped);
  if (stepped) {
    w = G.worldInset(2);
    const h = w.rows.flat().find(c => c.x === hx && c.y === hy);
    T.ok('the bearer stays at the centre', w.rows[2][2].you && !w.rows[2][2].haven);
    T.ok('Haven is marked on its own tile, one step back', h && h.haven && h.seen && w.rows[2 - stepped[1]][2 - stepped[0]] === h, JSON.stringify(h));
  }
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
