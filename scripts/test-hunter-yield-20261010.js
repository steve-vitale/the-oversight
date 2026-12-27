#!/usr/bin/env node
// Hunter adversarial 2026-10-10: MEAT-YIELD ENERGY PRINTING + tackle honesty.
// BREAK 1 (exploit): hunt.meat_yield / fishing.yield multiply the carcass
//   GROSS at the kill/catch. Field Dressing L3 (1.3^3=2.197) x Clean Kill
//   (x1.5) = 3.3x an animal's chemical energy — a 20,000-kcal deer becomes
//   a 65,910-kcal carcass, cleaning to 26,364 kcal. The cards promise "less
//   waste" and "full yield" — both capped at the gross. Same class as the
//   pemmican printer (fixed 2026-10-09): energy is never created.
//   Fishing: tidecaller (x1.5) x fishing L3 skill (x1.45) = 2.18x a bluegill's
//   150-kcal chemical energy; the hand line adds x1.3 tackle inflation.
// BREAK 2 (honesty): setNet pushes uses:12 while the DEPLETION comment (and
//   the 2026-10-10 backfill) promise 16 catches.
// BREAK 3 (softlock): setTrap('snare') via snare_wire crashes with TypeError
//   when scholar.tools is undefined (fresh game, wire found not crafted) —
//   the wire is consumed, the trap lands, but the filter line throws before
//   the time cost, so the action dies mid-verb.
// BREAK 4 (honesty): the Butcher's Friend relic card promises "Carcass
//   utilization +15%" but the enhancement is missing from RELIC_MOD_MAP —
//   dead at runtime, the card lies.
// FIX: species-honest gross at the kill/catch; skill becomes waste reduction
//   at the cleaning (butcherYieldFrac, capped 0.95); net uses 16; tools
//   guard; butchers_friend wired to hunt.meat_yield.
// Run: node scripts/test-hunter-yield-20261010.js [SEED]
'use strict';
const K = require('./godpath/lib');
let Game;

let pass = 0, fail = 0;
const failures = [];
function ok(cond, name, detail) {
  if (cond) { pass++; }
  else { fail++; failures.push(name + (detail ? ' — ' + detail : '')); }
  console.log((cond ? '  ok  ' : '  FAIL') + ' ' + name + (detail && !cond ? ' — ' + detail : ''));
}

const SEED = parseInt(process.env.SEED || process.argv[2] || '0xB0A910', 16);
const said = [];


function withForcedRandom(value, fn) {
  const real = Math.random;
  Math.random = () => value;
  try { return fn(); } finally { Math.random = real; }
}

(async () => {
  Game = await K.load({ seed: SEED });
  Game.debugRegion = 'na_eastern_woodlands';
  Game.say = (m) => { said.push(String(m)); };
  Game.genRoster('Columbus, Ohio');
  Game.newGame('Columbus, Ohio', null, Game.generatedRoster[0].id);
  Game.depart();
  const S = () => Game.state.scholar;
  const deer = Game.data.animals.find(a => a.id === 'white_tailed_deer');
  const bluegill = Game.data.animals.find(a => a.id === 'bluegill');

  // max-hunter build: Field Dressing L3, Clean Kill synergy, Butcher's Friend relic
  S().abilities = [{ id: 'field_dressing', level: 3 }];
  S().synergies = ['clean_kill']; S().activeSynergies = ['clean_kill'];
  S().inventory.push({ name: 'Test Cleaver', bonded: true, enhancements: ['butchers_friend'] });

  console.log('\n[exploit] trap-catch carcass keeps the species gross');
  {
    // plant a pit trap directly (bypass time), force the catch roll
    const t = Game.playerTile();
    t.traps = [{ recipeId: 'pit_trap', mx: 4, my: 4, setDay: S().day, uses: 4 }];
    t.wildlife = { white_tailed_deer: 3 };
    t.trapShy = {};
    const before = S().inventory.length;
    // The forced 0 would also make the neighbour theft certain (fieldStores.js);
    // this measures the carcass, so theft is off for the check.
    const restoreTheft = K.noSnareTheft(Game);
    K.ripeTraps(Game); // its nights have come (no catch roll since 2026-12-27)
    withForcedRandom(0, () => Game.checkTraps());
    restoreTheft();
    // A deer is more than a pack holds beside its load: it lies at the trap,
    // or goes to the counter on Haven's own ground, which is where this
    // fixture stands (killCarry.js, 2026-12-25). Measure it where it is.
    const box = [S().inventory.slice(before), Game.prepStash(), ...(Game.state.corpses || []).map(c => c.items || [])]
      .find(b => b.some(i => i.foodState === 'carcass')) || [];
    const carcass = box.find(i => i.foodState === 'carcass');
    ok(!!carcass, 'forced trap catch yields a carcass');
    ok(carcass && carcass.hiddenKcal === deer.calories,
      'carcass gross is the species gross (' + deer.calories + '), not skill-inflated',
      carcass ? 'hiddenKcal=' + carcass.hiddenKcal : 'no carcass');
    // end-to-end: clean it, total food can never exceed the gross
    S().inventory.push({ itemId: 'stone_knife', name: 'Stone knife' });
    try { Game.learnTechnique('clean', 'trial'); Game.learnTechnique('clean', 'trial'); } catch (e) {}
    const idx = box.indexOf(carcass);
    Game.cleanCarcass(idx, box, { blade: true });
    const meat = box.filter(i => i.foodKind === 'meat' && i.foodState === 'cleaned');
    const total = meat.reduce((n, i) => n + (i.kcalEach || 0) * (i.units || 1), 0);
    ok(total <= deer.calories, 'cleaned total never exceeds the animal\'s chemical energy', 'total=' + total);
    const yfrac = typeof Game.butcherYieldFrac === 'function' ? Game.butcherYieldFrac('trapped') : 0.40;
    ok(typeof Game.butcherYieldFrac === 'function', 'butcherYieldFrac exists (skill as waste reduction, capped)');
    ok(yfrac <= 0.95 + 1e-9, 'butcher yield capped at 0.95 (full yield, not phantom)', 'yfrac=' + yfrac);
    ok(yfrac > 0.40, 'master skill still earns: yield above the 0.40 baseline', 'yfrac=' + yfrac);
    ok(total === Math.round(deer.calories * yfrac) || Math.abs(total - deer.calories * yfrac) < 600,
      'cleaned total matches the honest yield fraction', 'total=' + total + ' yfrac=' + yfrac);
  }

  console.log('\n[exploit] fishing keeps species gross too');
  {
    S().activeSynergies = (S().activeSynergies || []).concat(['tidecaller']);
    Game.state.codex.skills = Object.assign({}, Game.state.codex.skills, { fishing: { level: 3 } });
    const t = Game.playerTile();
    t.type = 'creek';
    t.wildlife = { bluegill: 5, creek_chub: 5 };
    S().inventory.push({ itemId: 'fishing_line', name: 'Fishing line' });
    // The pack and the counter: a full pack sends a catch to the counter here.
    const caught = () => S().inventory.concat(Game.prepStash()).filter(i => i.foodState === 'carcass');
    const before = new Set(caught());
    withForcedRandom(0, () => Game.fish());
    const catches = caught().filter(i => !before.has(i));

    ok(catches.length >= 1, 'forced line catch yields a carcass');
    const bad = catches.filter(c => (c.hiddenKcal || 0) > 200);
    ok(bad.length === 0, 'no catch exceeds its species gross (no tackle/skill inflation)',
      bad.length ? 'hiddenKcal=' + bad.map(c => c.hiddenKcal).join(',') : '');
  }

  console.log('\n[regional ecology] a forced roll cannot conjure non-native stock');
  {
    ok(Game.state.region === 'na_eastern_woodlands', 'species fixture landed in the eastern woodlands');
    const t = Game.playerTile();
    t.wildlife = { rohu: 5 }; // South Asian stock is not woodland fish.
    ok(!Game.regionFish().includes('rohu'), 'control species is outside the regional fish pool');
    const lying = () => S().inventory.concat(Game.prepStash()).filter(i => i.foodState === 'carcass').length;
    const before = lying();
    withForcedRandom(0, () => Game.fish());
    ok(lying() === before,
      'forced roll yields no fish outside the regional pool');
    ok(t.wildlife.rohu === 5, 'non-native stock remains untouched');
  }

  console.log('\n[honesty] net durability matches the promised 16 catches');
  {
    const t = Game.playerTile();
    t.type = 'creek';
    t.nets = [];
    S().inventory.push({ itemId: 'gill_net', name: 'Gill net' });
    Game.setNet();
    ok(t.nets.length === 1 && t.nets[0].uses === 16, 'fresh gill net has 16 uses',
      t.nets.length ? 'uses=' + t.nets[0].uses : 'no net set');
  }

  console.log('\n[softlock] snare-wire trap set with no tools array');
  {
    delete S().tools; // fresh game: wire found, never crafted
    S().inventory.push({ itemId: 'snare_wire', name: 'Snare wire', units: 1 });
    // Snares are set in the wild only (Steve, STEVE-ANSWERS.md: "Seems like
    // snares should be wilderness only"; f2144e399e wraps setTrap).
    const t = K.standWild(Game);
    const nTraps = (t.traps || []).length;
    let threw = null;
    try { Game.setTrap('snare'); } catch (e) { threw = e; }
    ok(!threw, 'setTrap via wire does not throw when scholar.tools is undefined', threw ? threw.message : '');
    ok((t.traps || []).length === nTraps + 1, 'the improvised snare lands on the tile');
  }

  console.log('\n[honesty] Butcher\'s Friend relic is live');
  {
    // isolate the relic: strip abilities/synergies, the +15% must come from the card alone
    const keepAb = S().abilities, keepSy = S().activeSynergies;
    S().abilities = []; S().activeSynergies = [];
    const y = Game.modTarget('hunt.meat_yield', 1);
    S().abilities = keepAb; S().activeSynergies = keepSy;
    ok(Math.abs(y - 1.15) < 1e-9, 'butchers_friend +15% reaches the yield pipeline (card is not dead)', 'yield=' + y);
  }

  console.log('\n' + pass + ' passed, ' + fail + ' failed');
  if (failures.length) { console.log('FAILURES:\n - ' + failures.join('\n - ')); process.exit(1); }
})();
