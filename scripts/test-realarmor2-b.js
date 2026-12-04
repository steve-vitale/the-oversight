#!/usr/bin/env node
// scripts/test-realarmor2-b.js — proof test, arm sim-realarmor2-b (confirm).
// REALARMOR: the hopeless/winning morale race in fieldFights.js
// judges incoming damage with each fighter's ACTUAL armor protection
// instead of assumed protection 4 (env-gated, default OFF).
// Proves, with staged geared fights (average encounter kit: hide /
// leather armor protection 30/23 + phase_blade/hardlight_knife, lead + ally — never a
// fresh un-geared scholar alone):
//  (a) party flip: same seed, REALARMOR off flees hopeless, on stays
//      longer and deals more (observable outcome/rounds/damage);
//  (b) solo geared flip: same shape without allies;
//  (c) protection-exactly-4 identity: on vs off rec identical modulo
//      the realArmor audit field (no real item has protection 4, so
//      the fixture injects a synthetic prot-4 def into Game.data.items
//      for this cell only — staging, not engine);
//  (d) default shape: REALARMOR unset === REALARMOR=0, fully identical;
//  (e) analyzer selftest (fixed winnable definition + compare bars);
//  (f) static wiring: REALARMOR read once, only in fieldFights.js.
// Usage: node scripts/test-realarmor2-b.js
'use strict';
const path = require('path');
const fs = require('fs');
const vm = require('vm');
const { loadGame, setupGame, quietLog } = require('./sim-harness');
const fieldDriver = require('./realarmor2-field-driver-b');
const analyzer = require('./analyze-realarmor2-b');

let passed = 0, failed = 0; const fails = [];
function check(name, cond, extra) {
  if (cond) { passed++; console.log('  PASS ' + name); }
  else { failed++; fails.push(name); console.log('  FAIL ' + name + (extra ? ' — ' + extra : '')); }
}
function mulberry32(a) {
  return function () {
    a |= 0; a = a + 0x6D2B79F5 | 0;
    let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
function personOf(Game, vid) {
  try { if (Game.getPerson) { const p = Game.getPerson(vid); if (p) return p; } } catch (e) {}
  return ((Game.data.villagers || []).find(x => x.id === vid) || {});
}

async function main() {
  check('driver exports fleeBranchOf + fleeClassFields + oneRun',
    typeof fieldDriver.fleeBranchOf === 'function' &&
    typeof fieldDriver.fleeClassFields === 'function' &&
    typeof fieldDriver.oneRun === 'function');
  let selfOk = false;
  try { selfOk = analyzer.selftest() === true; } catch (e) { console.log('  FAIL analyzer selftest: ' + e.message); }
  check('analyzer selftest green (fixed winnable definition + compare bars)', selfOk);

  for (const f of ['FLEEGUARD','FLEEREPAIR3','DOORFLEE2','HYPOFLOOR','FIELDCAPDMG','RAGEFREE','FREESTRIKE','PINQUAD','ALLYSLOT3','DMGPIN']) delete process.env[f];
  process.env.BOWOPEN = '1'; process.env.SPEARGATE = '1';
  process.env.VETREENGAGE = '1'; process.env.PARTYSIZE4 = '1';
  process.env.FLEEREPAIR2 = '1'; process.env.FIGHTALLY2 = '1';
  process.env.SENSEEXPED = '1'; process.env.PARTYSTART = '1';
  process.env.TIERSTRIKE = '1';

  const { Game, loadFails } = await loadGame({ seed: 7, mode: 'realarmor2-b-unit' });
  if (loadFails && loadFails.length) { console.log('  FAIL module load: ' + loadFails.join('; ')); process.exitCode = 1; return; }
  await quietLog(async () => { await setupGame(Game); });
  const roster = (Game.state.village.roster || []).filter(id => id !== Game.villagerId);
  if (roster.length < 3) { console.log('  FAIL need 3+ NPCs'); process.exitCode = 1; return; }
  const vid = roster[0], cid = roster[1];
  const p = personOf(Game, vid), cp = personOf(Game, cid);
  const mdef = id => (Game.data.monsters || []).find(m => m.id === id);
  const monsters = ['herald', 'eulogy', 'influencer', 'algorithm', 'strike'].map(mdef).filter(m => m && m.wave === 4);
  check('wave-4 staging monsters present', monsters.length >= 3, monsters.map(m => m.id).join(','));

  globalThis.__realarmorTestGame = Game;
  const expeditionMonster = vm.runInThisContext(
    '(function expeditionMonster(v, m, opts) { return globalThis.__realarmorTestGame.fieldFight(v, m, null, opts); })',
    { filename: path.join(__dirname, '..', 'src', 'js', 'villager-agency.js') });

  // Synthetic protection-4 def for cell (c) only (no real item is 4).
  if (!Game.data.items.find(i => i.id === 'realarmor_prot4_fixture'))
    Game.data.items.push({ id: 'realarmor_prot4_fixture', name: 'Fixture padding', class: 'clothing', armor: { protection: 4 } });

  function stage(person, id, weapon, armor) {
    person.items = [{ itemId: weapon, units: 1 }, { itemId: armor, units: 1 }];
    person.equipped = {}; person.stashed = [];
    try { Game.villagerGearUp(id, true); } catch (e) {}
    // Pin exactly the staged kit (gear-up may acquire village stock;
    // the fixture is the average encounter kit, nothing else).
    person.items = [{ itemId: weapon, units: 1 }, { itemId: armor, units: 1 }];
    person.equipped = { melee: { itemId: weapon }, torso: { itemId: armor } };
    (Game.state.village.health = Game.state.village.health || {})[id] = 100;
  }
  function runFight(monster, withAlly, leadArmor, allyArmor, realOn, seed) {
    if (realOn === 'default') delete process.env.REALARMOR;
    else process.env.REALARMOR = realOn ? '1' : '0';
    stage(p, vid, 'phase_blade', leadArmor);
    if (withAlly) stage(cp, cid, 'hardlight_knife', allyArmor);
    const opts = { rng: mulberry32(seed), allies: withAlly ? 1 : 0,
      allyVids: withAlly ? [cid] : [], allyFromStart: true };
    return expeditionMonster(vid, monster, opts);
  }
  const hopelessFlee = rec => rec.outcome === 'vFlee' &&
    (rec.log || []).some(l => String(l).indexOf('sees how this ends') >= 0);

  // (a) PARTY FLIP: geared lead (hide 30) + geared ally (leather 23).
  let cellA = null; const diagA = [];
  for (const monster of monsters) {
    for (let s = 0; s < 40 && !cellA; s++) {
      const seed = 1000 + s;
      const off = runFight(monster, true, 'hide_armor', 'leather_jacket', false, seed);
      if (!hopelessFlee(off)) continue;
      const on = runFight(monster, true, 'hide_armor', 'leather_jacket', true, seed);
      diagA.push(monster.id + ' seed=' + seed + ' off=' + off.outcome + '/' + off.rounds + 'r/' + off.mDealt +
        ' on=' + on.outcome + '/' + on.rounds + 'r/' + on.mDealt + ' ra=' + JSON.stringify(off.realArmor) + '/' + JSON.stringify(on.realArmor) + ' real/P4=' + off.vTakenReal + '/' + off.vTakenP4 + ' everH=' + off.everHopeless + '/' + on.everHopeless);
      if (on.rounds > off.rounds && on.mDealt > off.mDealt)
        cellA = { monster, seed, off, on };
    }
    if (cellA) break;
  }
  check('party flip: geared party flees hopeless with REALARMOR off, stays longer + deals more with it on (same seed)',
    !!cellA, diagA.slice(-6).join(' | '));
  if (cellA) {
    console.log('    party cell: ' + cellA.monster.id + ' seed=' + cellA.seed +
      ' off ' + cellA.off.outcome + ' ' + cellA.off.rounds + 'r dealt=' + cellA.off.mDealt +
      ' vHpLeft=' + cellA.off.vHpLeft + ' | on ' + cellA.on.outcome + ' ' + cellA.on.rounds +
      'r dealt=' + cellA.on.mDealt + ' vHpLeft=' + cellA.on.vHpLeft);
    check('party audit: off realArmor {on:false, leadArmor 30}, on {on:true, leadArmor 30}',
      cellA.off.realArmor && cellA.off.realArmor.on === false && cellA.off.realArmor.leadArmor === 30 &&
      cellA.on.realArmor && cellA.on.realArmor.on === true && cellA.on.realArmor.leadArmor === 30,
      JSON.stringify([cellA.off.realArmor, cellA.on.realArmor]));
    check('party audit: real-armor taken < P4 taken on both legs (armor 30/23 beats assumed 4)',
      cellA.off.vTakenReal < cellA.off.vTakenP4 && cellA.on.vTakenReal < cellA.on.vTakenP4,
      JSON.stringify({ offReal: cellA.off.vTakenReal, offP4: cellA.off.vTakenP4, onReal: cellA.on.vTakenReal, onP4: cellA.on.vTakenP4 }));
    const tail = (cellA.off.log || []).slice(-2);
    console.log('    off flee tail: ' + tail.join(' // '));
  }

  // (b) SOLO GEARED FLIP: hide-armor lead alone (geared, not fresh).
  let cellB = null; const diagB = [];
  for (const monster of monsters) {
    for (let s = 0; s < 120 && !cellB; s++) {
      const seed = 2000 + s;
      const off = runFight(monster, false, 'hide_armor', null, false, seed);
      if (!hopelessFlee(off)) continue;
      const on = runFight(monster, false, 'hide_armor', null, true, seed);
      diagB.push(monster.id + ' seed=' + seed + ' off=' + off.outcome + '/' + off.rounds + 'r on=' + on.outcome + '/' + on.rounds + 'r');
      if (on.rounds > off.rounds && on.mDealt > off.mDealt) cellB = { monster, seed, off, on };
    }
    if (cellB) break;
  }
  check('solo geared flip: hide-armor lead alone flees hopeless off, stays longer + deals more on (same seed)',
    !!cellB, diagB.slice(-6).join(' | '));
  if (cellB) console.log('    solo cell: ' + cellB.monster.id + ' seed=' + cellB.seed +
    ' off ' + cellB.off.outcome + ' ' + cellB.off.rounds + 'r | on ' + cellB.on.outcome + ' ' + cellB.on.rounds + 'r');

  // (c) PROTECTION-4 IDENTITY: real == assumed, on/off identical
  // modulo the audit flag.
  let cellC = null; const diagC = [];
  for (let s = 0; s < 20 && !cellC; s++) {
    const seed = 3000 + s;
    const off = runFight(monsters[0], true, 'realarmor_prot4_fixture', 'realarmor_prot4_fixture', false, seed);
    const on = runFight(monsters[0], true, 'realarmor_prot4_fixture', 'realarmor_prot4_fixture', true, seed);
    const strip = rec => { const c = JSON.parse(JSON.stringify(rec)); delete c.realArmor; return c; };
    const same = JSON.stringify(strip(off)) === JSON.stringify(strip(on));
    diagC.push('seed=' + seed + ' rounds=' + off.rounds + '/' + on.rounds + ' same=' + same +
      ' leadArmor=' + (off.realArmor && off.realArmor.leadArmor));
    if (off.rounds >= 2 && same && off.realArmor && off.realArmor.leadArmor === 4 &&
        off.vTakenReal === off.vTakenP4) cellC = { off, on, seed };
  }
  check('protection-4 identity: on vs off rec identical modulo realArmor audit, vTakenReal === vTakenP4',
    !!cellC, diagC.join(' | '));

  // (d) DEFAULT SHAPE: unset === 0, fully identical (off-mode).
  let cellD = null; const diagD = [];
  for (let s = 0; s < 20 && !cellD; s++) {
    const seed = 4000 + s;
    const off = runFight(monsters[0], true, 'hide_armor', 'leather_jacket', false, seed);
    const dflt = runFight(monsters[0], true, 'hide_armor', 'leather_jacket', 'default', seed);
    const same = JSON.stringify(off) === JSON.stringify(dflt);
    diagD.push('seed=' + seed + ' same=' + same + ' on=' + (dflt.realArmor && dflt.realArmor.on));
    if (off.rounds >= 1 && same && dflt.realArmor && dflt.realArmor.on === false) cellD = { off, dflt, seed };
  }
  check('default shape: REALARMOR unset is byte-identical to REALARMOR=0 (default OFF)',
    !!cellD, diagD.join(' | '));
  delete process.env.REALARMOR;

  // (f) STATIC WIRING.
  const fightsSrc = fs.readFileSync(path.join(__dirname, '..', 'src', 'js', 'fieldFights.js'), 'utf8');
  check('engine reads REALARMOR from env exactly once (the =1 force-on read)',
    (fightsSrc.match(/process\.env\.REALARMOR === '1'/g) || []).length === 1);
  check('REALARMOR appears nowhere else in src/js (no second lever, no TB path)',
    (() => {
      const files = [];
      for (const f of fs.readdirSync(path.join(__dirname, '..', 'src', 'js'))) {
        if (!f.endsWith('.js')) continue;
        const src = fs.readFileSync(path.join(__dirname, '..', 'src', 'js', f), 'utf8');
        if (/REALARMOR/.test(src)) files.push(f);
      }
      return files.length === 1 && files[0] === 'fieldFights.js';
    })());

  console.log('\n' + passed + ' passed, ' + failed + ' failed' + (fails.length ? ' — ' + fails.join('; ') : ''));
  if (failed) process.exitCode = 1;
}
main().catch(e => { console.error(e.stack); process.exitCode = 1; });
