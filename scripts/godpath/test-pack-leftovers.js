#!/usr/bin/env node
// What is left in a pack is eaten first the next day (2026-12-24, the lead).
// A ration is whole pieces, so there was often some over, and it vanished with
// yesterday's pack: 0.8 to 0.9% of a Haven's food. Proves:
//   - over ten days out and home again, what left the stores is what was
//     eaten and what is still in the pack, kcal for kcal;
//   - the pack is filled around what is left, and home they eat it first;
//   - home, only what is still wanted leaves the stores, and the rest of a
//     piece goes back;
//   - food that has gone off is not eaten, and what was wrong with it is met once;
//   - a pack looked into at home is that person's supper, not a second one.
// Usage: node scripts/godpath/test-pack-leftovers.js [seed]
'use strict';
const K = require('./lib'), T = K.reporter('pack-leftovers');
const seed = Number(process.argv.slice(2).find(a => /^\d+$/.test(a))) || 9;

(async () => {
  const G = await K.load({ seed });
  let s, v, me, id;
  function fresh(piece, spoil, need) {
    G.over = false; G.won = false; G.tbfight = null; K.newRun(G);
    s = G.state.scholar; v = G.state.village; me = G.villagerId; id = v.roster.filter(x => x !== me && G.npcAge(x) >= 18)[0];
    s.day = 40; v.roster = [me, id]; v.party = []; v.followers = []; v.health = { [id]: 100 }; v.pack = {}; v.ownStores = {}; v.npcAbilities = {};
    v.away = { [id]: { until: 9999, reason: 'fishing' } }; G.vpOf(id).kcalPerDay = need || 1800;
    v.pantry = [{ name: 'Prepared stores', units: 4000, kcalEach: piece || 500, safe: true, spoilDay: spoil || 9999 }];
  }
  const stores = () => (v.pantry || []).reduce((n, i) => n + (i.units || 0) * (i.kcalEach || 0), 0);
  function supper() { // one day's eating, nothing caught; returns {drawn, ate}
    const had = stores(), rh = G.mealRhythm, pl = G.wellFedPlate, pr = G.villagerDayProduction; G.mealRhythm = () => 'steady'; G.wellFedPlate = () => 1; G.villagerDayProduction = () => 0; v.health[id] = 100; G.npcNeeds(id).hunger = 20;
    let r; try { r = G.villagerMealDay(id, G.vpOf(id), v, {}); } finally { G.mealRhythm = rh; G.wellFedPlate = pl; G.villagerDayProduction = pr; }
    return { drawn: had - stores(), ate: r.ate };
  }
  for (const piece of [500, 700, 180]) {
    fresh(piece); let drawn = 0, ate = 0; const days = [];
    for (let i = 0; i < 10; i++) { s.day++; const r = supper(); drawn += r.drawn; ate += r.ate; days.push(r.drawn); }
    const left = G.packLeft(id);
    T.ok(`ten days out on pieces of ${piece}: drawn is eaten or still carried`, ate > 10000 && Math.abs(drawn - ate - left) < 1 && left < piece, JSON.stringify({ drawn, ate, left, days }));
    delete v.away[id]; s.day++; const home = supper();
    T.ok(`home, pieces of ${piece}: the pack first, and one supper in all`, G.packLeft(id) === 0 && Math.abs(home.drawn + left - home.ate) < 1 && Math.abs(home.ate - 1800) < piece, JSON.stringify({ left, home }));
  }
  fresh(500); s.day++; G.packKcal(id, 1000); const carried = G.packLeft(id); delete v.away[id]; s.day++; const back = supper();
  T.ok('home with a thousand left: that, and only the rest from the stores', carried === 1000 && G.packLeft(id) === 0 && back.drawn === 500 && back.ate === 1500, JSON.stringify({ carried, back }));
  const homeWith = (kcal, piece) => { fresh(piece); delete v.away[id]; s.day++; v.pack = { [id]: { day: s.day - 1, kcal } }; return supper(); };
  const most = homeWith(1600, 700), bin = v.pantry.filter(i => i.name === 'Meal leftovers').reduce((n, i) => n + i.units * i.kcalEach, 0);
  T.ok('home with nearly enough: what is not eaten of the last piece goes back', most.ate === 1800 && most.drawn === 200 && bin === 500, JSON.stringify({ most, bin }));
  const all = homeWith(1780, 700);
  T.ok('home with enough: nothing from the stores', all.drawn === 0 && all.ate === 1780 && G.packLeft(id) === 0, JSON.stringify(all));
  for (const kcal of [300, 900, 1300, 1500, 1700]) { const r = homeWith(kcal, 700); T.ok(`home with ${kcal}: never more than the day's need`, r.ate <= 1800 && Math.abs(r.drawn + kcal - r.ate) < 1, JSON.stringify(r)); }
  fresh(500); s.day++; supper(); const over = G.packLeft(id); s.day++; supper(); s.day++; const third = supper();
  T.ok('a day\'s pack is filled around what the days before left', over === 200 && third.drawn === 1500 && third.ate === 1800, over + ' ' + JSON.stringify(third));
  fresh(500, 60); s.abilities = []; s.backgroundAbilities = []; v.pantry[0].spoilDay = 42 - G.spoilBonusDays(); s.day = 41; supper(); const kept = G.packLeft(id); v.pantry[0].spoilDay = 9999; s.day = 42; const gone = G.packLeft(id), next = supper();
  T.ok('gone off, it is no food', kept > 0 && gone === 0 && next.drawn === 2000, JSON.stringify({ kept, gone, next }));
  fresh(500); delete v.away[id]; s.day++; const h0 = stores(); const inPack = G.packKcal(id); const sup = supper();
  T.ok('a pack looked into at home is eaten at supper, not on top of it', inPack > 0 && Math.abs(h0 - stores() - sup.ate - G.packLeft(id)) < 1 && G.packLeft(id) === 0, JSON.stringify({ inPack, sup }));
  fresh(500); v.pantry[0].safe = false; s.day++; supper(); v.pantry[0].safe = true; s.day++; const ex = G.freshExposure(); G.packMeal(id, 1800, ex);
  T.ok('what was wrong with it is met once', ex.unsafe === 0 && G.packLeft(id) > 0, JSON.stringify(ex));
  // Haven's best preserver keeps the stores good past their day. What is packed
  // from them is as good: eaten, it leaves the pack, and the rest waits for tomorrow.
  { fresh(500); const hp = G.havenPreserver; G.havenPreserver = () => ({ vid: null, days: 5 });
    try {
      v.pantry[0].spoilDay = 40; v.pantry[0].safe = false; s.day = 41;
      const risk = G.freshExposure(), took = G.packMeal(id, 1800, risk), p = v.pack[id];
      T.ok('packed from well-kept stores: the meal leaves the pack', took === 1800 && p.dawnKcal === 2000 && p.kcal === 200, JSON.stringify({ took, kcal: p.kcal, dawn: p.dawnKcal }));
      T.ok('and what was wrong with it is met', risk.unsafe > 0, JSON.stringify(risk));
      T.ok('and what is over is still food', G.packLeft(id) === 200, String(G.packLeft(id)));
      s.day = 45; T.ok('control: past what the preserver could do, it is not', G.packLeft(id) === 0, String(G.packLeft(id)));
      fresh(500); G.packKcal(id, 1800); const q = v.pack[id], was = q.kcal; q.goes = s.day;
      T.ok('a meal is never more than the pack gave up', G.packMeal(id, 1800, G.freshExposure()) === was - q.kcal, String(was - q.kcal));
    } finally { G.havenPreserver = hp; } }
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
