#!/usr/bin/env node
// test-winflee2-b.js — proof, arm sim-winflee2-b (DIAG census).
// §1 staged fixtures: winnable flee classified to trigger; wise flee
//    not winnable; WRONG-threshold control classifier must fail.
// §2 analyzer selftests. §3 LIVE staged wave-4 fight, geared party
//    (encounter gear: phase_blade lead + hardlight_knife ally,
//    TIERSTRIKE=1), trigger classification on the live row.
// Usage: node scripts/test-winflee2-b.js
'use strict';
const path = require('path');
const vm = require('vm');
const { loadGame, setupGame, quietLog } = require('./sim-harness');
const driver = require('./winflee2-field-driver-b');
const analyzer = require('./analyze-winflee2-b');
const { raceOf } = require('./analyze-winflee-b');
let passed = 0, failed = 0; const fails = [];
function check(name, cond, extra) {
  if (cond) { passed++; console.log('  PASS ' + name); }
  else { failed++; fails.push(name); console.log('  FAIL ' + name + (extra ? ' — ' + extra : '')); }
}
function mulberry32(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function personOf(Game, vid) { try { if (Game.getPerson) { const p = Game.getPerson(vid); if (p) return p; } } catch (e) {} return ((Game.data.villagers || []).find(x => x.id === vid) || {}); }

async function main() {
  // §1 fixtures (shapes from gearup-b2 after leg)
  const winnableHopeless = { outcome: 'vFlee', fleeBranch: 'hopeless', rounds: 3, mDealt: 1017, vTaken: 63, mHpLeft: 64, vHpLeft: 37, fleeHpFrac: 0.37 };
  check('winnable flee fixture is winnable (rtk 0.19 <= rtd 1.76)', raceOf(winnableHopeless).winnable === true);
  check('winnable flee classified T-HOPELESS-P4', analyzer.triggerOf(winnableHopeless) === 'T-HOPELESS-P4');
  const wise = { outcome: 'vFlee', fleeBranch: 'floor', rounds: 4, mDealt: 160, vTaken: 80, mHpLeft: 1000, vHpLeft: 20, fleeHpFrac: 0.2 };
  check('wise flee fixture NOT winnable (rtk 25 > rtd 1)', raceOf(wise).winnable === false);
  check('wise flee classified T-FLOOR', analyzer.triggerOf(wise) === 'T-FLOOR');
  const silent = { outcome: 'vFlee', fleeBranch: 'other', rounds: 2, mDealt: 695, vTaken: 30, mHpLeft: 400, vHpLeft: 23, fleeHpFrac: 0.23, allyFromStart: true };
  check('silent allyFromStart floor flee -> T-FLOOR (not OTHER)', analyzer.triggerOf(silent) === 'T-FLOOR');
  // Wrong-threshold control: winnable iff rtk <= 0.1*rtd (deliberately
  // wrong) must MISclassify the silent fixture (rtk 1.15, rtd 1.53).
  const wrongWinnable = r => { const x = raceOf(r); return x.rtk <= 0.1 * x.rtd; };
  check('wrong-threshold control fails on fixture (proves fixture discriminates)',
    wrongWinnable(silent) === false && raceOf(silent).winnable === true);
  const wrongTrigger = r => (r.fleeBranch === 'other' ? 'T-OTHER' : analyzer.triggerOf(r));
  check('branch-only (wrong) trigger control fails silent fixture',
    wrongTrigger(silent) === 'T-OTHER' && analyzer.triggerOf(silent) === 'T-FLOOR');

  // §2 selftests
  let ok = false; try { ok = analyzer.selftest() === true; } catch (e) { console.log('  FAIL selftest threw ' + e.message); }
  check('analyzer selftest green', ok);

  // §3 live staged fight, encounter gear
  delete process.env.FLEEGUARD; delete process.env.DOORFLEE2; delete process.env.PARTYSTART;
  process.env.TIERSTRIKE = '1'; process.env.BOWOPEN = '1'; process.env.SPEARGATE = '1';
  process.env.VETREENGAGE = '1'; process.env.PARTYSIZE4 = '1'; process.env.FLEEREPAIR2 = '1';
  process.env.FIGHTALLY2 = '1'; process.env.SENSEEXPED = '1';
  const { Game, loadFails } = await loadGame({ seed: 7, mode: 'winflee2-b-unit' });
  if (loadFails && loadFails.length) { console.log('  FAIL module load: ' + loadFails.join('; ')); process.exitCode = 1; return; }
  await quietLog(async () => { await setupGame(Game); });
  const roster = (Game.state.village.roster || []).filter(id => id !== Game.villagerId);
  check('roster has 2+ NPCs', roster.length >= 2, 'n=' + roster.length);
  const vid = roster[0], cid = roster[1];
  const p = personOf(Game, vid), cp = personOf(Game, cid);
  const eulogy = (Game.data.monsters || []).find(m => m.id === 'eulogy');
  check('eulogy wave-4', !!eulogy && eulogy.wave === 4);
  const L2 = { spearDeparts: [], allStarts: [], expFights: [], spearTrack: [], w4dmgFights: [],
    v4departs: [], dawnbidDeparts: [], v4encounters: [], v4gates: [], open: {} };
  const recErrors = [];
  driver.installPartydmgRecorder(Game, L2, recErrors);
  check('recorder installs clean', recErrors.length === 0, JSON.stringify(recErrors));
  globalThis.__winflee2TestGame = Game;
  const expeditionMonster = vm.runInThisContext(
    '(function expeditionMonster(v, m, opts) { return globalThis.__winflee2TestGame.fieldFight(v, m, null, opts); })',
    { filename: path.join(__dirname, '..', 'src', 'js', 'villager-agency.js') });
  function kit(person, id, who) {
    person.items = [{ itemId: id, units: 1 }]; person.equipped = {}; person.stashed = [];
    Game.villagerGearUp(who, true);
    (Game.state.village.health = Game.state.village.health || {})[who] = 100;
  }
  kit(p, 'phase_blade', vid); kit(cp, 'hardlight_knife', cid);
  let fought = null, flee = null;
  for (let s = 0; s < 8 && !fought; s++) {
    (Game.state.village.health)[vid] = 100; (Game.state.village.health)[cid] = 100;
    const before = L2.w4dmgFights.length;
    expeditionMonster(vid, eulogy, { rng: mulberry32(200 + s), allies: 1, allyVids: [cid], allyFromStart: true });
    const rows = L2.w4dmgFights.slice(before).filter(r => r.vid === vid && (r.rounds | 0) > 0);
    if (rows.length) fought = Object.assign({}, rows[0], rows[0].fleeClass || {});
    const fr = rows.filter(r => r.outcome === 'vFlee')[0];
    if (fr) flee = Object.assign({}, fr, fr.fleeClass || {});
  }
  check('live geared wave-4 fight recorded fought row', !!fought, JSON.stringify(fought && { outcome: fought.outcome, rounds: fought.rounds }));
  if (fought) {
    const race = raceOf(fought);
    check('race computable on live row', typeof race.winnable === 'boolean' || fought.outcome !== 'vFlee', JSON.stringify(race));
    check('gearTier recorded on live row', !!fought.gearTier, JSON.stringify(fought.gearTier));
  }
  if (flee) check('live flee trigger classified (never T-OTHER)', analyzer.triggerOf(flee) !== 'T-OTHER',
    'trigger=' + analyzer.triggerOf(flee) + ' branch=' + flee.fleeBranch);
  else console.log('  NOTE no live vFlee in staged attempts; §1 fixtures cover trigger classification.');

  console.log('\n' + passed + ' passed, ' + failed + ' failed' + (fails.length ? ' — ' + fails.join('; ') : ''));
  if (failed) process.exitCode = 1;
}
main().catch(e => { console.error(e.stack); process.exitCode = 1; });
