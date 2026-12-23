#!/usr/bin/env node
// test-bulk-pantry-honest.js: food that reaches Haven's pantry as calories
// with no body of its own reads as good food and weighs what Haven's stored
// food weighs (w11 phone fixes, 2026-12-23).
//
// The phone pantry list showed the league granary draw's 500-kcal pieces as
// "⚠ UNSAFE" at "0.01 kg/item · 50000 kcal/kg": the bulk sites passed no
// `safe` and no `kg`, so each piece took depositPantryPieces' 0.01 kg floor
// and 4,000 kcal packed at 0.08 kg. Tribute grain passed safe:true but no kg.
// Now every site passes safe:true and kgPerKcal from
// Game.bulkFoodKgPerKcal(), the weight of stockSurplus's 200-kcal 'Foraged
// food' unit at 0.2 kg (1,000 kcal/kg).
//
// Sites (each through its real engine path): the league granary draw, a
// route tariff, raid spoils, plunder, a favor repaid, a succession tribute,
// weekly tribute grain and back-paid tribute. For each: every piece is
// safe:true and weighs kcal/1000 kg to the gram (a 500-kcal piece 0.5 kg);
// total calories, piece size, names and spoil days are what they were.
// Meals: the village eats the same calories, person by person, from honest
// pieces as from the old weightless, unflagged ones (meals read calories and
// safe === false only). Control: a deposit without kgPerKcal and safe still
// lands the old way (0.01 kg, no safe), so the checks can tell them apart.
// Usage: node scripts/test-bulk-pantry-honest.js [seed]
'use strict';
const K = require('./godpath/lib');
const { quietLog } = require('./sim-harness.js');
const T = K.reporter('bulk-pantry-honest');
const seed = Number(process.argv[2] || 9402);

(async () => {
  const G = await K.load({ seed });
  K.newRun(G);
  G.say = () => {};
  const v = () => G.state.village;
  const day = () => G.state.scholar.day;
  const rowsNamed = (re) => (v().pantry || []).filter(i => re.test(i.name || ''));
  const sum = (rows) => rows.reduce((t, i) => t + (i.kcalEach || 0) * (i.units || 1), 0);
  const grams = (kg) => Math.round(kg * 1000);
  T.ok('bulkFoodKgPerKcal is stockSurplus\'s Foraged food density (0.2 kg per 200 kcal)', G.bulkFoodKgPerKcal() === 0.2 / 200, G.bulkFoodKgPerKcal());
  const honest = (label, re, want, spoilDay) => {
    const rows = rowsNamed(re);
    T.ok(`${label}: ${want} kcal arrive, in pieces of at most 500, name and spoil day kept`,
      rows.length > 0 && sum(rows) === want && rows.every(i => i.kcalEach <= 500 && i.spoilDay === spoilDay),
      JSON.stringify(rows.map(i => [i.name, i.kcalEach, i.units, i.spoilDay])));
    T.ok(`${label}: every piece is good food (safe: true)`, rows.length > 0 && rows.every(i => i.safe === true), JSON.stringify(rows.map(i => i.safe)));
    T.ok(`${label}: every piece weighs its calories / 1000 kg (500 kcal = 0.5 kg)`,
      rows.length > 0 && rows.every(i => grams(i.kg) === Math.round(i.kcalEach) && Math.abs(i.kg * 1000 - i.kcalEach) < 1e-6),
      JSON.stringify(rows.map(i => [i.kcalEach, i.kg])));
    T.ok(`${label}: no deposit-only field rides on the pieces`, rows.every(i => !('kgPerKcal' in i)));
  };
  let ovs = (G.state.otherVillages || []).filter(o => o && !o.extinct);
  T.ok('setup: there are other villages', ovs.length >= 1, ovs.length);
  let ov = ovs[0];

  // control: the old deposit (no kgPerKcal, no safe) still lands weightless and unflagged
  {
    v().pantry = [];
    G.depositPantryPieces(v(), { name: 'Old slab', kcalEach: 1200, units: 1, spoilDay: 50 }, 500);
    const rows = rowsNamed(/^Old slab$/);
    T.ok('control: without kgPerKcal/safe a deposit lands at the 0.01 kg floor, not flagged safe',
      rows.length === 2 && rows.every(i => i.kg === 0.01 && i.safe === undefined), JSON.stringify(rows.map(i => [i.kcalEach, i.kg, i.safe])));
  }

  // 1. the league granary draw (and meals: honest pieces feed exactly as the old ones did)
  {
    v().pantry = [];
    G.state.leaguePoolKcal = 20000;
    G.drawLeaguePool(4250);
    honest('granary', /^League granary draw$/, 4250, day() + 14);
    const pieces = JSON.parse(JSON.stringify(v().pantry));
    const old = pieces.map(i => { const o = Object.assign({}, i, { kg: 0.01 }); delete o.safe; return o; });
    const snap = JSON.stringify(G.state);
    const eat = (pantry) => {
      G.state = JSON.parse(snap);
      G.state.village.pantry = JSON.parse(JSON.stringify(pantry));
      const ate = [];
      const vm = G.villagerMealDay;
      G.villagerMealDay = function () { const r = vm.apply(this, arguments); ate.push(r.ate); return r; };
      try { G.villageEats(); } finally { G.villagerMealDay = vm; }
      return { ate, left: sum(G.state.village.pantry || []) };
    };
    const a = eat(pieces), b = eat(old);
    T.ok('meals: the same calories reach the same people from honest pieces as from weightless unflagged ones',
      JSON.stringify(a) === JSON.stringify(b) && a.ate.filter(x => x > 0).length >= 2, JSON.stringify({ honest: a, old: b }));
    G.state = JSON.parse(snap);
    // the state was restored from its snapshot: take the neighbours from it again
    ovs = (G.state.otherVillages || []).filter(o => o && !o.extinct); ov = ovs[0];
  }

  // 2. a route tariff
  {
    v().pantry = [];
    const link = { id: 'link_test', kind: 'trade', a: 'haven', b: ov.id, chartered: true, tariffRate: 1750, trust: 50, notes: [] };
    v().pantry = [{ name: 'Test beans', kcalEach: 500, units: 4, spoilDay: 9999, safe: true, kg: 0.5 }];
    G.tradeTick(link);
    const rate = sum(rowsNamed(/^Route tariff — /));
    T.ok('tariff: a chartered route pays its tariff', rate >= 1750, rate);
    honest('tariff', /^Route tariff — /, rate, day() + 21);
  }

  // 3. raid spoils and 4. plunder
  {
    const living = G.npcIds().filter(id => !(G.getPerson(id) || {}).dead && !(v().away || {})[id]);
    const three = living.slice(0, 3);
    v().health = v().health || {}; three.forEach(id => { v().health[id] = 100; });
    const tv = ovs[2] || ovs[1] || ov;
    const keep = (tv.roster || []).slice(), keepAlive = keep.map(p => p && p.alive);
    const reset = () => { tv.roster = keep.slice(); keep.forEach((p, i) => { if (p) p.alive = keepAlive[i]; }); tv.extinct = false; tv.population = 50; tv.pantryKcal = 100000; tv.disarray = null; };
    reset();
    v().pantry = [];
    const want = G.strikeMeet(three, tv);
    G.state.pendingRaid = { target: tv.id, fighters: three.slice(), day: day() };
    await quietLog(() => G.answerRaid('strike'));
    if (want.loot > 0) honest('raid spoils', /^Raid spoils — /, want.loot, day() + 14);
    else T.ok('raid spoils: this seed\'s strike carried something home', false, JSON.stringify(want));
    try { if (G.breakLink && G.linkWith && G.linkWith(tv.id)) G.breakLink(G.linkWith(tv.id).id, 'test'); } catch (e) { console.warn('breakLink', e && e.message); }
    reset();
    v().pantry = [];
    const ms = G.mshipState && G.mshipState(); if (ms && ms.woundedUntil) three.forEach(id => { delete ms.woundedUntil[id]; });
    G.state.pendingRaid = { target: tv.id, fighters: three.slice(), day: day() };
    const pl = await quietLog(() => G.roadsPlunder(G.state.pendingRaid));
    if (pl && pl.loot > 0) honest('plunder', /^Plunder — /, pl.loot, day() + 14);
    else T.ok('plunder: this seed\'s plunder carried something home', false, JSON.stringify(pl));
    reset();
  }

  // 5. a favor repaid on the party's return
  {
    v().pantry = [];
    const ms = G.mshipState();
    const who = G.npcIds().filter(id => !(G.getPerson(id) || {}).dead)[0];
    ov.pantryKcal = 5000;
    ms.awayParties = [{ vids: [who], untilDay: day(), to: ov.id, kind: 'trade', repayKcal: 1500 }];
    G.awayPartiesReturnTick();
    honest('favor repaid', /^Favor repaid — /, 1500, day() + 21);
  }

  // 6. a succession tribute (extort)
  {
    v().pantry = [];
    G._vaStartSuccession(ov, 'test');
    ov.pantryKcal = 1700;
    G.state.pendingSuccession = { villageId: ov.id, day: day() };
    await quietLog(() => G.answerSuccession('extort'));
    if (rowsNamed(/^Tribute — /).length) honest('succession tribute', /^Tribute — /, 1700, day() + 14);
    else T.ok('succession tribute: the extort answer was open on this seed', false);
  }

  // 7. weekly tribute grain and 8. back-paid tribute (arrears called in)
  {
    G.recordMoment = () => {}; G.ledgerAdd = () => {};
    G.state.scholar.day = 10;
    G.state.nationalLive = false;
    v().pantry = [];
    G.state.otherVillages = [{ id: 'vtest', name: 'Test Village', opinion: 40, roster: [{ id: 'spk', name: 'Speaker', alive: true }], pantryKcal: 9000, x: 4, y: 4 }];
    const link = { id: 'link_arrears', primary: 'haven', subordinate: 'vtest', status: 'active', trust: 30, tributeKcalPerWeek: 2000,
      tributePaidWeek: -1, arrears: 1300, history: [], day: 10, pendingDemand: null, theirSpeaker: { id: 'spk', name: 'Speaker' } };
    G.hierarchyState = () => [link];
    G._linkedVillageWeek = () => {};
    G.callInArrears(link.id);
    G.state.scholar.day = 14;
    G.mshipState().lastLinkWeek = -99;
    G.linkTick();
    honest('tribute grain', /^Tribute grain from /, 2000, 14 + 21);
    honest('back-paid tribute', /^Back-paid tribute from /, 1300, 14 + 21);
  }

  T.done();
})().catch(e => { console.error(e); process.exit(1); });
