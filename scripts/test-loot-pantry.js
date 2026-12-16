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
  const food = ((G._lmKind('cache') || {}).reward || {}).food || 0;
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
