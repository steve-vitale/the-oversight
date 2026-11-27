#!/usr/bin/env node
'use strict';
// test-titan-camp.js — Steve 2026-11-20: "Armies need to supply themselves.
// You keep choosing mechanical simple solutions when the reality is that the
// army is made of the complex villagers that live in this world. This game
// doesn't turn into risk all of a sudden." / "They must have the
// intelligence like when exploring or anything else to stock up on food and
// supplies."
// On the live runtime (shared kit, seeded harness):
//  - arriving, each person packs food from their own home by their own
//    judgement (the cautious pack more), within what one can carry and never
//    below what home needs;
//  - Haven's own get ready like an expedition (gear up, ammo) and pack from
//    Haven's real pantry;
//  - in camp they share the forage and eat from their packs; a dry pack
//    sends them home to restock;
//  - only with nothing at home do they go hungry, and the anxious walk home
//    before the stoic;
//  - nothing is charged to the bearer's pack; Haven's committed eat at the
//    camp, not at Haven; the bearer can carry food out by choice.
// Failing controls named inline. Never writes into the repo.
const K = require('./lib'), T = K.reporter('titan-camp');

(async () => {
  const G = await K.load({ seed: Number(process.env.SEED || 7) });
  K.newRun(G);
  const said = []; G.say = (m) => { said.push(String(m)); };
  const C = G.data.titans._camp;
  T.ok('setup: camp rules are data', !!C && C.needKcal > 0 && C.packDays.cautious > C.packDays.reckless && C.patience.anxious < C.patience.stoic);
  const up = G._titanTest && G._titanTest.titanMusterUpkeep;
  T.ok('setup: the camp day is reachable', typeof up === 'function');
  const day = () => G.state.scholar.day;
  const next = () => { G.state.scholar.day += 1; up(day()); };

  const A = (G.state.otherVillages || []).filter(v => v && v.id !== 'haven')[0];
  A.extinct = false; A.population = 4;
  const reserve = A.population * C.needKcal * C.reserveDays;
  A.roster = [
    { id: 'a1', name: 'Anx Ious', age: 30, alive: true, temperament: 'anxious' },
    { id: 'a2', name: 'Sto Ic', age: 30, alive: true, temperament: 'stoic' },
    { id: 'a3', name: 'Reck Less', age: 30, alive: true, temperament: 'reckless' },
  ];
  G.state.titans = G.state.titans || {};
  G.state.titans.slain = {};
  G.state.titans.omens = { herald: { stage: 2, day: 1 } };
  const ally = (vid, name) => ({ villageId: A.id, vid, name, hp: 100, outfitted: [], gearValue: 0 });
  const plant = () => { G.state.titans.musters = { herald: { allies: [ally('a1', 'Anx Ious'), ally('a2', 'Sto Ic'), ally('a3', 'Reck Less')], haven: [], day: 1, outfitted: {} } }; return G.state.titans.musters.herald; };

  T.section('they pack for the trip from their own home');
  {
    A.pantryKcal = reserve - 1;
    let m = plant();
    up(day());
    T.ok('CONTROL: a home with nothing to spare packs nobody', m.allies.every(a => !(a.packKcal > 0)) && A.pantryKcal === reserve - 1, JSON.stringify(m.allies.map(a => a.packKcal)));
    A.pantryKcal = reserve + 100000;
    const pack0 = G.playerPackKcal();
    m = plant();
    G.state.scholar.day += 1; up(day());
    const by = Object.fromEntries(m.allies.map(a => [a.vid, a.packKcal || 0]));
    const ate = 3 * C.needKcal;
    T.ok('the cautious pack more than the reckless', by.a1 > by.a3, JSON.stringify(by));
    T.ok('nobody carries more than one person can', Object.values(by).every(k => k <= C.carryKcal));
    T.ok('the food came out of their own home', A.pantryKcal < reserve + 100000, String(A.pantryKcal));
    T.ok('nothing comes out of the bearer\'s pack', G.playerPackKcal() === pack0);
    T.ok('arrival is said aloud', said.some(l => /kcal packed from home/.test(l)));
    void ate;
  }

  T.section('in camp they eat from their packs, and restock at home');
  {
    const m = G.state.titans.musters.herald;
    const before = m.allies.map(a => a.packKcal || 0).reduce((a, b) => a + b, 0);
    next();
    const after = m.allies.map(a => a.packKcal || 0).reduce((a, b) => a + b, 0);
    T.ok('packs go down as they eat what foraging does not cover', after < before, before + ' -> ' + after);
    T.ok('fed from forage and packs, nobody hungry', m.lastCamp.hungry === 0, JSON.stringify(m.lastCamp));
    m.allies.forEach(a => { a.packKcal = 0; });
    const p0 = A.pantryKcal;
    next();
    T.ok('a dry pack sends them home to restock', m.lastCamp.restocked > 0 && A.pantryKcal < p0 && m.allies.some(a => a.packKcal > 0), JSON.stringify(m.lastCamp));
    T.ok('restocking is said aloud', said.some(l => /home to restock/.test(l)));
  }

  T.section('with nothing at home, they go hungry and walk home by temperament');
  {
    const m = G.state.titans.musters.herald;
    let anxDay = null, stoDay = null;
    for (let i = 1; i <= 40 && stoDay == null; i++) {
      A.pantryKcal = 0;
      m.allies.forEach(a => { a.packKcal = 0; });
      m.campStores = 0;
      next();
      const ids = m.allies.map(a => a.vid);
      if (anxDay == null && !ids.includes('a1')) anxDay = i;
      if (stoDay == null && !ids.includes('a2')) stoDay = i;
    }
    T.ok('the anxious walk home before the stoic', anxDay != null && stoDay != null && anxDay < stoDay, anxDay + ' vs ' + stoDay);
    T.ok('walking home is said aloud', said.some(l => /walks? home from the camp/.test(l)));
  }

  T.section('Haven\'s own, and the bearer\'s choice');
  {
    const v = G.state.village;
    const vid = (v.roster || []).find(id => id !== G.villagerId);
    v.titanCommitted = { [vid]: 'herald' };
    G.state.titans.musters.herald = { allies: [], haven: [{ vid }], day: 1, outfitted: {} };
    const m2 = G.state.titans.musters.herald;
    const geared = [];
    const realGear = G.villagerGearUp;
    G.villagerGearUp = function (id) { geared.push(id); return realGear ? realGear.apply(this, arguments) : null; };
    v.pantry = (v.pantry || []).concat([{ id: 'test_grain', name: 'grain', kcalEach: 500, units: 400, spoilDay: 99999, safe: true }]);
    const pantry0 = G.pantryKcal();
    G.state.scholar.day += 1; up(day());
    G.villagerGearUp = realGear;
    const rec = m2.haven[0];
    T.ok('Haven\'s own gear up like an expedition before they go', geared.includes(vid), geared.join(','));
    T.ok('and pack from Haven\'s real pantry', rec.packKcal > 0 && G.pantryKcal() < pantry0, pantry0 + ' -> ' + G.pantryKcal() + ' pack ' + rec.packKcal);

    let fedAtHaven = false, ateAny = false;
    const realMeal = G.villagerMealDay;
    G.villagerMealDay = function (id) { ateAny = true; if (id === vid) fedAtHaven = true; return realMeal.apply(this, arguments); };
    G.villageEats();
    G.villagerMealDay = realMeal;
    T.ok('Haven\'s committed eat at the camp, not at Haven; CONTROL: the others ate', ateAny && !fedAtHaven);

    G.state.scholar.inventory = (G.state.scholar.inventory || []).concat([{ id: 'test_ration', name: 'ration', kcalEach: 1000, units: 6 }]);
    const acts = G.titanSelfActions().map(a => a.id);
    T.ok('the bar offers to carry food out', acts.includes('titan:supply:herald'), acts.join(','));
    const r = G.titanSelfDo('titan:supply:herald');
    T.ok('carrying food out fills the camp pot from the pack', r && r.ok && m2.campStores >= r.kcal && r.kcal > 0, JSON.stringify(r));
    G.state.scholar.inventory = [];
    T.ok('CONTROL: with an empty pack there is nothing to carry', G.titanSupplyCamp('herald') === null);
  }

  T.done();
})().catch(e => { console.error(e.stack); process.exitCode = 1; });
