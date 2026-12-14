// test-arenafall-b.js — staged proof for sim-arenafall-b (prereg
// evidence/2026-12-06/sim-arenafall-b-prereg.md §6).
// Encounter-gear fixture (Steve 2026-11-13): geared scholar WITH
// party present, never fresh un-geared solo. Real game load via
// sim-harness (full src/js list in index.html order minus DOM-only
// files, Math.random seeded before eval by the harness, Game.save
// never stubbed). Observable counts per surface; broken control =
// CONTEST_NOADVANCE_GUARD=0 (exact old: null/arena claimed as
// advanced, drive guard spins 400).
// Surfaces: harness fallback (null done/phaseless, old-blocked-env
// path), harness loop arena-break (suspended + live stuck fight,
// handler-less), capable/risk/shark handlers (arena real, null
// stub, thrown stub), real advance preserved (arena start
// {arena,log} + grant once + resume), blocked fallthrough
// preserved (empty-tank summons, all three policies).
// Run: node scripts/test-arenafall-b.js
'use strict';
const assert = require('assert');
let n = 0;
const eq = (a, b, m) => { assert.strictEqual(a, b, m); n++; };
const ok = (c, m) => { assert(c, m); n++; };
const REFUSAL_RE = /don't have the body for that/;

(async function () {
  const { loadGame, setupGame, quietLog, driveContests } = require('./sim-harness');
  const { capable } = require('./policies/capable');
  const { riskAware } = require('./policies/risk-aware');
  const { shark } = require('./policies/shark');
  const sysLines = [];
  const { Game, loadFails } = await loadGame({ seed: 7, mode: 'arenafall-b-unit', captureSysSay: sysLines });
  if (loadFails && loadFails.length) { console.log('FAIL module load: ' + loadFails.join('; ')); process.exitCode = 1; return; }
  await quietLog(async () => { await setupGame(Game); });
  const sch = Game.state.scholar;
  const roster = (Game.state.village.roster || []).filter(id => id !== Game.villagerId);
  ok(roster.length >= 2, 'party present (geared scholar + companions, not solo)');
  sch.equipped = { melee: { itemId: 'starfall_lance', name: 'Starfall lance' },
    ranged: { itemId: 'crude_bow', name: 'Crude bow' } };
  const fullHp = () => { sch.health = (Game.maxHealth ? Game.maxHealth() : 100); };
  fullHp();
  const refusals = () => sysLines.filter(l => REFUSAL_RE.test(String(l))).length;

  // Counting wrapper over the real contestChoose (passthrough).
  const realChoose = Game.contestChoose;
  let chooseCalls = 0;
  const installCounter = () => {
    chooseCalls = 0;
    Game.contestChoose = function () { chooseCalls++; return realChoose.apply(this, arguments); };
  };
  const restoreChoose = () => { Game.contestChoose = realChoose; };
  const guardOff = () => { process.env.CONTEST_NOADVANCE_GUARD = '0'; };
  const guardOn = () => { delete process.env.CONTEST_NOADVANCE_GUARD; };
  const clearBlockedEnvs = () => {
    delete process.env.CAPABLE_BLOCKED_FALLTHROUGH;
    delete process.env.RISK_BLOCKED_FALLTHROUGH;
    delete process.env.HARNESS_BLOCKED_FALLTHROUGH;
  };
  const stageSynthetic = (choices, extra) => {
    Game.tbfight = null;
    Game.state.activeContest = Object.assign({
      kind: 'summons', participant: 'player', phase: 'intro', phaseIdx: 0,
      phases: [{ text: 'synthetic', choices }],
    }, extra || {});
    return Game.state.activeContest;
  };
  const CHOICES = [
    { label: 'Participate', do: {}, next: 'WIN' },
    { label: 'Refuse', do: {}, next: 'REFUSE' },
  ];
  const stuckFight = () => ({ over: false, id: 'stuck-fixture', round: 1,
    fighters: [{ kind: 'monster', hp: 10, mx: 1, my: 1, key: 'm1' }] });

  // (a) HARNESS FALLBACK null: phase done, choices present,
  // handler-less policy. Guard OFF burns 400; ON terminates in 1.
  for (const gate of ['off', 'on']) {
    clearBlockedEnvs();
    if (gate === 'off') guardOff(); else guardOn();
    const ac = stageSynthetic(CHOICES, { phase: 'done' });
    const ctx = {};
    installCounter();
    driveContests(Game, {}, ctx);
    restoreChoose();
    if (gate === 'off') {
      eq(chooseCalls, 400, 'harness null guard OFF: one drive call burns 400-guard (spin)');
      eq(ctx.harnessContestNoAdvance || 0, 0, 'harness null guard OFF: no counter (old)');
    } else {
      eq(chooseCalls, 1, 'harness null guard ON: terminates in 1 choice call');
      eq(ctx.harnessContestNoAdvance, 1, 'harness null guard ON: no-advance counted');
    }
    ok(Game.state.activeContest === ac, 'harness null gate ' + gate + ': contest stays up');
  }
  // (a2) No-choices branch (phaseless contest up).
  for (const gate of ['off', 'on']) {
    clearBlockedEnvs();
    if (gate === 'off') guardOff(); else guardOn();
    Game.tbfight = null;
    Game.state.activeContest = { kind: 'summons', participant: 'player', phase: 'intro', phaseIdx: 0, phases: [] };
    const ctx = {};
    installCounter();
    driveContests(Game, {}, ctx);
    restoreChoose();
    eq(chooseCalls, gate === 'off' ? 400 : 1,
      'harness phaseless guard ' + gate + ': choose calls ' + (gate === 'off' ? '400 (spin)' : '1 (terminates)'));
    eq(ctx.harnessContestNoAdvance || 0, gate === 'off' ? 0 : 1,
      'harness phaseless guard ' + gate + ': counter');
  }
  // (a3) Old-blocked-env harness path + no-advance.
  for (const gate of ['off', 'on']) {
    clearBlockedEnvs();
    process.env.HARNESS_BLOCKED_FALLTHROUGH = '0';
    if (gate === 'off') guardOff(); else guardOn();
    stageSynthetic(CHOICES, { phase: 'done' });
    const ctx = {};
    installCounter();
    driveContests(Game, {}, ctx);
    restoreChoose();
    eq(chooseCalls, gate === 'off' ? 400 : 1,
      'harness old-env null guard ' + gate + ': choose calls');
    eq(ctx.harnessContestNoAdvance || 0, gate === 'off' ? 0 : 1,
      'harness old-env null guard ' + gate + ': counter');
  }
  clearBlockedEnvs();

  // (b) HARNESS LOOP arena-break: suspended contest + live stuck
  // fight, handler-less. Guard OFF loops driveFights to the guard;
  // ON breaks the drive call, issues no choice, contest stays
  // suspended for tbEnd resume.
  for (const gate of ['off', 'on']) {
    clearBlockedEnvs();
    if (gate === 'off') guardOff(); else guardOn();
    const ac = stageSynthetic(CHOICES, { arenaSuspended: true });
    Game.tbfight = stuckFight();
    let turnChecks = 0;
    const realTurn = Game.tbIsPlayerTurn;
    Game.tbIsPlayerTurn = function () { turnChecks++; return false; };
    const ctx = {};
    installCounter();
    driveContests(Game, {}, ctx);
    restoreChoose();
    Game.tbIsPlayerTurn = realTurn;
    eq(chooseCalls, 0, 'harness arena gate ' + gate + ': no choice issued into dead modal');
    if (gate === 'off') {
      ok(turnChecks >= 400, 'harness arena guard OFF: driveFights re-run to 400-guard (turnChecks=' + turnChecks + ')');
      eq(ctx.harnessContestArenaBreaks || 0, 0, 'harness arena guard OFF: no break counter (old)');
    } else {
      ok(turnChecks <= 4, 'harness arena guard ON: drive call terminates (turnChecks=' + turnChecks + ')');
      eq(ctx.harnessContestArenaBreaks, 1, 'harness arena guard ON: arena-break counted');
    }
    ok(Game.state.activeContest === ac && ac.arenaSuspended,
      'harness arena gate ' + gate + ': contest stays suspended for resume');
    Game.tbfight = null;
  }

  // (c) POLICY arena (real suspended contest, no live fight so
  // capable reaches the choice; risk/shark have no tbfight guard):
  // direct handler + drive. OFF claims true / spins; ON false once.
  const policies = [
    ['capable', capable, 'capContestNoAdvance'],
    ['risk', riskAware, 'riskContestNoAdvance'],
    ['shark', shark, 'sharkContestNoAdvance'],
  ];
  for (const [name, policy, counter] of policies) {
    for (const gate of ['off', 'on']) {
      clearBlockedEnvs();
      if (gate === 'off') guardOff(); else guardOn();
      fullHp(); sch.kcal = 800;
      stageSynthetic(CHOICES, { arenaSuspended: true });
      const ctx = {};
      installCounter();
      const handled = policy.contest(Game, ctx);
      restoreChoose();
      eq(chooseCalls, 1, name + ' arena direct gate ' + gate + ': exactly one choice tried');
      if (gate === 'off') {
        eq(handled, true, name + ' arena direct guard OFF: claims no-advance as handled (old)');
        eq(ctx[counter] || 0, 0, name + ' arena direct guard OFF: no counter (old)');
        if (name === 'shark') eq(ctx.sharkContestTakes, 1, 'shark arena guard OFF: Take counted on no-advance (old)');
      } else {
        eq(handled, false, name + ' arena direct guard ON: returns false, never claims');
        eq(ctx[counter], 1, name + ' arena direct guard ON: no-advance counted');
        if (name === 'shark') eq(ctx.sharkContestTakes || 0, 0, 'shark arena guard ON: no Take counted');
      }
    }
    // Via driveContests: OFF spins 400 handler claims; ON bounded
    // (policy false -> harness fallback no-advance terminates).
    for (const gate of ['off', 'on']) {
      clearBlockedEnvs();
      if (gate === 'off') guardOff(); else guardOn();
      fullHp(); sch.kcal = 800;
      stageSynthetic(CHOICES, { arenaSuspended: true });
      const ctx = {};
      installCounter();
      driveContests(Game, policy, ctx);
      restoreChoose();
      if (gate === 'off') {
        eq(chooseCalls, 400, name + ' arena drive guard OFF: spins 400-guard');
      } else {
        eq(chooseCalls, 2, name + ' arena drive guard ON: bounded (1 policy + 1 harness), not 400');
        eq(ctx[counter], 1, name + ' arena drive guard ON: policy counter');
        eq(ctx.harnessContestNoAdvance, 1, name + ' arena drive guard ON: harness counter');
      }
    }
  }

  // (d) POLICY null + thrown (stubbed contestChoose): OFF claims
  // true (throw conflated with no-advance); ON false once, counted,
  // no further choices tried.
  for (const [name, policy, naCounter, threwCounter] of [
    ['capable', capable, 'capContestNoAdvance', 'capContestThrew'],
    ['risk', riskAware, 'riskContestNoAdvance', 'riskContestThrew'],
    ['shark', shark, 'sharkContestNoAdvance', 'sharkContestThrew'],
  ]) {
    for (const kind of ['null', 'thrown']) {
      for (const gate of ['off', 'on']) {
        clearBlockedEnvs();
        if (gate === 'off') guardOff(); else guardOn();
        fullHp(); sch.kcal = 800;
        stageSynthetic(CHOICES);
        let calls = 0;
        Game.contestChoose = function () {
          calls++;
          if (kind === 'thrown') throw new Error('fixture throw');
          return null;
        };
        const ctx = {};
        const handled = policy.contest(Game, ctx);
        restoreChoose();
        eq(calls, 1, name + ' ' + kind + ' gate ' + gate + ': exactly one choice tried');
        if (gate === 'off') {
          eq(handled, true, name + ' ' + kind + ' guard OFF: claims as handled (old conflation)');
        } else {
          eq(handled, false, name + ' ' + kind + ' guard ON: returns false');
          eq(ctx[kind === 'thrown' ? threwCounter : naCounter], 1,
            name + ' ' + kind + ' guard ON: counter fires');
        }
      }
    }
  }
  // (d2) Old-blocked-env single-pick paths under the guard.
  {
    // capable old-env thrown: outer catch -> false, both gates (old).
    for (const gate of ['off', 'on']) {
      clearBlockedEnvs();
      process.env.CAPABLE_BLOCKED_FALLTHROUGH = '0';
      if (gate === 'off') guardOff(); else guardOn();
      fullHp(); sch.kcal = 800;
      stageSynthetic(CHOICES);
      Game.contestChoose = function () { throw new Error('fixture throw'); };
      const handled = capable.contest(Game, {});
      restoreChoose();
      eq(handled, false, 'capable old-env thrown guard ' + gate + ': false (old outer catch preserved)');
    }
    // risk old-env thrown/null: OFF true (old swallow), ON false.
    for (const kind of ['null', 'thrown']) {
      for (const gate of ['off', 'on']) {
        clearBlockedEnvs();
        process.env.RISK_BLOCKED_FALLTHROUGH = '0';
        if (gate === 'off') guardOff(); else guardOn();
        fullHp(); sch.kcal = 800;
        stageSynthetic(CHOICES);
        Game.contestChoose = function () {
          if (kind === 'thrown') throw new Error('fixture throw');
          return null;
        };
        const ctx = {};
        const handled = riskAware.contest(Game, ctx);
        restoreChoose();
        eq(handled, gate === 'on' ? false : true,
          'risk old-env ' + kind + ' guard ' + gate + ': handled=' + handled);
      }
    }
    // harness thrown: already honest both gates (1 call, break).
    for (const gate of ['off', 'on']) {
      clearBlockedEnvs();
      if (gate === 'off') guardOff(); else guardOn();
      stageSynthetic(CHOICES);
      let calls = 0;
      Game.contestChoose = function () { calls++; throw new Error('fixture throw'); };
      driveContests(Game, {}, {});
      restoreChoose();
      eq(calls, 1, 'harness thrown guard ' + gate + ': terminates in 1 call (already honest)');
    }
  }
  clearBlockedEnvs();

  // (e) REAL ADVANCE preserved: arena-start choice {arena,log}
  // with grantWeapon — each policy guard ON returns true, contest
  // suspends, fight live, weapon granted exactly once; re-entry
  // while suspended grants nothing more; resume via
  // _contestArenaAfter ends the contest once.
  // Total spears owned (pack + equipped): the grant displaces the
  // worn melee back to the pack (worn-only return), so pack-only
  // counting would read a displaced spear as a second grant.
  const spearCount = () => (sch.inventory || []).filter(i => i.itemId === 'hunting_spear').length +
    ((sch.equipped && sch.equipped.melee && sch.equipped.melee.itemId === 'hunting_spear') ? 1 : 0);
  for (const [name, policy] of policies) {
    clearBlockedEnvs();
    guardOn();
    fullHp(); sch.kcal = 800;
    sch.equipped = { melee: { itemId: 'starfall_lance', name: 'Starfall lance' },
      ranged: { itemId: 'crude_bow', name: 'Crude bow' } };
    const beforeSpears = spearCount();
    const ac = stageSynthetic([
      { label: 'Take the spear, enter the pit', do: { grantWeapon: 'hunting_spear', arena: { waves: 1 } }, next: 'WIN' },
      { label: 'Refuse', do: {}, next: 'REFUSE' },
    ], { contestId: 'pit' });
    const ctx = {};
    const handled = policy.contest(Game, ctx);
    eq(handled, true, name + ' arena-start guard ON: real advance claimed');
    ok(ac.arenaSuspended, name + ' arena-start: contest suspended for fight');
    ok(Game.tbfight && !Game.tbfight.over, name + ' arena-start: real fight live (driveFights owns it)');
    eq(spearCount() - beforeSpears, 1, name + ' arena-start: weapon granted exactly once');
    // Re-entry while suspended: dead input, no second grant.
    const ctx2 = {};
    eq(policy.contest(Game, ctx2), false, name + ' arena re-entry guard ON: handler returns false');
    eq(spearCount() - beforeSpears, 1, name + ' arena re-entry: no double grant');
    // Resume: fight fled -> _contestArenaAfter ends contest once.
    const arc = Game.state.arenaContest;
    ok(arc, name + ' arena resume: arenaContest routing present');
    Game.tbfight = null;
    Game._contestArenaAfter(arc, 'fled');
    ok(!Game.state.activeContest || Game.state.activeContest.phase === 'done',
      name + ' arena resume: contest ended after fled');
    ok(!ac.arenaSuspended, name + ' arena resume: suspension cleared');
    Game.state.activeContest = null;
    Game.state.arenaContest = null;
  }

  // (f) BLOCKED fallthrough preserved guard ON (all policies):
  // empty-tank summons refusal once -> phone-it-in.
  for (const [name, policy] of policies) {
    clearBlockedEnvs();
    guardOn();
    fullHp(); sch.kcal = 37;
    Game.tbfight = null;
    Game.state.activeContest = null;
    const ac = Game.fireRatingsSummons();
    ok(ac && ac.phases[0].choices.length === 3, name + ' summons staged');
    const ctx = {};
    const before = refusals();
    driveContests(Game, policy, ctx);
    eq(refusals() - before, 1, name + ' blocked guard ON: refusal voiced exactly once');
    eq(ac._approach && ac._approach[0], 1, name + ' blocked guard ON: fell through to phone-it-in');
    ok(!Game.state.activeContest || Game.state.activeContest.phase === 'done',
      name + ' blocked guard ON: contest advanced/ended');
  }
  // (f2) Affordable stunt identical guard on/off (risk surface).
  for (const gate of ['off', 'on']) {
    clearBlockedEnvs();
    if (gate === 'off') guardOff(); else guardOn();
    fullHp(); sch.kcal = 800;
    Game.tbfight = null;
    Game.state.activeContest = null;
    const ac = Game.fireRatingsSummons();
    const before = refusals();
    driveContests(Game, riskAware, {});
    eq(refusals() - before, 0, 'affordable guard ' + gate + ': no refusal');
    eq(ac._approach && ac._approach[0], 0, 'affordable guard ' + gate + ': stunt taken first try');
  }

  guardOn();
  clearBlockedEnvs();
  Game.state.activeContest = null;
  Game.tbfight = null;
  console.log('test-arenafall-b: ' + n + '/' + n + ' passed');
})().catch(e => { console.error(e.stack); process.exitCode = 1; });
