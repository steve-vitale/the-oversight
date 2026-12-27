#!/usr/bin/env node
// Supper at a cold hearth is eaten raw (2026-12-27, the lead). Haven's rule is
// that nothing cooks while the hearth is cold (havenWork.js
// cold_hearth_stops_fire_work), but the supper draw called everything cooked
// without asking. Proves, through the real suppers:
//   - lit, beans and meat are cooked: full value, no danger;
//   - cold, they are raw: a bean's raw value, and the raw danger already
//     written on it, for a villager and for the bearer;
//   - cold, food that needs no fire is eaten first, and raw food only after it;
//   - cold, nobody is praised or blamed for cooking;
//   - the first wood makes supper cooked again, and a fire the bearer lit at
//     Haven cooks the bearer's own;
//   - a pack for the road is put up at the same hearth: cooked when it is lit,
//     raw when it is cold (changed on purpose with villagers' raw game,
//     test-raw-game.js; until then a pack went in raw under either).
// Usage: node scripts/godpath/test-cold-supper.js [seed]
'use strict';
const K = require('./lib'), T = K.reporter('cold-supper');
const seed = Number(process.argv.slice(2).find(a => /^\d+$/.test(a))) || 9;

(async () => {
  const G = await K.load({ seed });
  let s, v, me, id, cook, heard = [];
  const say0 = G.say; G.say = function (t) { heard.push(String(t)); return say0.apply(this, arguments); };
  const BEANS = () => ({ name: 'Dried beans', rawKcal: 150, cookedKcal: 300, kcalEach: 150, units: 400, spoilDay: 9999, safe: false, kg: 0.05, needsCooking: true });
  const MEAT = () => ({ name: 'Deer meat', plantId: 'meat_deer', foodKind: 'meat', foodState: 'cleaned', hiddenKcal: 500, kcalEach: 400, units: 400, spoilDay: 9999, diseaseRisk: { p: 0.35, dmg: 12, note: 'raw meat' }, kg: 0.3 });
  const BREAD = () => ({ name: 'Flatbread', kcalEach: 200, units: 3, spoilDay: 99999, safe: true, kg: 0.05 });
  function fresh(rows, cold) {
    G.over = false; G.won = false; G.tbfight = null; K.newRun(G);
    s = G.state.scholar; v = G.state.village; me = G.villagerId;
    const grown = v.roster.filter(x => x !== me && G.npcAge(x) >= 18); id = grown[0]; cook = grown[1];
    s.day = 40; v.roster = [me, id, cook]; v.party = []; v.followers = []; v.health = { [id]: 100, [cook]: 100 }; v.pack = {}; v.ownStores = {}; v.npcAbilities = {}; v.away = {}; v.sick = {};
    s.abilities = []; s.backgroundAbilities = []; G.vpOf(id).kcalPerDay = 1800; G.state.bodyLoad = {};
    v.pantry = rows; v.water = { clean: 50, dirty: 0 };
    const m = G.stashState().materials; for (const k of Object.keys(m)) m[k] = 0;
    v.wood = cold ? 0 : 40; v.hearth = { cold: !!cold, owed: 0 };
    G.map.px = v.px ?? 4; G.map.py = v.py ?? 4; heard = [];
  }
  const still = { mealRhythm: () => 'steady', wellFedPlate: () => 1, villagerDayProduction: () => 0 };
  function supper() {
    const was = {}, items = [], draw = G.pantryDraw; for (const k in still) { was[k] = G[k]; G[k] = still[k]; }
    G.pantryDraw = function () { const r = draw.apply(this, arguments); for (const d of r.items) items.push({ name: d.item.name, units: d.units, each: d.effectiveKcal, cooked: !!d.cooked }); return r; };
    try { G.villagerMealDay(id, G.vpOf(id), v, { cookId: cook }); } finally { Object.assign(G, was); G.pantryDraw = draw; }
    return items;
  }
  const gut = who => G.bodyLoad(who, 'gut').load;
  const J = JSON.stringify;

  T.section('a villager');
  fresh([BEANS()], false); let it = supper();
  T.ok('control: lit, beans are cooked, at their cooked value, with no danger', !G.havenHearthCold() && it.length > 0 && it.every(d => d.cooked && d.each > 150) && gut(id) === 0.5, J([it, gut(id)]));
  fresh([MEAT()], false); it = supper();
  T.ok('control: lit, meat is cooked, with no danger', it.length > 0 && it.every(d => d.cooked) && gut(id) === 0.5, J([it, gut(id)]));
  fresh([BEANS()], true); it = supper();
  T.ok('cold, beans are eaten raw, at their raw value', G.havenHearthCold() && it.length > 0 && it.every(d => !d.cooked && d.each === 150), J(it));
  T.ok('and raw beans carry their danger', gut(id) > 0.5, String(gut(id)));
  s.day++; supper(); s.day++; supper();
  T.ok('three nights of it and they are sick', !!(v.sick && v.sick[id]) && !heard.some(t => /everyone knows .* cooked that meal/.test(t)), J([v.sick, heard]));
  fresh([MEAT()], true); it = supper(); const m1 = J([it, v.sick[id] || null, gut(id)]); const afterOne = !!v.sick[id] || gut(id) > 0.5; s.day++; supper();
  T.ok('cold, meat is raw, and two nights of it is a fever', it.every(d => !d.cooked) && afterOne && !!v.sick[id], m1 + J(v.sick));
  T.ok('nobody is blamed for cooking a meal nobody cooked', !heard.some(t => /everyone knows .* cooked that meal/.test(t)), J(heard));
  fresh([MEAT(), BREAD()], true); it = supper();
  T.ok('cold, what needs no fire is eaten first, and raw food only after it', it.length >= 2 && it[0].name === 'Flatbread' && it[0].units === 3 && it[1].name === 'Deer meat', J(it));
  fresh([MEAT(), Object.assign(BREAD(), { units: 40 })], true); it = supper();
  T.ok('with enough that needs no fire, nobody eats raw', it.length > 0 && it.every(d => d.name === 'Flatbread') && gut(id) === 0.5, J(it));
  fresh([MEAT(), BREAD()], false); it = supper();
  T.ok('control: lit, the order is what it was, soonest to turn first', it[0].name === 'Deer meat', J(it));
  fresh([BEANS()], true); v.wood = 5; it = supper();
  T.ok('the first wood that reaches Haven, and supper is cooked', it.every(d => d.cooked && d.each > 150) && gut(id) === 0.5, J(it));

  T.section('the bearer');
  const table = () => { s.kcal = 0; const h = s.health = 100; G.villageMeal(); return { lost: h - s.health, gut: gut('scholar'), said: heard.join(' | ') }; };
  fresh([MEAT()], false); let r = table();
  T.ok('control: lit, the hall\'s meat is cooked and does nothing', r.gut === 0.5 && r.lost === 0 && !/raw/.test(r.said), J(r));
  fresh([MEAT()], true); r = table();
  T.ok('cold, the hall\'s meat is raw, it is said, and the danger is theirs too', (r.gut > 0.5 || r.lost > 0) && /hearth is cold/i.test(r.said) && /raw/.test(r.said), J(r));
  s.day++; const r2 = table();
  T.ok('again, and it makes them ill, at raw meat\'s own harm', r.lost + r2.lost >= 12 && /was raw meat\. \(-12 health\)/.test(heard.join(' ')), J([r, r2]));
  fresh([Object.assign(BREAD(), { units: 40 }), MEAT()], true); r = table();
  T.ok('cold, with food that needs no fire: no harm, and nothing said of raw', r.gut === 0.5 && r.lost === 0 && !/raw/.test(r.said), J(r));
  fresh([MEAT()], true); const nf = G.nearFire; G.nearFire = () => true; try { r = table(); } finally { G.nearFire = nf; }
  T.ok('a fire they lit at Haven cooks their own', r.gut === 0.5 && r.lost === 0 && !/raw/.test(r.said), J(r));

  T.section('the road');
  const road = cold => { fresh([MEAT()], cold); v.away = { [id]: { until: 9999, reason: 'fishing' } }; const o = supper(); return J([o, gut(id), v.sick]); };
  const [lit, cold] = [road(false), road(true)].map(x => JSON.parse(x));
  T.ok('a pack put up at a lit hearth is cooked and does no harm; at a cold one it is raw', lit[0].length > 0 && lit[0].every(d => d.cooked) && lit[1] === 0.5 && cold[0].every(d => !d.cooked) && cold[1] > 0.5, J([lit, cold]));
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
