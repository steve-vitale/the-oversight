#!/usr/bin/env node
// test-villager-abilities.js: villagers' held abilities are used, and their
// use is on the record (ledger C15; Steve 2026-12-15: "All build types and
// abilities being gained and actually used?"; parity, 2026-10-14: "when in
// doubt we treat them the same way"; docs/ROGUELIKE-NOTES.md 3.1).
// On the real engine:
// 1. Long Table, villager half (godpath.js villagerFeedCamp): a resident at
//    Haven who holds it and shares the pot feeds a hungry camp after the
//    meal, at the card's numbers, once a day; a selfish holder keeps their
//    food; nobody hungry, or their own belly too empty, and it is not cast.
// 2. A held ability that works without a turn writes one record when it
//    changes something: the gut on a meal of raw food (Iron Stomach), the
//    hunter's mark on a kill (Trophy Room).
// 3. The goals probe counts those records as the villager's use.
// Mutants: villager-ability-* in scripts/mutants.json.
'use strict';
const path = require('path');
const { loadGame, setupGame, quietLog } = require(path.join(__dirname, 'sim-harness.js'));
let pass = 0, fail = 0;
const ok = (name, cond, extra) => { if (cond) { pass++; console.log('ok - ' + name); } else { fail++; console.log('FAIL - ' + name + (extra ? ' :: ' + extra : '')); } };

(async () => {
  const seed = Number(process.argv[2]) || 7;
  const { Game: G } = await loadGame({ seed });
  await quietLog(() => setupGame(G, 'Columbus, Ohio'));
  const GP = globalThis.Scattering.Godpath;
  const BA = globalThis.Scattering.buildarounds;
  const v = G.state.village;
  v.npcAbilities = v.npcAbilities || {};
  v.trust = v.trust || {};
  const camp = (v.roster || []).filter(id => id !== G.villagerId && G.getPerson(id) && !G.getPerson(id).dead);
  ok('a camp of residents', camp.length >= 3, String(camp.length));
  // Everyone at Haven, unhurt.
  for (const id of camp) { const nd = G.npcNode(id); if (nd) { nd.nx = 4; nd.ny = 4; } v.health = v.health || {}; v.health[id] = 100; }
  const [cook, ...rest] = camp;
  const hunger = id => (G.npcNeeds(id) || {}).hunger || 0;
  const setHunger = (id, h) => { G.npcNeeds(id).hunger = h; };
  const card = (G.data.abilities.find(a => a.id === 'long_table').actions || []).find(a => a.do === 'feed_camp');
  // Broken-build search 2026-12-17 #3: the pot is the cook's own share
  // (the card's kcal) and their own store, 25 kcal a point; the camp sets it
  // out when someone at the fire is at 40 hunger or more.
  const pay = Math.round(card.cost.kcal / 25), ease = 40;
  const tel = () => (G.state.telemetry || []).filter(e => e.type === 'godpath_verb' && e.ability === 'long_table' && e.who === cook).length;
  const reset = (style, trust, own, others) => {
    G.getPerson(cook).personality = Object.assign({}, G.getPerson(cook).personality, { sharing: style });
    v.trust[cook] = trust; setHunger(cook, own); for (const id of rest) setHunger(id, others);
    v._longTableDay = {};
  };
  v.npcAbilities[cook] = ['long_table'];
  // 1. A sharer feeds a hungry camp.
  reset('generous', 60, 20, 60);
  let t0 = tel();
  const own0 = G.ownStoreKcal ? G.ownStoreKcal(cook) : 0;
  ok('a sharing holder sets out the pot for a hungry camp', GP.villagerFeedCamp(G) === 1);
  const own = own0 - (G.ownStoreKcal ? G.ownStoreKcal(cook) : 0);
  ok('everyone else at Haven eats from it: the cook\'s share and own store, 25 kcal a point', rest.every(id => hunger(id) <= 60) && rest.reduce((t, id) => t + (60 - hunger(id)), 0) === Math.floor((card.cost.kcal + own) / 25), JSON.stringify({ rest: rest.map(hunger), own }));
  ok('the cook pays from their own belly (the card\'s kcal)', hunger(cook) === 20 + pay, String(hunger(cook)));
  ok('the cast is on the record, as theirs', tel() === t0 + 1);
  ok('once a day', GP.villagerFeedCamp(G) === 0 && tel() === t0 + 1);
  // A selfish holder keeps their food.
  reset('hoarder', 60, 20, 60);
  ok('a selfish holder keeps their food', GP.villagerFeedCamp(G) === 0 && rest.every(id => hunger(id) === 60));
  reset('generous', 5, 20, 60);
  ok('a sharer who does not trust Haven yet keeps theirs too', GP.villagerFeedCamp(G) === 0);
  reset('generous', 60, 20, ease - 1);
  ok('nobody hungry: not cast', GP.villagerFeedCamp(G) === 0);
  reset('generous', 60, 75, 60);
  ok('the cook\'s own belly too empty to pay: not cast', GP.villagerFeedCamp(G) === 0);
  v.npcAbilities[cook] = [];
  reset('generous', 60, 20, 60);
  ok('without the ability: not cast', GP.villagerFeedCamp(G) === 0);
  // The real evening calls it: a bare pantry leaves the camp hungry after
  // the meal, and the cook (fed) sets out the pot at the end of the day.
  v.npcAbilities[cook] = ['long_table'];
  reset('generous', 60, 0, 90);
  v.pantry = []; v.pantryKcal = 0;
  G.villagerDayProduction = () => 0;
  t0 = tel();
  await quietLog(() => G.endDay());
  ok('the end of the day sets out the pot for a hungry camp', tel() > t0, JSON.stringify({ cook: hunger(cook), rest: rest.map(hunger) }));

  // 2. Records of abilities that work without a turn.
  const eff = (who, id) => (G.state.telemetry || []).filter(e => e.type === 'villager_ability_effect' && e.who === who && e.ability === id).length;
  const gut = rest[0];
  v.npcAbilities[gut] = ['iron_stomach'];
  if (v.sick) delete v.sick[gut];
  let e0 = eff(gut, 'iron_stomach');
  G.villagerFoodPoisoning(v, gut, { raw: [{ p: 0, note: 'raw fish' }] });
  ok('Iron Stomach: a meal of raw food tests the gut, and it is recorded', eff(gut, 'iron_stomach') === e0 + 1);
  if (v.sick) delete v.sick[gut];
  G.villagerFoodPoisoning(v, gut, {});
  ok('a safe meal does not test it', eff(gut, 'iron_stomach') === e0 + 1);
  v.npcAbilities[gut] = [];
  G.villagerFoodPoisoning(v, gut, { raw: [{ p: 0, note: 'raw fish' }] });
  ok('nor a gut without the ability', eff(gut, 'iron_stomach') === e0 + 1);
  const hunter = rest[1];
  v.npcAbilities[hunter] = ['trophy_room'];
  e0 = eff(hunter, 'trophy_room');
  BA.trophyKill(G, { id: hunter, isPlayer: false }, { monsterId: 'wolf' });
  ok('Trophy Room: a villager\'s kill marks the trophy, recorded once', eff(hunter, 'trophy_room') === e0 + 1);
  v.npcAbilities[hunter] = [];
  BA.trophyKill(G, { id: hunter, isPlayer: false }, { monsterId: 'wolf' });
  ok('no mark without the ability', eff(hunter, 'trophy_room') === e0 + 1);

  // 3. The probe counts them as the villager's use.
  const { npcUses } = require(path.join(__dirname, 'goals-probe.js'));
  const u = npcUses(G.state.telemetry);
  ok('the goals probe counts each as used', u.long_table >= 1 && u.iron_stomach >= 1 && u.trophy_room >= 1, JSON.stringify(u));

  console.log(`\n${pass} passed, ${fail} failed (seed ${seed})`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
