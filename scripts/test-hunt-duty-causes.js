#!/usr/bin/env node
// test-hunt-duty-causes.js: the hunt duty without dice (w9 2026-12-18;
// Steve 2026-12-17, verbatim: "ver few things in this should be 'dice3
// driven"). Since 2026-12-25 an asked hunt is a hunt of the person's own
// (foodStore.js dutyFood, takeGameNear; test-asked-hunt.js), and both kinds are
// worked towards from day to day (godpath/test-hunt-rate.js). On the real
// engine, a day of the hunt duty:
// 1. draws nothing from the random stream, and the same day from the same
//    trail is the same take;
// 2. works the commonest game on the ground they walk, or the animal whose
//    trail they are already on;
// 3. a better hunter (a hunting trade) takes more in the same day;
// 4. ground with no game brings no meat, and says so; they gather there
//    instead, with no luck in it (w15's rule, 2026-12-25).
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
  const land = (G.data.animals || []).filter(a => a.difficulty === 'easy' && a.calories > 0 && a.calories < 4000 && a.waterAffinity !== 'in' && !/chub|bluegill|minnow|crayfish|frog|turtle/i.test(a.id)).slice(0, 2);
  ok('two easy land animals to hunt', land.length === 2, land.map(a => a.id).join(','));
  const setGround = (n0, n1) => { for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) { const t = G.tileAt(x, y); if (t && t.type !== 'haven') { t.wildlife = {}; if (n0) t.wildlife[land[0].id] = n0; if (n1) t.wildlife[land[1].id] = n1; } } };
  const people = G.data.villagers.concat(G.data.background_survivors || []);
  const setOcc = (id, occ) => { for (const r of [people.find(x => x.id === id), G.getPerson(id)]) if (r) r.formerOccupation = occ; };
  const roster = (v.roster || []).filter(id => id !== G.villagerId && G.getPerson(id) && !G.getPerson(id).dead);
  const plain = roster[0], hunter = roster[1];
  setOcc(plain, 'Accountant'); setOcc(hunter, 'Hunting guide');
  v.npcAbilities = v.npcAbilities || {}; v.npcAbilities[plain] = []; v.npcAbilities[hunter] = [];
  v.health = v.health || {};
  G.villagerGearUp = () => {}; // both go out with what is in their hands
  const day = (vid, n0, n1) => {
    setGround(n0, n1); v.huntStalk = { [vid]: { [(n1 >= n0 ? land[1] : land[0]).id]: { n: 0.6, day: G.state.scholar.day } } }; v.dutyTrip = {}; v.workedToday = {}; v.away = {}; v.health[vid] = 100; v.foodBrought = {};
    const rnd = Math.random, said = []; let draws = 0; const say = G.say;
    G.say = t => { said.push(String(t)); };
    Math.random = function () { draws++; return rnd(); };
    try { G.dayPart = 0; const real = G.villagerBringsMaterials; for (const p of [0, 1, 2]) { G.dayPart = p; G.resolveOneAssignment(vid, { task: 'hunt' }); } G.villagerBringsMaterials = real; } finally { Math.random = rnd; G.say = say; }
    const got = (v.dutyTrip[vid] || {}).got || {};
    return { draws, kcal: G.foodBroughtToday(vid), ids: got.ids || [], what: got.what, said };
  };
  const a = day(plain, 2, 40), a2 = day(plain, 2, 40);
  ok('a day of hunting draws nothing from the random stream', a.draws === 0, String(a.draws));
  ok('and the same day is the same take', a.kcal > 0 && a.kcal === a2.kcal, JSON.stringify([a.kcal, a2.kcal]));
  // day() starts them on the trail of the game it expects, and a trail comes
  // first, so what they pick for themselves is asked from no trail at all.
  const picks = (n0, n1) => { setGround(n0, n1); v.huntStalk = {}; G.takeGameNear(plain, (v.px ?? 4) + 1, v.py ?? 4, 'hunt', 3, 0.5, 1); return Object.keys(v.huntStalk[plain] || {}); };
  { const p = [picks(2, 40), picks(40, 2)]; ok('with no trail to follow, the hunter works the commonest game on the ground', JSON.stringify(p) === JSON.stringify([[land[1].id], [land[0].id]]), JSON.stringify(p)); }
  // and a trail they are on outranks the numbers
  setGround(2, 40); v.huntStalk = { [plain]: { [land[0].id]: { n: 0.6, day: G.state.scholar.day } } };
  { const r = G.takeGameNear(plain, (v.px ?? 4) + 1, v.py ?? 4, 'hunt', 3, 0.5, 1), on = Object.keys(v.huntStalk[plain]); ok('and keeps after the animal they are on, though the other is commoner', on.length === 1 && on[0] === land[0].id, JSON.stringify([on, r.ids])); }
  const h = day(hunter, 2, 40);
  // from the same trail, the trade ends the day further on
  const on = vid => day(vid, 2, 40).ids.length && G.huntTrail(vid, land[1].id) + G.foodBroughtToday(vid) / a.kcal, further = [on(plain), on(hunter)];
  ok('a hunter by trade takes at least as much in the same day, and is further on after it', h.kcal >= a.kcal && further[1] > further[0], JSON.stringify({ hunter: h.kcal, plain: a.kcal, further }));
  // the trade itself, apart from the body and the day: the same ground, longer
  const takes = id => { setGround(2, 40); v.huntStalk = {}; return G.takeGameNear(id, (v.px ?? 4) + 1, v.py ?? 4, 'hunt', 30, 0.5, 1).takes; };
  { const p = takes(plain), t = takes(hunter); ok('the trade alone finds more game on the same ground', t > p && p > 0, JSON.stringify([p, t])); }
  const none = day(plain, 0, 0);
  ok('ground with no game brings no meat, and says so', none.ids.length === 0 && none.draws === 0 && none.said.some(t => /went out to hunt and found no game/.test(t)) && !none.said.some(t => /brings down|Game meat/.test(t)), JSON.stringify(none));
  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
