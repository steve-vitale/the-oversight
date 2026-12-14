#!/usr/bin/env node
// scripts/test-tierrejudge-b.js — proof test, arm sim-tierrejudge-b
// (16-seed TIERSTRIKE enablement re-judge under the tierconfirm §7
// revised bar; ported copy-not-edit from scripts/test-tierconfirm-b.js. TIERSTRIKE: gear tier scales strike
// damage — a fighter's strike
// rolls lroll([4+wb, 8+wb]) x (1 + 0.5*(tier-1)) where tier is the
// best tier among their equipped weapons; T1 x1.0, T2 x1.5, T3 x2.0,
// T4 x2.5. The fold-in is untouched; un-halving stays a later option.)
//
// Proves the TIERSTRIKE measurement chain:
//   §1. The driver's exports (fleeBranchOf, fleeClassFields, oneRun,
//       installPartydmgRecorder) — the ported winflee instrument.
//   §2. The analyzer's selftests (field race + classification —
//       including the frozen calibration case s112308 d146, rtk 3.63
//       vs rtd 9.9 — plus the K1/D1'/G1 compare: kills-with-floor
//       primary, any-tier median secondary with row floor, deaths
//       hard guardrail under all five definitions incl. the
//       villager+person co-guardrail — run in-process, no sim.
//   §3. LIVE staged wave-4 expedition fights (same fixture shape as
//       the winflee proof: a geared lead + a geared ally, never a
//       fresh un-geared solo scholar), run as SAME-SEED off/on pairs
//       through the same engine path — the tier multiplier draws no
//       RNG, so the identical seed keeps the RNG stream in lockstep
//       and only the damage numbers diverge:
//       (a) lead tier: lead phase_blade (T3, x2.0) + ally machete
//           (T1, x1.0) — R1 lead damage on === 2x off, R1 ally
//           damage identical, rec.gearTier {on, leadTier 3,
//           leadMult 2} recorded on both legs.
//       (b) ally tier: lead machete (T1) + ally hardlight_knife
//           (T2, x1.5) — R1 ally damage on === round(off x 1.5)
//           (±1 for a possible second-strike rounding split),
//           R1 lead damage identical.
//       (c) tier-1 identity: lead machete + ally machete, on vs off
//           same seed — the whole rec is identical modulo
//           rec.gearTier (the flag is off-mode byte-identical by
//           construction; this proves it live at the fight level).
//       (e) default shape: TIERSTRIKE unset — rec.gearTier.on must
//           equal the default the source declares (off pre-flip, on
//           post-flip), and volley damage must match that shape's
//           off/on reference. Off is staged as TIERSTRIKE=0 and on
//           as TIERSTRIKE=1 throughout, so this proof passes
//           identically before and after the enablement flip.
//       (d) volley tier: lead starfall_bow (T3 ranged, x2.0) + arrows
//           — rec.volley.dmg on === 2x off, same seed.
//       Plus the race arithmetic runs on the live rows, the analyzer
//       classifies them, and mHpLeft + mDealt reconciles with
//       mHpStart on a fought non-kill.
//   §4. Call-site wiring (static): src/js/fieldFights.js reads
//       TIERSTRIKE from the env exactly once (the '1' force-on read
//       pre-flip, the '0' opt-out read post-flip — exactly one of
//       the two, matching the declared default); TIERSTRIKE appears
//       nowhere else in src/js (no second lever, no TB path, and
//       NOT in villager-agency.js — arm independence from the
//       sibling enablement arm); the wb fold-in still halves
//       (un-halving is NOT built here).
//
// Usage: node scripts/test-tierrejudge-b.js
// Exit 0 = all checks pass. Exit 1 = a failure (listed).
// Writes NOTHING into the repo; prints PASS/FAIL lines to stdout.
// Harness: shared sim-harness (seeded Math.random BEFORE eval, full
// src/js list in index.html order minus DOM-only files).
'use strict';
const path = require('path');
const fs = require('fs');
const vm = require('vm');
const { loadGame, setupGame, quietLog } = require('./sim-harness');
const fieldDriver = require('./tierrejudge-field-driver-b');
const fieldAnalyzer = require('./analyze-tierrejudge-b');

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
  check('field analyzer selftest green (72 asserts incl. K1-floor/D1-prime/G1-five-definitions compare)', fieldSelf);
  check('analyzer exports meanDpr + medianDpr + compareLegs',
    typeof fieldAnalyzer.meanDpr === 'function' && typeof fieldAnalyzer.medianDpr === 'function' && typeof fieldAnalyzer.compareLegs === 'function' && typeof fieldAnalyzer.anyTierOf === 'function');

  // ---- §3. LIVE staged wave-4 expedition fights ----
  // The diagnosis substrate: guards deliberately UNSET here (the
  // test deletes them from the ambient env so a stray export cannot
  // silently guard the fixture), substrate flags ON, PARTYSTART=1
  // on both shapes (the measurement substrate).
  delete process.env.FLEEGUARD; delete process.env.FLEEREPAIR3; delete process.env.DOORFLEE2;
  delete process.env.FIELDCAPDMG; delete process.env.RAGEFREE; delete process.env.FREESTRIKE;
  delete process.env.PINQUAD; delete process.env.ALLYSLOT3; delete process.env.DMGPIN;
  process.env.BOWOPEN = '1'; process.env.SPEARGATE = '1';
  process.env.VETREENGAGE = '1'; process.env.PARTYSIZE4 = '1';
  process.env.FLEEREPAIR2 = '1'; process.env.FIGHTALLY2 = '1';
  process.env.SENSEEXPED = '1'; process.env.PARTYSTART = '1';

  const { Game, loadFails } = await loadGame({ seed: 7, mode: 'tierrejudge-b-unit' });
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
  globalThis.__tierrejudgeTestGame = Game;
  const expeditionMonster = vm.runInThisContext(
    '(function expeditionMonster(v, m, opts) { return globalThis.__tierrejudgeTestGame.fieldFight(v, m, null, opts); })',
    { filename: path.join(__dirname, '..', 'src', 'js', 'villager-agency.js') });

  function stageFighters(leadWeapon, allyWeapon, leadExtra) {
    resetVillager(Game, p);
    p.items = [{ itemId: leadWeapon, units: 1 }].concat(leadExtra || []);
    Game.villagerGearUp(vid, true);
    stageKit(p, [leadWeapon].concat((leadExtra || []).map(function (e) { return e.itemId; })));
    // Gear-up may refuse an alien weapon it does not know how to
    // hold; the fixture needs it equipped, so pin it directly when
    // the gear-up did not (staging, not engine — the engine's own
    // equip rules are not under test here).
    try {
      const eq = p.equipped || {};
      const meleeId = (eq.melee && (eq.melee.itemId || eq.melee.id)) || (eq.weapon && (eq.weapon.itemId || eq.weapon.id));
      const rangedId = eq.ranged && (eq.ranged.itemId || eq.ranged.id);
      if (meleeId !== leadWeapon && rangedId !== leadWeapon) {
        const isRanged = ['starfall_bow', 'bow', 'crossbow', 'sling', 'phase_sling'].indexOf(leadWeapon) !== -1;
        if (isRanged) p.equipped.ranged = { itemId: leadWeapon };
        else p.equipped.melee = { itemId: leadWeapon };
      }
    } catch (e) {}
    setHealth(Game, vid, 100);
    resetVillager(Game, cp);
    if (allyWeapon) {
      cp.items = [{ itemId: allyWeapon, units: 1 }];
      Game.villagerGearUp(cid, true);
      stageKit(cp, [allyWeapon]);
      try {
        const eq = cp.equipped || {};
        const meleeId = (eq.melee && (eq.melee.itemId || eq.melee.id)) || (eq.weapon && (eq.weapon.itemId || eq.weapon.id));
        if (meleeId !== allyWeapon) cp.equipped.melee = { itemId: allyWeapon };
      } catch (e) {}
    }
    setHealth(Game, cid, 100);
  }
  // R1 damage, name-free: rec.roundTotals[0] is the end-of-round-1
  // cumulative record — mDealt minus allyDealt is the lead's own
  // round-1 damage; allyDealt is the allies' round-1 damage.
  function r1(rec) {
    const rt = (rec.roundTotals || [])[0];
    if (!rt || rt.round !== 1) return null;
    return { mDealt: rt.mDealt | 0, allyDealt: rt.allyDealt | 0, leadDealt: (rt.mDealt | 0) - (rt.allyDealt | 0) };
  }
  function rowOf(rec) {
    // The recorder's rich row for this fight (same object the corpus
    // carries) — it holds gearTier from the engine record, plus the
    // flee-class fields from the shared helper.
    const rows = L2.w4dmgFights.filter(function (r) { return r.vid === vid && r.mid === 'eulogy'; });
    const r = rows[rows.length - 1];
    return r ? Object.assign({}, r, r.fleeClass || {}) : null;
  }
  function runFight(leadWeapon, allyWeapon, tierOn, seed, leadExtra) {
    // tierOn: true -> TIERSTRIKE=1 (force on), false -> TIERSTRIKE=0
    // (force off / opt-out), 'default' -> unset (source-declared
    // default decides). Staging off as '0' keeps this proof valid
    // identically before and after the enablement flip.
    if (tierOn === 'default') delete process.env.TIERSTRIKE;
    else process.env.TIERSTRIKE = tierOn ? '1' : '0';
    stageFighters(leadWeapon, allyWeapon, leadExtra);
    const opts = { rng: mulberry32(seed), allies: allyWeapon ? 1 : 0, allyVids: allyWeapon ? [cid] : [], allyFromStart: true };
    return expeditionMonster(vid, eulogy, opts);
  }

  // (a) LEAD TIER: phase_blade (T3, x2.0) lead + machete (T1) ally.
  let cellA = null;
  const diagA = [];
  for (let s = 0; s < 8 && !cellA; s++) {
    const seed = 100 + s;
    const off = runFight('phase_blade', 'machete', false, seed);
    const on = runFight('phase_blade', 'machete', true, seed);
    const rOff = r1(off), rOn = r1(on);
    diagA.push('seed=' + seed + ' rounds=' + (off.rounds | 0) + '/' + (on.rounds | 0) +
      ' R1lead=' + (rOff && rOff.leadDealt) + '/' + (rOn && rOn.leadDealt) +
      ' R1ally=' + (rOff && rOff.allyDealt) + '/' + (rOn && rOn.allyDealt));
    if ((off.rounds | 0) >= 1 && (on.rounds | 0) >= 1 && rOff && rOn &&
      rOff.leadDealt > 0 && rOn.leadDealt === 2 * rOff.leadDealt &&
      rOn.allyDealt === rOff.allyDealt) cellA = { off: off, on: on, seed: seed };
  }
  check('lead tier (T3 phase_blade): R1 lead damage on === 2x off, R1 ally damage identical, same seed',
    !!cellA, diagA.join(' | '));
  if (cellA) {
    check('lead-tier off leg records gearTier {on:false, leadTier 3, leadMult 2}',
      cellA.off.gearTier && cellA.off.gearTier.on === false && cellA.off.gearTier.leadTier === 3 && cellA.off.gearTier.leadMult === 2,
      JSON.stringify(cellA.off.gearTier));
    check('lead-tier on leg records gearTier {on:true, leadTier 3, leadMult 2}',
      cellA.on.gearTier && cellA.on.gearTier.on === true && cellA.on.gearTier.leadTier === 3 && cellA.on.gearTier.leadMult === 2,
      JSON.stringify(cellA.on.gearTier));
    check('lead-tier on-shape log names the tier multiplier on the lead strike',
      (cellA.on.log || []).some(function (l) { return l.indexOf('(tier x2.0)') >= 0; }),
      JSON.stringify((cellA.on.log || []).slice(0, 6)));
    const onRow = rowOf(cellA.on);
    check('lead-tier on-shape rich row carries gearTier {on:true}',
      !!onRow && onRow.gearTier && onRow.gearTier.on === true,
      JSON.stringify(onRow && onRow.gearTier));
    if (onRow) {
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
    }
  }

  // (b) ALLY TIER: machete (T1) lead + hardlight_knife (T2, x1.5) ally.
  let cellB = null;
  const diagB = [];
  for (let s = 0; s < 8 && !cellB; s++) {
    const seed = 200 + s;
    const off = runFight('machete', 'hardlight_knife', false, seed);
    const on = runFight('machete', 'hardlight_knife', true, seed);
    const rOff = r1(off), rOn = r1(on);
    diagB.push('seed=' + seed + ' R1lead=' + (rOff && rOff.leadDealt) + '/' + (rOn && rOn.leadDealt) +
      ' R1ally=' + (rOff && rOff.allyDealt) + '/' + (rOn && rOn.allyDealt));
    if ((off.rounds | 0) >= 1 && (on.rounds | 0) >= 1 && rOff && rOn &&
      rOff.allyDealt > 0 && rOn.leadDealt === rOff.leadDealt &&
      Math.abs(rOn.allyDealt - Math.round(rOff.allyDealt * 1.5)) <= 1 && rOn.allyDealt > rOff.allyDealt) cellB = { off: off, on: on, seed: seed };
  }
  check('ally tier (T2 hardlight_knife): R1 ally damage on ~= round(off x 1.5), R1 lead damage identical, same seed',
    !!cellB, diagB.join(' | '));

  // (c) TIER-1 IDENTITY: machete lead + machete ally, on vs off same
  // seed — the whole rec is identical modulo rec.gearTier.
  let cellC = null;
  const diagC = [];
  for (let s = 0; s < 8 && !cellC; s++) {
    const seed = 300 + s;
    const off = runFight('machete', 'machete', false, seed);
    const on = runFight('machete', 'machete', true, seed);
    const strip = function (rec) { const c = JSON.parse(JSON.stringify(rec)); delete c.gearTier; return c; };
    let same = false, firstDiff = null;
    try { same = JSON.stringify(strip(off)) === JSON.stringify(strip(on)); } catch (e) { firstDiff = String(e.message); }
    if (!same && !firstDiff) {
      const a = strip(off), b = strip(on);
      for (const k of Object.keys(a)) { if (JSON.stringify(a[k]) !== JSON.stringify(b[k])) { firstDiff = k; break; } }
      if (!firstDiff) { for (const k of Object.keys(b)) { if (!(k in a)) { firstDiff = k; break; } } }
    }
    diagC.push('seed=' + seed + ' rounds=' + (off.rounds | 0) + '/' + (on.rounds | 0) + ' same=' + same + (firstDiff ? ' diff=' + firstDiff : ''));
    if ((off.rounds | 0) >= 1 && same) cellC = { off: off, on: on, seed: seed };
  }
  check('tier-1 identity: T1-gear fight rec identical on vs off modulo rec.gearTier, same seed',
    !!cellC, diagC.join(' | '));

  // (d) VOLLEY TIER: starfall_bow (T3 ranged, x2.0) lead + arrows.
  let cellD = null;
  const diagD = [];
  for (let s = 0; s < 8 && !cellD; s++) {
    const seed = 400 + s;
    const off = runFight('starfall_bow', null, false, seed, [{ itemId: 'arrow', units: 10 }]);
    const on = runFight('starfall_bow', null, true, seed, [{ itemId: 'arrow', units: 10 }]);
    const vOff = off.volley && off.volley.dmg, vOn = on.volley && on.volley.dmg;
    diagD.push('seed=' + seed + ' volley=' + vOff + '/' + vOn);
    if (vOff != null && vOff > 0 && vOn === 2 * vOff) cellD = { off: off, on: on, seed: seed };
  }
  check('volley tier (T3 starfall_bow): volley damage on === 2x off, same seed',
    !!cellD, diagD.join(' | '));

  // (e) DEFAULT SHAPE: TIERSTRIKE unset must follow the source-
  // declared default (off pre-flip, on post-flip). Staged on the
  // volley shape (starfall_bow T3 + arrows — the opening volley
  // fires regardless of melee state the earlier cells leave
  // behind): volley damage under the default must equal the
  // matching forced shape's volley on the same seed, and
  // rec.gearTier.on must equal the declared default.
  const fightsSrcEarly = fs.readFileSync(path.join(__dirname, '..', 'src', 'js', 'fieldFights.js'), 'utf8');
  const defaultOn = /var tierStrikeOn = true/.test(fightsSrcEarly);
  let cellE = null;
  const diagE = [];
  for (let s = 0; s < 8 && !cellE; s++) {
    const seed = 400 + s;
    const off = runFight('starfall_bow', null, false, seed, [{ itemId: 'arrow', units: 10 }]);
    const on = runFight('starfall_bow', null, true, seed, [{ itemId: 'arrow', units: 10 }]);
    const dflt = runFight('starfall_bow', null, 'default', seed, [{ itemId: 'arrow', units: 10 }]);
    const vOff = off.volley && off.volley.dmg, vOn = on.volley && on.volley.dmg, vD = dflt.volley && dflt.volley.dmg;
    diagE.push('seed=' + seed + ' defaultOn=' + defaultOn + ' gearTier.on=' + (dflt.gearTier && dflt.gearTier.on) +
      ' volley off/on/default=' + vOff + '/' + vOn + '/' + vD);
    if (vOff != null && vOff > 0 && vOn === 2 * vOff &&
      dflt.gearTier && dflt.gearTier.on === defaultOn &&
      vD === (defaultOn ? vOn : vOff)) cellE = { dflt: dflt, seed: seed };
  }
  check('default shape: TIERSTRIKE unset follows the source-declared default (on=' + defaultOn + '), volley damage matches that shape',
    !!cellE, diagE.join(' | '));

  // ---- §4. Call-site wiring (static) ----
  const fightsSrc = fs.readFileSync(path.join(__dirname, '..', 'src', 'js', 'fieldFights.js'), 'utf8');
  const envOnReads = (fightsSrc.match(/process\.env\.TIERSTRIKE === '1'/g) || []).length;
  const envOffReads = (fightsSrc.match(/process\.env\.TIERSTRIKE === '0'/g) || []).length;
  check('engine reads TIERSTRIKE from the env exactly once, matching the declared default (pre-flip: one \'1\' force-on read; post-flip: one \'0\' opt-out read)',
    envOnReads + envOffReads === 1 && (defaultOn ? envOffReads === 1 : envOnReads === 1),
    'onReads=' + envOnReads + ' offReads=' + envOffReads + ' defaultOn=' + defaultOn);
  check('TIERSTRIKE appears nowhere else in src/js (no second lever, no TB path, not in villager-agency.js)',
    (function () {
      let n = 0, files = [];
      for (const f of fs.readdirSync(path.join(__dirname, '..', 'src', 'js'))) {
        if (!f.endsWith('.js')) continue;
        const src = fs.readFileSync(path.join(__dirname, '..', 'src', 'js', f), 'utf8');
        const hits = (src.match(/TIERSTRIKE/g) || []).length;
        if (hits) files.push(f + ':' + hits);
        n += hits;
      }
      // fieldFights.js only (12 comment mentions + 1 env read = 13
      // pre-flip; the enablement comment may add mentions post-flip,
      // so the binding checks are single-file + the env-read count
      // above, with a floor here against a second lever appearing).
      return n >= 13 && files.length === 1 && files[0].indexOf('fieldFights.js') === 0;
    })(),
    'total TIERSTRIKE hits in src/js (expect >=13, all in fieldFights.js)');
  check('the wb fold-in still halves (un-halving is NOT built here)',
    fightsSrc.indexOf('wb = Math.round(((S.equipment.weaponBonusOf(vp, this.data.items, \'melee\') || 0) +') !== -1 &&
    fightsSrc.indexOf('(S.equipment.weaponBonusOf(vp, this.data.items, \'ranged\') || 0)) / 2);') !== -1);

  console.log('\n' + passed + ' passed, ' + failed + ' failed' + (fails.length ? ' — ' + fails.join('; ') : ''));
  if (failed) process.exitCode = 1;
}

main().catch(function (e) { console.error(e.stack); process.exitCode = 1; });
