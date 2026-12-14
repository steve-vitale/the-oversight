#!/usr/bin/env node
'use strict';
// Proof: nonverbal sittings end with TWO different farewell gestures
// (journey-deepening r321, 2026-12-05).
//
// WILD (r321 panel): 6/103 transcripts carry both a closing line and a
// goodbye line, all six nonverbal (want=none) sittings — e.g. seed
// 110455 day 26 Sanne: closing "A final nod. They touch their chest,
// then point at you" AND goodbye "They press their palms together —
// thanks, or goodbye, or both." Two farewell gestures, neither
// acknowledging the other. The other 97 transcripts have exactly one.
//
// ROOT CAUSE: endConvo picks the gesture twice. The base endConvo
// wasNV branch (r313) speaks nvEndLine pick A into the engine
// transcript; the NV wrapper at the foot of conversation.js then
// picks nvEndLine AGAIN (the cycle advances, so pick B differs) and
// swaps only the RETURNED transcript copy + r.line to B. The engine
// transcript (what convoUI renders) keeps A, the returned line is B —
// a double goodbye / mismatch at every NV ending.
//
// FIX (src/js/conversation.js NV endConvo wrapper): when the base
// already spoke the gesture (r.line set), reuse it — sync the
// returned transcript copy to that same line instead of re-picking.
// Only pick fresh when the base returned no line (redundant endConvo
// on an already-over NV chat still exits with a gesture).
//
// RED on old code: r.line !== engine transcript's last them-line.
// GREEN after: one gesture, identical in r.line, returned transcript,
// and engine transcript; redundant endConvo still gestures, no English.
// Uses the shared harness (scripts/sim-harness). Exits nonzero on failure.
const assert = require('assert');
const { loadGame, setupGame } = require('./sim-harness');

let pass = 0;
function check(name, cond, extra) {
  assert(cond, name + (extra ? ' :: ' + extra : ''));
  pass++;
  console.log('  ok ' + name);
}
const GESTURES = [
  'They press their palms together',
  'A final nod. They touch their chest',
  'They wave you off gently',
];
const isGesture = t => GESTURES.some(g => String(t || '').startsWith(g));

async function main() {
  const { Game } = await loadGame({ seed: 110455, mode: 'mvc' });
  await setupGame(Game);
  const v = Game.state.village;
  const roster = (v.roster || []).filter(id => id !== Game.villagerId);
  let vid = roster.find(id => {
    try { return Game.commLevel(id).level === 'none'; } catch (e) { return false; }
  });
  if (!vid) {
    // Fallback: force the NV shape on any villager (same flags the
    // engine sets for a no-shared-language sitting).
    vid = roster[0];
    console.log('  (no natural comm-none villager; forcing NV flags on ' + vid + ')');
  }
  check('NV villager staged', !!vid, 'vid=' + vid);

  Game.startConvo(vid);
  const c = Game.convoGet(vid);
  c.wasNonverbal = true;
  c.thread = 'nonverbal';
  c.exchanges = Math.max(c.exchanges || 0, 3);
  const before = (c.transcript || []).length;
  const r = Game.endConvo(vid, 'left');
  const tail = (c.transcript || []).slice(before)
    .filter(e => e && e.who === 'them').map(e => String(e.text));
  console.log(`  r.line=${JSON.stringify(r && r.line)}`);
  console.log(`  engine tail=${JSON.stringify(tail)}`);
  check('A1 returned line is a gesture', isGesture(r && r.line), JSON.stringify(r && r.line));
  check('A2 engine tail speaks exactly one gesture',
    tail.length === 1 && isGesture(tail[0]), JSON.stringify(tail));
  check('A3 returned line IS the engine gesture (no second pick)',
    r.line === tail[0], `r.line=${JSON.stringify(r.line)} tail=${JSON.stringify(tail[0])}`);
  const rTail = ((r && r.transcript) || []).filter(e => e && e.who === 'them');
  check('A4 returned transcript ends on the same gesture',
    rTail.length > 0 && String(rTail[rTail.length - 1].text) === r.line,
    JSON.stringify(rTail.slice(-1)));

  // Control: redundant endConvo on the over NV chat still gestures.
  const r2 = Game.endConvo(vid, 'left');
  console.log(`  redundant r.line=${JSON.stringify(r2 && r2.line)}`);
  check('B1 redundant endConvo still exits with a gesture, no English',
    isGesture(r2 && r2.line), JSON.stringify(r2 && r2.line));

  console.log(`\nPASS test-journey-deepening-r321-nv-double-gesture: ${pass} checks`);
}
main().catch(e => { console.error(e); process.exit(1); });
