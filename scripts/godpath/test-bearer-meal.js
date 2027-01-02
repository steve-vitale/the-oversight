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
//   9. the taking tax is w9's: a take past the day's allowance, seen, costs trust
//  10. the abilities' price as its own part: past the fed line, spent that
//      night, said, halved by rationing; away from Haven it comes out of the
//      belly; CONTROL: without it a dear-ability bearer at Haven runs short
//  11. ONE POT (early stakes, Steve 2027-01-01: "You eat from the same pot
//      as everyone, not first."): a short pantry leaves the bearer short by
//      the pot's one share, said; a pot that covers everyone serves the
//      whole need; through endDay the meal is served with the residents';
//      CONTROL: served first (the old order), the bearer eats the whole need
//      from the same short pantry. Design changed on purpose 2027-01-01.
//
// Run: node scripts/godpath/test-bearer-meal.js
'use strict';
const K = require('./lib');
const T0 = K.reporter('test-bearer-meal');
const T = Object.assign({}, T0, { ok: (l, c, e) => T0.ok(l, c, e == null || typeof e === 'string' ? e : JSON.stringify(e)) });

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
    setDay(40, 70); stock();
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
    setDay(40, 70); stock();
    const base = G.tableNeed(id);
    s.injuries = [{ id: 'cut' }, { id: 'bruise' }];
    T.ok('two injuries add 300 to the need', G.tableNeed(id) === base + 300, G.tableNeed(id) - base);
    s.injuries = [];
    s.abilities = ['second_wind'];
    const price = G.metabolicDaily();
    T.ok('a held ability has a daily price', price > 0, price);
    T.ok('the need carries it', G.tableNeed(id) === base + price, G.tableNeed(id) - base);
    const ate = meal(0);
    T.ok('the belly gets the body\'s part', ate === base, { ate, base });
    T.ok('the price is served as its own part', s.tablePrice === price, { tablePrice: s.tablePrice, price });
    const hn0 = s.hungerNights || 0;
    s.hydration = 100;
    G.endDay();
    s = G.state.scholar; v = G.state.village;
    T.ok('a night on that meal is not a hungry night: the price was taken once', (s.hungerNights || 0) === hn0, { hn0, hn: s.hungerNights });
    T.ok('the next hall meal fills the need again', Math.round(s.kcal) === G.tableNeed(id) - price && s.tablePrice === price, { kcal: s.kcal, tablePrice: s.tablePrice, need: G.tableNeed(id) });
    s.abilities = [];
  }

  T.section('3. the meal fills the need, never a bank');
  {
    setDay(40, 70); stock();
    s.abilities = ['deep_reserves'];
    T.ok('Deep Reserves raises the bank above the need', G.kcalCap() > G.tableNeed(id), { cap: G.kcalCap(), need: G.tableNeed(id) });
    const ate = meal(0);
    T.ok('the hall serves the need only', ate + s.tablePrice === G.tableNeed(id) && ate <= G.fullLine(), { ate, price: s.tablePrice, need: G.tableNeed(id), cap: G.kcalCap() });
    s.abilities = [];
  }

  T.section('4. the belly counts');
  {
    setDay(40, 70); stock();
    const need = G.tableNeed(id);
    T.ok('half a need in the belly: the hall serves the rest', meal(Math.round(need / 2)) === need - Math.round(need / 2));
    T.ok('a full belly draws nothing', meal(need) === 0 && said.some(l => /You're full/.test(l)), said.slice(-1));
  }

  T.section('5. everyone starts new: the original body is a founder; only a later arrival is half-rationed');
  {
    // EVERYONE STARTS NEW (Steve 2026-12-28, C18): "When the game starts,
    // everyone is supposed to be new." The original body is a founder like
    // the other eleven; the 14-day half ration is for someone who arrives later.
    T.ok('newGame records no arrival day for the original body (a founder)', ad == null, ad);
    setDay(5, 5); stock();
    const need = G.tableNeed(id);
    T.ok('day 5 at trust 5: a founder eats the whole need, no half ration', meal(0) === need && !halfLine(), said.slice(-2));
    v.arrivedDay = v.arrivedDay || {};
    v.arrivedDay[id] = 30;
    setDay(34, 5); stock();
    const ate = meal(0);
    T.ok('a body that arrived on day 30, day 34 at trust 5: half the need', ate === Math.round(G.tableNeed(id) * 0.5), { ate, need: G.tableNeed(id) });
    T.ok('the line says half ration and the way out', said.some(l => /Half ration/.test(l) && /don't know you yet/.test(l) && /a little longer/.test(l)), said.slice(-2));
    setDay(34, 40); stock();
    T.ok('a newcomer trusted 30 or more eats the whole need', meal(0) === G.tableNeed(id) && !halfLine());
    setDay(44, 5); stock();
    T.ok('and known on day 44', meal(0) === G.tableNeed(id));
    delete v.arrivedDay[id];
  }

  T.section('6. rationing halves the bearer\'s meal as it halves a resident\'s');
  {
    setDay(40, 70); stock();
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
    setDay(40, 70); stock();
    s.injuries = [{ id: 'cut' }, { id: 'bruise' }]; s.abilities = ['second_wind'];
    const realNeed = own.call(G, id);
    G.tableNeed = oldShare;
    const ate = meal(0);
    T.ok('old share: an injured, ability-holding bearer is short of what the night burns', ate < realNeed, { ate, realNeed });
    G.tableNeed = own;
    s.injuries = []; s.abilities = [];
    const ownNew = G.bearerNewToHaven;
    G.bearerNewToHaven = function () { return (this.lineage() || []).length === 0 || !!this.isNewcomer(this.villagerId); };
    setDay(40, 5); stock();
    const kOld = meal(0);
    T.ok('old gate: a day-40 original body at trust 5 is back on half', kOld === Math.round(G.tableNeed(id) * 0.5) && halfLine(), kOld);
    // the w8 gate (2026-12-24): the original body new for its first 14 days,
    // apart from the eleven founders beside it
    G.bearerNewToHaven = function () { return (this.lineage() || []).length === 0 && ((this.state.scholar || {}).day || 0) <= 14; };
    setDay(5, 5); stock();
    const kW8 = meal(0);
    T.ok('w8 gate: a day-5 original body at trust 5 is half-rationed beside the founders', kW8 === Math.round(G.tableNeed(id) * 0.5) && halfLine(), kW8);
    G.bearerNewToHaven = ownNew;
  }

  T.section('10. the abilities\' price is served past the fed line and spent that night');
  {
    const dear = G.data.abilities.filter(a => a.metabolic && a.metabolic.daily && a.id !== 'extra_stomach' && a.id !== 'fusion_reactor').sort((a, b) => b.metabolic.daily - a.metabolic.daily).slice(0, 5).map(a => a.id);
    setDay(40, 70); stock(); s.injuries = []; s.abilities = dear.slice();
    const price = G.metabolicDaily(), body = G.tableNeed(id) - price;
    T.ok('five dear abilities cost more than the fed line can hold', body + price > G.kcalCap(), { body, price, cap: G.kcalCap() });
    const p0 = G.pantryKcal();
    const ate = meal(0);
    T.ok('fed at Haven: the belly gets the body\'s part', ate === body, { ate, body });
    T.ok('and the price is its own part', s.tablePrice === price, { tablePrice: s.tablePrice, price });
    T.ok('the stores pay both', Math.round(p0 - G.pantryKcal()) >= body + price, { drawn: p0 - G.pantryKcal(), want: body + price });
    T.ok('the line says what the abilities took', said.some(l => l.includes('Your abilities took ' + price.toLocaleString('en-US') + ' kcal of it')), said.slice(-2));
    T.ok('the belly is not banked past the fed line', s.kcal <= G.fullLine());
    T.ok('the pantry clocks count the price with the body\'s part', v.lastPlayerPrice === price && G.bearerMealBurn(v) === (v.lastPlayerMeal || 0) + price, { lastPlayerPrice: v.lastPlayerPrice, burn: G.bearerMealBurn(v), lastPlayerMeal: v.lastPlayerMeal });
    {
      // the burn clock (blind study 2027-01-02, the real draw): the day's
      // draw is what the stores lost, measured from a mark before the meal,
      // so the meal's whole draw, the price too, is in it. Fixture: the mark
      // is set at the stores as they stood before this meal (p0).
      const snap = JSON.stringify(G.state), rnd = Math.random;
      G.state = JSON.parse(snap); G.state.village.pantryMark = p0; G.state.village.bearerPantryNet = 0;
      const p1 = G.pantryKcal();
      let k = 0; Math.random = () => { k = (k * 9301 + 49297) % 233280; return k / 233280; };
      try { G.villageEats(); } finally { Math.random = rnd; }
      const h = G.state.village.burnHistory || [], got = h[h.length - 1] || 0, end = G.pantryKcal();
      G.state = JSON.parse(snap); s = G.state.scholar; v = G.state.village;
      T.ok('the burn clock counts the price (villageEats): the draw is the stores\' loss from before the meal, the meal\'s body and price in it', got === Math.max(0, p0 - end) && got - (p1 - end) === p0 - p1 && p0 - p1 >= body + price, { got, p0, p1, end, body, price });
    }
    const hn0 = s.hungerNights || 0;
    s.hydration = 100; G.endDay(); s = G.state.scholar; v = G.state.village;
    T.ok('a night on that meal is not hungry', (s.hungerNights || 0) === hn0, { hn0, hn: s.hungerNights });
    T.ok('the price is not carried: the next meal sets it again, not on top', s.tablePrice === price, s.tablePrice);
    // rationed
    setDay(40, 70); stock(); v.rationing = { until: s.day + 3, votedDay: s.day };
    const ateR = meal(0);
    T.ok('rationed: half the body\'s part, within one 50-kcal piece (pieces are drawn whole)', Math.abs(ateR - body / 2) <= 50, { ateR, body });
    T.ok('rationed: half the price', s.tablePrice === Math.round(price / 2), { tablePrice: s.tablePrice, price });
    T.ok('rationed: the clocks count half the price, not the whole', v.lastPlayerPrice === Math.round(price / 2), v.lastPlayerPrice);
    delete v.rationing;
    // a night away: nothing from the hall, the price comes out of the belly
    setDay(40, 70); stock(); meal(0);
    const away0 = G.pantryInReach; G.pantryInReach = () => false;
    s.hydration = 100; G.endDay(); s = G.state.scholar; v = G.state.village;
    T.ok('the first night out spends what the hall served that day, and nothing is left of it', !(s.tablePrice > 0), s.tablePrice);
    s.kcal = G.kcalCap();
    const hnA = s.hungerNights || 0;
    s.hydration = 100; G.endDay(); s = G.state.scholar; v = G.state.village;
    T.ok('the next night away the price comes out of the belly, so a full bank still runs short', (s.hungerNights || 0) === hnA + 1, { hnA, hn: s.hungerNights });
    G.pantryInReach = away0;
    // CONTROL: without the price part the same Haven-fed bearer goes short
    setDay(40, 70); stock(); meal(0);
    s.tablePrice = 0; s.kcal = Math.min(G.kcalCap(), body + price);
    const hnC = s.hungerNights || 0;
    s.hydration = 100; G.endDay(); s = G.state.scholar; v = G.state.village;
    T.ok('CONTROL: with the old capped meal and no price part the night is short', (s.hungerNights || 0) === hnC + 1, { hnC, hn: s.hungerNights });
    s.abilities = [];
  }

  T.section('11. one pot: a short pantry leaves the bearer short too');
  {
    setDay(40, 70); s.injuries = []; s.abilities = [];
    v.pack = {}; v.ownStores = {}; v.rationing = null;
    const need = G.tableNeed(id);
    // Nobody else home: the pot is the bearer's alone.
    const away0 = v.away; v.away = {};
    for (const rid of (v.roster || [])) if (rid !== id) v.away[rid] = { purpose: 'forage', sinceDay: s.day };
    stock(Math.round(need / 2));
    T.ok('alone at the table, the pot\'s share is what the stores hold of the want', Math.abs(G.potShare(need) - 0.5) < 0.03, G.potShare(need));
    const alone = meal(0);
    T.ok('alone, half the need in the stores: the bearer eats what there is', alone <= Math.round(need / 2) + 50 && alone >= Math.round(need / 2) - 50, { alone, need });
    // Everyone home: each resident's table need counts against the same pot.
    v.away = {};
    v.health = v.health || {};
    let resNeed = 0;
    for (const rid of (v.roster || [])) { if (rid === id) continue; const p = G.getPerson(rid); if (!p || p.dead) continue; resNeed += G.tableNeed(rid, { person: p, healthFactor: Math.min(1, (v.health[rid] ?? 100) / 100), away: false }); }
    const S0 = Math.round((need + resNeed) / 2);
    stock(S0);
    const share = G.potShare(need);
    T.ok('the pot\'s share is the stores against everyone\'s need at the table', Math.abs(share - S0 / (need + resNeed)) < 0.02 && share < 0.6, { share, want: S0 / (need + resNeed) });
    const ate = meal(0);
    T.ok('with half the table\'s need in the pot, the bearer is short by the same share', ate < need * 0.6 && Math.abs(ate - need * share) <= 50, { ate, need, share });
    T.ok('and is told the pot is short, for everyone', said.some(l => /The pot is short tonight/.test(l) && /you too/.test(l)), said.slice(-2));
    // CONTROL: served first from the same short pantry (the old order).
    const own = G.potShare; G.potShare = () => 1;
    stock(S0);
    const first = meal(0);
    G.potShare = own;
    T.ok('CONTROL: served first, the bearer eats the whole need from the same short pot', first >= need && first <= need + 50 && first > ate, { first, ate, need });
    // A pot that covers everyone: the whole need, no short line.
    stock(200000);
    T.ok('a full pot serves the whole need, as before', G.potShare(need) === 1 && meal(0) === need && !said.some(l => /pot is short/.test(l)), said.slice(-2));
    // Through endDay: the bearer's meal is served with the residents'.
    stock(S0);
    s.kcal = 0; s.hydration = 100; s.dayDrain = null;
    const order = []; const vm = G.villageMeal, ve = G.villageEats, vl = G.villageLives;
    G.villageMeal = function () { order.push('meal'); return vm.apply(this, arguments); };
    G.villageEats = function () { order.push('eats'); return ve.apply(this, arguments); };
    G.villageLives = function () { order.push('lives'); return vl.apply(this, arguments); };
    try { G.endDay(); } finally { G.villageMeal = vm; G.villageEats = ve; G.villageLives = vl; }
    s = G.state.scholar; v = G.state.village;
    T.ok('endDay serves the bearer with the residents, after the day\'s hauls and before their bowls', order.join(',') === 'lives,meal,eats', order);
    T.ok('the short pot left the bearer short through endDay', (v.lastPotShare || 1) < 1 && (v.lastPlayerMeal || 0) < need, { share: v.lastPotShare, meal: v.lastPlayerMeal, need });
    v.away = away0 || {};
  }

  T.section('8. successors, old saves, save round trip');
  {
    v.arrivedDay[id] = 30;
    s.day = 40; G.save(); G.load();
    s = G.state.scholar; v = G.state.village;
    T.ok('a save round trip keeps arrivedDay', ((v.arrivedDay || {})[G.villagerId]) === 30, (v.arrivedDay || {})[G.villagerId]);
    T.ok('and the gate reads it after loading', G.bearerNewToHaven() === true);
    delete v.arrivedDay[G.villagerId];
    s.day = 14; T.ok('no arrival day: a founder, not new on day 14 (C18, everyone starts new)', G.bearerNewToHaven() === false);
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

  // Since lead/next 9714f30663 the taking tax is w9's (foodStore.js
  // take_past_plenty): past the day's allowance, someone at Haven who saw
  // it in the hall says so, trust -2. So the scene takes in the hall, with a
  // resident in sight.
  T.section('9. the taking tax stays: a take past the day\'s allowance, seen by someone at Haven, costs trust');
  {
    s.day = 60; v.trust[G.villagerId] = 20; v.pantry = []; G.stockPantry(200000, 'test stores');
    const seer = (v.roster || []).find(r => r !== G.villagerId);
    G.witnesses = () => (seer ? [seer] : []);
    G.havenStoresAccess = () => 'inside';
    if (seer) v.trust[seer] = 30;
    const seer0 = 30;
    const sel = {}; let want = 30000;
    (v.pantry || []).forEach((it, i) => { if (want > 0 && it && (it.units || 0) > 0 && (it.kcalEach || 0) > 0) { const q = Math.min(it.units, Math.ceil(want / it.kcalEach)); sel[i] = q; want -= q * it.kcalEach; } });
    s.inventory = []; G.packCapacity = () => 9999;
    G.takeFromPantryBulk(sel);
    // The one who saw either calls it out loud (theftConfrontation: their
    // trust -8) or says it by who they are (pantryTakeJudge: the bearer's -2).
    T.ok('a heavy take still lowers trust', (v.trust[G.villagerId] || 0) < 20 || (v.trust[seer] == null ? 10 : v.trust[seer]) < seer0, { me: v.trust[G.villagerId], seer: v.trust[seer], seer0 });
  }

  T.done();
})().catch(e => { console.error(e && e.stack || e); process.exit(1); });
