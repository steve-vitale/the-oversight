// test-retryspam-b.js — staged proof for sim-retryspam-b (prereg
// evidence/2026-12-06/sim-retryspam-b-prereg.md §6).
// Encounter-gear fixture (Steve 2026-11-13): geared scholar WITH
// party present, never fresh un-geared solo. Real game load via
// sim-harness (full src/js list in index.html order minus DOM-only
// files, Math.random seeded before eval by the harness, Game.save
// never stubbed), real ratings summons staged via
// Game.fireRatingsSummons, real capable.contest driving it.
// Proves: BROKEN CONTROL gate OFF re-voices the reqKcal refusal
// every retry and never advances; gate ON (default) voices it
// once and falls through to phone-it-in; REFUSE-last termination;
// all-block returns false (never true on a no-advance); affordable
// stunt taken first try identically gate on/off; scored-branch
// blocked best falls through to next-best.
// Run: node scripts/test-retryspam-b.js
'use strict';
const assert = require('assert');
let n = 0;
const eq = (a, b, m) => { assert.strictEqual(a, b, m); n++; };
const ok = (c, m) => { assert(c, m); n++; };
const REFUSAL_RE = /don't have the body for that/;

(async function () {
  const { loadGame, setupGame, quietLog } = require('./sim-harness');
  const { capable, capableSummary } = require('./policies/capable');
  const sysLines = [];
  const { Game, loadFails } = await loadGame({ seed: 7, mode: 'retryspam-b-unit', captureSysSay: sysLines });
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
    const ac = Game.fireRatingsSummons();
    ok(ac && ac.phases && ac.phases[0].choices.length === 3, 'summons staged with 3 choices');
    eq(ac.phases[0].choices[0].do.reqKcal, 200, 'choice 0 is the 200-kcal stunt');
    return ac;
  };

  // (a) BROKEN CONTROL: gate OFF, unaffordable stunt — old spam shape.
  {
    process.env.CAPABLE_BLOCKED_FALLTHROUGH = '0';
    const ac = stageSummons(37);
    const ctx = {};
    const before = refusals();
    for (let i = 0; i < 5; i++) {
      eq(capable.contest(Game, ctx), true, 'gate OFF retry ' + i + ' returns true on blocked');
    }
    eq(refusals() - before, 5, 'gate OFF: refusal re-voiced every retry (spam)');
    ok(Game.state.activeContest === ac && (ac.phaseIdx || 0) === 0,
      'gate OFF: contest never advances');
    eq(ctx.capContestBlockedSkips || 0, 0, 'gate OFF: no skip counter (old behavior)');
  }

  // (b) Gate ON (default, env unset): refusal once, phone-it-in taken.
  {
    delete process.env.CAPABLE_BLOCKED_FALLTHROUGH;
    const ac = stageSummons(37);
    const ctx = {};
    const before = refusals();
    eq(capable.contest(Game, ctx), true, 'gate ON handled');
    eq(refusals() - before, 1, 'gate ON: refusal voiced exactly once');
    eq(ac._approach && ac._approach[0], 1, 'gate ON: fell through to phone-it-in (choice 1)');
    ok(!Game.state.activeContest || Game.state.activeContest.phase === 'done',
      'gate ON: contest advanced/ended same beat');
    eq(ctx.capContestBlockedSkips, 1, 'gate ON: one blocked skip counted');
    eq(ctx.capContestFallthroughs, 1, 'gate ON: one fallthrough counted');
    eq(ctx.capContestFallthroughRefusals || 0, 0, 'gate ON: landing was not REFUSE');
  }

  // (c) REFUSE-last termination: both participate choices block.
  {
    delete process.env.CAPABLE_BLOCKED_FALLTHROUGH;
    sch.kcal = 10;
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
    eq(capable.contest(Game, ctx), true, 'REFUSE-last handled');
    eq(refusals() - before, 2, 'REFUSE-last: each blocked choice voiced once');
    eq(ac._approach && ac._approach[0], 2, 'REFUSE-last: REFUSE taken');
    eq(ctx.capContestBlockedSkips, 2, 'REFUSE-last: two skips');
    eq(ctx.capContestFallthroughRefusals, 1, 'REFUSE-last: fallthrough refusal counted');
  }

  // (d) All choices block, no REFUSE: return false, never spin-true.
  // (The harness default contestChoose(0) fallback behind a false
  // return is the named competent/harness residual — not capable's.)
  {
    delete process.env.CAPABLE_BLOCKED_FALLTHROUGH;
    sch.kcal = 10;
    Game.state.activeContest = {
      kind: 'summons', participant: 'player', phase: 'intro', phaseIdx: 0,
      phases: [{ text: 'synthetic', choices: [
        { label: 'Stunt A', do: { reqKcal: 200, kcal: -200 }, next: 'WIN' },
        { label: 'Stunt B', do: { reqKcal: 300, kcal: -300 }, next: 'LOSE' },
      ] }],
    };
    const ctx = {};
    eq(capable.contest(Game, ctx), false, 'all-block returns false (no-advance honesty)');
    eq(ctx.capContestBlockedSkips, 2, 'all-block: both skips counted');
    eq(ctx.capContestFallthroughs || 0, 0, 'all-block: no fallthrough claimed');
  }

  // (e) Affordable stunt: taken first try, identical pick gate on/off.
  for (const gate of ['on', 'off']) {
    if (gate === 'off') process.env.CAPABLE_BLOCKED_FALLTHROUGH = '0';
    else delete process.env.CAPABLE_BLOCKED_FALLTHROUGH;
    const ac = stageSummons(800);
    const ctx = {};
    const before = refusals();
    eq(capable.contest(Game, ctx), true, 'affordable gate ' + gate + ' handled');
    eq(refusals() - before, 0, 'affordable gate ' + gate + ': no refusal');
    eq(ac._approach && ac._approach[0], 0, 'affordable gate ' + gate + ': stunt taken first try');
    eq(ctx.capContestBlockedSkips || 0, 0, 'affordable gate ' + gate + ': zero skips');
  }
  delete process.env.CAPABLE_BLOCKED_FALLTHROUGH;

  // (f) Scored branch (no REFUSE choice): blocked best → next-best.
  {
    sch.kcal = 10;
    Game.state.activeContest = {
      kind: 'contest', participant: 'player', phase: 'intro', phaseIdx: 0,
      phases: [{ text: 'synthetic', choices: [
        { label: 'Big stunt', do: { reqKcal: 200, kcal: -200, prize: true }, next: 'WIN' },
        { label: 'Small effort', do: { trauma: 1 }, next: 'LOSE' },
      ] }],
    };
    const ac = Game.state.activeContest;
    const ctx = {};
    eq(capable.contest(Game, ctx), true, 'scored branch handled');
    eq(ac._approach && ac._approach[0], 1, 'scored branch: fell through to next-best');
    eq(ctx.capContestBlockedSkips, 1, 'scored branch: one skip');
    eq(ctx.capContestFallthroughs, 1, 'scored branch: one fallthrough');
  }

  // Summary surface carries the new counters.
  {
    const s = capableSummary({ capContestBlockedSkips: 3, capContestFallthroughs: 2, capContestFallthroughRefusals: 1 });
    eq(s.capContestBlockedSkips, 3, 'summary blockedSkips');
    eq(s.capContestFallthroughs, 2, 'summary fallthroughs');
    eq(s.capContestFallthroughRefusals, 1, 'summary fallthroughRefusals');
  }

  console.log('test-retryspam-b: ' + n + '/' + n + ' passed');
})().catch(e => { console.error(e.stack); process.exitCode = 1; });
