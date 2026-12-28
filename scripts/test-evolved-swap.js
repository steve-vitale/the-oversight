#!/usr/bin/env node
// test-evolved-swap.js: a level-up swap may name an evolved ability by its
// root id (2026-12-28, C15; evidence/2026-12-28/c15-offers).
//
// An evolved ability keeps its new id with the root in evolvedFrom
// (game.js evolveAbility). The build brain names held abilities by their
// root (villager-build.js _buildHeld), so buildDecide says "replace
// loud_chewer" while the slot holds system_strange__method_madness.
// chooseAbility matched e.id alone and refused, the sheet stayed open, and
// every later level-up queued behind it (seen 280 times in one run).
// Checks: buildDecide names the root; chooseAbility takes the pick and lets
// the evolved entry go; the sheet closes; the next queued level-up opens;
// a swap named by the evolved id itself still works; an id nobody holds is
// still refused. The failing control is the old lookup (mutant
// evolved-swap-root-refused).
// Usage: node scripts/test-evolved-swap.js
'use strict';
const K = require('./godpath/lib');
let pass = 0, fail = 0;
const ok = (c, m, d) => { if (c) { pass++; console.log('ok - ' + m); } else { fail++; console.log('FAIL - ' + m + (d ? ' -- ' + d : '')); } };

(async () => {
  const G = await K.load({ seed: 9602 });
  K.newRun(G);
  const s = G.state.scholar;
  G.state.systemArrived = true;
  const slots = 3;
  G.abilitySlots = () => slots; // three slots, full, for the swap
  const sheet = (ids, track) => ids.map(id => { const a = G.data.abilities.find(x => x.id === id); return { id, name: a.name, description: a.description, src: 'level_up:' + track, level: 3 }; });
  const hold = () => {
    s.abilities = ['cornucopia', 'green_whisper', 'loud_chewer'].map(id => ({ id, name: id, level: 1, xp: 0 }));
    G.evolveAbility(s.abilities[2], 'system_strange__method_madness');
  };

  // 1. The brain names the root; the swap goes through.
  hold();
  ok(s.abilities[2].id === 'system_strange__method_madness' && s.abilities[2].evolvedFrom === 'loud_chewer', 'the third slot holds an evolved ability, root kept', JSON.stringify(s.abilities[2]));
  const offer = ['green_thumb', 'photosynthesis', 'harvest_table'];
  s.abilityChoices = sheet(offer, 'field');
  s.levelUpQueue = [{ track: 'social', level: 2 }];
  const d = G.buildDecide('player', offer);
  ok(d.pick && d.replace === 'loud_chewer', 'buildDecide names the evolved ability by its root', JSON.stringify(d));
  G.chooseAbility(d.pick, d.replace);
  const ids = s.abilities.map(e => e.id);
  ok(ids.includes(d.pick) && !ids.includes('system_strange__method_madness') && ids.length === slots, 'the pick takes the evolved ability\'s slot', JSON.stringify(ids));
  ok(!(s.abilityChoices || []).some(c => offer.includes(c.id)), 'the sheet closes');
  ok(!!(s.abilityChoices && s.abilityChoices.length && String(s.abilityChoices[0].src) === 'level_up:social'),
    'the next queued level-up (social) opens', JSON.stringify((s.abilityChoices || []).map(c => c.src)));

  // 2. Named by the evolved id itself: still works.
  hold();
  s.abilityChoices = sheet(offer, 'field'); s.levelUpQueue = [];
  G.chooseAbility('green_thumb', 'system_strange__method_madness');
  ok(s.abilities.some(e => e.id === 'green_thumb') && !s.abilities.some(e => e.id === 'system_strange__method_madness'), 'a swap named by the evolved id still works');

  // 3. An id nobody holds is still refused, the sheet left for a real choice.
  hold();
  s.abilityChoices = sheet(offer, 'field');
  const before = s.abilities.map(e => e.id).join(',');
  G.chooseAbility('green_thumb', 'blink');
  ok(s.abilities.map(e => e.id).join(',') === before && (s.abilityChoices || []).length === 3, 'an id nobody holds is refused and the sheet waits');

  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
