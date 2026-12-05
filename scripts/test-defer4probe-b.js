#!/usr/bin/env node
// test-defer4probe-b.js — proof for sim-defer4probe-b DIAG
// instruments (prereg evidence/2026-12-05/
// sim-defer4probe-b-prereg.md). Pin-detection fixtures (defer4
// vs defer5 vs released vs standing<100), analyzer verdict
// fixtures (GO / INSUFFICIENT-DATA / voice NO-GO / extension
// rule), staged defer4 voice fire/cadence/silence (encounter-
// gear party, defervoice staging pattern). ZERO src/js changes.
// Usage: node scripts/test-defer4probe-b.js
'use strict';
const H = require('./sim-harness');
const { judge, isPinDay } = require('./analyze-defer4probe-b');
const DRV = require('./defer4probe-field-driver-b');

let pass = 0, fail = 0;
const failures = [];
function check(name, cond, extra) {
  if (cond) { pass++; console.log('  ok: ' + name); }
  else { fail++; failures.push(name); console.log('  FAIL: ' + name + (extra ? ' — ' + extra : '')); }
}

// ---- pin-detection fixtures ----
console.log('== pin detection ==');
const snap = (o) => Object.assign({ day: 60, raw: 120, gated: 99, peak: 3,
  defer4: true, defer5: false, rosterAlive: 10,
  rd4: { ready: false, veterans: 0, short: ['veterans'] } }, o);
check('defer4 veterans-short is a pin-day', isPinDay(snap({})) === true);
check('driver predicate agrees', DRV.isPinDay(snap({})) === true);
check('defer4 armor-only short is NOT veterans pin',
  isPinDay(snap({ rd4: { ready: false, veterans: 1, short: ['armor'] } })) === false);
check('defer5-only is NOT defer4 pin',
  isPinDay(snap({ defer4: false, defer5: true, gated: 199 })) === false);
check('released (peak>=4, not deferred) is NOT pin',
  isPinDay(snap({ defer4: false, peak: 4, gated: 120 })) === false);
check('standing<100 (not deferred) is NOT pin',
  isPinDay(snap({ defer4: false, raw: 80, gated: 80 })) === false);
check('null snapshot is NOT pin', isPinDay(null) === false);
check('co-bind veterans+weapons IS pin',
  isPinDay(snap({ rd4: { ready: false, veterans: 0, short: ['veterans', 'weapons'] } })) === true);

// ---- analyzer verdict fixtures ----
console.log('== analyzer verdicts ==');
function rec(seed, pinDays, lineDays, speakers) {
  const pinDaily = [];
  for (let d = 50; d < 50 + pinDays; d++) {
    pinDaily.push({ day: d, raw: 120, gated: 99, peak: 3, defer4: true,
      defer5: false, rosterAlive: 10,
      rd4: { ready: false, veterans: 0, short: ['veterans'] } });
  }
  const deferLines = (lineDays || []).map((d, i) => ({
    day: d,
    line: ((speakers && speakers[i]) || 'Ana') +
      ': "nobody here has killed a third-draft beast and lived — ' +
      'the blooded fighter the fourth draft waits for"',
  }));
  return { seed: seed, pinDaily: pinDaily, deferLines: deferLines,
    gated99Days: pinDays, firstRaw100Day: 50, firstVetDay: null,
    standing: 99, maxWave: 3, scaleRank: 'village', villageLost: false,
    gameDays: 150, won: false, deaths: [], instrumentErrors: [] };
}
const empty = { socialite: [], linkfeast: [], scaleclimb: [] };
// GO: socialite 2 seeds >=7, lines on cadence, rotation ok.
let v = judge(Object.assign({}, empty, { socialite: [
  rec(1, 21, [50, 57, 64], ['Ana', 'Bo', 'Cy']),
  rec(2, 7, [50], ['Ana']),
] }));
check('GO fixture verdict GO', v.verdict === 'GO', JSON.stringify(v.bars));
check('GO fixture bars A/B/E pass', v.bars.A === true && v.bars.B === true && v.bars.E === true);
check('GO fixture winner socialite + extend', v.winner === 'socialite' && v.extendRecommended === true);
// INSUFFICIENT: pin-days but no seed >=7.
v = judge(Object.assign({}, empty, { linkfeast: [rec(1, 3, [50]), rec(2, 0, [])] }));
check('insufficient fixture verdict', v.verdict === 'INSUFFICIENT-DATA');
check('insufficient: no substrate GO', v.substrateGo === false);
check('insufficient small pin: no extension', v.extendRecommended === false);
// Extension via total pin >=21 without a >=7 seed.
v = judge(Object.assign({}, empty, { scaleclimb: [
  rec(1, 6, [50]), rec(2, 6, [50]), rec(3, 6, [50]), rec(4, 6, [50])] }));
check('total-pin extension rule fires', v.winner === 'scaleclimb' && v.extendRecommended === true);
check('total-pin still insufficient-data', v.verdict === 'INSUFFICIENT-DATA');
// Voice NO-GO: judgeable seeds but a seed has no line.
v = judge(Object.assign({}, empty, { socialite: [
  rec(1, 14, [50, 57], ['Ana', 'Bo']), rec(2, 14, [])] }));
check('silent judgeable seed -> NO-GO', v.verdict === 'NO-GO' && v.bars.A === false);
// Voice NO-GO: untruthful line (names 99).
const bad = rec(1, 14, [50, 57], ['Ana', 'Bo']);
bad.deferLines[0].line = 'Ana: "nobody here has killed a third-draft beast, we are at 99"';
v = judge(Object.assign({}, empty, { socialite: [bad, rec(2, 7, [50])] }));
check('untruthful line -> NO-GO bar B', v.verdict === 'NO-GO' && v.bars.B === false);
// Rotation NO-GO: same speaker 3 consecutive.
v = judge(Object.assign({}, empty, { socialite: [
  rec(1, 21, [50, 57, 64], ['Ana', 'Ana', 'Ana']), rec(2, 7, [50])] }));
check('rotation triple -> NO-GO bar E', v.verdict === 'NO-GO' && v.bars.E === false);
// Winner tie-break: equal seeds7/total -> ORDER (socialite).
v = judge({ socialite: [rec(1, 7, [50])], linkfeast: [rec(2, 7, [50])], scaleclimb: [] });
check('winner tie -> socialite (ORDER)', v.winner === 'socialite');
// Env pins list complete.
check('env unset list covers DEFERVOICE+substrate flags',
  DRV.UNSET_REQUIRED.includes('DEFERVOICE') && DRV.UNSET_REQUIRED.includes('HOLDERLAUNCH') &&
  DRV.UNSET_REQUIRED.length === 14);

// ---- staged voice (fixture check, defervoice pattern) ----
const MARK = /blooded fighter the fourth draft waits for/;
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
function stage(Game, opts) {
  opts = opts || {};
  const st = Game.state;
  const day = opts.day || 60;
  st.scholar.day = day;
  st.systemArrived = true;
  st._standingPeakWave = opts.peak || 0;
  st._vetVoice = undefined;
  if (!Game.__probeFullRoster) Game.__probeFullRoster = (st.village.roster || []).slice();
  st.village.roster = Game.__probeFullRoster.slice();
  const roster = (st.village.roster || []).filter(id => id !== Game.villagerId);
  st.scholar.equipped = { melee: { itemId: 'starfall_lance', name: 'Starfall lance' },
    ranged: { itemId: 'crude_bow', name: 'Crude bow' }, torso: { itemId: 'hide_armor' } };
  st.scholar.inventory = [];
  for (const id of roster.slice(0, 8)) {
    const p = Game.getPerson(id);
    if (!p) continue;
    p.items = [{ itemId: 'hatchet', units: 1 }, { itemId: 'hide_armor', units: 1 }];
    p.equipped = { melee: { itemId: 'hatchet' }, torso: { itemId: 'hide_armor' } };
    p.stashed = []; p.dead = false;
  }
  st.feastLog = [];
  const L = Game.ledgerState();
  for (let w = 1; w <= 5; w++) { L[w].points = 0; L[w].perType = {}; L[w].perTypeX = {}; }
  L[3].points = opts.warPoints == null ? 4 : opts.warPoints; // 4*25=100
  st.monsterCounters = {};
  const withCounter = (Game.data.monsters || []).filter(m => m && m.counter).slice(0, 3);
  for (const m of withCounter) st.monsterCounters[m.id] = true;
  st.waveKillLog = [];
  roster.slice(0, opts.veterans || 0).forEach((vid) =>
    st.waveKillLog.push({ by: vid, w: 3, mid: 'suburb', day: day - 1 }));
  return roster;
}

(async function () {
  console.log('== staged voice ==');
  const { Game } = await H.loadGame({ seed: 115001, mode: 'competent', fullTelemetry: false });
  await H.setupGame(Game);
  for (const m of ['_standingDeferVoice', 'standingDeferral', 'waveCombatReadiness']) {
    check('api ' + m + ' exists', typeof Game[m] === 'function');
  }
  const lines = captureSay(Game);
  // Pin staged: fires truthfully.
  stage(Game, { day: 60, veterans: 0 });
  const rd4 = Game.waveCombatReadiness(4);
  check('staged: defer4 veterans sole bind',
    Game.standingDeferral(4).deferred && rd4.short.length === 1 && rd4.short[0] === 'veterans',
    JSON.stringify(rd4));
  let n = lines.length;
  check('staged: voice fires on pin', Game._standingDeferVoice() === true && lines.length === n + 1);
  console.log('  line: ' + lines[lines.length - 1]);
  check('staged: line truthful shape', MARK.test(lines[lines.length - 1]) &&
    /(not one of us|nobody)/i.test(lines[lines.length - 1]) &&
    !/\b99\b/.test(lines[lines.length - 1]));
  // Cadence: same day silent, day+7 fires.
  n = lines.length;
  check('staged: cadence silence same day', Game._standingDeferVoice() === false && lines.length === n);
  Game.state.scholar.day = 67;
  check('staged: fires again day+7', Game._standingDeferVoice() === true && lines.length === n + 1);
  console.log('  line: ' + lines[lines.length - 1]);
  // Released: veteran alive -> silent.
  stage(Game, { day: 80, veterans: 1 });
  n = lines.length;
  check('staged: released/veteran alive silent',
    Game._standingDeferVoice() === false && lines.length === n,
    JSON.stringify(Game.waveCombatReadiness(4)));
  // Standing<100: war 75 -> silent.
  stage(Game, { day: 90, veterans: 0, warPoints: 3 });
  n = lines.length;
  check('staged: standing<100 silent',
    !Game.standingDeferral(4).deferred && Game._standingDeferVoice() === false && lines.length === n);
  // Grandfathered peak>=4 -> silent.
  stage(Game, { day: 100, veterans: 0, peak: 4 });
  n = lines.length;
  check('staged: grandfathered peak4 silent',
    Game._standingDeferVoice() === false && lines.length === n);

  console.log('\n' + pass + '/' + (pass + fail) + ' passed' +
    (failures.length ? ' FAILURES: ' + failures.join('; ') : ''));
  process.exitCode = fail ? 1 : 0;
})().catch(function (e) { console.error(e.stack); process.exitCode = 1; });
