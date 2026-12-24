// test-sim-capdampscreen-a.js — proof for CAPDAMP damped
// material-exempt voice (arm sim-capdampscreen-a 2026-12-18):
// gate needs all three; CAPDAMP off = exact CAPRESERVE
// (ceiling 8, consecutive voices); deferral persists ->
// voices at gap expiry, reverts -> never voices;
// empty-blocker immediate; reserve slot + ceiling 6;
// numeric silent; truth; CAPVOICE=0; analyzer broken
// controls (lag grace, empty-lag, damped dawn, min-gap).
// Usage: node scripts/test-sim-capdampscreen-a.js
'use strict';
const path = require('path');
const assert = require('assert');
const AN = require(path.join(__dirname, 'capdampscreen-analyze-20261218'));
const CV = require(path.join(__dirname, 'capvoicetruth-analyze-20261212'));
const { loadGame, setupGame, quietLog } = require(path.join(__dirname, 'sim-harness'));
const SEED = parseInt(process.env.SEED || '777402', 10);
let pass = 0;
async function aok(n, f) { await f(); pass++; console.log('ok ' + pass + ' - ' + n); }
function ok(n, f) { f(); pass++; console.log('ok ' + pass + ' - ' + n); }
const LESSER = { seat: 'lesser', detail: {} };
const CAP = 'no capstone deed delivered (military tribute, trade charter, or feast embassy)';
const STAND = 'standing is regional — the full seat asks for national standing or higher';
const W5 = 'only 1 of 2 different wave-5 monsters faced';
const CRISES = 'only 2 of 3 crises weathered';

async function fresh() {
  const { Game } = await loadGame({ seed: SEED, mode: 'capdamp-proof', narration: true });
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
function envAll() {
  process.env.CAPSPEND = '1'; process.env.CAPRESERVE = '1';
  process.env.CAPDAMP = '1';
  delete process.env.CAPVOICE; delete process.env.CAPVOICETRUTH;
}

(async () => {
  // sim-capflip-a (0d9d535aec) flipped CAPSPEND+CAPRESERVE+CAPDAMP to
  // shipped default ON; each layer's =0 is the exact opt-out.
  await aok('gate form (capflip): damp ON by default, any of the three =0 turns it off', async () => {
    const Game = await fresh();
    delete process.env.CAPSPEND; delete process.env.CAPRESERVE;
    delete process.env.CAPDAMP;
    assert.strictEqual(Game._capDampOn(), true, 'absent = shipped ON');
    process.env.CAPDAMP = '0';
    assert.strictEqual(Game._capDampOn(), false, 'CAPDAMP=0 = off');
    delete process.env.CAPDAMP; process.env.CAPRESERVE = '0';
    assert.strictEqual(Game._capDampOn(), false, 'no reserve = off');
    delete process.env.CAPRESERVE; process.env.CAPSPEND = '0';
    assert.strictEqual(Game._capDampOn(), false, 'no spend = off');
    process.env.CAPSPEND = '1'; process.env.CAPRESERVE = '1';
    process.env.CAPDAMP = 'yes';
    assert.strictEqual(Game._capDampOn(), true, 'only =0 opts out');
    process.env.CAPDAMP = '1';
    assert.strictEqual(Game._capDampOn(), true);
  });

  await aok('CAPDAMP off = exact CAPRESERVE: consecutive-dawn voices, ceiling 8', async () => {
    process.env.CAPSPEND = '1'; process.env.CAPRESERVE = '1';
    process.env.CAPDAMP = '0'; /* capflip: =0 is off */
    delete process.env.CAPVOICE; delete process.env.CAPVOICETRUTH;
    const Game = await fresh();
    const states = [[W5, CAP], [STAND, CAP], [CRISES, CAP], [W5, STAND, CAP],
      [W5, CRISES, CAP], [STAND, CRISES, CAP], [W5, STAND, CRISES, CAP], [CAP]];
    let missing = states[0];
    stubMissing(Game, () => missing);
    for (let i = 0; i < 8; i++) {
      missing = states[i]; setDay(Game, 50 + i); // consecutive dawns
      assert.ok(beat(Game).line, 'undamped voice ' + (i + 1) + ' of 8');
    }
    assert.strictEqual(Game.progState().capVoiceStamp.count, 8);
    missing = [W5, CAP]; setDay(Game, 58);
    assert.strictEqual(beat(Game).line, null, 'ceiling 8 silences the 9th');
  });

  await aok('all=1: non-empty flip deferred inside 4d, persists -> voices at gap expiry', async () => {
    envAll();
    const Game = await fresh();
    let missing = [W5, STAND, CAP];
    stubMissing(Game, () => missing);
    setDay(Game, 50);
    assert.ok(beat(Game).line, 'first voice d50');
    missing = [W5, CAP]; // gate closes d51
    for (const d of [51, 52, 53]) {
      setDay(Game, d);
      assert.strictEqual(beat(Game).line, null, 'deferred d' + d);
      assert.strictEqual(Game.progState().capVoiceStamp.count, 1,
        'stamp untouched while deferred');
    }
    setDay(Game, 54);
    const l = beat(Game).line;
    assert.ok(l && !/last gate/.test(l), 'voices at gap expiry d54: ' + l);
    assert.strictEqual(Game.progState().capVoiceStamp.count, 2);
    console.log('  SAY: ' + l);
  });

  await aok('all=1: transient flip reverts inside gap -> never voices', async () => {
    envAll();
    const Game = await fresh();
    let missing = [W5, STAND, CAP];
    stubMissing(Game, () => missing);
    setDay(Game, 50);
    assert.ok(beat(Game).line);
    missing = [W5, CAP]; setDay(Game, 51);
    assert.strictEqual(beat(Game).line, null, 'flip deferred');
    missing = [W5, STAND, CAP]; setDay(Game, 52); // reverted
    assert.strictEqual(beat(Game).line, null, 'reverted = last-voiced sig');
    setDay(Game, 60);
    assert.strictEqual(beat(Game).line, null, 'transient never narrated late');
    assert.strictEqual(Game.progState().capVoiceStamp.count, 1);
  });

  await aok('all=1: empty-blocker voices immediate inside gap (last gate + short-empty shape)', async () => {
    envAll();
    const Game = await fresh();
    let missing = [W5, CAP];
    stubMissing(Game, () => missing);
    setDay(Game, 50);
    assert.ok(beat(Game).line);
    missing = [CAP]; setDay(Game, 51); // last gate next dawn
    const l = beat(Game).line;
    assert.ok(l && /last gate/.test(l), 'last-gate immediate d51: ' + l);
    const a = CV.classifyUtterance({ day: 51, line: l,
      snap: { state: Game._capVoiceState(), missing, price: { seat: 'lesser' } } });
    assert.strictEqual(a.cls, 'truthful', JSON.stringify(a));
    console.log('  SAY: ' + l);
  });

  await aok('all=1: reserve slot — 5 non-last-gate voices, 6th silenced, last-gate takes 6th, 7th silenced', async () => {
    envAll();
    const Game = await fresh();
    const states = [[W5, CAP], [STAND, CAP], [CRISES, CAP],
      [W5, STAND, CAP], [W5, CRISES, CAP]];
    let missing = states[0];
    stubMissing(Game, () => missing);
    for (let i = 0; i < 5; i++) {
      missing = states[i]; setDay(Game, 50 + i * 4); // spaced past gap
      assert.ok(beat(Game).line, 'spaced voice ' + (i + 1) + ' of 5');
    }
    assert.strictEqual(Game.progState().capVoiceStamp.count, 5);
    missing = [STAND, CRISES, CAP]; setDay(Game, 70);
    assert.strictEqual(beat(Game).line, null,
      '6th non-last-gate silenced: slot reserved');
    missing = [CAP]; setDay(Game, 71);
    const l = beat(Game).line;
    assert.ok(l && /last gate/.test(l), 'last-gate takes reserved 6th: ' + l);
    assert.strictEqual(Game.progState().capVoiceStamp.count, 6);
    missing = [W5, CAP]; setDay(Game, 80);
    assert.strictEqual(beat(Game).line, null, 'ceiling 6 silences the 7th');
    assert.strictEqual(Game.progState().capVoiceStamp.count, 6);
  });

  await aok('all=1: numeric-only progress still silent + unspent', async () => {
    envAll();
    const Game = await fresh();
    let missing = ['only 0 of 2 different wave-5 monsters faced', CAP];
    stubMissing(Game, () => missing);
    setDay(Game, 50);
    assert.ok(beat(Game).line);
    missing = [W5, CAP]; setDay(Game, 60);
    assert.strictEqual(beat(Game).line, null, 'numeric step does not re-voice');
    assert.strictEqual(Game.progState().capVoiceStamp.count, 1);
  });

  await aok('all=1: truth clause names blockers, never last-gate while barred', async () => {
    envAll();
    const Game = await fresh();
    let missing = [CRISES, CAP];
    stubMissing(Game, () => missing);
    setDay(Game, 50);
    const l = beat(Game).line;
    assert.ok(l && l.indexOf(CRISES) >= 0 && !/last gate/.test(l), l);
    const a = CV.classifyUtterance({ day: 50, line: l,
      snap: { state: Game._capVoiceState(), missing, price: { seat: 'lesser' } } });
    assert.strictEqual(a.cls, 'truthful', JSON.stringify(a));
    console.log('  SAY: ' + l);
  });

  await aok('CAPVOICE=0 silences even with all=1', async () => {
    envAll(); process.env.CAPVOICE = '0';
    const Game = await fresh();
    stubMissing(Game, () => [CAP]);
    setDay(Game, 50);
    assert.strictEqual(beat(Game).line, null);
    assert.ok(!Game.progState().capVoiceStamp);
    delete process.env.CAPVOICE;
  });

  ok('analyzer broken controls: lag grace, empty-lag, damped dawn, min-gap, contact', () => {
    // Voice d50 (deliverable+W5). Sig changes census d56
    // (transition, grace), persists d57-59 unvoiced ->
    // lag 3. Then empty-blocker sig census d60 grace,
    // d61 counts empty-lag 1.
    const daily = [];
    const mk = (day, missing, count) => ({ day, seat: { seat: 'lesser' },
      capVoice: { state: { key: 'deliverable:military_tribute', kind: 'deliverable' },
        missing, stamp: { key: 'k', count, day: 50 } } });
    daily.push(mk(50, [W5, CAP], 1));
    for (const d of [56, 57, 58, 59]) daily.push(mk(d, [STAND, CAP], 3));
    for (const d of [60, 61]) daily.push(mk(d, [CAP], 3));
    const j = { capvoiceLines: [{ day: 50, line: 'x',
      snap: { state: { key: 'deliverable:military_tribute', kind: 'deliverable' },
        missing: [W5, CAP] } }], daily };
    const s = AN.spendOf(j);
    assert.strictEqual(s.lagDays, 4, JSON.stringify(s.lagEvents));
    assert.strictEqual(s.emptyLagDays, 1, 'empty-blocker lag detected');
    assert.strictEqual(s.capZoneLagDays, 4);
    assert.strictEqual(s.lastGateReachedDay, 60);
    assert.strictEqual(s.lastGateVoiced, false);
    // Damped dawns: voice d50, new non-empty sig census
    // d51-53 unvoiced inside gap.
    const j2 = { capvoiceLines: j.capvoiceLines,
      daily: [mk(50, [W5, CAP], 1), mk(51, [STAND, CAP], 1),
        mk(52, [STAND, CAP], 1), mk(53, [STAND, CAP], 1)] };
    const s2 = AN.spendOf(j2);
    assert.strictEqual(s2.dampedDawns, 3, JSON.stringify(s2));
    assert.strictEqual(s2.lagDays, 2, 'second-dawn counting');
    // Min-gap violation + consec + numeric detected.
    const spam = { capvoiceLines: [60, 61, 62].map(day => ({ day,
      line: 'x', snap: { state: { key: 'short:1', kind: 'short' },
        missing: [W5, CAP] } })), daily: [] };
    const ss = AN.spendOf(spam);
    assert.strictEqual(ss.minGapViolations, 2, JSON.stringify(ss));
    assert.strictEqual(ss.consecPairs, 2);
    assert.strictEqual(ss.numericSpend, 2);
    // Empty-blocker consecutive voice is NOT a violation.
    const exempt = { capvoiceLines: [
      { day: 60, line: 'x', snap: { state: { key: 'short:1', kind: 'short' }, missing: [W5, CAP] } },
      { day: 61, line: 'last gate', snap: { state: { key: 'deliverable:military_tribute', kind: 'deliverable' }, missing: [CAP] } }],
      daily: [] };
    assert.strictEqual(AN.spendOf(exempt).minGapViolations, 0);
    // Contact: one-seed depth passes (no seed-count term);
    // empty-lag < 8 fails despite total; no damping fails.
    assert.strictEqual(AN.contactOf({ lagDays: 42, emptyLagDays: 42 },
      { maxUtterancesPerSeed: 4 }, { dampedDawns: 4 }, 2), true);
    assert.strictEqual(AN.contactOf({ lagDays: 40, emptyLagDays: 7 },
      { maxUtterancesPerSeed: 4 }, { dampedDawns: 9 }, 2), false);
    assert.strictEqual(AN.contactOf({ lagDays: 23, emptyLagDays: 20 },
      { maxUtterancesPerSeed: 4 }, { dampedDawns: 9 }, 2), false);
    assert.strictEqual(AN.contactOf({ lagDays: 30, emptyLagDays: 10 },
      { maxUtterancesPerSeed: 6 }, { dampedDawns: 3 }, 2), false);
    assert.strictEqual(AN.contactOf({ lagDays: 30, emptyLagDays: 10 },
      { maxUtterancesPerSeed: 7 }, { dampedDawns: 0 }, 2), true);
  });


  ok('screen selection + dawn metric + floor broken controls', () => {
    // Short-window fixture must FAIL selection: lag 2 / empty 2
    // (capdamp16 contact seed shape) and lag 9 / empty 0.
    const rows = [
      { seed: 5, lagDays: 2, emptyLagDays: 2 },
      { seed: 3, lagDays: 9, emptyLagDays: 0 },
      { seed: 9, lagDays: 3, emptyLagDays: 1 },
      { seed: 7, lagDays: 40, emptyLagDays: 40 },
      { seed: 11, lagDays: 0, emptyLagDays: 0 }];
    assert.deepStrictEqual(AN.selectSeeds(rows), [7, 9],
      'seed order, threshold exact');
    assert.deepStrictEqual(AN.selectSeeds(rows.slice(0, 2)), [],
      'short-window / no-empty fixtures select nothing');
    // Dawn vs census: census deliverable+zero d60, but dawn
    // snapshot d60 had a blocker and d61 short -> NOT reached
    // at dawn (258106 shape); dawn deliverable+zero counts.
    const daily = [{ day: 60, seat: { seat: 'lesser' },
      capVoice: { state: { key: 'deliverable:military_tribute', kind: 'deliverable' },
        missing: [CAP], stamp: { key: 'k', count: 3, day: 50 } } }];
    const jDawn = { capvoiceLines: [], daily, dawnCapStates: [
      { day: 60, seat: 'lesser', kind: 'deliverable', blockers: 1 },
      { day: 61, seat: 'lesser', kind: 'short', blockers: 0 }] };
    const sd = AN.spendOf(jDawn);
    assert.strictEqual(sd.lastGateCensusDay, 60);
    assert.strictEqual(sd.lastGateReachedDay, null,
      'census-only state never reached at dawn');
    const jDawn2 = { capvoiceLines: [], daily, dawnCapStates: [
      { day: 60, seat: 'lesser', kind: 'deliverable', blockers: 0 }] };
    assert.strictEqual(AN.spendOf(jDawn2).lastGateReachedDay, 60);
    // Absolute floor: contact damped bar scales 2 (8) / 4 (16).
    assert.strictEqual(AN.contactOf({ lagDays: 24, emptyLagDays: 8 },
      { maxUtterancesPerSeed: 5 }, { dampedDawns: 2 }, 1), true);
    assert.strictEqual(AN.contactOf({ lagDays: 24, emptyLagDays: 8 },
      { maxUtterancesPerSeed: 5 }, { dampedDawns: 2 }, 2), false);
  });

  console.log('PASS ' + pass + '/' + pass);
})().catch(e => { console.error(e.stack); process.exitCode = 1; });
