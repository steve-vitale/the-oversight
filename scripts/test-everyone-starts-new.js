#!/usr/bin/env node
// test-everyone-starts-new.js (field lane C18, 2026-12-28). Steve: "When the
// game starts, everyone is supposed to be new. This is a widespread error. The
// start of the game is an instant change for everyone in the world, it
// happens all at once." Proves, through newGame and the hall meal:
//   - the original body is a founder like the other eleven: no arrival day of
//     its own, not new to Haven, and it eats at the hall as a founder does
//     (no half ration at trust 15 on day 1);
//   - a circle drawn at the start is strangers who sat together, not friends:
//     no pair starts with a circle's +25 affinity;
//   - nobody is a newcomer at the start (party-bond isNewcomer), and someone
//     who arrives later still is, for 14 days.
// Control: against the old code the original body has an arrival day, eats a
// half ration and the founders start in circles.
// Usage: node scripts/test-everyone-starts-new.js [seed]
'use strict';
const path = require('path');
const { loadGame, setupGame, quietLog } = require(path.join(__dirname, 'sim-harness.js'));
let pass = 0, fail = 0;
const ok = (name, cond, extra) => { if (cond) { pass++; console.log('ok - ' + name); } else { fail++; console.log('FAIL - ' + name + (extra ? ' :: ' + extra : '')); } };
(async () => {
  const { Game: G } = await loadGame({ seed: Number(process.argv[2]) || 7 });
  await quietLog(() => setupGame(G, 'Columbus, Ohio'));
  const v = G.state.village, s = G.state.scholar, me = G.villagerId;
  const founders = (v.roster || []).filter(id => id !== me);
  ok('scene: a new game with founders beside the original body', founders.length >= 4, String(founders.length));
  ok('the original body has no arrival day of its own', (v.arrivedDay || {})[me] == null, JSON.stringify(v.arrivedDay || {}));
  ok('and is not new to Haven', G.bearerNewToHaven() === false);
  ok('the circles drawn at the start are strangers who sat together, not friends', (v.groups || []).length > 0 && v.groups.every(g => g.start === true), JSON.stringify(v.groups));
  let maxAff = -Infinity;
  for (const a of founders) for (const b of founders) if (a < b) maxAff = Math.max(maxAff, G.pairAffinity(a, b));
  ok('no two founders start liking each other more than strangers do', maxAff <= 0, String(maxAff));
  ok('nobody is a newcomer at the start', [me, ...founders].every(id => !G.isNewcomer(id)));
  // The hall meal: the original body at its starting trust eats as a founder does.
  ok('scene: the original body starts at trust 15 (under the half-ration line of 30)', (v.trust || {})[me] === 15, String((v.trust || {})[me]));
  v.pantry = []; G.stockPantry(200000, 'test stores', { pieceKcal: 50 });
  const said = [];
  const say0 = G.say; G.say = function (t) { said.push(String(t)); return say0.apply(this, arguments); };
  s.kcal = 0; v.lastPlayerMeal = null;
  await quietLog(() => G.villageMeal());
  const need = G.tableNeed(me);
  ok('day 1: the original body eats the whole need, no half ration', Math.round(s.kcal) === need && !said.some(l => /Half ration/.test(l)), Math.round(s.kcal) + ' of ' + need + ' ' + said.slice(-1));
  // Someone who comes later is new, for 14 days.
  const later = founders[0];
  v.arrivedDay = v.arrivedDay || {};
  v.arrivedDay[later] = (s.day || 1) + 3;
  s.day = (s.day || 1) + 5;
  ok('someone who arrives after the start is a newcomer', G.isNewcomer(later) === true);
  s.day += 14;
  ok('and is known after 14 days', G.isNewcomer(later) === false);
  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
