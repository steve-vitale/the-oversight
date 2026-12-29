#!/usr/bin/env node
'use strict';
// C30 (world lane, 2026-12-28): every region names its own fauna.
// Eleven regions had none, so Game.regionAnimalPool() answered null for them
// ("every animal": deer from Virginia in the Andes) and regionFish() fell back
// to the creek chub and bluegill. Each now lists real regional species at the
// playable minimums of docs/WORLD-REGIONS.md section 8 (6 game, 2 fish, 1
// predator), whatever its status. The control is the region as it was: with
// no fauna block the pool is null and the fish are Virginia's.
const path = require('path'), assert = require('assert/strict');
const root = path.resolve(process.argv[2] || path.join(__dirname, '..', '..'));
const { loadGame } = require(path.join(root, 'scripts/sim-harness'));
let checks = 0;
function check(name, value) { assert(value, name); checks++; console.log('PASS ' + name); }
const WATER = new Set(['creek', 'wetland']);
const C30 = ['mesoamerica_caribbean', 'sa_andes', 'sa_pampas_patagonia', 'eu_mediterranean', 'eurasia_taiga',
  'mena_desert', 'africa_congo', 'africa_southern', 'central_asia_highlands', 'southeast_asia', 'oceania'];

(async () => {
  const { Game: G, loadFails } = await loadGame({ seed: 30030 });
  check('modules load', loadFails.length === 0);
  const animals = new Map(G.data.animals.map(a => [a.id, a]));
  const regions = G.data.regions.regions || G.data.regions;
  const byId = new Map(regions.map(r => [r.id, r]));
  const eastern = new Set((byId.get('na_eastern_woodlands').fauna || {}).animals || []);
  const realRegion = G.activeRegion;

  for (const rid of C30) {
    const r = byId.get(rid);
    check(rid + ' exists', !!r);
    const fa = r.fauna || {};
    const ids = [...(fa.animals || []), ...(fa.fish || []), ...(fa.predators || [])];
    check(rid + ' names fauna', (fa.animals || []).length > 0);
    check(rid + ' every animal is in animals.json', ids.every(id => animals.has(id)));
    const fish = (fa.fish || []);
    const game = (fa.animals || []).filter(id => !fish.includes(id));
    check(rid + ' has >= 6 game animals', game.length >= 6);
    check(rid + ' has >= 2 fish living in water', fish.length >= 2 && fish.every(id => animals.get(id).waterAffinity === 'in' && (animals.get(id).biomes || []).some(b => WATER.has(b))));
    check(rid + ' has an apex predator that lives there', (fa.predators || []).length >= 1 && fa.predators.every(id => (fa.animals || []).includes(id)));
    check(rid + ' is not the eastern woodlands again (>= 3 game animals of its own)', game.filter(id => !eastern.has(id)).length >= 3);
    check(rid + ' says where its species come from', typeof fa._note === 'string' && fa._note.length > 40);
    check(rid + ' density is positive', fa.density > 0);

    // Through the game's own readers, with this region active.
    G.activeRegion = () => r;
    const pool = G.regionAnimalPool();
    check(rid + ' regionAnimalPool is its own list, not every animal', pool && pool.size === new Set(fa.animals).size && [...pool].every(id => fa.animals.includes(id)));
    check(rid + ' regionFish is its own water', JSON.stringify(G.regionFish()) === JSON.stringify(fish));
    check(rid + ' isRegionPredator names its apex, not the black bear', G.isRegionPredator(fa.predators[0]) && (fa.predators.includes('black_bear') || !G.isRegionPredator('black_bear')));

    // Control: the same region with no fauna block reads as it did before C30.
    const bare = Object.assign({}, r); delete bare.fauna;
    G.activeRegion = () => bare;
    check(rid + ' control: without fauna the pool is every animal', G.regionAnimalPool() === null);
    check(rid + ' control: without fauna the fish are Virginia\'s', JSON.stringify(G.regionFish()) === JSON.stringify(['creek_chub', 'bluegill']));
  }
  G.activeRegion = realRegion;

  // New species are whole entries: the fields the hunt, the codex and the cue
  // readers use (the shape of the species already there).
  const need = ['id', 'name', 'activity', 'behavior', 'biomes', 'calories', 'difficulty', 'method', 'description', 'unknown', 'huntText', 'killText', 'tell', 'knowledgeLevels'];
  const used = new Set(C30.flatMap(rid => { const f = byId.get(rid).fauna; return [...f.animals, ...f.fish]; }));
  for (const id of used) {
    const a = animals.get(id);
    check(id + ' has every field the hunt and codex read', need.every(k => a[k] != null) && Object.keys(a.knowledgeLevels).length === 4 && a.calories > 0 && a.method.length > 0);
  }
  console.log(`\n${checks} passed`);
})().catch(e => { console.error('FAIL', e.message); process.exit(1); });
