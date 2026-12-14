#!/usr/bin/env node
'use strict';
// Proof: dlg:heed goes dry on the DEEPEN branch when its pool is
// run-blocked (journey-social-life r297, Arm C; the known next suspect
// from r283 Arm B).
//
// THE DEFECT: the r283 fix covered the heed generic branch (heeds < 4)
// only. The deepen branch (heeds >= 4, 5 lines, convo-dialogue.js
// dlg:heed) picks via convoPickCycle with NO pre-check — and sayLine
// dry-replaces RUN-blocked lines even when a fallback is supplied (the
// fallback only covers same-sitting self-repeats). Poison all 5 deepen
// lines through other villagers and the 4th heed dries.
//
// THE FIX (r297 Arm C, convo-dialogue.js dlg:heed, heeds >= 4 branch):
// pre-check each deepen candidate with convoWouldBlock and serve the
// first unblocked (r19 opener / r193 closer pattern); if ALL deepen
// lines are blocked, fall back to convoWantWarning; last resort
// deepen pool[0].
//
// PROOF SHAPE (heed-dry test shape): poison the 5 deepen lines through
// OTHER villagers' sittings (cross-villager run ledger, never the test
// villager's own said lists), plant a warn_you want, press dlg:heed 4x.
// Fixed: the 4th heed speaks a warning variant, never dry. Unfixed:
// the 4th heed dries.
//   1. poisoned whole deepen pool, 4x heed — warning variant, never dry
//   2. control: unpoisoned 4x heed — a deepen line speaks
//   3. control: heed FIRST still speaks the warning (r150 regression)
// Usage: node scripts/test-journey-social-life-r297-heed-deepen-20261128.js
const K = require('./godpath/lib');
const T = K.reporter('journey-social-life-r297-heed-deepen');

const DRY_MARK = 'lost my train of thought';
// The 5-line deepen pool, verbatim from convo-dialogue.js.
const DEEPEN_5 = [
  '"I mean it. I\'ve watched people walk out sure and not walk back. Don\'t be the next one I have to stop waiting for."',
  '"...I keep seeing it. Whatever it was, out past the treeline. I don\'t want to be the one telling the fire you didn\'t come back."',
  '"You hear me, right? Not the words — the part underneath. I\'m scared, and I\'m asking you not to make me watch it happen."',
  '"Last night I laid awake listening. Every sound was you not coming back. Please. Just — come back."',
  '"I\'m not trying to fence you in. I\'m trying to still have you here tomorrow. That\'s the whole of it."',
];
const WARNING_CONTENT = /treeline|last night|come back|come through|moving out|don't go out alone|woods don't feel empty|stay where people can see you|it knows|get back inside/i;

(async () => {
  const Game = await K.load({ seed: 297300 });

  function fresh() {
    // Retry fresh runs until some villager naturally selects warn_you
    // (recentAttacks=1 makes it likely, not certain — the first draft
    // failed section 1 exactly here when no villager offered it on
    // that run). WARN_DEF is captured once, module-wide.
    let last = null;
    for (let attempt = 0; attempt < 8; attempt++) {
      K.newRun(Game);
      const v = Game.state.village;
      const oldId = Game.villagerId;
      const roster = (v.roster || []).filter(id => id !== oldId);
      const speaking = roster.filter(id => {
        try { return Game.commLevel(id).level !== 'none'; } catch (e) { return false; }
      });
      if (speaking.length < 2) continue;
      const speaker = speaking.find(id => {
        try { return Game.commLevel(id).level === 'full'; } catch (e) { return false; }
      }) || speaking[0];
      v.trust = v.trust || {};
      v.trust[speaker] = 50;
      v.recentAttacks = 1;
      ensureWarnDef(speaking);
      last = { speaking, speaker };
      if (WARN_DEF) return last;
    }
    if (!last) throw new Error('fresh run needs 2+ speaking non-scholar roster members');
    return last;
  }
  let WARN_DEF = null;
  function ensureWarnDef(speaking) {
    if (WARN_DEF) return true;
    for (const vid of speaking) {
      try {
        const w = Game.convoSelectWant(vid);
        if (w && w.id === 'warn_you') { WARN_DEF = w.def; return true; }
      } catch (e) { /* next villager */ }
    }
    return false;
  }
  function npcLast(vid) {
    const c = Game.convoGet(vid);
    const npc = (c.transcript || []).filter(e => e.who !== 'you').map(e => String(e.text));
    return npc.length ? npc[npc.length - 1] : null;
  }
  function takeChoice(vid, id) {
    for (let t = 0; t < 8; t++) {
      let choices = [];
      try { choices = Game.convoChoices(vid) || []; } catch (e) { return null; }
      if (!choices.length) return null;
      if (choices.find(ch => ch.id === id)) {
        Game.convoTurn(vid, id);
        return npcLast(vid);
      }
      const next = choices.find(ch => !/^(leave|bye|goodbye)/.test(ch.id));
      if (!next) return null;
      Game.convoTurn(vid, next.id);
    }
    return null;
  }
  function poisonPool(speaking, excludeVid, lines) {
    for (const vid of speaking) {
      if (vid === excludeVid) continue;
      try {
        const opened = Game.talkTo(vid);
        if (!opened) continue;
        const c = Game.convoGet(vid);
        if (!c || !c.active) { try { Game.endConvo(vid, 'left'); } catch (e) {} continue; }
        let said = 0;
        for (const line of lines) {
          try { if (Game.sayLine(vid, line)) said++; } catch (e) { /* next line */ }
        }
        try { Game.endConvo(vid, 'left'); } catch (e) {}
        if (said > 0) return said;
      } catch (e) { /* try the next villager */ }
    }
    return 0;
  }
  function hangWarnYou(vid) {
    let warnDef = WARN_DEF;
    try {
      const w = Game.convoSelectWant(vid);
      if (w && w.id === 'warn_you') warnDef = w.def;
    } catch (e) {}
    if (!warnDef) return false;
    try {
      const c = Game.convoGet(vid);
      if (c && (!c.want || c.want.id !== 'warn_you')) c.want = { id: 'warn_you', def: warnDef, stage: 1 };
    } catch (e) { return false; }
    return true;
  }
  function openSitting(vid) {
    try {
      const o = Game.startConvo(vid);
      if (!(o && !o.refused && !o.ended)) return false;
      try { Game.convoGet(vid).budget = 99; } catch (e) {}
      return true;
    } catch (e) { return false; }
  }
  function pressHeed4x(vid) {
    const replies = [];
    for (let i = 1; i <= 4; i++) {
      const r = takeChoice(vid, 'dlg:heed');
      replies.push(r);
    }
    return replies;
  }

  // ---- 1. Poisoned whole deepen pool, 4x heed: warning, never dry. ----
  T.section('1. Poisoned whole deepen pool, 4x heed — warning variant speaks, never dry');
  let f = fresh();
  let vid = f.speaker;
  T.ok('picked a test villager', !!vid, 'vid=' + vid);
  const poisoned1 = poisonPool(f.speaking, vid, DEEPEN_5);
  T.ok('poisoned the whole 5-line deepen pool through other villagers', poisoned1 === DEEPEN_5.length, 'poisoned=' + poisoned1 + '/5');
  T.ok('opened a sitting on the test villager', openSitting(vid));
  T.ok('warn_you is the sitting want', hangWarnYou(vid));
  const r1 = pressHeed4x(vid);
  T.ok('4 heeds reach replies', r1.filter(Boolean).length === 4, 'replies=' + r1.filter(Boolean).length + '/4');
  T.ok('1st heed speaks the warning', !!r1[0] && WARNING_CONTENT.test(r1[0]), (r1[0] || '(none)').slice(0, 160));
  T.ok('4th heed reaches a reply', !!r1[3], (r1[3] || '(none)').slice(0, 160));
  T.ok('4th heed does NOT dry', !!r1[3] && r1[3].indexOf(DRY_MARK) === -1, (r1[3] || '(none)').slice(0, 160));
  T.ok('4th heed speaks a warning variant (the fallback)', !!r1[3] && WARNING_CONTENT.test(r1[3]), (r1[3] || '(none)').slice(0, 160));
  T.ok('4th heed does NOT repeat a blocked deepen line', !!r1[3] && DEEPEN_5.every(l => r1[3].indexOf(l.slice(1, 30)) === -1), (r1[3] || '(none)').slice(0, 160));
  try { Game.endConvo(vid, 'left'); } catch (e) {}

  // ---- 2. Control: unpoisoned 4x heed serves a deepen line. ----
  T.section('2. Control — unpoisoned 4x heed serves a deepen line');
  f = fresh();
  vid = f.speaker;
  T.ok('picked a test villager', !!vid, 'vid=' + vid);
  T.ok('opened a sitting on the test villager', openSitting(vid));
  T.ok('warn_you is the sitting want', hangWarnYou(vid));
  const r2 = pressHeed4x(vid);
  T.ok('4 heeds reach replies', r2.filter(Boolean).length === 4, 'replies=' + r2.filter(Boolean).length + '/4');
  T.ok('4th heed does NOT dry', !!r2[3] && r2[3].indexOf(DRY_MARK) === -1, (r2[3] || '(none)').slice(0, 160));
  T.ok('4th heed speaks a deepen line', !!r2[3] && DEEPEN_5.indexOf(r2[3]) !== -1, (r2[3] || '(none)').slice(0, 160));
  try { Game.endConvo(vid, 'left'); } catch (e) {}

  // ---- 3. Control: heed FIRST speaks the warning (r150 regression). ----
  T.section('3. Control — heed FIRST speaks the warning itself (r150 fix holds)');
  f = fresh();
  vid = f.speaker;
  T.ok('picked a test villager', !!vid, 'vid=' + vid);
  T.ok('opened a sitting on the test villager', openSitting(vid));
  T.ok('warn_you is the sitting want', hangWarnYou(vid));
  const h3 = takeChoice(vid, 'dlg:heed');
  T.ok('first heed reaches a reply', !!h3, (h3 || '(none)').slice(0, 160));
  T.ok('first heed names the danger', !!h3 && WARNING_CONTENT.test(h3), (h3 || '(none)').slice(0, 160));
  T.ok('first heed is not a dry deflection', !!h3 && h3.indexOf(DRY_MARK) === -1, (h3 || '(none)').slice(0, 160));
  try { Game.endConvo(vid, 'left'); } catch (e) {}

  T.done();
})().catch(e => { console.error('HARNESS ERROR', e); process.exit(1); });
