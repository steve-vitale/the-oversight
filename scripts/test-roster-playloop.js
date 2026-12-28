#!/usr/bin/env node
// The villager roster in the play loop (ledger C12, villager-roster). Steve
// 2026-11-15: "after system wake-up each character should get access to the
// villager roster which gives you basic build and class stats for each other
// villager". The play loop's menu offered People but threw the player into
// the classic view to read it. It now opens the same roster
// (officeRosterHTML) as a sheet over the day.
// Proves on the real engine and the real screen (scripts/lib/playloop-html.js):
//   - before the System there is no People row (after_the_system);
//   - after it, with a snapshot taken in the hall, People opens a sheet
//     holding officeRosterHTML's own markup, and the classic view stays shut;
//   - Close returns to the day.
// Usage: node scripts/test-roster-playloop.js
'use strict';
const path = require('path');
const ROOT = path.join(__dirname, '..');
const { loadGame, setupGame, quietLog } = require(path.join(ROOT, 'scripts', 'sim-harness.js'));
const PH = require(path.join(ROOT, 'scripts', 'lib', 'playloop-html.js'));

let pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; console.log('ok - ' + name); }
  else { fail++; console.log('FAIL - ' + name + (extra ? ' :: ' + extra : '')); }
}

(async () => {
  const { Game } = await loadGame({ seed: 64111 });
  await quietLog(() => setupGame(Game, 'Columbus, Ohio'));
  PH.render(Game);
  let html = PH.press(Game, '[data-pl="menu"]');
  ok('before the System: no People row', /data-pl-menu="pack"/.test(html) && !/data-pl-menu="people"/.test(html));
  PH.press(Game, '[data-pl="menu-x"]');
  Game.state.systemArrived = true;
  Game.state.scholar.insideHaven = true;
  const snap = Game.takeRosterSnapshot('arrival');
  ok('scene: the hall took a roster', !!snap && Game.officeRoster().available);
  PH.render(Game);
  html = PH.press(Game, '[data-pl="menu"]');
  ok('after it: People is in the menu', /data-pl-menu="people"/.test(html));
  html = PH.press(Game, '[data-pl-menu="people"]');
  const PL = globalThis.Scattering.PlayLoop;
  ok('People opens the roster as a sheet, in the play loop', /pl-roster/.test(html) && !PL.ui.classic, PH.text(html).slice(-300));
  ok('the sheet holds officeRosterHTML\'s own markup', html.includes(Game.officeRosterHTML()) && Game.officeRosterHTML().length > 100);
  html = PH.press(Game, '[data-pl="menu-x"]');
  ok('Close returns to the day', !/pl-roster/.test(html) && !PL.ui.menu);
  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
