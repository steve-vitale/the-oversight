#!/usr/bin/env node
// Snares, stashes and theft in the play loop (ledger C8, src/js/fieldStores.js).
// Steve 2026-12-15: "Seems like snares should be wilderness only and they
// should be marked in the map. Anyone's snares, including other havens.
// Stealing is an event that can occur. Stashes should still exist, again."
// Proves on the real engine (shared harness):
// - a snare cannot be set at Haven (the place offers none, setTrap refuses
//   in the game's voice); on wild ground the place offers it and it is set;
// - a known recipe and the materials in the pack make and set one there;
// - your snare's catch near a neighbour's fire can be stolen: the food goes
//   to their pantry and the dawn line says so; with no neighbour near, the
//   catch is yours (the control);
// - the other havens keep their own lines; one is marked on the map only
//   after you stood on its ground; its catch can be taken (an event);
// - a stash buried on wild ground is found and dug up there.
// - a villager who becomes the bearer carries their own kept food (foodStore.js)
//   in the pack; their Haven store closes (one store per keeper).
// Usage: node scripts/test-snare-theft.js [seed]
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
  const s = G.state.scholar, tiles = G.map.tiles;
  const said = () => (G.log || []).slice(-3).map(l => (l && l.text) || String(l)).join(' / ');

  // 1. Haven is not the wild.
  s.tools = [{ recipeId: 'snare', uses: 10, name: 'Snare' }];
  const hv = G.state.village;
  G.map.px = hv.px ?? 4; G.map.py = hv.py ?? 4;
  ok('Haven is not wild ground', !G.isWildTile(G.map.px, G.map.py));
  ok('at Haven the place offers no snare', !(G.fieldStoreActions() || []).some(a => /^set:/.test(a.id)));
  const r0 = await quietLog(() => G.setTrap('snare'));
  ok('setTrap refuses at Haven, said in the game\'s voice', !r0 && !((G.tileAt(G.map.px, G.map.py).traps || []).length) && /snare|wild|open/i.test(said()), said());

  // A wild tile with rabbits, away from every village.
  let wild = null;
  for (let y = 0; y < tiles.length && !wild; y++) for (let x = 0; x < tiles[y].length && !wild; x++) {
    if (G.isWildTile(x, y) && !/creek|wetland|pond/.test(tiles[y][x].type)) wild = { x, y };
  }
  ok('the map has wild ground', !!wild);
  G.map.px = wild.x; G.map.py = wild.y;
  const set = (G.fieldStoreActions() || []).find(a => a.id === 'set:snare');
  ok('on wild ground the place offers "Set a snare"', !!set, JSON.stringify(G.fieldStoreActions()));
  const r1 = await quietLog(() => G.fieldStoreDo('set:snare'));
  const t = G.tileAt(wild.x, wild.y);
  ok('the snare is set there', r1.ok && (t.traps || []).some(tr => tr.recipeId === 'snare' && !tr.owner));
  ok('your snare is marked on the map', (G.snaresOnMap() || []).some(m => m.mine && !m.stash && m.x === wild.x && m.y === wild.y));

  // 2. Make one from the pack: a recipe you know and its materials.
  s.tools = [];
  G.state.codex.recipes = G.state.codex.recipes || {};
  G.state.codex.recipes.snare = { level: 3 };
  s.inventory.push({ name: 'Vine', material: 'vine', units: 1, kg: 0.1 }, { name: 'Stick', material: 'stick', units: 1, kg: 0.2 });
  const mk = (G.fieldStoreActions() || []).find(a => a.id === 'make:snare');
  ok('with the recipe and a vine and a stick, the place offers "Make and set a snare"', !!mk, JSON.stringify(G.fieldStoreActions().map(a => a.id)));
  const n0 = (t.traps || []).length;
  const r2 = await quietLog(() => withRandom(0.01, () => G.fieldStoreDo('make:snare')));
  ok('it is made and set (the game\'s own craft, then setTrap)', r2.ok && (t.traps || []).length === n0 + 1, said());

  // 3. Theft of your catch near a neighbour's fire, and the control.
  const ovs = G.state.otherVillages || [];
  ok('there are other havens', ovs.length > 0);
  const ov = ovs[0];
  const home = { x: ov.x, y: ov.y };
  // Causes, not a pinned draw (w5 2026-12-27): their fire is a tile off and
  // their own snare is on this ground, the haven is in famine, its walker is
  // bold and does not know you, and you woke somewhere else.
  Object.assign(ov, { famine: { day: s.day }, trust: 0, roster: [{ id: 'th1', name: 'Ada Bell', alive: true, temperament: 'hotheaded', personality: { temperament: 'hotheaded' } }] });
  const stood = { x: G.map.px, y: G.map.py };
  const dawn = async (near) => {
    G.map.px = wild.x ? 0 : 8; G.map.py = stood.y;
    for (const row of tiles) for (const q of row) q.traps = []; // nobody else's line crosses this ground
    t.traps = [{ recipeId: 'snare', mx: 4, my: 4, setDay: s.day - 1, uses: 10, near: 1 }]; // its nights have come
    if (near) t.traps.push({ recipeId: 'snare', owner: ov.id, mx: 6, my: 6, setDay: s.day, uses: 10 });
    t.trapShy = {};
    t.wildlife = { cottontail_rabbit: 5 };
    for (const o of ovs) { o.x = 999; o.y = 999; }
    if (near) { ov.x = wild.x + 1; ov.y = wild.y; }
    const pk0 = ov.pantryKcal || 0, inv0 = s.inventory.length, L0 = G.snareLedger().stolenFromUs;
    await quietLog(() => withRandom(0.01, () => G.checkTraps()));
    return { pk: (ov.pantryKcal || 0) - pk0, inv: s.inventory.length - inv0, stolen: G.snareLedger().stolenFromUs - L0, line: said() };
  };
  const stolen = await dawn(true);
  ok('near a neighbour\'s fire the catch is stolen: their pantry gains it, your pack does not', stolen.stolen === 1 && stolen.pk > 0 && stolen.inv === 0, JSON.stringify(stolen));
  ok('the dawn line says it was emptied before you came', /emptied it before you came/.test(stolen.line), stolen.line);
  const kept = await dawn(false);
  ok('control: with no neighbour near, the catch is yours', kept.stolen === 0 && kept.inv === 1 && kept.pk === 0, JSON.stringify(kept));
  G.map.px = stood.x; G.map.py = stood.y; ov.famine = null;
  for (const o of ovs) { o.x = home.x; o.y = home.y; }
  ov.x = home.x; ov.y = home.y;

  // 4. The other havens' lines (none left from the dawns above, set for fires that have moved).
  for (const row of tiles) for (const q of row) q.traps = [];
  for (const o of ovs) { o.x = 999; o.y = 999; }
  ov.x = wild.x; ov.y = wild.y + 1; // its fire beside the wild tile
  // They set on the wild ground near the fire with the most to take, no roll
  // (w5 2026-12-27; it was a spot drawn at random).
  const R = Math.random; let k = 0;
  Math.random = () => { k++; return R(); };
  try { for (let i = 0; i < 4; i++) await quietLog(() => G.havenSnareDaily()); } finally { Math.random = R; }
  ok('their line draws nothing', k === 0, String(k));
  const lines = []; for (const row of tiles) for (const q of row) if ((q.traps || []).length) lines.push(q.traps.length);
  ok('and no two traps are set on one ground', lines.length > 0 && lines.every(n => n === 1), JSON.stringify(lines));
  let theirs = null;
  for (let y = 0; y < tiles.length && !theirs; y++) for (let x = 0; x < tiles[y].length && !theirs; x++) {
    const tr = (tiles[y][x].traps || []).find(q => q.owner === ov.id);
    if (tr) theirs = { x, y, tr };
  }
  ok('another haven keeps snare lines near its fire', !!theirs);
  ok('their line is on wild ground', theirs && G.isWildTile(theirs.x, theirs.y));
  ok('unseen, their snare is not on your map', !(G.snaresOnMap() || []).some(m => !m.mine && m.x === theirs.x && m.y === theirs.y));
  G.map.px = theirs.x; G.map.py = theirs.y;
  for (const tr of (G.tileAt(theirs.x, theirs.y).traps || [])) if (tr.owner) tr.seen = true; // what travelTo marks on arrival
  ok('seen, their snare is marked, with whose it is', (G.snaresOnMap() || []).some(m => !m.mine && m.x === theirs.x && m.y === theirs.y && m.owner === ov.id));
  // A catch they fetch themselves is part of the day's food they already get
  // (game.js simVillageDay: ranging and traps), so their stores do not gain by
  // it (w5 2026-12-27, agent decision, the lead's; it was paid twice).
  theirs.tr.held = { id: 'cottontail_rabbit', kcal: 800, day: s.day - 1 };
  ov.pantryKcal = 5000; const took0 = G.snareLedger().theirs;
  await quietLog(() => withRandom(0.99, () => G.havenSnareDaily()));
  ok('their own catch is fetched, and their stores do not gain twice', !theirs.tr.held && G.snareLedger().theirs === took0 + 1 && ov.pantryKcal === 5000, JSON.stringify({ held: theirs.tr.held, k: ov.pantryKcal }));
  theirs.tr.held = { id: 'cottontail_rabbit', kcal: 800, day: s.day };
  const rob = (G.fieldStoreActions() || []).find(a => /^rob:/.test(a.id));
  ok('a held catch in their snare can be taken', !!rob);
  ov.trust = 30;
  const inv1 = s.inventory.length, tr0 = ov.trust;
  const r3 = await quietLog(() => withRandom(0.01, () => G.fieldStoreDo(rob.id)));
  ok('taking it puts the carcass in your pack, marked stolen', r3.ok && s.inventory.length === inv1 + 1 && s.inventory[s.inventory.length - 1].stolen === true);
  ok('seen taking it, their trust falls and the shared ground\'s tension rises', ov.trust < tr0 && (ov.commons || {}).tension > 0, JSON.stringify({ tr0, tr: ov.trust, c: ov.commons }));
  ok('their snare is empty after', !theirs.tr.held);
  ok('and they go without the meat that was on it, not the whole animal', ov.pantryKcal === 5000 - 800 * G.data.characterGen.workFood.hunt.meatShare, String(ov.pantryKcal));
  ov.x = home.x; ov.y = home.y;

  // 5. A stash on wild ground.
  G.map.px = wild.x; G.map.py = wild.y;
  s.inventory.push({ name: 'Hazelnuts', kcalEach: 100, units: 4, kg: 0.1, spoilDay: 9999 });
  const bury = (G.fieldStoreBuryOptions() || []).find(o => /Hazelnuts/.test(o.label));
  ok('the place offers to bury what you carry', !!bury && (G.fieldStoreActions() || []).some(a => a.id === 'bury'));
  const r4 = await quietLog(() => G.fieldStoreDo(bury.id));
  ok('the stash is buried', r4.ok && !s.inventory.some(i => i.name === 'Hazelnuts'));
  ok('your stash is marked on your map', (G.snaresOnMap() || []).some(m => m.stash && m.x === wild.x && m.y === wild.y));
  const dig = (G.fieldStoreActions() || []).find(a => /^dig:/.test(a.id));
  ok('standing on it, the place offers to dig it up', !!dig);
  const r5 = await quietLog(() => G.fieldStoreDo(dig.id));
  ok('dug up, it is back in the pack', r5.ok && s.inventory.some(i => i.name === 'Hazelnuts'));

  // One store per keeper (with foodStore.js): a villager who becomes the
  // bearer carries what they had put by; their Haven store closes, the
  // sub-unit rest goes to the pantry, and nothing is counted twice.
  const heir = (G.state.village.roster || []).find(id => id && id !== G.villagerId && G.getPerson(id));
  G.state.village.ownRemainder = {};
  const keptBack = G.ownStoreAdd(heir, 2050, G.catchKindNamed('meat'));
  const stored = G.ownStoreKcal(heir), rest = G.state.village.ownRemainder[heir] || 0;
  ok('the heir has food of their own put by at Haven', stored > 0 && keptBack === 0 && rest > 0, JSON.stringify({ stored, rest, keptBack }));
  const packOf = () => (s.inventory || []).filter(i => i.foodState === 'preserved' && /Dried meat/.test(i.name)).reduce((t, i) => t + (i.kcalEach || 0) * (i.units || 0), 0);
  const pack0 = packOf(), pk0s = G.pantryKcal();
  await quietLog(() => G.mantleBecome(G.villagerId, heir));
  ok('becoming the bearer, they carry it: the pack holds it whole', packOf() - pack0 === stored, JSON.stringify({ got: packOf() - pack0, stored }));
  ok('their Haven store is closed: no second store for one keeper', G.ownStoreKcal(heir) === 0 && !(G.state.village.ownStores || {})[heir]);
  ok('the rest not yet dried goes to the pantry, not into thin air', Math.abs(G.pantryKcal() - pk0s - rest) <= 1, JSON.stringify({ d: G.pantryKcal() - pk0s, rest }));

  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
