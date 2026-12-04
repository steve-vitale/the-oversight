// test-gearaccess-b.js — proof for arm sim-gearaccess-b instruments
// (census recorder: grant/take wraps, holder snapshot, source
// taxonomy) + lever staged proof (added with the lever; encounter
// gear: geared scholar WITH party, never fresh solo).
// Run: node scripts/test-gearaccess-b.js
'use strict';
const assert = require('assert');
const driver = require('./gearaccess-field-driver-b');

let n = 0;
const eq = (a, b, m) => { assert.strictEqual(a, b, m); n++; };
const deep = (a, b, m) => { assert.deepStrictEqual(a, b, m); n++; };

const ITEMS = [
  { id: 'phase_blade', class: 'weapon', tier: 3, lootTier: 3, origin: 'alien', weapon: { bonus: 60, type: 'melee', range: 1 } },
  { id: 'searcaster', class: 'weapon', tier: 4, lootTier: 4, origin: 'alien', weapon: { bonus: 120, type: 'ranged', range: 8, ammo: 'fusion_cell' } },
  { id: 'hatchet', class: 'weapon', weapon: { bonus: 15, type: 'melee', range: 1 } },
  { id: 'alien_helm', class: 'armor', lootTier: 3, origin: 'alien', armor: { protection: 20 } },
];
function fakeGame() {
  const person = { id: 'v1', name: 'Emma', items: [], stashed: ['searcaster'],
    equipped: { melee: { itemId: 'hatchet' } } };
  const corpse = { id: 'c1', kind: 'monster', items: [{ itemId: 'phase_blade', units: 1 }] };
  const G = {
    data: { items: ITEMS },
    villagerId: 'scholar-vid',
    state: { scholar: { day: 50, inventory: [{ itemId: 'phase_blade' }, { itemId: 'searcaster' }],
        equipped: { melee: { itemId: 'phase_blade' } } },
      village: { roster: ['scholar-vid', 'v1'] }, corpses: [corpse] },
    getPerson: id => (id === 'v1' ? person : null),
    displayName: id => (id === 'v1' ? 'Emma' : 'Someone'),
    firstRef: id => (id === 'v1' ? 'Emma' : 'Someone'),
    stashState: () => ({ weapons: [{ itemId: 'hatchet' }] }),
    corpses: () => [corpse],
    alienLootGrant: (itemId, to) => { if (to && to.items) to.items.push({ itemId }); return { def: { id: itemId } }; },
    villagerKillLoot: () => 'searcaster',
    apGrantItem: itemId => ({ itemId }),
    maybeGrantCapstoneItem: () => {},
    corpseTakeItem: () => ({ itemId: 'phase_blade' }),
    fieldFight: () => ({ outcome: 'vFlee', rounds: 3 }),
    _person: person, _corpse: corpse,
  };
  return G;
}

// Snapshot: scholar spare = searcaster (phase_blade equipped);
// Emma stash searcaster, eqTier 1; corpse phase_blade.
{
  const G = fakeGame();
  const snap = driver.gearHolderSnapshot(G);
  deep(snap.scholarSpare, ['searcaster'], 'scholar spare is unequipped tier weapon');
  eq(snap.holders.length, 1, 'one villager holder');
  deep(snap.holders[0].stash, ['searcaster'], 'stash tier weapon seen');
  eq(snap.holders[0].eqTier, 1, 'equipped tier 1 despite stash gun');
  deep(snap.corpse, ['phase_blade'], 'corpse tier weapon seen');
  deep(snap.armory, [], 'armory ordinary weapon not tracked');
}
// Recorder wraps: destinations + tracked filter.
{
  const G = fakeGame();
  const L = { gearGrants: [], gearTakes: [], gearFightEntry: [] };
  const errors = [];
  driver.installGearRecorder(G, L, errors);
  G.alienLootGrant('phase_blade', G._corpse);          // corpse
  G.alienLootGrant('searcaster', G._person);           // villager
  G.alienLootGrant('alien_helm', null);                // scholar, non-weapon tracked
  G.alienLootGrant('hatchet', null);                   // tier1: not tracked
  G.villagerKillLoot('v1', { id: 'audit', wave: 4 });  // villager-kill
  G.apGrantItem('phase_blade');                        // scholar
  G.corpseTakeItem('c1', 0);                           // take
  eq(errors.length, 0, 'no recorder errors: ' + errors.join(';'));
  eq(L.gearGrants.length, 5, 'five tracked grants (hatchet filtered)');
  eq(L.gearGrants[0].dest, 'corpse', 'corpse dest');
  eq(L.gearGrants[1].dest, 'villager', 'person dest via items duck-type');
  eq(L.gearGrants[1].name, 'Emma', 'holder named');
  eq(L.gearGrants[2].weapon, false, 'armor grant weapon=false');
  eq(L.gearGrants[3].source, 'villager-kill', 'villager kill source');
  eq(L.gearGrants[4].dest, 'scholar', 'apGrant dest scholar');
  eq(L.gearTakes.length, 1, 'one tracked take');
  eq(L.gearTakes[0].itemId, 'phase_blade', 'take item');
}
// Source taxonomy.
eq(driver.gearSourceOf('at Game._cxItemPrize (contests.js:1)'), 'contest', 'contest source');
eq(driver.gearSourceOf('at Game.tbKillRewards (game.js:1)'), 'kill-corpse', 'kill source');
eq(driver.gearSourceOf('at Game._showVillagerEnd (contests.js:1)'), 'broadcast-villager', 'show villager source');
eq(driver.gearSourceOf('at somethingElse (x.js:1)'), 'other', 'other source');
// Tier-weapon predicate: lootTier-only weapons count (apex shape).
eq(driver.gearIsTierWeapon({ weapon: { bonus: 95 }, lootTier: 4 }), true, 'lootTier weapon counts');
eq(driver.gearIsTierWeapon({ weapon: { bonus: 15 } }), false, 'ordinary weapon excluded');
eq(driver.gearIsTierWeapon({ armor: { protection: 30 }, lootTier: 4 }), false, 'armor not weapon');

console.log('test-gearaccess-b: ' + n + ' checks PASS');
