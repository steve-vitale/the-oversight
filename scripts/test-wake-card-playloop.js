#!/usr/bin/env node
// Who you are now, in the play loop (ledger C12, villager-roster). The
// classic view shows the succession's wake card after a bearer dies
// (app.js inline 'wake': wakeCardHTML, "I am <name> now", dismissWakeCard).
// The play loop owns the screen after a death, so its players never saw it:
// the card stayed unseen for the rest of the run. Now the play loop's
// fallen card is followed by the same card, in its own markup and words.
// Proves on the real engine and the real screen (scripts/lib/playloop-html.js):
//   - a real death (playerDeath) draws the fallen card first, not the wake card;
//   - carrying on draws "Who you are now" with the classic card's markup:
//     the new body's name and "Gone with <old name>";
//   - "I am <name> now" marks it seen, as the classic button does, and it
//     is not drawn again;
//   - control: a card from an older death (days before) is not drawn.
// Seed 64081 (not a goal or confirm seed).
// Usage: node scripts/test-wake-card-playloop.js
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
  const { Game } = await loadGame({ seed: 64081 });
  await quietLog(() => setupGame(Game, 'Columbus, Ohio'));
  const oldName = Game.displayName(Game.villagerId);
  const oldId = Game.villagerId;
  await quietLog(() => Game.playerDeath('a test fall'));
  ok('scene: a new bearer woke', !Game.over && Game.villagerId && Game.villagerId !== oldId);
  const card = Game.pendingWakeCard();
  ok('scene: the engine holds an unseen wake card', !!card && card.oldId === oldId, JSON.stringify(card && [card.oldId, card.oldName]));
  let html = PH.render(Game);
  ok('the death is told first', /pl-fallen/.test(html) && /data-pl="fallen"/.test(html) && !/data-pl="wake"/.test(html), PH.text(html).slice(0, 200));
  html = PH.press(Game, '[data-pl="fallen"]');
  const t = PH.text(html);
  ok('carrying on draws who you are now', /Who you are now/.test(t) && /data-wake-card/.test(html), t.slice(0, 300));
  ok('it names the new body and what went with the old', t.includes(card.name) && t.includes('Gone with ' + String(card.oldName).split(' ')[0]), t.slice(0, 400));
  ok('its button is the classic one', /data-pl="wake"/.test(html) && t.includes(`I am ${String(card.name).split(' ')[0]} now`), t.slice(-200));
  html = PH.press(Game, '[data-pl="wake"]');
  ok('"I am ... now" marks it seen', Game.state.wakeCard.seen === true && !Game.pendingWakeCard());
  ok('it is not drawn again', !/data-wake-card/.test(html) && !/data-pl="wake"/.test(html));

  // Control: a card from a death days ago is not drawn.
  Game.state.wakeCard.seen = false;
  Game.state.wakeCard.day = (Game.state.scholar.day || 1) - 5;
  html = PH.render(Game);
  ok('control: a card from an older death is not drawn', !/data-wake-card/.test(html), PH.text(html).slice(0, 200));

  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
