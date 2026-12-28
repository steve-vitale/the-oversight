#!/usr/bin/env node
// TEST: Ability Action Execution Engine (Steve 2026-10-07)
// Verifies Game.useAbility() dispatches data-driven actions,
// pays costs, validates context, and never runs silent.

const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');

// Minimal harness: load abilities.json, stub Game, load abilityActions.js.
// Always test the candidate on disk. Reading HEAD silently omitted uncommitted
// action definitions and made a pre-commit green weaker than a post-commit run.
const abilitiesJson = fs.readFileSync(path.join(ROOT, 'src/data/abilities.json'), 'utf8');
const abilities = JSON.parse(abilitiesJson);
const absList = Array.isArray(abilities) ? abilities : abilities.abilities;

// Stub Game object with minimal interface.
let sayLog = [];
const Game = {
  data: { abilities: absList },
  state: {
    scholar: { kcal: 2000, health: 100, abilities: [], actionClock: 0, dayTicks: 0 },
    codex: {},
    village: {}
  },
  tbfight: null,
  dayPart: 1,
  say: function (msg) { sayLog.push(msg); },
  hasAbility: function (id) {
    return this.state.scholar.abilities.some(a => (a.id || a) === id);
  },
  abilityLevel: function (id) { return this.hasAbility(id) ? 1 : 0; },
  hasSynergy: function () { return false; },
  inCombat: function () { return !!(this.tbfight && !this.tbfight.over); },
  tbFighter: function () { return null; },
  tbPatternKnown: function () { return false; },
  tickAction: function (n) {
    this.state.scholar.actionClock += n;
    this.state.scholar.dayTicks += n;
  },
  spendCombatAction: function (kind) {
    const p = this.tbFighter('p');
    if (p) p.acted = true;
  },
  noteAbilityUse: function () {},
  maxHealth: function () { return 100; },
  _stanceHint: function () { return 'something violent'; },
  tbEnd: function () {}
};

// Set up Scattering global and load the module.
global.window = undefined;
const _g = { Scattering: { Game: Game } };
// Simulate the IIFE loading
const src = fs.readFileSync(path.join(ROOT, 'src/js/abilityActions.js'), 'utf8');
// Extract and eval in a context where _g is available
const fn = new Function('_g', 'global', 'window', src);
try {
  // The module uses (typeof window !== 'undefined' ? window : global)
  // We need to make it work in Node.
  const moduleSrc = src.replace(
    '})(typeof window !== \'undefined\' ? window : global);',
    '})(_g);'
  );
  const fn2 = new Function('_g', moduleSrc);
  fn2(_g);
} catch (e) {
  console.log('Module load error:', e.message);
  process.exit(1);
}

let pass = 0, fail = 0;
function check(name, cond, detail) {
  if (cond) { pass++; console.log('  PASS ' + name); }
  else { fail++; console.log('  FAIL ' + name + (detail ? ' — ' + detail : '')); }
}

console.log('Ability Action Execution Engine:');

// Give the scholar some abilities for testing.
Game.state.scholar.abilities = [
  { id: 'game_sense' },
  { id: 'patient_aim' },
  { id: 'stalk' },
  { id: 'trade_of_blows' }
];

// 1. useAbility exists
check('useAbility defined', typeof Game.useAbility === 'function');

// 2. abilityActionDef lookup
var def = Game.abilityActionDef('patient_aim', 'take_aim');
check('abilityActionDef finds action', def && def.action.id === 'take_aim', JSON.stringify(def));

// 3. Unknown action → false + say
sayLog = [];
var r = Game.useAbility('patient_aim', 'nonexistent', null);
check('unknown action returns false', r === false);
check('unknown action says something', sayLog.length > 0, 'sayLog empty');

// 4. Missing ability → false + say
sayLog = [];
r = Game.useAbility('pyrokinesis', 'coax_flame', null);
check('missing ability returns false', r === false);
check('missing ability says something', sayLog.length > 0);

// 5. Combat action out of combat → blocked with explanation
sayLog = [];
r = Game.useAbility('patient_aim', 'take_aim', null);
check('combat action blocked out of combat', r === false);
check('blocked with explanation', sayLog.length > 0 && /combat/i.test(sayLog[0]), sayLog[0]);

// 6. Explore action works out of combat (read_sign costs time_min: 15)
// Sense review 2026-12-17 #14 ("If you don't know, it doesn't show."):
// Read Sign is only offered with an animal to read, so one stands two
// squares off.
Game.state.scholar.animal = { id: 'deer', mx: (Game.state.scholar.mx | 0) + 2, my: Game.state.scholar.my | 0, aware: 0, stamina: 3, pstate: 'graze', wild: true };
sayLog = [];
var clockBefore = Game.state.scholar.actionClock;
r = Game.useAbility('game_sense', 'read_sign', null);
check('explore action succeeds', r === true);
check('explore action narrates', sayLog.length > 0, 'silent!');
check('time cost paid', Game.state.scholar.actionClock > clockBefore, 'clock=' + Game.state.scholar.actionClock);

// 7. Combat action works in combat
Game.tbfight = { id: 'test-fight-1', over: false, fighters: [] };
sayLog = [];
r = Game.useAbility('patient_aim', 'take_aim', null);
check('combat action succeeds in combat', r === true);
check('combat action narrates', sayLog.length > 0);
check('aimBonus flag set', Game.state.scholar.aimBonus && Game.state.scholar.aimBonus.mult === 2.5, JSON.stringify(Game.state.scholar.aimBonus));

// 8. Cost validation: insufficient kcal blocks
Game.tbfight = null; // back out of combat
Game.state.scholar.kcal = 5; // very low
// Changed on purpose (Steve 2026-12-28: "Free for everyone. Only abilities
// eat."): Lay in Wait is a human skill and no longer costs food, so the
// hungry refusal is shown on an ability (molt's shed skin, 100 kcal).
Game.state.scholar.abilities.push({ id: 'molt' });
sayLog = [];
r = Game.useAbility('molt', 'shed_skin', null); // costs 100 kcal
check('insufficient kcal blocks', r === false);
check('blocked with kcal explanation', sayLog.length > 0 && /kcal|energy/i.test(sayLog[0]), sayLog[0]);
Game.state.scholar.abilities.push({ id: 'ambush' });
sayLog = [];
r = Game.useAbility('ambush', 'lay_wait', null);
check('a human skill is not blocked hungry (Lay in Wait)', r !== false && Game.state.scholar.kcal === 5, sayLog[0]);
Game.state.scholar.kcal = 2000; // restore

// 9. activatableAbilities is data-driven
var acts = Game.activatableAbilities();
check('activatableAbilities returns array', Array.isArray(acts));
var dataDriven = acts.filter(a => a.actionId); // data-driven have actionId
check('data-driven actions present', dataDriven.length > 0, 'found ' + dataDriven.length);
// In non-combat, should not include combat actions
var combatActs = acts.filter(a => a.context === 'combat');
check('no combat actions out of combat', combatActs.length === 0, 'found ' + combatActs.length);

// 10. In combat, combat actions appear
Game.tbfight = { id: 'test-fight-2', over: false, fighters: [] };
acts = Game.activatableAbilities();
var combatActsIn = acts.filter(a => a.context === 'combat' && a.actionId);
check('combat actions appear in combat', combatActsIn.length > 0, 'found ' + combatActsIn.length);
Game.tbfight = null;

// GOD-PATH (2026-10-14, design change): the subclass abilities' generic
// data verbs (`do`) register from src/js/godpath.js onto the same impl table.
try {
  const _prevS = globalThis.Scattering, _prevI = globalThis.AbilityActionImpls, _prevP = globalThis.AbilityActionPrechecks;
  globalThis.Scattering = _g.Scattering;
  globalThis.AbilityActionImpls = _g.AbilityActionImpls;
  globalThis.AbilityActionPrechecks = _g.AbilityActionPrechecks;
  // Both modules supply real registrations beyond the base action engine.
  // Garden execution itself is covered by the shared-harness cultivation test.
  for (const file of ['gardenCultivation.js', 'godpath.js']) {
    new Function(fs.readFileSync(path.join(ROOT, 'src/js', file), 'utf8'))();
  }
  globalThis.Scattering = _prevS; globalThis.AbilityActionImpls = _prevI; globalThis.AbilityActionPrechecks = _prevP;
} catch (e) { console.log('godpath.js load failed: ' + e.message); }
// 11. Every candidate action has a real registered implementation.
var allAbs = Game.data.abilities;
var missing = [];
var impls = _g.AbilityActionImpls || {};
for (var i = 0; i < allAbs.length; i++) {
  var ab = allAbs[i];
  if (!ab.actions) continue;
  for (var j = 0; j < ab.actions.length; j++) {
    var key = ab.id + '.' + ab.actions[j].id;
    if (typeof impls[key] !== 'function') {
      missing.push(key);
    }
  }
}
check('all actions have implementations', missing.length === 0, 'missing: ' + missing.join(', '));

// 12. useAbility never silent on success
Game.state.scholar.abilities.push({ id: 'tracker' });
sayLog = [];
r = Game.useAbility('tracker', 'track', null);
check('successful action narrates', sayLog.length > 0, 'SILENT — this is a bug');

// 13. One combat turn, one turn-cost action: after acting, it is refused
// and nothing is paid; the same action with the turn unspent goes through.
{
  const prevFighter = Game.tbFighter, prevFight = Game.tbfight;
  const me = { key: 'p', acted: true };
  Game.tbfight = { id: 'test-fight-acted', over: false, fighters: [] };
  Game.tbFighter = function (k) { return k === 'p' ? me : null; };
  Game.state.scholar.aimBonus = null;
  sayLog = [];
  r = Game.useAbility('patient_aim', 'take_aim', null);
  check('turn-cost action refused after acting', r === false);
  check('refusal says the turn is spent', sayLog.some(m => /already acted/i.test(m)), JSON.stringify(sayLog));
  check('refused action has no effect', !Game.state.scholar.aimBonus, JSON.stringify(Game.state.scholar.aimBonus));
  me.acted = false;
  sayLog = [];
  r = Game.useAbility('patient_aim', 'take_aim', null);
  check('control: unspent turn lets it act', r === true, JSON.stringify(sayLog));
  check('control: acting spends the turn', me.acted === true);
  Game.tbFighter = prevFighter; Game.tbfight = prevFight;
}

console.log('\n' + pass + ' passed, ' + fail + ' failed');
process.exit(fail > 0 ? 1 : 0);
