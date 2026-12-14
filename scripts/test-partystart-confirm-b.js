#!/usr/bin/env node
// scripts/test-partystart-confirm-b.js — proof test, arm sim-partystart-confirm-b
// (PARTYSTART: the expedition party fights together from round 1 —
// does party damage-per-round move toward the ~111 kill line?).
//
// Proves the PARTYSTART measurement chain:
//   §1. The driver's exports (fleeBranchOf, fleeClassFields, oneRun,
//       installPartydmgRecorder) — the ported winflee instrument.
//   §2. The analyzer's selftests (field race + classification —
//       including the frozen calibration case s112308 d146, rtk 3.63
//       vs rtd 9.9 — plus the D1/K1/G1 compare: median dpr, kills
//       per exposure, deaths hard guardrail — run in-process, no sim.
//   §3. LIVE staged wave-4 expedition fights (same fixture shape as
//       the winflee proof: a geared lead + a geared ally, never a
//       fresh un-geared solo scholar), twice through the same engine
//       path the lever opens:
//       (a) opts.allyFromStart=true (the PARTYSTART-on shape): the
//           ally charges in from round 1 — an ally strike lands on
//           R1, rec.allyFromStart is true, the "already at the door"
//           line fires, allyDealt > 0.
//       (b) opts.allyFromStart=false (the PARTYSTART-off shape): the
//           ally does NOT strike on R1 — they join only on a later
//           hopeless shout, if at all; rec.allyFromStart is false.
//       Plus the race arithmetic runs on the live rows, the analyzer
//       classifies them, and mHpLeft + mDealt reconciles with
//       mHpStart on a fought non-kill.
//   §4. Call-site wiring (static): src/js/villager-agency.js reads
//       PARTYSTART from the env exactly once and passes
//       allyFromStart: (_pinDoor || _partyStart) at the single
//       expedition fieldFight call site — the env flag is the only
//       thing standing between the lever and the engine path §3
//       proves. End-to-end proof of the call site is the 1-seed
//       smoke (before/after rows carry allyFromStart false/true —
//       the analyzer's W0 check), recorded in the evidence file.
//
// Usage: node scripts/test-partystart-confirm-b.js
// Exit 0 = all checks pass. Exit 1 = a failure (listed).
// Writes NOTHING into the repo; prints PASS/FAIL lines to stdout.
// Harness: shared sim-harness (seeded Math.random BEFORE eval, full
// src/js list in index.html order minus DOM-only files).
'use strict';
const path = require('path');
const fs = require('fs');
const vm = require('vm');
const { loadGame, setupGame, quietLog } = require('./sim-harness');
const fieldDriver = require('./damage-field-driver-b');
const fieldAnalyzer = require('./analyze-partystart-confirm-b');

let passed = 0, failed = 0;
const fails = [];
function check(name, cond, extra) {
  if (cond) { passed++; console.log('  PASS ' + name); }
  else { failed++; fails.push(name); console.log('  FAIL ' + name + (extra ? ' — ' + extra : '')); }
}
function mulberry32(a) {
  return function () {
    a |= 0; a = a + 0x6D2B79F5 | 0;
    let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
function personOf(Game, vid) {
  try { if (Game.getPerson) { const p = Game.getPerson(vid); if (p) return p; } } catch (e) {}
  return ((Game.data.villagers || []).find(x => x.id === vid) || {});
}
function setHealth(Game, vid, hp) {
  (Game.state.village.health = Game.state.village.health || {})[vid] = hp;
}
function resetVillager(Game, p) {
  p.items = []; p.equipped = {}; p.stashed = [];
}
function stageKit(p, keepIds) {
  const idOf = function (e) { return (typeof e === 'string') ? e : (e && (e.itemId || e.id)); };
  p.items = (p.items || []).filter(function (e) { return keepIds.indexOf(idOf(e)) !== -1; });
  try {
    if (p.equipped) {
      for (const slot of ['melee', 'weapon', 'ranged']) {
        const ent = p.equipped[slot];
        if (ent && keepIds.indexOf(ent.itemId || ent.id) === -1) p.equipped[slot] = null;
      }
    }
  } catch (e) {}
}

async function main() {
  // ---- §1. Driver exports ----
  const B = fieldDriver.fleeBranchOf;
  check('driver exports fleeBranchOf + fleeClassFields + oneRun + installPartydmgRecorder',
    typeof B === 'function' && typeof fieldDriver.fleeClassFields === 'function' &&
    typeof fieldDriver.oneRun === 'function' &&
    typeof fieldDriver.installPartydmgRecorder === 'function');
  const L = function (lines) { return { log: lines }; };
  check('hopeless line -> hopeless',
    B(L(['Mara sees how this ends — and runs while running still works.']), 'vFlee') === 'hopeless');
  check('floor line -> floor',
    B(L(['Mara is past holding — they run while running still works.']), 'vFlee') === 'floor');
  check('vFlee with no known line -> other',
    B(L(['Something unremarkable happened.']), 'vFlee') === 'other');
  check('non-flee outcome with no line -> null',
    B(L(['The lead falls — the pack\'s coordination shatters.']), 'vKill') === null);

  // ---- §2. Analyzer selftests (pure, in-process) ----
  let fieldSelf = false;
  try { fieldSelf = fieldAnalyzer.selftest() === true; } catch (e) { console.log('  FAIL field analyzer selftest threw: ' + e.message); }
  check('field analyzer selftest green (52 checks incl. D1/K1/G1 compare)', fieldSelf);
  check('analyzer exports meanDpr + medianDpr + compareLegs',
    typeof fieldAnalyzer.meanDpr === 'function' && typeof fieldAnalyzer.medianDpr === 'function' && typeof fieldAnalyzer.compareLegs === 'function');

  // ---- §3. LIVE staged wave-4 expedition fights ----
  // The diagnosis substrate: guards deliberately UNSET here (the
  // test deletes them from the ambient env so a stray export cannot
  // silently guard the fixture), substrate flags ON.
  delete process.env.FLEEGUARD; delete process.env.FLEEREPAIR3; delete process.env.DOORFLEE2;
  delete process.env.FIELDCAPDMG; delete process.env.RAGEFREE; delete process.env.FREESTRIKE;
  delete process.env.PINQUAD; delete process.env.ALLYSLOT3; delete process.env.DMGPIN;
  process.env.BOWOPEN = '1'; process.env.SPEARGATE = '1';
  process.env.VETREENGAGE = '1'; process.env.PARTYSIZE4 = '1';
  process.env.FLEEREPAIR2 = '1'; process.env.FIGHTALLY2 = '1';
  process.env.SENSEEXPED = '1';

  const { Game, loadFails } = await loadGame({ seed: 7, mode: 'partystart-confirm-b-unit' });
  if (loadFails && loadFails.length) { console.log('  FAIL module load: ' + loadFails.join('; ')); process.exitCode = 1; return; }
  await quietLog(async () => { await setupGame(Game); });
  const roster = (Game.state.village.roster || []).filter(id => id !== Game.villagerId);
  if (roster.length < 3) { console.log('  FAIL need 3+ NPCs, have ' + roster.length); process.exitCode = 1; return; }
  const vid = roster[0];
  const cid = roster[1];
  const p = personOf(Game, vid);
  const cp = personOf(Game, cid);
  const mdef = (id) => (Game.data.monsters || []).find(m => m.id === id);
  const eulogy = mdef('eulogy');
  check('eulogy is a wave-4 monster', !!eulogy && eulogy.wave === 4);

  const L2 = { spearDeparts: [], allStarts: [], expFights: [], spearTrack: [], w4dmgFights: [],
    v4departs: [], dawnbidDeparts: [], v4encounters: [], v4gates: [], open: {} };
  const recErrors = [];
  fieldDriver.installPartydmgRecorder(Game, L2, recErrors);
  check('recorder installs with no errors', recErrors.length === 0, JSON.stringify(recErrors));

  // Same ORIGIN NOTE as the winflee proof: the driver reads the
  // caller from the stack, and only callers in src/js/ count — so
  // the test-local expeditionMonster is evaluated with a
  // src/js/villager-agency.js filename, producing the identical
  // stack signature the real caller has.
  globalThis.__partystartConfirmTestGame = Game;
  const expeditionMonster = vm.runInThisContext(
    '(function expeditionMonster(v, m, opts) { return globalThis.__partystartConfirmTestGame.fieldFight(v, m, null, opts); })',
    { filename: path.join(__dirname, '..', 'src', 'js', 'villager-agency.js') });

  function stageFighters() {
    resetVillager(Game, p);
    p.items = [{ itemId: 'hunting_spear', units: 1 }];
    Game.villagerGearUp(vid, true);
    stageKit(p, ['hunting_spear']);
    setHealth(Game, vid, 100);
    resetVillager(Game, cp);
    cp.items = [{ itemId: 'machete', units: 1 }];
    Game.villagerGearUp(cid, true);
    stageKit(cp, ['machete']);
    setHealth(Game, cid, 100);
  }
  // R1 ally damage, name-free: rec.roundTotals[0] is the end-of-round-1
  // cumulative record — allyDealt > 0 there means the ally struck in
  // round 1 (they had joined); 0 means they had not joined yet. The
  // log's display names ("the man in his 40s...") do not match
  // Game.displayName ("A man, maybe 40s..."), so names are never
  // compared here.
  function allyDealtRound1(rec) {
    const rt = (rec.roundTotals || [])[0];
    return (rt && rt.round === 1) ? (rt.allyDealt | 0) : null;
  }
  function rowOf(rec) {
    // The recorder's rich row for this fight (same object the corpus
    // carries) — it holds allyFromStart from the call opts, plus the
    // flee-class fields from the shared helper.
    const rows = L2.w4dmgFights.filter(function (r) { return r.vid === vid && r.mid === 'eulogy'; });
    const r = rows[rows.length - 1];
    return r ? Object.assign({}, r, r.fleeClass || {}) : null;
  }

  // (a) PARTYSTART-on shape: allyFromStart=true.
  let onRow = null, onRec = null;
  for (let s = 0; s < 6 && !onRow; s++) {
    stageFighters();
    const before = L2.w4dmgFights.length;
    const rec = expeditionMonster(vid, eulogy, { rng: mulberry32(100 + s), allies: 1, allyVids: [cid], allyFromStart: true });
    const row = rowOf(rec);
    if ((rec.rounds | 0) >= 1 && row && row.allyFromStart === true && allyDealtRound1(rec) > 0) { onRow = row; onRec = rec; }
  }
  check('PARTYSTART-on shape: recorder row allyFromStart=true and the ally deals damage in R1',
    !!onRow, onRow ? ('rounds=' + onRow.rounds + ' outcome=' + onRow.outcome + ' R1allyDealt=' + allyDealtRound1(onRec)) : 'no row in 6 attempts');
  if (onRow) {
    check('on-shape log carries the already-at-the-door line',
      (onRec.log || []).some(function (l) { return l.indexOf('is already at the door') >= 0; }),
      JSON.stringify((onRec.log || []).slice(0, 8)));
    check('on-shape ally dealt damage (allyDealt > 0)',
      (onRec.allyDealt | 0) > 0, 'allyDealt=' + onRec.allyDealt);
    check('on-shape race arithmetic runs on the live row (rtk/rtd/winnable booleans)',
      (function () { const race = fieldAnalyzer.raceOf(onRow); return typeof race.winnable === 'boolean' && race.partyDpr > 0; })(),
      JSON.stringify(fieldAnalyzer.raceOf(onRow)));
    const clsOn = fieldAnalyzer.classifyFlee(onRow);
    check('on-shape row classifies (vKill/mFlee/F1-F8, never OTHER)',
      typeof clsOn === 'string' && clsOn !== 'OTHER' && clsOn.indexOf('OTHER') !== 0,
      clsOn + ' outcome=' + onRow.outcome);
    check('on-shape row: mHpLeft + mDealt reconciles with mHpStart on a fought non-kill',
      onRow.outcome !== 'vKill' ? (onRow.mHpStart === (onRow.mHpLeft | 0) + (onRow.mDealt | 0) && onRow.mHpStart > 0) : true,
      JSON.stringify({ mHpStart: onRow.mHpStart, mHpLeft: onRow.mHpLeft, mDealt: onRow.mDealt, outcome: onRow.outcome }));
    check('on-shape row carries the flee-classification fields (mHpLeft/vHpLeft/fleeHopeless/everWinning/everHopeless/minHpFrac)',
      typeof onRow.mHpLeft === 'number' && typeof onRow.vHpLeft === 'number' &&
      (onRow.fleeHopeless === null || typeof onRow.fleeHopeless === 'boolean') &&
      typeof onRow.everWinning === 'boolean' && typeof onRow.everHopeless === 'boolean' &&
      typeof onRow.minHpFrac === 'number',
      JSON.stringify({ mHpLeft: onRow.mHpLeft, vHpLeft: onRow.vHpLeft, fleeHopeless: onRow.fleeHopeless, everWinning: onRow.everWinning, everHopeless: onRow.everHopeless, minHpFrac: onRow.minHpFrac }));
  }

  // (b) PARTYSTART-off shape: allyFromStart=false.
  let offRow = null, offRec = null;
  for (let s = 0; s < 6 && !offRow; s++) {
    stageFighters();
    const rec = expeditionMonster(vid, eulogy, { rng: mulberry32(200 + s), allies: 1, allyVids: [cid], allyFromStart: false });
    const row = rowOf(rec);
    if ((rec.rounds | 0) >= 1 && row && row.allyFromStart === false && allyDealtRound1(rec) === 0) { offRow = row; offRec = rec; }
  }
  check('PARTYSTART-off shape: recorder row allyFromStart=false and the ally deals no damage in R1',
    !!offRow, offRow ? ('rounds=' + offRow.rounds + ' outcome=' + offRow.outcome + ' R1allyDealt=' + allyDealtRound1(offRec)) : 'no row in 6 attempts');
  if (offRow) {
    check('off-shape log carries NO already-at-the-door line',
      !(offRec.log || []).some(function (l) { return l.indexOf('is already at the door') >= 0; }),
      JSON.stringify((offRec.log || []).slice(0, 8)));
  }

  // ---- §4. Call-site wiring (static) ----
  // ENABLEMENT UPDATE (sim-partystart-enable-b, 2026-11-28): the
  // lever is ON by default since the 1345Z confirm passed ENABLE-GO.
  // The env read is now the '0' OPT-OUT (was the '1' opt-in); the
  // call site is unchanged. This test's §3 staged fights still prove
  // the on/off engine shapes through the explicit opts.
  const agencySrc = fs.readFileSync(path.join(__dirname, '..', 'src', 'js', 'villager-agency.js'), 'utf8');
  check('call site reads PARTYSTART from the env exactly once (the \'0\' opt-out)',
    (agencySrc.match(/process\.env\.PARTYSTART === '0'/g) || []).length === 1,
    'count=' + (agencySrc.match(/process\.env\.PARTYSTART === '0'/g) || []).length);
  check('no stale \'1\' opt-in read remains',
    (agencySrc.match(/process\.env\.PARTYSTART === '1'/g) || []).length === 0);
  check('default is ON (var _partyStart = true)',
    /var _partyStart = true;/.test(agencySrc));
  check('call site passes allyFromStart: (_pinDoor || _partyStart) at the expedition fieldFight call',
    agencySrc.indexOf('allyFromStart: (_pinDoor || _partyStart)') !== -1);
  check('PARTYSTART appears nowhere else in src/js (no second lever, no TB path)',
    (function () {
      let n = 0;
      for (const f of fs.readdirSync(path.join(__dirname, '..', 'src', 'js'))) {
        if (!f.endsWith('.js')) continue;
        const src = fs.readFileSync(path.join(__dirname, '..', 'src', 'js', f), 'utf8');
        n += (src.match(/PARTYSTART/g) || []).length;
      }
      // villager-agency.js only: comment (3) + env read (1) = 4.
      // (Was 3 before the enablement: the enablement comment names
      // the flag once more.) The _partyStart local and the call site
      // use the lowercase local, so they do not match the uppercase
      // flag name.
      return n === 4;
    })(),
    'total PARTYSTART hits in src/js (expect 4, all in villager-agency.js)');

  console.log('\n' + passed + ' passed, ' + failed + ' failed' + (fails.length ? ' — ' + fails.join('; ') : ''));
  if (failed) process.exitCode = 1;
}

main().catch(function (e) { console.error(e.stack); process.exitCode = 1; });
