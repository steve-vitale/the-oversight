#!/usr/bin/env node
// EVERY CHOICE ON THE FIGHT CARD ONCE (w8 2026-12-27, the lead's order).
// What you know works on a beast is put up front (pickMain); Back off was then
// offered again in its own place, the same row twice. Real fights with the
// beast's body known, the card's own picker at 3 and 4 up front.
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const K = require('./lib.js');
const F = require('../lib/fight-fixture');
(async () => {
  const G = await K.load({ seed: 9102 });
  const { ok: _ok, done } = K.reporter('fight-card-once');
  const ok = (c, l, x) => _ok(l, !!c, x && JSON.stringify(x));
  // The page's own picker: the screen file isn't part of the node build.
  const page = { document: { createElement: () => ({}), head: { appendChild() {} } }, window: {} };
  const had = {};
  for (const k of Object.keys(page)) { had[k] = k in globalThis; if (!had[k]) globalThis[k] = page[k]; }
  vm.runInThisContext(fs.readFileSync(path.join(__dirname, '../../src/js/playloop-fight.js'), 'utf8'));
  for (const k of Object.keys(page)) if (!had[k]) delete globalThis[k];
  const pickMain = globalThis.Scattering.PlayLoopFight.pickMain;
  let backKnown = 0, cards = 0;
  const twice = [];
  for (const id of ['living_wire', 'belltoad', 'murkcap', 'gallowdeer', 'stiltstalker', 'callback']) {
    if (!(G.data.monsters || []).some(m => m.id === id)) continue;
    for (let i = 0; i < 2; i++) {
      Math.random = K.H.mulberry32(9102 * 7919 + i * 104729 + id.length);
      try { F.meet(G, id, { i, known: true, hp: 4000 }); } catch (e) { twice.push(id + ' would not start: ' + e.message); continue; }
      const f = G.tbfight;
      for (let g = 0; f && G.tbfight === f && !f.over && g < 16; g++) {
        if (!G.tbIsPlayerTurn()) { G.tbAdvance(); continue; }
        const list = G.fightChoices().choices;
        if (list.some(c => c.id === 'move:back' && c.counter)) backKnown++;
        for (const max of [3, 4]) {
          const main = pickMain(list, max).main, ids = main.map(c => c.id);
          cards++;
          if (new Set(ids).size !== ids.length) twice.push(`${id} ${i} round ${f.round} at ${max}: ${ids.join(', ')}`);
        }
        const end = list.find(c => c.group === 'end');
        if (!end) break;
        G.fightChoose(end.id);
        for (let h = 0; G.tbfight === f && !f.over && !G.tbIsPlayerTurn() && h < 40; h++) G.tbAdvance();
      }
      if (G.tbfight === f) G.tbfight = null;
    }
  }
  ok(backKnown >= 3, 'Back off carried what you know works on several turns (the case that doubled it)', { backKnown, cards });
  ok(!twice.length, 'no choice is up front twice', twice.slice(0, 4));
  done();
})();
