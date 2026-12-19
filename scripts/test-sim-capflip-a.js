// test-sim-capflip-a.js — proof for CAP voice stack flip
// (arm sim-capflip-a 2026-12-18): CAPSPEND+CAPRESERVE+
// CAPDAMP default ON (unset = on, browser = on), =0
// exact prior layer, layering via opt-outs, all =0 =
// exact shipped-old (numeric re-voice spends cap-3),
// CAPVOICE=0 silences all, analyzer broken controls
// (inherited empty-lag fail, organic thin-contact pass,
// spam/truth/identity fails).
// Usage: node scripts/test-sim-capflip-a.js
'use strict';
const path = require('path');
const assert = require('assert');
const AN = require(path.join(__dirname, 'capflip-analyze-20261218'));
const CD = require(path.join(__dirname, 'capdamp124-analyze-20261218'));
const CV = require(path.join(__dirname, 'capvoicetruth-analyze-20261212'));
const { loadGame, setupGame, quietLog } = require(path.join(__dirname, 'sim-harness'));
const SEED = parseInt(process.env.SEED || '777403', 10);
let pass = 0;
async function aok(n, f) { await f(); pass++; console.log('ok ' + pass + ' - ' + n); }
function ok(n, f) { f(); pass++; console.log('ok ' + pass + ' - ' + n); }
const LESSER = { seat: 'lesser', detail: {} };
const CAP = 'no capstone deed delivered (military tribute, trade charter, or feast embassy)';
const STAND = 'standing is regional — the full seat asks for national standing or higher';
const W5 = 'only 1 of 2 different wave-5 monsters faced';
const CRISES = 'only 2 of 3 crises weathered';

async function fresh() {
  const { Game } = await loadGame({ seed: SEED, mode: 'capflip-proof', narration: true });
  await quietLog(async () => { await setupGame(Game); });
  const roster = Game.state.village.roster || [];
  const vs = (Game.data.villagers || []).filter(v =>
    v && v.id && v.id !== Game.villagerId && roster.indexOf(v.id) >= 0 && !v.dead);
  Game.state.waveKillLog = [vs[0].id, vs[1].id].map((vid, i) =>
    ({ by: vid, w: 4, mid: 'proof-' + i, d: 40 + i }));
  return Game;
}
function beat(Game) {
  const says = [];
  const orig = Game.say;
  Game.say = function (t) { if (typeof t === 'string') says.push(t); return orig.apply(this, arguments); };
  let line = null;
  try { line = Game.tableCapVoiceBeat(LESSER); } finally { Game.say = orig; }
  return { line, says };
}
function stubMissing(Game, get) {
  Game.fullSeatShortfall = () => ({ ready: false, missing: get(), line: '' });
}
function setDay(Game, d) { Game.state.scholar.day = d; }
function envUnset() {
  delete process.env.CAPSPEND; delete process.env.CAPRESERVE;
  delete process.env.CAPDAMP;
  delete process.env.CAPVOICE; delete process.env.CAPVOICETRUTH;
}

(async () => {
  await aok('gate form: unset = ON all three; =0 exact off per layer; layering via opt-outs', async () => {
    const Game = await fresh();
    envUnset();
    assert.strictEqual(Game._capSpendOn(), true, 'unset spend ON');
    assert.strictEqual(Game._capReserveOn(), true, 'unset reserve ON');
    assert.strictEqual(Game._capDampOn(), true, 'unset damp ON');
    process.env.CAPSPEND = '1'; process.env.CAPRESERVE = '1'; process.env.CAPDAMP = '1';
    assert.strictEqual(Game._capDampOn(), true, '=1 still ON');
    process.env.CAPDAMP = 'yes';
    assert.strictEqual(Game._capDampOn(), true, 'other value = ON (only explicit 0 opts out)');
    process.env.CAPDAMP = '0';
    assert.strictEqual(Game._capDampOn(), false, 'CAPDAMP=0 off');
    assert.strictEqual(Game._capReserveOn(), true, 'reserve stays ON');
    delete process.env.CAPDAMP; process.env.CAPRESERVE = '0';
    assert.strictEqual(Game._capReserveOn(), false, 'CAPRESERVE=0 off');
    assert.strictEqual(Game._capDampOn(), false, 'damp layered off with reserve');
    assert.strictEqual(Game._capSpendOn(), true, 'spend stays ON');
    delete process.env.CAPRESERVE; process.env.CAPSPEND = '0';
    assert.strictEqual(Game._capSpendOn(), false, 'CAPSPEND=0 off');
    assert.strictEqual(Game._capReserveOn(), false, 'reserve layered off with spend');
    assert.strictEqual(Game._capDampOn(), false, 'damp layered off with spend');
    process.env.CAPRESERVE = '1'; process.env.CAPDAMP = '1';
    assert.strictEqual(Game._capDampOn(), false, '=1 below cannot revive CAPSPEND=0');
    envUnset();
  });

  await aok('unset = damped stack: non-empty flip deferred inside 4d, persists -> voices at gap expiry', async () => {
    envUnset();
    const Game = await fresh();
    let missing = [W5, STAND, CAP];
    stubMissing(Game, () => missing);
    setDay(Game, 50);
    assert.ok(beat(Game).line, 'first voice d50 (unset defaults)');
    missing = [W5, CAP];
    for (const d of [51, 52, 53]) {
      setDay(Game, d);
      assert.strictEqual(beat(Game).line, null, 'deferred d' + d);
      assert.strictEqual(Game.progState().capVoiceStamp.count, 1, 'stamp untouched');
    }
    setDay(Game, 54);
    const l = beat(Game).line;
    assert.ok(l && !/last gate/.test(l), 'voices at gap expiry d54: ' + l);
    console.log('  SAY: ' + l);
  });

  await aok('unset: empty-blocker immediate + reserve slot ceiling 6', async () => {
    envUnset();
    const Game = await fresh();
    const states = [[W5, CAP], [STAND, CAP], [CRISES, CAP],
      [W5, STAND, CAP], [W5, CRISES, CAP]];
    let missing = states[0];
    stubMissing(Game, () => missing);
    for (let i = 0; i < 5; i++) {
      missing = states[i]; setDay(Game, 50 + i * 4);
      assert.ok(beat(Game).line, 'spaced voice ' + (i + 1) + ' of 5');
    }
    missing = [STAND, CRISES, CAP]; setDay(Game, 70);
    assert.strictEqual(beat(Game).line, null, '6th non-last-gate silenced: slot reserved');
    missing = [CAP]; setDay(Game, 71);
    const l = beat(Game).line;
    assert.ok(l && /last gate/.test(l), 'last-gate takes reserved 6th: ' + l);
    const a = CV.classifyUtterance({ day: 71, line: l,
      snap: { state: Game._capVoiceState(), missing, price: { seat: 'lesser' } } });
    assert.strictEqual(a.cls, 'truthful', JSON.stringify(a));
    missing = [W5, CAP]; setDay(Game, 80);
    assert.strictEqual(beat(Game).line, null, 'ceiling 6 silences the 7th');
    console.log('  SAY: ' + l);
  });

  await aok('CAPDAMP=0 = exact CAPRESERVE: consecutive-dawn voices, ceiling 8', async () => {
    envUnset(); process.env.CAPDAMP = '0';
    const Game = await fresh();
    const states = [[W5, CAP], [STAND, CAP], [CRISES, CAP], [W5, STAND, CAP],
      [W5, CRISES, CAP], [STAND, CRISES, CAP], [W5, STAND, CRISES, CAP], [CAP]];
    let missing = states[0];
    stubMissing(Game, () => missing);
    for (let i = 0; i < 8; i++) {
      missing = states[i]; setDay(Game, 50 + i);
      assert.ok(beat(Game).line, 'undamped voice ' + (i + 1) + ' of 8');
    }
    assert.strictEqual(Game.progState().capVoiceStamp.count, 8);
    missing = [W5, CAP]; setDay(Game, 58);
    assert.strictEqual(beat(Game).line, null, 'ceiling 8 silences the 9th');
    envUnset();
  });

  await aok('CAPRESERVE=0 = exact CAPSPEND: material cap-3, numeric silent+unspent', async () => {
    envUnset(); process.env.CAPRESERVE = '0';
    const Game = await fresh();
    let missing = ['only 0 of 2 different wave-5 monsters faced', CAP];
    stubMissing(Game, () => missing);
    setDay(Game, 50);
    assert.ok(beat(Game).line, 'voice 1');
    missing = [W5, CAP]; setDay(Game, 51);
    assert.strictEqual(beat(Game).line, null, 'numeric step silent (material stamp)');
    assert.strictEqual(Game.progState().capVoiceStamp.count, 1, 'numeric unspent');
    missing = [STAND, CAP]; setDay(Game, 52);
    assert.ok(beat(Game).line, 'voice 2 material');
    missing = [CRISES, CAP]; setDay(Game, 53);
    assert.ok(beat(Game).line, 'voice 3 material');
    missing = [CAP]; setDay(Game, 54);
    assert.strictEqual(beat(Game).line, null, 'cap-3 silences last-gate 4th (reserve off)');
    envUnset();
  });

  await aok('all =0 = exact shipped-old: numeric re-voices and spends cap-3', async () => {
    envUnset();
    process.env.CAPSPEND = '0'; process.env.CAPRESERVE = '0'; process.env.CAPDAMP = '0';
    const Game = await fresh();
    let missing = ['only 0 of 2 different wave-5 monsters faced', CAP];
    stubMissing(Game, () => missing);
    setDay(Game, 50);
    assert.ok(beat(Game).line, 'voice 1');
    missing = [W5, CAP]; setDay(Game, 51);
    assert.ok(beat(Game).line, 'numeric step RE-voices (exact-blocker key, shipped-old)');
    assert.strictEqual(Game.progState().capVoiceStamp.count, 2, 'numeric spend counted');
    missing = [STAND, CAP]; setDay(Game, 52);
    assert.ok(beat(Game).line, 'voice 3');
    missing = [CAP]; setDay(Game, 53);
    assert.strictEqual(beat(Game).line, null, 'cap-3 exhausted before last gate (shipped-old defect)');
    envUnset();
  });

  await aok('CAPVOICE=0 silences even with stack unset (defaults ON)', async () => {
    envUnset(); process.env.CAPVOICE = '0';
    const Game = await fresh();
    stubMissing(Game, () => [CAP]);
    setDay(Game, 50);
    assert.strictEqual(beat(Game).line, null);
    assert.ok(!Game.progState().capVoiceStamp);
    envUnset();
  });

  ok('analyzer broken controls: inherited/organic bars fail and pass as frozen', () => {
    const flags = leg => ({
      w5seek: null, deedparty: null, meetsupply: null, signscholar: null,
      firstcontact: null, holderbypass: null, askvoice: null,
      signlaunch: '0', compwide: '0', holdersucc: '0', rangerstamp: '0',
      fragilesweep: '0', windowrestraint: '0', waitfull: '0', capfirst: '0',
      retend: '0', retend2: '0', fleestay: '0', vetpair: '0', soleshort: '0',
      initstamp: null, capvoicetruth: null, capvoice: null,
      capspend: leg === 'control' ? '0' : null,
      capreserve: leg === 'control' ? '0' : null,
      capdamp: leg === 'control' ? '0' : null });
    const spend = over => Object.assign({ utts: [], numericSpend: 0,
      lagDays: 0, emptyLagDays: 0, capZoneLagDays: 0, dampedDawns: 0,
      lagEvents: [], lastGateReachedDay: null, lastGateCensusDay: null,
      lesserDays: 0, capStateDays: 0, lastGateVoiced: false,
      deliverableReached: false, consecPairs: 0, minGapViolations: 0,
      maxSameSigRevoices: 0 }, over || {});
    const row = (leg, seed, over) => Object.assign({
      seed, leg, cls: 'full', sub: null, tags: [], gameDays: 90,
      won: true, lost: false, sat: true, sitDay: 90, seatAtSit: 'full',
      faced5AtSit: 2, deedMetAtSit: true, fullEver: true, national: true,
      wave5: true, wave4: true, gatesAtSit: [], capstoneAtSit: null,
      coverage: 1, flags: flags(leg), initStamps: 1, sweeps: 1,
      launches: 1, personDeaths: 4, peopleCauses: {}, monsterDeaths: 0,
      starvation: 0, deaths: 5, errors: 0,
      utterances: [], silence: [], spend: spend() }, over || {});
    const utt = (cls, blockers) => ({ day: 60, cls, line: 'x'.repeat(50),
      blockers: blockers || [] });
    // Inherited GO shape: treatment last-gate reached+voiced, clean.
    const cI = [row('control', 1)];
    const tI = [row('treatment', 1, { utterances: [utt('truthful')],
      spend: spend({ utts: [{ day: 60, blockers: 0 }],
        lastGateReachedDay: 60, lastGateVoiced: true }) })];
    assert.strictEqual(AN.verdict(cI, tI, 'inherited').verdict, 'GO');
    // Inherited broken: empty-lag 1 fails.
    const tBad = [row('treatment', 1, { utterances: [utt('truthful')],
      spend: spend({ utts: [{ day: 60, blockers: 0 }], emptyLagDays: 1,
        lagDays: 1, lastGateReachedDay: 60, lastGateVoiced: true }) })];
    const vBad = AN.verdict(cI, tBad, 'inherited');
    assert.strictEqual(vBad.verdict, 'NO-GO');
    assert.strictEqual(vBad.termDetail.emptyLagZero, false);
    // Inherited broken: last-gate reached unvoiced fails.
    const tMute = [row('treatment', 1, { utterances: [utt('truthful')],
      spend: spend({ utts: [{ day: 60, blockers: 1 }],
        lastGateReachedDay: 60, lastGateVoiced: false }) })];
    assert.strictEqual(AN.verdict(cI, tMute, 'inherited').termDetail.lastGate, false);
    // Organic thin contact: zero utterances both legs passes.
    assert.strictEqual(AN.verdict([row('control', 2)],
      [row('treatment', 2)], 'organic').verdict, 'GO',
      'thin contact is not a fail (prereg)');
    // Organic broken: treatment empty-lag worse than control fails.
    const tWorse = [row('treatment', 2, { spend: spend({ emptyLagDays: 3, lagDays: 3 }) })];
    assert.strictEqual(AN.verdict([row('control', 2)], tWorse, 'organic')
      .termDetail.emptyLagNotWorse, false);
    // Spam broken: min-gap violation fails both kinds.
    const tSpam = [row('treatment', 2, { utterances: [utt('truthful', ['a'])],
      spend: spend({ utts: [{ day: 60, blockers: 1 }], minGapViolations: 1 }) })];
    assert.strictEqual(AN.verdict([row('control', 2)], tSpam, 'organic')
      .termDetail.spam, false);
    // Truth broken: one false line fails.
    const tFalse = [row('treatment', 2, { utterances: [utt('false')],
      spend: spend({ utts: [{ day: 60, blockers: 0 }] }) })];
    assert.strictEqual(AN.verdict([row('control', 2)], tFalse, 'organic')
      .termDetail.truth, false);
    // Identity broken: wall field drift fails.
    const tDrift = [row('treatment', 2, { won: false })];
    const vDrift = AN.verdict([row('control', 2)], tDrift, 'organic');
    assert.strictEqual(vDrift.verdict, 'NO-GO');
    assert.strictEqual(vDrift.identity, false);
    // Flags broken: treatment capspend='0' fails gate.
    const tFlags = [row('treatment', 2)];
    tFlags[0].flags = flags('control');
    assert.strictEqual(AN.verdict([row('control', 2)], tFlags, 'organic').gate, false);
    // spendOf sanity via capdamp124 import (lag grace intact).
    assert.strictEqual(typeof CD.spendOf, 'function');
  });

  console.log('PASS ' + pass + '/' + pass);
})().catch(e => { console.error(e.stack); process.exitCode = 1; });
