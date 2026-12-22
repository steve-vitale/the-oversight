#!/usr/bin/env node
// test-goals-pressure.js: the goals probe reads what the game reports for
// the pressure goals (docs/PRESSURE-PROPOSAL.md F, approved by Steve
// 2026-12-18), and plays the policy arms only with a policy that plays them.
// The goals themselves read unknown until their part lands (test-goals.js);
// this proves the probe is not blind to the fields they read:
//   waveArrivals()  part A   waves-on-calendar
//   wentDark(), runRoad(), tableWalkLog()  part C   dark-side-tempts
//   earlyCalls()    part A   recorded beside the arrivals, not judged
//   rivalFirsts()   part B   rivals-matter
//   ctx.arm (fightaverse, nofood) to a policy that lists it in honorsArms
//                   parts A and D   waves-on-calendar, food-decisions-matter
// Usage: node scripts/test-goals-pressure.js
'use strict';
require('./sim-harness.js'); // installs the mutation hook before the probe loads
const P = require('./goals-probe.js');
let pass = 0, fail = 0;
const ok = (c, m, d) => { if (c) { pass++; console.log('ok - ' + m); } else { fail++; console.log('FAIL - ' + m + (d ? ' — ' + d : '')); } };

(async () => {
  try {
    // A game that reports nothing yet: every field null, never zero.
    const none = P.readPressure({}, []);
    ok(none.waves.arrivals === null && none.dark.wentDark === null && none.dark.road === null && none.dark.tableWalks === null && none.rivals.firsts === null,
      'a game with none of the functions reads null for every pressure field', JSON.stringify(none));
    // A game that reports them: each read as given.
    const G = {
      waveArrivals: () => ({ 2: 12, 3: 31 }),
      wentDark: () => ['v1', 'v4'],
      earlyCalls: () => [{ wave: 3, day: 22, village: 'haven', dueDay: 30, by: 'p' }],
      runRoad: () => 'dark',
      tableWalkLog: () => [{ road: 'dark', path: 'feared', outcome: 'rockbottom' }],
      rivalFirsts: () => [{ village: 'ov_1', what: 'rung', day: 44 }],
    };
    const tel = [{ type: 'combat_start', wave: 3, day: 40, php: 80 }, { type: 'combat_end', day: 40, php: 55 }, { type: 'combat_start', wave: 3, day: 41 }, { type: 'combat_start', wave: 1, day: 41, php: 90 }, { type: 'combat_end', day: 41, php: 90 }, { type: 'combat_end', wave: 5 }];
    const got = P.readPressure(G, tel, { 12: 7, 40: 3 });
    ok(JSON.stringify(got.waves.arrivals) === JSON.stringify({ 2: 12, 3: 31 }), 'waves: the arrival days the game reports are read', JSON.stringify(got.waves));
    ok(JSON.stringify(got.waves.fought) === JSON.stringify({ 1: 1, 3: 2 }), 'waves: the waves fought come from combat_start telemetry', JSON.stringify(got.waves.fought));
    ok(JSON.stringify(got.waves.foughtByDay) === JSON.stringify({ 40: 3, 41: 3 }), 'waves: the deadliest wave fought each day', JSON.stringify(got.waves.foughtByDay));
    ok(JSON.stringify(got.hpLostByDay) === JSON.stringify({ 12: 7, 40: 28 }), 'HP lost by day: outside fights as noted, plus the bearer\'s HP across a fight (80 to 55 on day 40); a fight with no loss adds nothing', JSON.stringify(got.hpLostByDay));
    ok(got.waves.earlyCalls.length === 1 && got.waves.earlyCalls[0].dueDay === 30, 'waves: an early call is recorded beside the arrivals', JSON.stringify(got.waves.earlyCalls));
    ok(got.dark.wentDark === 2 && got.dark.road === 'dark' && got.dark.tableWalks.length === 1 && got.dark.tableWalks[0].outcome === 'rockbottom', 'dark: who went dark, the run\'s road and its Table walks are read', JSON.stringify(got.dark));
    ok(got.rivals.firsts.length === 1 && got.rivals.firsts[0].what === 'rung', 'rivals: a rival first is read', JSON.stringify(got.rivals));
    const before = G.waveArrivals();
    got.waves.arrivals[2] = 99;
    ok(G.waveArrivals()[2] === before[2], 'the probe keeps a copy: a run\'s record never changes the game');
    // A function that throws reads null, and says so.
    const warn0 = console.warn; let warned = '';
    console.warn = (m) => { warned += m; };
    const bad = P.readPressure({ rivalFirsts: () => { throw new Error('boom'); } }, []);
    console.warn = warn0;
    ok(bad.rivals.firsts === null && /rivalFirsts: boom/.test(warned), 'a function that throws reads null and is reported');

    // The policy arms.
    ok(P.POLICY_ARMS.includes('fightaverse') && P.POLICY_ARMS.includes('nofood') && P.ARMS.includes('fightaverse') && P.ARMS.includes('nofood'), 'fightaverse and nofood are probe arms, played by the policy');
    ok(!P.honorsArm({}, 'fightaverse') && P.honorsArm({ honorsArms: ['nofood'] }, 'nofood') && P.honorsArm({}, 'fed'), 'a policy arm runs only for a policy that lists it; the probe\'s own arms always');
    let refused = '';
    try { await P.probe({ seed: 7, policyName: 'capable', days: 1, arm: 'nofood' }); } catch (e) { refused = String(e && e.message); }
    ok(/does not play the nofood arm/.test(refused), 'a policy that does not play an arm is refused, never run as if it did', refused);
    // A policy that plays it hears which arm it is in (ctx.arm).
    const cap = require('./policies/capable.js').capable;
    const setup0 = cap.setup, daily0 = cap.daily, arms0 = cap.honorsArms;
    let seen = null, seenDaily = null;
    cap.honorsArms = ['fightaverse'];
    cap.setup = function (Gm, ctx) { if (seen == null) seen = ctx && ctx.arm; return setup0 ? setup0.apply(this, arguments) : undefined; };
    cap.daily = function (Gm, ctx) { if (seenDaily == null) seenDaily = ctx && ctx.arm; return daily0 ? daily0.apply(this, arguments) : undefined; };
    let out = null;
    try { out = await P.probe({ seed: 7, policyName: 'capable', days: 1, arm: 'fightaverse' }); }
    finally { cap.setup = setup0; cap.daily = daily0; cap.honorsArms = arms0; }
    ok(seen === 'fightaverse' && seenDaily === 'fightaverse', 'the policy is told its arm (ctx.arm), at setup and every day', String(seen) + ' ' + String(seenDaily));
    ok(out && out.arm === 'fightaverse' && out.pressure && out.pressure.hpLostByDay && typeof out.pressure.hpLostByDay === 'object' && out.pressure.waves && 'arrivals' in out.pressure.waves && out.pressure.dark && 'wentDark' in out.pressure.dark && out.pressure.rivals && 'firsts' in out.pressure.rivals,
      'a run records the pressure fields', JSON.stringify(out && out.pressure));
  } catch (e) {
    console.error(e);
    ok(false, 'test ran without throwing', String(e && e.stack || e));
  }
  console.log(`${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})();
