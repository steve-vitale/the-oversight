#!/usr/bin/env node
// What you know of them, in the play loop (ledger C3/C5: journal,
// codex-people). Steve 2026-12-15: "Yes villagers should be constant info
// source and vice versa." The classic codex kept a page per person (app.js
// peopleSection: what they did before, what they want, what they speak,
// promises, traits, their own words, notes, and codex-people's depth: how
// well you know them, what they think of you). The play loop never opened
// it. That page now lives in journal.js (journalPersonHTML, moved, not
// copied: the classic codex calls it too) and the play loop's person card
// opens it ("What you know").
// Proves on the real engine and the real screen (scripts/lib/playloop-html.js):
//   - the classic codex and the play loop draw the same page for a person;
//   - the person card offers What you know, and it opens their page with
//     codex-people's depth in it;
//   - if you don't know, it doesn't show: before you learn their work, the
//     page asks; once a talk teaches it (journalLearn 'past'), it says it;
//   - Back returns to their card.
// Usage: node scripts/test-person-journal-playloop.js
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
  const { Game } = await loadGame({ seed: 64101 });
  await quietLog(() => setupGame(Game, 'Columbus, Ohio'));
  const vid = Game.havenPeople()[0].vid;
  const occ = (Game.data.villagers.find(v => v.id === vid) || {}).formerOccupation;
  ok('scene: a resident with a past', !!vid && !!occ);
  let e = Game.journalPerson(vid);
  const page = Game.journalPersonHTML(vid, { e, depth: Game.personDepthHTML(vid, e) });
  ok('if you don\'t know their work, the page asks', /What did they do before\?/.test(page) && !page.includes(occ), PH.text(page).slice(0, 200));
  ok('an unknown asks once, with one question mark', !/\?\s*\?/.test(PH.text(page)) && /What do they want\?/.test(page), PH.text(page).slice(0, 200));
  ok('a stranger has no chapter yet (codex-people depth 0)', Game.personDepthHTML(vid, e) === '');

  const H = (PH.install(Game), globalThis.Scattering.PlayLoopHaven);
  Game.dayPart = 3;
  PH.render(Game);
  H.ui.open = 'person'; H.ui.vid = vid;
  let html = PH.render(Game);
  ok('their card offers What you know', /data-plh="know"/.test(html) && /What you know/.test(PH.text(html)));
  html = PH.press(Game, '[data-plh="know"]');
  const shown = (html.match(/<div class="pl-body">([\s\S]*?)<\/div>\s*<div class="pl-foot-row">/) || [])[1] || '';
  ok('it opens their page, the same the classic codex draws', /pl-know/.test(html) && shown.trim() === Game.journalPersonHTML(vid, { e: Game.journalPerson(vid), depth: Game.personDepthHTML(vid, Game.journalPerson(vid)) }).trim(), PH.text(html).slice(0, 300));

  // Learned by talk: their name and their work (journalLearn, as the
  // conversation's past topic files it), and the codex-people chapter.
  await quietLog(() => { Game.journalLearn(vid, 'name', String(Game.data.villagers.find(v => v.id === vid).name).split(' ')[0], { how: 'told' }); Game.journalLearn(vid, 'occupation', occ, { sure: true }); Game.checkPersonLevel(vid); });
  html = PH.render(Game);
  e = Game.journalPerson(vid);
  ok('once a talk teaches their work, the page says it', PH.text(html).includes(occ), PH.text(html).slice(0, 300));
  ok("named, the page carries codex-people's chapter", Game.personDepthHTML(vid, e).length > 0 && html.includes(Game.personDepthHTML(vid, e)), PH.text(html).slice(0, 400));
  html = PH.press(Game, '[data-plh="back"]');
  ok('Back returns to their card', /data-plh="know"/.test(html) && !/pl-know/.test(html));

  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
