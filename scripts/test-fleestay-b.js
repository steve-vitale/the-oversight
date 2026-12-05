// test-fleestay-b.js — staged proof for arm sim-fleestay-b
// (geared-party stay decision; prereg
// evidence/2026-12-05/sim-fleestay-b-prereg.md).
// Encounter-gear fixture: geared scholar WITH party; expedition
// lead in encounter kit (hatchet + hide), tier-3 phase_blade ally,
// ordinary third — average geared party at wave-4 contact, never
// fresh un-geared solo (Steve 2026-11-13). Wave-4 monsters
// (herald/strike), seeded rng per fight.
// On (expedition wave-4 geared): stay fires, voiced once, counters
// agree, race inputs recorded. Inert: un-geared party, wave-3,
// non-expedition, solo geared. Off/off-after-on byte-identical
// outcome+log; unset = narrow default since sim-flipconfirm-b
// (byte-identical to explicit narrow; broad =1 unchanged).
// Analyzer fixtures included.
// Run: node scripts/test-fleestay-b.js
'use strict';
const assert = require('assert');
const fs = require('fs');
const path = require('path');

let n = 0;
const eq = (a, b, m) => { assert.strictEqual(a, b, m); n++; };
const ok = (c, m) => { assert(c, m); n++; };

const src = fs.readFileSync(path.join(__dirname, '..', 'src', 'js', 'fieldFights.js'), 'utf8');
ok(/FLEESTAY/.test(src) && /fleeStayOn/.test(src), 'FLEESTAY gate present in fieldFights.js');
ok(/eligibleChecks/.test(src) && /hopelessShapeChecks/.test(src), 'denominator counters present');
ok(/process\.env\.FLEESTAY === '0'/.test(src) && /process\.env\.FLEESTAY === '1'/.test(src),
  'gate default narrow (flipconfirm): =0 opts out, =1 broad');
const agency = fs.readFileSync(path.join(__dirname, '..', 'src', 'js', 'villager-agency.js'), 'utf8');
ok(/expedition: true/.test(agency), 'expedition tag passed by expeditionMonster');

// ---- analyzer verdict fixtures ----
const { judge, judgePilot, winnableFixed } = require('./analyze-fleestay-b');
const scope = o => Object.assign({ rows: 0, checks: 0, shapeChecks: 0, hopelessShapeChecks: 0,
  eligibleChecks: 0, eligibleRows: 0, fires: 0, fireRows: 0, voiced: 0 }, o || {});
const scopes = fires => ({ all: scope({ fires }), expW4: scope({ fires, eligibleRows: 6 }),
  waveLt4: scope(), nonExpW4: scope() });
const leg = o => Object.assign({ n: 40, anyTierSeedCount: 25, kills: 40, killSeedCount: 20,
  villagesLost: 20, vpDeathsPer100d: 9.8, leadDeaths: 6, allyDowns: 10,
  national: 0, wins: 0, wave5: 18, medianSurvivalDays: 150, winnableFixed: 10,
  scopes: scopes(0) }, o);
eq(judge(leg({}), leg({ kills: 43, winnableFixed: 5, scopes: scopes(8) })).verdict, 'GO',
  'analyzer: pooled bars pass = GO');
eq(judge(leg({}), leg({ kills: 40, winnableFixed: 5, scopes: scopes(8) })).verdict, 'NO-GO',
  'analyzer: kills flat = NO-GO');
eq(judge(leg({ winnableFixed: 5 }), leg({ kills: 43, winnableFixed: 1, scopes: scopes(8) })).verdict,
  'INSUFFICIENT-DATA', 'analyzer: before winnable <6 = insufficient');
eq(judgePilot(leg({ n: 24, kills: 20, winnableFixed: 6, leadDeaths: 3, villagesLost: 9 }),
  leg({ n: 24, kills: 21, winnableFixed: 3, leadDeaths: 4, villagesLost: 11, scopes: scopes(4) })).verdict,
  'PILOT-GO', 'analyzer: pilot pass');
eq(winnableFixed({ outcome: 'vFlee', rounds: 5, mDealt: 500, vTaken: 50, mHpLeft: 100,
  vHpLeft: 60, fleeBranch: 'hopeless' }), true, 'analyzer: winnableFixed genuine');

(async function () {
  process.env.FIGHTALLY2 = '1';
  process.env.TIERSTRIKE = '1';
  process.env.PARTYSTART = '1';
  delete process.env.LEADSHIELD;
  delete process.env.REALARMOR;
  delete process.env.FLEEGUARD;
  delete process.env.FLEESTAY;
  const { loadGame, setupGame, quietLog, mulberry32 } = require('./sim-harness');
  const { Game, loadFails } = await loadGame({ seed: 7, mode: 'fleestay-b-unit' });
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

  // ---- On: stay fires on geared expedition party ----
  process.env.FLEESTAY = '1';
  let onRec = null, usedSeed = null;
  for (let rs = 1; rs <= 40 && !onRec; rs++) {
    stage();
    const r = fight(rs, herald);
    if (r && (r.fleeStay.fires | 0) >= 1) { onRec = r; usedSeed = rs; }
  }
  ok(onRec, 'on: stay fires on geared expedition party vs wave-4');
  console.log('  (staged herald fight: rngSeed ' + usedSeed + ', outcome ' + onRec.outcome +
    ', rounds ' + onRec.rounds + ', fires ' + onRec.fleeStay.fires +
    ', firstEligible ' + JSON.stringify(onRec.fleeStay.firstEligible) + ')');
  eq(stayLines(onRec).length, 1, 'on: voiced exactly once per fight');
  console.log('  voice: ' + stayLines(onRec)[0]);
  ok(onRec.fleeStay.checks >= onRec.fleeStay.shapeChecks, 'on: checks >= shapeChecks');
  ok(onRec.fleeStay.shapeChecks >= onRec.fleeStay.hopelessShapeChecks, 'on: shape >= hopelessShape');
  ok(onRec.fleeStay.hopelessShapeChecks >= onRec.fleeStay.eligibleChecks, 'on: hopelessShape >= eligible');
  eq(onRec.fleeStay.eligibleChecks, onRec.fleeStay.fires, 'on: every eligible check fires');
  eq(onRec.fleeStay.eligibleRow, true, 'on: eligibleRow set');
  ok(onRec.fleeStay.firstEligible && onRec.fleeStay.firstEligible.rtkReal <= 6,
    'on: firstEligible rtkReal within margin');
  ok(onRec.fleeStay.firstEligible.maxTierMult > 1, 'on: tier>1 in party at eligibility');
  ok(onRec.fleeStay.firstEligible.partyLive >= 2, 'on: party>=2 at eligibility');
  eq(onRec.fleeStay.on, true, 'on: counter on-flag true');

  // Strike conversion sample: fires exist on a second wave-4 def.
  let strikeFires = 0;
  for (let rs = 1; rs <= 40; rs++) { stage(); strikeFires += fight(rs, strike).fleeStay.fires; }
  ok(strikeFires > 0, 'on: stay fires vs strike too (' + strikeFires + ' over 40 seeds)');

  // ---- Off, same rng seed: inert, denominator still counted ----
  process.env.FLEESTAY = '0';
  stage();
  const offRec = fight(usedSeed, herald);
  eq(offRec.fleeStay.fires | 0, 0, 'off: no stay fires');
  eq(stayLines(offRec).length, 0, 'off: no stay voice');
  ok(offRec.fleeStay.eligibleChecks >= 1,
    'off: eligibleChecks counted with lever off (' + offRec.fleeStay.eligibleChecks + ')');
  eq(offRec.fleeStay.on, false, 'off: counter on-flag false');

  // ---- Unset: narrow default, byte-identical to explicit narrow ----
  delete process.env.FLEESTAY;
  stage();
  const unsetRec = fight(usedSeed, herald);
  eq(unsetRec.fleeStay.on, true, 'unset: stay on by default (flipconfirm)');
  eq(unsetRec.fleeStay.narrow, true, 'unset: narrow by default, not broad');
  process.env.FLEESTAY = 'narrow';
  stage();
  const explicitNarrow = fight(usedSeed, herald);
  eq(unsetRec.outcome, explicitNarrow.outcome, 'unset: outcome identical to explicit narrow');
  eq(JSON.stringify(unsetRec.log), JSON.stringify(explicitNarrow.log),
    'unset: log byte-identical to explicit narrow');

  // ---- Off-after-on: byte-identical to off ----
  process.env.FLEESTAY = '1';
  stage();
  const onAgain = fight(usedSeed, herald);
  ok((onAgain.fleeStay.fires | 0) >= 1, 'on-again: fires again (deterministic)');
  process.env.FLEESTAY = '0';
  stage();
  const offAfterOn = fight(usedSeed, herald);
  eq(offAfterOn.outcome, offRec.outcome, 'off-after-on: outcome identical');
  eq(offAfterOn.rounds, offRec.rounds, 'off-after-on: rounds identical');
  eq(offAfterOn.vTaken, offRec.vTaken, 'off-after-on: taken identical');
  eq(offAfterOn.mDealt, offRec.mDealt, 'off-after-on: dealt identical');
  eq(JSON.stringify(offAfterOn.log), JSON.stringify(offRec.log), 'off-after-on: log byte-identical');

  // ---- Inert: un-geared party (all tier-1) ----
  process.env.FLEESTAY = '1';
  let ungearedShape = 0;
  for (let rs = 1; rs <= 20; rs++) {
    stage({ allyWeapon: 'hatchet' });
    const r = fight(rs, herald);
    eq(r.fleeStay.fires | 0, 0, 'un-geared seed ' + rs + ': no stay fires');
    eq(stayLines(r).length, 0, 'un-geared seed ' + rs + ': no stay voice');
    ungearedShape += r.fleeStay.shapeChecks;
  }
  eq(ungearedShape, 0, 'un-geared: shapeChecks 0 (tier gate refuses, checks still counted)');

  // ---- Inert: wave-3 (same def, wave lowered) + real wave-3 ----
  const heraldW3 = Object.assign({}, herald, { wave: 3 });
  for (let rs = 1; rs <= 20; rs++) {
    stage();
    const r = fight(rs, heraldW3);
    eq(r.fleeStay.fires | 0, 0, 'wave3 seed ' + rs + ': no stay fires');
    eq(r.fleeStay.checks | 0, 0, 'wave3 seed ' + rs + ': checks 0 (out of scope)');
  }
  stage();
  const w3On = fight(usedSeed, heraldW3);
  process.env.FLEESTAY = '0';
  stage();
  const w3Off = fight(usedSeed, heraldW3);
  eq(w3On.outcome, w3Off.outcome, 'wave3 on-vs-off: outcome identical');
  eq(JSON.stringify(w3On.log), JSON.stringify(w3Off.log), 'wave3 on-vs-off: log byte-identical');
  const gavel = (Game.data.monsters || []).find(m => m.id === 'gavel');
  ok(gavel && (gavel.wave | 0) === 3, 'wave-3 def staged (gavel)');
  process.env.FLEESTAY = '1';
  for (let rs = 1; rs <= 10; rs++) {
    stage();
    const r = fight(rs, gavel);
    eq(r.fleeStay.fires | 0, 0, 'gavel seed ' + rs + ': no stay fires');
  }

  // ---- Inert: non-expedition origin ----
  for (let rs = 1; rs <= 20; rs++) {
    stage();
    const r = fight(rs, herald, { expedition: false });
    eq(r.fleeStay.fires | 0, 0, 'non-expedition seed ' + rs + ': no stay fires');
    eq(r.fleeStay.checks | 0, 0, 'non-expedition seed ' + rs + ': checks 0');
    eq(stayLines(r).length, 0, 'non-expedition seed ' + rs + ': no voice');
  }
  stage();
  const neOn = fight(usedSeed, herald, { expedition: false });
  process.env.FLEESTAY = '0';
  stage();
  const neOff = fight(usedSeed, herald, { expedition: false });
  eq(JSON.stringify(neOn.log), JSON.stringify(neOff.log), 'non-expedition on-vs-off: log byte-identical');
  process.env.FLEESTAY = '1';

  // ---- Inert: solo geared lead ----
  for (let rs = 1; rs <= 20; rs++) {
    stage({ leadWeapon: 'phase_blade' });
    const r = fight(rs, herald, { solo: true });
    eq(r.fleeStay.fires | 0, 0, 'solo geared seed ' + rs + ': no stay fires');
    eq(r.fleeStay.shapeChecks | 0, 0, 'solo geared seed ' + rs + ': shapeChecks 0');
  }

  // Counter derivation consistency on every staged fight.
  for (const r of allRecs) {
    const f = r.fleeStay;
    ok(f.checks >= f.shapeChecks && f.shapeChecks >= f.hopelessShapeChecks &&
       f.hopelessShapeChecks >= f.eligibleChecks && f.eligibleChecks >= f.fires,
      'derivation: counter nesting (outcome ' + r.outcome + ')');
    eq(f.eligibleRow, f.eligibleChecks > 0, 'derivation: eligibleRow consistent');
    ok(stayLines(r).length <= 1, 'derivation: voice at most once');
    if (f.fires > 0) eq(stayLines(r).length, 1, 'derivation: fire implies one voice line');
  }
  console.log('  (staged fights ' + allRecs.length + ')');
  delete process.env.FLEESTAY;
  console.log('test-fleestay-b: ' + n + ' checks PASS');
})().catch(e => { console.error(e.stack); process.exitCode = 1; });
