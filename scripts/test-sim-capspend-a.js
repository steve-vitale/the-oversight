// test-sim-capspend-a.js — proof for CAPSPEND material-
// signature stamp (arm sim-capspend-a 2026-12-12): unset/=0
// exact current (numeric-only blocker change re-voices and
// spends cap — the 244115 defect), =1 numeric change silent
// + cap unspent, gate-close re-voices, ladder churn silent,
// cap still 3 material states, truth clause intact,
// CAPVOICE=0 silence, analyzer broken controls.
// Usage: node scripts/test-sim-capspend-a.js
'use strict';
const path = require('path');
const assert = require('assert');
const AN = require(path.join(__dirname, 'capspend-analyze-20261212'));
const CV = require(path.join(__dirname, 'capvoicetruth-analyze-20261212'));
const { loadGame, setupGame, quietLog } = require(path.join(__dirname, 'sim-harness'));
const SEED = parseInt(process.env.SEED || '777402', 10);
let pass = 0;
async function aok(n, f) { await f(); pass++; console.log('ok ' + pass + ' - ' + n); }
function ok(n, f) { f(); pass++; console.log('ok ' + pass + ' - ' + n); }
const LESSER = { seat: 'lesser', detail: {} };
const CAP = 'no capstone deed delivered (military tribute, trade charter, or feast embassy)';
const STAND = 'standing is regional — the full seat asks for national standing or higher';

async function fresh() {
  const { Game } = await loadGame({ seed: SEED, mode: 'capspend-proof', narration: true });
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

(async () => {
  await aok('gate form: CAPSPEND unset/=0 off, =1 on', async () => {
    const Game = await fresh();
    delete process.env.CAPSPEND;
    assert.strictEqual(Game._capSpendOn(), false);
    process.env.CAPSPEND = '0';
    assert.strictEqual(Game._capSpendOn(), false);
    process.env.CAPSPEND = '1';
    assert.strictEqual(Game._capSpendOn(), true);
  });

  await aok('unset exact current: numeric-only change re-voices and spends cap (244115 defect)', async () => {
    delete process.env.CAPSPEND; delete process.env.CAPVOICE; delete process.env.CAPVOICETRUTH;
    const Game = await fresh();
    let missing = ['only 0 of 2 different wave-5 monsters faced', STAND, CAP];
    stubMissing(Game, () => missing);
    const l1 = beat(Game).line;
    assert.ok(l1 && l1.indexOf('only 0 of 2') >= 0, l1);
    assert.strictEqual(Game.progState().capVoiceStamp.count, 1);
    assert.ok(Game.progState().capVoiceStamp.key.indexOf('|blk:only 0 of 2') > 0,
      Game.progState().capVoiceStamp.key);
    missing = ['only 1 of 2 different wave-5 monsters faced', STAND, CAP];
    const l2 = beat(Game).line;
    assert.ok(l2 && l2.indexOf('only 1 of 2') >= 0, 'numeric step re-voices today: ' + l2);
    assert.strictEqual(Game.progState().capVoiceStamp.count, 2, 'cap spent on digits');
    console.log('  SAY: ' + l2);
  });

  await aok('=0 exact current key (no material signature)', async () => {
    process.env.CAPSPEND = '0'; delete process.env.CAPVOICE;
    const Game = await fresh();
    stubMissing(Game, () => ['only 0 of 2 different wave-5 monsters faced', CAP]);
    assert.ok(beat(Game).line);
    assert.strictEqual(Game.progState().capVoiceStamp.key,
      'deliverable:military_tribute|blk:only 0 of 2 different wave-5 monsters faced');
  });

  await aok('=1: numeric step silent + cap unspent; gate closing re-voices truthfully', async () => {
    process.env.CAPSPEND = '1'; delete process.env.CAPVOICE;
    const Game = await fresh();
    let missing = ['only 0 of 2 different wave-5 monsters faced', STAND, CAP];
    stubMissing(Game, () => missing);
    const l1 = beat(Game).line;
    assert.ok(l1 && l1.indexOf('only 0 of 2') >= 0 && l1.indexOf(STAND) >= 0, l1);
    assert.strictEqual(Game.progState().capVoiceStamp.count, 1);
    missing = ['only 1 of 2 different wave-5 monsters faced', STAND, CAP];
    assert.strictEqual(beat(Game).line, null, 'numeric-only progress does not re-voice');
    assert.strictEqual(Game.progState().capVoiceStamp.count, 1, 'cap unspent');
    missing = [STAND, CAP]; // wave-5 gate closes: material
    const l2 = beat(Game).line;
    assert.ok(l2 && l2.indexOf(STAND) >= 0 && l2.indexOf('wave-5') < 0, l2);
    assert.strictEqual(Game.progState().capVoiceStamp.count, 2);
    const a = CV.classifyUtterance({ day: 88, line: l2,
      snap: { state: Game._capVoiceState(), missing, price: { seat: 'lesser' } } });
    assert.strictEqual(a.cls, 'truthful', JSON.stringify(a));
    console.log('  SAY: ' + l2);
  });

  await aok('=1: ladder points/detail churn silent; ladder peak change voices', async () => {
    process.env.CAPSPEND = '1'; delete process.env.CAPVOICE;
    const Game = await fresh();
    const lad = (pts, peak, detail) =>
      `only ${pts} of 40 counted ladder points toward National Standing (highest climb: ${peak}) — Ladder — ${detail}`;
    let missing = [lad(23, 'Regional Standing', 'Village Standing 23/26 (Fight 1 · Explore 9)'), CAP];
    stubMissing(Game, () => missing);
    assert.ok(beat(Game).line);
    missing = [lad(31, 'Regional Standing', 'Village Standing 31/40 (Fight 4 · Explore 12)'), CAP];
    assert.strictEqual(beat(Game).line, null, 'points churn silent');
    assert.strictEqual(Game.progState().capVoiceStamp.count, 1);
    missing = [lad(31, 'National Standing', 'whatever'), CAP];
    assert.ok(beat(Game).line, 'peak change is material');
  });

  await aok('=1: cap still 3 distinct material states', async () => {
    process.env.CAPSPEND = '1'; delete process.env.CAPVOICE;
    const Game = await fresh();
    let missing = ['only 2 of 3 crises weathered', CAP];
    stubMissing(Game, () => missing);
    assert.ok(beat(Game).line, '1st material');
    missing = [CAP];
    const last = beat(Game).line;
    assert.ok(last && /last gate/.test(last), '2nd material: ' + last);
    missing = ['only 2 of 3 crises weathered', CAP];
    assert.ok(beat(Game).line, '3rd material');
    missing = [STAND, CAP];
    assert.strictEqual(beat(Game).line, null, 'cap 3 holds on material states');
    assert.strictEqual(Game.progState().capVoiceStamp.count, 3);
  });

  await aok('CAPVOICE=0 silences even with CAPSPEND=1', async () => {
    process.env.CAPSPEND = '1'; process.env.CAPVOICE = '0';
    const Game = await fresh();
    stubMissing(Game, () => [STAND, CAP]);
    assert.strictEqual(beat(Game).line, null);
    assert.ok(!Game.progState().capVoiceStamp);
    delete process.env.CAPVOICE;
  });

  ok('analyzer broken controls: numeric-spend + cap-material detected', () => {
    assert.strictEqual(
      AN.materialSig('short:1', ['only 0 of 2 different wave-5 monsters faced', CAP]),
      AN.materialSig('short:1', ['only 1 of 2 different wave-5 monsters faced', CAP]));
    assert.notStrictEqual(
      AN.materialSig('short:1', ['only 1 of 2 different wave-5 monsters faced', STAND, CAP]),
      AN.materialSig('short:1', [STAND, CAP]));
    const j = {
      capvoiceLines: [68, 79, 86].map((day, i) => ({ day, line: 'x',
        snap: { state: { key: 'short:1' },
          missing: i === 0
            ? ['only 2 of 3 different wave-4 monsters faced', 'only 0 of 2 different wave-5 monsters faced', STAND, CAP]
            : i === 1
              ? ['only 0 of 2 different wave-5 monsters faced', STAND, CAP]
              : ['only 1 of 2 different wave-5 monsters faced', STAND, CAP] } })),
      daily: [86, 87, 88, 89].map(day => ({ day, seat: { seat: 'lesser' },
        capVoice: { state: { key: 'short:1' },
          missing: day >= 88 ? [STAND, CAP]
            : ['only 1 of 2 different wave-5 monsters faced', STAND, CAP],
          stamp: { key: 'k', count: 3, day: 86 } } })),
    };
    const s = AN.spendOf(j);
    assert.strictEqual(s.numericSpend, 1, JSON.stringify(s));
    assert.strictEqual(s.capMaterialDays, 2, JSON.stringify(s));
    assert.strictEqual(s.primary, 3);
  });

  console.log('PASS ' + pass + '/' + pass);
})().catch(e => { console.error(e.stack); process.exitCode = 1; });
