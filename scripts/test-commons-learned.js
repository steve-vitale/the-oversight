#!/usr/bin/env node
// test-commons-learned.js (C7 doneWhen 1, world lane 2026-12-28): another
// haven working Haven's ground is learned in the play loop. commonsTick's
// overnight words (their crews on the shared ground, their runner, their
// torches) are flagged so the play loop's night and first light offer them
// (systemFeed.js missWeight, missedTake), as the classic log always showed
// them. Real game (sim-harness, narration on).
// PREPARED: one neighbour's strain on the shared ground set past the first
// rumour's mark (commons state, as noteSharedStrain leaves it).
// Usage: node scripts/test-commons-learned.js [seed]
'use strict';
const path = require('path');
const { loadGame, setupGame, quietLog } = require(path.join(__dirname, 'sim-harness.js'));
let pass = 0, fail = 0;
const ok = (name, cond, extra) => { if (cond) { pass++; console.log('ok - ' + name); } else { fail++; console.log('FAIL - ' + name + (extra ? ' :: ' + extra : '')); } };

(async () => {
  const { Game: G } = await loadGame({ seed: Number(process.argv[2]) || 7, narration: true });
  await quietLog(() => setupGame(G, 'Columbus, Ohio'));
  const ov = G.state.otherVillages[0], s = G.state.scholar;
  G.state.otherVillages = [ov];
  ov.commons = { strainUs: 6, strainThem: 0, tension: 10, deal: null, depleteMult: 1, strainTiles: [], rumorStage: 0 };
  G._miss = [];
  const n0 = G.log.length;
  await quietLog(() => G.commonsTick());
  const said = G.log.slice(n0).filter(e => /Fresh-cut stems/.test(e.text || ''));
  ok('the first rumour is said: someone else works Haven\'s ground', said.length === 1, JSON.stringify(G.log.slice(n0).map(e => e.text)));
  const e = said[0] || {};
  ok('its log entry is flagged as one that must show', e.missFloor === 3 && e.missWhy === 'the shared ground', JSON.stringify(e));
  ok('so it matters to the play loop\'s night (missWeight)', G.missWeight(e.text, e) >= 3);
  const night = G.missedTake(s.day, 5, 'night');
  ok('the night offers it among what you may have missed', night.top.concat(night.rest).some(t => /Fresh-cut stems/.test(t)), JSON.stringify(night));
  // Control: the same words said by anything else score nothing (it is the entry, not the words).
  const bare = { text: e.text, surface: 'narration' };
  ok('control: the same words unflagged would be dropped', G.missWeight(bare.text, bare) < 3);
  // Escalation: the runner when tension festers is flagged as well.
  ov.commons.strainUs = 25; ov.commons.rumorStage = 1;
  const n1 = G.log.length;
  await quietLog(() => G.commonsTick());
  const more = G.log.slice(n1);
  ok('every line the commons says is flagged', more.length > 0 && more.every(x => x.missFloor === 3), JSON.stringify(more.map(x => [x.text.slice(0, 50), x.missFloor])));

  console.log(`\ntest-commons-learned: ${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
