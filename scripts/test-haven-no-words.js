#!/usr/bin/env node
// No shared words, at Haven's fire (ledger C12/C5, conversation). Steve
// 2026-12-15: "Yes villagers should be constant info source and vice versa."
// The classic person card gave someone you share no tongue with three ways
// to reach them (app.js: Read them, Gesture, Draw; game.js nonverbalRead,
// nonverbalGesture, nonverbalDraw). The play loop's person card had none:
// only Talk, which they cannot follow.
// Proves on the real engine and the real screen (scripts/lib/playloop-html.js):
//   - a resident who shares no words with you (seed 64091, as generated) has
//     Without words on their card, with its cost; behind it Read them, the
//     classic five gestures and four drawings;
//   - each runs its classic function: 10 kcal, the engine's own line in the
//     log, and gestures and drawings take one of the classic choices;
//   - "Ask about" (words) is not offered to them;
//   - control: someone you share words with does not get it.
// Usage: node scripts/test-haven-no-words.js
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
const J = o => JSON.stringify(o);

(async () => {
  const { Game } = await loadGame({ seed: 64091 });
  await quietLog(() => setupGame(Game, 'Columbus, Ohio'));
  const ids = Game.state.village.roster.filter(id => id !== Game.villagerId);
  const mute = ids.find(id => (Game.commLevel(id) || {}).level === 'none');
  const talker = ids.find(id => (Game.commLevel(id) || {}).level === 'full');
  ok('scene: someone at Haven shares no words with you, someone else does', !!mute && !!talker);
  const acts = Game.havenPersonActs(mute).map(a => a.id);
  ok('their card has Without words', acts.includes('nowords'), J(acts));
  ok('words are not offered to them (no Ask about)', !acts.includes('askabout'), J(acts));
  const nw = Game.havenPersonActs(mute).find(a => a.id === 'nowords');
  ok('behind it: Read them, Gesture and Draw in the dirt', J(nw.opts.map(o => o.id)) === J(['read', 'gesture', 'draw']) && nw.opts[1].opens === 'gesture' && nw.opts[2].opens === 'draw', J(nw.opts));
  const g = Game.havenPersonActs(mute).find(a => a.id === 'gesture'), d = Game.havenPersonActs(mute).find(a => a.id === 'draw');
  ok('a step further: the classic five gestures and four drawings, not on the card itself', g.behind && d.behind && J(g.opts.map(o => o.id)) === J(['friendly', 'food', 'follow', 'danger', 'count']) && J(d.opts.map(o => o.id)) === J(['food', 'water', 'danger', 'shelter']));
  ok('it says what each try costs', /10 kcal/.test(nw.sub), nw.sub);
  const ctrl = Game.havenPersonActs(talker).map(a => a.id);
  ok('control: someone you share words with gets none of them', !ctrl.includes('nowords'), J(ctrl));

  const s = Game.state.scholar;
  for (const [act, arg, re] of [['nowords', 'read', /^👁/], ['gesture', 'friendly', /^👋/], ['draw', 'water', /^💧/]]) {
    s.kcal = 1000;
    const said = [], say = Game.say;
    Game.say = function (t) { said.push(String(t)); return say.apply(this, arguments); };
    const r = Game.havenPersonDo(mute, act, arg);
    Game.say = say;
    ok(`${arg}: runs the classic function (10 kcal, its own line)`, r.ok && s.kcal === 990 && said.some(t => re.test(t)), J({ r, kcal: s.kcal, said }));
  }
  ok('no choice runs nothing', Game.havenPersonDo(mute, 'nowords', null).ok === false);

  // The real person card, drawn by the play loop.
  const H = globalThis.Scattering.PlayLoopHaven || (PH.install(Game), globalThis.Scattering.PlayLoopHaven);
  Game.dayPart = 3; // the evening, at Haven
  PH.render(Game);
  H.ui.open = 'person'; H.ui.vid = mute;
  const html = PH.render(Game);
  const t = PH.text(html);
  ok('the play loop draws Without words on their card, and not the steps behind it', /Without words/.test(t) && /share no words/.test(t) && !/data-plh-do="gesture"/.test(html), t.slice(0, 400));
  const t1 = PH.text(PH.press(Game, '[data-plh-do="nowords"]'));
  ok('pressing it opens Read them, Gesture, Draw in the dirt', /Read them/.test(t1) && /Gesture/.test(t1) && /Draw in the dirt/.test(t1) && !/Wave hello/.test(t1), t1.slice(0, 400));
  const t1g = PH.text(PH.press(Game, '[data-plh-do="gesture"]'));
  ok('Gesture opens the five', /Wave hello/.test(t1g) && /Hold up fingers/.test(t1g), t1g.slice(0, 400));
  PH.press(Game, '[data-plh="back"]'); PH.press(Game, '[data-plh-do="nowords"]');
  s.kcal = 1000;
  const t2 = PH.text(PH.press(Game, '[data-plh-do="nowords"][data-arg="read"]'));
  ok('pressing Read them says what you read in them on the card', /keeps|watching|hovers|moves like|goes quiet|loose-shouldered|gives nothing away|jaw is tight|pale and slow|distance|flinches|fidgeting|too relaxed/.test(t2) && s.kcal === 990, t2.slice(0, 300));

  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
