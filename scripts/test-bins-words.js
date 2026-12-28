#!/usr/bin/env node
// test-bins-words.js (field lane, 2026-12-28, the lead's call after the bins
// audit): a full pantry's refusal names a way that exists in either view.
// The play loop builds bigger bins from its Stores panel (startStorageBuild);
// the classic has Expand storage. The words "Expand storage to take more"
// named only the classic button. Now the counter (putAwayFinished) and the
// pack's Into the pantry (donateToPantry) say "Bigger bins would take more."
// Control: with the pantry under its cap the same food goes in and nothing
// about bins is said.
// Usage: node scripts/test-bins-words.js [seed]
'use strict';
const path = require('path');
const { loadGame, setupGame, quietLog } = require(path.join(__dirname, 'sim-harness.js'));
let pass = 0, fail = 0;
const ok = (name, cond, extra) => { if (cond) { pass++; console.log('ok - ' + name); } else { fail++; console.log('FAIL - ' + name + (extra ? ' :: ' + extra : '')); } };
(async () => {
  const { Game: G } = await loadGame({ seed: Number(process.argv[2]) || 7 });
  await quietLog(() => setupGame(G, 'Columbus, Ohio'));
  const v = G.state.village, s = G.state.scholar;
  const said = [];
  const say0 = G.say;
  G.say = function (t) { said.push(String(t)); return say0.apply(this, arguments); };
  G.havenStoresAccess = () => 'open';
  const meal = () => ({ name: 'Stew', itemId: 'stew', kcalEach: 900, units: 1, kg: 0.5, foodState: 'cooked', foodKind: 'cooked', safe: true, finished: true, spoilDay: (s.day || 1) + 5 });
  const fill = (room) => { v.pantry = []; const cap = G.pantryCapKcal(); G.stockPantry(cap - room, 'Stored food'); };
  // The counter: a finished batch that does not fit.
  fill(100);
  const stash = G.prepStash(); stash.length = 0; stash.push(meal());
  ok('scene: the batch on the counter is finished food', G.isFinishedFood(stash[0]));
  said.length = 0;
  await quietLog(() => G.putAwayFinished());
  const c = said.join(' | ');
  ok('the counter, full: the batch stays and the words say bigger bins', stash.length === 1 && /Bigger bins would take more\./.test(c), c);
  ok('and never names the classic Expand storage button', !/Expand storage/.test(c), c);
  // The pack: Into the pantry, full.
  fill(100);
  s.inventory = s.inventory || []; s.inventory.push(meal());
  const idx = s.inventory.length - 1;
  said.length = 0;
  await quietLog(() => G.donateToPantry(idx));
  const d = said.join(' | ');
  ok('the pack, full: Into the pantry says bigger bins', /Bigger bins would take more\./.test(d) && !/Expand storage/.test(d), d);
  // Control: room for it, so it goes in and bins are not mentioned.
  fill(5000);
  stash.length = 0; stash.push(meal());
  said.length = 0;
  await quietLog(() => G.putAwayFinished());
  ok('control: with room the batch goes in and nothing is said of bins', stash.length === 0 && !/bins|Expand storage/.test(said.join(' ')), said.join(' | '));
  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
