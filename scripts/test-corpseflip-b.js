// test-corpseflip-b.js — staged proof for arm sim-corpseflip-b
// (prereg evidence/2026-12-05/sim-corpseflip-b-prereg.md §6).
// Single-lever flip: CORPSEGEAR default ON (=0 opt-out, =1 explicit
// on unchanged), FLEESTAY default OFF unchanged. Encounter-gear
// fixtures (Steve 2026-11-13): geared scholar WITH party,
// hatchet+hide villagers, tier-3 ally, haven corpse with tier>1
// weapon — never fresh un-geared solo. Observable effects: unset
// corpse take fires+equips+voiced+tele; =0 byte-identity vs
// pre-flip off (intact corpse, second pass identical state+lines);
// =1 fires identically in kind; FLEESTAY unset inert byte-identical
// to =0 on a fight where narrow fires. Analyzer selftest + driver
// refusal spot checks included.
// Run: node scripts/test-corpseflip-b.js
'use strict';
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

let n = 0;
const eq = (a, b, m) => { assert.strictEqual(a, b, m); n++; };
const ok = (c, m) => { assert(c, m); n++; };

// Source pins: both gates are opt-out shaped, broad term retained.
const ff = fs.readFileSync(path.join(__dirname, '..', 'src', 'js', 'fieldFights.js'), 'utf8');
ok(/_fsEnv === undefined \|\| _fsEnv === 'narrow'/.test(ff), 'FLEESTAY default-narrow present (sim-narrowflip-b)');
ok(/_fsEnv === '1'/.test(ff), 'FLEESTAY broad =1 term retained');
ok(/_fstLeaderMargin >= 2\.0/.test(ff), 'narrow leader-margin >=2.0 term present');
const vb = fs.readFileSync(path.join(__dirname, '..', 'src', 'js', 'villager-build.js'), 'utf8');
ok(/process\.env\.CORPSEGEAR === '0'/.test(vb), 'CORPSEGEAR opt-out ===0 gate present (default ON)');

// Analyzer selftest (frozen bars pass/fail + insufficient).
execFileSync(process.execPath, [path.join(__dirname, 'analyze-corpseflip-b.js'), '--selftest'],
  { stdio: 'pipe' });
n++;

// Driver refusals: no substrate env; after leg with env set (must be
// unset = default-on); before leg without opt-outs.
function driverRefused(env, label) {
  let refused = false;
  try {
    execFileSync(process.execPath, [path.join(__dirname, 'corpseflip-field-driver-b.js')],
      { stdio: 'pipe', env: Object.assign({ PATH: process.env.PATH }, env) });
  } catch (e) {
    refused = e.status === 2 && /CORPSEFLIP-B STOP/.test(String(e.stderr));
  }
  ok(refused, label);
}
const substrate = { VETREENGAGE: '1', PARTYSIZE4: '1', FLEEREPAIR2: '1',
  FIGHTALLY2: '1', SENSEEXPED: '1', SPEARGATE: '1', BOWOPEN: '1',
  TIERSTRIKE: '1', PARTYSTART: '1', GEARACCESS: '1', HOLDERLAUNCH: '1',
  LEADSHIELD: '0', FLEESTAY: '0', SEEDS: '124101', DAYS: '120', MODE: 'after' };
driverRefused({}, 'driver refuses without substrate env');
driverRefused(Object.assign({}, substrate, { FLEESTAY: 'narrow' }),
  'driver refuses FLEESTAY=narrow (pinned =0 both legs)');
driverRefused(Object.assign({}, substrate, { FLEESTAY: undefined }),
  'driver refuses FLEESTAY unset (pinned =0 both legs)');
driverRefused(Object.assign({}, substrate, { CORPSEGEAR: '1' }),
  'driver refuses after leg with CORPSEGEAR set');
driverRefused(Object.assign({}, substrate, { GRANTVOICE: '0' }),
  'driver refuses GRANTVOICE set (unset default-ON both legs)');
driverRefused(Object.assign({}, substrate, { MODE: 'before' }),
  'driver refuses before leg without CORPSEGEAR=0 opt-out');

const TAKE_RE = /: "[^"]*(from beside|in my hands now|'s hands, the)/i;

(async function () {
  process.env.FIGHTALLY2 = '1';
  process.env.TIERSTRIKE = '1';
  process.env.PARTYSTART = '1';
  delete process.env.LEADSHIELD;
  delete process.env.REALARMOR;
  delete process.env.FLEEGUARD;
  delete process.env.FLEESTAY;
  delete process.env.CORPSEGEAR;
  delete process.env.GEARVOICE;
  const { loadGame, setupGame, quietLog, mulberry32 } = require('./sim-harness');
  const { Game, loadFails } = await loadGame({ seed: 7, mode: 'corpseflip-b-unit' });
  if (loadFails && loadFails.length) {
    console.log('FAIL module load: ' + loadFails.join('; ')); process.exitCode = 1; return;
  }
  await quietLog(async () => { await setupGame(Game); });
  const v = Game.state.village;
  const rosterAll = (v.roster || []).filter(id => id !== Game.villagerId);
  ok(rosterAll.length >= 3, 'need lead + armed ally + third');
  const [lead, ally, third] = rosterAll;
  const herald = (Game.data.monsters || []).find(m => m.id === 'herald');
  const strike = (Game.data.monsters || []).find(m => m.id === 'strike');
  ok(herald && (herald.wave | 0) >= 4, 'wave-4 def staged (herald)');

  const lines = [];
  const origSay = Game.say;
  Game.say = function () {
    try {
      const arg = arguments.length ? arguments[0] : null;
      if (typeof arg === 'string') lines.push(String(arg));
    } catch (e) {}
    return origSay.apply(this, arguments);
  };
  const tele = [];
  const origTele = Game.tele;
  if (typeof origTele === 'function') Game.tele = function (kind, data) {
    if (kind === 'villager_gear' && data && data.via === 'corpse') tele.push(data);
    return origTele.apply(this, arguments);
  };
  const takeLines = () => lines.filter(l => TAKE_RE.test(l));
  const holderOf = (itemId) => rosterAll.find(id => {
    const p = Game.getPerson(id);
    return p && p.equipped && Object.values(p.equipped).some(e => e && e.itemId === itemId);
  });

  // ---- Corpse staging (corpsegear pattern) ----
  if (!Game.__fcRoster) Game.__fcRoster = (v.roster || []).slice();
  function stageHome(day) {
    const st = Game.state;
    st.scholar.day = day;
    st.systemArrived = true;
    st._gearVoice = undefined;
    st._gearVoiceSpeakers = undefined;
    st.village.roster = Game.__fcRoster.slice();
    st.village.away = {};
    st.scholar.equipped = { melee: { itemId: 'starfall_lance', name: 'Starfall lance' },
      ranged: { itemId: 'searcaster', name: 'Searcaster' }, torso: { itemId: 'hide_armor' } };
    st.scholar.inventory = [];
    for (const id of rosterAll) {
      const p = Game.getPerson(id);
      if (!p) continue;
      p.items = [{ itemId: 'hatchet', units: 1 }, { itemId: 'hide_armor', units: 1 }];
      p.equipped = { melee: { itemId: 'hatchet' }, torso: { itemId: 'hide_armor' } };
      p.stashed = []; p.dead = false;
    }
    const stash = Game.stashState();
    stash.weapons = []; stash.armor = [];
    st.corpses = [];
  }
  const deadId = rosterAll[rosterAll.length - 1];
  const deadName = Game.firstRef(deadId);
  function stageCorpse(id) {
    Game.state.corpses = [{ id: id, kind: 'villager', villagerId: deadId,
      name: deadName, buried: false,
      node: { x: v.px != null ? v.px : 4, y: v.py != null ? v.py : 4 },
      items: [{ itemId: 'godslayer_spear', units: 1 }] }];
  }

  // Default ON: unset CORPSEGEAR take fires, equips, voiced, tele.
  stageHome(55); stageCorpse('cf-0');
  delete process.env.CORPSEGEAR;
  let nTake = takeLines().length;
  Game.villagerGearDay();
  eq(takeLines().length, nTake + 1, 'default-on: corpse take voiced with env unset');
  const line = takeLines().slice(-1)[0] || '';
  console.log('  default-on take line: ' + line);
  ok(/Godslayer Spear/.test(line) && line.includes(String(deadName).split(' ')[0]) && !/\btier\b/i.test(line),
    'default-on: line names weapon + dead, no tier number');
  ok(!!holderOf('godslayer_spear'), 'default-on: villager equipped corpse weapon');
  eq(Game.state.corpses[0].items.length, 0, 'default-on: corpse weapon removed');
  eq(tele.length, 1, 'default-on: tele via=corpse fired once');
  // Explicit =1 unchanged: same staging, take fires in kind.
  stageHome(60); stageCorpse('cf-1');
  process.env.CORPSEGEAR = '1';
  nTake = takeLines().length;
  Game.villagerGearDay();
  eq(takeLines().length, nTake + 1, 'explicit =1: corpse take voiced (unchanged)');
  ok(!!holderOf('godslayer_spear'), 'explicit =1: villager equipped corpse weapon');
  eq(Game.state.corpses[0].items.length, 0, 'explicit =1: corpse weapon removed');
  eq(tele.length, 2, 'explicit =1: tele via=corpse fired again');

  // Opt-out: CORPSEGEAR=0 restores off byte-identity (notice may
  // fire on first pass; second pass must add nothing).
  stageHome(70); stageCorpse('cf-2');
  process.env.CORPSEGEAR = '0';
  nTake = takeLines().length;
  Game.villagerGearDay();
  eq(takeLines().length, nTake, 'opt-out: no take line at CORPSEGEAR=0');
  eq(Game.state.corpses[0].items.length, 1, 'opt-out: corpse item intact');
  ok(!holderOf('godslayer_spear'), 'opt-out: nobody equipped corpse weapon');
  eq(tele.length, 2, 'opt-out: no new corpse tele');
  const snapOff = JSON.stringify(Game.state);
  const nLinesOff = lines.length;
  Game.villagerGearDay();
  eq(JSON.stringify(Game.state), snapOff, 'opt-out: second pass byte-identical state');
  eq(lines.length, nLinesOff, 'opt-out: second pass no new lines');

  delete process.env.CORPSEGEAR;

  // ---- Stay staging (narrowstay pattern) ----
  function stageFight(opts) {
    opts = opts || {};
    const sch = Game.state.scholar;
    sch.equipped = { melee: { itemId: 'starfall_lance', name: 'Starfall lance' },
      ranged: { itemId: 'crude_bow', name: 'Crude bow' } };
    sch.day = 60;
    const kit = (id, weapon, armor) => {
      const p = Game.getPerson(id);
      p.items = [{ itemId: weapon, units: 1 }, { itemId: armor, units: 1 }];
      p.equipped = { melee: { itemId: weapon }, torso: { itemId: armor } };
      p.stashed = []; p.dead = false;
    };
    kit(lead, 'hatchet', 'hide_armor');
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
  function fight(rngSeed, mdef, opts) {
    opts = opts || {};
    return Game.fieldFight(lead, mdef || herald, null,
      { awareness: false, rng: mulberry32(rngSeed),
        allies: 2, allyVids: [ally, third],
        allyFromStart: true, expedition: opts.expedition !== false });
  }
  const stayLines = rec => (rec.log || []).filter(l => String(l).includes('(Stay decision)'));
  const marginOf = rec => {
    const fe = rec.fleeStay.firstEligible;
    if (!fe) return null;
    return fe.leaderMargin === 'Inf' ? Infinity : fe.leaderMargin;
  };

  // Narrow opt-in fires on margin>=2 fight (pool staged; default OFF).
  process.env.FLEESTAY = 'narrow';
  let defRec = null, defSeed = null;
  for (let rs = 1; rs <= 60 && !defRec; rs++) {
    stageFight();
    const r = fight(rs, herald);
    if (r && (r.fleeStay.fires | 0) >= 1) { defRec = r; defSeed = rs; }
  }
  ok(defRec, 'narrow: stay fires with FLEESTAY=narrow');
  console.log('  (narrow herald: rngSeed ' + defSeed + ', outcome ' + defRec.outcome +
    ', fires ' + defRec.fleeStay.fires + ', narrowChecks ' + defRec.fleeStay.narrowChecks +
    ', firstMargin ' + marginOf(defRec) + ')');
  eq(stayLines(defRec).length, 1, 'narrow: voiced exactly once');
  console.log('  voice: ' + stayLines(defRec)[0]);
  eq(defRec.fleeStay.on, true, 'narrow: on-flag true');
  eq(defRec.fleeStay.narrow, true, 'narrow: narrow-flag true');
  ok(defRec.fleeStay.narrowChecks >= defRec.fleeStay.fires,
    'narrow: narrowChecks >= fires');

  // Unset = narrow default (sim-narrowflip-b), identical to explicit.
  delete process.env.FLEESTAY;
  stageFight();
  const unsetRec = fight(defSeed, herald);
  ok((unsetRec.fleeStay.fires | 0) >= 1, 'unset: narrow fires by default');
  eq(unsetRec.fleeStay.on, true, 'unset: on-flag true');
  process.env.FLEESTAY = '0';
  stageFight();
  const offRec = fight(defSeed, herald);
  eq(offRec.fleeStay.fires | 0, 0, 'opt-out: no stay fires at FLEESTAY=0');
  eq(stayLines(offRec).length, 0, 'opt-out: no stay voice');
  eq(offRec.fleeStay.on, false, 'opt-out: on-flag false');
  ok(offRec.fleeStay.eligibleChecks >= 1, 'opt-out: eligible pool still counted');
  eq(JSON.stringify(unsetRec.log), JSON.stringify(defRec.log),
    'unset log byte-identical to explicit narrow');
  eq(unsetRec.outcome, defRec.outcome, 'unset outcome identical to explicit narrow');
  process.env.FLEESTAY = 'narrow';
  stageFight();
  const defAgain = fight(defSeed, herald);
  ok((defAgain.fleeStay.fires | 0) >= 1, 'narrow-again: fires again (deterministic)');
  process.env.FLEESTAY = '0';
  stageFight();
  const offAfter = fight(defSeed, herald);
  eq(JSON.stringify(offAfter.log), JSON.stringify(offRec.log),
    'off-after-narrow: log byte-identical to opt-out');
  eq(offAfter.outcome, offRec.outcome, 'off-after-narrow: outcome identical');

  delete process.env.FLEESTAY;
  delete process.env.CORPSEGEAR;
  console.log('test-corpseflip-b: ' + n + ' checks PASS (+ analyzer selftest 15)');
})().catch(e => { console.error(e.stack); process.exitCode = 1; });
