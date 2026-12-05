#!/usr/bin/env node
'use strict';
// Proof: same-want coherence closer stacks a second goodbye
// (journey-deepening r316, 2026-12-05).
//
// WILD (r316 panel, seed 110157 day 80, Annie): the warn_you want
// resolves as heeded and endConvo speaks the want-close
// ("Good. Just — be careful. I mean it."), then immediately speaks the
// coherence close beat for the same want thread ("Good — that warning,
// settled. Feels better said out loud."). One sitting, two goodbyes
// naming the same resolution. It was the only double-goodbye in 119
// transcripts, which is why the r308/r313 arbitration looked complete:
// exit and mood farewells are arbitrated, but the coherence beat is
// exempted as "content" even when its closed thread IS the want thread
// the want-close just settled.
//
// FIX (src/js/conversation.js endConvo): when a want-close speaks and
// the coherence ledger's lastClosed thread is the want thread itself,
// consume that close beat silently — the want-close already named the
// resolution. A coherence beat for a DIFFERENT thread is distinct
// content and still lands (control case below).
//
// RED on old code: tail carries both the want-close and the settled
// line for the same warning.
// GREEN after: tail carries the want-close only for the same-want
// case; the distinct-topic control still carries both beats.
// Uses the shared harness (scripts/sim-harness). Exits nonzero on failure.
const assert = require('assert');
const { loadGame, setupGame } = require('./sim-harness');

let pass = 0;
function check(name, cond, extra) {
  assert(cond, name + (extra ? ' :: ' + extra : ''));
  pass++;
  console.log('  ok ' + name);
}

async function main() {
  const { Game } = await loadGame({ seed: 110157, mode: 'mvc' });
  await setupGame(Game);
  const v = Game.state.village;
  v.trust = v.trust || {};
  v.recentAttacks = 1;
  const roster = (v.roster || []).filter(id => id !== Game.villagerId);
  const commAble = roster.filter(id => {
    try { return Game.commLevel(id).level === 'full'; } catch (e) { return false; }
  });
  for (const id of commAble) v.trust[id] = 80;

  let warnDef = null;
  for (const id of commAble) {
    try {
      const w = Game.convoSelectWant(id);
      if (w && w.id === 'warn_you') { warnDef = w.def; break; }
    } catch (e) {}
  }
  check('warn_you def captured from a natural pick', !!warnDef);
  check('at least two full-comm villagers staged', commAble.length >= 2,
    `commAble=${commAble.length}`);

  function stageHeededWarn(vid) {
    Game.startConvo(vid);
    const c = Game.convoGet(vid);
    c.want = { id: 'warn_you', def: warnDef, stage: 3, resolution: 'heeded' };
    // Wild shape: warn beats tag as the 'news' thread, so by goodbye the
    // live thread has moved on and endConvo's plant step does not replant
    // (and thereby revoke) the closed want thread.
    c.thread = 'news'; c.depth = 1;
    c.exchanges = Math.max(c.exchanges || 0, 3);
    c.substantive = true;
    return c;
  }
  function closeThread(vid, c, tid, label, snippet) {
    Game.convoThreadOpen(vid, tid, label, 'walked away mid-thread', snippet);
    c.threadLog = c.threadLog || [];
    c.threadLog.push({ thread: tid, snippet });
    Game.convoNoteTopic(vid, tid, label);
    const L = Game.convoTopicLedger(vid);
    return L.lastClosed;
  }

  // A: same-want coherence thread — the want-close is the goodbye.
  {
    const vid = commAble[0];
    const c = stageHeededWarn(vid);
    const lc = closeThread(vid, c, 'want', 'that warning',
      '"I keep thinking about that Big Ugly. It knows this ground now."');
    check('A0 same-want thread closed in ledger', !!lc && lc.tid === 'want',
      JSON.stringify(lc));
    const before = (c.transcript || []).length;
    Game.endConvo(vid, 'left');
    const tail = (c.transcript || []).slice(before)
      .filter(e => e && e.who === 'them').map(e => String(e.text));
    console.log(`  A tail=${JSON.stringify(tail)}`);
    check('A1 want-close speaks', tail.some(t => t.includes('Just — be careful. I mean it.')),
      JSON.stringify(tail));
    check('A2 no second settled goodbye for the same warning',
      !tail.some(t => /that warning, settled/.test(t)), JSON.stringify(tail));
    check('A3 exactly one closing beat in the tail', tail.length === 1,
      JSON.stringify(tail));
  }

  // B: distinct-topic coherence thread — distinct content still lands.
  {
    const vid = commAble[1];
    const c = stageHeededWarn(vid);
    const lc = closeThread(vid, c, 'personal', 'themselves',
      '"I used to mend nets with my brother before the sky changed."');
    check('B0 distinct thread closed in ledger', !!lc && lc.tid === 'personal',
      JSON.stringify(lc));
    const before = (c.transcript || []).length;
    Game.endConvo(vid, 'left');
    const tail = (c.transcript || []).slice(before)
      .filter(e => e && e.who === 'them').map(e => String(e.text));
    console.log(`  B tail=${JSON.stringify(tail)}`);
    check('B1 want-close speaks', tail.some(t => t.includes('Just — be careful. I mean it.')),
      JSON.stringify(tail));
    check('B2 distinct-topic coherence beat still lands',
      tail.some(t => /settled\. Feels better said out loud/.test(t)), JSON.stringify(tail));
  }

  console.log(`\nPASS test-journey-deepening-r316-wantclose-coherence: ${pass} checks`);
}
main().catch(e => { console.error(e); process.exit(1); });
