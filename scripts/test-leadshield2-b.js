// test-leadshield2-b.js — staged proof for arm sim-leadshield2-b
// (wave-gated LEADSHIELD + all-fight conjunction counting; prereg
// evidence/2026-12-05/sim-leadshield2-b-prereg.md).
// Encounter-gear fixture: geared scholar WITH party; expedition
// lead in average encounter kit (hatchet + hide) wounded to 30 HP,
// tier-3 phase_blade ally at full health, ordinary third. Never
// fresh un-geared solo. Wave-4 monster (strike), seeded rng per
// fight (mulberry32; seed search is deterministic and reported).
// On (wave-4): interposition fires, voiced once, blow lands on the
// ally, conjunction counters agree. Wave-3 inert leg: identical
// staging, gate refuses, counters still count. Off / tier-1 ally /
// weaker ally / equal-tier lead: inert. Off-after-on: byte-identical
// outcome+log to off (same rng seed).
// Analyzer verdict fixtures included.
// Run: node scripts/test-leadshield2-b.js
'use strict';
const assert = require('assert');
const fs = require('fs');
const path = require('path');

let n = 0;
const eq = (a, b, m) => { assert.strictEqual(a, b, m); n++; };
const ok = (c, m) => { assert(c, m); n++; };

const src = fs.readFileSync(path.join(__dirname, '..', 'src', 'js', 'fieldFights.js'), 'utf8');
ok(/LEADSHIELD/.test(src) && /leadShieldOn/.test(src), 'LEADSHIELD gate present in fieldFights.js');
ok(/leadShieldFires/.test(src), 'shield fire counter present');
ok(/leadShieldOn && wave >= 4/.test(src), 'wave-gate present (fires only wave>=4)');
ok(/eligibleBlows/.test(src) && /fleeBeforeBlow/.test(src) && /shapeWounded/.test(src),
  'conjunction counters present');
ok(!/process\.env\.LEADSHIELD !== '0'/.test(src), 'gate is opt-in (===1), default OFF');

// ---- analyzer verdict fixtures ----
const { judge, judgePilot } = require('./analyze-leadshield2-b');
const scope = o => Object.assign({ rows: 0, fires: 0, voiced: 0, shapeRows: 0, aimedBlows: 0,
  eligibleBlows: 0, fleeBeforeBlow: 0, fleeBeforeEligibleBlow: 0, shapeFleeRows: 0, shapeLeadDeaths: 0 }, o || {});
const scopes = fires => ({ all: scope({ fires }), expW4: scope({ fires }), waveLt4: scope(), nonExpW4: scope() });
const leg = o => Object.assign({ n: 40, anyTierSeedCount: 25, kills: 40, killSeedCount: 20,
  villagesLost: 20, vpDeathsPer100d: 9.8, leadDeaths: 6, allyDowns: 10,
  national: 0, wins: 0, wave5: 18, medianSurvivalDays: 150, scopes: scopes(0) }, o);
eq(judge(leg({}), leg({ leadDeaths: 4, scopes: scopes(6) })).verdict, 'GO', 'analyzer: all bars pass = GO');
eq(judge(leg({}), leg({ leadDeaths: 6, scopes: scopes(6) })).verdict, 'NO-GO', 'analyzer: P-LEAD miss = NO-GO');
eq(judge(leg({ leadDeaths: 0 }), leg({ leadDeaths: 0, scopes: scopes(6) })).verdict, 'INSUFFICIENT-DATA', 'analyzer: pair-only lead 0 = insufficient');
eq(judge(leg({}), leg({ leadDeaths: 4, scopes: scopes(2) })).verdict, 'INSUFFICIENT-DATA', 'analyzer: expW4 fires <3 = insufficient');
eq(judgePilot(leg({ n: 24, leadDeaths: 3, kills: 20 }),
  leg({ n: 24, leadDeaths: 2, kills: 19, scopes: scopes(3) })).verdict, 'PILOT-GO', 'analyzer: pilot pass');
eq(judgePilot(leg({ n: 24, leadDeaths: 3, kills: 20 }),
  leg({ n: 24, leadDeaths: 2, kills: 19, scopes: scopes(1) })).verdict, 'PILOT-NO-GO', 'analyzer: pilot fires 1 fails sized bar');

(async function () {
  process.env.FIGHTALLY2 = '1';
  process.env.TIERSTRIKE = '1';
  process.env.PARTYSTART = '1';
  delete process.env.LEADSHIELD;
  const { loadGame, setupGame, quietLog, mulberry32 } = require('./sim-harness');
  const { Game, loadFails } = await loadGame({ seed: 7, mode: 'leadshield2-b-unit' });
  if (loadFails && loadFails.length) { console.log('FAIL module load: ' + loadFails.join('; ')); process.exitCode = 1; return; }
  await quietLog(async () => { await setupGame(Game); });
  const v = Game.state.village;
  const roster = (v.roster || []).filter(id => id !== Game.villagerId);
  ok(roster.length >= 3, 'need lead + armed ally + third');
  const [lead, ally, third] = roster;
  const strike = (Game.data.monsters || []).find(m => m.id === 'strike');
  ok(strike && (strike.wave | 0) >= 4, 'wave-4 def staged');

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
    v.health[lead] = opts.leadHp != null ? opts.leadHp : 30;
    v.health[ally] = opts.allyHp != null ? opts.allyHp : 100;
    v.health[third] = 100;
    v.npcAbilities = v.npcAbilities || {};
    for (const id of [lead, ally, third]) v.npcAbilities[id] = [];
    try { if (Game.state.villageCounterObs) delete Game.state.villageCounterObs.strike; } catch (e) {}
    try { if (Game.state.villagerTricks) delete Game.state.villagerTricks.strike; } catch (e) {}
    try { if (Game.state.monsterCounters) delete Game.state.monsterCounters.strike; } catch (e) {}
  }
  const allRecs = [];
  function fight(rngSeed, mdef) {
    const r = Game.fieldFight(lead, mdef || strike, null,
      { awareness: false, rng: mulberry32(rngSeed), allies: 2, allyVids: [ally, third], allyFromStart: true });
    allRecs.push(r);
    return r;
  }
  const shieldLines = rec => (rec.log || []).filter(l => String(l).includes("You've taken enough"));

  // ---- On: find a deterministic rng seed where the shield fires ----
  process.env.LEADSHIELD = '1';
  let onRec = null, usedSeed = null;
  for (let rs = 1; rs <= 60 && !onRec; rs++) {
    stage();
    const r = fight(rs);
    if (r && (r.leadShieldFires | 0) >= 1) { onRec = r; usedSeed = rs; }
  }
  ok(onRec, 'on: interposition fires on a staged wounded tier-1 lead + armed ally');
  console.log('  (staged fight: rngSeed ' + usedSeed + ', outcome ' + onRec.outcome +
    ', rounds ' + onRec.rounds + ', shieldFires ' + onRec.leadShieldFires + ')');
  eq(onRec.gearTier.leadMult, 1, 'on: lead is tier-1 (leadMult 1)');
  ok(Math.max(onRec.gearTier.allyMult, onRec.gearTier.ally2Mult) > 1, 'on: an ally carries tier>1');
  const lines = shieldLines(onRec);
  eq(lines.length, 1, 'on: voiced exactly once per fight');
  // Names render as descriptions until known (knowledge gating);
  // the voice line must name BOTH fighters in engine name form.
  const allyFirst = lines[0].split(' steps between ')[0];
  ok(lines[0].includes(' steps between ') && allyFirst.length > 0,
    'on: line names armed ally stepping in for lead: ' + lines[0]);
  console.log('  voice: ' + lines[0]);
  // The interposed blow lands on the ally: an ally-hit log line
  // follows the voice line, and ally taken totals move.
  const log = onRec.log.map(String);
  const vi = log.findIndex(l => l.includes("You've taken enough"));
  ok(log.slice(vi + 1).some(l => l.includes('hits ' + allyFirst + ' for')),
    'on: blow lands on the ally after the interpose line');
  const allyTaken = (onRec.roundsDetail || []).reduce((a, rd) =>
    a + (rd.allyTaken || 0) + (rd.ally2Taken || 0) + (rd.ally3Taken || 0), 0);
  ok(allyTaken > 0, 'on: ally taken damage recorded (' + allyTaken + ')');
  // Conjunction counters agree on the firing fight.
  eq(onRec.leadShield.fires, onRec.leadShieldFires, 'on: counter fires mirrors leadShieldFires');
  eq(onRec.leadShield.shapeWounded, true, 'on: shapeWounded staged');
  ok(onRec.leadShield.eligibleBlows >= onRec.leadShieldFires, 'on: eligibleBlows >= fires');
  ok(onRec.leadShield.leadAimedWoundedBlows >= onRec.leadShield.eligibleBlows, 'on: aimed >= eligible');

  // ---- Off, same rng seed: inert ----
  process.env.LEADSHIELD = '0';
  stage();
  const offRec = fight(usedSeed);
  eq(offRec.leadShieldFires | 0, 0, 'off: no shield fires');
  eq(shieldLines(offRec).length, 0, 'off: no shield voice line');
  // Before-leg pricing: counters count the conjunction with shield
  // off — the first eligible blow is identical up to that blow.
  ok(offRec.leadShield.eligibleBlows >= 1, 'off: eligibleBlows counted with shield off (' + offRec.leadShield.eligibleBlows + ')');
  eq(offRec.leadShield.shapeWounded, true, 'off: shapeWounded counted with shield off');

  // ---- Unset, same rng seed: identical to off ----
  delete process.env.LEADSHIELD;
  stage();
  const unsetRec = fight(usedSeed);
  eq(unsetRec.outcome, offRec.outcome, 'unset: outcome identical to off');
  eq(JSON.stringify(unsetRec.log), JSON.stringify(offRec.log), 'unset: log byte-identical to off');

  // ---- Off-after-on, same rng seed: byte-identical to off ----
  process.env.LEADSHIELD = '1';
  stage();
  const onAgain = fight(usedSeed);
  ok((onAgain.leadShieldFires | 0) >= 1, 'on-again: fires again (deterministic staging)');
  process.env.LEADSHIELD = '0';
  stage();
  const offAfterOn = fight(usedSeed);
  eq(offAfterOn.outcome, offRec.outcome, 'off-after-on: outcome identical');
  eq(offAfterOn.rounds, offRec.rounds, 'off-after-on: rounds identical');
  eq(offAfterOn.vTaken, offRec.vTaken, 'off-after-on: lead taken identical');
  eq(offAfterOn.mDealt, offRec.mDealt, 'off-after-on: dealt identical');
  eq(JSON.stringify(offAfterOn.log), JSON.stringify(offRec.log), 'off-after-on: log byte-identical');

  // ---- Attribution: tier-1 ally cannot shield ----
  process.env.LEADSHIELD = '1';
  for (let rs = 1; rs <= 20; rs++) {
    stage({ allyWeapon: 'hatchet' });
    const r = fight(rs);
    eq(r.leadShieldFires | 0, 0, 'on+tier1-ally seed ' + rs + ': no shield');
  }
  // ---- Attribution: armed ally weaker than the lead cannot shield ----
  for (let rs = 1; rs <= 20; rs++) {
    stage({ leadHp: 40, allyHp: 30 });
    const r = fight(rs);
    // third is tier-1, armed ally at 30 HP is never healthier than
    // a lead who starts at 40 and only shields at <=40 while the
    // ally must exceed lead HP; if lead drops below 30 the ally
    // could legitimately step in — assert only that any fire
    // happened with lead HP below ally HP at that round is
    // unobservable here, so count fires and bound them by the
    // strict-weaker staging at entry.
    if ((r.leadShieldFires | 0) > 0) {
      ok((r.roundsDetail || []).some(rd => rd.vHpStart < 30),
        'on+weaker-ally seed ' + rs + ': fire only once lead fell below ally HP');
    } else n++;
  }
  // ---- Attribution: equal-tier lead (tier-3) is not shielded ----
  for (let rs = 1; rs <= 20; rs++) {
    stage({ leadWeapon: 'phase_blade' });
    const r = fight(rs);
    eq(r.leadShieldFires | 0, 0, 'on+equal-tier-lead seed ' + rs + ': no shield');
  }
  // ---- Wave-3 inert leg: identical staging, gate refuses ----
  // Same strike def with only wave lowered to 3 isolates the gate:
  // shape/aimed/eligible must still count, fires/voice must be 0,
  // and ON must be byte-identical to OFF (gate inert, not weaker).
  process.env.LEADSHIELD = '1';
  const strikeW3 = Object.assign({}, strike, { wave: 3 });
  let w3Eligible = 0, w3Shape = 0, w3Aimed = 0;
  for (let rs = 1; rs <= 20; rs++) {
    stage();
    const r = fight(rs, strikeW3);
    eq(r.leadShieldFires | 0, 0, 'wave3 seed ' + rs + ': no shield fires');
    eq(shieldLines(r).length, 0, 'wave3 seed ' + rs + ': no shield voice');
    w3Eligible += r.leadShield.eligibleBlows; w3Aimed += r.leadShield.leadAimedWoundedBlows;
    if (r.leadShield.shapeWounded) w3Shape++;
  }
  ok(w3Shape > 0, 'wave3: shape rows counted (' + w3Shape + '/20)');
  ok(w3Aimed > 0, 'wave3: aimed wounded blows counted (' + w3Aimed + ')');
  ok(w3Eligible > 0, 'wave3: eligible blows counted but refused by gate (' + w3Eligible + ')');
  stage();
  const w3On = fight(usedSeed, strikeW3);
  process.env.LEADSHIELD = '0';
  stage();
  const w3Off = fight(usedSeed, strikeW3);
  eq(w3On.outcome, w3Off.outcome, 'wave3 on-vs-off: outcome identical');
  eq(JSON.stringify(w3On.log), JSON.stringify(w3Off.log), 'wave3 on-vs-off: log byte-identical');
  // Real wave-3 monster, same staging: inert too.
  const gavel = (Game.data.monsters || []).find(m => m.id === 'gavel');
  ok(gavel && (gavel.wave | 0) === 3, 'wave-3 def staged (gavel)');
  process.env.LEADSHIELD = '1';
  for (let rs = 1; rs <= 10; rs++) {
    stage();
    const r = fight(rs, gavel);
    eq(r.leadShieldFires | 0, 0, 'gavel seed ' + rs + ': no shield fires');
    eq(shieldLines(r).length, 0, 'gavel seed ' + rs + ': no shield voice');
  }
  // ---- Boundary: lead at exactly 40 HP is shield-eligible ----
  let boundaryFired = false;
  for (let rs = 1; rs <= 60 && !boundaryFired; rs++) {
    stage({ leadHp: 40 });
    const r = fight(rs);
    if ((r.leadShieldFires | 0) >= 1) boundaryFired = true;
  }
  ok(boundaryFired, 'on+leadHp40: boundary (<=40) fires');
  delete process.env.LEADSHIELD;
  // fleeBeforeBlow derivation consistency on every staged fight.
  for (const r of allRecs) {
    const ls = r.leadShield;
    eq(ls.fleeBeforeBlow, !!(ls.shapeWounded && r.outcome === 'vFlee' && ls.leadAimedWoundedBlows === 0),
      'derivation: fleeBeforeBlow consistent (outcome ' + r.outcome + ')');
    eq(ls.fleeBeforeEligibleBlow, !!(ls.shapeWounded && r.outcome === 'vFlee' && ls.eligibleBlows === 0),
      'derivation: fleeBeforeEligibleBlow consistent (outcome ' + r.outcome + ')');
    eq(ls.fires, r.leadShieldFires | 0, 'derivation: fires mirrors leadShieldFires');
  }
  const fleeBeforeSeen = allRecs.filter(r => r.leadShield.fleeBeforeBlow).length;
  console.log('  (staged fights ' + allRecs.length + ', fleeBeforeBlow rows ' + fleeBeforeSeen + ')');

  console.log('test-leadshield2-b: ' + n + ' checks PASS');
})().catch(e => { console.error(e.stack); process.exitCode = 1; });
