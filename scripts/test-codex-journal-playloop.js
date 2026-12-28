#!/usr/bin/env node
// The journal in the play loop (ledger C3: journal). The classic codex kept
// the list of everyone you have met (journal.js peopleJournal, drawn by
// app.js peopleSection), the journal's opening line (journalOpening) and the
// Haven roster's work label (occupationLabel, gated until learned). The play
// loop's ••• menu already had a Codex row; this proves it opens that same
// codex screen (no second codex is built), that the screen draws the list
// and the opening line, and that a person's card at the fire now names
// their work once you know it, and only then.
// Proves on the real engine and the real screen (scripts/lib/playloop-html.js);
// app.js is DOM-only, so what codexScreen draws is read from its source.
// Usage: node scripts/test-codex-journal-playloop.js
'use strict';
const fs = require('fs');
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
  const { Game } = await loadGame({ seed: 64107 });
  await quietLog(() => setupGame(Game, 'Columbus, Ohio'));
  const PL = PH.install(Game);
  const S = globalThis.Scattering;
  let opened = 0;
  S.ui.codexScreen = () => { opened++; };

  // The menu's Codex row, under the journal's own name.
  PL.ui.menu = true;
  let html = PH.render(Game);
  const label = Game.journalName ? Game.journalName() : 'Codex';
  ok('the play loop menu has the Codex row, under the journal\'s name', /data-pl-menu="codex"/.test(html) && PH.text(html).includes(label), PH.text(html).slice(0, 200));
  PH.press(Game, '[data-pl-menu="codex"]');
  ok('the Codex row opens the codex screen (app.js codexScreen)', opened === 1, 'opened ' + opened);

  // What that screen draws: the classic codex, the same one (no copy).
  const app = fs.readFileSync(path.join(ROOT, 'src', 'js', 'app.js'), 'utf8');
  const fnBody = name => { const i = app.indexOf(`function ${name}(`); if (i < 0) return ''; const j = app.indexOf('\n  function ', i + 10); return app.slice(i, j < 0 ? i + 20000 : j); };
  const codex = fnBody('codexScreen'), people = fnBody('peopleSection');
  ok('the codex screen draws everyone you have met (peopleSection -> Game.peopleJournal)', /\$\{peopleSection\(\)\}/.test(codex) && /Game\.peopleJournal\(\)/.test(people));
  ok('the codex screen opens with the journal\'s line (Game.journalOpening)', /Game\.journalOpening\(\)/.test(codex));
  const pl = fs.readFileSync(path.join(ROOT, 'src', 'js', 'playloop.js'), 'utf8');
  ok('the play loop hands the row to that screen, not a play-loop copy', /k === 'codex' && u\.codexScreen\) u\.codexScreen\(\)/.test(pl));
  const folks = Game.peopleJournal();
  ok('this engine lists the people you know for that screen', Array.isArray(folks) && folks.length > 0, JSON.stringify(folks && folks.length));

  // A person's card at the fire: their work beside their name once known.
  PL.ui.menu = false;
  const H = S.PlayLoopHaven;
  Game.dayPart = 3;
  const vid = Game.havenPeople()[0].vid;
  const occ = (Game.data.villagers.find(v => v.id === vid) || {}).formerOccupation;
  ok('scene: a resident with a past', !!vid && !!occ);
  PH.render(Game);
  H.ui.open = 'person'; H.ui.vid = vid;
  html = PH.render(Game);
  const brow = () => ((html.match(/pl-person"><div class="pl-eyebrow">([^<]*)</) || [])[1] || '');
  ok("if you don't know their work, their card doesn't show it", !!brow() && !brow().includes(occ) && Game.occupationLabel(vid) === null, brow());
  await quietLog(() => Game.journalLearn(vid, 'occupation', occ, { sure: false }));
  html = PH.render(Game);
  ok('an unsure claim shows with its question mark', brow().includes(' — ' + occ + '?'), brow());
  await quietLog(() => Game.journalLearn(vid, 'occupation', occ, { sure: true }));
  html = PH.render(Game);
  ok('once known, their card names their work beside their name', brow().includes(' — ' + occ) && brow() === brow().replace(occ + '?', occ), brow());

  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
