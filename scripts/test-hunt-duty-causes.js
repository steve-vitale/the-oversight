#!/usr/bin/env node
// test-hunt-duty-causes.js: the hunt duty without dice (w9 2026-12-18;
// Steve 2026-12-17, verbatim: "ver few things in this should be 'dice3
// driven"). On the real engine, villagerHuntResolve:
// 1. draws nothing from the random stream;
// 2. works the commonest game on the nearest hunting ground;
// 3. brings an animal home the day the hunter's stalk reaches a whole one:
//    a day adds what used to be the chance (their skill on that animal), it
//    carries from day to day, so a hunter at c takes floor(n x c) in n days;
// 4. a better hunter (a hunting trade) takes more in the same days.
// Each claim is broken by a mutant in scripts/mutants.json.
// Usage: node scripts/test-hunt-duty-causes.js [seed]
'use strict';
const path = require('path');
const { loadGame, setupGame, quietLog } = require(path.join(__dirname, 'sim-harness.js'));
let pass = 0, fail = 0;
const ok = (name, cond, extra) => { if (cond) { pass++; console.log('ok - ' + name); } else { fail++; console.log('FAIL - ' + name + (extra ? ' :: ' + extra : '')); } };

(async () => {
  const seed = Number(process.argv[2]) || 7;
  const { Game: G } = await loadGame({ seed });
  await quietLog(() => setupGame(G, 'Columbus, Ohio'));
  const v = G.state.village;
  const hx = v.px ?? 4, hy = v.py ?? 4;
  // Two land animals the region has, easy and plentiful.
  const land = (G.data.animals || []).filter(a => a.difficulty === 'easy' && a.calories > 0 && a.waterAffinity !== 'in' && !/chub|bluegill|minnow|crayfish|frog|turtle/i.test(a.id)).slice(0, 2);
  ok('two easy land animals to hunt', land.length === 2, land.map(a => a.id).join(','));
  // All game on one ground next to Haven: the commonest is land[1].
  const setGround = () => {
    for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) { const t = G.tileAt(x, y); if (t && t.type !== 'haven') t.wildlife = {}; }
    const t = G.tileAt(hx + 1, hy) || G.tileAt(hx - 1, hy);
    t.wildlife = { [land[0].id]: 2, [land[1].id]: 40 };
    return t;
  };
  const people = G.data.villagers.concat(G.data.background_survivors || []);
  const setOcc = (id, occ) => { for (const r of [people.find(x => x.id === id), G.getPerson(id)]) if (r) r.formerOccupation = occ; };
  const roster = (v.roster || []).filter(id => id !== G.villagerId && G.getPerson(id) && !G.getPerson(id).dead);
  const plain = roster[0], hunter = roster[1];
  setOcc(plain, 'Accountant');
  const huntOcc = (G.data.characterGen.occupations || []).map(o => o.name || o.id).find(n => { const p = { formerOccupation: n }; return G.occHuntTier && G.occHuntTier(p) === 1.4; });
  setOcc(hunter, huntOcc || 'Hunting guide');
  v.npcAbilities = v.npcAbilities || {}; v.npcAbilities[plain] = []; v.npcAbilities[hunter] = [];
  const days = (vid, n) => {
    setGround(); v.huntStalk = {};
    const out = [];
    const rnd = Math.random; let draws = 0;
    Math.random = function () { draws++; return rnd(); };
    try { for (let i = 0; i < n; i++) out.push(G.villagerHuntResolve(vid, 1)); } finally { Math.random = rnd; }
    return { out, draws, kills: out.filter(r => r.kcal > 0).length };
  };
  const a = days(plain, 10);
  ok('a hunt draws nothing from the random stream', a.draws === 0, String(a.draws));
  ok('the hunter works the commonest game on the ground', a.out.every(r => r.faced === land[1].id), JSON.stringify(a.out.map(r => r.faced)));
  // what a day's stalk adds, read off the first day
  setGround(); v.huntStalk = {}; G.villagerHuntResolve(plain, 1);
  const c = v.huntStalk[plain];
  ok('a day\'s stalk adds part of an animal', c > 0 && c < 1, String(c));
  ok('in ten days the hunter takes floor(10 x that), and the same ten days again take the same', a.kills === Math.floor(10 * c + 1e-9) && days(plain, 10).kills === a.kills, JSON.stringify({ kills: a.kills, c }));
  const h = days(hunter, 10);
  ok('a hunter by trade takes more in the same days', h.kills > a.kills, JSON.stringify({ hunter: h.kills, plain: a.kills, huntOcc }));
  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
