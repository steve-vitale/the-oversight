#!/usr/bin/env node
// The valued subordinate in the play loop (hierarchy, kingdomEndingEligible;
// knowing lane 2026-12-28). Joining another kingdom is an earned ending: the
// classic Haven panel's link row says, once earned, that the primary can't
// afford to lose Haven. The play loop's links (havenGatherings, Haven's
// fire) now say it on the row for that link.
// Proves on the real engine: Haven bows to a village it knows (the fire's
// own Bow row, the counter taken); until the frame is earned the row says
// nothing; once kingdomEndingEligible holds (trust 70, no arrears, three
// weeks bound) the Renegotiate row says it, and only for that link.
// Usage: node scripts/test-valued-subordinate-playloop.js
'use strict';
const path = require('path');
const ROOT = path.join(__dirname, '..');
const { loadGame, setupGame, quietLog } = require(path.join(ROOT, 'scripts', 'sim-harness.js'));

let pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; console.log('ok - ' + name); }
  else { fail++; console.log('FAIL - ' + name + (extra ? ' :: ' + extra : '')); }
}

(async () => {
  const { Game } = await loadGame({ seed: 64171 });
  await quietLog(() => setupGame(Game, 'Columbus, Ohio'));
  const v = (Game.state.otherVillages || []).find(x => x.id !== 'haven');
  v.generated = true; // prepared: Haven knows the village (knowsVillage)
  const bow = Game.havenGatherings().find(r => r.id === 'bow:' + v.id);
  ok('the fire offers to bow to a known village', !!bow);
  await quietLog(() => { Game.havenGatherDo(bow.id); if (Game.state.pendingCounter) Game.answerCounter('accept'); });
  const link = Game.hierarchyState().find(l => l.subordinate === 'haven' && l.status === 'active');
  ok('scene: Haven is bound under them', !!link, JSON.stringify(Game.hierarchyState()).slice(0, 300));
  const row = () => Game.havenGatherings().find(r => r.id === 'renegotiate:' + link.id);
  ok('not yet earned: the row says nothing of it', row() && !/valued subordinate/.test(row().sub || '') && !Game.kingdomEndingEligible().eligible);
  link.trust = 70; link.arrears = 0; link.day = (Game.state.scholar.day || 0) - 21; // prepared: three weeks of good faith
  const ke = Game.kingdomEndingEligible();
  ok('scene: kingdomEndingEligible holds for that link', ke.eligible && ke.linkId === link.id);
  ok('earned: the Renegotiate row says the valued subordinate', /can't afford to lose Haven: the valued subordinate/.test(row().sub || ''), row().sub);
  link.arrears = 500;
  ok('control: owing again, the frame and the line go', !Game.kingdomEndingEligible().eligible && !/valued subordinate/.test(row().sub || ''));
  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
