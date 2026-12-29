'use strict';
// SICKNESS FROM CAUSES, NOT DICE (w5 2026-12-17; Steve: "ver few things in
// this should be 'dice3 driven"). Food, water, wounds, ticks and the dead
// dose a person's body load (Game.exposeBody); the illness comes when the
// load reaches 1. Proved here through the real tick, meal and drink paths:
//   - the same exposures give the same onset whatever Math.random returns;
//   - a new load starts half full (the old expected count, rounded);
//   - an untended open wound fevers on the 4th day; a healer's tending stops it;
//   - risky water sickens on the 5th litre, unsafe food on the 3rd meal;
//   - loads clear slowly with time, and at once with a closed wound.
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
    G.exposeBody('scholar', 'gut', 0.3);
    const g0 = G.bodyLoad('scholar', 'gut').load;
    T.ok('a new load starts half full (0.5 + a 0.3 dose = 0.8)', Math.abs(g0 - 0.8) < 1e-9, String(g0));
    G.state.scholar.day += 100;
    const g = G.bodyLoad('scholar', 'gut').load;
    T.ok('the gut clears 0.003 a day (0.8 -> 0.5 after 100 days)', Math.abs(g - 0.5) < 1e-9, String(g));

    T.section('wounds: untended, tended, and no roll');
    const runs = [];
    for (const rnd of [() => 0, () => 0.999999]) {
      const W = await fresh();
      Math.random = rnd;
      const vid = otherVillager(W);
      runs.push(woundDays(W, vid, 12, null));
      Math.random = realRandom;
    }
    T.ok('an untended wound under 40 hp fevers on the 4th day (0.5 + 0.15 a day)', runs[0] === 4, JSON.stringify(runs));
    T.ok('the same wound gives the same day whatever Math.random returns', runs[0] === runs[1], JSON.stringify(runs));
    const H2 = await fresh();
    const hv = otherVillager(H2), healer = otherVillager(H2, [hv]);
    Math.random = () => 0;
    const tended = woundDays(H2, hv, 20, healer);
    Math.random = realRandom;
    T.ok('a camp healer tends the wound: no fever in 20 days', tended === 0, String(tended));
    const C = await fresh();
    const cv = otherVillager(C);
    woundDays(C, cv, 3, null);
    const before = C.bodyLoad(cv, 'wound').load;
    C.state.village.health[cv] = 80;
    C.state.scholar.day += 1;
    C.villageSicknessTick();
    T.ok('a wound that closes (40+ hp) drops its load; the next wound starts new', Math.abs(before - 0.95) < 1e-9 && !(C.state.bodyLoad[C.bodyKey(cv)] || {}).wound, before + ' -> ' + C.bodyLoad(cv, 'wound').load);

    T.section('the player drinks and eats');
    const P = await fresh();
    Math.random = () => 0;
    const s = P.state.scholar;
    const sickAt = [];
    for (let i = 1; i <= 6; i++) {
      s.water = [{ quality: 'risky', source: 'the creek' }];
      s.hydration = 40;
      P.drinkWater();
      if (P.hasStatus('scholar', 'gutrot') && !sickAt.length) sickAt.push(i);
    }
    Math.random = realRandom;
    T.ok('risky water sickens on the 5th drink (0.5 + 0.10 a litre, C21: one dose a litre for everyone), not before, with Math.random at 0', sickAt[0] === 5, JSON.stringify(sickAt));

    const F = await fresh();
    const fv = (F.state.village.roster || []).find(id => id !== F.villagerId && !(F.npcHasAbility && (F.npcHasAbility(id, 'purify') || F.npcHasAbility(id, 'iron_stomach'))));
    Math.random = () => 0;
    const meals = [];
    for (let i = 1; i <= 6; i++) meals.push(F.villagerFoodPoisoning(F.state.village, fv, { unsafe: true }) || 0);
    Math.random = realRandom;
    T.ok('unsafe food sickens a villager on the 3rd meal (0.5 + 0.2 a meal), not before', meals.indexOf(1) === 2, JSON.stringify(meals));

    T.section('the dose follows the meal');
    // Real items through the real draws: the village cook's pantry meal, a
    // raw ration packed at dawn, and the spoiled stores eaten in desperation.
    const meat = (G2, day, extra) => Object.assign({ name: 'Deer meat', plantId: 'meat_white_tailed_deer', foodKind: 'meat', foodState: 'cleaned',
      units: 6, unit: 'portion', kcalEach: 400, hiddenKcal: 900, kg: 0.3, safe: true, edible: true, spoilDay: day + 3,
      diseaseRisk: { p: 0.35, dmg: 12, note: 'raw meat' } }, extra || {});
    const D = await fresh();
    const dv = D.state.village, dvid = fv && (D.state.village.roster || []).includes(fv) ? fv : otherVillager(D);
    D.npcHasAbility = () => false;
    const dday = D.state.scholar.day;
    dv.pantry = [meat(D, dday)];
    const cookedEx = D.freshExposure();
    D.pantryDraw(dv, 800, { cook: true, exposure: cookedEx });
    T.ok('the village cook\'s fire clears raw meat: the communal meal doses nobody', cookedEx.raw.length === 0, JSON.stringify(cookedEx));
    dv.pantry = [meat(D, dday)];
    const rawEx = D.freshExposure();
    D.pantryDraw(dv, 800, { cook: false, exposure: rawEx });
    T.ok('a raw ration of the same meat carries the full raw-meat dose (0.35)', rawEx.raw.length > 0 && rawEx.raw.every(r => r.p === 0.35), JSON.stringify(rawEx.raw));
    const rawMeals = [];
    for (let i = 0; i < 3; i++) { dv.sick = {}; rawMeals.push(D.villagerFoodPoisoning(dv, dvid, { raw: [{ p: 0.35, note: 'raw meat' }], unsafe: 0, poison: [], monster: [], spoiled: 0 })); }
    T.ok('raw meat eaten uncooked sickens on the 2nd meal (0.5 + 0.35 + 0.35)', rawMeals.join('') === '010', JSON.stringify(rawMeals));
    const rot = (kind) => { dv.pantry = [kind === 'meat' ? meat(D, dday - 10, { spoilDay: dday - 2 }) :
      { name: 'Old roots', plantId: 'cattail', foodKind: 'plant', foodState: 'raw', units: 6, kcalEach: 300, kg: 0.2, safe: true, edible: true, spoilDay: dday - 2 }];
      const ex = D.freshExposure(); D.drawSpoiled(dv, 600, ex); return ex; };
    const exM = rot('meat');
    T.ok('spoiled meat drawn in desperation is counted as rotten flesh', exM.spoiled > 0 && exM.spoiledFlesh === exM.spoiled, JSON.stringify(exM));
    D.clearBodyLoad(dvid, 'gut'); D.exposeBody(dvid, 'gut', 0.5); dv.sick = {};
    T.ok('one meal of rotten meat sickens even a body that has cleared everything (load 0 + 1.0)', D.bodyLoad(dvid, 'gut').load === 0 && D.villagerFoodPoisoning(dv, dvid, exM) === 1, JSON.stringify(D.bodyLoad(dvid, 'gut')));
    const exR = rot('roots');
    D.clearBodyLoad(dvid, 'gut'); D.exposeBody(dvid, 'gut', 0.5); dv.sick = {};
    T.ok('spoiled roots are half a dose: a cleared body holds, the next bad meal tips it', exR.spoiled > 0 && !exR.spoiledFlesh &&
      D.villagerFoodPoisoning(dv, dvid, exR) === 0 && (dv.sick = {}, D.villagerFoodPoisoning(dv, dvid, exR) === 1), JSON.stringify(exR));

    T.section('a latched tick');
    const warm = { id: 'summer', temp: 'warm', seasonDays: 90, dayOfSeason: 45 };
    const L = await fresh();
    L.season = () => warm;
    L.applyStatus('scholar', 'tick_attached');
    L.playerTile = () => ({ type: 'meadow' });
    let feverDay = 0;
    for (let d = 1; d <= 10 && !feverDay; d++) {
      L.state.scholar.day += 1;
      L.diseaseVectorTick();
      if (L.hasStatus('scholar', 'disease')) feverDay = d;
    }
    T.ok('a tick left on brings the fever on its 6th day (0.5 + 0.03, 0.06 ... a day)', feverDay === 6, String(feverDay));
    const L2 = await fresh();
    L2.season = () => warm;
    L2.playerTile = () => ({ type: 'meadow' });
    L2.applyStatus('scholar', 'tick_attached');
    L2.state.scholar.day += 1; L2.diseaseVectorTick();
    L2.state.scholar.day += 1; L2.diseaseVectorTick();
    const hadLoad = !!((L2.state.bodyLoad || {})[L2.bodyKey('scholar')] || {}).tickbite;
    for (const e of L2.seList('scholar').filter(e => e.id === 'tick_attached')) L2.seRemove('scholar', e);
    L2.state.scholar.day += 1; L2.diseaseVectorTick();
    T.ok('pulling the tick off drops its load', hadLoad && !L2.seList('scholar').some(e => e.id === 'tick_attached') && !((L2.state.bodyLoad || {})[L2.bodyKey('scholar')] || {}).tickbite);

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
