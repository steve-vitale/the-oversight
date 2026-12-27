#!/usr/bin/env node
// test-traps-caused.js (w5 2026-12-27, agent decision, the lead's order: "the
// same caused rule your line uses (nights set, the real animals on that
// ground, no dice)"): your snare and pit, and the neighbours' snares, close
// when their nights come to one. Real game (sim-harness), the day's own check
// (checkTraps). PREPARED: the ground's animals, whose traps stand where.
// Usage: node scripts/godpath/test-traps-caused.js [seed]
'use strict';
const path = require('path');
const { loadGame, setupGame, quietLog } = require(path.join(__dirname, '..', 'sim-harness.js'));
const K = require('./lib');
let pass = 0, fail = 0;
const ok = (name, cond, extra) => { if (cond) { pass++; console.log('ok - ' + name); } else { fail++; console.log('FAIL - ' + name + (extra ? ' :: ' + extra : '')); } };

(async () => {
  const { Game: G } = await loadGame({ seed: Number(process.argv[2]) || 7 });
  await quietLog(() => setupGame(G, 'Columbus, Ohio'));
  const s = G.state.scholar, v = G.state.village, tiles = G.map.tiles;
  K.noSnareTheft(G);
  const ovs = G.state.otherVillages || []; const at0 = ovs.map(o => [o.x, o.y]);
  G.state.otherVillages = []; // no neighbours for 1 to 5: whether one steals your catch is still drawn
  for (const id of v.roster || []) if (id !== G.villagerId) { G.vpOf(id).knowsSnare = false; G.vpOf(id).knowsPit = false; }
  let W = null; for (let y = 2; y < tiles.length - 2 && !W; y++) for (let x = 2; x < tiles[y].length - 2 && !W; x++) if (G.isWildTile(x, y) && G.isWildTile(x + 1, y)) W = { x, y };
  const T = tiles[W.y][W.x];
  const land = w => { for (const row of tiles) for (const t of row) { t.traps = []; t.trapShy = {}; t.wildlife = {}; } T.wildlife = Object.assign({}, w); s.inventory = []; };
  const mine = (rid, more) => { T.traps = [Object.assign({ recipeId: rid, setDay: s.day, uses: 10, mx: 4, my: 4 }, more || {})]; return T.traps[0]; };
  const count = () => Object.values(T.wildlife).reduce((a, b) => a + b, 0);
  const R = Math.random; let draws = 0;
  const night = async () => { Math.random = () => { draws++; return R(); }; try { await quietLog(() => G.checkTraps()); } finally { Math.random = R; } s.day++; };
  s.day = 20; const mod0 = G.modTarget; let slow = 0, odds = 0.4;
  G.modTarget = function (k, b) { return k === 'tool.decay_slow' ? slow : k === 'hunt.trap_catch' ? odds : mod0.apply(this, arguments); };

  // 1. Yours: three nights on fresh ground, no draw, and an animal off that ground.
  land({ cottontail_rabbit: 6 }); mine('snare');
  await night(); await night();
  ok('two nights at 4 in 10: nothing yet', count() === 6);
  await night();
  ok('the third night your snare holds one, off this ground', count() === 5 && T.trapShy.snare.level === 1, JSON.stringify([T.wildlife, T.trapShy]));
  ok('no draw is made', draws === 0, String(draws));
  land({}); s.tools = [{ recipeId: 'snare', uses: 10 }]; const say0 = G.say, said = []; G.say = t => { said.push(String(t)); }; G.map.px = W.x; G.map.py = W.y; G.setTrap('snare'); G.say = say0;
  ok('setting one does not promise a catch by morning', said.some(t => /You set a Snare here\. Give it a few nights/.test(t)) && !said.some(t => /tomorrow/i.test(t)), said.join(' | '));
  // 2. Better bait closes it sooner; ground that has learned it, later.
  const nights = async (o, shy) => { odds = o; land({ cottontail_rabbit: 6 }); mine('snare'); if (shy) T.trapShy = { snare: { level: shy, day: s.day + 90 } }; let n = 0; while (count() === 6 && n < 30) { await night(); n++; } odds = 0.4; return n; };
  const good = await nights(0.8), wary = await nights(0.4, 2);
  ok('better bait: two nights. Wary ground: six', good === 2 && wary === 6, JSON.stringify({ good, wary }));
  // 3. What it takes is what there is most of.
  land({ cottontail_rabbit: 2, gray_squirrel: 9 }); mine('snare', { near: 1 }); await night();
  ok('it takes the kind there is most of', T.wildlife.gray_squirrel === 8 && T.wildlife.cottontail_rabbit === 2, JSON.stringify(T.wildlife));
  land({}); const bare = mine('snare', { near: 1 }); await night();
  ok('bare ground: nothing, and the night does not count', !s.inventory.length && bare.near === 1);
  land({ white_tailed_deer: 3 }); mine('pit_trap', { uses: 4 }); for (let i = 0; i < 3; i++) await night();
  ok('your pit is the same: three nights, a deer', T.wildlife.white_tailed_deer === 2, JSON.stringify(T.wildlife));
  // 4. A staged injury brings one at once, and costs the snare none of its nights.
  land({ cottontail_rabbit: 6 }); const st = mine('snare', { near: 0.5 }); s.stagedInjury = { day: s.day }; await night();
  ok('a staged injury closes it tonight and leaves its nights as they were', count() === 5 && st.near === 0.5, JSON.stringify(st));
  // 5. Wear: a mender's trap spends a use every other catch.
  const wear = async sl => { slow = sl; land({ cottontail_rabbit: 20 }); const tr = mine('snare'); for (let i = 0; i < 4; i++) { tr.near = 1; s.inventory = []; await night(); } slow = 0; return tr.uses; };
  draws = 0; // (the deer lay where it fell, and where a body lies is drawn: corpses.js)
  const plain = await wear(0), mended = await wear(0.5);
  ok('four catches: four uses gone, or two for a mender, with no draw', plain === 6 && mended === 8 && draws === 0, JSON.stringify({ plain, mended, draws }));

  // 6. The neighbours: the same nights, on the best ground near them that nobody else traps.
  G.state.otherVillages = ovs;
  if (ovs.length) {
    for (const o of ovs) { o.x = 999; o.y = 999; }
    const ov = ovs[0]; land({}); ov.x = W.x; ov.y = W.y + 1; ov.pantryKcal = 0; const E = tiles[W.y][W.x + 1];
    T.wildlife = { cottontail_rabbit: 9 }; E.wildlife = { cottontail_rabbit: 5 };
    G.havenSnareDaily();
    const theirs = () => { const o = []; for (const row of tiles) for (const t of row) for (const tr of (t.traps || [])) if (tr.owner === ov.id) o.push({ t, tr }); return o; };
    ok('they set on the ground with the most', theirs().some(q => q.t === T) && theirs().some(q => q.t === E), JSON.stringify(theirs().map(q => q.t.wildlife)));
    const tr = theirs().find(q => q.t === T).tr; tr.near = 0; T.wildlife = { cottontail_rabbit: 9 };
    draws = 0; for (let i = 0; i < 2; i++) { s.day++; await night(); } const before = !tr.held && count() === 9; await night();
    ok('their snare holds one on the third night too, off the ground, and no draw is made', before && !!tr.held && count() === 8 && draws === 0, JSON.stringify({ before, tr, n: count(), draws }));
    // (the premise changed, the lead's choice 2026-12-27: the catch is part of
    // the food their day already has, so it is fetched and nothing is added)
    const got = G.snareLedger().theirs, had = ov.pantryKcal || 0; await night();
    ok('and it is fetched home, part of the food they already get', !tr.held && G.snareLedger().theirs > got && (ov.pantryKcal || 0) === had, JSON.stringify([had, ov.pantryKcal, got, G.snareLedger().theirs, tr.held]));
    land({ cottontail_rabbit: 9 }); E.wildlife = { cottontail_rabbit: 5 }; mine('snare'); G.havenSnareDaily();
    ok('they leave alone the ground where your snare stands', !theirs().some(q => q.t === T) && theirs().some(q => q.t === E), String(theirs().length));
  } else ok('there are other havens', false);
  ovs.forEach((o, i) => { [o.x, o.y] = at0[i]; }); G.modTarget = mod0;
  console.log(`traps-caused: ${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
