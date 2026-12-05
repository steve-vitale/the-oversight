#!/usr/bin/env node
// test-vetvoice-b.js — proof for the veterans-bind villager voice
// (arm sim-vetvoice-b, Loop B fleshout-loop-b-20261205T0330Z).
// Prereg: evidence/2026-12-05/sim-vetvoice-b-prereg.md bars A–D.
//
// THE GAP (sim-standing199-b census): 992 pin-days, 100% defer5,
// veterans-bound 990/992, villager-silent — _standingShortfallVoice
// requires veterans >= 2, so the dominant bind (fewer than 2 living
// wave-4 veterans) is never named by anyone in the village.
//
// THE BUILD (src/js/standing.js `_standingVeteranVoice`, hooked from
// game.js `villageBriefing`): under defer5 with veterans short, a
// living villager names the bind at the morning briefing — count,
// demand, who the one veteran is, remedy — first firing + 7-day
// cadence, dedicated RNG stream, default ON, VETVOICE=0 opt-out.
//
// Staging: encounter-realistic geared party (standing199-b pattern:
// hatchet + hide armor, tricks known, war standing 200) so veterans
// is the SOLE bind unless a leg deliberately strips a bar.
// Usage: node scripts/test-vetvoice-b.js
'use strict';
const H = require('./sim-harness');

let pass = 0, fail = 0;
const failures = [];
function check(name, cond, extra) {
  if (cond) { pass++; console.log('  ok: ' + name); }
  else { fail++; failures.push(name); console.log('  FAIL: ' + name + (extra ? ' — ' + extra : '')); }
}
const MARK = /blooded fighters (alive at once|the fifth draft)/;

function captureSay(Game) {
  const lines = [];
  const orig = Game.say;
  Game.say = function () {
    try {
      const arg = arguments.length ? arguments[0] : null;
      if (typeof arg === 'string') lines.push(String(arg));
    } catch (e) {}
    return orig.apply(this, arguments);
  };
  return lines;
}

// opts: { day, veterans, warPoints, stripWeapons, roster }
function stage(Game, opts) {
  opts = opts || {};
  const st = Game.state;
  const day = opts.day || 90;
  st.scholar.day = day;
  st.systemArrived = true;
  st._standingPeakWave = 4;
  st._vetVoice = undefined;
  st._shortfallVoice = undefined;
  if (!Game.__vetvoiceFullRoster) Game.__vetvoiceFullRoster = (st.village.roster || []).slice();
  st.village.roster = opts.roster === 'scholar-only' ? [Game.villagerId] : Game.__vetvoiceFullRoster.slice();
  const roster = (st.village.roster || []).filter(id => id !== Game.villagerId);
  st.scholar.equipped = { melee: { itemId: 'starfall_lance', name: 'Starfall lance' },
    ranged: { itemId: 'crude_bow', name: 'Crude bow' }, torso: { itemId: 'hide_armor' } };
  st.scholar.inventory = [];
  for (const id of roster.slice(0, 8)) {
    const p = Game.getPerson(id);
    if (!p) continue;
    p.items = opts.stripWeapons
      ? [{ itemId: 'hide_armor', units: 1 }]
      : [{ itemId: 'hatchet', units: 1 }, { itemId: 'hide_armor', units: 1 }];
    p.equipped = opts.stripWeapons ? { torso: { itemId: 'hide_armor' } }
      : { melee: { itemId: 'hatchet' }, torso: { itemId: 'hide_armor' } };
    p.stashed = []; p.dead = false;
  }
  st.feastLog = [];
  const L = Game.ledgerState();
  for (let w = 1; w <= 5; w++) { L[w].points = 0; L[w].perType = {}; L[w].perTypeX = {}; }
  L[4].points = opts.warPoints == null ? 8 : opts.warPoints; // 8*25=200 war
  st.monsterCounters = {};
  const withCounter = (Game.data.monsters || []).filter(m => m && m.counter).slice(0, 3);
  for (const m of withCounter) st.monsterCounters[m.id] = true;
  st.waveKillLog = [];
  const vets = roster.slice(0, opts.veterans == null ? 0 : opts.veterans);
  vets.forEach((vid, i) => st.waveKillLog.push({ by: vid, w: 4, mid: ['suburb', 'eulogy'][i % 2], day: day - 1 }));
  return { vets, roster };
}

async function oneSeed(seed) {
  console.log('\n== seed ' + seed + ' ==');
  const { Game } = await H.loadGame({ seed: seed, mode: 'competent', fullTelemetry: false });
  await H.setupGame(Game);
  for (const m of ['_standingVeteranVoice', '_standingShortfallVoice', 'standingDeferral',
    'waveCombatReadiness', 'livingVeteranIds', 'villageBriefing']) {
    check('api ' + m + ' exists', typeof Game[m] === 'function');
  }
  const lines = captureSay(Game);
  const last = () => lines[lines.length - 1] || '';

  // A/B: zero veterans, sole bind — fires, names none-of-two + remedy.
  let stg = stage(Game, { day: 90, veterans: 0 });
  let rd5 = Game.waveCombatReadiness(5);
  check('staged 0-vet: defer5 veterans sole bind',
    Game.standingDeferral(5).deferred && rd5.short.length === 1 && rd5.short[0] === 'veterans',
    JSON.stringify(rd5));
  let n = lines.length;
  check('0-vet voice fires', Game._standingVeteranVoice() === true && lines.length === n + 1);
  console.log('  line: ' + last());
  check('0-vet line: marker + nobody/not-one + two demanded',
    MARK.test(last()) && /(Not one of us|Nobody here|not one of us)/.test(last()) && /\btwo\b/i.test(last()));
  check('0-vet line: no co-clause when sole bind', !/isn't only that/.test(last()));
  check('line never names wave-5 title / standing points',
    !/Producers/i.test(last()) && !/\b199\b/.test(last()) && !/SYSTEM/i.test(last()));

  // Cadence: same day + day+3 silent, day+7 fires.
  n = lines.length;
  check('cadence: silent repeat same day', Game._standingVeteranVoice() === false && lines.length === n);
  Game.state.scholar.day = 93;
  check('cadence: silent 3 days later', Game._standingVeteranVoice() === false && lines.length === n);
  Game.state.scholar.day = 97;
  check('cadence: fires again 7 days later', Game._standingVeteranVoice() === true && lines.length === n + 1);
  console.log('  line: ' + last());

  // A/B: one veteran — named, one-of-two, remedy is a second living killer.
  stg = stage(Game, { day: 110, veterans: 1 });
  rd5 = Game.waveCombatReadiness(5);
  check('staged 1-vet: veterans 1 of 2 short', rd5.veterans === 1 && rd5.short.includes('veterans'));
  n = lines.length;
  check('1-vet voice fires', Game._standingVeteranVoice() === true && lines.length === n + 1);
  console.log('  line: ' + last());
  const vetName = Game.firstRef(stg.vets[0]);
  check('1-vet line names the living veteran', !!vetName && last().includes(vetName), 'vet=' + vetName);
  check('1-vet line: marker + one-of-two', MARK.test(last()) && /\bone\b/i.test(last()) && /\btwo\b/i.test(last()));
  check('1-vet speaker is not the veteran named',
    !last().startsWith(vetName + ':'), last());

  // Co-bind honesty: weapons stripped too — clause names it.
  stage(Game, { day: 120, veterans: 1, stripWeapons: true });
  rd5 = Game.waveCombatReadiness(5);
  check('staged co-bind: veterans + weapons short',
    rd5.short.includes('veterans') && rd5.short.includes('weapons'), JSON.stringify(rd5.short));
  n = lines.length;
  check('co-bind voice fires', Game._standingVeteranVoice() === true && lines.length === n + 1);
  console.log('  line: ' + last());
  check('co-bind line names weapons shortfall too',
    /isn't only that/.test(last()) && /carry a weapon/.test(last()));

  // D silence legs.
  stage(Game, { day: 130, veterans: 2 }); // released: pair held, geared
  n = lines.length;
  check('silent (i): released, pair held', Game._standingVeteranVoice() === false && lines.length === n);
  stage(Game, { day: 130, veterans: 2, stripWeapons: true }); // armed-short shape
  n = lines.length;
  check('silent (ii): veterans held, weapons short (other voice territory)',
    Game._standingVeteranVoice() === false && lines.length === n);
  stage(Game, { day: 20, veterans: 0, warPoints: 0 }); // early game
  n = lines.length;
  check('silent (iii): early game, no deferral', Game._standingVeteranVoice() === false && lines.length === n);
  stage(Game, { day: 140, veterans: 0 });
  process.env.VETVOICE = '0';
  n = lines.length;
  const optOut = Game._standingVeteranVoice();
  delete process.env.VETVOICE;
  check('silent (vi): VETVOICE=0 opt-out', optOut === false && lines.length === n);
  // (v) no living speaker: fake context, condition staged, nobody home.
  const stD = stage(Game, { day: 140, veterans: 1 });
  n = lines.length;
  const fake = {
    state: Game.state, villagerId: Game.villagerId,
    standingDeferral: () => ({ deferred: true }),
    waveCombatReadiness: () => ({ veterans: 1, armored: 4, armed: 6, tricks: 3,
      demand: { veterans: 2, armored: 4, armed: 6, tricks: 3 }, short: ['veterans'] }),
    livingVeteranIds: () => stD.vets,
    getPerson: () => null,
    firstRef: Game.firstRef.bind(Game),
    mulberry32: Game.mulberry32.bind(Game),
    _hashStr: Game._hashStr.bind(Game),
    say: (t) => lines.push(String(t)),
  };
  check('silent (v): condition holds but no living speaker',
    Game._standingVeteranVoice.call(fake) === false && lines.length === n);

  // Hook: villageBriefing fires it under the bind, silent released.
  stage(Game, { day: 150, veterans: 0 });
  n = lines.length;
  Game.villageBriefing();
  check('hook: villageBriefing fires vetvoice', lines.length === n + 1 && MARK.test(last()),
    'emitted ' + (lines.length - n));
  stage(Game, { day: 157, veterans: 2 });
  n = lines.length;
  Game.villageBriefing();
  check('hook: villageBriefing silent when released', lines.length === n,
    'emitted ' + (lines.length - n) + ' ' + last());
}

async function rngNeutrality(seed) {
  const a = await H.loadGame({ seed: seed, mode: 'competent', fullTelemetry: false });
  await H.setupGame(a.Game);
  stage(a.Game, { day: 90, veterans: 1 });
  const drawsA = [Math.random(), Math.random(), Math.random(), Math.random()];
  const b = await H.loadGame({ seed: seed, mode: 'competent', fullTelemetry: false });
  await H.setupGame(b.Game);
  stage(b.Game, { day: 90, veterans: 1 });
  captureSay(b.Game);
  const firedB = b.Game._standingVeteranVoice();
  const drawsB = [Math.random(), Math.random(), Math.random(), Math.random()];
  check('RNG: voice fires in neutrality check', firedB === true);
  check('RNG: main-stream draws identical with/without voice (say consumes none)',
    drawsA.every((v, i) => v === drawsB[i]), 'A=' + drawsA.join(',') + ' B=' + drawsB.join(','));
}

async function main() {
  for (const seed of [7, 42]) await oneSeed(seed);
  await rngNeutrality(7);
  console.log('\nvetvoice-b: ' + pass + ' passed, ' + fail + ' failed' +
    (fail ? ' — ' + failures.join('; ') : ''));
  process.exit(fail ? 1 : 0);
}
main().catch(e => { console.error('TEST FAIL', e); process.exit(1); });
