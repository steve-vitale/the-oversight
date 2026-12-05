#!/usr/bin/env node
'use strict';
// Proof: recap tautology when two thread keys share one label
// (journey-social r314 people check; 15x on the pilot panel, r297: 4).
//
// THE DEFECT: convoRecapLine compared thread KEYS ('want' vs
// 'request') to decide same-topic, but both can label "that foraging
// help" — serving "We started on that foraging help, then got onto
// that foraging help."
// THE FIX: compare labels; same words = same topic = "Still on X."
// Usage: node scripts/test-journey-social-life-r314-recap-tautology-20261205.js
process.env.TRIBFLOOR = '1';
const { loadGame, setupGame } = require('./sim-harness');

async function main() {
  const { Game } = await loadGame({ seed: 314400, mode: 'recap-tautology-proof' });
  await setupGame(Game);
  let fails = 0, passes = 0;
  const ok = (cond, m) => { if (cond) { passes++; console.log('PASS: ' + m); } else { fails++; console.log('FAIL: ' + m); } };
  const vid = (Game.state.village.roster || []).find(id => id !== Game.villagerId && !Game.getPerson(id).dead);
  Game.startConvo(vid);
  const c = Game.convoGet(vid);
  const origLabel = Game.convoTopicLabel;
  try {
    // Same label, different keys.
    Game.convoTopicLabel = (v, tid) => 'that foraging help';
    c.threadLog = [{ thread: 'want' }, { thread: 'request' }];
    c.want = null;
    const line1 = String(Game.convoRecapLine(vid));
    console.log('same-label recap: ' + line1);
    ok(line1.indexOf('then got onto that foraging help') === -1, 'same label never tautologizes');
    ok(/Still on that foraging help/.test(line1), 'same label recaps as Still on');
    // Control: different labels keep the arc form.
    Game.convoTopicLabel = (v, tid) => (tid === 'want' ? 'that foraging help' : 'your first memory');
    c.threadLog = [{ thread: 'want' }, { thread: 'past' }];
    const line2 = String(Game.convoRecapLine(vid));
    console.log('different-label recap: ' + line2);
    ok(/We started on that foraging help, then got onto your first memory/.test(line2), 'different labels keep started/got-onto arc');
  } finally {
    Game.convoTopicLabel = origLabel;
    try { Game.endConvo(vid, 'left'); } catch (e) {}
  }
  console.log(`RESULT: ${passes} passed, ${fails} failed`);
  process.exit(fails ? 1 : 0);
}
main().catch(e => { console.error('HARNESS ERROR', e); process.exit(1); });
