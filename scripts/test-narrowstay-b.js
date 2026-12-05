// test-narrowstay-b.js — staged proof for arm sim-narrowstay-b
// (prereg evidence/2026-12-05/sim-narrowstay-b-prereg.md §6).
// Encounter-gear fixture: geared scholar WITH party; expedition
// lead in encounter kit (hatchet + hide), tier-3 phase_blade ally,
// ordinary third — average geared party at wave-4 contact, never
// fresh un-geared solo (Steve 2026-11-13). Narrow gate: leader
// margin >=2.0. Staged observable effects: (a) margin>=2 fight —
// FLEESTAY=narrow fires, voiced once, narrowChecks>=fires;
// (b) broad-eligible fight with margin in [1.25,2) — FLEESTAY=1
// fires, FLEESTAY=narrow inert on identical seed+staging;
// (c) inert legs un-geared/wave-3/non-expedition/solo under narrow;
// (d) OFF/off-after-narrow byte-identical outcome+log; unset =
// narrow default since sim-flipconfirm-b (byte-identical to
// explicit narrow).
// Analyzer selftest + inherited test-fleestay-b.js regression.
// Run: node scripts/test-narrowstay-b.js
'use strict';
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

let n = 0;
const eq = (a, b, m) => { assert.strictEqual(a, b, m); n++; };
const ok = (c, m) => { assert(c, m); n++; };

const src = fs.readFileSync(path.join(__dirname, '..', 'src', 'js', 'fieldFights.js'), 'utf8');
ok(/fleeStayNarrow/.test(src) && /narrowChecks/.test(src), 'narrow gate + counters present');
ok(/process\.env\.FLEESTAY === '0'/.test(src) && /process\.env\.FLEESTAY === '1'/.test(src),
  'gate default narrow (flipconfirm): =0 opts out, =1 broad');
ok(/_fstLeaderMargin >= 2\.0/.test(src), 'leader-margin >=2.0 term present');
const drv = fs.readFileSync(path.join(__dirname, 'narrowstay-field-driver-b.js'), 'utf8');
eq((drv.match(/narrowChecks: rec\.fleeStay\.narrowChecks/g) || []).length, 2,
  'driver recorder copies narrowChecks on both ledgers');

// analyzer selftest (conversion fixtures + frozen bars)
execFileSync(process.execPath, [path.join(__dirname, 'analyze-narrowstay-b.js'), '--selftest'],
  { stdio: 'pipe' });
n++;

// driver refusal spot check
let refused = false;
try {
  execFileSync(process.execPath, [path.join(__dirname, 'narrowstay-field-driver-b.js')],
    { stdio: 'pipe', env: { PATH: process.env.PATH } });
} catch (e) {
  refused = e.status === 2 && /NARROWSTAY-B STOP/.test(String(e.stderr));
}
ok(refused, 'driver refuses without substrate env (exit 2, NARROWSTAY-B STOP)');

(async function () {
  process.env.FIGHTALLY2 = '1';
  process.env.TIERSTRIKE = '1';
  process.env.PARTYSTART = '1';
  delete process.env.LEADSHIELD;
  delete process.env.REALARMOR;
  delete process.env.FLEEGUARD;
  delete process.env.FLEESTAY;
  delete process.env.CORPSEGEAR;
  const { loadGame, setupGame, quietLog, mulberry32 } = require('./sim-harness');
  const { Game, loadFails } = await loadGame({ seed: 7, mode: 'narrowstay-b-unit' });
  if (loadFails && loadFails.length) { console.log('FAIL module load: ' + loadFails.join('; ')); process.exitCode = 1; return; }
  await quietLog(async () => { await setupGame(Game); });
  const v = Game.state.village;
  const roster = (v.roster || []).filter(id => id !== Game.villagerId);
  ok(roster.length >= 3, 'need lead + armed ally + third');
  const [lead, ally, third] = roster;
  const herald = (Game.data.monsters || []).find(m => m.id === 'herald');
  const strike = (Game.data.monsters || []).find(m => m.id === 'strike');
  ok(herald && (herald.wave | 0) >= 4, 'wave-4 def staged (herald)');
  ok(strike && (strike.wave | 0) >= 4, 'wave-4 def staged (strike)');

  function stage(opts) {
    opts = opts || {};
    const sch = Game.state.scholar;
    sch.equipped = { melee: { itemId: 'starfall_lance', name: 'Starfall lance' },
      ranged: { itemId: 'crude_bow', name: 'Crude bow' } };
    sch.day = 60;
    const kit = (id, weapon, armor) => {
      const p = Game.getPerson(id);
      p.items = [{ itemId: weapon, units: 1 }, { itemId: armor, units: 1 }];
      p.equipped = { melee: { itemId: weapon }, torso: { itemId: armor } };
      p.stashed = [];
      p.dead = false;
    };
    kit(lead, opts.leadWeapon || 'hatchet', 'hide_armor');
    kit(ally, opts.allyWeapon || 'phase_blade', 'hide_armor');
    kit(third, 'hatchet', 'leather_jacket');
    v.health = v.health || {};
    v.health[lead] = opts.leadHp != null ? opts.leadHp : 100;
    v.health[ally] = 100;
    v.health[third] = 100;
    v.npcAbilities = v.npcAbilities || {};
    for (const id of [lead, ally, third]) v.npcAbilities[id] = [];
    for (const mid of ['herald', 'strike']) {
      try { if (Game.state.villageCounterObs) delete Game.state.villageCounterObs[mid]; } catch (e) {}
      try { if (Game.state.villagerTricks) delete Game.state.villagerTricks[mid]; } catch (e) {}
      try { if (Game.state.monsterCounters) delete Game.state.monsterCounters[mid]; } catch (e) {}
    }
  }
  const allRecs = [];
  function fight(rngSeed, mdef, opts) {
    opts = opts || {};
    const r = Game.fieldFight(lead, mdef || herald, null,
      { awareness: false, rng: mulberry32(rngSeed),
        allies: opts.solo ? 0 : 2, allyVids: opts.solo ? [] : [ally, third],
        allyFromStart: true, expedition: opts.expedition !== false });
    allRecs.push(r);
    return r;
  }
  const stayLines = rec => (rec.log || []).filter(l => String(l).includes('(Stay decision)'));
  const marginOf = rec => {
    const fe = rec.fleeStay.firstEligible;
    if (!fe) return null;
    return fe.leaderMargin === 'Inf' ? Infinity : fe.leaderMargin;
  };

  // ---- (a) narrow fires on geared expedition party (margin>=2) ----
  process.env.FLEESTAY = 'narrow';
  let narrowRec = null, narrowSeed = null;
  for (let rs = 1; rs <= 60 && !narrowRec; rs++) {
    stage();
    const r = fight(rs, herald);
    if (r && (r.fleeStay.fires | 0) >= 1) { narrowRec = r; narrowSeed = rs; }
  }
  ok(narrowRec, 'narrow: stay fires on geared expedition party vs wave-4');
  console.log('  (narrow herald: rngSeed ' + narrowSeed + ', outcome ' + narrowRec.outcome +
    ', fires ' + narrowRec.fleeStay.fires + ', narrowChecks ' + narrowRec.fleeStay.narrowChecks +
    ', eligibleChecks ' + narrowRec.fleeStay.eligibleChecks +
    ', firstMargin ' + marginOf(narrowRec) + ')');
  eq(stayLines(narrowRec).length, 1, 'narrow: voiced exactly once per fight');
  console.log('  voice: ' + stayLines(narrowRec)[0]);
  eq(narrowRec.fleeStay.narrow, true, 'narrow: counter narrow-flag true');
  ok(narrowRec.fleeStay.narrowChecks >= narrowRec.fleeStay.fires,
    'narrow: narrowChecks >= fires');
  ok(narrowRec.fleeStay.eligibleChecks >= narrowRec.fleeStay.narrowChecks,
    'narrow: eligibleChecks >= narrowChecks (broad denominator kept)');
  ok(marginOf(narrowRec) >= 2.0 || narrowRec.fleeStay.narrowChecks > 0,
    'narrow: a margin>=2.0 check staged the fire');

  // ---- (b) broad-eligible margin in [1.25,2): broad fires, narrow inert ----
  // Search staged combos (lead HP is the encounter-realistic wound
  // dial; gear/party/monster fixed) for a fight where broad fires
  // and narrow, on identical seed+staging, does not.
  let band = null;
  for (const leadHp of [100, 80, 65, 55, 45, 35]) {
    for (const mdef of [herald, strike]) {
      for (let rs = 1; rs <= 80 && !band; rs++) {
        process.env.FLEESTAY = '1';
        stage({ leadHp });
        const broad = fight(rs, mdef);
        if (!broad || (broad.fleeStay.fires | 0) < 1) continue;
        const m = marginOf(broad);
        if (!(m >= 1.25 && m < 2.0)) continue;
        process.env.FLEESTAY = 'narrow';
        stage({ leadHp });
        const narrow = fight(rs, mdef);
        if ((narrow.fleeStay.fires | 0) === 0 && narrow.fleeStay.eligibleRow) {
          band = { rs, mdef, leadHp, broad, narrow, margin: m };
        }
      }
      if (band) break;
    }
    if (band) break;
  }
  ok(band, 'band: broad-eligible margin [1.25,2) fight staged (broad fires, narrow inert)');
  if (band) {
    console.log('  (band: ' + band.mdef.id + ' rngSeed ' + band.rs + ' leadHp ' + band.leadHp +
      ' firstMargin ' + band.margin + ' broadFires ' + band.broad.fleeStay.fires +
      ' narrowFires ' + band.narrow.fleeStay.fires +
      ' narrowEligibleChecks ' + band.narrow.fleeStay.eligibleChecks +
      ' narrowChecks ' + band.narrow.fleeStay.narrowChecks + ')');
    ok(band.broad.fleeStay.fires >= 1, 'band: broad FLEESTAY=1 fires');
    eq(band.narrow.fleeStay.fires | 0, 0, 'band: narrow does not fire');
    eq(stayLines(band.narrow).length, 0, 'band: narrow no stay voice');
    eq(band.narrow.fleeStay.eligibleRow, true,
      'band: narrow still counts the broad eligible row (denominator unchanged)');
    eq(band.narrow.fleeStay.narrowChecks | 0, 0,
      'band: no check reached margin>=2.0 in this fight');
  }

  // ---- (d) off / unset / off-after-narrow byte-identical ----
  process.env.FLEESTAY = '0';
  stage();
  const offRec = fight(narrowSeed, herald);
  eq(offRec.fleeStay.fires | 0, 0, 'off: no stay fires');
  eq(stayLines(offRec).length, 0, 'off: no stay voice');
  ok(offRec.fleeStay.eligibleChecks >= 1, 'off: eligibleChecks counted with lever off');
  eq(offRec.fleeStay.narrow, false, 'off: narrow-flag false');
  delete process.env.FLEESTAY;
  stage();
  const unsetRec = fight(narrowSeed, herald);
  eq(unsetRec.fleeStay.narrow, true, 'unset: narrow default (flipconfirm)');
  ok((unsetRec.fleeStay.fires | 0) >= 1, 'unset: narrow stay fires by default');
  process.env.FLEESTAY = 'narrow';
  stage();
  const explicitNarrow = fight(narrowSeed, herald);
  eq(unsetRec.outcome, explicitNarrow.outcome, 'unset: outcome identical to explicit narrow');
  eq(JSON.stringify(unsetRec.log), JSON.stringify(explicitNarrow.log),
    'unset: log byte-identical to explicit narrow');
  process.env.FLEESTAY = 'narrow';
  stage();
  const narrowAgain = fight(narrowSeed, herald);
  ok((narrowAgain.fleeStay.fires | 0) >= 1, 'narrow-again: fires again (deterministic)');
  process.env.FLEESTAY = '0';
  stage();
  const offAfter = fight(narrowSeed, herald);
  eq(offAfter.outcome, offRec.outcome, 'off-after-narrow: outcome identical');
  eq(offAfter.rounds, offRec.rounds, 'off-after-narrow: rounds identical');
  eq(offAfter.vTaken, offRec.vTaken, 'off-after-narrow: taken identical');
  eq(offAfter.mDealt, offRec.mDealt, 'off-after-narrow: dealt identical');
  eq(JSON.stringify(offAfter.log), JSON.stringify(offRec.log),
    'off-after-narrow: log byte-identical');

  // ---- (c) inert legs under narrow ----
  process.env.FLEESTAY = 'narrow';
  for (let rs = 1; rs <= 20; rs++) {
    stage({ allyWeapon: 'hatchet' });
    const r = fight(rs, herald);
    eq(r.fleeStay.fires | 0, 0, 'un-geared seed ' + rs + ': no narrow fires');
  }
  const heraldW3 = Object.assign({}, herald, { wave: 3 });
  for (let rs = 1; rs <= 20; rs++) {
    stage();
    const r = fight(rs, heraldW3);
    eq(r.fleeStay.fires | 0, 0, 'wave3 seed ' + rs + ': no narrow fires');
    eq(r.fleeStay.checks | 0, 0, 'wave3 seed ' + rs + ': checks 0 (out of scope)');
  }
  for (let rs = 1; rs <= 20; rs++) {
    stage();
    const r = fight(rs, herald, { expedition: false });
    eq(r.fleeStay.fires | 0, 0, 'non-expedition seed ' + rs + ': no narrow fires');
    eq(r.fleeStay.checks | 0, 0, 'non-expedition seed ' + rs + ': checks 0');
  }
  for (let rs = 1; rs <= 20; rs++) {
    stage({ leadWeapon: 'phase_blade' });
    const r = fight(rs, herald, { solo: true });
    eq(r.fleeStay.fires | 0, 0, 'solo geared seed ' + rs + ': no narrow fires');
    eq(r.fleeStay.shapeChecks | 0, 0, 'solo geared seed ' + rs + ': shapeChecks 0');
  }

  for (const r of allRecs) {
    const f = r.fleeStay;
    ok(f.checks >= f.shapeChecks && f.shapeChecks >= f.hopelessShapeChecks &&
       f.hopelessShapeChecks >= f.eligibleChecks && f.eligibleChecks >= f.narrowChecks &&
       f.narrowChecks >= (f.narrow ? f.fires : 0) && f.eligibleChecks >= f.fires,
      'derivation: counter nesting (outcome ' + r.outcome + ')');
    eq(f.eligibleRow, f.eligibleChecks > 0, 'derivation: eligibleRow consistent');
    ok(stayLines(r).length <= 1, 'derivation: voice at most once');
    if (f.fires > 0) eq(stayLines(r).length, 1, 'derivation: fire implies one voice line');
  }
  console.log('  (staged fights ' + allRecs.length + ')');
  delete process.env.FLEESTAY;

  // inherited broad proof regression (broad path unchanged)
  const out = execFileSync(process.execPath, [path.join(__dirname, 'test-fleestay-b.js')],
    { stdio: 'pipe', timeout: 600000 }).toString();
  const m = /test-fleestay-b: (\d+) checks PASS/.exec(out);
  ok(!!m, 'inherited test-fleestay-b.js PASS line present');
  console.log('  (inherited broad proof: ' + (m ? m[1] : '?') + ' checks PASS)');
  console.log('test-narrowstay-b: ' + n + ' checks PASS (+ analyzer selftest 23, inherited ' +
    (m ? m[1] : '?') + ')');
})().catch(e => { console.error(e.stack); process.exitCode = 1; });
