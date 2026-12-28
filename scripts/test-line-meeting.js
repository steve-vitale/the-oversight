#!/usr/bin/env node
// test-line-meeting.js (C7, world lane 2026-12-28; Steve: "Right now, you
// can't talk to people or interact with most things"): another haven's
// person, walking their snare line, is met face to face out in the field.
// The place offers speaking with them and a gift for their fire, which run
// the village card's own villageTalk and villageShareFood. Who is there is
// fieldStores.js's own model (lineWalker, lineRoute, lineSeenBy), not a new one.
// Real game (sim-harness): fieldStoreActions, fieldStoreDo.
// PREPARED: one neighbour's fire, its wire and its person on a run of wild
// ground; knowing that haven is stubbed (knowsVillage), the gate under test
// in the last control.
// Usage: node scripts/test-line-meeting.js [seed]
'use strict';
const path = require('path');
const { loadGame, setupGame, quietLog } = require(path.join(__dirname, 'sim-harness.js'));
let pass = 0, fail = 0;
const ok = (name, cond, extra) => { if (cond) { pass++; console.log('ok - ' + name); } else { fail++; console.log('FAIL - ' + name + (extra ? ' :: ' + extra : '')); } };

(async () => {
  const { Game: G } = await loadGame({ seed: Number(process.argv[2]) || 7 });
  await quietLog(() => setupGame(G, 'Columbus, Ohio'));
  const s = G.state.scholar, tiles = G.map.tiles;
  const ov = G.state.otherVillages[0];
  G.state.otherVillages = [ov];
  s.day = 20; s.insideHaven = false; s.exiled = false;
  let P = null; for (let y = 1; y < 8 && !P; y++) for (let x = 1; x < 6 && !P; x++) if ([0, 1, 2, 3].every(k => G.isWildTile(x + k, y))) P = { x, y };
  ok('fixture: a run of wild ground', !!P);
  for (const row of tiles) for (const t of row) t.traps = [];
  const at = k => tiles[P.y][P.x + k];
  Object.assign(ov, { x: P.x, y: P.y, trust: 20, pantryKcal: 0, lastTalkDay: 0, lastGiftDay: 0, roster: [{ id: 'p1', name: 'Ada Bell', age: 40, alive: true, temperament: 'warm', personality: { temperament: 'warm' } }] });
  at(2).traps = [{ recipeId: 'snare', owner: ov.id, setDay: s.day, uses: 10, mx: 4, my: 4 }];
  const known0 = G.knowsVillage; G.knowsVillage = v => v === ov ? true : known0.call(G, v);
  const food = () => { s.inventory = [{ id: 'smoked_fish', name: 'Smoked fish', kcalEach: 400, units: 3, foodKind: 'fish', foodState: 'smoked' }]; };
  const said = []; const say0 = G.say; G.say = function (t) { said.push(String(t)); return say0.apply(this, arguments); };
  const stand = (k, part) => { G.map.px = P.x + k; G.map.py = P.y; G.dayPart = part; };
  const rows = () => G.fieldStoreActions();
  const meetId = 'meet:' + ov.id, giftId = 'meetgift:' + ov.id;

  // ---- 1. Met on their line ----
  food(); stand(3, 0);
  const r1 = rows(), meet = r1.find(a => a.id === meetId);
  ok('the morning walker of their line is met a tile past their wire', !!meet && meet.label === 'Speak with Ada Bell of ' + ov.name && meet.now === true, JSON.stringify(r1.map(a => a.id + ' ' + a.label)));
  ok('a gift for their fire is offered with food in the pack', r1.some(a => a.id === giftId), JSON.stringify(r1.map(a => a.id)));
  said.length = 0; const t0 = ov.trust;
  const talk = await quietLog(() => G.fieldStoreDo(meetId));
  ok('speaking runs villageTalk face to face: trust grows, the day is spent with them', talk.ok && ov.trust > t0 && ov.lastTalkDay === s.day, JSON.stringify({ talk, t0, trust: ov.trust }));
  ok('it is told as meeting them on their line, not sitting at their fire', said.some(l => /You stop with Ada Bell of /.test(l)) && !said.some(l => /^You sit with /.test(l)), JSON.stringify(said));
  ok('one talk a day: the row is gone once spoken', !rows().some(a => a.id === meetId));
  const p0 = G.playerPackKcal(), k0 = ov.pantryKcal, gt0 = ov.trust; said.length = 0;
  const gift = await quietLog(() => G.fieldStoreDo(giftId));
  ok('the gift leaves the pack for their pantry (villageShareFood)', gift.ok && p0 - G.playerPackKcal() >= 700 && ov.pantryKcal - k0 >= 700 && ov.trust > gt0, JSON.stringify({ gift, p0, p: G.playerPackKcal(), k0, k: ov.pantryKcal }));
  ok('the gift is handed to them to carry home', said.some(l => /You hand Ada Bell /.test(l)), JSON.stringify(said));
  s.inventory = []; s.day++; stand(3, 0);
  ok('no gift row with an empty pack', rows().some(a => a.id === meetId) && !rows().some(a => a.id === giftId));

  // ---- 2. Controls ----
  food(); stand(3, 2);
  ok('control: past midday their walker is home, nobody to meet', !rows().some(a => /^meet/.test(a.id)), JSON.stringify(rows().map(a => a.id)));
  const t1 = ov.trust, p1 = G.playerPackKcal();
  const forged = await quietLog(() => [G.fieldStoreDo(meetId), G.villageTalk(ov.id, { met: { name: 'Ada Bell' } }), G.villageShareFood(ov.id, { giftKcal: 700, met: { name: 'Ada Bell' } })]);
  ok('control: a meeting nobody is there for is refused, a passed-in walker is not taken on trust', !forged[0].ok && forged[1] == null && forged[2] == null && ov.trust === t1 && G.playerPackKcal() === p1, JSON.stringify({ forged, t1, trust: ov.trust }));
  stand(3, 0); at(2).traps = [];
  ok('control: no wire of theirs, no walk, nobody met', !rows().some(a => /^meet/.test(a.id)));
  at(2).traps = [{ recipeId: 'snare', owner: ov.id, setDay: s.day, uses: 10, mx: 4, my: 4 }];
  stand(1, 0);
  ok('control: at their fire the village card speaks for them, not the line', !rows().some(a => /^meet/.test(a.id)));
  stand(3, 0); G.knowsVillage = v => v === ov ? false : known0.call(G, v);
  ok('control: a haven you do not know is not named or offered', !rows().some(a => /^meet/.test(a.id)), JSON.stringify(rows().map(a => a.label)));
  G.knowsVillage = known0;
  G.say = say0;

  console.log(`\ntest-line-meeting: ${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
