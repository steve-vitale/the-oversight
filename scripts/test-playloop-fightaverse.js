#!/usr/bin/env node
// test-playloop-fightaverse.js: the play loop plays the fightaverse probe arm
// (goals-probe.js POLICY_ARMS; docs/EVALUATION.md: "a policy object lists
// them in honorsArms and reads ctx.arm"). With ctx.arm === 'fightaverse' it
// avoids every fight it can: no first strike, no work beside a monster, no
// fight and no creep at held ground (a beaten holder's prize is still
// taken), no fight answer to a raid, no patrol, no early wave call, and it
// runs from a fight by the card's clear way out (and capable's shouldFlee,
// which the classic fight goes through). Every check has its control: the
// same scene without the arm does the fight. Stubs stand in for the screens
// (as test-playloop-sense.js does); the last check is a real one-day probe.
// Usage: node scripts/test-playloop-fightaverse.js
'use strict';
const path = require('path');
const ROOT = path.resolve(__dirname, '..');
const PL = require(path.join(ROOT, 'scripts', 'policies', 'playloop.js'));
const CAP = require(path.join(ROOT, 'scripts', 'policies', 'capable.js'));
const PROBE = require(path.join(ROOT, 'scripts', 'goals-probe.js'));

let pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; process.stdout.write('ok - ' + name + '\n'); }
  else { fail++; process.stdout.write('FAIL - ' + name + (extra ? ' :: ' + extra : '') + '\n'); }
}
const AV = () => ({ arm: 'fightaverse' });

// A place with one monster on it, as the standoff read draws it.
function monsterP(sd, o) {
  o = o || {};
  const calls = [];
  const sc = { day: 4, health: 90 };
  return {
    calls,
    over: () => false, inCombat: () => false, part: () => 0, playerMonster: () => null,
    st: () => ({ scholar: sc, village: { party: [] }, codex: { monsters: {} }, journey: o.journey || null }),
    status: () => ({ pantryDays: o.days == null ? 4 : o.days }),
    standoffRead: () => sd,
    standoffStrike: () => { calls.push('strike'); return { ok: true }; },
    standoffGoPlan: () => { calls.push('goplan'); return { ok: true, kind: 'edge' }; },
    standoffWalkOut: () => { calls.push('walkout'); return { ok: true }; },
    standoffMove: (id) => { calls.push('move:' + id); return { ok: true }; },
  };
}
// Held ground with a holder the party reads as beatable, and a fair creep.
function heldP() {
  const calls = [];
  const sc = { day: 9, health: 100 };
  return {
    calls,
    st: () => ({ scholar: sc }),
    status: () => ({ pantryDays: 1 }),
    heldHereActions: () => [
      { id: 'fight', held: 'h1', odds: { allies: 2, combat: 1, knows: true, threat: 'a hard fight' } },
      { id: 'creep', held: 'h1', ok: true, priced: true, alert: 0.2 },
    ],
    heldAct: (h, id) => { calls.push(id); return { ok: true }; },
  };
}

(async () => {
  // 0. The contract: the arm is listed, so the probe will run it.
  // 2026-12-22: the play loop also plays nofood now (w9), so the control is the
  // same policy without this arm on its list.
  ok('playloop lists fightaverse in honorsArms (the probe runs it)', PROBE.honorsArm(PL.playloop, 'fightaverse') && !PROBE.honorsArm({ ...PL.playloop, honorsArms: ['nofood'] }, 'fightaverse'));

  // 1. First strike at a kind the side has beaten, unaware of you.
  {
    const sd = { mid: 'gallowdeer', name: 'Gallowdeer', aware: 'unaware', shown: true };
    const a = monsterP(sd), ca = { plKinds: { gallowdeer: 'beaten' } };
    const ra = PL.sense.handleMonster(a, ca);
    ok('control: without the arm the bot strikes first', ra === 'fight' && a.calls[0] === 'strike', JSON.stringify(a.calls));
    const b = monsterP(sd), cb = Object.assign(AV(), { plKinds: { gallowdeer: 'beaten' } });
    const rb = PL.sense.handleMonster(b, cb);
    ok('fightaverse: no first strike, the place is left', rb === 'leave' && !b.calls.includes('strike') && cb.plAverseStandoff === 1, JSON.stringify({ rb, calls: b.calls }));
  }
  // 2. Working beside an unaware monster at the day's place, pantry short.
  {
    const sd = { mid: 'x', aware: 'unaware', shown: true };
    const journey = { kind: 'forage', at: 3, path: [1, 2, 3] };
    const a = monsterP(sd, { days: 1, journey }), ca = { plToday: { kind: 'forage', worked: false } };
    ok('control: without the arm the bot works beside it', PL.sense.handleMonster(a, ca) === 'work');
    const b = monsterP(sd, { days: 1, journey }), cb = Object.assign(AV(), { plToday: { kind: 'forage', worked: false } });
    ok('fightaverse: it does not work beside a monster', PL.sense.handleMonster(b, cb) === 'leave' && !cb.plWorkNear);
  }
  // 3. Held ground: a holder that reads as beatable, a fair creep.
  {
    const a = heldP();
    ok('control: without the arm the holder is fought', PL.held.handleHeld(a, {}) === 'fight' && a.calls[0] === 'fight', JSON.stringify(a.calls));
    const b = heldP(), cb = AV();
    const rb = PL.held.handleHeld(b, cb);
    ok('fightaverse: no fight and no creep at held ground', rb == null && !b.calls.includes('fight') && !b.calls.includes('creep') && cb.plAverseHeldPassed === 1, JSON.stringify({ rb, calls: b.calls }));
  }
  // 4. A raid the pantry cannot carry, a few at home: the fight answer.
  {
    const raidP = () => ({ status: () => ({ pantryDays: 1, rosterCount: 4 }), havenPeople: () => [1, 2, 3, 4], view: { pantryKcal: () => 2000 }, st: () => ({ scholar: { health: 90 } }) });
    const card = { kind: 'raiddef', text: 'Raiders want 9000 kcal.', choices: [{ id: 'give' }, { id: 'hold' }, { id: 'fight' }] };
    const a = PL.sense.askChoice(raidP(), card, {});
    ok('control: without the arm a short Haven fights the raid', a && a.id === 'fight', JSON.stringify(a));
    const cb = AV();
    const b = PL.sense.askChoice(raidP(), card, cb);
    ok('fightaverse: the raid is paid, not fought', b && b.id === 'give' && cb.plAverseRaidGive === 1, JSON.stringify(b));
  }
  // 5. A theft yesterday: the watch is posted (a patrol hunts what roams).
  {
    const watchP = () => {
      const calls = [];
      return {
        calls,
        st: () => ({ scholar: { day: 10 }, village: { assignments: {}, visitors: [] } }),
        status: () => ({ rosterCount: 8, pantryDays: 4 }),
        havenPeople: () => [{ vid: 'v1', acts: [{ id: 'ask', opts: [{ id: 'patrol', sub: 'A natural at it.' }] }] }],
        havenPersonDo: (vid, a, t) => { calls.push(a + ':' + t); return { ok: true }; },
      };
    };
    const a = watchP();
    PL.sense.postWatch(a, { plTheftDay: 9 });
    ok('control: without the arm a patrol is asked after a theft', a.calls.includes('ask:patrol'), JSON.stringify(a.calls));
    const b = watchP(), cb = Object.assign(AV(), { plTheftDay: 9 });
    PL.sense.postWatch(b, cb);
    ok('fightaverse: no patrol is posted', !b.calls.length && cb.plAverseNoPatrol === 1, JSON.stringify(b.calls));
  }
  // 6. The early call: a harder act is a fight sought.
  {
    const row = { id: 'wave:call', sub: 'Price: 1 new kind (Hushwolf) hunts from tonight' };
    const haven = { st: () => ({ village: { roster: ['p', 'v1'], health: {} }, scholar: { health: 100 }, villagerId: 'p' }), status: () => ({ pantryDays: 30, rosterCount: 8 }), havenPeople: () => [], view: { pantryKcal: () => 1e5 } };
    let pressed = 0;
    const ca = {};
    PL.early.earlyCall(haven, ca, [row], 30, () => { pressed++; return { ok: true }; });
    ok('control: without the arm a fed, whole Haven calls it', pressed === 1 && ca.plEarlyCall === 1, JSON.stringify(ca));
    pressed = 0;
    const cb = AV();
    PL.early.earlyCall(haven, cb, [row], 30, () => { pressed++; return { ok: true }; });
    ok('fightaverse: the next wave is never called early', !pressed && cb.plEarlyCallPassed_fightaverse === 1, JSON.stringify(cb));
  }
  // 7. In a fight (the choice card): the clear way out with the fewest blows.
  {
    const fightP = () => {
      const calls = [];
      const v = { mine: true, fight: 'f1', round: 1, moveLeft: 2, acted: false, scene: { you: { x: 1, y: 1 }, foes: [] },
        choices: [{ id: 'attack:a' }, { id: 'escape:n', check: { clear: true, blows: [1, 2] } }, { id: 'escape:s', check: { clear: true, blows: [1] } }, { id: 'escape:e', check: { clear: false, blows: [] } }] };
      return { calls, fightChoices: () => v, fightChoose: (id) => { calls.push(id); return { ok: true }; }, st: () => ({ scholar: {} }), over: () => false };
    };
    const st0 = () => ({ id: 'f1', st: { log: [], kitWant: null } });
    const a = fightP();
    PL.averse.choiceFight(a, { plFight: st0(), _quiet: true });
    ok('control: without the arm the bot does not run', !a.calls.some(c => /^escape:/.test(c)), JSON.stringify(a.calls));
    const b = fightP(), cb = Object.assign(AV(), { plFight: st0() });
    const rb = PL.averse.choiceFight(b, cb);
    ok('fightaverse: it runs by the clear way with the fewest blows', rb === true && b.calls[0] === 'escape:s' && cb.plAverseRan === 1, JSON.stringify(b.calls));
  }
  // 8. The classic fight (capable's shouldFlee): a fight it would stand in.
  {
    const G = { state: {} }, p = { hp: 100, maxHp: 100 }, mons = [{ hp: 10, maxHp: 10 }];
    ok('control: full health, a small foe, turn 2: capable stands', CAP.shouldFlee(G, {}, { turn: 2, hpHist: [] }, {}, p, mons) === false);
    const st = { turn: 2, hpHist: [] };
    ok('fightaverse: capable\'s shouldFlee leaves it', CAP.shouldFlee(G, AV(), st, {}, p, mons) === true && st.why === 'fightaverse');
    ok('fightaverse: a sealed fight (the arena) is not fled', CAP.shouldFlee({ state: { arenaContest: {} } }, AV(), { turn: 2, hpHist: [] }, {}, p, mons) === false);
  }
  // 9. The probe runs the arm for the play loop and tells it (ctx.arm).
  {
    const pl = PL.playloop, setup0 = pl.setup;
    let seen = null;
    pl.setup = function (Gm, ctx) { if (seen == null) seen = ctx && ctx.arm; return setup0.apply(this, arguments); };
    let out = null, err = '';
    try { out = await PROBE.probe({ seed: 7, policyName: 'playloop', days: 1, arm: 'fightaverse' }); }
    catch (e) { err = String(e && e.stack || e); }
    finally { pl.setup = setup0; }
    ok('a real one-day probe of playloop in the fightaverse arm runs and tells it its arm', out && out.arm === 'fightaverse' && seen === 'fightaverse', err || JSON.stringify({ arm: out && out.arm, seen }));
  }
  console.log(`${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})();
