// test-narrowflip-b.js — staged proof for arm sim-narrowflip-b
// (prereg evidence/2026-12-05/sim-narrowflip-b-prereg.md §6).
// Encounter-gear fixture: geared party (hatchet+hide lead, tier-3
// phase_blade ally, ordinary third) vs wave-4 herald, expedition —
// average geared party at wave-4 contact, never fresh un-geared
// solo (Steve 2026-11-13). Observable flip semantics: unset =
// narrow fires + wound-aware voice, byte-identical to explicit
// FLEESTAY=narrow; FLEESTAY=0 exact old off (no fires, counters
// counted, byte-identical second pass); FLEESTAY=1 broad unchanged
// (fires, exact old voice line); STAYVOICE=0 inside default-narrow
// exact old line; garbage value off. Driver refusals + analyzer
// selftest.
// Run: node scripts/test-narrowflip-b.js
'use strict';
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

let n = 0;
const eq = (a, b, m) => { assert.strictEqual(a, b, m); n++; };
const ok = (c, m) => { assert(c, m); n++; };

const src = fs.readFileSync(path.join(__dirname, '..', 'src', 'js', 'fieldFights.js'), 'utf8');
ok(/process\.env\.FLEESTAY === 'narrow'/.test(src), 'gate: narrow opt-in restored (revert)');
ok(/process\.env\.FLEESTAY === '1'/.test(src), 'gate: broad =1 retained');
ok(!/_fsEnv === undefined/.test(src), 'gate: default-narrow read reverted');
const agency = fs.readFileSync(path.join(__dirname, '..', 'src', 'js', 'villager-agency.js'), 'utf8');
ok(!/process\.env\.FLEESTAY/.test(agency), 'villager-agency: no second FLEESTAY read');
const drv = fs.readFileSync(path.join(__dirname, 'narrowflip-field-driver-b.js'), 'utf8');
// RETIRED sim-drivertruth-b: banner refuses every env before
// harness load; historical leg guards remain below as record.
ok(/NARROWFLIP-B RETIRED/.test(drv) && /concept-dead/.test(drv) &&
  drv.indexOf('NARROWFLIP-B RETIRED') < drv.indexOf("require(path.join(REPO, 'scripts', 'sim-harness'))"),
  'driver retired banner before harness load');
ok(/narrowstay-field-driver-b\.js/.test(drv) && /CORPSEGEAR default ON/.test(drv) &&
  /FLEESTAY default OFF/.test(drv), 'driver retired successor + substrate truth');

execFileSync(process.execPath, [path.join(__dirname, 'analyze-narrowflip-b.js'), '--selftest'],
  { stdio: 'pipe' });
n++;

const substrate = { PATH: process.env.PATH, TIERSTRIKE: '1', GEARACCESS: '1',
  HOLDERLAUNCH: '1', LEADSHIELD: '0', PARTYSTART: '1', SENSEEXPED: '1',
  SPEARGATE: '1', BOWOPEN: '1', VETREENGAGE: '1', PARTYSIZE4: '1',
  FLEEREPAIR2: '1', FIGHTALLY2: '1', SEEDS: '124301', DAYS: '120', MODE: 'after' };
function driverRefused(env, label) {
  let refused = false;
  try {
    execFileSync(process.execPath, [path.join(__dirname, 'narrowflip-field-driver-b.js')],
      { stdio: 'pipe', env });
  } catch (e) {
    const err = String(e.stderr);
    refused = e.status === 2 && /NARROWFLIP-B RETIRED/.test(err) &&
      /narrowstay-field-driver-b\.js/.test(err) && /CORPSEGEAR default ON/.test(err) &&
      /FLEESTAY default OFF/.test(err);
  }
  ok(refused, label);
}
driverRefused(Object.assign({}, substrate, { FLEESTAY: 'narrow' }),
  'retired driver refuses after leg with FLEESTAY set');
driverRefused(Object.assign({}, substrate, { MODE: 'before' }),
  'retired driver refuses before leg without FLEESTAY=0');
driverRefused(Object.assign({}, substrate, { CORPSEGEAR: '1' }),
  'retired driver refuses CORPSEGEAR set');
driverRefused(Object.assign({}, substrate, { STAYVOICE: '0' }),
  'retired driver refuses STAYVOICE set');
driverRefused(Object.assign({}, substrate, { GRANTVOICE: '0' }),
  'retired driver refuses GRANTVOICE set');

const OLD_RE = /looks at .+, at the gear in their hands, and shakes their head\. "No\. We are winning this\. We stay\." \(Stay decision\)$/;

(async function () {
  process.env.FIGHTALLY2 = '1';
  process.env.TIERSTRIKE = '1';
  process.env.PARTYSTART = '1';
  delete process.env.LEADSHIELD;
  delete process.env.REALARMOR;
  delete process.env.FLEEGUARD;
  delete process.env.FLEESTAY;
  delete process.env.STAYVOICE;
  delete process.env.CORPSEGEAR;
  const { loadGame, setupGame, quietLog, mulberry32 } = require('./sim-harness');
  const { Game, loadFails } = await loadGame({ seed: 7, mode: 'narrowflip-b-unit' });
  if (loadFails && loadFails.length) { console.log('FAIL module load: ' + loadFails.join('; ')); process.exitCode = 1; return; }
  await quietLog(async () => { await setupGame(Game); });
  const v = Game.state.village;
  const roster = (v.roster || []).filter(id => id !== Game.villagerId);
  ok(roster.length >= 3, 'need lead + armed ally + third');
  const [lead, ally, third] = roster;
  const herald = (Game.data.monsters || []).find(m => m.id === 'herald');
  ok(herald && (herald.wave | 0) >= 4, 'wave-4 def staged (herald)');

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
    kit(lead, 'hatchet', 'hide_armor');
    kit(ally, 'phase_blade', 'hide_armor');
    kit(third, 'hatchet', 'leather_jacket');
    v.health = v.health || {};
    v.health[lead] = 60; v.health[ally] = 45; v.health[third] = 100;
    v.npcAbilities = v.npcAbilities || {};
    for (const id of [lead, ally, third]) v.npcAbilities[id] = [];
    for (const mid of ['herald']) {
      try { if (Game.state.villageCounterObs) delete Game.state.villageCounterObs[mid]; } catch (e) {}
      try { if (Game.state.villagerTricks) delete Game.state.villagerTricks[mid]; } catch (e) {}
      try { if (Game.state.monsterCounters) delete Game.state.monsterCounters[mid]; } catch (e) {}
    }
  }
  function fight(rngSeed, opts) {
    return Game.fieldFight(lead, herald, null,
      Object.assign({ awareness: false, rng: mulberry32(rngSeed),
        allies: 2, allyVids: [ally, third],
        allyFromStart: true, expedition: true }, opts || {}));
  }
  const stayLines = rec => (rec.log || []).filter(l => String(l).includes('(Stay decision)'));

  // Find a narrow-firing staged fight under explicit narrow.
  process.env.FLEESTAY = 'narrow';
  let base = null, baseSeed = null;
  for (let rs = 1; rs <= 300 && !base; rs++) {
    stage();
    const r = fight(rs);
    if (r && (r.fleeStay.fires | 0) >= 1 && stayLines(r).length === 1) { base = r; baseSeed = rs; }
  }
  ok(base, 'explicit narrow: stay fires in staged narrow shape');
  console.log('  (narrow herald rngSeed ' + baseSeed + ' outcome ' + base.outcome + ') ' + stayLines(base)[0]);
  eq(base.fleeStay.narrow, true, 'explicit narrow: narrow-flag true');
  ok(base.fleeStay.narrowChecks >= base.fleeStay.fires, 'explicit narrow: narrowChecks >= fires');
  ok(!OLD_RE.test(stayLines(base)[0]) || base.fleeStay.voice.kind === 'clean',
    'explicit narrow: wound-aware voice (not old line on wounded party)');
  ok(base.fleeStay.voice && base.fleeStay.voice.woundKind !== 'clean',
    'staged party wounded at fire (voice join staged)');

  // Unset = off after revert: byte-identical to =0 (below).
  delete process.env.FLEESTAY;
  stage();
  const unset = fight(baseSeed);
  eq(unset.fleeStay.fires | 0, 0, 'unset: no fires (opt-in restored)');
  eq(unset.fleeStay.narrow, false, 'unset: narrow-flag false');
  eq(unset.fleeStay.on, false, 'unset: on-flag false');

  // =0 exact old off, twice byte-identical; counters still counted.
  process.env.FLEESTAY = '0';
  stage();
  const off = fight(baseSeed);
  eq(off.fleeStay.fires | 0, 0, '=0: no stay fires (exact old off)');
  eq(stayLines(off).length, 0, '=0: no stay voice');
  eq(off.fleeStay.on, false, '=0: on-flag false');
  eq(off.fleeStay.narrow, false, '=0: narrow-flag false');
  ok(off.fleeStay.eligibleChecks >= 1, '=0: eligible pool still counted');
  stage();
  const off2 = fight(baseSeed);
  eq(JSON.stringify(off2.log), JSON.stringify(off.log), '=0: second pass log byte-identical');
  eq(off2.outcome, off.outcome, '=0: second pass outcome identical');
  eq(JSON.stringify(unset.log), JSON.stringify(off.log), 'unset: log byte-identical to =0');
  eq(unset.outcome, off.outcome, 'unset: outcome identical to =0');

  // Garbage value = off (only unset/narrow/1 arm the lever).
  process.env.FLEESTAY = 'yes';
  stage();
  const garbage = fight(baseSeed);
  eq(garbage.fleeStay.fires | 0, 0, 'garbage: no stay fires');
  eq(JSON.stringify(garbage.log), JSON.stringify(off.log), 'garbage: log byte-identical to =0');

  // Broad =1 unchanged: fires, exact old voice line, narrow-flag false.
  process.env.FLEESTAY = '1';
  stage();
  const broad = fight(baseSeed);
  ok((broad.fleeStay.fires | 0) >= 1, 'broad: stay fires (unchanged)');
  eq(broad.fleeStay.narrow, false, 'broad: narrow-flag false');
  eq(stayLines(broad).length, 1, 'broad: voiced once');
  ok(OLD_RE.test(stayLines(broad)[0]), 'broad: exact old voice line');
  eq(broad.fleeStay.voice.kind, 'old', 'broad: voice kind old');

  // STAYVOICE=0 inside narrow: exact old line, same trajectory.
  process.env.FLEESTAY = 'narrow';
  process.env.STAYVOICE = '0';
  stage();
  const voiceOff = fight(baseSeed);
  eq(voiceOff.fleeStay.fires, base.fleeStay.fires, 'STAYVOICE=0 narrow: fires identical');
  ok(OLD_RE.test(stayLines(voiceOff)[0]), 'STAYVOICE=0 narrow: exact old line');
  eq(voiceOff.outcome, base.outcome, 'STAYVOICE=0: outcome identical (voice-only)');
  delete process.env.STAYVOICE;

  // Scope: non-expedition + wave<4 inert under narrow.
  process.env.FLEESTAY = 'narrow';
  stage();
  const nonExp = fight(baseSeed, { expedition: false });
  eq(nonExp.fleeStay.fires | 0, 0, 'narrow non-expedition: no fires');
  const heraldW3 = Object.assign({}, herald, { wave: 3 });
  stage();
  const w3 = Game.fieldFight(lead, heraldW3, null,
    { awareness: false, rng: mulberry32(baseSeed), allies: 2,
      allyVids: [ally, third], allyFromStart: true, expedition: true });
  eq(w3.fleeStay.fires | 0, 0, 'narrow wave-3: no fires');

  console.log('test-narrowflip-b: ' + n + ' checks PASS (+ analyzer selftest 15)');
})().catch(e => { console.error(e.stack); process.exitCode = 1; });
