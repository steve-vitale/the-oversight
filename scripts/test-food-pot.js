#!/usr/bin/env node
// test-food-pot.js: everyone eats, from the pot (ledger C14; Steve
// 2026-12-15: "Everyone has to eat." and "To varying degree of selfishness
// depending on personality."). On the real engine:
// 1. A villager who shares by temperament and trusts Haven carries the day's
//    catch into the pantry as real items and eats from the pantry.
// 2. A selfish style feeds themself from their own catch first, as before.
// 3. A sharing style who doesn't trust Haven yet (a stranger) keeps their
//    own catch too.
// 4. Conservation: when the pantry is full, the share it refuses is eaten
//    from the hand; the pantry moves by exactly what went in minus what was
//    drawn, and the eater is fed.
// 5. "Fresh days on hand" reads what Haven eats from the pantry a day
//    (eatHistory), not the net of eating and bringing in.
// Each claim is broken by a mutant in scripts/mutants.json (food-pot-*).
// Usage: node scripts/test-food-pot.js [seed]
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
  const cfg = G.data.characterGen.sharingPot;
  ok('the pot is data: sharing styles and a trust bar', cfg && Array.isArray(cfg.pot) && cfg.pot.length > 0 && cfg.minTrust > 0, JSON.stringify(cfg));
  const vid = (v.roster || []).find(id => id !== G.villagerId && G.getPerson(id) && !G.getPerson(id).dead);
  const person = G.getPerson(vid);
  ok('a living resident to feed', !!person);
  const potStyle = cfg.pot[0];
  const selfishStyle = (G.data.characterGen.sharingStyles || []).find(s => !cfg.pot.includes(s));
  const DAY = 2600; // a good day's catch, above anyone's need
  // WORK FOOD (Steve 2026-12-17: "tie to work ... it should be tied to
  // reality."; 6b19aaf43, merged with agent/w9 at 8ce002014): with work food
  // on there is no flat day's catch in villagerMealDay (what the work found
  // came home as items on the trip). Claims 1-4 are about carrying a day's
  // catch to the pot, which is the flat-day path (WORKFOOD off), as in
  // test-food-store.js; claims 5-6 run with work food as the game has it.
  const workFoodWas = G.data.characterGen.workFood.on;
  G.data.characterGen.workFood.on = false;
  const realProduction = G.villagerDayProduction;
  G.villagerDayProduction = () => DAY;
  v.away = {}; v.health = v.health || {}; v.health[vid] = 100;
  const pk = () => G.pantryKcal();
  const fill = (k) => { v.pantry = []; v._surplusRemainder = 0; if (k > 0) G.stockPantry(k, 'Stored food'); };
  const meal = () => quietLog(() => G.villagerMealDay(vid, person, v, { cookId: null }));

  // 1. A trusted sharer eats from the pot.
  person.personality.sharing = potStyle; v.trust = v.trust || {}; v.trust[vid] = 70;
  fill(6000);
  let p0 = pk(); let r = await meal(); let p1 = pk();
  ok('a trusted ' + potStyle + ' villager eats from the pot', r.pot === true && r.drawn > 0, JSON.stringify(r));
  ok('and carried the catch in as items', r.potIn > 0, JSON.stringify(r));
  ok('the pantry moved by what went in minus what was drawn', Math.abs((p1 - p0) - ((r.gave || 0) - (r.drawn || 0))) <= 200, JSON.stringify({ p0, p1, r }));
  ok('and they are fed', r.ate >= (person.kcalPerDay || 2000) * 0.6, JSON.stringify(r));

  // 2. A selfish style feeds themself first.
  person.personality.sharing = selfishStyle;
  fill(6000); r = await meal();
  ok('a ' + selfishStyle + ' villager feeds themself from the catch', r.pot === false && (r.drawn || 0) === 0 && !r.potIn, JSON.stringify(r));

  // 3. A stranger keeps their own catch, whatever their style.
  person.personality.sharing = potStyle; v.trust[vid] = cfg.minTrust - 5;
  fill(6000); r = await meal();
  ok('a stranger keeps their own catch', r.pot === false && (r.drawn || 0) === 0, JSON.stringify(r));

  // 4. A full pantry: the refused share is eaten from the hand.
  v.trust[vid] = 70;
  fill(0);
  const cap = G.pantryCapKcal();
  G.stockPantry(cap, 'Stored food');
  p0 = pk(); r = await meal(); p1 = pk();
  ok('a full pantry refuses the catch', r.potIn === 0, JSON.stringify({ r, cap, p0 }));
  ok('and the villager eats it from the hand, fed', r.ate >= (person.kcalPerDay || 2000) * 0.6, JSON.stringify(r));
  ok('without the pantry gaining food from nowhere', p1 <= p0, JSON.stringify({ p0, p1 }));
  // only a crumb under one unit (it waits in the surplus remainder) can be
  // drawn; the refused catch itself fed them
  ok('the refused catch fed them; at most a crumb was drawn', (r.drawn || 0) <= 600 && p0 - p1 <= 600, JSON.stringify({ p0, p1, r }));

  G.data.characterGen.workFood.on = workFoodWas;

  // 5. Fresh days read what Haven eats, not the net.
  fill(10000);
  const fk = G.pantryFreshKcal();
  v.burnHistory = [500, 500, 500];
  v.eatHistory = [5000, 5000, 5000];
  const fd = G.pantryFreshDays();
  ok('fresh days = fresh food / what is eaten a day', Math.abs(fd - fk / 5000) < 0.01, JSON.stringify({ fd, fk }));
  v.eatHistory = [];
  ok('a save from before falls back to the net burn', Math.abs(G.pantryFreshDays() - fk / 500) < 0.01);

  // 6. A real day records what was eaten.
  v.eatHistory = [];
  G.villagerDayProduction = realProduction;
  await quietLog(() => G.endDay ? G.endDay() : null);
  ok('a day of play records what Haven ate', Array.isArray(v.eatHistory) && v.eatHistory.length >= 1, JSON.stringify(v.eatHistory));

  console.log(`\n${pass} passed, ${fail} failed (seed ${seed})`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
