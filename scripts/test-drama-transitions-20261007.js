// Drama C2 proof: life, death, and transition moments (Steve 2026-10-07).
// Verifies Game.drama wiring for: player death, mantle transfer/new life,
// ability level-up, synergy pre-reveal shimmer, village birth, village death
// — plus the pre-System gate and integration scaling.
// Usage: node scripts/test-drama-transitions-20261007.js [SEED]
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');

// Shared kit (triage 2026-12-23): the game loads through sim-harness in
// index.html order with its seeded RNG. The old hand-written src list
// missed food.js (kcalCap), so gainAbilityXP threw before its levelUp
// drama and section 3 failed for a reason that is not the game's.
const { loadGame, setupGame, mulberry32 } = require('./sim-harness');
const SEED = parseInt(process.env.SEED || process.argv[2] || '20261007', 10);

let pass = 0, fail = 0;
function ok(name, cond, detail) {
  if (cond) { pass++; }
  else { fail++; console.log('FAIL ' + name + (detail ? ' -- ' + detail : '')); }
}

// --- minimal DOM stub for Drama methods ---
function fakeEl() {
  return {
    style: { setProperty() {} }, innerHTML: '',
    classList: { add() {}, remove() {}, toggle() {} },
    appendChild() {}, remove() {},
    querySelector: () => null,
    querySelectorAll: () => [],
    getBoundingClientRect: () => ({ left: 0, top: 0, width: 40, height: 40 }),
    offsetWidth: 100,
  };
}
global.document = {
  createElement: () => fakeEl(),
  querySelector: () => null,
  querySelectorAll: () => [],
  getElementById: () => null,
  contains: () => false,
  head: { appendChild() {} },
  body: fakeEl(),
};
global.getComputedStyle = () => ({ position: 'static' });
global.requestAnimationFrame = (fn) => setTimeout(fn, 0);

let Game, Drama;
const dramaCalls = [];
const callsOf = (kind) => dramaCalls.filter(c => c.kind === kind);
const clearCalls = () => { dramaCalls.length = 0; };
const methodSpies = {};

async function main() {
  // The harness skips DOM-only drama.js; this proof needs the real one,
  // so it is eval'd after the game loads (Game.drama reads
  // Scattering.Drama at call time).
  ({ Game } = await loadGame({ seed: SEED, narration: true }));
  eval(fs.readFileSync(path.join(ROOT, 'src/js/drama.js'), 'utf8'));
  Drama = globalThis.Scattering.Drama;
  console.log('== drama-transitions C2 proof, seed ' + SEED + ' ==');

// --- record Game.drama calls AND Drama method invocations ---
const origDrama = Game.drama;
Game.drama = function (kind, ...args) {
  dramaCalls.push({ kind, args });
  return origDrama.call(this, kind, ...args);
};

// spy on the 6 Drama methods to prove dispatch + integration injection
['playerDeath', 'newLife', 'abilityLevelUp', 'synergyShimmer', 'villageDeath'].forEach(m => {
  methodSpies[m] = { calls: [] };
  const orig = Drama[m];
  ok('Drama.' + m + ' exists', typeof orig === 'function');
  Drama[m] = function (...args) {
    methodSpies[m].calls.push(args);
    return orig.apply(this, args);
  };
});

  await setupGame(Game, 'Columbus, Ohio');
  const s = Game.state.scholar;
  s.mx = 4; s.my = 4;

  // === 1. DAY-7 GATE: all 6 kinds blocked pre-arrival ===
  Game.state.systemArrived = false;
  clearCalls();
  Game.drama('playerDeath', 4, 4, 'Test', 'testing');
  Game.drama('newLife', 'Test');
  Game.drama('levelUp', 4, 4, 'Test', 2);
  Game.drama('synergyShimmer');
  Game.drama('villageDeath', 'Elder', 'old age');
  const preCalls = Object.values(methodSpies).reduce((n, sp) => n + sp.calls.length, 0);
  ok('day-7 gate blocks all 6 C2 kinds pre-arrival', preCalls === 0, 'fired=' + preCalls);

  // === 2. DISPATCH: all 6 kinds route post-arrival with integration appended ===
  Game.state.systemArrived = true;
  Object.values(methodSpies).forEach(sp => sp.calls.length = 0);
  Game.drama('playerDeath', 4, 4, 'Test', 'testing');
  Game.drama('newLife', 'Test');
  Game.drama('levelUp', 4, 4, 'Test', 2);
  Game.drama('synergyShimmer');
  Game.drama('villageDeath', 'Elder', 'old age');
  ['playerDeath', 'newLife', 'abilityLevelUp', 'synergyShimmer', 'villageDeath'].forEach(m => {
    ok(m + ' dispatched post-arrival', methodSpies[m].calls.length === 1, 'calls=' + methodSpies[m].calls.length);
    const integ = methodSpies[m].calls[0] && methodSpies[m].calls[0][methodSpies[m].calls[0].length - 1];
    ok(m + ' got integration appended', typeof integ === 'number', 'integ=' + integ);
  });

  // === 3. ABILITY LEVEL-UP: gainAbilityXP fires levelUp drama ===
  clearCalls();
  Object.values(methodSpies).forEach(sp => sp.calls.length = 0);
  // A real gift whose second depth gives something. This used a made-up id
  // ('forager', no card) until 2026-12-25; since growth is felt (w6), a depth
  // that changes nothing is not cheered, and a gift with no card gives nothing.
  const cards = Game.data.abilities || [];
  const deepen = id => {
    clearCalls();
    s.abilities = s.abilities || [];
    let ab = s.abilities.find(a => a.id === id);
    if (!ab) { ab = { id, name: cards.find(c => c.id === id).name }; s.abilities.push(ab); }
    ab.level = 1; ab.xp = 9; // need 10 at L1
    Game.gainAbilityXP(id, 1);
    return ab;
  };
  ok('steady_hands is a real gift whose second depth gives something', cards.some(c => c.id === 'steady_hands') && Game.giftDepthGives('steady_hands', 2) === true);
  ok('steady_hands reached its second depth', deepen('steady_hands').level === 2);
  ok('level-up fired levelUp drama', callsOf('levelUp').length >= 1,
    'kinds: ' + dramaCalls.map(c => c.kind).join(','));
  if (callsOf('levelUp').length) {
    // Growth is felt, not named (2026-12-24): the burst is given a place and no words.
    ok('levelUp carries a place, and no name or level', callsOf('levelUp')[0].args.length === 2 && callsOf('levelUp')[0].args.every(a => typeof a === 'number'), JSON.stringify(callsOf('levelUp')[0].args));
  }
  // The opposite: a real gift deepens, but that depth changes nothing it does.
  const still = cards.find(c => c.lane === 'magic' && !Game.giftDepthGives(c.id, 2));
  ok('there is a real gift whose second depth gives nothing', !!still);
  if (still) {
    ok(still.id + ' reached its second depth', deepen(still.id).level === 2);
    ok('a depth that gives nothing is not cheered', callsOf('levelUp').length === 0, still.id + ' kinds: ' + dramaCalls.map(c => c.kind).join(','));
  }

  // === 4. SYNERGY SHIMMER: 2nd tease fires pre-reveal ===
  clearCalls();
  Object.values(methodSpies).forEach(sp => sp.calls.length = 0);
  const fakeSyn = { id: 'test_syn', discovery_method: { tease1: 't1', tease2: 't2', hint: 'the hint' } };
  s.synergyAttempts = s.synergyAttempts || {};
  try { Game.synergyTease(fakeSyn, 1); } catch (e) {}
  ok('tease 1 does NOT fire shimmer', callsOf('synergyShimmer').length === 0);
  try { Game.synergyTease(fakeSyn, 2); } catch (e) { console.log('synergyTease threw: ' + e.message); }
  ok('tease 2 fires synergyShimmer', callsOf('synergyShimmer').length === 1,
    'kinds: ' + dramaCalls.map(c => c.kind).join(','));

  // === 5. NO BIRTHS (DESIGN CHANGE ON PURPOSE, Steve 2026-11-20: "there
  // never should have been a baby system."): simVillageDay never fires a
  // birth, even with every roll forced. The roster setup below is kept for
  // section 6. ===
  clearCalls();
  Object.values(methodSpies).forEach(sp => sp.calls.length = 0);
  const v = Game.state.village;
  v.day = 300;
  v.x = 4; v.y = 4; // haven sits at world center (simVillageDay reads village.x/y)
  v.roster = v.roster || [];
  const mk = (id, age) => ({ id, name: 'Test ' + id, age, alive: true, partner: id + '_p', children: [] });
  v.roster.push(mk('p1', 25), mk('p1_p', 24), mk('p2', 28), mk('p2_p', 27));
  v.population = (v.population || 0) + 4;
  v.news = [];
  const rosterBefore = v.roster.length;
  Math.random = () => 0.0001;
  const origGen = Game.genNameForOrigin;
  Game.genNameForOrigin = () => ({ name: 'Nobody New' });
  try { Game.simVillageDay(v); } catch (e) { console.log('simVillageDay threw: ' + e.message); }
  Game.genNameForOrigin = origGen;
  Math.random = mulberry32(SEED + 999);
  ok('no birth, even with every roll forced', v.roster.length <= rosterBefore && !v.roster.some(p => p && p.age < 1) && typeof Drama.villageBirth === 'undefined',
    'roster ' + rosterBefore + ' -> ' + v.roster.length);

  // === 6. VILLAGE DEATH: simVillageDay fires villageDeath ===
  // UPDATED ON PURPOSE (world P2, 2026-12-29): the old-age roll is gone
  // (Haven's people do not die of their years in a run, nor do theirs) and
  // a foreign person dies when their body gives out (foreignDies). The
  // claim is the same: a death in a lived village day fires the beat, with
  // its cause. A bare day costs 4 health; this elder has 4 left. It is
  // lived at a neighbour Haven knows (a foreign fire: its people's bodies).
  clearCalls();
  Object.values(methodSpies).forEach(sp => sp.calls.length = 0);
  const ov6 = (Game.state.otherVillages || [])[0];
  Game._villageEnsure(ov6);
  ov6.generated = true;
  ov6.roster.push({ id: 'elder1', name: 'Elder Test', age: 80, alive: true, partner: null, children: [], health: 4 });
  ov6.population = Math.max(ov6.population | 0, 8);
  ov6.pantryKcal = 0;
  const ftc0 = Game.foodTripCatch;
  Game.foodTripCatch = () => ({ kcal: 0, kind: 'greens', role: 'gather', what: null, at: null, bare: true });
  try { Game.simVillageDay(ov6); } catch (e) { console.log('simVillageDay threw: ' + e.message); }
  Game.foodTripCatch = ftc0;
  Math.random = mulberry32(SEED + 1000);
  ok('a hunger death fired villageDeath drama', callsOf('villageDeath').length >= 1,
    'kinds: ' + dramaCalls.map(c => c.kind).join(','));
  if (callsOf('villageDeath').length) {
    ok('villageDeath carried cause', callsOf('villageDeath')[0].args[1] === 'hunger',
      JSON.stringify(callsOf('villageDeath')[0].args));
  }

  // === 7. PLAYER DEATH (ledger): full mantle flow fires playerDeath + newLife ===
  clearCalls();
  ok('full game loaded (progState, endingFrame, npcIds are real)',
    ['progState', 'endingFrame', 'npcIds'].every(k => typeof Game[k] === 'function'));
  Object.values(methodSpies).forEach(sp => sp.calls.length = 0);
  Game.state.systemArrived = true;
  // ensure candidates exist for the successor
  const before = callsOf('playerDeath').length;
  try { Game.playerDeath('testing the drama'); } catch (e) { console.log('playerDeath threw: ' + e.message); }
  ok('playerDeath fired playerDeath drama', callsOf('playerDeath').length > before,
    'kinds: ' + dramaCalls.map(c => c.kind).join(','));
  // if a successor was found, newLife should also fire
  const newLifeFired = callsOf('newLife').length >= 1;
  ok('mantle transfer fired newLife drama (if successor existed)', newLifeFired || Game.villageLost,
    'newLife=' + callsOf('newLife').length + ' villageLost=' + !!Game.villageLost);

  // === 8. NO-CRASH: all 6 Drama methods run clean with stub DOM ===
  let crashed = null;
  try {
    Drama.playerDeath(4, 4, 'T', 'c', 2);
    Drama.newLife('T', 2);
    Drama.abilityLevelUp(4, 4, 'A', 2, 2);
    Drama.synergyShimmer(2);
    Drama.villageDeath('E', 'old age', 2);
  } catch (e) { crashed = e.message; }
  ok('all 5 Drama methods run without crashing', crashed === null, crashed);

  console.log(`\n${pass} passed, ${fail} failed (seed ${SEED})`);
  process.exit(fail ? 1 : 0);
}

main().catch(e => { console.error('FATAL', e); process.exit(1); });
