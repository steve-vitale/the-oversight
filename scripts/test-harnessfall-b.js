// test-harnessfall-b.js — staged proof for sim-harnessfall-b (prereg
// evidence/2026-12-06/sim-harnessfall-b-prereg.md §6).
// Encounter-gear fixture (Steve 2026-11-13): geared scholar WITH
// party present, never fresh un-geared solo. Real game load via
// sim-harness (full src/js list in index.html order minus DOM-only
// files, Math.random seeded before eval by the harness, Game.save
// never stubbed), real ratings summons staged via
// Game.fireRatingsSummons, real driveContests driving it with a
// handler-less policy (competent shape: no contest handler).
// Proves: BROKEN CONTROL gate OFF spins the 400-guard re-voicing
// the reqKcal refusal and never advances; gate ON (default) voices
// it once and falls through to phone-it-in; REFUSE-last
// termination; all-block terminates the drive call (also behind a
// policy returning false on all-block); affordable stunt taken
// first try identically gate on/off.
// Run: node scripts/test-harnessfall-b.js
'use strict';
const assert = require('assert');
let n = 0;
const eq = (a, b, m) => { assert.strictEqual(a, b, m); n++; };
const ok = (c, m) => { assert(c, m); n++; };
const REFUSAL_RE = /don't have the body for that/;

(async function () {
  const { loadGame, setupGame, quietLog, driveContests } = require('./sim-harness');
  const sysLines = [];
  const { Game, loadFails } = await loadGame({ seed: 7, mode: 'harnessfall-b-unit', captureSysSay: sysLines });
  if (loadFails && loadFails.length) { console.log('FAIL module load: ' + loadFails.join('; ')); process.exitCode = 1; return; }
  await quietLog(async () => { await setupGame(Game); });
  const sch = Game.state.scholar;
  const roster = (Game.state.village.roster || []).filter(id => id !== Game.villagerId);
  ok(roster.length >= 2, 'party present (geared scholar + companions, not solo)');
  // Encounter gear: scholar equipped melee + ranged, full health.
  sch.equipped = { melee: { itemId: 'starfall_lance', name: 'Starfall lance' },
    ranged: { itemId: 'crude_bow', name: 'Crude bow' } };
  sch.health = (Game.maxHealth ? Game.maxHealth() : 100);
  const refusals = () => sysLines.filter(l => REFUSAL_RE.test(String(l))).length;
  const stageSummons = (kcal) => {
    sch.kcal = kcal;
    sch.health = (Game.maxHealth ? Game.maxHealth() : 100);
    Game.state.activeContest = null;
    Game.tbfight = null;
    const ac = Game.fireRatingsSummons();
    ok(ac && ac.phases && ac.phases[0].choices.length === 3, 'summons staged with 3 choices');
    eq(ac.phases[0].choices[0].do.reqKcal, 200, 'choice 0 is the 200-kcal stunt');
    return ac;
  };
  const handlerless = {}; // competent shape: no contest handler

  // (a) BROKEN CONTROL: gate OFF, unaffordable stunt — old spam shape.
  {
    process.env.HARNESS_BLOCKED_FALLTHROUGH = '0';
    const ac = stageSummons(37);
    const ctx = {};
    const before = refusals();
    driveContests(Game, handlerless, ctx);
    eq(refusals() - before, 400, 'gate OFF: one drive call spins 400-guard, refusal re-voiced 400x (spam)');
    ok(Game.state.activeContest === ac && (ac.phaseIdx || 0) === 0,
      'gate OFF: contest never advances');
    eq(ctx.harnessContestBlockedSkips || 0, 0, 'gate OFF: no skip counter (old behavior)');
    console.log('  broken control line: ' + sysLines.filter(l => REFUSAL_RE.test(String(l))).slice(-1)[0]);
  }

  // (b) Gate ON (default, env unset): refusal once, phone-it-in taken.
  {
    delete process.env.HARNESS_BLOCKED_FALLTHROUGH;
    const ac = stageSummons(37);
    const ctx = {};
    const before = refusals();
    driveContests(Game, handlerless, ctx);
    eq(refusals() - before, 1, 'gate ON: refusal voiced exactly once');
    eq(ac._approach && ac._approach[0], 1, 'gate ON: fell through to phone-it-in (choice 1)');
    ok(!Game.state.activeContest || Game.state.activeContest.phase === 'done',
      'gate ON: contest advanced/ended same beat');
    eq(ctx.harnessContestBlockedSkips, 1, 'gate ON: one blocked skip counted');
    eq(ctx.harnessContestFallthroughs, 1, 'gate ON: one fallthrough counted');
    eq(ctx.harnessContestFallthroughRefusals || 0, 0, 'gate ON: landing was not REFUSE');
    eq(ctx.harnessContestAllBlocked || 0, 0, 'gate ON: not all-blocked');
    console.log('  gate ON line: ' + sysLines.filter(l => REFUSAL_RE.test(String(l))).slice(-1)[0]);
  }

  // (c) REFUSE-last termination: both participate choices block.
  {
    delete process.env.HARNESS_BLOCKED_FALLTHROUGH;
    sch.kcal = 10;
    Game.tbfight = null;
    Game.state.activeContest = {
      kind: 'summons', participant: 'player', phase: 'intro', phaseIdx: 0,
      phases: [{ text: 'synthetic', choices: [
        { label: 'Stunt A', do: { reqKcal: 200, kcal: -200 }, next: 'WIN' },
        { label: 'Stunt B', do: { reqKcal: 300, kcal: -300 }, next: 'WIN' },
        { label: 'Refuse', do: {}, next: 'REFUSE' },
      ] }],
    };
    const ac = Game.state.activeContest;
    const ctx = {};
    const before = refusals();
    driveContests(Game, handlerless, ctx);
    eq(refusals() - before, 2, 'REFUSE-last: each blocked choice voiced once');
    eq(ac._approach && ac._approach[0], 2, 'REFUSE-last: REFUSE taken');
    eq(ctx.harnessContestBlockedSkips, 2, 'REFUSE-last: two skips');
    eq(ctx.harnessContestFallthroughs, 1, 'REFUSE-last: one fallthrough');
    eq(ctx.harnessContestFallthroughRefusals, 1, 'REFUSE-last: fallthrough refusal counted');
  }

  // (d) All choices block, no REFUSE: drive call terminates after
  // one try per choice; contest stays up; no 400-spin.
  {
    delete process.env.HARNESS_BLOCKED_FALLTHROUGH;
    sch.kcal = 10;
    Game.tbfight = null;
    Game.state.activeContest = {
      kind: 'summons', participant: 'player', phase: 'intro', phaseIdx: 0,
      phases: [{ text: 'synthetic', choices: [
        { label: 'Stunt A', do: { reqKcal: 200, kcal: -200 }, next: 'WIN' },
        { label: 'Stunt B', do: { reqKcal: 300, kcal: -300 }, next: 'LOSE' },
      ] }],
    };
    const ac = Game.state.activeContest;
    const ctx = {};
    const before = refusals();
    driveContests(Game, handlerless, ctx);
    eq(refusals() - before, 2, 'all-block: one refusal per choice, terminates (no spin)');
    ok(Game.state.activeContest === ac, 'all-block: contest stays up for next drive call');
    eq(ctx.harnessContestBlockedSkips, 2, 'all-block: both skips counted');
    eq(ctx.harnessContestFallthroughs || 0, 0, 'all-block: no fallthrough claimed');
    eq(ctx.harnessContestAllBlocked, 1, 'all-block: allBlocked counted');
  }

  // (d2) Policy returning false on all-block (capable/shark landing
  // pad): policy tries both choices itself, returns false; harness
  // fallback must still terminate bounded, never spin the guard.
  {
    delete process.env.HARNESS_BLOCKED_FALLTHROUGH;
    sch.kcal = 10;
    Game.tbfight = null;
    Game.state.activeContest = {
      kind: 'summons', participant: 'player', phase: 'intro', phaseIdx: 0,
      phases: [{ text: 'synthetic', choices: [
        { label: 'Stunt A', do: { reqKcal: 200, kcal: -200 }, next: 'WIN' },
        { label: 'Stunt B', do: { reqKcal: 300, kcal: -300 }, next: 'LOSE' },
      ] }],
    };
    const ac = Game.state.activeContest;
    let policyCalls = 0;
    const falseOnAllBlock = { contest: (G) => {
      policyCalls++;
      for (let i = 0; i < 2; i++) {
        const r = G.contestChoose(i);
        if (!(r && r.blocked)) return true;
      }
      return false; // honest no-advance, capable/shark shape
    } };
    const ctx = {};
    const before = refusals();
    driveContests(Game, falseOnAllBlock, ctx);
    eq(policyCalls, 1, 'false-on-all-block: policy called once, no re-call spin');
    eq(refusals() - before, 4, 'false-on-all-block: bounded voicing (2 policy + 2 harness), not 400');
    ok(Game.state.activeContest === ac, 'false-on-all-block: contest stays up');
    eq(ctx.harnessContestAllBlocked, 1, 'false-on-all-block: harness allBlocked counted');
  }

  // (e) Affordable stunt: taken first try, identical outcome on/off.
  for (const gate of ['on', 'off']) {
    if (gate === 'off') process.env.HARNESS_BLOCKED_FALLTHROUGH = '0';
    else delete process.env.HARNESS_BLOCKED_FALLTHROUGH;
    const ac = stageSummons(800);
    const ctx = {};
    const before = refusals();
    driveContests(Game, handlerless, ctx);
    eq(refusals() - before, 0, 'affordable gate ' + gate + ': no refusal');
    eq(ac._approach && ac._approach[0], 0, 'affordable gate ' + gate + ': stunt taken first try');
    eq(ctx.harnessContestBlockedSkips || 0, 0, 'affordable gate ' + gate + ': zero skips');
    ok(!Game.state.activeContest || Game.state.activeContest.phase === 'done',
      'affordable gate ' + gate + ': contest advanced/ended');
  }
  delete process.env.HARNESS_BLOCKED_FALLTHROUGH;

  console.log('test-harnessfall-b: ' + n + '/' + n + ' passed');
})().catch(e => { console.error(e.stack); process.exitCode = 1; });
