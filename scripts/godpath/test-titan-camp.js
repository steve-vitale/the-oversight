#!/usr/bin/env node
'use strict';
// test-titan-camp.js — Steve 2026-11-20: "Armies need to supply themselves.
// You keep choosing mechanical simple solutions when the reality is that the
// army is made of the complex villagers that live in this world. This game
// doesn't turn into risk all of a sudden."
// On the live runtime (shared kit, seeded harness):
//  - a camp takes nothing from the bearer's pack or Haven's pantry on its own;
//  - its people forage by what they know, and the land thins day by day;
//  - an ally's home sends food from its own stores, as giving as its people;
//  - hungry people weaken and walk home, the anxious before the stoic;
//  - Haven's committed eat at the camp, not at Haven;
//  - the bearer can carry food out, by choice.
// Failing controls named inline. Never writes into the repo.
const K = require('./lib'), T = K.reporter('titan-camp');

(async () => {
  const G = await K.load({ seed: Number(process.env.SEED || 7) });
  K.newRun(G);
  const said = []; G.say = (m) => { said.push(String(m)); };
  const C = G.data.titans._camp;
  T.ok('setup: camp rules are data', !!C && C.needKcal > 0 && C.patience && C.patience.anxious < C.patience.stoic);
  const up = G._titanTest && G._titanTest.titanMusterUpkeep;
  T.ok('setup: the camp day is reachable', typeof up === 'function');

  const ovs = (G.state.otherVillages || []).filter(v => v && v.id !== 'haven');
  const A = ovs[0];
  A.extinct = false; A.population = 8; A.pantryKcal = 20000;
  A.roster = [
    { id: 'a1', name: 'Anx Ious', age: 30, alive: true, temperament: 'anxious' },
    { id: 'a2', name: 'Sto Ic', age: 30, alive: true, temperament: 'stoic' },
  ];
  G.state.titans = G.state.titans || {};
  G.state.titans.musters = {};
  G.state.titans.omens = { herald: { stage: 2, day: 1 } };
  G.state.titans.slain = {};
  const muster = { allies: [
    { villageId: A.id, vid: 'a1', name: 'Anx Ious', hp: 100, outfitted: [], gearValue: 0 },
    { villageId: A.id, vid: 'a2', name: 'Sto Ic', hp: 100, outfitted: [], gearValue: 0 },
  ], haven: [], day: 1, outfitted: {} };
  G.state.titans.musters.herald = muster;

  T.section('a camp feeds itself');
  {
    const pack0 = G.playerPackKcal(), pantry0 = A.pantryKcal;
    up(G.state.scholar.day);
    const lc = muster.lastCamp;
    T.ok('nothing comes out of the bearer\'s pack', G.playerPackKcal() === pack0, pack0 + ' -> ' + G.playerPackKcal());
    T.ok('its people forage', lc && lc.foraged > 0, JSON.stringify(lc));
    T.ok('their home sends food from its own stores', lc.sent > 0 && A.pantryKcal === pantry0 - lc.sent, pantry0 + ' -> ' + A.pantryKcal);
    A.pantryKcal = 0;
    up(G.state.scholar.day);
    T.ok('CONTROL: the same day is not counted twice', A.pantryKcal === 0 && muster.lastCamp === lc);
  }

  T.section('the land thins, and hungry people walk home by temperament');
  {
    muster.campStores = 0;
    let anxDay = null, stoDay = null, d0 = G.state.scholar.day;
    for (let i = 1; i <= 40 && stoDay == null; i++) {
      G.state.scholar.day = d0 + i;
      A.pantryKcal = 0;
      up(G.state.scholar.day);
      const ids = muster.allies.map(a => a.vid);
      if (anxDay == null && !ids.includes('a1')) anxDay = i;
      if (stoDay == null && !ids.includes('a2')) stoDay = i;
    }
    T.ok('the land around a standing camp thins', muster.lastCamp == null || muster.campDays > 1, String(muster.campDays));
    T.ok('the anxious walk home before the stoic', anxDay != null && stoDay != null && anxDay < stoDay, anxDay + ' vs ' + stoDay);
    T.ok('walking home is said aloud', said.some(l => /walks? home from the camp/.test(l)));
  }

  T.section('Haven\'s own and the bearer\'s choice');
  {
    const v = G.state.village;
    const vid = (v.roster || []).find(id => id !== G.villagerId);
    v.titanCommitted = { [vid]: 'herald' };
    G.state.titans.musters.herald = { allies: [], haven: [{ vid }], day: 1, outfitted: {} };
    const m2 = G.state.titans.musters.herald;
    let fedAtHaven = false;
    const realMeal = G.villagerMealDay;
    let ateAny = false;
    G.villagerMealDay = function (id) { ateAny = true; if (id === vid) fedAtHaven = true; return realMeal.apply(this, arguments); };
    G.villageEats();
    G.villagerMealDay = realMeal;
    T.ok('Haven\'s committed eat at the camp, not at Haven; CONTROL: the others ate', ateAny && !fedAtHaven);
    G.state.scholar.day += 1;
    up(G.state.scholar.day);
    T.ok('the camp counts them', m2.lastCamp && m2.lastCamp.blades === 1, JSON.stringify(m2.lastCamp));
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
