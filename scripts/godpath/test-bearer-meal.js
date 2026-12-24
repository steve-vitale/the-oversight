// test-bearer-meal.js — the bearer eats at Haven's table by need, as a
// resident does, and is new to Haven for 14 days, not the whole run (w8
// 2026-12-24, agent decisions on the lead's calls; Steve: "Villagers and
// players should get the same XP, when in doubt we treat them the same way";
// docs/DECISIONS.md 2026-10-23: the half ration is for NEW villagers "the
// village doesn't know yet").
//
// Before, villageMeal served the bearer a fixed share by trust (1,000, 2,000
// or 2,200) that read no injury, ability price or day, and counted the
// original body as new for the whole run (evidence/2026-12-24/hunger-holdout).
// Proves, on the shared kit, through the real villageMeal and
// villagerMealDay on stocked stores:
//   1. same body need, same stores: the bearer and a resident eat the same
//   2. injuries and ability prices raise the bearer's meal; the price is paid
//      once (a fed night through the real endDay is not a hungry night)
//   3. the meal fills the need, never a bank (Deep Reserves)
//   4. what the belly still holds is counted; a full belly draws nothing
//   5. the newcomer's half ration: half the need, for 14 days from the day
//      the body joined Haven, with the way out said; known after
//   6. rationing halves the bearer's meal as it halves a resident's
//   7. CONTROL: the old fixed share leaves an injured, ability-holding
//      bearer short, and the old gate keeps a day-40 original body on half
//   8. a successor eats as the villager they are; an old save without an
//      arrival day is known after day 14; a save round trip keeps the day
//   9. the taking tax is unchanged
//
// Run: node scripts/godpath/test-bearer-meal.js
'use strict';
const K = require('./lib');
const T = K.reporter('test-bearer-meal');

(async () => {
  const G = await K.load({ seed: 64401, narration: true });
  K.newRun(G);
  let s = G.state.scholar, v = G.state.village;
  const id = G.villagerId;
  const said = K.captureSays(G);
  G.playerAtHaven = () => true;
  G.pantryInReach = () => true;
  G.wellFedPlate = () => 1;
  const stock = (k) => { v.pantry = []; G.stockPantry(k || 200000, 'test stores', { pieceKcal: 50 }); };
  const setDay = (d, trust) => { s.day = d; v.trust = v.trust || {}; v.trust[G.villagerId] = trust; };
  const meal = (belly) => { s.kcal = belly || 0; said.length = 0; v.lastPlayerMeal = null; G.villageMeal(); return Math.round(s.kcal - (belly || 0)); };
  const halfLine = () => said.some(l => /Half ration/.test(l));
  s.injuries = []; s.abilities = []; s.backgroundAbilities = [];
  const ad = (v.arrivedDay || {})[id];

  T.section('1. same need, same stores: the bearer eats as a resident does');
  {
    setDay(ad + 39, 70); stock();
    const need = G.tableNeed(id);
    T.ok('the bearer\'s need is the body\'s day', need === Math.round(globalThis.Scattering.calories.dailyNeed(s)), need);
    const bearerAte = meal(0);
    const rid = (v.roster || []).find(x => x && x !== id);
    const person = G.getPerson(rid) || {};
    v.health = v.health || {}; v.health[rid] = 100; v.away = {};
    const h0 = G.hearthStretch, p0 = G.villagerDayProduction, r0 = G.mealRhythm, s0 = G.sharesThePot;
    G.hearthStretch = () => 1; G.villagerDayProduction = () => 0; G.mealRhythm = () => 'regular'; G.sharesThePot = () => true;
    const kpd0 = person.kcalPerDay; person.kcalPerDay = need;
    stock();
    const r = G.villagerMealDay(rid, person, v, { cookId: null });
    person.kcalPerDay = kpd0; G.hearthStretch = h0; G.villagerDayProduction = p0; G.mealRhythm = r0; G.sharesThePot = s0;
    T.ok('the bearer eats the whole need', bearerAte === need, { bearerAte, need });
    T.ok('a resident with the same need eats the same, within one 50-kcal piece', Math.abs(((r && r.ate) || 0) - bearerAte) <= 50, { resident: r && r.ate, bearerAte });
    T.ok('no half-ration line for a known bearer', !halfLine(), said.slice(-2));
  }

  T.section('2. injuries and ability prices count, and the price is paid once');
  {
    setDay(ad + 39, 70); stock();
    const base = G.tableNeed(id);
    s.injuries = [{ id: 'cut' }, { id: 'bruise' }];
    T.ok('two injuries add 300 to the need', G.tableNeed(id) === base + 300, G.tableNeed(id) - base);
    s.injuries = [];
    s.abilities = ['second_wind'];
    const price = G.metabolicDaily();
    T.ok('a held ability has a daily price', price > 0, price);
    T.ok('the need carries it', G.tableNeed(id) === base + price, G.tableNeed(id) - base);
    const ate = meal(0);
    T.ok('the meal covers body and price', ate === base + price, { ate, want: base + price });
    const hn0 = s.hungerNights || 0;
    s.hydration = 100;
    G.endDay();
    s = G.state.scholar; v = G.state.village;
    T.ok('a night on that meal is not a hungry night: the price was taken once', (s.hungerNights || 0) === hn0, { hn0, hn: s.hungerNights });
    T.ok('the next hall meal fills the need again', Math.round(s.kcal) === G.tableNeed(id), { kcal: s.kcal, need: G.tableNeed(id) });
    s.abilities = [];
  }

  T.section('3. the meal fills the need, never a bank');
  {
    setDay(ad + 39, 70); stock();
    s.abilities = ['deep_reserves'];
    T.ok('Deep Reserves raises the bank above the need', G.kcalCap() > G.tableNeed(id), { cap: G.kcalCap(), need: G.tableNeed(id) });
    const ate = meal(0);
    T.ok('the hall serves the need only', ate === G.tableNeed(id), { ate, need: G.tableNeed(id), cap: G.kcalCap() });
    s.abilities = [];
  }

  T.section('4. the belly counts');
  {
    setDay(ad + 39, 70); stock();
    const need = G.tableNeed(id);
    T.ok('half a need in the belly: the hall serves the rest', meal(Math.round(need / 2)) === need - Math.round(need / 2));
    T.ok('a full belly draws nothing', meal(need) === 0 && said.some(l => /You're full/.test(l)), said.slice(-1));
  }

  T.section('5. the newcomer\'s half ration, 14 days from joining Haven');
  {
    T.ok('newGame records the original body\'s arrival day', ad != null, ad);
    setDay(ad + 4, 5); stock();
    const need = G.tableNeed(id);
    const ate = meal(0);
    T.ok('day 5 at trust 5: half the need', ate === Math.round(need * 0.5), { ate, need });
    T.ok('the line says half ration and the way out', said.some(l => /Half ration/.test(l) && /don't know you yet/.test(l) && /a little longer/.test(l)), said.slice(-2));
    setDay(ad + 4, 40); stock();
    T.ok('a newcomer trusted 30 or more eats the whole need', meal(0) === need && !halfLine());
    setDay(ad + 39, 5); stock();
    T.ok('day 40 at trust 5: known, the whole need', meal(0) === G.tableNeed(id) && !halfLine(), said.slice(-2));
    v.arrivedDay[id] = 30;
    setDay(40, 5); stock();
    T.ok('joined Haven on day 30: still new on day 40', meal(0) === Math.round(G.tableNeed(id) * 0.5));
    setDay(44, 5); stock();
    T.ok('and known on day 44', meal(0) === G.tableNeed(id));
    v.arrivedDay[id] = ad;
  }

  T.section('6. rationing halves the bearer\'s meal as it halves a resident\'s');
  {
    setDay(ad + 39, 70); stock();
    v.rationing = { until: s.day + 3, votedDay: s.day };
    const need = G.tableNeed(id);
    const ate = meal(0);
    T.ok('the bearer keeps half the need', Math.abs(ate - need / 2) <= 1, { ate, need });
    T.ok('and is told why', said.some(l => /Rationing/.test(l)), said.slice(-2));
    delete v.rationing;
  }

  T.section('7. CONTROL: the old fixed share and the old gate');
  {
    const own = G.tableNeed;
    const oldShare = function (vid, o) {
      if (vid !== this.villagerId) return own.call(this, vid, o);
      const tr = (this.state.village.trust || {})[vid]; const t = tr === undefined ? 10 : tr;
      return t < 60 ? 2000 : 2200;
    };
    setDay(ad + 39, 70); stock();
    s.injuries = [{ id: 'cut' }, { id: 'bruise' }]; s.abilities = ['second_wind'];
    const realNeed = own.call(G, id);
    G.tableNeed = oldShare;
    const ate = meal(0);
    T.ok('old share: an injured, ability-holding bearer is short of what the night burns', ate < realNeed, { ate, realNeed });
    G.tableNeed = own;
    s.injuries = []; s.abilities = [];
    const ownNew = G.bearerNewToHaven;
    G.bearerNewToHaven = function () { return (this.lineage() || []).length === 0 || !!this.isNewcomer(this.villagerId); };
    setDay(ad + 39, 5); stock();
    const kOld = meal(0);
    T.ok('old gate: a day-40 original body at trust 5 is back on half', kOld === Math.round(G.tableNeed(id) * 0.5) && halfLine(), kOld);
    G.bearerNewToHaven = ownNew;
  }

  T.section('8. successors, old saves, save round trip');
  {
    v.arrivedDay[id] = 30;
    s.day = 40; G.save(); G.load();
    s = G.state.scholar; v = G.state.village;
    T.ok('a save round trip keeps arrivedDay', ((v.arrivedDay || {})[G.villagerId]) === 30, (v.arrivedDay || {})[G.villagerId]);
    T.ok('and the gate reads it after loading', G.bearerNewToHaven() === true);
    delete v.arrivedDay[G.villagerId];
    s.day = 14; T.ok('old save, no arrival day: day 14 still new', G.bearerNewToHaven() === true);
    s.day = 15; T.ok('old save, no arrival day: day 15 known', G.bearerNewToHaven() === false);
    const lin = G.lineage();
    lin.push({ name: 'Before', villagerId: 'gen_before', day: 20, cause: 'test' });
    s.day = 22;
    T.ok('a successor with no arrival day is known', G.bearerNewToHaven() === false);
    v.arrivedDay[G.villagerId] = 20;
    T.ok('a successor who arrived 2 days ago is still new', G.bearerNewToHaven() === true);
    lin.pop();
    v.arrivedDay[G.villagerId] = 1;
  }

  T.section('9. the taking tax stays: packing out past 3,000 kcal a day over a week costs trust');
  {
    s.day = 60; v.trust[G.villagerId] = 20; v.pantry = []; G.stockPantry(200000, 'test stores');
    const sel = {}; let want = 30000;
    (v.pantry || []).forEach((it, i) => { if (want > 0 && it && (it.units || 0) > 0 && (it.kcalEach || 0) > 0) { const q = Math.min(it.units, Math.ceil(want / it.kcalEach)); sel[i] = q; want -= q * it.kcalEach; } });
    s.inventory = []; G.packCapacity = () => 9999;
    G.takeFromPantryBulk(sel);
    T.ok('a heavy take still lowers trust', (v.trust[G.villagerId] || 0) < 20, v.trust[G.villagerId]);
  }

  T.done();
})().catch(e => { console.error(e && e.stack || e); process.exit(1); });
