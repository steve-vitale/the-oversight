#!/usr/bin/env node
// test-journey-crisis-r365-stranger-line-20261212.js — PROOF (Lane B crisis r365).
// r355 blank: Piper Wen d57 (228105), known for weeks, opened
// "I don't know you. But you're here, so... we figure it out."
// Mechanism: characterGen talkTemplates stranger-class lines sampled
// into the small-talk opener pool (and stored personal talk lines)
// with no day / known-history gate.
// GREEN = stranger-class line never served to a known villager
// (day 57, many sittings) via opener or personal topic; control =
// first sitting in week 1 can still serve it (it is true then).
// RED pre-fix = A/B fail (stranger line served at d57).
'use strict';
const { loadGame, setupGame } = require('./sim-harness');

const STRANGER = '"I don\'t know you. But you\'re here, so... we figure it out."';
const CONTROL = '"Quiet morning. I\'ll take it."';
const isStranger = (s) => /don.t know you/i.test(String(s || ''));

async function main() {
  const { Game } = await loadGame({ seed: 249101, mode: 'crisis-r365-proof' });
  await setupGame(Game, 'Spokane, Washington');
  const sid = Game.villagerId;
  const v = Game.state.village;
  const roster = (v.roster || []).filter(id => id !== sid);
  let fails = 0;
  const fail = (m) => { console.log('FAIL: ' + m); fails++; };

  // Stage: opener pool = stranger + control only.
  const cg = Game.data.characterGen;
  cg.talkTemplates = [STRANGER, CONTROL];
  cg.moodTalk = {}; cg.temperamentTalk = {}; cg.intelOpeners = {};
  if (cg.convo) { cg.convo.bondWarm = []; cg.convo.bondCold = []; }
  v.grief = 0; v.talkRequests = {};
  for (const id of roster) { v.trust = v.trust || {}; v.trust[id] = 10; }

  const stage = (vid, day, count) => {
    Game.state.scholar.day = day;
    const c = Game.convoGet(vid);
    c.count = count; c.said = {}; c.askedTopics = [];
    c.secretShared = true; c.taughtMentioned = true;
    if (typeof Game.convoRunLedgerClear === 'function') Game.convoRunLedgerClear();
    return c;
  };

  // (A) known villager, day 57, 5 prior sittings: opener never stranger.
  let aStranger = 0, aLines = [];
  for (let i = 0; i < 40; i++) {
    const vid = roster[i % roster.length];
    stage(vid, 57, 5);
    const o = Game.convoOpening(vid, null);
    if (o && isStranger(o.line)) aStranger++;
    if (i < 3) aLines.push(o && o.line);
  }
  console.log('(A) d57 known opener stranger serves:', aStranger, '/40; samples:', JSON.stringify(aLines));
  if (aStranger > 0) fail('stranger line served to known villager at d57 (opener)');

  // (B) personal topic at d57: stored talk line is the stranger line.
  let bStranger = 0;
  for (let i = 0; i < roster.length; i++) {
    const vid = roster[i];
    stage(vid, 57, 5);
    const vp = Game.vpOf(vid);
    if (vp) vp.talk = [STRANGER];
    const l = Game.convoAskTopic(vid, 'personal');
    if (isStranger(l)) bStranger++;
  }
  console.log('(B) d57 personal-topic stranger serves:', bStranger, '/', roster.length);
  if (bStranger > 0) fail('stranger line served to known villager at d57 (personal)');

  // (C) control: first sitting, day 2 — stranger line is true, may serve.
  let cStranger = 0;
  for (let i = 0; i < 40; i++) {
    const vid = roster[i % roster.length];
    stage(vid, 2, 1);
    const o = Game.convoOpening(vid, null);
    if (o && isStranger(o.line)) cStranger++;
  }
  console.log('(C) d2 first-sitting opener stranger serves:', cStranger, '/40 (control, >0 expected)');
  if (cStranger === 0) fail('control broken: stranger line never serves on first sitting week 1');

  // (D) control: crisis opener still wins over small talk for a fresh
  // unvoiced defended stamp at d57 (grief/table priority untouched —
  // this pins that the stranger gate did not disturb crisis voice).
  const vid = roster[0];
  stage(vid, 57, 5);
  v.memory = v.memory || {};
  v.memory[vid] = [{ t: 'defended', day: 56, note: 'I put down a beast at the treeline' }];
  const d = Game.convoOpening(vid, null);
  console.log('(D) d57 fresh defended opener:', d && d.thread, JSON.stringify(d && d.line));
  if (!d || d.thread !== 'crisis' || !/raid/i.test(d.line)) fail('crisis opener disturbed');

  console.log(fails ? `RESULT: ${fails} FAILURE(S)` : 'RESULT: ALL PASS');
  process.exit(fails ? 1 : 0);
}
main().catch(e => { console.error(e); process.exit(1); });
