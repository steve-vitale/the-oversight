'use strict';
// coverage-surface.js is the guard for "bots use the whole game". Prove, on
// fixtures, that it counts what a policy deliberately does and nothing else,
// that unknown stays unknown, and (on a real seeded run, in child processes)
// that watching a run does not change it.
const path = require('path');
const { spawnSync } = require('child_process');

// ---- child mode: one real run, with or without the observer -------------
if (process.env.COVERAGE_TEST_CHILD) {
  (async () => {
    const { loadGame, setupGame, runDays } = require('../sim-harness');
    const { POLICY_REGISTRY } = require('../sweep-compare');
    const Cov = require('../coverage-surface');
    const { Game, manifest } = await loadGame({ seed: 4242, mode: 'coverage-test', fullTelemetry: false });
    await setupGame(Game);
    const base = POLICY_REGISTRY.capable;
    const policy = process.env.COVERAGE_TEST_CHILD === 'observed' ? Cov.withCoverage(base) : Object.assign({}, base);
    const res = await runDays(Game, policy, { days: 12, manifest, sampleEvery: 4 });
    const s = Game.state.scholar || {}, v = Game.state.village || {};
    const print = {
      day: s.day, kcal: Math.round(s.kcal || 0), health: Math.round(s.health || 0), bearer: Game.villagerId,
      roster: (v.roster || []).join(','), pantry: Math.round((v.pantry || []).reduce((t, i) => t + (i.kcalEach || 0) * (i.units || 1), 0)),
      inventory: (s.inventory || []).map(i => (i.itemId || i.name) + 'x' + (i.units || 1)).join('|'),
      trust: JSON.stringify(v.trust || {}), deliberate: res.pacing.totalDeliberate, driver: res.pacing.totalDriver, internal: res.pacing.totalInternal,
      nextRandom: Math.random(),
    };
    const cov = Cov.collectCoverage(Game);
    process.stdout.write('\nCOVERAGE_TEST_RESULT ' + JSON.stringify({ print, cov, saved: Object.keys(Game.state).indexOf('__coverage') >= 0 }) + '\n');
  })().catch(e => { console.error(e); process.exit(1); });
  return;
}

const K = require('./lib'), T = K.reporter('coverage-surface');
const Cov = require('../coverage-surface');

// ---- the surface table itself ----
const ids = Cov.SURFACE.map(r => r.id);
T.ok('system ids are unique', new Set(ids).size === ids.length);
T.ok('every system names at least one function and a group', Cov.SURFACE.every(r => r.g && r.label && Array.isArray(r.fns) && r.fns.length));
const need = ['raid_defense', 'beg', 'succession', 'lingerer', 'justice', 'hunt', 'fish', 'preserve', 'experiment', 'books', 'consumables', 'ability_noncombat', 'fight_study', 'fight_talk', 'fight_rally', 'fight_war_cry', 'party', 'titans', 'trade', 'seat_taker', 'nomad_road'];
T.ok('the systems Steve asked about are on the surface', need.every(id => ids.indexOf(id) >= 0), need.filter(id => ids.indexOf(id) < 0).join(','));

// ---- a fixture Game: plain functions, a harness-shaped ctx ----
function fixture() {
  const log = [];
  const Game = {
    tbfight: null,
    huntAnimal() { log.push('hunt'); return true; },
    stalkAnimal() { log.push('stalk'); return null; },
    fish() { log.push('fish'); this.tickAction(4); return { ok: false, why: 'no line' }; },
    tickAction(n) { if (this._nightHunts) this.huntAnimal(); return n; }, // the world acting for itself
    eatAndHunt() { return this.huntAnimal(); }, // not on the surface
    useAbility(a, b) { log.push('ability:' + a + '.' + b); return true; },
    assignTask(vid, task) { return task !== 'refused'; },
    answerBeg(how) { if (how === 'boom') throw new Error('boom'); this.answered = how; return how; },
    doAction(kind) { return kind === 'forage' ? this.huntAnimal() : null; },
    nomadDrive: { villageTap(a) { return a; } },
  };
  const ctx = { _verbOrigin: undefined, _verbDepth: 0 };
  return { Game, ctx, log };
}
const asPolicy = (ctx, fn) => { const prev = ctx._verbOrigin; ctx._verbOrigin = 'policy'; try { return fn(); } finally { ctx._verbOrigin = prev; } };

{
  const { Game, ctx } = fixture();
  const cov = Cov.instrument(Game, ctx);
  T.ok('the tally is not an enumerable Game property (it can never be saved)', Object.keys(Game).indexOf('__coverage') < 0 && Game.__coverage === cov);
  T.ok('instrumenting twice returns the same tally and does not double-wrap', Cov.instrument(Game, ctx) === cov);

  const r = asPolicy(ctx, () => Game.huntAnimal());
  T.ok('a policy call is counted and its return value passes through', r === true && cov.systems.hunt.calls === 1 && cov.systems.hunt.truthy === 1);
  Game.huntAnimal();
  T.ok('the same call outside a policy hook is not a use', cov.systems.hunt.calls === 1);
  ctx._verbOrigin = 'driver'; Game.huntAnimal(); ctx._verbOrigin = undefined;
  T.ok('a harness-driver call is not a use', cov.systems.hunt.calls === 1);

  asPolicy(ctx, () => Game.stalkAnimal());
  T.ok('a null return is a call but not a truthy one', cov.systems.hunt.calls === 2 && cov.systems.hunt.truthy === 1);
  const fr = asPolicy(ctx, () => Game.fish());
  T.ok('a structured refusal ({ok:false}) is a call but not a truthy one', fr && fr.ok === false && cov.systems.fish.calls === 1 && cov.systems.fish.truthy === 0);

  Game._nightHunts = true;
  asPolicy(ctx, () => Game.fish());
  T.ok('what the world does inside a verb (time passing) is not the policy using it', cov.systems.hunt.calls === 2 && cov.systems.fish.calls === 2);
  asPolicy(ctx, () => Game.tickAction(1));
  T.ok('time passing on its own is a carrier: its internals are not uses either', cov.systems.hunt.calls === 2);
  Game._nightHunts = false;

  asPolicy(ctx, () => Game.doAction('forage'));
  T.ok('a routed row counts the outer verb (forage), not the verb it calls inside', cov.systems.forage.calls === 1 && cov.systems.hunt.calls === 2);
  asPolicy(ctx, () => Game.doAction('wait'));
  T.ok('a `when` filter keeps other kinds of the same function out', cov.systems.forage.calls === 1);

  asPolicy(ctx, () => Game.useAbility('tracker', 'track'));
  Game.tbfight = { over: false };
  asPolicy(ctx, () => Game.useAbility('rage', 'unleash_rage'));
  Game.tbfight = { over: true };
  asPolicy(ctx, () => Game.useAbility('tracker', 'track'));
  T.ok('one function splits into two systems by context (in a fight / outside one)',
    cov.systems.ability_combat.calls === 1 && cov.systems.ability_noncombat.calls === 2 && cov.systems.ability_noncombat.subs['tracker.track'] === 2 && cov.systems.ability_combat.subs['rage.unleash_rage'] === 1);

  asPolicy(ctx, () => { Game.assignTask('v1', 'hunt'); Game.assignTask('v2', 'hunt'); Game.assignTask('v3', 'refused'); });
  T.ok('sub-keys say which kind (three assignments, two kinds)', cov.systems.assign.calls === 3 && cov.systems.assign.truthy === 2 && cov.systems.assign.subs.hunt === 2 && cov.systems.assign.subs.refused === 1);

  asPolicy(ctx, () => Game.answerBeg('give'));
  T.ok('`this` passes through the wrapper', Game.answered === 'give');
  let threw = false;
  try { asPolicy(ctx, () => Game.answerBeg('boom')); } catch (e) { threw = e.message === 'boom'; }
  asPolicy(ctx, () => Game.huntAnimal());
  T.ok('a throwing verb still throws, and the nesting count recovers', threw && cov.systems.hunt.calls === 3);

  asPolicy(ctx, () => Game.nomadDrive.villageTap('trade'));
  T.ok('functions on sub-objects are reached by dotted name', cov.systems.nomad_road.calls === 1);
  T.ok('a function this build does not have is reported absent, not silently zero', cov.absent.indexOf('mootVote') >= 0 && cov.absent.indexOf('huntAnimal') < 0);

  // The harness wraps its own verb list AFTER policy.setup: its wrapper sits
  // outside ours and has already raised ctx._verbDepth to 1 for a top-level call.
  const inner = Game.assignTask;
  const outer = function () { ctx._verbDepth++; try { return inner.apply(this, arguments); } finally { ctx._verbDepth--; } };
  outer._verbWrapped = true; Game.assignTask = outer;
  asPolicy(ctx, () => Game.assignTask('v4', 'wood'));
  T.ok('a verb the harness also wraps is still counted once at top level', cov.systems.assign.calls === 4);
  ctx._verbDepth = 1; // some other harness verb is already in progress
  asPolicy(ctx, () => Game.assignTask('v5', 'wood'));
  asPolicy(ctx, () => Game.huntAnimal());
  ctx._verbDepth = 0;
  T.ok('calls made inside another harness-wrapped verb are internal', cov.systems.assign.calls === 4 && cov.systems.hunt.calls === 3);
  T.ok('no observer errors on the fixture', cov.observerErrors === 0);
}

// ---- withCoverage and the failing control ----
{
  const { Game, ctx } = fixture();
  let baseSetup = 0;
  const p = Cov.withCoverage({ id: 'x', setup() { baseSetup++; } });
  p.setup(Game, ctx);
  asPolicy(ctx, () => Game.huntAnimal());
  T.ok('withCoverage instruments in setup and still runs the policy\'s own setup', baseSetup === 1 && Cov.collectCoverage(Game).systems.hunt.calls === 1);
  // Control: the same play without the hook leaves no tally at all.
  const plain = fixture();
  asPolicy(plain.ctx, () => plain.Game.huntAnimal());
  T.ok('control: without the hook there is no tally (null), not a tally of zeros', Cov.collectCoverage(plain.Game) === null);
  // Control: an observer with no origin check would have counted the world's own hunt.
  const naive = fixture(); let naiveHunts = 0;
  const h = naive.Game.huntAnimal; naive.Game.huntAnimal = function () { naiveHunts++; return h.apply(this, arguments); };
  naive.Game._nightHunts = true; asPolicy(naive.ctx, () => naive.Game.fish());
  T.ok('control: a wrapper without the nesting rule miscounts the world as the player', naiveHunts === 1);
}

// ---- summarize: NEVER, unknown, called-but-never-truthy ----
{
  const run = (o) => { const sys = {}; for (const r of Cov.SURFACE) sys[r.id] = { calls: 0, truthy: 0, subs: {} }; for (const [k, v] of Object.entries(o)) sys[k] = Object.assign({ subs: {} }, v); return { systems: sys, absent: ['mootVote'], observerErrors: 0 }; };
  const sum = Cov.summarize([run({ hunt: { calls: 3, truthy: 1 }, fish: { calls: 2, truthy: 0 } }), run({ hunt: { calls: 1, truthy: 1 }, assign: { calls: 2, truthy: 2, subs: { hunt: 2 } } }), null]);
  const get = (id) => sum.systems.find(s => s.id === id);
  T.ok('runs used and calls add up per system', get('hunt').runsUsed === 2 && get('hunt').calls === 4 && get('assign').runsUsed === 1 && get('assign').subs.hunt === 2);
  T.ok('a run with no tally is unknown: it is not counted as a run that did not use the system', sum.runs === 3 && sum.known === 2 && sum.unknown === 1 && get('hunt').perRun === 2);
  T.ok('a system no run touched is on the NEVER list; a touched one is not', sum.never.indexOf('books') >= 0 && sum.never.indexOf('hunt') < 0 && sum.never.indexOf('fish') < 0);
  T.ok('called but never truthy is its own list, not NEVER and not success', sum.neverTruthy.indexOf('fish') >= 0 && sum.neverTruthy.indexOf('hunt') < 0);
  T.ok('a system whose functions are all missing from the build says so', get('moot').present === false && get('hunt').present === true);
  const none = Cov.summarize([null, null]);
  T.ok('with no tallies at all nothing is declared NEVER', none.known === 0 && none.never.length === 0);
  const text = Cov.render('p', sum);
  T.ok('the report labels unattempted calls with unknown opportunity, not dead content', text.includes('NOT ATTEMPTED') && text.includes('opportunity unknown') && text.includes('books') && text.includes('+1 with no tally'));
  // Control: a regression that stops using a system moves it onto NEVER.
  const before = Cov.summarize([run({ hunt: { calls: 1, truthy: 1 } })]).never, after = Cov.summarize([run({})]).never;
  T.ok('control: dropping a system from play adds it to NEVER', before.indexOf('hunt') < 0 && after.indexOf('hunt') >= 0);
}

// ---- a real run, observed and not: the observer changes nothing ----
{
  const runChild = (mode) => {
    const r = spawnSync(process.execPath, [__filename], { cwd: path.join(__dirname, '..', '..'), encoding: 'utf8', maxBuffer: 64 * 1024 * 1024,
      env: Object.assign({}, process.env, { COVERAGE_TEST_CHILD: mode }) });
    const m = /COVERAGE_TEST_RESULT (.*)/.exec(r.stdout || '');
    if (!m) return { error: (r.stderr || '').slice(-300) || 'no result line' };
    return JSON.parse(m[1]);
  };
  const plain = runChild('plain'), seen = runChild('observed');
  T.ok('both real runs finished', !plain.error && !seen.error, plain.error || seen.error);
  if (!plain.error && !seen.error) {
    T.ok('the observed run ends in exactly the state of the unobserved run (bearer, food, health, pack, trust, verb counts, next random draw)',
      JSON.stringify(plain.print) === JSON.stringify(seen.print), JSON.stringify(plain.print).slice(0, 200) + ' vs ' + JSON.stringify(seen.print).slice(0, 200));
    T.ok('the unobserved run carries no tally; the observed one does', plain.cov === null && !!seen.cov);
    T.ok('nothing is written into saved state', plain.saved === false && seen.saved === false);
    const used = seen.cov ? Object.values(seen.cov.systems).filter(s => s.calls > 0).length : 0;
    T.ok('a real capable run registers real use (several systems, including forage and assign)', used >= 5 && seen.cov.systems.forage.calls > 0 && seen.cov.systems.assign.calls > 0, 'systems used: ' + used);
    T.ok('no observer errors on a real run', seen.cov && seen.cov.observerErrors === 0);
  }
}
T.done();
