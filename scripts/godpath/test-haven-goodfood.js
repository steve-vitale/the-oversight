'use strict';
// Haven's need counts only food still good when it is eaten (w12 2026-12-24,
// rot step (a) of the honest-hunt package): a pantry piled with meat that
// turns tomorrow is not six days of food. Haven eats its rows in the meal's
// own order (game.js pantryEatOrder, shared with pantryDraw) at 2,000 a head
// a day; what would turn first counts only as far as the racks can take it
// in time: someone working them, a warm hearth, room left, a day's work, the
// dried share (foodStore.js pantryGoodKcal, pantryKeepFacts, havenFoodNeed).
// Usage: node scripts/godpath/test-haven-goodfood.js [seed]
const K = require('./lib'), T = K.reporter('haven-goodfood');

(async () => {
  const G = await K.load({ seed: Number(process.argv[2] || process.env.SEED || 7) });
  K.newRun(G);
  const v = G.state.village;
  const day = (G.state.scholar || {}).day || 1;
  const living = (v.roster || []).filter(id => !(G.vpOf(id) || {}).dead);
  const ids = living.filter(id => id !== G.villagerId);
  T.ok('fixture: living villagers at Haven', ids.length >= 2, String(ids.length));
  if (ids.length < 2) return T.done();
  const perHead = Math.max(1, living.length) * 2000; // havenFoodNeed's own days
  // the reckoning eats at what Haven really draws from the pantry a day
  v.eatHistory = [perHead * 0.75, perHead * 0.75]; v.burnHistory = [];
  const perDay = G.pantryEatPerDay(v);
  T.ok('the eating rate is the measured draw (pantryEatPerDay, eatHistory)', Math.abs(perDay - perHead * 0.75) < 1e-6, JSON.stringify({ perDay, perHead }));
  { const e0 = v.eatHistory; v.eatHistory = []; v.burnHistory = [];
    T.ok('before any day is measured it is 2,000 a head', Math.abs(G.pantryEatPerDay(v) - Math.max(1, (v.roster || []).length) * 2000) < 1e-6);
    v.eatHistory = e0; }
  v.assignments = {}; v.homeCookDay = {};
  const fill = (rows) => { v.pantry = []; for (const r of rows) v.pantry.push(Object.assign({ name: 'Test food', foodKind: 'meat', units: 1 }, r)); };
  const days = 4;
  // one fixture: four days of food in 500-kcal pieces
  const pieces = (n, sd) => { const out = []; for (let i = 0; i < n; i++) out.push({ kcalEach: 500, units: 1, spoilDay: sd }); return out; };
  const nP = Math.round(days * perDay / 500);

  T.section('the reckoning eats in the meal\'s order');
  fill(pieces(nP, day + 30));
  const keep = G.pantryGoodKcal(v);
  T.ok('food that keeps all counts', Math.abs(keep.good - nP * 500) < 1e-6 && keep.eaten === keep.raw, JSON.stringify(keep));
  const needKeep = G.havenFoodNeed();
  T.ok('four days that keep: Haven is short by a third of six days', Math.abs(needKeep - (6 - nP * 500 / perHead) / 6) < 1e-6, String(needKeep));
  fill(pieces(nP, day + 1));
  const turn = G.pantryGoodKcal(v);
  T.ok('the same food turning tomorrow: only tonight\'s meal of it counts (nobody at the racks)', Math.abs(turn.good - perDay) < 1e-6 && turn.racked === 0, JSON.stringify(turn));
  const needTurn = G.havenFoodNeed();
  T.ok('so Haven needs more brought in than when it keeps', needTurn > needKeep + 0.3, JSON.stringify({ needKeep, needTurn }));
  T.ok('a pantry figure handed in (a belief) is read at the same good share', Math.abs(G.havenFoodNeed(nP * 500) - needTurn) < 1e-6, String(G.havenFoodNeed(nP * 500)));
  // the order: one slab due tomorrow and small pieces due in 3 days. The meal
  // eats the pieces first (slabs ride last), so the slab turns uneaten.
  fill([{ kcalEach: perDay, units: 1, spoilDay: day + 1 }, ...pieces(Math.round(perDay / 500), day + 3)]);
  G.state.village.pantry[0].kcalEach = perDay > 2000 ? perDay : 2500;
  const slabK = G.state.village.pantry[0].kcalEach;
  const sl = G.pantryGoodKcal(v);
  T.ok('a slab rides last as the meal draws it, so the slab due tomorrow turns uneaten', Math.abs(sl.eaten - Math.round(perDay / 500) * 500) < 1e-6, JSON.stringify({ sl, slabK }));
  const order = v.pantry.slice().sort((a, b) => G.pantryEatOrder(a, b));
  T.ok('the shared order puts the slab last', order[order.length - 1].kcalEach === slabK);

  T.section('the racks save what they can take in time');
  fill(pieces(nP, day + 1));
  const cook = ids[0];
  v.assignments[cook] = { task: 'cook', assignedDay: day };
  const R = G.pantryKeepFacts(v);
  T.ok('fixture: a cook at warm racks with room', R.cooks === 1 && R.room > 0 && R.perDay === 4000, JSON.stringify(R));
  const rk = G.pantryGoodKcal(v);
  const want = Math.min(nP * 500 - perDay, R.room, R.perDay * 1) * R.mult;
  T.ok('one day\'s rack work of the would-turn food counts at the dried share', Math.abs(rk.racked - want) < 1e-6, JSON.stringify({ rk, want }));
  T.ok('what the racks save counts as good food', Math.abs(rk.good - (rk.eaten + rk.racked)) < 1e-6 && rk.good > turn.good, JSON.stringify({ rk, turn }));
  T.ok('so a cook at the racks leaves Haven needing less brought in', G.havenFoodNeed() < needTurn, JSON.stringify({ withCook: G.havenFoodNeed(), needTurn }));
  fill(pieces(nP, day + 2));
  const rk2 = G.pantryGoodKcal(v);
  const left2 = Math.max(0, nP * 500 - 2 * perDay);
  T.ok('two days to work it: two days of rack work', Math.abs(rk2.racked - Math.min(left2, R.room, R.perDay * 2) * R.mult) < 1e-6, JSON.stringify(rk2));
  fill(pieces(nP, day + 1));
  const held = Math.max(0, R.room - 1000);
  v.pantry.push({ name: 'Dried meat', foodKind: 'meat', foodState: 'preserved', kcalEach: held, units: 1, spoilDay: day + 40 });
  const R2 = G.pantryKeepFacts(v);
  T.ok('racks holding dried food have that much less room', Math.abs(R2.room - (R.room - held)) < 1e-6, JSON.stringify({ R, R2 }));
  fill(pieces(nP, day + 1));
  const oCold = G.havenHearthCold;
  G.havenHearthCold = () => true;
  const cold = G.pantryGoodKcal(v);
  T.ok('a cold hearth works no racks', cold.racked === 0, JSON.stringify(cold));
  G.havenHearthCold = oCold;
  delete v.assignments[cook];
  v.homeCookDay[cook] = day - 1;
  T.ok('a cook at home yesterday counts as at the racks', G.pantryKeepFacts(v).cooks === 1);
  v.homeCookDay[cook] = day - 5;
  T.ok('a cook last seen five days ago does not', G.pantryKeepFacts(v).cooks === 0);
  v.homeCookDay = {};

  T.section('the meals draw by the same comparator');
  const mealRows = () => [{ kcalEach: 500, units: 8, spoilDay: day + 5, name: 'Later' }, { kcalEach: 500, units: 8, spoilDay: day + 1, name: 'Sooner' }];
  {
    fill(mealRows());
    const npc = ids[1];
    v.health = Object.assign({}, v.health, { [npc]: 100 }); G.npcNeeds(npc).hunger = 60; v.away = {};
    // work food on: no flat day production, so the meal is drawn from the pantry
    const meal = G.villagerMealDay(npc, G.getPerson(npc), v, { cookId: null });
    const sooner = v.pantry.filter(x => x.name === 'Sooner').reduce((t, x) => t + x.units, 0);
    const later = v.pantry.filter(x => x.name === 'Later').reduce((t, x) => t + x.units, 0);
    // (floor1 takes the last piece for the crumbs from the next row: 3 of the
    // sooner and 1 of the later for a 2,000 day; known, not changed here)
    T.ok('a villager\'s meal (villagerMealDay) eats mostly the soonest to turn', meal && meal.drawn > 0 && (8 - sooner) > (8 - later), JSON.stringify({ drawn: meal && meal.drawn, sooner, later }));
  }
  {
    fill(mealRows());
    G.state.scholar.kcal = 0;
    G.villageMeal();
    const sooner = v.pantry.filter(x => x.name === 'Sooner').reduce((t, x) => t + x.units, 0);
    const later = v.pantry.filter(x => x.name === 'Later').reduce((t, x) => t + x.units, 0);
    T.ok('the bearer\'s meal (villageMeal) eats the soonest to turn first', sooner < 8 && later === 8, JSON.stringify({ sooner, later }));
  }
  {
    const o = G.pantryEatOrder; let calls = 0;
    G.pantryEatOrder = function (a, b) { calls++; return o.call(this, a, b); };
    fill(mealRows()); G.pantryDraw(v, 1000, {});
    G.pantryEatOrder = o;
    T.ok('pantryDraw calls the shared comparator rather than its own', calls > 0, String(calls));
  }
  fill([{ kcalEach: 500, units: 2, spoilDay: day + 5 }, { kcalEach: 500, units: 2, spoilDay: day + 1 }, { kcalEach: 2500, units: 1, spoilDay: day + 1 }]);
  const d = G.pantryDraw(v, 1000, {});
  T.ok('pantryDraw takes the soonest small pieces first, the slab last', d.items.length && d.items.every(x => x.item.spoilDay === day + 1 && x.item.kcalEach === 500), JSON.stringify(d.items.map(x => [x.item.kcalEach, x.item.spoilDay, x.units])));
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
