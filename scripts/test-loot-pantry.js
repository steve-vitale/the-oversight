#!/usr/bin/env node
// Who gets the loot (ledger C9, src/js/lootClaims.js). Steve 2026-12-15:
// "Yes some loot items should refill, others are first come first serve is
// my instinct but might need to be simulated."
// Proves on the real engine (shared harness):
// - the rules in force are early-variety.json "loot" (the panel's result);
// - first come: another haven takes a cache before you; its food goes to
//   their pantry, never into thin air; arriving there, you learn it was
//   taken, with whose tracks; control: with a take rate of 0, it waits;
// - refill: a spot taken long enough ago comes back, the same authored
//   reward (the landmark reopens);
// - one of ours away gets there first: the find is their haul, the keeper's
//   share into their own store (foodStore.js), the rest to the pantry, never
//   both;
// - a building's rooms picked over by someone else: searching them finds
//   nothing, and says so.
// Usage: node scripts/test-loot-pantry.js [seed]
'use strict';
const path = require('path');
const { loadGame, setupGame, quietLog } = require(path.join(__dirname, 'sim-harness.js'));

let pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; console.log('ok - ' + name); }
  else { fail++; console.log('FAIL - ' + name + (extra ? ' :: ' + extra : '')); }
}
function withRandom(v, fn) { const r = Math.random; Math.random = () => v; try { return fn(); } finally { Math.random = r; } }

(async () => {
  const seed = Number(process.argv[2]) || 7;
  const { Game: G } = await loadGame({ seed, narration: true });
  await quietLog(() => setupGame(G, 'Columbus, Ohio'));
  const said = () => (G.log || []).slice(-3).map(l => (l && l.text) || String(l)).join(' / ');
  const data = (G.data.earlyVariety || {}).loot;
  ok('the loot rules come from early-variety.json "loot"', !!data && !!data.classes && ['rooms', 'caches', 'hoard'].every(k => ['first', 'refill'].includes((data.classes[k] || {}).mode)), JSON.stringify(data));
  const R = G.lootRules().classes;
  ok('the rules in force are the data\'s', ['rooms', 'caches', 'hoard'].every(k => R[k].mode === data.classes[k].mode));

  const pois = G.ensureLandmarks();
  let cache = pois.find(p => p.kind === 'cache');
  if (!cache) {
    // This world placed none: a cache on wild ground, as ensureLandmarks places one.
    const t = (G.map.tiles || []).flatMap((row, y) => row.map((c, x) => ({ x, y, c }))).find(q => q.c && !/haven|village|ruin|building|street|plaza/.test(q.c.type) && Math.abs(q.x - 4) + Math.abs(q.y - 4) >= 2 && !pois.some(p => p.x === q.x && p.y === q.y));
    cache = { id: 'lm_test_cache', kind: 'cache', x: t.x, y: t.y };
    pois.push(cache);
  }
  ok('the world has a cache', !!cache);
  const ov = (G.state.otherVillages || [])[0];
  for (const o of G.state.otherVillages) { o.x = 999; o.y = 999; }
  ov.x = cache.x; ov.y = cache.y + 1;
  G.state.village.away = {};
  const setMode = (cls, mode, extra) => { G.data.earlyVariety.loot = JSON.parse(JSON.stringify(data)); G.data.earlyVariety.loot.classes[cls] = Object.assign({}, G.data.earlyVariety.loot.classes[cls], { mode }, extra || {}); };

  // Control first: a take rate of 0 and the cache waits.
  setMode('caches', 'first', { takeRate: 0 });
  await quietLog(() => withRandom(0.0001, () => G.lootDaily()));
  ok('control: nobody else out there (take rate 0), the cache waits', !cache.done && !cache.takenBy);

  setMode('caches', 'first', { takeRate: 0.9 });
  const pk0 = ov.pantryKcal || 0;
  await quietLog(() => withRandom(0.0001, () => G.lootDaily()));
  ok('first come: the haven next to it takes the cache', cache.done && cache.takenBy && cache.takenBy.village === ov.id, JSON.stringify(cache.takenBy));
  // The cache's food is tins and jerky now (items a pack can hold), so what it
  // is worth is the loose food plus those items, read from items.json.
  const rw = (G._lmKind('cache') || {}).reward || {};
  const food = (rw.food || 0) + (rw.items || []).reduce((n, id) => { const it = G.data.items.find(i => i.id === id) || {}; return n + (it.edible ? it.kcalEach || 0 : 0); }, 0);
  ok('its food goes to their pantry', (ov.pantryKcal || 0) - pk0 === food && food > 0, JSON.stringify({ pk0, pk: ov.pantryKcal, food }));
  ok('it is on the ledger', G.lootLedger().taken.some(t => t.id === cache.id && t.by === ov.id));
  G.map.px = cache.x; G.map.py = cache.y;
  await quietLog(() => G.landmarkArrive(cache.x, cache.y));
  ok('arriving, you learn someone got there first, and whose tracks', /Someone got here first/.test(said()) && /tracks/.test(said()), said());
  const inv0 = G.state.scholar.inventory.length;
  const act = (G.landmarkHereActions() || []).find(c => c.id === 'search' && c.ok !== false);
  ok('a taken cache offers nothing to search', !act && G.state.scholar.inventory.length === inv0);

  // Refill: the same spot, long enough after, comes back.
  setMode('caches', 'refill', { refillDays: 10 });
  cache.doneDay = G.state.scholar.day - 10;
  await quietLog(() => G.lootDaily());
  ok('refill: a cache taken refillDays ago is there again', !cache.done && !cache.takenBy && (cache.refills || 0) === 1);
  ok('the refill is on the ledger', G.lootLedger().refilled.some(r => r.id === cache.id));
  cache.doneDay = G.state.scholar.day; cache.done = true;
  await quietLog(() => G.lootDaily());
  ok('control: one taken today is not', cache.done);

  // One of ours, out working, gets there first (C9 with foodStore.js, one
  // store per keeper): the find is a haul they carry home, split by who they
  // are; the keeper's share goes into their own store, the rest to Haven's
  // pantry, and nothing is counted in both.
  const ours = (G.state.village.roster || []).find(id => id && id !== G.villagerId && G.getPerson(id));
  const person = G.getPerson(ours);
  setMode('caches', 'first', { takeRate: 0.9 });
  const others = G.state.otherVillages;
  const takeOurs = async (sharing, temperament) => {
    person.personality = Object.assign({}, person.personality, { sharing, temperament });
    cache.done = false; delete cache.takenBy; delete cache.takenTold;
    const v = G.state.village;
    // Their errand took them to the cache (w5 2026-12-17: the search adds
    // up by the walk from where the errand is, no roll).
    v.away = { [ours]: { task: 'forage', since: G.state.scholar.day, nx: cache.x, ny: cache.y } };
    v.ownRemainder = v.ownRemainder || {}; v.ownRemainder[ours] = 0;
    const pk = G.pantryKcal(), os = G.ownStoreKcal(ours);
    G.state.otherVillages = []; // no other haven near enough: only ours can be first
    try { await quietLog(() => withRandom(0.0001, () => G.lootDaily())); } finally { G.state.otherVillages = others; }
    v.away = {};
    return { by: cache.takenBy, pantry: G.pantryKcal() - pk, store: G.ownStoreKcal(ours) - os, rem: v.ownRemainder[ours] || 0 };
  };
  const h = await takeOurs('hoarder', 'sardonic');
  const own = G.keepSplit(person, 1, food).own;
  ok('one of ours gets there first', !!h.by && h.by.vid === ours, JSON.stringify(h.by));
  ok('a hoarder keeps their share in their own store (dried, whole units)', h.store > 0 && own > food / 2, JSON.stringify({ h, own, food }));
  ok('the rest goes to Haven\'s pantry', Math.abs(h.pantry - (food - own)) <= 1, JSON.stringify({ h, own, food }));
  ok('nothing counted twice: pantry + kept (before drying) is the find', Math.abs(h.pantry + h.store / 0.8 + h.rem - food) <= 1 && h.pantry < food, JSON.stringify({ h, food }));
  const g = await takeOurs('generous', 'warm');
  ok('a generous one brings it all to the pantry, keeping none', !!g.by && g.by.vid === ours && g.store === 0 && Math.abs(g.pantry - food) <= 1, JSON.stringify({ g, food }));

  // Rooms someone else went through.
  let ruin = null;
  const tiles = G.map.tiles;
  for (let y = 0; y < tiles.length && !ruin; y++) for (let x = 0; x < tiles[y].length && !ruin; x++) if (/ruin|building/.test(tiles[y][x].type)) ruin = { x, y };
  if (!ruin) ok('rooms (skipped: no ruin on this map)', true);
  else {
    setMode('rooms', 'first', { takeRate: 0.9 });
    ov.x = ruin.x; ov.y = ruin.y;
    const L = G.lootLedger();
    delete L.roomTaken[ruin.x + ',' + ruin.y];
    await quietLog(() => withRandom(0.0001, () => G.lootDaily()));
    ok('first come: a building\'s rooms are picked over by the haven beside it', !!L.roomTaken[ruin.x + ',' + ruin.y]);
    G.map.px = ruin.x; G.map.py = ruin.y;
    const n0 = G.state.scholar.inventory.length;
    await quietLog(() => withRandom(0.0001, () => G.searchRoom(1, 1)));
    ok('searching them finds nothing, and says someone was there before you', G.state.scholar.inventory.length === n0 && /Someone has been through these rooms before you/.test(said()), said());
  }

  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
