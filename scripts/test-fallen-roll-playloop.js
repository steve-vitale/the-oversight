#!/usr/bin/env node
// The fallen, in the play loop (ledger C12, fallen-memorial). The classic
// codex kept the village's memorial roll (fallen-memorial.js
// fallenMemorialHTML: every death the bearer knows of, named as they were
// known, day and cause, a bearer's epitaph behind a tap). The play loop
// never showed it. Haven's evening fire now has "The fallen" once someone
// has fallen, opening the same roll.
// Proves on the real engine and the real screen (scripts/lib/playloop-html.js):
//   - nobody fallen: no row (if you don't know, it doesn't show);
//   - a resident killed at Haven (hurtVillager, the real death pipeline):
//     the row says one name, and opening it draws fallenMemorialHTML's own
//     markup with their name as the roll keeps it;
//   - opening it runs nothing (no time, no food);
//   - Back closes it.
// Usage: node scripts/test-fallen-roll-playloop.js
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
  const { Game } = await loadGame({ seed: 64121 });
  await quietLog(() => setupGame(Game, 'Columbus, Ohio'));
  ok('nobody fallen: no row', !Game.havenGatherings().some(r => r.id === 'fallen'));
  const vid = Game.state.village.roster.find(id => id !== Game.villagerId);
  await quietLog(() => Game.hurtVillager(vid, 999, 'a test fall'));
  const roll = Game.memorialRoll();
  ok('scene: the real death pipeline put them on the roll', roll.length === 1 && roll[0].villagerId === vid, JSON.stringify(roll));
  const row = Game.havenGatherings().find(r => r.id === 'fallen');
  ok('the fire has The fallen, one name', !!row && /One name/.test(row.sub), JSON.stringify(row));
  Game.dayPart = 3; Game.state.scholar.insideHaven = true;
  PH.install(Game);
  let html = PH.render(Game);
  const H = globalThis.Scattering.PlayLoopHaven;
  // Opened from wherever the fire draws its rows; the card is the same.
  H.ui.open = 'fallen';
  const before = { t: Game.state.scholar.dayTicks, k: Game.state.scholar.kcal };
  const card = H.gatherRows(Game.havenGatherings());
  ok('opening it draws the classic roll, their name as the roll keeps it', card.includes(Game.fallenMemorialHTML()) && PH.text(card).includes(roll[0].name), PH.text(card).slice(0, 300));
  const fire = Game.havenFireLines({}).haven.fire;
  ok('the people line, where Haven\'s own rows sit, opens it too', fire.some(r => r.id === 'fallen') && H.peoplePanel({}, fire).includes(Game.fallenMemorialHTML()));
  ok('the people line stays open while the roll is read', H.peopleOpen());
  ok('reading it runs nothing', Game.havenGatherDo('fallen').ok && Game.state.scholar.dayTicks === before.t && Game.state.scholar.kcal === before.k);
  H.ui.open = null;
  ok('closed, the row is back in its place', /data-plh-gather="fallen"/.test(H.gatherRows(Game.havenGatherings())) && /data-plh-gather="fallen"/.test(H.peoplePanel({}, fire)));
  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
