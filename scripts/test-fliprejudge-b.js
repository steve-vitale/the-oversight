// test-fliprejudge-b.js — staged proof for arm sim-fliprejudge-b, REPAIRED by
// sim-flipproof-b (prereg evidence/2026-12-05/sim-flipproof-b-prereg.md).
// History: combined flip measured, PILOT-NO-GO, flip reverted; this
// proof then pinned both defaults OFF. Substrate has since moved:
// sim-corpseflip-b flipped CORPSEGEAR default ON (opt-out =0, GO
// pooled, flip stands) and sim-narrowflip-b settled FLEESTAY
// default OFF (opt-in =narrow/=1, NO-GO pooled). This proof now
// pins CURRENT truth: unset CORPSEGEAR take fires+equips+voiced,
// =1 unchanged, =0 exact off byte-identity; FLEESTAY=narrow fires
// voiced once, =1 broad fires, unset inert byte-identical to =0;
// band fight (margin [1.25,2)) broad fires / narrow inert.
// Encounter-gear fixtures (Steve 2026-11-13): geared scholar WITH
// party, hatchet+hide villagers, tier-3 ally, haven corpse with
// tier>1 weapon — never fresh un-geared solo.
// Analyzer selftest + driver refusal spot checks included; the old
// fliprejudge driver was RETIRED by sim-flipdriver-b (2026-12-06): the
// combined flip is concept-dead, both levers priced singly, and the
// driver now refuses immediately in every env with a RETIRED
// message naming the single-lever successors (pinned below; the
// stale-regex refusal flipproof pinned is superseded).
// Run: node scripts/test-fliprejudge-b.js
'use strict';
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

let n = 0;
const eq = (a, b, m) => { assert.strictEqual(a, b, m); n++; };
const ok = (c, m) => { assert(c, m); n++; };

// Source pins: CORPSEGEAR opt-out shaped (default ON, corpseflip),
// FLEESTAY opt-in shaped (default OFF settled, narrowflip).
const ff = fs.readFileSync(path.join(__dirname, '..', 'src', 'js', 'fieldFights.js'), 'utf8');
ok(/process\.env\.FLEESTAY === 'narrow'/.test(ff), 'FLEESTAY narrow opt-in present (default OFF settled)');
ok(!/process\.env\.FLEESTAY === '0'/.test(ff), 'FLEESTAY no opt-out term (unset is off)');
ok(/process\.env\.FLEESTAY === '1'/.test(ff), 'FLEESTAY broad =1 term retained');
ok(/_fstLeaderMargin >= 2\.0/.test(ff), 'narrow leader-margin >=2.0 term present');
const vb = fs.readFileSync(path.join(__dirname, '..', 'src', 'js', 'villager-build.js'), 'utf8');
ok(/process\.env\.CORPSEGEAR === '0'/.test(vb), 'CORPSEGEAR opt-out ===0 (default ON, corpseflip)');
ok(!/process\.env\.CORPSEGEAR === '1'/.test(vb), 'CORPSEGEAR no opt-in term (unset is on)');

// Analyzer selftest (frozen bars pass/fail + insufficient).
execFileSync(process.execPath, [path.join(__dirname, 'analyze-fliprejudge-b.js'), '--selftest'],
  { stdio: 'pipe' });
n++;

// Driver refusals: the retired driver refuses EVERY env shape
// immediately (exit 2, RETIRED message naming successors) — empty
// env, after leg with env set, before leg without opt-outs, and
// the valid current-default after env alike. Same refusal-check
// count as the stale-regex pins these replace (sim-flipdriver-b).
function driverRefused(env, label) {
  let refused = false;
  try {
    execFileSync(process.execPath, [path.join(__dirname, 'fliprejudge-field-driver-b.js')],
      { stdio: 'pipe', env: Object.assign({ PATH: process.env.PATH }, env) });
  } catch (e) {
    const err = String(e.stderr);
    refused = e.status === 2 && /FLIPREJUDGE-B RETIRED/.test(err) &&
      /corpseflip-field-driver-b/.test(err) && /narrowstay-field-driver-b/.test(err) &&
      /narrowflip-field-driver-b\.js is itself RETIRED/.test(err) &&
      /sim-drivertruth-b/.test(err) && !/historical/.test(err) &&
      /CORPSEGEAR default ON/.test(err) &&
      /FLEESTAY\s+default OFF/.test(err);
  }
  ok(refused, label);
}
const substrate = { VETREENGAGE: '1', PARTYSIZE4: '1', FLEEREPAIR2: '1',
  FIGHTALLY2: '1', SENSEEXPED: '1', SPEARGATE: '1', BOWOPEN: '1',
  TIERSTRIKE: '1', PARTYSTART: '1', GEARACCESS: '1', HOLDERLAUNCH: '1',
  LEADSHIELD: '0', GRANTVOICE: '0', SEEDS: '123301', DAYS: '120', MODE: 'after' };
driverRefused({}, 'retired driver refuses empty env (RETIRED + successors named)');
driverRefused(Object.assign({}, substrate, { FLEESTAY: 'narrow' }),
  'retired driver refuses after leg with FLEESTAY set');
driverRefused(Object.assign({}, substrate, { CORPSEGEAR: '1' }),
  'retired driver refuses after leg with CORPSEGEAR set');
driverRefused(Object.assign({}, substrate, { GRANTVOICE: undefined }),
  'retired driver refuses without GRANTVOICE=0 pin');
driverRefused(Object.assign({}, substrate, { MODE: 'before' }),
  'retired driver refuses before leg without both opt-outs');
// The valid current-default after env (both unset = today's
// shipped defaults) is refused too — retirement is unconditional,
// not env-dependent. Pinned so nobody re-trusts the dead
// instrument because their env happened to be well-formed.
driverRefused(Object.assign({}, substrate),
  'retired driver refuses valid current-default after env (unconditional)');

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
  const { Game, loadFails } = await loadGame({ seed: 7, mode: 'fliprejudge-b-unit' });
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

  // Default ON (corpseflip): unset CORPSEGEAR take fires, equips,
  // voiced, tele.
  stageHome(55); stageCorpse('fc-0');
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
  stageHome(60); stageCorpse('fc-1');
  process.env.CORPSEGEAR = '1';
  nTake = takeLines().length;
  Game.villagerGearDay();
  eq(takeLines().length, nTake + 1, 'explicit =1: corpse take voiced (unchanged)');
  ok(!!holderOf('godslayer_spear'), 'explicit =1: villager equipped corpse weapon');
  eq(Game.state.corpses[0].items.length, 0, 'explicit =1: corpse weapon removed');
  eq(tele.length, 2, 'explicit =1: tele via=corpse fired again');

  // Opt-out: CORPSEGEAR=0 restores off byte-identity (notice may
  // fire on first pass; second pass must add nothing).
  stageHome(70); stageCorpse('fc-2');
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

  // Narrow opt-in fires on margin>=2 fight (default OFF settled).
  process.env.FLEESTAY = 'narrow';
  let defRec = null, defSeed = null;
  for (let rs = 1; rs <= 60 && !defRec; rs++) {
    stageFight();
    const r = fight(rs, herald);
    if (r && (r.fleeStay.fires | 0) >= 1) { defRec = r; defSeed = rs; }
  }
  ok(defRec, 'narrow: stay fires at FLEESTAY=narrow');
  console.log('  (narrow herald: rngSeed ' + defSeed + ', outcome ' + defRec.outcome +
    ', fires ' + defRec.fleeStay.fires + ', narrowChecks ' + defRec.fleeStay.narrowChecks +
    ', firstMargin ' + marginOf(defRec) + ')');
  eq(stayLines(defRec).length, 1, 'narrow: voiced exactly once');
  console.log('  voice: ' + stayLines(defRec)[0]);
  eq(defRec.fleeStay.on, true, 'narrow: on-flag true');
  eq(defRec.fleeStay.narrow, true, 'narrow: narrow-flag true');
  ok(defRec.fleeStay.narrowChecks >= defRec.fleeStay.fires,
    'narrow: narrowChecks >= fires');

  // Unset inert, byte-identical to =0 (default OFF settled).
  delete process.env.FLEESTAY;
  stageFight();
  const unsetRec = fight(defSeed, herald);
  eq(unsetRec.fleeStay.fires | 0, 0, 'unset: no stay fires (default OFF settled)');
  eq(unsetRec.fleeStay.on, false, 'unset: on-flag false');
  process.env.FLEESTAY = '0';
  stageFight();
  const offRec = fight(defSeed, herald);
  eq(offRec.fleeStay.fires | 0, 0, 'opt-out: no stay fires at FLEESTAY=0');
  eq(stayLines(offRec).length, 0, 'opt-out: no stay voice');
  eq(offRec.fleeStay.on, false, 'opt-out: on-flag false');
  ok(offRec.fleeStay.eligibleChecks >= 1, 'opt-out: eligible pool still counted');
  eq(JSON.stringify(unsetRec.log), JSON.stringify(offRec.log),
    'unset log byte-identical to =0');
  eq(unsetRec.outcome, offRec.outcome, 'unset outcome identical to =0');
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

  // Broad unchanged: band fight margin [1.25,2) — =1 fires,
  // narrow inert on identical seed+staging.
  let band = null;
  for (const leadHp of [100, 80, 65, 55, 45, 35]) {
    for (const mdef of [herald, strike]) {
      for (let rs = 1; rs <= 80 && !band; rs++) {
        process.env.FLEESTAY = '1';
        stageFight({ leadHp });
        const broad = fight(rs, mdef);
        if (!broad || (broad.fleeStay.fires | 0) < 1) continue;
        const m = marginOf(broad);
        if (!(m >= 1.25 && m < 2.0)) continue;
        process.env.FLEESTAY = 'narrow';
        stageFight({ leadHp });
        const def = fight(rs, mdef);
        if ((def.fleeStay.fires | 0) === 0 && def.fleeStay.eligibleRow) {
          band = { rs, mdef, leadHp, broad, def, margin: m };
        }
      }
      if (band) break;
    }
    if (band) break;
  }
  ok(band, 'band: broad-eligible margin [1.25,2) staged (broad fires, narrow inert)');
  if (band) {
    console.log('  (band: ' + band.mdef.id + ' rngSeed ' + band.rs + ' leadHp ' + band.leadHp +
      ' firstMargin ' + band.margin + ' broadFires ' + band.broad.fleeStay.fires +
      ' narrowFires ' + band.def.fleeStay.fires + ')');
    ok(band.broad.fleeStay.fires >= 1, 'band: broad FLEESTAY=1 fires (unchanged)');
    eq(band.broad.fleeStay.narrow, false, 'band: broad narrow-flag false');
    eq(band.def.fleeStay.fires | 0, 0, 'band: narrow does not fire');
    eq(stayLines(band.def).length, 0, 'band: narrow no stay voice');
    eq(band.def.fleeStay.eligibleRow, true,
      'band: narrow still counts broad eligible row (denominator unchanged)');
  }
  delete process.env.FLEESTAY;
  delete process.env.CORPSEGEAR;
  console.log('test-fliprejudge-b: ' + n + ' checks PASS (+ analyzer selftest 12)');
})().catch(e => { console.error(e.stack); process.exitCode = 1; });
