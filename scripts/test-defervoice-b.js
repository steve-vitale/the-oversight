#!/usr/bin/env node
// test-defervoice-b.js — proof for defer4 veterans-bind voice +
// speaker-rotation memory (arm sim-defervoice-b, Loop B
// fleshout-loop-b-20261205T0430Z).
// Prereg: evidence/2026-12-05/sim-defervoice-b-prereg.md bars A–E.
//
// THE GAPS (sim-vetvoice-b findings): (a) defer4 veterans bind
// (held at 99, demand 1 living wave-3 veteran) villager-silent —
// vetvoice scoped defer5 only. (b) speaker repetition on long
// pins (Everton 4/4, Valeria 5 of last 6) — pick had no memory.
//
// THE BUILD (standing.js `_standingDeferVoice` +
// `_standingVoiceSpeaker`, hooked from game.js villageBriefing):
// defer4 voice same shape one draft down; shared rotation memory
// (least-spoken, never previous speaker when others eligible)
// across defer4+defer5 veteran voices; DEFERVOICE=0 disables
// both (before leg = master exactly); defer4 same-briefing
// precedence, defer5 cadence unconsumed.
//
// Staging: encounter-gear party (vetvoice pattern: hatchet + hide
// armor, tricks known, war standing 100) so veterans is the SOLE
// bind unless a leg deliberately strips a bar.
// Usage: node scripts/test-defervoice-b.js
'use strict';
const H = require('./sim-harness');

let pass = 0, fail = 0;
const failures = [];
function check(name, cond, extra) {
  if (cond) { pass++; console.log('  ok: ' + name); }
  else { fail++; failures.push(name); console.log('  FAIL: ' + name + (extra ? ' — ' + extra : '')); }
}
const MARK = /blooded fighter the fourth draft waits for/;
const VETMARK = /blooded fighters (alive at once|the fifth draft)/;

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
const speakerOf = (line) => String(line).split(': "')[0];

// opts: { day, veterans (wave-3 killers), warWave, warPoints,
//         stripWeapons, keepMemory }
function stage(Game, opts) {
  opts = opts || {};
  const st = Game.state;
  const day = opts.day || 60;
  st.scholar.day = day;
  st.systemArrived = true;
  st._standingPeakWave = 0;
  st._vetVoice = undefined;
  st._shortfallVoice = undefined;
  if (!opts.keepMemory) st._standingVoiceSpeakers = undefined;
  if (!Game.__deferFullRoster) Game.__deferFullRoster = (st.village.roster || []).slice();
  st.village.roster = Game.__deferFullRoster.slice();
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
  L[opts.warWave || 3].points = opts.warPoints == null ? 4 : opts.warPoints; // 4*25=100 war
  st.monsterCounters = {};
  const withCounter = (Game.data.monsters || []).filter(m => m && m.counter).slice(0, 3);
  for (const m of withCounter) st.monsterCounters[m.id] = true;
  st.waveKillLog = [];
  const vets = roster.slice(0, opts.veterans == null ? 0 : opts.veterans);
  vets.forEach((vid) => st.waveKillLog.push({ by: vid, w: 3, mid: 'suburb', day: day - 1 }));
  return { vets, roster };
}

async function oneSeed(seed) {
  console.log('\n== seed ' + seed + ' ==');
  const { Game } = await H.loadGame({ seed: seed, mode: 'competent', fullTelemetry: false });
  await H.setupGame(Game);
  for (const m of ['_standingDeferVoice', '_standingVoiceSpeaker', '_standingVeteranVoice',
    'standingDeferral', 'waveCombatReadiness', 'livingVeteranIds', 'villageBriefing']) {
    check('api ' + m + ' exists', typeof Game[m] === 'function');
  }
  const lines = captureSay(Game);
  const last = () => lines[lines.length - 1] || '';

  // A/B: zero veterans, sole bind — fires, names nobody + remedy.
  let stg = stage(Game, { day: 60, veterans: 0 });
  let rd4 = Game.waveCombatReadiness(4);
  check('staged 0-vet: defer4 veterans sole bind',
    Game.standingDeferral(4).deferred && rd4.short.length === 1 && rd4.short[0] === 'veterans',
    JSON.stringify(rd4));
  let n = lines.length;
  check('0-vet defer voice fires', Game._standingDeferVoice() === true && lines.length === n + 1);
  console.log('  line: ' + last());
  check('0-vet line: marker + nobody/not-one + third-draft remedy',
    MARK.test(last()) && /(not one of us|nobody)/i.test(last()) && /third-draft beast/.test(last()));
  check('0-vet line: no co-clause when sole bind', !/isn't only that/.test(last()));
  check('line never names wave titles / 99 / standing points',
    !/Mirror Draft|Final Draft|Producers/i.test(last()) && !/\b99\b/.test(last()));

  // Cadence + rotation: same day + day+3 silent, day+7 fires,
  // different speaker.
  const firstSpeaker = speakerOf(last());
  n = lines.length;
  check('cadence: silent repeat same day', Game._standingDeferVoice() === false && lines.length === n);
  Game.state.scholar.day = 63;
  check('cadence: silent 3 days later', Game._standingDeferVoice() === false && lines.length === n);
  Game.state.scholar.day = 67;
  check('cadence: fires again 7 days later', Game._standingDeferVoice() === true && lines.length === n + 1);
  console.log('  line: ' + last());
  check('rotation: second speaker differs from first',
    speakerOf(last()) !== firstSpeaker, firstSpeaker + ' -> ' + speakerOf(last()));

  // E staged: 7 weekly firings, least-spoken balancing.
  stage(Game, { day: 90, veterans: 0 });
  const poolSize = stg.roster.length;
  const speakers = [];
  for (let i = 0; i < 7; i++) {
    Game.state.scholar.day = 90 + i * 7;
    Game.state._vetVoice = {}; // cadence satisfied by 7d steps; reset store only
    if (Game._standingDeferVoice()) speakers.push(speakerOf(last()));
  }
  console.log('  rotation speakers: ' + speakers.join(', '));
  check('rotation: 7 firings all speak', speakers.length === 7);
  check('rotation: no consecutive repeat',
    speakers.every((s, i) => i === 0 || s !== speakers[i - 1]));
  const counts = {};
  for (const s of speakers) counts[s] = (counts[s] || 0) + 1;
  check('rotation: nobody > ceil(7/2)=4, distinct >= min(7,pool)',
    Math.max(...Object.values(counts)) <= 4 &&
    Object.keys(counts).length >= Math.min(7, poolSize),
    JSON.stringify(counts) + ' pool=' + poolSize);
  check('rotation: every fired line carries marker',
    lines.filter(l => /fourth draft/.test(l)).every(l => MARK.test(l)));

  // Memory survives state-shaped JSON round-trip (save/load shape;
  // Game.save never stubbed).
  const memBefore = JSON.parse(JSON.stringify(Game.state._standingVoiceSpeakers));
  Game.state._standingVoiceSpeakers = memBefore;
  Game.state.scholar.day = 200;
  Game.state._vetVoice = {};
  const prevLast = speakerOf(last());
  check('memory round-trip: fires after restore', Game._standingDeferVoice() === true);
  check('memory round-trip: previous speaker not re-picked',
    speakerOf(last()) !== prevLast, prevLast + ' -> ' + speakerOf(last()));

  // Co-bind honesty: weapons stripped too — clause names it.
  stage(Game, { day: 220, veterans: 0, stripWeapons: true });
  rd4 = Game.waveCombatReadiness(4);
  check('staged co-bind: veterans + weapons short',
    rd4.short.includes('veterans') && rd4.short.includes('weapons'), JSON.stringify(rd4.short));
  n = lines.length;
  check('co-bind voice fires', Game._standingDeferVoice() === true && lines.length === n + 1);
  console.log('  line: ' + last());
  check('co-bind line names weapons shortfall too',
    /isn't only that/.test(last()) && /carry a weapon/.test(last()));

  // D silence legs.
  stage(Game, { day: 240, veterans: 1 }); // veteran held, geared: released
  n = lines.length;
  check('silent (i): veteran held / released',
    Game._standingDeferVoice() === false && lines.length === n,
    JSON.stringify(Game.waveCombatReadiness(4).short));
  stage(Game, { day: 240, veterans: 1, stripWeapons: true }); // armed-short shape
  n = lines.length;
  check('silent (ii): veteran held, weapons short (not this voice)',
    Game._standingDeferVoice() === false && lines.length === n);
  stage(Game, { day: 20, veterans: 0, warPoints: 0 }); // early game
  n = lines.length;
  check('silent (iii): early game, no deferral',
    Game._standingDeferVoice() === false && lines.length === n);
  stage(Game, { day: 260, veterans: 0 });
  process.env.DEFERVOICE = '0';
  n = lines.length;
  const memSnapshot = JSON.stringify(Game.state._standingVoiceSpeakers || null);
  const optOut = Game._standingDeferVoice();
  const memUnchanged = JSON.stringify(Game.state._standingVoiceSpeakers || null) === memSnapshot;
  delete process.env.DEFERVOICE;
  check('silent (vi): DEFERVOICE=0 opt-out, rotation memory untouched',
    optOut === false && lines.length === n && memUnchanged);
  // (v) no living speaker: fake context, condition staged, nobody home.
  stage(Game, { day: 270, veterans: 0 });
  n = lines.length;
  const fake = {
    state: Game.state, villagerId: Game.villagerId,
    standingDeferral: () => ({ deferred: true }),
    waveCombatReadiness: () => ({ veterans: 0, armored: 3, armed: 5, tricks: 3,
      demand: { veterans: 1, armored: 3, armed: 5, tricks: 3 }, short: ['veterans'] }),
    getPerson: () => null,
    firstRef: Game.firstRef.bind(Game),
    mulberry32: Game.mulberry32.bind(Game),
    _hashStr: Game._hashStr.bind(Game),
    _standingVoiceSpeaker: Game._standingVoiceSpeaker.bind(Game),
    say: (t) => lines.push(String(t)),
  };
  check('silent (v): condition holds but no living speaker',
    Game._standingDeferVoice.call(fake) === false && lines.length === n);

  // Co-bind precedence: both binds hold (war 200, peak 0, 0 vets).
  stage(Game, { day: 300, veterans: 0, warWave: 4, warPoints: 8 });
  check('staged co-bind: defer4 and defer5 both deferred',
    Game.standingDeferral(4).deferred && Game.standingDeferral(5).deferred);
  n = lines.length;
  Game.villageBriefing();
  const emitted = lines.slice(n);
  console.log('  co-bind briefing: ' + emitted.join(' | '));
  check('precedence: exactly one voice line, defer4 speaks',
    emitted.length === 1 && MARK.test(emitted[0]));
  check('precedence: defer5 cadence unconsumed',
    !(Game.state._vetVoice && Game.state._vetVoice[5] != null));
  Game.state.scholar.day = 301;
  n = lines.length;
  Game.villageBriefing();
  const next = lines.slice(n);
  console.log('  next briefing: ' + next.join(' | '));
  check('precedence: defer5 voice speaks at later briefing',
    next.length === 1 && VETMARK.test(next[0]));

  // Hook: villageBriefing fires defer voice; silent released.
  stage(Game, { day: 320, veterans: 0 });
  n = lines.length;
  Game.villageBriefing();
  check('hook: villageBriefing fires defer voice',
    lines.length === n + 1 && MARK.test(last()), 'emitted ' + (lines.length - n));
  stage(Game, { day: 327, veterans: 1 });
  n = lines.length;
  Game.villageBriefing();
  check('hook: villageBriefing silent when released',
    lines.length === n, 'emitted ' + (lines.length - n) + ' ' + last());
}

async function rngNeutrality(seed) {
  const a = await H.loadGame({ seed: seed, mode: 'competent', fullTelemetry: false });
  await H.setupGame(a.Game);
  stage(a.Game, { day: 60, veterans: 0 });
  const drawsA = [Math.random(), Math.random(), Math.random(), Math.random()];
  const b = await H.loadGame({ seed: seed, mode: 'competent', fullTelemetry: false });
  await H.setupGame(b.Game);
  stage(b.Game, { day: 60, veterans: 0 });
  captureSay(b.Game);
  const firedB = b.Game._standingDeferVoice();
  const drawsB = [Math.random(), Math.random(), Math.random(), Math.random()];
  check('RNG: defer voice + rotation fire in neutrality check', firedB === true);
  check('RNG: main-stream draws identical with/without voice',
    drawsA.every((v, i) => v === drawsB[i]), 'A=' + drawsA.join(',') + ' B=' + drawsB.join(','));
}

async function main() {
  for (const seed of [7, 42]) await oneSeed(seed);
  await rngNeutrality(7);
  console.log('\ndefervoice-b: ' + pass + ' passed, ' + fail + ' failed' +
    (fail ? ' — ' + failures.join('; ') : ''));
  process.exit(fail ? 1 : 0);
}
main().catch(e => { console.error('TEST FAIL', e); process.exit(1); });
