#!/usr/bin/env node
// test-journey-crisis-r330-doorblock-person-20261205.js — PROOF
// (journey-crisis r330, people-check S3).
//
// THE WILD FAILURE (r330 pilot transcripts): the Haven-door adjacency
// block is spoken inside a live sitting, face to face with the favor's
// recipient, but in third person about that same person:
//   seed14631 d59 Maureen (wound care): "You need to be right next to
//     them, same side of the Haven door, to help."
//   seed14632 d28 Priya (forage): "Get to your partner's side of the
//     Haven door and stand next to them — then you can help."
//   seed14633 d53 Peter (wound): "Move next to them, on the same side
//     of the Haven door, to help."
// The recipient IS the person talking (convoFavorAction's vid; the
// delegated partner is the same vid). Third person is right in the
// journal (hash line, read-only path) and wrong in the sitting, where
// sayLine renders it as the NPC's line and the reframe ladder even
// prefixes "As I said —".
//
// AFTER (the fix): the display-cycle helpers (live sitting only) serve
// first-person variants ("Move next to me, on the same side of the
// Haven door, to help."); the hash helpers (journal/menuKey) keep the
// third-person pools byte-identical. Rotation guarantee unchanged.
'use strict';
const K = require('./godpath/lib');
const T = K.reporter('R330 door-block person (engine)');

const BLOCK_ME = [
  'Move next to me, on the same side of the Haven door, to help.',
  'Stand beside me first — same side of the Haven door — then help.',
  'You need to be right next to me, same side of the Haven door, to help.',
  'Get to my side of the Haven door and stand next to me — then you can help.',
];
const BLOCK_THEM = [
  'Move next to them, on the same side of the Haven door, to help.',
  'Stand beside them first — same side of the Haven door — then help.',
  'You need to be right next to them, same side of the Haven door, to help.',
  'Get to their side of the Haven door and stand next to them — then you can help.',
];
const PARTNER_THEM = [
  'Move next to your partner, on the same side of the Haven door.',
  'Stand beside your partner first — same side of the Haven door — then help.',
  'You need to be right next to your partner, same side of the Haven door, to help.',
  "Get to your partner's side of the Haven door and stand next to them — then you can help.",
];

(async () => {
  const G = await K.load({ seed: 14631 });
  const store = new Map();
  globalThis.localStorage = { getItem: k => store.get(k) ?? null, setItem: (k, v) => store.set(k, String(v)), removeItem: k => store.delete(k), key: i => [...store.keys()][i] ?? null, get length() { return store.size; } };
  K.newRun(G);
  const v = G.state.village;
  const roster = (v.roster || []).filter(id => id !== G.villagerId && !G.getPerson(id).dead);
  T.ok('setup: roster', roster.length >= 3, 'roster=' + roster.length);
  const vid = roster[0];
  G.startConvo(vid);

  // (1) display cycle: first person, door truth kept, no third person.
  const blockCycle = [0, 1, 2, 3].map(() => G.convoFavorBlockLineCycle(vid));
  T.ok('block cycle serves first-person pool',
    blockCycle.every(l => BLOCK_ME.indexOf(l) >= 0), JSON.stringify(blockCycle));
  T.ok('block cycle: 4 distinct (rotation kept)',
    new Set(blockCycle).size === 4, JSON.stringify(blockCycle));
  const partnerCycle = [0, 1, 2, 3].map(() => G.convoFavorPartnerBlockLineCycle(vid));
  T.ok('partner cycle serves first-person pool (partner is the speaker)',
    partnerCycle.every(l => BLOCK_ME.indexOf(l) >= 0), JSON.stringify(partnerCycle));
  T.ok('no cycle line says them/their/partner',
    blockCycle.concat(partnerCycle).every(l => !/\bthem\b|\btheir\b|partner/i.test(l)),
    JSON.stringify(blockCycle.concat(partnerCycle)));

  // (2) journal/hash path unchanged: third person, byte-identical pools.
  T.ok('hash block line still third-person pool member',
    BLOCK_THEM.indexOf(G.convoFavorBlockLine(vid)) >= 0, G.convoFavorBlockLine(vid));
  T.ok('hash partner line still partner pool member',
    PARTNER_THEM.indexOf(G.convoFavorPartnerBlockLine(vid)) >= 0, G.convoFavorPartnerBlockLine(vid));

  T.done();
})().catch(e => { console.error(e); process.exit(1); });
