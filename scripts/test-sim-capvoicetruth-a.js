// test-sim-capvoicetruth-a.js — proof for CAPVOICE
// blocker-naming clause (arm sim-capvoice-a 2026-12-12):
// CAPVOICETRUTH=0 exact old line+stamp key, =1 names other
// full-seat blockers (deliverable + short), last-gate line
// when none, blocker-signature re-voice, cap 3, CAPVOICE=0
// silence, analyzer classification + broken controls.
// Fixture: real game, wave-4 kill log staged as a lesser
// village holding the tribute would stand.
// Usage: node scripts/test-sim-capvoicetruth-a.js
'use strict';
const path = require('path');
const assert = require('assert');
const AN = require(path.join(__dirname, 'capvoicetruth-analyze-20261212'));
const { loadGame, setupGame, quietLog } = require(path.join(__dirname, 'sim-harness'));
const SEED = parseInt(process.env.SEED || '777401', 10);
let pass = 0;
function ok(n, f) { f(); pass++; console.log('ok ' + pass + ' - ' + n); }
async function aok(n, f) { await f(); pass++; console.log('ok ' + pass + ' - ' + n); }
const LESSER = { seat: 'lesser', detail: {} };

async function fresh() {
  const { Game } = await loadGame({ seed: SEED, mode: 'capvoicetruth-proof', narration: true });
  await quietLog(async () => { await setupGame(Game); });
  return Game;
}
function rosterVillagers(Game) {
  const roster = Game.state.village.roster || [];
  return (Game.data.villagers || []).filter(v =>
    v && v.id && v.id !== Game.villagerId && roster.indexOf(v.id) >= 0 && !v.dead);
}
function setKills(Game, vids) {
  Game.state.waveKillLog = vids.map((vid, i) => ({ by: vid, w: 4, mid: 'proof-' + i, d: 40 + i }));
}
function beat(Game) {
  const says = [];
  const orig = Game.say;
  Game.say = function (t) { if (typeof t === 'string') says.push(t); return orig.apply(this, arguments); };
  let line = null;
  try { line = Game.tableCapVoiceBeat(LESSER); } finally { Game.say = orig; }
  return { line, says };
}
function snap(Game) {
  return { state: Game._capVoiceState(),
    missing: Game.fullSeatShortfall().missing,
    price: { seat: 'lesser', deed: null } };
}

(async () => {
  await aok('gate form: CAPVOICETRUTH default ON, =1 on, =0 off', async () => {
    const Game = await fresh();
    delete process.env.CAPVOICETRUTH;
    assert.strictEqual(Game._capVoiceTruthOn(), true);
    process.env.CAPVOICETRUTH = '1';
    assert.strictEqual(Game._capVoiceTruthOn(), true);
    process.env.CAPVOICETRUTH = '0';
    assert.strictEqual(Game._capVoiceTruthOn(), false);
  });

  await aok('=0 exact old: deliverable line has no blocker clause, plain stamp key', async () => {
    process.env.CAPVOICETRUTH = '0'; delete process.env.CAPVOICE;
    const Game = await fresh();
    const vs = rosterVillagers(Game);
    setKills(Game, [vs[0].id, vs[1].id]);
    const { line } = beat(Game);
    assert.ok(line && /deliverable now|can be delivered now|ready to deliver/.test(line), line);
    assert.ok(!/would not by itself open the full seat|last gate the ledger names/.test(line), line);
    assert.strictEqual(Game.progState().capVoiceStamp.key, 'deliverable:military_tribute');
    console.log('  SAY: ' + line);
  });

  await aok('=1 deliverable + other gates closed: names every blocker', async () => {
    process.env.CAPVOICETRUTH = '1'; delete process.env.CAPVOICE;
    const Game = await fresh();
    const vs = rosterVillagers(Game);
    setKills(Game, [vs[0].id, vs[1].id]);
    const blockers = AN.otherBlockers(Game.fullSeatShortfall().missing);
    assert.ok(blockers.length >= 1, 'fresh village has other gates closed: ' + blockers.join(';'));
    const { line } = beat(Game);
    assert.ok(line && /would not by itself open the full seat/.test(line), line);
    for (const b of blockers) assert.ok(line.indexOf(b) >= 0, 'names: ' + b);
    assert.ok(Game.progState().capVoiceStamp.key.indexOf('|blk:') > 0);
    const a = AN.classifyUtterance({ day: 1, line, snap: snap(Game) });
    assert.strictEqual(a.cls, 'truthful', JSON.stringify(a));
    console.log('  SAY: ' + line);
  });

  await aok('=1 short + other gates closed: even-with-pair clause', async () => {
    process.env.CAPVOICETRUTH = '1'; delete process.env.CAPVOICE;
    const Game = await fresh();
    const vs = rosterVillagers(Game);
    setKills(Game, [Game.villagerId, vs[0].id]); // scholar split: ready, payable 1
    const st = Game._capVoiceState();
    assert.ok(st && st.kind === 'short', JSON.stringify(st));
    const { line } = beat(Game);
    assert.ok(line && /even with the pair standing, the full seat would still want/.test(line), line);
    const a = AN.classifyUtterance({ day: 1, line, snap: snap(Game) });
    assert.strictEqual(a.cls, 'truthful', JSON.stringify(a));
    console.log('  SAY: ' + line);
  });

  await aok('=1 no other gate: last-gate line (deliverable) / close-that-gap (short)', async () => {
    process.env.CAPVOICETRUTH = '1'; delete process.env.CAPVOICE;
    const Game = await fresh();
    const vs = rosterVillagers(Game);
    Game.fullSeatShortfall = () => ({ ready: false,
      missing: ['no capstone deed delivered (military tribute, trade charter, or feast embassy)'], line: '' });
    setKills(Game, [vs[0].id, vs[1].id]);
    const { line } = beat(Game);
    assert.ok(line && /that delivery is the last gate the ledger names/.test(line), line);
    const Game2 = await fresh();
    const vs2 = rosterVillagers(Game2);
    Game2.fullSeatShortfall = Game.fullSeatShortfall;
    setKills(Game2, [Game2.villagerId, vs2[0].id]);
    const r2 = beat(Game2);
    assert.ok(r2.line && /Close that gap and no other gate/.test(r2.line), r2.line);
    console.log('  SAY: ' + line);
  });

  await aok('blocker change re-voices under =1; same blockers silent; cap 3', async () => {
    process.env.CAPVOICETRUTH = '1'; delete process.env.CAPVOICE;
    const Game = await fresh();
    const vs = rosterVillagers(Game);
    setKills(Game, [vs[0].id, vs[1].id]);
    let missing = ['only 2 of 3 crises weathered',
      'no capstone deed delivered (military tribute, trade charter, or feast embassy)'];
    Game.fullSeatShortfall = () => ({ ready: false, missing, line: '' });
    assert.ok(beat(Game).line, 'first voices');
    assert.strictEqual(beat(Game).line, null, 'same state+blockers silent');
    missing = ['no capstone deed delivered (military tribute, trade charter, or feast embassy)'];
    const l2 = beat(Game).line;
    assert.ok(l2 && /last gate/.test(l2), 'crises closing re-voices: ' + l2);
    missing = ['only 2 of 3 crises weathered',
      'no capstone deed delivered (military tribute, trade charter, or feast embassy)'];
    assert.ok(beat(Game).line, 'third voices');
    missing = ['only 1 of 3 crises weathered',
      'no capstone deed delivered (military tribute, trade charter, or feast embassy)'];
    assert.strictEqual(beat(Game).line, null, 'cap 3 holds');
  });

  await aok('CAPVOICE=0 silences even with CAPVOICETRUTH=1', async () => {
    process.env.CAPVOICETRUTH = '1'; process.env.CAPVOICE = '0';
    const Game = await fresh();
    const vs = rosterVillagers(Game);
    setKills(Game, [vs[0].id, vs[1].id]);
    assert.strictEqual(beat(Game).line, null);
    assert.ok(!Game.progState().capVoiceStamp);
    delete process.env.CAPVOICE;
  });

  ok('analyzer broken controls: silent-on-blocker + false detected', () => {
    const st = { kind: 'deliverable', roads: ['military_tribute'],
      tribute: { payable: 2, veterans: 2, need: 2 }, names: ['Ada', 'Bo'], key: 'deliverable:military_tribute' };
    const missing = ['only 2 of 3 crises weathered',
      'no capstone deed delivered (military tribute, trade charter, or feast embassy)'];
    const silent = AN.classifyUtterance({ day: 71,
      line: '◈ THE CAPSTONE DEED — X: "deliverable now, whenever we choose. Ada and Bo would be the two who leave — 2 payable veterans stand ready and the price is 2."',
      snap: { state: st, missing, price: { seat: 'lesser' } } });
    assert.strictEqual(silent.cls, 'silent-on-blocker', JSON.stringify(silent));
    const lying = AN.classifyUtterance({ day: 71,
      line: '◈ THE CAPSTONE DEED — X: "deliverable now. Ada and Cy would leave — 2 payable."',
      snap: { state: st, missing: [], price: { seat: 'lesser' } } });
    assert.strictEqual(lying.cls, 'false', JSON.stringify(lying));
    const honest = AN.classifyUtterance({ day: 71,
      line: '◈ THE CAPSTONE DEED — X: "deliverable now. Ada and Bo would leave — 2 payable. But delivering it would not by itself open the full seat — the ledger still wants: only 2 of 3 crises weathered."',
      snap: { state: st, missing, price: { seat: 'lesser' } } });
    assert.strictEqual(honest.cls, 'truthful', JSON.stringify(honest));
    const almost = AN.classifyUtterance({ day: 66,
      line: '◈ THE CAPSTONE DEED — X: "1 of 2 payable, short by 1. Almost is not delivered. And even with the pair standing, the full seat would still want: only 0 of 2 different wave-5 monsters faced."',
      snap: { state: { kind: 'short', roads: ['military_tribute'],
        tribute: { payable: 1, veterans: 2, need: 2 }, names: [], shortfall: 1, key: 'short:1' },
        missing: ['only 0 of 2 different wave-5 monsters faced',
          'no capstone deed delivered (military tribute, trade charter, or feast embassy)'],
        price: { seat: 'lesser' } } });
    assert.strictEqual(almost.cls, 'truthful', JSON.stringify(almost));
  });

  console.log('PASS ' + pass + '/' + pass);
})().catch(e => { console.error(e.stack); process.exitCode = 1; });
