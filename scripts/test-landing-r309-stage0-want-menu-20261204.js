#!/usr/bin/env node
// test-landing-r309-stage0-want-menu-20261204.js — PROOF (journey-landing r309):
// A stage-0 want's replies are paged behind betrayal-case actions.
//
// WILD (r309 panel): 1454 d15 Yuki (ask_favor stage 0) and 1460 d8
// Gianna (ask_favor stage 0) and 1461 d11 Kacper (repay stage 0):
// page 1 seized by betrayal case_2 actions (site/witnesses/
// investigate/moot/letlie), want never surfaced, all unestablished.
// Same family as r305 grief case-seizure (1446 d14 Caleb, d9 Aurora:
// seek_comfort stage 0, interrogation options instead of comfort).
//
// ROOT CAUSE: convoMenuPage's want-owns branch requires stage > 0, so
// a stage-0 want owns nothing; the rank function puts betrayal:/
// confront: actions at rank 0, ahead of every want reply (dlg:stay
// rank 1, dlg:more/empathize rank 4), so pagination floods page 1
// with case actions precisely when the NPC opened with grief/favor.
//
// FIX (conversation.js convoMenuPage rank): while a stage-0
// seek_comfort/ask_favor/repay want is the sitting's thread, case
// actions rank below want replies (rank 6) instead of rank 0.
// Nothing is stripped — case actions page after the want's replies.
// Curious/share_news stage-0 and all stage>0 menus unchanged.
//
// FIXTURE: real game, real convo, forced want state (the wild state),
// menu built from the wild choice shape. RED on old code: page 1 is
// case actions, no comfort/favor reply. GREEN: want replies on
// page 1, case actions still reachable on a later page.
// Usage: node scripts/test-landing-r309-stage0-want-menu-20261204.js
'use strict';
const { loadGame, setupGame } = require('./sim-harness');

let fails = 0;
function check(id, ok, detail) {
  console.log(`  [${ok ? 'OK' : 'FAIL'}] ${id}${detail ? ' — ' + detail : ''}`);
  if (!ok) fails++;
}

const CASE = ['betrayal:site', 'betrayal:witnesses', 'betrayal:investigate',
  'betrayal:moot', 'betrayal:letlie', 'confront:accuse'].map(id => ({ id, label: id }));
const FILL = ['teach', 'trade', 'ask:gossip', 'ask:others'].map(id => ({ id, label: id }));

async function main() {
  const { Game } = await loadGame({ seed: 1454, mode: 'test-stage0-want-menu-r309' });
  await setupGame(Game);
  const v = Game.state.village;
  const living = (v.roster || []).filter(id => String(id) !== String(Game.villagerId) && !((Game.getPerson(id) || {}).dead));
  const vid = living[0];
  Game.startConvo(vid);
  const c = Game.convoGet(vid);

  function page(wantId, stage, wantReplies) {
    c.thread = 'small'; // wild stage-0 state: thread flips to 'want' only on establishment
    c.want = { id: wantId, stage };
    c.windingDown = false; c.spokenBeat = null; c.pendingQ = null;
    c.reactiveQ = null; c.genericQ = null; c.pendingTrade = null; c.pendingHawk = null;
    c.choosingSubject = false; c.menuPage = 0;
    c.inviteSpoken = false; c.bondProposalSpoken = false; c.linkRaiseSpoken = false;
    const choices = [...CASE, ...wantReplies, ...FILL,
      { id: 'leave', label: '"I should go."' }, { id: 'silence', label: '(silence)' }];
    return Game.convoMenuPage(vid, choices.map(ch => ({ ...ch }))).map(ch => ch.id);
  }

  // A: seek_comfort stage 0 — comfort replies own page 1
  let p = page('seek_comfort', 0, [
    { id: 'dlg:more', label: '"I\'m listening."' },
    { id: 'dlg:stay', label: '"I\'ll stay a while."' },
    { id: 'dlg:empathize', label: '"I\'m here."' }]);
  console.log('A page1:', p.join(','));
  check('A comfort replies on page 1', ['dlg:more', 'dlg:stay', 'dlg:empathize'].every(id => p.includes(id)));
  check('A no case action on page 1', !p.some(id => /^(betrayal:|confront:)/.test(id)));

  // B: ask_favor stage 0 — favor replies own page 1
  p = page('ask_favor', 0, [
    { id: 'dlg:more', label: '"Tell me."' },
    { id: 'dlg:help', label: '"What do you need?"' }]);
  console.log('B page1:', p.join(','));
  check('B favor replies on page 1', ['dlg:more', 'dlg:help'].every(id => p.includes(id)));
  check('B no case action on page 1', !p.some(id => /^(betrayal:|confront:)/.test(id)));

  // C: case actions still reachable (later page, not stripped)
  c.menuPage = 1;
  const p2 = Game.convoMenuPage(vid, [...CASE,
    { id: 'dlg:more', label: 'x' }, { id: 'dlg:help', label: 'y' }, ...FILL,
    { id: 'leave', label: 'z' }, { id: 'silence', label: 's' }].map(ch => ({ ...ch }))).map(ch => ch.id);
  console.log('C page2:', p2.join(','));
  check('C case actions reachable on page 2', p2.some(id => /^(betrayal:|confront:)/.test(id)));

  // D: curious stage 0 unchanged — case actions keep rank 0
  p = page('curious', 0, [{ id: 'dlg:more', label: '"Go on."' }]);
  console.log('D page1:', p.join(','));
  check('D curious menu unchanged (case first)', /^(betrayal:|confront:)/.test(p[0]));

  console.log(fails ? `FAIL ${fails}` : 'PASS all');
  process.exit(fails ? 1 : 0);
}
main().catch(e => { console.error(e); process.exit(1); });
