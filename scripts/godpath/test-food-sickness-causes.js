'use strict';
// SICKNESS FROM CAUSES, NOT DICE (w5 2026-12-17; Steve: "ver few things in
// this should be 'dice3 driven"). Food, water, wounds, ticks and the dead
// dose a person's body load (Game.exposeBody); the illness comes when the
// load reaches 1. Proved here through the real tick, meal and drink paths:
//   - the same exposures give the same onset whatever Math.random returns;
//   - an untended open wound fevers on the 7th day; a healer's tending stops it;
//   - risky water sickens on the 4th drink, unsafe food on the fifth meal;
//   - loads clear with time and with a closed wound.
// Usage: node scripts/godpath/test-food-sickness-causes.js
const K = require('./lib'), T = K.reporter('food-sickness-causes');

async function fresh() {
  const G = await K.load({ seed: 72101 });
  K.newRun(G);
  return G;
}
function otherVillager(G, skip) {
  const v = G.state.village;
  return (v.roster || []).find(id => id !== G.villagerId && !(skip || []).includes(id));
}
// Run n daily sickness ticks for one wounded villager; returns the day the
// wound fever came (or 0).
function woundDays(G, vid, n, healer) {
  const v = G.state.village;
  v.sick = {};
  v.water = { clean: 50, dirty: 0 };
  v.drankDirty = false;
  v.triageHygiene = null;
  v.health = v.health || {};
  G.campHealerId = () => (healer ? healer : null);
  G.npcRangeProfile = () => 'homebody';
  for (let d = 1; d <= n; d++) {
    G.state.scholar.day += 1;
    v.health[vid] = 30;
    G.villageSicknessTick();
    if (v.sick[vid] && v.sick[vid].name === 'wound fever') return d;
  }
  return 0;
}

(async () => {
  const realRandom = Math.random;
  try {
    T.section('the body load');
    const G = await fresh();
    T.ok('exposeBody is wired on the game', typeof G.exposeBody === 'function' && typeof G.bodyLoad === 'function');
    G.exposeBody('scholar', 'gut', 0.5);
    G.state.scholar.day += 4;
    const g = G.bodyLoad('scholar', 'gut').load;
    T.ok('the gut clears 0.05 a day (0.5 -> 0.3 after 4 days)', Math.abs(g - 0.3) < 1e-9, String(g));

    T.section('wounds: untended, tended, and no roll');
    const runs = [];
    for (const rnd of [() => 0, () => 0.999999]) {
      const W = await fresh();
      Math.random = rnd;
      const vid = otherVillager(W);
      runs.push(woundDays(W, vid, 12, null));
      Math.random = realRandom;
    }
    T.ok('an untended wound under 40 hp fevers on the 7th day (0.15 a day)', runs[0] === 7, JSON.stringify(runs));
    T.ok('the same wound gives the same day whatever Math.random returns', runs[0] === runs[1], JSON.stringify(runs));
    const H2 = await fresh();
    const hv = otherVillager(H2), healer = otherVillager(H2, [hv]);
    Math.random = () => 0;
    const tended = woundDays(H2, hv, 20, healer);
    Math.random = realRandom;
    T.ok('a camp healer tends the wound: no fever in 20 days', tended === 0, String(tended));
    const C = await fresh();
    const cv = otherVillager(C);
    woundDays(C, cv, 5, null);
    const before = C.bodyLoad(cv, 'wound').load;
    C.state.village.health[cv] = 80;
    C.state.scholar.day += 1;
    C.villageSicknessTick();
    T.ok('a wound that closes (40+ hp) starts clean', before > 0.7 && C.bodyLoad(cv, 'wound').load === 0, before + ' -> ' + C.bodyLoad(cv, 'wound').load);

    T.section('the player drinks and eats');
    const P = await fresh();
    Math.random = () => 0;
    const s = P.state.scholar;
    const sickAt = [];
    for (let i = 1; i <= 4; i++) {
      s.water = [{ quality: 'risky', source: 'the creek' }];
      s.hydration = 40;
      P.drinkWater();
      if (P.hasStatus('scholar', 'gutrot') && !sickAt.length) sickAt.push(i);
    }
    Math.random = realRandom;
    T.ok('risky water sickens on the 4th drink (0.3 a drink), not the first, with Math.random at 0', sickAt[0] === 4, JSON.stringify(sickAt));

    const F = await fresh();
    const fv = (F.state.village.roster || []).find(id => id !== F.villagerId && !(F.npcHasAbility && (F.npcHasAbility(id, 'purify') || F.npcHasAbility(id, 'iron_stomach'))));
    Math.random = () => 0;
    const meals = [];
    for (let i = 1; i <= 6; i++) meals.push(F.villagerFoodPoisoning(F.state.village, fv, { unsafe: true }) || 0);
    Math.random = realRandom;
    T.ok('unsafe food sickens a villager on the 5th meal (0.2 a meal), not before', meals.indexOf(1) === 4, JSON.stringify(meals));

    T.section('ticks keep to their season');
    const S = await fresh();
    S.season = () => ({ id: 'winter', temp: 'cold' });
    T.ok('no ticks in a cold season', S.ticksActive() === false);
    S.season = () => ({ id: 'summer', temp: 'warm' });
    T.ok('ticks in a warm season', S.ticksActive() === true);
  } catch (e) {
    Math.random = realRandom;
    console.error(e);
    T.ok('test ran without throwing', false, String(e && e.stack || e));
  }
  T.done();
})();
