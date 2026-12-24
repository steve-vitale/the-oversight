#!/usr/bin/env node
// test-playloop-knack.js: the play-loop bot answers the first-knack sheet
// (app.js knackSheet, "Something changed in you"), as a player must: the
// sheet is modal and opens when Game.knackDue. It reads only what the sheet
// shows (name, description; knack-sheet.js) and picks what a food-first
// player's days use. PL_NOKNACK=1 is the old bot, the failing control: the
// sheet stays unanswered and the bearer holds no ability.
// Usage: node scripts/test-playloop-knack.js
'use strict';
const path = require('path');
const ROOT = path.resolve(__dirname, '..');
const K = require(path.join(ROOT, 'scripts', 'godpath', 'lib.js'));
const PL = require(path.join(ROOT, 'scripts', 'policies', 'playloop.js'));
const KS = require(path.join(ROOT, 'scripts', 'policies', 'knack-sheet.js'));

let pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; process.stdout.write('ok - ' + name + '\n'); }
  else { fail++; process.stdout.write('FAIL - ' + name + (extra ? ' :: ' + extra : '') + '\n'); }
}
function withEnv(k, v, fn) { const was = process.env[k]; if (v == null) delete process.env[k]; else process.env[k] = v; try { return fn(); } finally { if (was == null) delete process.env[k]; else process.env[k] = was; } }

(async () => {
  // The reader: only the sheet's words, food first, first on ties.
  const sheet = [
    { id: 'a', name: 'Night Eyes', description: 'The dark stopped bothering you. You see movement.' },
    { id: 'b', name: 'Green Whisper', description: 'The plants lean toward you. Cultivate growing Haven beds: 200 kcal.' },
    { id: 'c', name: 'Iron Gut', description: 'Things that should lay you flat barely slow you down now.' },
  ];
  ok('the reader picks the knack whose text feeds the beds', (KS.pickKnack(sheet) || {}).id === 'b', JSON.stringify(sheet.map(KS.readKnack)));
  ok('without it, the one that lets you eat what others cannot', (KS.pickKnack([sheet[0], sheet[2]]) || {}).id === 'c');
  const tie = [{ id: 'x', name: 'One', description: 'Animals go quiet.' }, { id: 'y', name: 'Two', description: 'Beasts listen.' }];
  ok('a tie goes to the first on the sheet (no coin)', (KS.pickKnack(tie) || {}).id === 'x');
  ok('ids and hidden data are never read: same text, same score', KS.readKnack({ id: 'zz', name: 'Iron Gut', description: sheet[2].description }).score === KS.readKnack(sheet[2]).score);

  // The real game: a new run opens the sheet. One harness per process, so
  // the control (PL_NOKNACK=1, the old bot) presses first, then the bot.
  const Game = await K.load({ seed: 76001 });
  K.newRun(Game);
  const s = Game.state.scholar, P = PL.field.surface(Game);
  const kc = ctx => ctx.plKnackChosen || 0;
  const choices = Game.liveKnackChoices().map(c => c.id), want = (KS.pickKnack(Game.liveKnackChoices()) || {}).id;
  ok('setup: a new run opens the first-knack sheet with three choices', Game.knackDue() && choices.length === 3, JSON.stringify(choices));
  // Through the policy's own upkeep (the press before the dawn screen), as a
  // run calls it.
  const c0 = {};
  PL.playloop.setup(Game, c0);
  withEnv('PL_NOKNACK', '1', () => PL.playloop.upkeep(Game, c0));
  ok('control PL_NOKNACK=1 (the old bot): the sheet stays unanswered, no ability held', !s.knackChosen && !(s.abilities || []).length && Game.knackDue() && !c0.plKnackChosen);
  const c1 = {};
  withEnv('PL_NOKNACK', null, () => PL.playloop.upkeep(Game, c1));
  const held = (s.abilities || []).map(a => a.id);
  ok('the bot answers it: the bearer holds the knack the sheet read best for', s.knackChosen && held.length === 1 && held[0] === want && kc(c1) === 1, JSON.stringify({ held, want }));
  ok('answered, the sheet is no longer due', Game.knackDue() === false);
  const c2 = {};
  PL.knack.answerKnack(P, c2);
  ok('answered once: a second press does nothing', (s.abilities || []).length === 1 && !c2.plKnackChosen);

  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
