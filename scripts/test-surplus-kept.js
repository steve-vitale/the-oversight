#!/usr/bin/env node
// test-surplus-kept.js: surplus the full pantry refuses stays the villager's
// (game.js villagerMealDay CAP-DOOR, on by default since the 2026-12-17 sense
// review, finding 4: refused surplus was destroyed while v.gives recorded the
// whole share, about 217k kcal a run). On the real engine, with a villager
// whose day brings in more than they eat (the flat day, WORKFOOD off, or any
// production above need) and a pantry at its cap:
// 1. The ledger records only what the pantry actually took (nothing, when
//    it is full), never the refused share.
// 2. The refused share goes into the villager's own store (foodStore.js
//    ownStoreAdd), up to its cap; nothing above it is destroyed: what the
//    store cannot take is eaten at the fire (their hunger falls by it).
// 3. With room in the pantry the share is stored and recorded as given.
// Each claim is broken by a mutant in scripts/mutants.json (surplus-kept-*).
// Usage: node scripts/test-surplus-kept.js [seed]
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
  // the flat day (production above need) is where a surplus arises
  if (G.data.characterGen.workFood) G.data.characterGen.workFood.on = false;
  const ids = (v.roster || []).filter(id => id !== G.villagerId && G.getPerson(id) && !G.getPerson(id).dead);
  const a = ids[0];
  const p = G.getPerson(a);
  p.personality = Object.assign({}, p.personality, { sharing: 'transactional', temperament: 'steady' });
  p.kcalPerDay = 2000;
  v.health = v.health || {}; v.health[a] = 100;
  v.trust = v.trust || {}; v.trust[a] = 90;
  v.away = {}; v.ownStores = {}; v.ownRemainder = {}; v._surplusRemainder = 0;
  const pk = () => (v.pantry || []).reduce((t, i) => t + (i.kcalEach || 0) * (i.units || 0), 0);
  G.villagerDayProduction = () => 9000;
  G.curveValue = () => 1; G.seasonFoodFactor = () => 1;
  G._depositGateEngaged = () => false;
  const fill = () => { v.pantry = []; G.stockPantry(G.pantryCapKcal(), 'Stored food'); };

  // 1-2. Full pantry.
  fill();
  v.gives = {}; G.npcNeeds(a).hunger = 0;
  const own0 = G.ownStoreKcal(a), pk0 = pk();
  const r = G.villagerMealDay(a, p, v, {});
  // the surplus is what the day brought beyond their own meal (kcalPerDay);
  // r.ate also counts any refused share eaten at the fire, so it cannot set
  // the yardstick for where the refused share went.
  const surplus = r.produced - p.kcalPerDay;
  ok('the meal day saw a surplus', r.produced >= 9000 - 1 && surplus > 3000, JSON.stringify(r));
  ok('a full pantry takes nothing', pk() <= pk0, pk0 + ' -> ' + pk());
  ok('the ledger records nothing given when nothing was stored', (v.gives[a] || 0) === 0, JSON.stringify(v.gives));
  const ownGain = G.ownStoreKcal(a) - own0;
  const keepShare = G.selfishness(a);
  ok('the refused share goes into their own store, not just their kept share', ownGain > keepShare * surplus * 0.8 + 200,
    JSON.stringify({ ownGain, keepShare, surplus }));
  // fill the own store to its cap; then what is refused is eaten, not destroyed
  const capK = G.data.characterGen.sharingPot.store.capKcal;
  G.ownStoreAdd(a, capK * 2, G.catchKindNamed('greens'));
  fill(); v.gives = {};
  G.npcNeeds(a).hunger = 100;
  const r2 = G.villagerMealDay(a, p, v, {});
  const h2 = G.npcNeeds(a).hunger;
  // starving (100): their own meal takes 70 off; eating the refused share
  // on top brings them to zero.
  ok('with their own store full, the refused share is eaten at the fire', h2 === 0 && (v.gives[a] || 0) === 0, JSON.stringify({ h2, gives: v.gives, r2 }));

  // 3. Room in the pantry.
  v.pantry = []; v.gives = {}; v.ownStores = {}; v.ownRemainder = {}; v._surplusRemainder = 0;
  const r3 = G.villagerMealDay(a, p, v, {});
  const stored = pk();
  ok('with room, the share is stored and recorded as given', stored > 0 && Math.abs((v.gives[a] || 0) - stored) <= 200, JSON.stringify({ stored, gives: v.gives, r3 }));

  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
