// test-riskfall-b.js — staged proof for sim-riskfall-b (prereg
// evidence/2026-12-06/sim-riskfall-b-prereg.md §6).
// Encounter-gear fixture (Steve 2026-11-13): geared scholar WITH
// party present, never fresh un-geared solo. Real game load via
// sim-harness (full src/js list in index.html order minus DOM-only
// files, Math.random seeded before eval by the harness, Game.save
// never stubbed), real ratings summons staged via
// Game.fireRatingsSummons, real driveContests driving it with the
// risk-aware policy (the residual return-true-on-blocked surface).
// Proves: BROKEN CONTROL gate OFF spins the 400-guard re-voicing
// the reqKcal refusal and never advances (choice phase AND
// in-phase); gate ON (default) voices it once and falls through
// to phone-it-in; REFUSE-last termination; all-block returns
// false (never true on no-advance) and the drive call terminates
// bounded via the harness fallback; affordable stunt taken first
// try identically gate on/off; in-phase min-harm blocked pick
// falls through to next-min-harm; risky+hurt refuse pick
// unchanged gate on/off.
// Run: node scripts/test-riskfall-b.js
'use strict';
const assert = require('assert');
let n = 0;
const eq = (a, b, m) => { assert.strictEqual(a, b, m); n++; };
const ok = (c, m) => { assert(c, m); n++; };
const REFUSAL_RE = /don't have the body for that/;

(async function () {
  const { loadGame, setupGame, quietLog, driveContests } = require('./sim-harness');
  const { riskAware } = require('./policies/risk-aware');
  const sysLines = [];
  const { Game, loadFails } = await loadGame({ seed: 7, mode: 'riskfall-b-unit', captureSysSay: sysLines });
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
  const stageSynthetic = (choices, extra) => {
    Game.tbfight = null;
    Game.state.activeContest = Object.assign({
      kind: 'summons', participant: 'player', phase: 'intro', phaseIdx: 0,
      phases: [{ text: 'synthetic', choices }],
    }, extra || {});
    return Game.state.activeContest;
  };

  // (a) BROKEN CONTROL: gate OFF, unaffordable stunt — old spam
  // shape. riskContest claims the beat (return true) every retry,
  // so the harness fallthrough never gets it.
  {
    process.env.RISK_BLOCKED_FALLTHROUGH = '0';
    const ac = stageSummons(37);
    const ctx = {};
    const before = refusals();
    driveContests(Game, riskAware, ctx);
    eq(refusals() - before, 400, 'gate OFF: one drive call spins 400-guard, refusal re-voiced 400x (spam)');
    ok(Game.state.activeContest === ac && (ac.phaseIdx || 0) === 0,
      'gate OFF: contest never advances');
    eq(ctx.riskContestBlockedSkips || 0, 0, 'gate OFF: no skip counter (old behavior)');
    console.log('  broken control line: ' + sysLines.filter(l => REFUSAL_RE.test(String(l))).slice(-1)[0]);
  }

  // (b) Gate ON (default, env unset): refusal once, phone-it-in taken.
  {
    delete process.env.RISK_BLOCKED_FALLTHROUGH;
    const ac = stageSummons(37);
    const ctx = {};
    const before = refusals();
    driveContests(Game, riskAware, ctx);
    eq(refusals() - before, 1, 'gate ON: refusal voiced exactly once');
    eq(ac._approach && ac._approach[0], 1, 'gate ON: fell through to phone-it-in (choice 1)');
    ok(!Game.state.activeContest || Game.state.activeContest.phase === 'done',
      'gate ON: contest advanced/ended same beat');
    eq(ctx.riskContestBlockedSkips, 1, 'gate ON: one blocked skip counted');
    eq(ctx.riskContestFallthroughs, 1, 'gate ON: one fallthrough counted');
    eq(ctx.riskContestFallthroughRefusals || 0, 0, 'gate ON: landing was not REFUSE');
    eq(ctx.riskContestAllBlocked || 0, 0, 'gate ON: not all-blocked');
    console.log('  gate ON line: ' + sysLines.filter(l => REFUSAL_RE.test(String(l))).slice(-1)[0]);
  }

  // (c) REFUSE-last termination: both participate choices block.
  {
    delete process.env.RISK_BLOCKED_FALLTHROUGH;
    sch.kcal = 10;
    sch.health = (Game.maxHealth ? Game.maxHealth() : 100);
    const ac = stageSynthetic([
      { label: 'Stunt A', do: { reqKcal: 200, kcal: -200 }, next: 'WIN' },
      { label: 'Stunt B', do: { reqKcal: 300, kcal: -300 }, next: 'WIN' },
      { label: 'Refuse', do: {}, next: 'REFUSE' },
    ]);
    const ctx = {};
    const before = refusals();
    driveContests(Game, riskAware, ctx);
    eq(refusals() - before, 2, 'REFUSE-last: each blocked choice voiced once');
    eq(ac._approach && ac._approach[0], 2, 'REFUSE-last: REFUSE taken');
    eq(ctx.riskContestBlockedSkips, 2, 'REFUSE-last: two skips');
    eq(ctx.riskContestFallthroughs, 1, 'REFUSE-last: one fallthrough');
    eq(ctx.riskContestFallthroughRefusals, 1, 'REFUSE-last: fallthrough refusal counted');
  }

  // (d) All choices block, no REFUSE: riskContest returns false
  // (never true on no-advance); drive call terminates bounded via
  // the harness fallback; contest stays up; no 400-spin.
  {
    delete process.env.RISK_BLOCKED_FALLTHROUGH;
    sch.kcal = 10;
    const choices = [
      { label: 'Stunt A', do: { reqKcal: 200, kcal: -200 }, next: 'WIN' },
      { label: 'Stunt B', do: { reqKcal: 300, kcal: -300 }, next: 'LOSE' },
    ];
    // Direct handler call: honest false, one refusal per choice.
    let ac = stageSynthetic(choices);
    let ctx = {};
    let before = refusals();
    eq(riskAware.contest(Game, ctx), false, 'all-block: riskContest returns false (no-advance never claimed)');
    eq(refusals() - before, 2, 'all-block direct: one refusal per choice');
    eq(ctx.riskContestAllBlocked, 1, 'all-block direct: allBlocked counted');
    ok(Game.state.activeContest === ac, 'all-block direct: contest stays up');
    // Full drive: harness fallback bounds the landing pad.
    ac = stageSynthetic(choices);
    ctx = {};
    before = refusals();
    driveContests(Game, riskAware, ctx);
    eq(refusals() - before, 4, 'all-block drive: bounded voicing (2 risk + 2 harness), not 400');
    ok(Game.state.activeContest === ac, 'all-block drive: contest stays up for next drive call');
    eq(ctx.riskContestBlockedSkips, 2, 'all-block drive: both risk skips counted');
    eq(ctx.riskContestFallthroughs || 0, 0, 'all-block drive: no fallthrough claimed');
    eq(ctx.riskContestAllBlocked, 1, 'all-block drive: risk allBlocked counted');
    eq(ctx.harnessContestAllBlocked, 1, 'all-block drive: harness allBlocked counted (identity intact)');
  }

  // (e) Affordable stunt: taken first try, identical outcome on/off.
  for (const gate of ['on', 'off']) {
    if (gate === 'off') process.env.RISK_BLOCKED_FALLTHROUGH = '0';
    else delete process.env.RISK_BLOCKED_FALLTHROUGH;
    const ac = stageSummons(800);
    const ctx = {};
    const before = refusals();
    driveContests(Game, riskAware, ctx);
    eq(refusals() - before, 0, 'affordable gate ' + gate + ': no refusal');
    eq(ac._approach && ac._approach[0], 0, 'affordable gate ' + gate + ': stunt taken first try');
    eq(ctx.riskContestBlockedSkips || 0, 0, 'affordable gate ' + gate + ': zero skips');
    ok(!Game.state.activeContest || Game.state.activeContest.phase === 'done',
      'affordable gate ' + gate + ': contest advanced/ended');
  }
  delete process.env.RISK_BLOCKED_FALLTHROUGH;

  // (f) In-phase (no REFUSE): min-harm pick blocks -> next-min-harm.
  // Gate OFF spins the same way (second old surface).
  {
    const choices = [
      { label: 'Cheap stunt', do: { reqKcal: 200, kcal: -200 }, next: 'WIN' },
      { label: 'Bruising exit', do: { trauma: 2 }, next: 'LOSE' },
    ];
    process.env.RISK_BLOCKED_FALLTHROUGH = '0';
    sch.kcal = 10;
    let ac = stageSynthetic(choices);
    let ctx = {};
    let before = refusals();
    driveContests(Game, riskAware, ctx);
    eq(refusals() - before, 400, 'in-phase gate OFF: min-harm blocked pick spins 400-guard (spam)');
    ok(Game.state.activeContest === ac, 'in-phase gate OFF: contest never advances');
    delete process.env.RISK_BLOCKED_FALLTHROUGH;
    sch.kcal = 10;
    ac = stageSynthetic(choices);
    ctx = {};
    before = refusals();
    driveContests(Game, riskAware, ctx);
    eq(refusals() - before, 1, 'in-phase gate ON: refusal voiced exactly once');
    eq(ac._approach && ac._approach[0], 1, 'in-phase gate ON: fell through to next-min-harm');
    eq(ctx.riskContestBlockedSkips, 1, 'in-phase gate ON: one skip');
    eq(ctx.riskContestFallthroughs, 1, 'in-phase gate ON: one fallthrough');
  }

  // (g) Risky + hurt: refuse pick unchanged gate on/off (identity
  // on the policy's signature behavior).
  {
    const pool = Game.contestPool ? Game.contestPool() : [];
    const risky = pool.find(c => c && (c.risk === 'high' || c.risk === 'extreme'));
    ok(risky, 'risky contest exists in pool for refuse-pick staging');
    for (const gate of ['on', 'off']) {
      if (gate === 'off') process.env.RISK_BLOCKED_FALLTHROUGH = '0';
      else delete process.env.RISK_BLOCKED_FALLTHROUGH;
      sch.kcal = 800;
      sch.maxHealth = sch.maxHealth || 100;
      sch.health = Math.floor(sch.maxHealth * 0.5); // hurt: hp < 70%
      const ac = stageSynthetic([
        { label: 'Participate', do: {}, next: 'WIN' },
        { label: 'Refuse', do: {}, next: 'REFUSE' },
      ], { contestId: risky.id });
      const ctx = {};
      driveContests(Game, riskAware, ctx);
      eq(ac._approach && ac._approach[0], 1, 'risky+hurt gate ' + gate + ': REFUSE taken (old pick)');
      eq(ctx.contestRefusals, 1, 'risky+hurt gate ' + gate + ': refusal counted as before');
      eq(ctx.riskContestBlockedSkips || 0, 0, 'risky+hurt gate ' + gate + ': zero skips');
      eq(ctx.riskContestFallthroughs || 0, 0, 'risky+hurt gate ' + gate + ': no fallthrough');
    }
    delete process.env.RISK_BLOCKED_FALLTHROUGH;
    sch.health = (Game.maxHealth ? Game.maxHealth() : 100);
  }

  console.log('test-riskfall-b: ' + n + '/' + n + ' passed');
})().catch(e => { console.error(e.stack); process.exitCode = 1; });
