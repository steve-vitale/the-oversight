#!/usr/bin/env node
// Conversation depth in the play loop's Haven talk (knowing lane 2026-12-28;
// conversation, convo-dialogue, convoTopics, convo-wants, convo-mood,
// convo-scene, convo-beats). The play loop's talk card runs the same engine
// entry points as the classic chat (startConvo, convoUI, convoTurn through
// havenLife.js), so the depth behind them is played there too. One part of
// the classic chat was missing: people think before they answer
// (convoHesitationMs, a "…" shaped by temper and acquaintance, the replies
// held until they speak). The talk card now keeps that pause.
// Proves, pressing the real talk card (scripts/lib/playloop-html.js):
//   - opening a talk: a "…", no replies yet; the pause is convoHesitationMs's,
//     asked as an opening; then their line and the replies come;
//   - a reply: your words stay, theirs wait for convoHesitationMs (asked with
//     the choice you made), then come with the next replies;
//   - leaving the talk drops the pause;
//   - a talk played by touch on that card reaches the depth modules the
//     classic chat reaches: topics, wants, mood, scene, beats, dialogue.
// Usage: node scripts/test-convo-depth-playloop.js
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
const wait = ms => new Promise(r => setTimeout(r, ms));
const replies = html => (html.match(/data-plh-reply="([^"]+)"/g) || []).map(x => x.slice(16, -1));

(async () => {
  const { Game } = await loadGame({ seed: 64151 });
  await quietLog(() => setupGame(Game, 'Columbus, Ohio'));
  const MODS = {
    topics: ['topic2Asks', 'topic2Has'], wants: ['convoSelectWant', 'convoWantMenu'], mood: ['convoMoodInit', 'convoMoodBand'],
    scene: ['getScene'], beats: ['beatOf', 'beatMenuResponses'], dialogue: ['convoTurn'],
  };
  const hits = {};
  for (const fs of Object.values(MODS)) for (const f of fs) {
    const o = Game[f]; hits[f] = 0;
    if (typeof o === 'function') Game[f] = function () { hits[f]++; return o.apply(this, arguments); };
  }
  const asked = [];
  const hes = Game.convoHesitationMs;
  Game.convoHesitationMs = function (vid, id, opening) { asked.push({ vid, id, opening }); hes.apply(this, arguments); return 40; };
  const ids = Game.state.village.roster.filter(id => id !== Game.villagerId);
  const talker = ids.find(id => (Game.commLevel(id) || {}).level === 'full');
  ok('scene: someone at Haven you share words with', !!talker);
  const H = globalThis.Scattering.PlayLoopHaven || (PH.install(Game), globalThis.Scattering.PlayLoopHaven);
  Game.dayPart = 3; // the evening, at Haven
  PH.render(Game);
  H.ui.open = 'person'; H.ui.vid = talker;
  PH.render(Game);
  let html = PH.press(Game, '[data-plh-do="talk"]');
  ok('opening a talk: a "…" while they think, no replies yet', /pl-thinking/.test(html) && !replies(html).length, PH.text(html).slice(-200));
  ok('the pause is convoHesitationMs\'s, asked as an opening', asked.length === 1 && asked[0].vid === talker && asked[0].opening === true, JSON.stringify(asked));
  await wait(80);
  html = PH.render(Game);
  const st = Game.havenTalkState(talker);
  ok('then their line and the replies come', !/pl-thinking/.test(html) && replies(html).length > 0 && html.includes(st.choices[0].id), PH.text(html).slice(-300));

  // A reply.
  const pick = replies(html).find(id => id !== 'leave');
  html = PH.press(Game, `[data-plh-reply="${pick}"]`);
  const after = Game.havenTalkState(talker);
  const theirs = after.said.slice(-1)[0];
  ok('a reply: their answer is already played in the engine', after.said.length > st.said.length && theirs && theirs.who !== 'you');
  ok('but on the card it waits: a "…", no replies', /pl-thinking/.test(html) && !replies(html).length && !PH.text(html).includes(theirs.text.slice(0, 40)), PH.text(html).slice(-300));
  const hist = PH.press(Game, '[data-plh="talk-hist"]');
  ok('What was said keeps your words and holds theirs back too', PH.text(hist).includes(after.said.filter(l => l.who === 'you').slice(-1)[0].text.slice(0, 30)) && !PH.text(hist).includes(theirs.text.slice(0, 40)), PH.text(hist).slice(-300));
  PH.press(Game, '[data-plh="talk-hist"]');
  ok('the pause is asked with the choice you made', asked.length === 2 && asked[1].id === pick && asked[1].opening === false, JSON.stringify(asked[1]));
  await wait(80);
  html = PH.render(Game);
  ok('then they speak, and the next replies come', !/pl-thinking/.test(html) && replies(html).length > 0, PH.text(html).slice(-300));

  // Leaving drops the pause.
  const p2 = replies(html).find(id => id !== 'leave');
  PH.press(Game, `[data-plh-reply="${p2}"]`);
  ok('scene: thinking again', !!H.ui.think);
  html = PH.press(Game, '[data-plh="talk-person"]');
  ok('leaving for their card drops the pause', !H.ui.think);
  H.ui.open = 'talk'; html = PH.render(Game);

  // Play on: prefer asks and new subjects, as a player curious about them.
  for (let i = 0; i < 10; i++) {
    const r = replies(html);
    const next = r.find(id => /^ask:|^dlg:subject|^topic/.test(id)) || r.find(id => id !== 'leave' && id !== 'recap') || r.find(id => id !== 'leave');
    if (!next) break;
    html = PH.press(Game, `[data-plh-reply="${next}"]`);
    await wait(60);
    html = PH.render(Game);
    if (H.ui.open !== 'talk') break;
  }
  for (const [mod, fs] of Object.entries(MODS)) ok(`the talk card reaches ${mod} (${fs.join(', ')})`, fs.every(f => hits[f] > 0), JSON.stringify(fs.map(f => [f, hits[f]])));
  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
