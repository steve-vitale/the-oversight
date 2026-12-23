// test-sim-capreserve-a.js — proof for CAPRESERVE material
// cap-exempt voice (arm sim-capreserve-a 2026-12-12):
// CAPRESERVE without CAPSPEND / unset/=0/other = exact
// CAPSPEND cap-3 exhaustion (249105 shape reproduced);
// both=1 last-gate voices after cap-3 spent, 4th/5th
// material voices, ceiling 8 holds, numeric silent, truth
// clause intact, CAPVOICE=0 silence, analyzer broken
// controls. Usage: node scripts/test-sim-capreserve-a.js
'use strict';
const path = require('path');
const assert = require('assert');
const AN = require(path.join(__dirname, 'capreserve-analyze-20261212'));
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
  const { Game } = await loadGame({ seed: SEED, mode: 'capreserve-proof', narration: true });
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
// 249105 shape: three material voices, then last-gate state.
const SHAPE = [[W5, STAND, CAP], [W5, CAP], [CRISES, CAP], [CAP]];

// capflip (0d9d535aec): CAPDAMP is now ON by default and layers on top of
// CAPRESERVE; this proof isolates the reserve layer, so damp is opted out.
process.env.CAPDAMP = '0';
(async () => {
  // sim-capflip-a (0d9d535aec) flipped CAPSPEND+CAPRESERVE+CAPDAMP to
  // shipped default ON; each layer's =0 is the exact opt-out.
  await aok('gate form (capflip): reserve ON by default, CAPSPEND=0 or CAPRESERVE=0 turns it off', async () => {
    const Game = await fresh();
    delete process.env.CAPSPEND; delete process.env.CAPRESERVE;
    assert.strictEqual(Game._capReserveOn(), true, 'absent = shipped ON');
    process.env.CAPRESERVE = '0';
    assert.strictEqual(Game._capReserveOn(), false, 'CAPRESERVE=0 = off');
    delete process.env.CAPRESERVE; process.env.CAPSPEND = '0';
    assert.strictEqual(Game._capReserveOn(), false, 'no spend = off');
    process.env.CAPSPEND = '1'; process.env.CAPRESERVE = 'yes';
    assert.strictEqual(Game._capReserveOn(), true, 'only =0 opts out');
    process.env.CAPRESERVE = '1';
    assert.strictEqual(Game._capReserveOn(), true);
  });

  await aok('CAPSPEND=1 alone: cap-3 exhaustion eats last-gate line (249105 reproduced)', async () => {
    process.env.CAPSPEND = '1'; process.env.CAPRESERVE = '0'; /* capflip: =0 is off */
    delete process.env.CAPVOICE; delete process.env.CAPVOICETRUTH;
    const Game = await fresh();
    let missing = SHAPE[0];
    stubMissing(Game, () => missing);
    for (let i = 0; i < 3; i++) {
      missing = SHAPE[i];
      const l = beat(Game).line;
      assert.ok(l, 'material voice ' + (i + 1));
      assert.ok(!/last gate/.test(l), 'blockers remain, no last-gate claim: ' + l);
    }
    assert.strictEqual(Game.progState().capVoiceStamp.count, 3);
    missing = SHAPE[3]; // last gate arrives after cap spent
    assert.strictEqual(beat(Game).line, null, 'last-gate line cap-silent today');
    assert.strictEqual(Game.progState().capVoiceStamp.count, 3);
  });

  await aok('CAPRESERVE=1 without CAPSPEND: exact current (cap 3, exact-string stamp)', async () => {
    process.env.CAPSPEND = '0'; /* capflip: =0 is off */ process.env.CAPRESERVE = '1';
    delete process.env.CAPVOICE; delete process.env.CAPVOICETRUTH;
    const Game = await fresh();
    let missing = SHAPE[0];
    stubMissing(Game, () => missing);
    for (let i = 0; i < 3; i++) { missing = SHAPE[i]; assert.ok(beat(Game).line); }
    missing = SHAPE[3];
    assert.strictEqual(beat(Game).line, null, 'reserve alone does not lift cap');
    assert.ok(Game.progState().capVoiceStamp.key.indexOf('|blk:') > 0,
      Game.progState().capVoiceStamp.key);
  });

  await aok('both=1: last-gate voices after cap-3 spent; truth holds', async () => {
    process.env.CAPSPEND = '1'; process.env.CAPRESERVE = '1';
    delete process.env.CAPVOICE; delete process.env.CAPVOICETRUTH;
    const Game = await fresh();
    let missing = SHAPE[0];
    stubMissing(Game, () => missing);
    for (let i = 0; i < 3; i++) { missing = SHAPE[i]; assert.ok(beat(Game).line); }
    missing = SHAPE[3];
    const l = beat(Game).line;
    assert.ok(l && /last gate/.test(l), '4th material voice is last-gate: ' + l);
    assert.strictEqual(Game.progState().capVoiceStamp.count, 4);
    const a = CV.classifyUtterance({ day: 77, line: l,
      snap: { state: Game._capVoiceState(), missing, price: { seat: 'lesser' } } });
    assert.strictEqual(a.cls, 'truthful', JSON.stringify(a));
    console.log('  SAY: ' + l);
    // Same state again: stamp suppresses repeat.
    assert.strictEqual(beat(Game).line, null, 'no repeat of same material state');
    assert.strictEqual(Game.progState().capVoiceStamp.count, 4);
  });

  await aok('both=1: gate re-closes voices truthfully (never last-gate while barred)', async () => {
    process.env.CAPSPEND = '1'; process.env.CAPRESERVE = '1';
    delete process.env.CAPVOICE;
    const Game = await fresh();
    let missing = [CAP];
    stubMissing(Game, () => missing);
    assert.ok(/last gate/.test(beat(Game).line));
    missing = [CRISES, CAP]; // crisis gate bars full again
    const l = beat(Game).line;
    assert.ok(l && l.indexOf(CRISES) >= 0 && !/last gate/.test(l), l);
    const a = CV.classifyUtterance({ day: 80, line: l,
      snap: { state: Game._capVoiceState(), missing, price: { seat: 'lesser' } } });
    assert.strictEqual(a.cls, 'truthful', JSON.stringify(a));
    console.log('  SAY: ' + l);
  });

  await aok('both=1: numeric-only progress still silent + unspent', async () => {
    process.env.CAPSPEND = '1'; process.env.CAPRESERVE = '1';
    delete process.env.CAPVOICE;
    const Game = await fresh();
    let missing = ['only 0 of 2 different wave-5 monsters faced', CAP];
    stubMissing(Game, () => missing);
    assert.ok(beat(Game).line);
    missing = [W5, CAP];
    assert.strictEqual(beat(Game).line, null, 'numeric step does not re-voice');
    assert.strictEqual(Game.progState().capVoiceStamp.count, 1);
  });

  await aok('both=1: spam ceiling 8 holds', async () => {
    process.env.CAPSPEND = '1'; process.env.CAPRESERVE = '1';
    delete process.env.CAPVOICE;
    const Game = await fresh();
    const states = [[W5, CAP], [STAND, CAP], [CRISES, CAP], [W5, STAND, CAP],
      [W5, CRISES, CAP], [STAND, CRISES, CAP], [W5, STAND, CRISES, CAP], [CAP]];
    let missing = states[0];
    stubMissing(Game, () => missing);
    for (let i = 0; i < 8; i++) {
      missing = states[i];
      assert.ok(beat(Game).line, 'material voice ' + (i + 1) + ' of 8');
    }
    assert.strictEqual(Game.progState().capVoiceStamp.count, 8);
    missing = [W5, CAP];
    assert.strictEqual(beat(Game).line, null, 'ceiling 8 silences the 9th');
    assert.strictEqual(Game.progState().capVoiceStamp.count, 8);
  });

  await aok('CAPVOICE=0 silences even with both=1', async () => {
    process.env.CAPSPEND = '1'; process.env.CAPRESERVE = '1';
    process.env.CAPVOICE = '0';
    const Game = await fresh();
    stubMissing(Game, () => [CAP]);
    assert.strictEqual(beat(Game).line, null);
    assert.ok(!Game.progState().capVoiceStamp);
    delete process.env.CAPVOICE;
  });

  ok('analyzer broken controls: cap-material, last-gate, spam detected', () => {
    const j = {
      capvoiceLines: [59, 65, 73].map((day, i) => ({ day, line: 'x',
        snap: { state: { key: 'deliverable:military_tribute', kind: 'deliverable' },
          missing: [SHAPE[i], CAP].flat() } })),
      daily: [73, 77, 78, 79].map(day => ({ day, seat: { seat: 'lesser' },
        capVoice: { state: { key: 'deliverable:military_tribute', kind: 'deliverable' },
          missing: day >= 77 ? [CAP] : [CRISES, CAP],
          stamp: { key: 'k', count: 3, day: 73 } } })),
    };
    const s = AN.spendOf(j);
    assert.strictEqual(s.capMaterialDays, 3, JSON.stringify(s.capMaterialEvents));
    assert.strictEqual(s.lastGateReachedDay, 77);
    assert.strictEqual(s.lastGateVoiced, false, 'unvoiced last gate detected');
    const spam = { capvoiceLines: [60, 61, 62, 70, 71].map(day => ({ day,
      line: 'x', snap: { state: { key: 'short:1' }, missing: [CAP] } })),
      daily: [] };
    const ss = AN.spendOf(spam);
    assert.strictEqual(ss.consecPairs, 3, JSON.stringify(ss));
    assert.ok(ss.maxSameSigRevoices >= 2, 'flap/repeat detected');
    assert.strictEqual(ss.numericSpend, 4, 'same-sig repeats are numeric-spend class');
  });

  console.log('PASS ' + pass + '/' + pass);
})().catch(e => { console.error(e.stack); process.exitCode = 1; });
