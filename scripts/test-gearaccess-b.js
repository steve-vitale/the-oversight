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

// ---- Lever staged proof (encounter gear, geared scholar WITH party) ----
// Scholar equipped phase_blade (melee) + crude_bow (ranged); pack spares:
// searcaster (best ranged upgrade — kept), hardlight_knife + starfall_bow
// (true spares — deposited + distributed). Party villagers in average
// encounter kit (hide/leather + ordinary weapons). GEARACCESS off: spares
// stay in scholar pack. On: spares move to armory and out to villagers
// same gear pass; scholar keeps equipped + best upgrade.
(async function () {
  const { loadGame, setupGame, quietLog } = require('./sim-harness');
  const { Game, loadFails } = await loadGame({ seed: 7, mode: 'gearaccess-b-unit' });
  if (loadFails && loadFails.length) { console.log('FAIL module load: ' + loadFails.join('; ')); process.exitCode = 1; return; }
  await quietLog(async () => { await setupGame(Game); });
  const roster = (Game.state.village.roster || []).filter(id => id !== Game.villagerId);
  assert(roster.length >= 2, 'need party villagers'); n++;
  const party = roster.slice(0, 2).map(id => Game.getPerson(id));
  function stage() {
    const sch = Game.state.scholar;
    sch.equipped = { melee: { itemId: 'phase_blade', name: 'Phase blade' },
      ranged: { itemId: 'crude_bow', name: 'Crude bow' } };
    sch.inventory = [{ itemId: 'searcaster', name: 'Searcaster', units: 1 },
      { itemId: 'hardlight_knife', name: 'Hardlight knife', units: 1 },
      { itemId: 'starfall_bow', name: 'Starfall bow', units: 1 }];
    party[0].items = [{ itemId: 'hatchet', units: 1 }, { itemId: 'hide_armor', units: 1 }];
    party[0].equipped = { melee: { itemId: 'hatchet' }, torso: { itemId: 'hide_armor' } };
    party[0].stashed = [];
    party[1].items = [{ itemId: 'stone_knife', units: 1 }, { itemId: 'leather_jacket', units: 1 }];
    party[1].equipped = { melee: { itemId: 'stone_knife' }, torso: { itemId: 'leather_jacket' } };
    party[1].stashed = [];
    const st = Game.stashState(); st.weapons = [];
    Game.state.village.gearAccessFires = 0;
  }
  const packIds = () => Game.state.scholar.inventory.map(i => i.itemId || i.id);
  const heldIds = p => (p.items || []).map(i => (typeof i === 'string' ? i : i.itemId || i.id));
  // Off-mode identity: nothing moves.
  delete process.env.GEARACCESS;
  stage();
  await quietLog(async () => { Game.villagerGearDay(); });
  deep(packIds().sort(), ['hardlight_knife', 'searcaster', 'starfall_bow'], 'off: scholar spares stay in pack');
  eq(Game.state.village.gearAccessFires, 0, 'off: lever never fires');
  // On-mode: spares deposit + distribute; scholar keeps kit + upgrade.
  process.env.GEARACCESS = '1';
  stage();
  await quietLog(async () => { Game.villagerGearDay(); });
  delete process.env.GEARACCESS;
  deep(packIds(), ['searcaster'], 'on: scholar keeps best ranged upgrade, spares deposited');
  eq(Game.state.scholar.equipped.melee.itemId, 'phase_blade', 'on: scholar equipped melee untouched');
  eq(Game.state.village.gearAccessFires, 2, 'on: two spare deposits fired');
  const partyHeld = roster.flatMap(id => heldIds(Game.getPerson(id) || {}));
  assert(partyHeld.includes('hardlight_knife') && partyHeld.includes('starfall_bow'),
    'on: deposited spares reached party villagers same pass: ' + partyHeld.join(',')); n++;
  const partyEq = roster.map(id => Object.values((Game.getPerson(id) || {}).equipped || {}).map(e => e && e.itemId));
  assert(JSON.stringify(partyEq).includes('hardlight_knife') || JSON.stringify(partyEq).includes('starfall_bow'),
    'on: a party villager equips a deposited tier weapon: ' + JSON.stringify(partyEq)); n++;
  console.log('test-gearaccess-b: ' + n + ' checks PASS');
})().catch(e => { console.error(e.stack); process.exitCode = 1; });
