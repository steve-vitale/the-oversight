#!/usr/bin/env node
// test-hunger-share.js: a hungry Haven, and the people who kept food back
// (foodStore.js hungerShareTick; agent decision 2026-12-16, at the
// coordinator's direction, not Steve's words; Steve 2026-12-15: "To varying
// degree of selfishness depending on personality."). On the real engine:
// 1. With the stores merely low, a barely selfish keeper brings out what
//    they kept above a short reserve; a middling one holds on.
// 2. With the shelves nearly bare, the middling keeper gives too, keeping a
//    longer reserve; a selfish keeper still holds on.
// 3. On the night one more empty night would scatter Haven, the selfish
//    keeper gives part, and feeds a hungry resident they are bonded to first.
// 4. Kept items reach the pantry as they are: their kind and spoil day.
// 5. A hoarder bonded to no one, with the shelves nearly bare, may walk
//    away with their store (the leaving path); Haven's pantry is untouched.
// 6. The dead leave their kept food to Haven.
// 7. The share runs in the real evening (villageEats), before the
//    empty-pantry count.
// Each claim is broken by a mutant in scripts/mutants.json (food-share-*).
// Usage: node scripts/test-hunger-share.js [seed]
'use strict';
const path = require('path');
const { loadGame, setupGame, quietLog } = require(path.join(__dirname, 'sim-harness.js'));
let pass = 0, fail = 0;
const ok = (name, cond, extra) => { if (cond) { pass++; console.log('ok - ' + name); } else { fail++; console.log('FAIL - ' + name + (extra ? ' :: ' + extra : '')); } };

(async () => {
  const seed = Number(process.argv[2]) || 7;
  const { Game: G } = await loadGame({ seed });
  await quietLog(() => setupGame(G, 'Columbus, Ohio'));
  const v = G.state.village;
  const H = G.data.characterGen.sharingPot.hungerShare;
  ok('hunger-share data present', !!H && H.lowDays > 0);
  const ids = (v.roster || []).filter(id => id !== G.villagerId && G.getPerson(id) && !G.getPerson(id).dead);
  ok('four residents', ids.length >= 4, String(ids.length));
  const [a, b, c, d] = ids;
  const set = (id, sharing, temperament) => { const p = G.getPerson(id); p.personality = Object.assign({}, p.personality, { sharing, temperament }); p.kcalPerDay = 2000; };
  set(a, 'pragmatic', 'steady');   // keep 0.25: gives early
  set(b, 'strategic', 'steady');   // keep 0.35: gives once the shelves are nearly bare
  set(c, 'selfish', 'steady');     // keep 0.75: only on the scattering night
  set(d, 'generous', 'steady');    // keeps nothing; c's friend
  ok('selfishness by style', G.selfishness(a) === 0.25 && G.selfishness(b) === 0.35 && G.selfishness(c) === 0.75,
    [a, b, c].map(x => G.selfishness(x)).join(','));
  v.away = {}; v.ownStores = {}; v.ownRemainder = {};
  const meat = G.catchKindNamed('meat');
  const fill = () => { v.ownStores = {}; v.ownRemainder = {}; for (const id of [a, b, c]) G.ownStoreAdd(id, 10000, meat); };
  const pk = () => (v.pantry || []).reduce((t, i) => t + (i.kcalEach || 0) * (i.units || 0), 0);
  const setPantry = (k) => { v.pantry = []; if (k > 0) G.stockPantry(k, 'Stored food'); };
  v.eatHistory = [20000, 20000, 20000];
  v.hungryDays = 0;
  G.pairAffinity = (x, y) => ((x === c && y === d) || (x === d && y === c)) ? 40 : 0;
  const realRand = Math.random;

  // 1. Low (under lowDays, over emptyDays of what Haven eats).
  fill(); setPantry(30000);
  const store0 = { a: G.ownStoreKcal(a), b: G.ownStoreKcal(b), c: G.ownStoreKcal(c) };
  let r = G.hungerShareTick();
  ok('stores low reads level 1', r.level === 1, JSON.stringify(r));
  const resA = 4 * 0.25 * 2000;
  ok('the barely selfish keeper brings out all but a short reserve', Math.abs(G.ownStoreKcal(a) - resA) <= 160 && r.givers.some(g => g.id === a),
    JSON.stringify({ left: G.ownStoreKcal(a), resA, r }));
  ok('the middling and the selfish keepers hold on', G.ownStoreKcal(b) === store0.b && G.ownStoreKcal(c) === store0.c);
  ok('what was given is in the pantry', Math.abs(pk() - 30000 - r.toPantry) < 1 && r.toPantry > 0, JSON.stringify({ pk: pk(), r }));

  // 2. Nearly bare (under emptyDays).
  fill(); setPantry(4000);
  r = G.hungerShareTick();
  ok('nearly bare reads level 2', r.level === 2, JSON.stringify(r));
  const resB = 4 * 0.35 * 2000;
  ok('the middling keeper gives now, keeping a longer reserve', Math.abs(G.ownStoreKcal(b) - resB) <= 160 && r.givers.some(g => g.id === b),
    JSON.stringify({ left: G.ownStoreKcal(b), resB }));
  ok('the selfish keeper still holds on', G.ownStoreKcal(c) === store0.c, String(G.ownStoreKcal(c)));

  // 3. The scattering night: empty pantry, one more empty night ends Haven.
  fill(); setPantry(0);
  v.hungryDays = (G.famineGraceDays ? G.famineGraceDays() : 3) - 1;
  G.npcNeeds(d).hunger = 80;
  const cBefore = G.ownStoreKcal(c);
  r = G.hungerShareTick();
  ok('the scattering night reads level 3', r.level === 3, JSON.stringify(r));
  const spareC = (cBefore - 4 * 0.75 * 2000) * 0.5;
  const cGave = cBefore - G.ownStoreKcal(c);
  ok('the selfish keeper gives part, not all', cGave > 0 && Math.abs(cGave - spareC) <= 400 && G.ownStoreKcal(c) > 4 * 0.75 * 2000,
    JSON.stringify({ cBefore, left: G.ownStoreKcal(c), spareC }));
  ok('and feeds the bonded friend first', r.toFriends > 0 && G.npcNeeds(d).hunger < 80, JSON.stringify({ r, hunger: G.npcNeeds(d).hunger }));

  // 4. Items keep their kind and their keeping.
  const given = (v.pantry || []).filter(i => i.name === 'Dried meat');
  ok('kept items reach the pantry as dried meat with a spoil day', given.length > 0 && given.every(i => i.foodKind === 'meat' && i.foodState === 'preserved' && i.spoilDay > 0),
    JSON.stringify(v.pantry));
  v.hungryDays = 0;

  // 5. A hoarder bonded to no one may walk away with what they kept.
  set(c, 'hoarder', 'steady');
  G.pairAffinity = () => 0;
  fill(); setPantry(2000);
  Math.random = () => 0;
  const before = { roster: v.roster.length, pantry: pk(), kept: G.ownStoreKcal(c) };
  try { r = G.hungerShareTick(); } finally { Math.random = realRand; }
  ok('an unbonded hoarder slips away from a nearly bare Haven', r.slipped === 1 && v.roster.indexOf(c) < 0, JSON.stringify(r));
  ok('and takes the store; Haven gets none of it', !(v.ownStores || {})[c] && pk() - before.pantry === r.toPantry && !r.givers.some(g => g.id === c),
    JSON.stringify({ before, after: pk(), r }));
  // A bonded hoarder stays.
  set(b, 'hoarder', 'steady');
  G.pairAffinity = (x, y) => (x === b || y === b) ? 40 : 0;
  fill(); setPantry(2000);
  Math.random = () => 0;
  try { r = G.hungerShareTick(); } finally { Math.random = realRand; }
  ok('a hoarder bonded to someone stays', r.slipped === 0 && v.roster.indexOf(b) >= 0, JSON.stringify(r));

  // 6. The dead leave their kept food to Haven.
  // DESIGN CHANGE 2026-12-18 (w12, proposal part C, darkPulls.js): on the
  // night of a death a hungry resident may take what the dead kept before
  // Haven brings it in, unless something holds them back. This case is the
  // homecoming itself, so the people at home are steady and loved the dead
  // (a bond is the brake); the take is test-dark-pulls.js's. The assertion
  // is unchanged.
  fill(); setPantry(0);
  const keptA = G.ownStoreKcal(a);
  const tempers = {};
  for (const id of v.roster) {
    if (id === a || id === G.villagerId) continue;
    G.bondAdd(id, a, 6, 'test'); v.bonds[G.bondKey(id, a)].v = 80;
    const p = G.getPerson(id); if (p) { tempers[id] = p.personality; p.personality = Object.assign({}, p.personality, { temperament: 'steady' }); }
  }
  G.removeVillager(a, 'killed');
  for (const id of Object.keys(tempers)) G.getPerson(id).personality = tempers[id];
  ok('a dead keeper\'s store comes home to the pantry', Math.abs(pk() - keptA) < 1 && !(v.ownStores || {})[a], JSON.stringify({ keptA, pk: pk() }));

  // 7. Wired into the real evening: villageEats runs the share before the
  //    empty-pantry count, so a keeper's store keeps the shelves from bare.
  set(b, 'fair', 'steady');
  v.ownStores = {}; v.ownRemainder = {};
  G.ownStoreAdd(b, 10000, meat);
  setPantry(600);
  v.hungryDays = 0; v.eatHistory = [20000, 20000, 20000];
  const bKept = G.ownStoreKcal(b);
  await quietLog(() => G.villageEats());
  ok('the real evening meal runs the share before the empty-pantry count',
    G.ownStoreKcal(b) < bKept && (v.hungryDays || 0) === 0 && (v.pantryKcal || 0) > 0,
    JSON.stringify({ bKept, left: G.ownStoreKcal(b), hungryDays: v.hungryDays, pantry: v.pantryKcal }));

  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
