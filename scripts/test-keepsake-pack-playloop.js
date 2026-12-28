#!/usr/bin/env node
// Keepsakes in the play loop's pack (keepsakes.js; knowing lane 2026-12-28).
// The classic pack carries two keepsake things the play loop's pack did not:
// a keepsake's growth on its card (keepsakeLevelText, the classic title) and
// the thread home under what you wear (keepsakeClues: a Taken relative's
// name or place, opened by a keepsake's memory).
// Proves, on the real engine and the play loop's pack (playloop-html.js):
//   - with no clue yet, Worn says nothing of a thread home;
//   - a worn phone and locket whose memories open (real accrueRelicBond)
//     put each clue's own words under Worn;
//   - a keepsake's card carries keepsakeLevelText's words.
// Usage: node scripts/test-keepsake-pack-playloop.js
'use strict';
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');
const { loadGame, setupGame, quietLog } = require(path.join(ROOT, 'scripts', 'sim-harness.js'));
const PH = require(path.join(ROOT, 'scripts', 'lib', 'playloop-html.js'));

let pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; console.log('ok - ' + name); }
  else { fail++; console.log('FAIL - ' + name + (extra ? ' :: ' + extra : '')); }
}
const unesc = s => String(s).replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'");

(async () => {
  const { Game } = await loadGame({ seed: 64191 });
  await quietLog(() => setupGame(Game, 'Columbus, Ohio'));
  const s = Game.state.scholar;
  const ACC = ['acc1', 'acc2', 'acc3', 'acc4'];
  for (const sl of ACC) delete s.equipped[sl];
  s.inventory = s.inventory.filter(i => !Game.isKeepsake(i));
  const defOf = id => (Game.data.items || []).find(d => d.id === id) || {};
  const mk = (id, extra) => Object.assign({ itemId: id, units: 1, kcalEach: 0, kg: 0.2, name: defOf(id).name || id, owner: Game.villagerId, bonded: true, bond: 0, bondOffered: [], enhancements: [] }, extra || {});
  PH.install(Game);
  // The pack layer loads after the play loop, as index.html loads it.
  (0, eval)(fs.readFileSync(path.join(ROOT, 'src', 'js', 'playloop-pack.js'), 'utf8'));
  const P = globalThis.Scattering.PlayLoopPack, PL = globalThis.Scattering.PlayLoop;
  P.open(PL.ui);
  PH.render(Game);
  let html = PH.press(Game, '[data-pk-line="worn"]');
  ok('no clue yet: Worn says nothing of a thread home', !/The thread home/.test(html) && Game.keepsakeClues().length === 0);
  P.close(PL.ui);

  // Prepared: their people, two of them Taken; a phone and a locket worn.
  const vp = Game.vpOf(Game.villagerId);
  vp.lifeseed.people = [
    { name: 'Danny Reyes', relation: 'brother', fate: 'went up in the Taking with the boring half. He was the funniest person I knew' },
    { name: 'Ruth Reyes', relation: 'grandmother', fate: 'was taken. Eighty-one years old and they called her boring' },
  ];
  const phone = mk('dead_phone', { bond: 9 }), locket = mk('locket', { bond: 9 });
  s.inventory.push(phone, locket);
  Game.equipAccessory(s.inventory.indexOf(phone)); Game.equipAccessory(s.inventory.indexOf(locket));
  s.relicChoices = null;
  await quietLog(() => Game.accrueRelicBond()); // 9 -> 10: the memories open
  const clues = Game.keepsakeClues();
  ok('scene: the memories opened two clues', clues.length >= 2, JSON.stringify(clues.map(c => c.kind)));
  P.open(PL.ui);
  PH.render(Game);
  html = unesc(PH.press(Game, '[data-pk-line="worn"]'));
  ok('Worn carries the thread home', /The thread home/.test(html));
  ok('each clue in its own words', clues.every(c => html.includes(c.text)), clues.map(c => c.text).join(' | '));
  P.close(PL.ui);

  // A keepsake's card: one in the pack (the ring), opened from its line.
  const ring = mk('mothers_ring', { bond: 12 });
  s.inventory.push(ring);
  P.open(PL.ui);
  PH.render(Game);
  const idx = s.inventory.indexOf(ring);
  const line = P.lines().find(l => l.items.includes(idx));
  ok('scene: the ring sits on a pack line', !!line, JSON.stringify(P.lines().map(l => [l.id, l.items])));
  PH.press(Game, `[data-pk-line="${line.id}"]`);
  html = unesc(PH.press(Game, `[data-pk-item="${idx}"]`));
  const want = Game.keepsakeLevelText(ring), felt = Game.keepsakeFelt(ring);
  const rest = want.replace(felt + ' · ', '');
  ok('its card carries keepsakeLevelText', want && rest !== want && html.includes(rest), want + ' :: ' + PH.text(html).slice(-300));
  ok('its felt words are not said twice', html.split(felt).length - 1 === 1, String(html.split(felt).length - 1));
  P.close(PL.ui);
  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
