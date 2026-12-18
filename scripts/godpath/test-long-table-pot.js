// test-long-table-pot.js: THE LONG TABLE SHARES FOOD YOU CARRY (broken-build
// search 2026-12-17 #3; "does this let you skip dinner?"). Share the Pot used
// to take 40 hunger off every living villager, the ones away from Haven too,
// for the bearer's 300 kcal alone: 440 hunger (about 11,000 kcal) for 300.
// Now the bearer shares their own 300 kcal and the edible food in their pack,
// with the people at the fire only.
// Claims:
//   1. away villagers are not fed
//   2. the hunger eased is exactly the food shared: 25 kcal a point, the
//      bearer's share plus the pack food that left the pack
//   3. the pantry is not touched: the pot is what you carry
//   4. no one is eased past their own hunger; the hungriest eat first
//   5. with nothing in the pack, only the bearer's own share goes in
//   6. no one hungry at the fire: refused before it is paid
//   7. once a day still holds
//   8. a villager who holds Long Table shares their own share and their own
//      store, never the pantry, and never feeds someone away
// Usage: node scripts/godpath/test-long-table-pot.js [seed]
'use strict';
const K = require('./lib');
const T = K.reporter('Long Table shares food you carry');

(async () => {
  const seed = Number(process.argv[2]) || 9501;
  const G = await K.load({ seed });
  K.newRun(G);
  K.openSlots(G, 6);
  K.giveAbility(G, 'long_table', { force: true });
  const s = G.state.scholar, v = G.state.village;
  const ids = (v.roster || []).filter(id => id !== G.villagerId && !((G.vpOf && G.vpOf(id)) || {}).dead);
  T.ok('this seed has at least four residents', ids.length >= 4, String(ids.length));
  const setHunger = () => ids.forEach((id, i) => { const n = G.npcNeeds(id); n.hunger = 50 + (i % 3) * 10; });
  v.away = v.away || {};
  const away = ids.filter((id, i) => i % 2);
  for (const id of away) v.away[id] = { purpose: 'forage', sinceDay: s.day || 1, duration: 4 };
  // One resident is not away but out at another node (working a field): not
  // at the fire either.
  const afield = ids.filter(id => !v.away[id]).pop();
  const home = ids.filter(id => !v.away[id] && id !== afield);
  for (const id of home) G.npcSetNode(id, 4, 4);
  G.npcSetNode(afield, 3, 2);
  const packFood = () => (s.inventory || []).filter(it => it && it.kcalEach > 0 && it.edible !== false).reduce((t, it) => t + it.kcalEach * (it.units || 0), 0);
  const stockPack = (units) => {
    s.inventory = (s.inventory || []).filter(it => !(it && it.kcalEach > 0));
    if (units) s.inventory.push({ name: 'Dried venison', units, kcalEach: 250, safe: true, spoilDay: 9999 });
  };
  const near = (a, b) => Math.abs(a - b) < 0.5;
  setHunger();
  stockPack(10);
  const top = 30000 - G.pantryKcal(); if (top > 0) G.stockPantry(top, 'test stock');
  s.kcal = 2500;
  const h0 = Object.fromEntries(ids.map(id => [id, G.npcNeeds(id).hunger]));
  const p0 = G.pantryKcal(), k0 = s.kcal, f0 = packFood();
  const tele = [];
  const tele0 = G.tele;
  G.tele = function (k, d) { if (k === 'godpath_feed_camp') tele.push(d); return tele0 ? tele0.apply(this, arguments) : undefined; };
  const ok1 = G.useAbility('long_table', 'share_pot');
  T.ok('Share the Pot fires with hungry people at the fire', ok1 === true);
  const eased = id => h0[id] - G.npcNeeds(id).hunger;
  T.ok('away villagers are not fed', away.every(id => eased(id) === 0), JSON.stringify(away.map(eased)));
  T.ok('a resident out at another node is not at the fire', eased(afield) === 0, String(eased(afield)));
  T.ok('the people at the fire are fed, none past their own hunger', home.some(id => eased(id) > 0) && home.every(id => eased(id) >= 0 && G.npcNeeds(id).hunger >= 0), JSON.stringify(home.map(eased)));
  const relief = home.reduce((t, id) => t + eased(id), 0);
  const belly = k0 - s.kcal, pack = f0 - packFood();
  T.ok('the hunger eased is exactly the food shared: 25 kcal a point', near(relief * 25, belly + pack), JSON.stringify({ relief, belly, pack }));
  T.ok('the pack food went into the pot', pack > 0 && tele.length && tele[tele.length - 1].pack === pack, JSON.stringify({ f0, f1: packFood(), tele: tele[tele.length - 1] }));
  T.ok('the pantry is not touched', G.pantryKcal() === p0, JSON.stringify({ p0, p1: G.pantryKcal() }));
  T.ok('the bearer paid their own share', belly > 0, JSON.stringify({ k0, k1: s.kcal }));
  T.ok('a second press the same day is refused', G.useAbility('long_table', 'share_pot') === false);

  // An empty pack: only the bearer's own share, hungriest first.
  s._gpDay = {};
  setHunger();
  stockPack(0);
  const hh = Object.fromEntries(home.map(id => [id, G.npcNeeds(id).hunger]));
  const k1 = s.kcal;
  G.useAbility('long_table', 'share_pot');
  const order = home.slice().sort((a, b) => hh[b] - hh[a]);
  const got = order.map(id => hh[id] - G.npcNeeds(id).hunger);
  const sum = got.reduce((t, x) => t + x, 0);
  T.ok('an empty pack: only your own share goes in', near(sum * 25, k1 - s.kcal) && sum * 25 <= 300 + 1, JSON.stringify({ sum, paid: k1 - s.kcal }));
  T.ok('the hungriest eat first', got[0] > 0 && got[got.length - 1] <= got[0] && order.every((id, i) => i === 0 || hh[id] < hh[order[0]] ? true : got[i] > 0), JSON.stringify({ hunger: order.map(id => hh[id]), got }));

  // No one hungry at the fire.
  s._gpDay = {};
  for (const id of home) G.npcNeeds(id).hunger = 0;
  s.kcal = 2500;
  const okFull = G.useAbility('long_table', 'share_pot');
  T.ok('no one hungry at the fire: refused and unpaid', okFull === false && s.kcal === 2500, JSON.stringify({ okFull, kcal: s.kcal }));
  const av = G._actionAvailable('long_table', ((G.data.abilities.find(a => a.id === 'long_table') || {}).actions || [])[0]);
  T.ok('the button says why', av && av.ok === false && /hungry/.test(av.why || ''), JSON.stringify(av));

  // A villager caster: their own share and their own store.
  const S = globalThis.Scattering || {};
  const caster = home[0];
  v.npcAbilities = v.npcAbilities || {};
  (v.npcAbilities[caster] = v.npcAbilities[caster] || []).push('long_table');
  G.sharesThePot = () => true;
  v._longTableDay = {};
  setHunger();
  G.npcNeeds(caster).hunger = 10;
  const pv0 = G.pantryKcal();
  G.ownStoreAdd(caster, 1500, 'meat');
  const os0 = G.ownStoreKcal(caster);
  const others = home.filter(id => id !== caster);
  const ho = Object.fromEntries(others.map(id => [id, G.npcNeeds(id).hunger]));
  const nFed = S.Godpath.villagerFeedCamp(G);
  const vRelief = others.reduce((t, id) => t + (ho[id] - G.npcNeeds(id).hunger), 0);
  const os1 = G.ownStoreKcal(caster);
  T.ok('the villager shares their own food', nFed === 1 && G.npcNeeds(caster).hunger > 10 && vRelief > 0, JSON.stringify({ nFed, h: G.npcNeeds(caster).hunger, vRelief }));
  T.ok('their store went into the pot, the pantry did not', os0 > 0 && os1 < os0 && G.pantryKcal() === pv0, JSON.stringify({ os0, os1, pv0, pv1: G.pantryKcal() }));
  T.ok('the villager eases no more than 300 kcal plus what left their store', vRelief * 25 <= 300 + (os0 - os1) + 1, JSON.stringify({ vRelief, store: os0 - os1 }));
  T.ok('the villager caster feeds no one who is away', away.every(id => G.npcNeeds(id).hunger >= 50), JSON.stringify(away.map(id => G.npcNeeds(id).hunger)));
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
