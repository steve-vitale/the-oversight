// test-standing199-b.js — staged proof for arm sim-standing199-b
// (holderlaunch re-judge + standing-199 pin census; prereg
// evidence/2026-12-05/sim-standing199-b-prereg.md).
// Pin-classification fixtures on a staged village at the pin with
// known sub-gate states, encounter-realistic gear/party (geared
// scholar WITH party in average encounter kit — never fresh
// un-geared solo): cap pin (bread), defer5 veterans pin, release
// when the second living wave-4 veteran is blooded. Pure
// classifyPin fixtures cover raw199 (raw=199 needs a diplomacy
// link to stage organically: 25+34+140; classification logic is
// identical) and the unclassified shape.
// Run: node scripts/test-standing199-b.js
'use strict';
const assert = require('assert');

let n = 0;
const eq = (a, b, m) => { assert.strictEqual(a, b, m); n++; };
const ok = (c, m) => { assert(c, m); n++; };

const drv = require('./standing199-field-driver-b');
const classifyPin = drv.classifyPin;

// ---- Pure classification fixtures (all kinds) ----
eq(classifyPin({ gated: 199, raw: 260, capped: 240, peak: 4, rd5Ready: false }), 'defer5', 'defer5 shape');
eq(classifyPin({ gated: 199, raw: 220, capped: 100, peak: 4, rd5Ready: true }), 'cap', 'cap shape (ready but bread-capped)');
eq(classifyPin({ gated: 199, raw: 199, capped: 199, peak: 4, rd5Ready: true }), 'raw199', 'raw199 shape');
eq(classifyPin({ gated: 240, raw: 260, capped: 240, peak: 5, rd5Ready: true }), null, 'released is not a pin');
eq(classifyPin({ gated: 150, raw: 150, capped: 150, peak: 4, rd5Ready: false }), null, 'below pin is not a pin');
eq(classifyPin({ gated: 199, raw: 150, capped: 150, peak: 5, rd5Ready: true }), 'unclassified', 'impossible shape flagged, never silently kinded');

(async function () {
  delete process.env.HOLDERLAUNCH;
  delete process.env.GEARACCESS;
  const { loadGame, setupGame, quietLog } = require('./sim-harness');
  const { Game, loadFails } = await loadGame({ seed: 7, mode: 'standing199-b-unit' });
  if (loadFails && loadFails.length) { console.log('FAIL module load: ' + loadFails.join('; ')); process.exitCode = 1; return; }
  await quietLog(async () => { await setupGame(Game); });
  const st = Game.state, v = st.village;
  const roster = (v.roster || []).filter(id => id !== Game.villagerId);
  ok(roster.length >= 6, 'need a real party roster, got ' + roster.length);

  const said = [];
  const origSay = Game.say;
  Game.say = function (line) { said.push(String(line)); try { return origSay && origSay.call(Game, line); } catch (e) {} };

  // Encounter-gear staging: geared scholar + party in average kit
  // (hatchet + hide armor P30), day 90 — a village that has lived.
  function stage() {
    const sch = st.scholar;
    sch.day = 90;
    sch.equipped = { melee: { itemId: 'starfall_lance', name: 'Starfall lance' },
      ranged: { itemId: 'crude_bow', name: 'Crude bow' }, torso: { itemId: 'hide_armor' } };
    for (const id of roster.slice(0, 8)) {
      const p = Game.getPerson(id);
      p.items = [{ itemId: 'hatchet', units: 1 }, { itemId: 'hide_armor', units: 1 }];
      p.equipped = { melee: { itemId: 'hatchet' }, torso: { itemId: 'hide_armor' } };
      p.stashed = []; p.dead = false;
    }
    st._standingPeakWave = 4;
    st.feastLog = [];
    st.waveKillLog = [];
    const L = Game.ledgerState();
    for (const w of [3, 4, 5]) L[w].points = 0;
    // Tricks known: three counter-bearing monsters (the convention).
    st.monsterCounters = {};
    const withCounter = (Game.data.monsters || []).filter(m => m && m.counter).slice(0, 3);
    ok(withCounter.length === 3, 'three counter-bearing monsters exist');
    for (const m of withCounter) st.monsterCounters[m.id] = true;
    said.length = 0;
  }

  // ---- Cap pin: bread alone (11 feasts, raw 220, capped 100) ----
  stage();
  st.feastLog = Array.from({ length: 11 }, () => ({ quality: 1 }));
  let snap = drv.pinSnapshot(Game);
  eq(snap.raw, 220, 'cap fixture raw 220, got ' + snap.raw);
  eq(snap.capped, 100, 'cap fixture capped 100, got ' + snap.capped);
  eq(snap.gated, 199, 'cap fixture gated 199');
  eq(snap.pinKind, 'cap', 'cap fixture classified cap');
  eq(Game.villageStandingTotal(), 199, 'engine gated agrees with replica (cap)');

  // ---- Defer5 veterans pin: war 200, geared party, no veterans ----
  stage();
  Game.ledgerState()[4].points = 8; // war 8*25=200, capped 200
  const beatBefore = JSON.stringify(st._standingDeferBeat || {});
  snap = drv.pinSnapshot(Game);
  eq(snap.raw, 200, 'defer5 fixture raw 200, got ' + snap.raw);
  eq(snap.capped, 200, 'defer5 fixture capped 200');
  eq(snap.gated, 199, 'defer5 fixture gated 199');
  eq(snap.pinKind, 'defer5', 'defer5 fixture classified defer5');
  ok(snap.rd5.short.includes('veterans'), 'veterans binds: ' + JSON.stringify(snap.rd5));
  eq(snap.deficits.veterans, 2, 'veteran deficit 2');
  ok(snap.rd5.armed >= 6, 'armed bar met by staged party: ' + snap.rd5.armed);
  ok(snap.rd5.armored >= 4, 'armor bar met by staged party: ' + snap.rd5.armored);
  eq(snap.rd5.tricks, 3, 'tricks bar met');
  // Recorder purity: snapshot fires no beat, writes no beat marker.
  eq(JSON.stringify(st._standingDeferBeat || {}), beatBefore, 'pinSnapshot writes no defer-beat marker');
  ok(!said.some(l => /fifth draft/i.test(l)), 'pinSnapshot speaks nothing');
  eq(Game.villageStandingTotal(), 199, 'engine gated agrees with replica (defer5)');

  // ---- One veteran: still pinned, deficit 1 ----
  st.waveKillLog = [{ by: roster[0], w: 4, mid: 'bulldozer' }];
  snap = drv.pinSnapshot(Game);
  eq(snap.pinKind, 'defer5', 'one veteran still defer5 pin');
  eq(snap.deficits.veterans, 1, 'one veteran deficit 1');
  eq(snap.vetNames.length, 1, 'living veteran named in snapshot');

  // ---- Second veteran blooded: release ----
  st.waveKillLog.push({ by: roster[1], w: 4, mid: 'bulldozer' });
  snap = drv.pinSnapshot(Game);
  eq(snap.rd5.ready, true, 'readiness ready with pair held + geared party');
  ok(snap.gated >= 200, 'released gated >=200, got ' + snap.gated);
  eq(snap.pinKind, null, 'released village is not pinned');
  ok(Game.villageStandingTotal() >= 200, 'engine gated agrees (released)');

  // ---- Veteran dies: pin returns (living-veteran rule) ----
  st._standingPeakWave = 4; // undo ratchet from the engine call above
  Game.getPerson(roster[1]).dead = true;
  snap = drv.pinSnapshot(Game);
  eq(snap.pinKind, 'defer5', 'dead veteran re-pins the village');
  eq(snap.deficits.veterans, 1, 'deficit back to 1 after veteran death');

  Game.say = origSay;
  console.log('test-standing199-b: ' + n + ' checks PASS');
})().catch(e => { console.error(e.stack); process.exitCode = 1; });
