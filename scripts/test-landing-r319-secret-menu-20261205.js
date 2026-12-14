#!/usr/bin/env node
// test-landing-r319-secret-menu-20261205.js — PROOF (journey-landing r319):
// A confession's secret replies are paged behind betrayal-case actions.
//
// WILD (r319 panel, seed 1472 d15 Lena, want curious stage 0): she
// opens "Can I tell you something? Before the scattering, I stole from
// someone who trusted me" and page 1 is five ambush-case actions
// (press/site/witnesses/investigate/letlie) — no secret reply. Policy
// leaves turn 0, beast-naming overwrites, unestablished. Confession
// menu-derailed 1/4, bar 0 FAILS. Same family as r309 stage-0 want
// seizure, one thread over: the r309 rank fix keys on the stage-0
// want id (seek_comfort/ask_favor/repay); a confession rides
// thread='secret' under any want (here curious), and secret: replies
// sit at default rank 4 behind case actions at rank 0.
//
// FIX (conversation.js convoMenuPage rank): while an unanswered
// confession is the thread, secret: replies rank 1 and case actions
// rank 6 (page after, nothing stripped). Answered secret and all
// other menus unchanged.
//
// FIXTURE: real game, real convo, forced thread state (the wild
// state), menu built from the wild choice shape. RED on old code:
// page 1 is case actions, no secret reply. GREEN: secret replies on
// page 1, case actions still reachable on a later page, and an
// answered-secret menu keeps case actions first.
// Usage: node scripts/test-landing-r319-secret-menu-20261205.js
'use strict';
const { loadGame, setupGame } = require('./sim-harness');

let fails = 0;
function check(id, ok, detail) {
  console.log(`  [${ok ? 'OK' : 'FAIL'}] ${id}${detail ? ' — ' + detail : ''}`);
  if (!ok) fails++;
}

const CASE = ['betrayal:press', 'betrayal:site', 'betrayal:witnesses',
  'betrayal:investigate', 'betrayal:letlie'].map(id => ({ id, label: id }));
const SECRET = ['secret:promise', 'secret:comfort', 'secret:offer',
  'secret:silence', 'secret:deflect'].map(id => ({ id, label: id }));
const FILL = ['teach', 'trade', 'ask:gossip', 'ask:others'].map(id => ({ id, label: id }));

async function main() {
  const { Game } = await loadGame({ seed: 1472, mode: 'test-secret-menu-r319' });
  await setupGame(Game);
  const v = Game.state.village;
  const living = (v.roster || []).filter(id => String(id) !== String(Game.villagerId) && !((Game.getPerson(id) || {}).dead));
  const vid = living[0];
  Game.startConvo(vid);
  const c = Game.convoGet(vid);

  function page(thread, secretAnswered) {
    c.thread = thread;
    c.secretAnswered = secretAnswered;
    c.want = { id: 'curious', stage: 0 }; // Lena's wild want
    c.windingDown = false; c.spokenBeat = null; c.pendingQ = null;
    c.reactiveQ = null; c.genericQ = null; c.pendingTrade = null; c.pendingHawk = null;
    c.choosingSubject = false; c.menuPage = 0;
    c.inviteSpoken = false; c.bondProposalSpoken = false; c.linkRaiseSpoken = false;
    const choices = [...CASE, ...SECRET, ...FILL,
      { id: 'leave', label: '"I should go."' }, { id: 'silence', label: '(silence)' }];
    return Game.convoMenuPage(vid, choices.map(ch => ({ ...ch }))).map(ch => ch.id);
  }

  // A: unanswered confession — secret replies own page 1
  let p = page('secret', false);
  console.log('A page1:', p.join(','));
  check('A secret replies on page 1', ['secret:promise', 'secret:comfort', 'secret:offer'].every(id => p.includes(id)));
  check('A no case action on page 1', !p.some(id => /^(betrayal:|confront:)/.test(id)));

  // B: case actions still reachable (later page, not stripped)
  c.menuPage = 1;
  const choices = [...CASE, ...SECRET, ...FILL,
    { id: 'leave', label: '"I should go."' }, { id: 'silence', label: '(silence)' }];
  p = Game.convoMenuPage(vid, choices.map(ch => ({ ...ch }))).map(ch => ch.id);
  console.log('B page2:', p.join(','));
  check('B case actions reachable on page 2', p.some(id => /^betrayal:/.test(id)));

  // C: answered secret — menu unchanged, case actions first again
  p = page('secret', true);
  console.log('C page1:', p.join(','));
  check('C answered secret keeps case actions on page 1', p.some(id => /^betrayal:/.test(id)));

  // D: curious small-talk (no confession) — unchanged
  p = page('small', false);
  console.log('D page1:', p.join(','));
  check('D curious menu unchanged (case first)', p.some(id => /^betrayal:/.test(id)));

  console.log(fails ? `FAIL ${fails}` : 'PASS all');
  process.exit(fails ? 1 : 0);
}
main().catch(e => { console.error(e); process.exit(1); });
