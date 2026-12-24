// test-bearer-meal.js — the original body is new to Haven for 14 days, not
// for the whole run (w8 2026-12-24, an agent decision applying
// docs/DECISIONS.md 2026-10-23: the half ration is for NEW villagers "the
// village doesn't know yet").
//
// Before, villageMeal treated the original body as new for as long as it
// lived: at trust under 30 it ate 1,000 kcal a night for 50-100 days beside
// full stores (evidence/2026-12-24/hunger-holdout). Proves, on the shared kit,
// through the real villageMeal on a stocked pantry:
//   1. day 5, original body, trust 5: half ration (1,000), and the line says
//      the way out
//   2. day 40, original body, trust 5: 2,000, and no half-ration line
//   3. CONTROL: the same day-40 body with the old rule (bearerNewToHaven
//      stubbed to the lineage-only gate) is back on 1,000
//   4. a successor (taken-over existing villager) at trust 5: 2,000, as before
//   5. the clock runs from the day the body joined Haven (arrivedDay), and a
//      save round trip keeps it
//   6. an old save without arrivedDay: new up to day 14, known after
//   7. the taking tax is unchanged: a heavy net take still costs trust
//
// Run: node scripts/godpath/test-bearer-meal.js
'use strict';
const K = require('./lib');
const T = K.reporter('test-bearer-meal');

(async () => {
  const G = await K.load({ seed: 64401, narration: true });
  K.newRun(G);
  const s = G.state.scholar, v = G.state.village, id = G.villagerId;
  const said = K.captureSays(G);
  G.playerAtHaven = () => true;
  const meal = (day, trust) => {
    s.day = day; v.trust = v.trust || {}; v.trust[G.villagerId] = trust;
    v.pantry = []; G.stockPantry(200000, 'test stores');
    s.kcal = 0; said.length = 0; v.lastPlayerMeal = null;
    G.villageMeal();
    return Math.round(s.kcal);
  };
  const halfLine = () => said.some(l => /Half ration/.test(l));

  T.section('0. the original body joins Haven in newGame');
  const ad = (v.arrivedDay || {})[id];
  T.ok('arrivedDay is set for the original body', ad != null, ad);
  T.ok('it has no lineage yet', (G.lineage() || []).length === 0, G.lineage());

  T.section('1. day 5, trust 5: half ration, and the way out');
  const k5 = meal(ad + 4, 5);
  T.ok('1,000 kcal', k5 === 1000, k5);
  T.ok('the line says half ration', halfLine(), said.slice(-2));
  T.ok('and the way out: they get to know you with time', said.some(l => /don't know you yet/.test(l) && /a little longer/.test(l)), said.slice(-2));

  T.section('2. day 40, trust 5: known, so 2,000');
  const k40 = meal(ad + 39, 5);
  T.ok('2,000 kcal', k40 === 2000, k40);
  T.ok('no half-ration line', !halfLine(), said.slice(-2));

  T.section('3. CONTROL: the old gate puts the day-40 body back on 1,000');
  const own = G.bearerNewToHaven;
  G.bearerNewToHaven = function () { return (this.lineage() || []).length === 0 || !!this.isNewcomer(this.villagerId); };
  const kOld = meal(ad + 39, 5);
  T.ok('old gate: 1,000 kcal', kOld === 1000, kOld);
  T.ok('old gate: the half-ration line', halfLine(), said.slice(-2));
  G.bearerNewToHaven = own;

  T.section('5. the clock runs from arrivedDay and survives a save');
  v.arrivedDay[id] = 30;
  const kLate = meal(40, 5);
  T.ok('joined on day 30: still new on day 40', kLate === 1000, kLate);
  const kLater = meal(44, 5);
  T.ok('joined on day 30: known on day 44', kLater === 2000, kLater);
  s.day = 40; G.save(); G.load();
  T.ok('a save round trip keeps arrivedDay', ((G.state.village.arrivedDay || {})[G.villagerId]) === 30, (G.state.village.arrivedDay || {})[G.villagerId]);
  T.ok('and the gate reads it after loading', G.bearerNewToHaven() === true, G.bearerNewToHaven());

  T.section('6. an old save without arrivedDay');
  const v2 = G.state.village, s2 = G.state.scholar;
  delete v2.arrivedDay[G.villagerId];
  s2.day = 10;
  T.ok('day 10: new', G.bearerNewToHaven() === true);
  s2.day = 14;
  T.ok('day 14: still new', G.bearerNewToHaven() === true);
  s2.day = 15;
  T.ok('day 15: known', G.bearerNewToHaven() === false);
  v2.arrivedDay[G.villagerId] = 1;

  T.section('4. a successor at trust 5 eats as the villager they are');
  const lin = G.lineage();
  lin.push({ name: 'Before', villagerId: 'gen_before', day: 20, cause: 'test' });
  delete v2.arrivedDay[G.villagerId];
  T.ok('a successor with no arrival day is known', G.bearerNewToHaven() === false);
  const kSucc = (() => { const S2 = G.state.scholar, V2 = G.state.village; S2.day = 22; V2.trust[G.villagerId] = 5; V2.pantry = []; G.stockPantry(200000, 'test stores'); S2.kcal = 0; said.length = 0; G.villageMeal(); return Math.round(S2.kcal); })();
  T.ok('2,000 kcal', kSucc === 2000, kSucc);
  G.state.village.arrivedDay[G.villagerId] = 20;
  T.ok('a successor who arrived 2 days ago is still new', G.bearerNewToHaven() === true);
  lin.pop();

  T.section('7. the taking tax stays: packing out past 3,000 kcal a day over a week costs trust');
  {
    const V = G.state.village, S3 = G.state.scholar;
    S3.day = 60; V.arrivedDay[G.villagerId] = 1; V.trust[G.villagerId] = 20; V.pantry = []; G.stockPantry(200000, 'test stores');
    const sel = {}; let want = 30000;
    (V.pantry || []).forEach((it, i) => { if (want > 0 && it && (it.units || 0) > 0 && (it.kcalEach || 0) > 0) { const q = Math.min(it.units, Math.ceil(want / it.kcalEach)); sel[i] = q; want -= q * it.kcalEach; } });
    S3.inventory = []; G.packCapacity = () => 9999;
    G.takeFromPantryBulk(sel);
    T.ok('a heavy take still lowers trust', (V.trust[G.villagerId] || 0) < 20, V.trust[G.villagerId]);
  }

  T.done();
})().catch(e => { console.error(e && e.stack || e); process.exit(1); });
