#!/usr/bin/env node
// test-pantry-pieces.js: bulk food that reaches Haven's pantry arrives in
// 500-kcal pieces (game.js depositPantryPieces), as tribute grain already
// does (hierarchy.js), never as one indivisible slab. A slab is eaten whole
// by the first villager (pantryDraw: no fractionating, Steve 2026-10-08), so
// an 8,000-kcal granary draw fed one person and left the rest hungry on a
// "fed" day. Sites: the league granary draw, a route tariff, raid spoils,
// plunder, a favor repaid, a succession tribute. Each keeps its name, its
// spoil day and its exact calories (the remainder a smaller piece), stacks
// into at most two pantry rows, and the drawn food feeds several people.
// Each part has a control (the slab it replaced).
// Usage: node scripts/test-pantry-pieces.js [seed]
'use strict';
const { loadGame, setupGame, quietLog } = require('./sim-harness.js');
const seed = Number(process.argv[2] || 9402);
let pass = 0, fail = 0;
const check = (name, ok, info) => { if (ok) pass++; else fail++; console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}${ok || info == null ? '' : ' — ' + info}`); };
(async () => {
  const { Game: G } = await loadGame({ seed });
  await quietLog(() => setupGame(G, 'Columbus, Ohio'));
  G.say = () => {};
  const v = () => G.state.village;
  const day = () => G.state.scholar.day;
  const rowsNamed = (re) => (v().pantry || []).filter(i => re.test(i.name || ''));
  const sum = (rows) => rows.reduce((t, i) => t + (i.kcalEach || 0) * (i.units || 1), 0);
  // in pieces: exact total, name, spoil day, every piece at most 500, at most 2 rows
  const pieces = (label, re, want, spoilDay, opts) => {
    const rows = rowsNamed(re);
    check(`${label}: ${want} kcal arrive exactly, remainder included`, sum(rows) === want, JSON.stringify(rows.map(i => [i.kcalEach, i.units])));
    check(`${label}: in pieces of at most 500 kcal`, rows.length > 0 && rows.every(i => i.kcalEach <= 500), JSON.stringify(rows.map(i => i.kcalEach)));
    check(`${label}: the pieces stack (at most 2 rows)`, rows.length <= 2, rows.length);
    check(`${label}: name and spoil day kept`, rows.every(i => re.test(i.name) && i.spoilDay === spoilDay), JSON.stringify(rows.map(i => [i.name, i.spoilDay])));
    if (!(opts && opts.skipKcal)) check(`${label}: pantryKcal agrees`, v().pantryKcal === sum(v().pantry || []), `${v().pantryKcal} vs ${sum(v().pantry || [])}`);
  };
  const ovs = (G.state.otherVillages || []).filter(o => o && !o.extinct);
  check('there are other villages', ovs.length >= 1, ovs.length);
  const ov = ovs[0];

  // 1. the league granary draw
  {
    v().pantry = [];
    G.state.leaguePoolKcal = 20000;
    const got = G.drawLeaguePool(8300);
    check('granary: the draw takes 8300 from the pool', got === 8300 && G.leaguePool() === 11700, `${got} / ${G.leaguePool()}`);
    pieces('granary', /^League granary draw$/, 8300, day() + 14);
    // the food feeds several people, not one
    const ids = (v().roster || []).filter(id => id !== G.villagerId && !(G.getPerson(id) || {}).dead).slice(0, 4);
    const keepRoster = v().roster.slice();
    v().roster = [G.villagerId].concat(ids).filter(Boolean);
    v().pantry = []; G.state.leaguePoolKcal = 8000; G.drawLeaguePool(8000);
    const ate = [];
    const vm = G.villagerMealDay;
    G.villagerMealDay = function (id) { const r = vm.apply(this, arguments); ate.push(r.ate); return r; };
    try { G.villageEats(); } finally { G.villagerMealDay = vm; }
    check('granary: the drawn 8000 kcal is shared, more than one villager eats', ate.filter(a => a > 0).length >= 2 && Math.max(...ate) < 8000, JSON.stringify(ate));
    // control: the slab it replaced is eaten whole by the first eater
    v().pantry = [{ name: 'League granary draw', kcalEach: 8000, units: 1, spoilDay: day() + 14 }];
    const ate2 = [];
    G.villagerMealDay = function (id) { const r = vm.apply(this, arguments); ate2.push(r.ate); return r; };
    try { G.villageEats(); } finally { G.villagerMealDay = vm; }
    check('control: one 8000-kcal slab feeds one villager and nobody else', ate2.filter(a => a > 0).length === 1 && ate2.some(a => a >= 8000), JSON.stringify(ate2));
    v().roster = keepRoster;
  }

  // 2. a route tariff
  {
    v().pantry = [{ name: 'Test beans', kcalEach: 500, units: 4, spoilDay: 9999, safe: true }];
    const link = { id: 'link_test', kind: 'trade', a: 'haven', b: ov.id, chartered: true, tariffRate: 1750, trust: 50, notes: [] };
    const base = sum(v().pantry);
    G.tradeTick(link);
    const rows = rowsNamed(/^Route tariff — /);
    const rate = sum(rows);
    check('tariff: a chartered route pays its tariff', rate >= 1750, rate);
    // The upkeep (_removePantryKcal) keeps v.pantryKcal true too (w12
    // 2026-12-23; it used to read 400 high after the route paid).
    pieces('tariff', /^Route tariff — /, rate, day() + 21);
    check('tariff: pantryKcal is not 400 high after the upkeep', v().pantryKcal === base + rate - 400, `${v().pantryKcal} vs ${base + rate - 400}`);
    check('tariff: the upkeep (400) still leaves, from the pantry', sum(v().pantry || []) === base + rate - 400, `${base} + ${rate} - 400 vs ${sum(v().pantry || [])}`);
  }

  // 3. raid spoils (the strike) and 4. plunder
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
    if (want.loot > 0) pieces('raid spoils', /^Raid spoils — /, want.loot, day() + 14);
    else check('raid spoils: this seed\'s strike carried something home', false, JSON.stringify(want));
    try { if (G.breakLink && G.linkWith && G.linkWith(tv.id)) G.breakLink(G.linkWith(tv.id).id, 'test'); } catch (e) { console.warn('breakLink', e && e.message); }
    reset();
    v().pantry = [];
    const ms = G.mshipState && G.mshipState(); if (ms && ms.woundedUntil) three.forEach(id => { delete ms.woundedUntil[id]; });
    G.state.pendingRaid = { target: tv.id, fighters: three.slice(), day: day() };
    const pl = await quietLog(() => G.roadsPlunder(G.state.pendingRaid));
    if (pl && pl.loot > 0) pieces('plunder', /^Plunder — /, pl.loot, day() + 14);
    else check('plunder: this seed\'s plunder carried something home', false, JSON.stringify(pl));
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
    pieces('favor repaid', /^Favor repaid — /, 1500, day() + 21);
    check('favor repaid: it came out of their stores', ov.pantryKcal === 3500, ov.pantryKcal);
  }

  // 6. a succession tribute (extort)
  {
    v().pantry = [];
    G._vaStartSuccession(ov, 'test');
    ov.pantryKcal = 1700;
    G.state.pendingSuccession = { villageId: ov.id, day: day() };
    const r = await quietLog(() => G.answerSuccession('extort'));
    const rows = rowsNamed(/^Tribute — /);
    if (rows.length) pieces('succession tribute', /^Tribute — /, 1700, day() + 14);
    else check('succession tribute: the extort answer was open on this seed', false, String(r));
  }

  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})();
