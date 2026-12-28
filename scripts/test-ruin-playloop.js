#!/usr/bin/env node
// test-ruin-playloop.js: a ruin is a place to scavenge in the play loop, as
// on the classic map (ledger C10, field lane 2026-12-28). The classic map
// walked you onto the ruin and its rubble offered Forage, which scavenges the
// ruin's loot (cans, a medicine cabinet, the first search's book). The play
// loop's dawn never aimed a way at it: Forage plans only plant ground, and
// Explore only landmarks and fog, so in 16 runs the ruin was reached twice.
// Claims:
// 1. A ruin you know of, not yet worked, is an Explore spot (target.ruin),
//    ranked with the found spots; a ruin in fog is never offered.
// 2. Worked with something left, it says what you saw (tileInfo); picked
//    clean, it is no longer offered.
// 3. Standing there, the place offers Forage, and Forage takes from the
//    ruin's loot through the classic verb.
// 4. The play-loop bot takes the spot after a food day, as a landmark.
// Usage: node scripts/test-ruin-playloop.js [seed]
'use strict';
const path = require('path');
const { loadGame, setupGame, quietLog } = require(path.join(__dirname, 'sim-harness.js'));
const PL = require(path.join(__dirname, 'policies', 'playloop.js'));
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log('ok - ' + n); } else { fail++; console.log('FAIL - ' + n + (x ? ' :: ' + x : '')); } };
const J = JSON.stringify;

(async () => {
  const seed = Number(process.argv[2]) || 71001;
  const { Game: G } = await loadGame({ seed });
  await quietLog(() => setupGame(G, 'Columbus, Ohio'));
  let r = null;
  G.map.tiles.forEach((row, y) => row.forEach((t, x) => { if (t.type === 'ruin') r = { x, y }; }));
  ok('scene: this world has a ruin', !!r);
  if (!r) { console.log(`\n${pass} passed, ${fail} failed`); process.exit(1); }
  const t = G.tileAt(r.x, r.y);
  const spots = () => ((G.journeyKinds().find(k => k.id === 'explore') || { plans: [] }).plans).filter(p => p.target && p.target.ruin);
  // The way to it is ground you walked: an L of lit squares from where you
  // stand, the ruin's own square last.
  let x = G.map.px, y = G.map.py;
  while (x !== r.x) { x += Math.sign(r.x - x); G.tileAt(x, y).revealed = true; }
  while (y !== r.y) { y += Math.sign(r.y - y); G.tileAt(x, y).revealed = true; }
  // Its own square in fog (the way up to it lit): nothing said of it.
  t.revealed = false;
  ok('a ruin in fog is not offered, even with the way up to it known', spots().length === 0 && !G.mapSeen?.(r.x, r.y), J(spots().map(p => p.target)));
  t.revealed = true;
  const sp = spots()[0];
  ok('a ruin you know of, not yet worked, is an Explore spot', !!sp && sp.target.x === r.x && sp.target.y === r.y && sp.target.ruin === 'ruin' && !sp.target.spotSay, J(sp && sp.target));
  const ex = G.journeyKinds().find(k => k.id === 'explore');
  ok('it ranks with the found spots, ahead of fog', ex.plans[0].target.ruin === 'ruin' || !!ex.plans[0].target.landmark, J(ex.plans.slice(0, 3).map(p => p.target)));
  // The bot: a fed day behind it, the spot is the day.
  {
    // pantryDays 4: a day when, with no spot, food comes first.
    const P = PL.field.surface(G), ctx = { plDawnKind: 'forage' };
    const st = Object.assign({}, P.status(), { pantryDays: 4 });
    const ck = PL.sense.chooseKind(P, ctx, st);
    ok('the play-loop bot takes the ruin after a food day', !!ck && ck.id === 'explore' && !!ck.plans[0].target.ruin, J(ck && { id: ck.id, t: ck.plans[0].target }));
  }
  // Known held (a prepared word, as the fire or a scout gives it): the
  // sealed cellar has its own held way, so it is not an old place to scavenge.
  {
    G.heldKnown(r.x, r.y); // makes the held store
    const I = G.state.held.intel, key = 'test_ruin_word';
    I[key] = { state: 'held', mid: null, how: 'heard', who: null, day: G.state.day || 1, x: r.x, y: r.y };
    ok('a ruin known to be held is left to its held way, not offered to scavenge', spots().length === 0, J(spots().map(p => p.target)));
    I[key].state = 'clear';
    ok('known clear, it is an old place to scavenge again', spots().length === 1, J(spots().map(p => p.target)));
    delete I[key];
  }
  // Standing there: Forage on its rubble, the classic scavenge.
  G.map.px = r.x; G.map.py = r.y; t.visited = true;
  const acts = G.areaActions().map(a => a.label);
  ok('at the ruin the place offers Forage', acts.includes('Forage'), J(acts));
  const loot0 = (t.loot || []).length, inv0 = J(G.state.scholar.inventory);
  const fa = G.areaActions().find(a => a.label === 'Forage');
  await quietLog(() => G.areaDo(fa.cx, fa.cy, 'Forage'));
  ok('Forage scavenges the ruin: its loot is taken into the pack', (t.loot || []).length < loot0 && J(G.state.scholar.inventory) !== inv0, J({ loot0, loot: (t.loot || []).length }));
  // Worked with something left: the row says what you saw.
  if ((t.loot || []).length) {
    G.map.px = 4; G.map.py = 4;
    const s2 = spots()[0];
    ok('worked with something left, the spot says what you saw there', !!s2 && s2.target.spotSay === G.tileInfo(r.x, r.y).text, J(s2 && s2.target));
  } else ok('worked with something left, the spot says what you saw there (scene: loot left)', false, 'no loot left after one forage');
  t.loot = [];
  G.map.px = 4; G.map.py = 4;
  ok('picked clean, it is no longer offered', spots().length === 0, J(spots().map(p => p.target)));
  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
