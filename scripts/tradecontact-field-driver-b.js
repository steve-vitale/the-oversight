// tradecontact-field-driver-b.js — arm sim-tradecontact-b:
// contact-verified re-judge of TRADEGIVEUP (prereg
// evidence/2026-12-12/sim-tradecontact-b-prereg.md). Screening
// runs MODE=before on pool blocks; selected seeds' before
// files are the control leg. Clone of tradegiveup driver; sole variable is
// TRADEGIVEUP=1 vs unset, TRADECOOL=2 both legs.
// Clone of tradestage-field-driver-b.js (substrate pins
// byte-preserved, census + capture ON BOTH legs, funnel +
// offered-choice + fit-input recorders both legs, plus trade
// offered/pending/outcome recorder both legs — pure reads,
// never records hidden ware-truth fields). SOLE VARIABLE:
// TRADEGIVEUP UNSET (before/control) vs =1 (after/treatment),
// TRADEPRICE=1 + TRADESTAGE=1 + TRADECOOL=2 BOTH legs
// substrate; MODE=equiv is the identity leg
// (TRADEGIVEUP=0 vs unset, prereg S2/S7). Shipped-default substrate BOTH legs:
// ROLEFIT ROLEVACANCY ROLETRIM TURNPICK ENDFILLER ACCEPTFLOOR
// ACCEPTRATION ROLEPICK UNSET (labels null; env -i discipline).
// Capture cap 250000 BOTH legs. Policy RISK-AWARE, 120d
// win-truncated. OUTDIR relative to evidence/2026-12-12/.
'use strict';
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const { execSync } = require('child_process');
const REPO = process.env.REPO || path.join(__dirname, '..');
const { loadGame, setupGame, runDays, quietLog } = require(path.join(REPO, 'scripts', 'sim-harness'));
const { riskAware } = require(path.join(REPO, 'scripts', 'policies', 'risk-aware'));
const VF = require(path.join(REPO, 'scripts', 'vetfirst-instrument-20261111'));
// PARTYDMG: the weapon taxonomy is defined ONCE, in the spearopen
// analyzer — weaponClass / ammoCapable / loadDefs via require, so
// the driver and the analyzer can never drift apart on what counts
// as a spear or an ammo-capable weapon.
const { weaponClass, ammoCapable, loadDefs } = require(path.join(REPO, 'scripts', 'analyze-spearopen-a'));
const ITEM_DEFS = loadDefs();

const SEEDS = (process.env.SEEDS ? process.env.SEEDS.split(',').map(function (s) { return parseInt(s.trim(), 10); }) : []).filter(Number.isFinite);
const DAYS = parseInt(process.env.DAYS || '120', 10) || 120;
const RUN = process.env.RUN || 'tradecontact-b';
const MODE = process.env.MODE || 'before';
const OUTDIR = process.env.OUTDIR || ('perseed-tradecontact-b-before');
const CAPTURE_ON = true; // capture ON both legs; sole variable is TRADEGIVEUP
const TALK_ENV = (process.env.COMPETENT_TALK != null ? process.env.COMPETENT_TALK : null);
const TURNPICK_ENV = (process.env.TURNPICK != null ? process.env.TURNPICK : null);
const ENDFILLER_ENV = (process.env.ENDFILLER != null ? process.env.ENDFILLER : null);
const ROLEFIT_ENV = (process.env.ROLEFIT != null ? process.env.ROLEFIT : null);
const ROLEPICK_ENV = (process.env.ROLEPICK != null ? process.env.ROLEPICK : null);
const ACCEPTFLOOR_ENV = (process.env.ACCEPTFLOOR != null ? process.env.ACCEPTFLOOR : null);
const ROLEVACANCY_ENV = (process.env.ROLEVACANCY != null ? process.env.ROLEVACANCY : null);
const ROLETRIM_ENV = (process.env.ROLETRIM != null ? process.env.ROLETRIM : null);
const ACCEPTRATION_ENV = (process.env.ACCEPTRATION != null ? process.env.ACCEPTRATION : null);
const TRADEPRICE_ENV = (process.env.TRADEPRICE != null ? process.env.TRADEPRICE : null);
const TRADESTAGE_ENV = (process.env.TRADESTAGE != null ? process.env.TRADESTAGE : null);
const TRADECOOL_ENV = (process.env.TRADECOOL != null ? process.env.TRADECOOL : null);
const TRADEGIVEUP_ENV = (process.env.TRADEGIVEUP != null ? process.env.TRADEGIVEUP : null);
const RAISER_ENV = (process.env.RAISER_SEAT != null ? process.env.RAISER_SEAT : null);
const NOADVANCE_ENV = (process.env.CONTEST_NOADVANCE_GUARD != null ? process.env.CONTEST_NOADVANCE_GUARD : null);
const CENSUS_ENV = (process.env.SECONDLINK_CENSUS != null ? process.env.SECONDLINK_CENSUS : null);
const CENSUS_ON = CENSUS_ENV === '1';
const RECORDER_ON = process.env.LAUNCHPARTY_RECORDER !== 'off';
// SEEDLAND (sim-seedland-b): the fieldFight watch is wave >= 4
// (wave-5 encounters are recorded in v4encounters alongside wave-4)
// and each encounter row carries `origin`, read from the call stack
// at the wrap with the gatelever driver's fightOrigin taxonomy.
// LAUNCHPARTY: hard-on in this driver (SEEDLAND = true below), per prereg.
// Both additions are pure reads (no RNG, no game-state writes).
// LAUNCHSURVIVE (sim-launchsurvive-a): when LAUNCHSURVIVE=1 the
// per-day launch tracker runs (v4launchTrack rows — holder /
// companion nodes, last-known tile, target persistence; see
// recordLaunchTrack below) AND the SEEDLAND semantics apply even
// when SEEDLAND is unset, so a tracker run can never be
// misconfigured into an unjudgeable corpus. Flag unset = no tracker
// rows at all (no `v4launchTrack` key on the output).
const LAUNCHSURVIVE = process.env.LAUNCHSURVIVE === '1';
const SEEDLAND = true; // LAUNCHPARTY: SEEDLAND semantics hard-on (wave>=4 encounters + origin), per prereg.

// MODE is validated in main() (the CLI path) only, so the proof test
// can require this module in-process without setting MODE.

// Wave-4 id set (frozen list from src/data/monsters.json, wave 4 —
// re-read live so the recorder refuses a stale roster silently).
const W4_IDS_FROZEN = ['congregation', 'strike', 'influencer', 'audit', 'reunion', 'suburb', 'eulogy', 'algorithm', 'eater', 'herald'];
function loadWave4Ids() {
  try {
    const raw = JSON.parse(fs.readFileSync(path.join(REPO, 'src', 'data', 'monsters.json'), 'utf8'));
    const list = raw.monsters || raw;
    return list.filter(function (m) { return m.wave === 4; }).map(function (m) { return m.id; }).sort();
  } catch (e) { return W4_IDS_FROZEN.slice().sort(); }
}
const W4_SET = new Set(loadWave4Ids());

let ANCHOR = 'unknown';
try { ANCHOR = execSync('git rev-parse HEAD', { cwd: REPO }).toString().trim(); } catch (e) {}
let POLICY_SHA = 'unknown';
try { POLICY_SHA = crypto.createHash('sha256').update(fs.readFileSync(path.join(REPO, 'scripts', 'policies', 'risk-aware.js'), 'utf8')).digest('hex').slice(0, 12); } catch (e) {}
// TRIODROUGHT: sha of the file that carries the lever, so each corpus
// file self-describes whether it ran with the writeCommit carry.
let BRAIN_SHA = 'unknown';
let CARRY_PRESENT = false;
try {
  const brainSrc = fs.readFileSync(path.join(REPO, 'src', 'js', 'villager-brain.js'), 'utf8');
  BRAIN_SHA = crypto.createHash('sha256').update(brainSrc).digest('hex').slice(0, 12);
  CARRY_PRESENT = /companion2:\s*chosen\.companion2\s*\|\|\s*null/.test(brainSrc);
} catch (e) {}
// SENSEEXPED-SENSE: sha of the file that carries the sense fix + whether
// the launch preference is in it, so each corpus file self-describes the
// code it ran under. The flag itself is recorded per file below.
// (SENSEEXPED=1 is the LANDED successor of the old LAUNCHPARTY sense —
// same effect, better membership rule; see the prereg §0 correction.)
let WIRING_SHA = 'unknown';
let SENSE_PRESENT = false;
try {
  const wiringSrc = fs.readFileSync(path.join(REPO, 'src', 'js', 'party-wiring.js'), 'utf8');
  WIRING_SHA = crypto.createHash('sha256').update(wiringSrc).digest('hex').slice(0, 12);
  SENSE_PRESENT = /SENSEEXPED/.test(wiringSrc) && /exped/.test(wiringSrc) && /villagerFightAllies/.test(wiringSrc);
} catch (e) {}
const SENSEEXPED_ON = process.env.SENSEEXPED === '1';
const BOWOPEN_ON = process.env.BOWOPEN === '1';
const SPEARGATE_ON = process.env.SPEARGATE === '1';
// BOWOPEN: sha of the file that carries the bow-staging mechanism +
// whether it is in it, so each corpus file self-describes the code it
// ran under. The flag itself is recorded per file below.
let GAME_SHA = 'unknown';
let BOWOPEN_PRESENT = false;
let SPEARGATE_PRESENT = false;
try {
  const gameSrc = fs.readFileSync(path.join(REPO, 'src', 'js', 'game.js'), 'utf8');
  GAME_SHA = crypto.createHash('sha256').update(gameSrc).digest('hex').slice(0, 12);
  BOWOPEN_PRESENT = /BOWOPEN/.test(gameSrc) && /villagerStageBow/.test(gameSrc);
  SPEARGATE_PRESENT = /SPEARGATE/.test(gameSrc) && /villagerStageBow/.test(gameSrc) && /volleyWeaponOf/.test(gameSrc);
} catch (e) {}
const FIGHTALLY2_ON = process.env.FIGHTALLY2 === '1';
// PARTYSTART: sha of the file that carries the substrate lever +
// whether it is in it, so each corpus file self-describes the
// code it ran under. The flag itself is recorded per file below.
const PARTYSTART_ON = process.env.PARTYSTART === '1';
let AGENCY_SHA = 'unknown';
let PARTYSTART_PRESENT = false;
try {
  const agencySrc = fs.readFileSync(path.join(REPO, 'src', 'js', 'villager-agency.js'), 'utf8');
  AGENCY_SHA = crypto.createHash('sha256').update(agencySrc).digest('hex').slice(0, 12);
  PARTYSTART_PRESENT = /PARTYSTART/.test(agencySrc) && /_partyStart/.test(agencySrc);
} catch (e) {}
// TIERSTRIKE: sha of the file that carries THIS arm's lever +
// whether it is in it. Same self-description as PARTYSTART above.
let FIGHTS_SHA = 'unknown';
let TIERSTRIKE_PRESENT = false;
let TIERSTRIKE_DEFAULT_ON = false;
try {
  const fightsSrc = fs.readFileSync(path.join(REPO, 'src', 'js', 'fieldFights.js'), 'utf8');
  FIGHTS_SHA = crypto.createHash('sha256').update(fightsSrc).digest('hex').slice(0, 12);
  TIERSTRIKE_PRESENT = /TIERSTRIKE/.test(fightsSrc) && /tierStrikeOn/.test(fightsSrc);
  // The source-declared default: `var tierStrikeOn = true` once the
  // enablement flip lands, `= false` before it. Effective state =
  // env '1' forces on, env '0' forces off, unset follows the
  // declared default — mirroring the engine gate in both eras.
  TIERSTRIKE_DEFAULT_ON = /var tierStrikeOn = true/.test(fightsSrc);
} catch (e) {}
const TIERSTRIKE_ENV = (process.env.TIERSTRIKE != null ? process.env.TIERSTRIKE : null);
// REALARMOR (sim-realarmor-b): this arm's lever — hopeless race reads
// actual armor instead of protection 4. Before leg unset, after =1.
let REALARMOR_PRESENT = false;
let REALARMOR_DEFAULT_ON = false;
try { const _raSrc = fs.readFileSync(path.join(REPO, 'src', 'js', 'fieldFights.js'), 'utf8');
  REALARMOR_PRESENT = /REALARMOR/.test(_raSrc) && /realArmorOn/.test(_raSrc);
  // The source-declared default: `var realArmorOn = true` once the
  // enablement flip lands, `= false` before it. Effective state =
  // env '1' forces on, env '0' forces off, unset follows the
  // declared default — mirroring the engine gate in both eras
  // (TIERSTRIKE pattern, sim-realarmor2-b prereg §1).
  REALARMOR_DEFAULT_ON = /var realArmorOn = true/.test(_raSrc); } catch (e) {}
const REALARMOR_ENV = (process.env.REALARMOR != null ? process.env.REALARMOR : null);
const REALARMOR_ON = REALARMOR_ENV === '1' || (REALARMOR_ENV !== '0' && REALARMOR_DEFAULT_ON);
const TIERSTRIKE_ON = TIERSTRIKE_ENV === '1' || (TIERSTRIKE_ENV !== '0' && TIERSTRIKE_DEFAULT_ON);
// GEARACCESS (sim-gearaccess-b): this arm's contingent lever flag.
// Before leg unset, after =1. Present = lever code in villager-build.js
// or game.js (checked at after-leg start; census leg may predate it).
const GEARACCESS_ENV = (process.env.GEARACCESS != null ? process.env.GEARACCESS : null);
const GEARACCESS_ON = GEARACCESS_ENV === '1';
let GEARACCESS_PRESENT = false;
try { GEARACCESS_PRESENT = /GEARACCESS/.test(fs.readFileSync(path.join(REPO, 'src', 'js', 'villager-build.js'), 'utf8')) || /GEARACCESS/.test(fs.readFileSync(path.join(REPO, 'src', 'js', 'game.js'), 'utf8')); } catch (e) {}
// HOLDERLAUNCH (sim-standing199-b): paired lever flag. Before leg
// unset, after =1 (with GEARACCESS=1). Present = lever code in
// companion-score.js + win-plan.js.
const HOLDERLAUNCH_ENV = (process.env.HOLDERLAUNCH != null ? process.env.HOLDERLAUNCH : null);
const HOLDERLAUNCH_ON = HOLDERLAUNCH_ENV === '1';
let HOLDERLAUNCH_PRESENT = false;
try { HOLDERLAUNCH_PRESENT = /HOLDERLAUNCH/.test(fs.readFileSync(path.join(REPO, 'src', 'js', 'companion-score.js'), 'utf8')) && /HOLDERLAUNCH/.test(fs.readFileSync(path.join(REPO, 'src', 'js', 'win-plan.js'), 'utf8')) && /HOLDERLAUNCH/.test(fs.readFileSync(path.join(REPO, 'src', 'js', 'villager-brain.js'), 'utf8')) && /HOLDERLAUNCH/.test(fs.readFileSync(path.join(REPO, 'src', 'js', 'villager-agency.js'), 'utf8')); } catch (e) {}
// LEADSHIELD (sim-leadshield-b): this arm's lever flag. Before leg
// explicit =0 (pair-only), after =1. Present = lever code in
// fieldFights.js (checked both legs; OFF leg must still carry it).
const LEADSHIELD_ENV = (process.env.LEADSHIELD != null ? process.env.LEADSHIELD : null);
const LEADSHIELD_ON = LEADSHIELD_ENV === '1';
let LEADSHIELD_PRESENT = false;
try { const _lsSrc = fs.readFileSync(path.join(REPO, 'src', 'js', 'fieldFights.js'), 'utf8');
  LEADSHIELD_PRESENT = /LEADSHIELD/.test(_lsSrc) && /leadShieldOn/.test(_lsSrc) && /leadShieldFires/.test(_lsSrc) &&
    /leadShieldOn && wave >= 4/.test(_lsSrc) && /eligibleBlows/.test(_lsSrc) && /fleeBeforeBlow/.test(_lsSrc); } catch (e) {}
const CHAMPRESTRAINT_ENV = (process.env.CHAMPRESTRAINT != null ? process.env.CHAMPRESTRAINT : null);
// FLEESTAY (sim-fleestay-b): this arm's lever flag. Before leg
// explicit =0 (pair-only), after =1. Present = lever code in
// fieldFights.js + expedition tag in villager-agency.js.
const FLEESTAY_ENV = (process.env.FLEESTAY != null ? process.env.FLEESTAY : null);
const FLEESTAY_ON = (FLEESTAY_ENV === '1' || FLEESTAY_ENV === 'narrow'); // stayrepeat: FLEESTAY=narrow pinned both legs
const STAYVOICE_ENV = (process.env.STAYVOICE != null ? process.env.STAYVOICE : null);
const STAYSEVERITY_ENV = (process.env.STAYSEVERITY != null ? process.env.STAYSEVERITY : null);
const PRIZEORDER_ENV = (process.env.PRIZEORDER != null ? process.env.PRIZEORDER : null);
const STAYREPEAT_ENV = (process.env.STAYREPEAT != null ? process.env.STAYREPEAT : null);
const CORPSEGEAR_ENV = (process.env.CORPSEGEAR != null ? process.env.CORPSEGEAR : null);
const CORPSEGEAR_ON = CORPSEGEAR_ENV !== '0'; // stayrepeat: default ON, =0 opts out
let FLEESTAY_PRESENT = false;
try { const _fsSrc = fs.readFileSync(path.join(REPO, 'src', 'js', 'fieldFights.js'), 'utf8');
  const _agSrc = fs.readFileSync(path.join(REPO, 'src', 'js', 'villager-agency.js'), 'utf8');
  const _vbSrc = fs.readFileSync(path.join(REPO, 'src', 'js', 'villager-build.js'), 'utf8');
  FLEESTAY_PRESENT = /FLEESTAY/.test(_fsSrc) && /fleeStayOn/.test(_fsSrc) && /fleeStayNarrow/.test(_fsSrc) && /narrowChecks/.test(_fsSrc) && /eligibleChecks/.test(_fsSrc) && /STAYVOICE/.test(_fsSrc) && /stayVoiceOn/.test(_fsSrc) && /STAYSEVERITY/.test(_fsSrc) && /staySeverityOn/.test(_fsSrc) && /STAYREPEAT/.test(_fsSrc) && /stayRepeatOn/.test(_fsSrc) &&
    /process\.env\.FLEESTAY === 'narrow'/.test(_fsSrc) && /process\.env\.CORPSEGEAR === '0'/.test(_vbSrc) &&
    /expedition: true/.test(_agSrc); } catch (e) {}
const GRANTVOICE_ENV = (process.env.GRANTVOICE != null ? process.env.GRANTVOICE : null);
const COURT_ANSWER_ENV = (process.env.COURT_ANSWER != null ? process.env.COURT_ANSWER : null);
const COUNTER_ANSWER_ENV = (process.env.COUNTER_ANSWER != null ? process.env.COUNTER_ANSWER : null);
let COURT_PRESENT = false, COUNTER_PRESENT = false;
try { const _all = fs.readdirSync(path.join(REPO,'src','js')).filter(f=>f.endsWith('.js')).map(f=>fs.readFileSync(path.join(REPO,'src','js',f),'utf8')).join('\n');
  COURT_PRESENT = /COURT_ANSWER/.test(_all); COUNTER_PRESENT = /COUNTER_ANSWER/.test(_all); } catch (e) {}
let STANDING_MARKER = false;
try { STANDING_MARKER = fs.readFileSync(path.join(REPO, 'src', 'js', 'standing.js'), 'utf8').indexOf('ROSTER CHECK') !== -1; } catch (e) {}

function sleepMs(ms) {
  try { Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms); }
  catch (e) {
    const t0 = process.hrtime.bigint();
    while (process.hrtime.bigint() - t0 < BigInt(ms) * 1000000n) {}
  }
}
// The host write flap (2026-11-19, this arm): file writes fail EPERM in
// minutes-long windows while the process keeps running. A failed
// process.stdout.write to a FILE raises an unhandled 'error' event on
// the SyncWriteStream and kills the whole run (ctl leg, seeds 105906-7:
// the @@FALLBACK dump itself threw EPERM and crashed node mid-leg).
// Swallow stream errors so a refused log/fallback write can never kill
// the sim — the per-seed corpus files are the source of truth and are
// verified after the run, never the log.
process.stdout.on('error', function () {});
process.stderr.on('error', function () {});
function writeRobust(filePath, data) {
  const tmp = filePath + '.tmp-' + process.pid;
  for (let i = 0; i < 2400; i++) { // 2400 x 250ms = 10 min: ride out a flap window
    try {
      if (fs.existsSync(filePath)) {
        fs.writeFileSync(filePath, data);
        const back = fs.readFileSync(filePath, 'utf8');
        if (back.length !== data.length) throw new Error('readback length mismatch');
        return true;
      }
      fs.writeFileSync(tmp, data);
      const back = fs.readFileSync(tmp, 'utf8');
      if (back.length !== data.length) throw new Error('readback length mismatch');
      fs.renameSync(tmp, filePath);
      return true;
    } catch (e) {
      sleepMs(250);
    }
  }
  // No stdout fallback dump: during a flap the dump itself throws EPERM
  // on the log stream and kills the run (see header note). The sim is
  // deterministic per seed — a lost seed is re-run after the flap clears.
  return false;
}

function gday(Game) { try { return ((Game.state || {}).scholar || {}).day || 0; } catch (e) { return 0; } }
function safe(fn, fallback) { try { const v = fn(); return v === undefined ? fallback : v; } catch (e) { return fallback; } }

// gearOfReplica(Game, vid): the win-plan gear read, replicated here as
// pure reads (win-plan.js gearOf is module-internal). Used ONLY to
// record the gate's / party's inputs — never to decide anything.
function gearOfReplica(Game, vid) {
  try {
    let person = null;
    try { if (Game.getPerson) person = Game.getPerson(vid); } catch (e) {}
    if (!person) { try { if (Game.vpOf) person = Game.vpOf(vid); } catch (e) {} }
    if (!person) return { armed: false, armored: false, armorP: 0, weaponB: 0 };
    const S = (typeof globalThis !== 'undefined' ? globalThis.Scattering : null) || {};
    const eq = S.equipment || null;
    const items = (Game.data && Game.data.items) || [];
    let armorP = 0, weaponB = 0;
    try { armorP = (eq && eq.armorOf) ? (eq.armorOf(person, items) || 0) : 0; } catch (e) {}
    try { weaponB = (eq && eq.weaponBonusOf) ? (eq.weaponBonusOf(person, items) || 0) : 0; } catch (e) {}
    let carriesWeapon = false;
    try {
      for (let i = 0; i < ((person.items || []).length); i++) {
        const ent = person.items[i] || {};
        const iid = ent.itemId || ent.id || ent;
        let def = null;
        for (let j = 0; j < items.length; j++) if (items[j] && items[j].id === iid) { def = items[j]; break; }
        if (def && def.weapon) { carriesWeapon = true; break; }
      }
    } catch (e) {}
    return { armed: !!(weaponB > 0 || carriesWeapon), armored: armorP > 0, armorP: armorP, weaponB: weaponB };
  } catch (e) { return { armed: false, armored: false, armorP: 0, weaponB: 0 }; }
}

// ---- DAMAGE-B helper (module scope: the proof test requires it) ----
// fleeBranchOf(rec, outcome): the flee-branch tag for a fight record.
// Reads the FULL fight log + the wise flag — never fleeHopeless alone
// (the floor flee sets fleeHopeless=hopeless) and never fleeLearn
// alone (a learn-intent fight can still end on the hopeless branch).
// Order: committed-floor, trick-leave, learn, hopeless, floor, other.
function fleeBranchOf(rec, outcome) {
  const log = (rec && rec.log) || [];
  const joined = log.map(function (s) { return String(s); }).join('\n');
  if (joined.indexOf('(Committed-finish floor)') >= 0) return 'committed-floor';
  if (rec && rec.fleeWise) return 'trick-leave';
  if (joined.indexOf('has seen enough') >= 0) return 'learn';
  if (joined.indexOf('sees how this ends') >= 0) return 'hopeless';
  if (joined.indexOf('is past holding') >= 0) return 'floor';
  if (outcome === 'vFlee') return 'other';
  return null;
}
// fleeClassFields(rec, outcome): the flee-classification fields for
// a fight record, as one object — shared by the v4encounters row and
// the w4dmgFights rich row, so the two row types can never disagree
// about a fight. Straight from the fight record (the engine's own
// numbers — never snapshots). fleeBranch comes from fleeBranchOf
// (full log + wise flag, never fleeHopeless/fleeLearn alone).
function fleeClassFields(rec, outcome) {
  const f = { mHpLeft: null, vHpLeft: null, fleeHopeless: null,
    everWinning: false, everHopeless: false, minHpFrac: null,
    vTakenP4: null, vHpHypoLeft: null, committedFinish: false,
    fleeguardHold: 0, doorHold: 0, fleeBranch: null,
    realArmor: null, vTakenReal: null, allyTakenReal: null };
  if (!rec) return f;
  try { f.mHpLeft = (rec.mHpLeft != null ? rec.mHpLeft | 0 : null); } catch (e) {}
  try { f.vHpLeft = (rec.vHpLeft != null ? rec.vHpLeft | 0 : null); } catch (e) {}
  try { f.fleeHopeless = (rec.fleeHopeless != null ? !!rec.fleeHopeless : null); } catch (e) {}
  try { f.everWinning = !!rec.everWinning; } catch (e) {}
  try { f.everHopeless = !!rec.everHopeless; } catch (e) {}
  try { f.minHpFrac = (rec.minHpFrac != null ? +rec.minHpFrac.toFixed(2) : null); } catch (e) {}
  try { f.vTakenP4 = (rec.vTakenP4 != null ? rec.vTakenP4 | 0 : null); } catch (e) {}
  try { f.realArmor = rec.realArmor ? { on: !!rec.realArmor.on, leadArmor: rec.realArmor.leadArmor } : null; } catch (e) {}
  try { f.vTakenReal = (rec.vTakenReal != null ? rec.vTakenReal | 0 : null); } catch (e) {}
  try { f.allyTakenReal = (rec.allyTakenReal != null ? rec.allyTakenReal | 0 : null); } catch (e) {}
  try { f.vHpHypoLeft = (rec.vHpHypoLeft != null ? rec.vHpHypoLeft | 0 : null); } catch (e) {}
  try { f.committedFinish = !!rec.committedFinish; } catch (e) {}
  try { f.fleeguardHold = (rec.fleeguardHold != null ? rec.fleeguardHold | 0 : 0); } catch (e) {}
  try { f.doorHold = (rec.doorHold != null ? rec.doorHold | 0 : 0); } catch (e) {}
  try { f.fleeBranch = fleeBranchOf(rec, outcome); } catch (e) { f.fleeBranch = (outcome === 'vFlee' ? 'other' : null); }
  return f;
}
// ---- PARTYDMG helpers (module scope: the proof test requires them) ----
// ammoCountOf(person, ammoId): units of one ammo id in a person's
// pack (string entries count 1, object entries count units).
function ammoCountOf(person, ammoId) {
  let n = 0;
  try {
    for (let i = 0; i < ((person && person.items) || []).length; i++) {
      const ent = person.items[i];
      const eid = (typeof ent === 'string') ? ent : (ent && (ent.itemId || ent.id || ent.material));
      if (eid === ammoId) n += (typeof ent === 'string') ? 1 : (ent.units || 1);
    }
  } catch (e) {}
  return n;
}
// rangedKitOf(Game, vid): the ranged-slot weapon + its ammo on hand,
// read live (the same pure read the fieldFight wrap does at entry).
// { rangedId, ammo } — null/0 when nothing sits in the ranged slot.
function rangedKitOf(Game, vid) {
  try {
    const vp = (Game.getPerson ? Game.getPerson(vid) : null);
    const S = (typeof globalThis !== 'undefined' ? globalThis.Scattering : null) || {};
    if (!vp || !S.equipment || !S.equipment.rangedWeaponOf) return { rangedId: null, ammo: 0 };
    const rw = S.equipment.rangedWeaponOf(vp, Game.data.items);
    if (!rw) return { rangedId: null, ammo: 0 };
    const rangedId = rw.itemId || rw.id || null;
    let ammo = 0;
    try {
      const defs = Game.data.items || [];
      let rdef = null;
      for (let i = 0; i < defs.length; i++) if (defs[i] && defs[i].id === rangedId) { rdef = defs[i]; break; }
      const ammoId = (rdef && rdef.weapon && rdef.weapon.ammo) || null;
      if (ammoId) ammo = ammoCountOf(vp, ammoId);
    } catch (e) {}
    return { rangedId: rangedId, ammo: ammo };
  } catch (e) { return { rangedId: null, ammo: 0 }; }
}
// ---- PARTYDMG helpers (module scope: the proof test requires them) ----
// refNameOf(Game, vid): the engine's own fight-log name rule
// (fieldFights.js:761-767) — firstRef for non-player villagers,
// first word of displayName for the player. The analyzer parses
// strike lines by these names, so the driver must record the same
// names the log lines carry. Falls back to 'Someone', exactly as
// the engine does.
function refNameOf(Game, vid) {
  try {
    if (Game.firstRef && vid !== Game.villagerId) return Game.firstRef(vid);
    return (Game.displayName ? Game.displayName(vid).split(' ')[0] : 'Someone');
  } catch (e) { return 'Someone'; }
}
// fighterKitOf(Game, vid): the full strike kit of one fighter at
// fight entry — melee + ranged weapon ids, their live bonuses and
// weapon classes, the folded wb, and armor. wb replicates the
// engine's fold-in verbatim (fieldFights.js:642-644):
//   wb = round((weaponBonusOf(vp,'melee') + weaponBonusOf(vp,'ranged')) / 2)
// The same vp source the engine uses (Game.getPerson, as
// rangedKitOf does) and the same item defs. Pure reads; never
// throws into the caller. Exported for the proof test.
function fighterKitOf(Game, vid) {
  try {
    const vp = (Game.getPerson ? Game.getPerson(vid) : null);
    const S = (typeof globalThis !== 'undefined' ? globalThis.Scattering : null) || {};
    const items = (Game.data && Game.data.items) || [];
    let meleeId = null, meleeBonus = 0, rangedId = null, rangedBonus = 0, armorP = 0;
    try {
      if (S.equipment && S.equipment.meleeWeaponOf) {
        const me = S.equipment.meleeWeaponOf(vp, items);
        if (me) meleeId = me.itemId || me.id || null;
      }
    } catch (e) {}
    try {
      if (S.equipment && S.equipment.rangedWeaponOf) {
        const rw = S.equipment.rangedWeaponOf(vp, items);
        if (rw) rangedId = rw.itemId || rw.id || null;
      }
    } catch (e) {}
    try {
      if (S.equipment && S.equipment.weaponBonusOf) {
        meleeBonus = S.equipment.weaponBonusOf(vp, items, 'melee') || 0;
        rangedBonus = S.equipment.weaponBonusOf(vp, items, 'ranged') || 0;
      }
    } catch (e) {}
    try { if (S.equipment && S.equipment.armorOf) armorP = S.equipment.armorOf(vp, items) || 0; } catch (e) {}
    let ammo = 0;
    try {
      if (rangedId) {
        let rdef = null;
        for (let i = 0; i < items.length; i++) if (items[i] && items[i].id === rangedId) { rdef = items[i]; break; }
        const ammoId = (rdef && rdef.weapon && rdef.weapon.ammo) || null;
        if (ammoId) ammo = ammoCountOf(vp, ammoId);
      }
    } catch (e) {}
    const wb = Math.round(((meleeBonus | 0) + (rangedBonus | 0)) / 2);
    return { vid: vid, name: refNameOf(Game, vid),
      meleeId: meleeId, meleeBonus: meleeBonus, meleeClass: weaponClass(meleeId, ITEM_DEFS),
      rangedId: rangedId, rangedBonus: rangedBonus, rangedClass: weaponClass(rangedId, ITEM_DEFS),
      ammo: ammo, wb: wb, armorP: armorP };
  } catch (e) { return { vid: vid, name: 'Someone', meleeId: null, meleeBonus: 0, meleeClass: 'none', rangedId: null, rangedBonus: 0, rangedClass: 'none', ammo: 0, wb: 0, armorP: 0 }; }
}
// partyStats(Game, party): wave-3+ killers + armed counts for a party
// list (the win-plan gear read, replicated as pure reads).
function partyStats(Game, party) {
  let killers = 0, armed = 0;
  for (const pid of (party || [])) {
    if (isWave3Killer(Game, pid)) killers++;
    if (gearOfReplica(Game, pid).armed) armed++;
  }
  return { killers: killers, armed: armed };
}
function isWave3Killer(Game, vid) {
  try {
    const log = (Game.state && Game.state.waveKillLog) || [];
    for (let i = 0; i < log.length; i++) if (log[i] && log[i].by === vid && ((log[i].w | 0) >= 3)) return true;
  } catch (e) {}
  return false;
}

// ---- SEEDPATHS helpers (module scope: the proof test requires them) ----
// The four winPlanSeedFromFight call sites (verified in this tree;
// line numbers drift daily, the call TEXT is the anchor):
//   world-tick  — src/js/game.js resolveWildMonsterEncounter, outcome
//                 'fled' (the re-landed 13-line VETPARTY block).
//   agency-evade — src/js/villager-agency.js expeditionMonster, outcome
//                 'evaded'.
//   agency-flee — src/js/villager-agency.js expeditionMonster, outcome
//                 'fled'.
//   gate-avoid  — src/js/win-plan.js winPlanFightGate, outcome 'avoided'.
// The outcome alone does NOT disambiguate: 'fled' is shared by the
// world-tick and agency-flee sites. The stack does: the world-tick
// caller is resolveWildMonsterEncounter, the agency caller is
// expeditionMonster in villager-agency.js, the gate caller is
// winPlanFightGate in win-plan.js. Anything that matches no rule is
// an explicit 'unknown-*' path (never a silent default) so the
// analyzer can name it as the reason an instance is unattributed.
// firstCallerFrame(stack): the first stack frame BELOW the wrap
// itself (the wrap's own frame + the Error-construction frame are
// skipped), truncated — recorded on the row so an unknown path can
// be audited by hand.
// classifySeedPath(outcome, stack): pure string match, no game state.
const SEED_PATHS = ['world-tick', 'agency-evade', 'agency-flee', 'gate-avoid'];
function firstCallerFrame(stack) {
  try {
    const lines = String(stack || '').split('\n').slice(1);
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i] || '';
      // Skip the wrap's own frame (this driver file, the
      // winPlanSeedFromFight assignment) and the Error frame.
      if (line.indexOf('partydmg-driver-a.js') !== -1) continue;
      if (line.indexOf('launchparty-caller') !== -1) continue;
      return line.trim().slice(0, 200);
    }
    return null;
  } catch (e) { return null; }
}
function classifySeedPath(outcome, stack) {
  const st = String(stack || '');
  const hasWorldTick = st.indexOf('resolveWildMonsterEncounter') !== -1;
  const hasAgency = st.indexOf('villager-agency') !== -1 || st.indexOf('expeditionMonster') !== -1;
  if (outcome === 'evaded') {
    if (hasAgency) return 'agency-evade';
    return 'unknown-evaded-no-agency-frame';
  }
  if (outcome === 'avoided') {
    if (st.indexOf('winPlanFightGate') !== -1 || st.indexOf('win-plan.js') !== -1) return 'gate-avoid';
    return 'unknown-avoided-no-gate-frame';
  }
  if (outcome === 'fled') {
    if (hasWorldTick) return 'world-tick';
    if (hasAgency) return 'agency-flee';
    return 'unknown-fled-no-caller';
  }
  return 'unknown-outcome:' + String(outcome);
}

// fightOrigin(stackOverride): the fieldFight caller, read from the
// call stack at the wrap — the same caller taxonomy as the gatelever
// driver's fightOrigin (`expedition` | `world-tick` | `patrol` |
// `aid` | `other:<fn>` | `unclassified`), skipping this driver's own
// frames (and the sim-harness + the game's own fieldFight deed wrap,
// which is not a caller). Pure read: no RNG, no game-state writes.
// Only used when SEEDLAND=1. stackOverride (a stack string) exists
// for the proof test's fixtures; production calls it with no args.
function fightOrigin(stackOverride) {
  try {
    const st = stackOverride != null ? String(stackOverride) : (new Error().stack || '');
    const lines = st.split('\n').slice(1);
    for (const ln of lines) {
      const m = ln.match(/at\s+(?:[A-Za-z_$][\w$]*\.)?([A-Za-z_$][\w$]*)\s+\(([^)]+)\)/) ||
                ln.match(/at\s+([^\s(]+)\s+\(([^)]+)\)/);
      if (!m) continue;
      const fn = m[1] || '';
      const file = m[2] || '';
      if (file.indexOf('partydmg-driver-a.js') !== -1) continue;
      if (file.indexOf('sim-harness') !== -1) continue;
      if (file.indexOf('src/js/') === -1 && file.indexOf('src\\js\\') === -1) continue;
      // The game's own fieldFight deed wrap (progression.js) — not a
      // caller. Keep walking to the real caller below it.
      if (fn === 'fieldFight') continue;
      if (fn === 'expeditionMonster') return 'expedition';
      if (fn === 'resolveWildMonsterEncounter') return 'world-tick';
      if (fn === 'resolvePatrol') return 'patrol';
      if (fn === 'aidFight') return 'aid';
      return 'other:' + fn;
    }
    return 'unclassified';
  } catch (e) { return 'unclassified'; }
}

// targetPersistence(Game, target, tile): the live world-monster
// read for the launch tracker (sim-launchsurvive-a). Returns
// { nearDist, nearCount, aliveCount } for live world monsters of
// type `target` (m.id is the type id — game.js:27078 filters the
// same way) vs `tile` ({nx, ny}, node coords): nearDist is the
// minimum Chebyshev distance from any live target-type monster to
// the tile (null when no live monster of that type or no tile),
// nearCount is how many sit within Chebyshev distance <= 2 (the
// frozen persistence radius), aliveCount is how many of the type
// are alive anywhere. When the world-monster list itself is
// unreadable all three are null (explicit, never a silent zero).
// Pure read; never throws into the caller.
function targetPersistence(Game, target, tile) {
  try {
    if (!target) return { nearDist: null, nearCount: null, aliveCount: null };
    const list = (Game.worldMonsters && typeof Game.worldMonsters === 'function') ? Game.worldMonsters() : null;
    if (!Array.isArray(list)) return { nearDist: null, nearCount: null, aliveCount: null };
    let aliveCount = 0, nearDist = null, nearCount = 0;
    for (const m of list) {
      if (!m || m.id !== target) continue;
      aliveCount++;
      if (!tile || tile.nx == null || tile.ny == null) continue;
      const dist = Math.max(Math.abs((m.tx | 0) - tile.nx), Math.abs((m.ty | 0) - tile.ny));
      if (nearDist == null || dist < nearDist) nearDist = dist;
      if (dist <= 2) nearCount++;
    }
    if (!tile || tile.nx == null || tile.ny == null) return { nearDist: null, nearCount: 0, aliveCount: aliveCount };
    return { nearDist: nearDist, nearCount: nearCount, aliveCount: aliveCount };
  } catch (e) { return { nearDist: null, nearCount: null, aliveCount: null }; }
}

// ---- DAWNBID helpers (pure reads; NEVER call villagerHealCheck —
// it spends medicine) ----
// planIsWave4(Game, plan): the plan targets a wave-4+ species.
function planIsWave4(Game, plan) {
  if (!plan) return false;
  if ((plan.needWave | 0) >= 4) return true;
  return !!(plan.target && W4_SET.has(plan.target));
}
// usableMedicineExists(Game): a stash medicine entry with a healing
// dose left (mirrors the villagerHealCheck pharmacy read, without
// spending anything).
function usableMedicineExists(Game) {
  try {
    const st = (Game.stashState) ? Game.stashState() : null;
    const pile = (st && st.medicine) || [];
    const defs = {};
    (Game.data.items || []).forEach(function (i) { defs[i.id] = i; });
    for (let i = 0; i < pile.length; i++) {
      const e = pile[i];
      if ((e.units != null ? e.units : 1) <= 0 || (e.doses != null && e.doses <= 0)) continue;
      if (((defs[e.itemId || e.id] || {}).healAmount || 0) > 0) return true;
    }
  } catch (e) {}
  return false;
}
// hasCampHealer(Game, vid): a healer is present at the holder's camp
// (mirrors the villagerHealCheck healer fallback read).
function hasCampHealer(Game, vid) {
  try {
    let place = null;
    if (Game.campPeopleIds && Game.campPeopleIds('haven').indexOf(vid) !== -1) place = 'haven';
    else if (Game.campPeopleIds && Game.campPeopleIds().indexOf(vid) !== -1) place = 'here';
    if (place && Game.campHealerId && Game.campHealerId(place)) return true;
  } catch (e) {}
  return false;
}
// deriveLaunchBlock(Game, vid): the read-only launchability replica
// (winPlanDepart.launchParty's pure-read rule): 'sick' | 'range-0' |
// 'hurt-no-medicine-no-healer' | null (nothing blocks this villager).
// Returns 'unknown' only when the caller already knows the expedition
// failed but no read explains it — the analyzer counts those.
function deriveLaunchBlock(Game, vid) {
  try {
    if (((Game.state.village || {}).sick || {})[vid]) return 'sick';
  } catch (e) {}
  try { if (Game.npcMaxDist && Game.npcMaxDist(vid) < 1) return 'range-0'; } catch (e) {}
  try {
    const cur = (((Game.state.village || {}).health || {})[vid] !== undefined)
      ? ((Game.state.village || {}).health || {})[vid] : 100;
    if (cur < 70 && !usableMedicineExists(Game) && !hasCampHealer(Game, vid)) return 'hurt-no-medicine-no-healer';
  } catch (e) {}
  return null;
}

// ---- COMPANIONPOOL helpers (pure reads; NEVER call findCompanion —
// it is module-internal in both villager-brain.js and win-plan.js) ----
// poolReplica(Game, vid): replicates villager-brain.js:129
// findCompanion's eligibility loop as pure reads, in the brain loop's
// check order, against the Haven tile (hx, hy = village px/py,
// fallback 4,4 — the same values objTick passes into objPick).
// POOLMARGINALS EXTENSION: for each roster member the FULL profile is
// read FIRST — alive, away, trust (effective, undefined → 10),
// node, engaged, profile, onExped — each read in its own try/catch
// exactly as the original loop does; the first-fail order is then
// applied to those SAME effective values. So the counts/fails/eligible
// this returns are identical to companionpool's, and the new `members`
// array is two readings of one consistent snapshot, never a second
// snapshot. Each roster member is counted at its FIRST failing check,
// so the counts sum to rosterN. The ranked pick comes from the pure-read
// Game.companionRank (companion-score.js, OVE-54: no RNG, no writes);
// when it is missing or throws, the fallback is roster-first
// (elig[0]), exactly as findCompanion falls back. Returns null only
// when the village state itself is unreadable.
// Self/scholar members (the holder, the scholar) are never read for
// fields the original loop never read for them: their members entry
// carries firstFail only (profile/trust/node nulls, trust default 10).
// They are excluded from every marginal population, so the nulls are
// never counted as conditions.
function poolReplica(Game, vid) {
  try {
    const v = (Game.state || {}).village || null;
    if (!v) return null;
    const roster = v.roster || [];
    const trust = v.trust || {};
    const away = v.away || {};
    const hx = (v.px != null ? v.px : 4), hy = (v.py != null ? v.py : 4);
    const counts = { selfOrScholar: 0, dead: 0, away: 0, trustLow: 0, notAtHaven: 0, engaged: 0, notRanger: 0, onExped: 0, eligible: 0 };
    const fails = {};
    const eligible = [];
    const members = [];
    let agency = null;
    try { agency = (Game.agencyState && Game.agencyState()) || null; } catch (e) { agency = null; }
    for (let i = 0; i < roster.length; i++) {
      const cid = roster[i];
      if (!cid || cid === vid || cid === Game.villagerId) {
        counts.selfOrScholar++;
        if (cid) fails[cid] = 'selfOrScholar';
        members.push({ id: cid || null, profile: null, trust: 10, trustRaw: null, node: null,
          away: false, engaged: false, onExped: false, alive: true, firstFail: 'selfOrScholar' });
        continue;
      }
      // FULL PROFILE FIRST: every field the checks use, read for this
      // member regardless of which check fails first.
      let dead = false;
      try { const p = Game.getPerson ? Game.getPerson(cid) : null; dead = !!(p && p.dead); } catch (e) { dead = false; }
      const isAway = !!away[cid];
      const trustRaw = (trust[cid] === undefined ? null : trust[cid]);
      const t = (trustRaw === null ? 10 : trustRaw);
      let node = null;
      try { const n = Game.npcNode ? Game.npcNode(cid) : null; if (n) node = { nx: n.nx, ny: n.ny }; } catch (e) { node = null; }
      const atHaven = !!(node && node.nx === hx && node.ny === hy);
      let engaged = false;
      try { engaged = !!(Game.isEngaged && Game.isEngaged(cid)); } catch (e) { engaged = false; }
      let prof = null;
      try { prof = Game.npcRangeProfile ? Game.npcRangeProfile(cid) : null; } catch (e) { prof = null; }
      const onExped = !!(agency && agency.exped && agency.exped[cid]);
      // FIRST-FAIL ORDER (unchanged from companionpool): the brain
      // loop's check order, counting each member at its first failure.
      let firstFail = null;
      if (dead) { counts.dead++; firstFail = 'dead'; }
      else if (isAway) { counts.away++; firstFail = 'away'; }
      else if (t < 15) { counts.trustLow++; firstFail = 'trustLow'; }
      else if (!atHaven) { counts.notAtHaven++; firstFail = 'notAtHaven'; }
      else if (engaged) { counts.engaged++; firstFail = 'engaged'; }
      else if (prof !== 'wanderer' && prof !== 'explorer') { counts.notRanger++; firstFail = 'notRanger'; }
      else if (onExped) { counts.onExped++; firstFail = 'onExped'; }
      else { counts.eligible++; firstFail = 'eligible'; eligible.push(cid); }
      fails[cid] = firstFail;
      members.push({ id: cid, profile: prof, trust: t, trustRaw: trustRaw, node: node,
        away: isAway, engaged: engaged, onExped: onExped, alive: !dead, firstFail: firstFail });
    }
    let rankedOrder = [];
    let rankedPick = null;
    let rankedVia = 'roster-fallback';
    if (eligible.length) {
      try {
        if (Game.companionRank) {
          const ranked = Game.companionRank(vid, eligible.slice(), { context: 'party' }) || [];
          if (ranked.length && ranked[0] && ranked[0].id) {
            rankedOrder = ranked.map(function (r) { return { id: r.id, s: (r.s != null ? r.s : null) }; });
            rankedPick = ranked[0].id;
            rankedVia = 'companionRank';
          }
        }
      } catch (e) { rankedOrder = []; rankedPick = null; rankedVia = 'roster-fallback'; }
      if (!rankedPick) {
        rankedOrder = eligible.map(function (id) { return { id: id, s: null }; });
        rankedPick = eligible[0];
        rankedVia = 'roster-fallback';
      }
    }
    let holderProfile = null;
    try { holderProfile = Game.npcRangeProfile ? Game.npcRangeProfile(vid) : null; } catch (e) { holderProfile = null; }
    let holderNode = null;
    try { const hn = Game.npcNode ? Game.npcNode(vid) : null; if (hn) holderNode = { nx: hn.nx, ny: hn.ny }; } catch (e) { holderNode = null; }
    return { rosterN: roster.length, haven: { nx: hx, ny: hy }, holderProfile: holderProfile, holderNode: holderNode,
      counts: counts, fails: fails, eligible: eligible, rankedOrder: rankedOrder, rankedPick: rankedPick, rankedVia: rankedVia, members: members };
  } catch (e) { return null; }
}

const PIN_SAY_RE = /fifth draft|bread alone|blood your fighters|armor the village|put weapons in hands|learn their tricks|carry a weapon|hefts the|someone says at the fire|carrying this, I'm carrying|next act is/i;
const TAKE_RE = /: "[^"]*(from beside|in my hands now|'s hands, the)/i; // corpse-take shapes only (corpsegear driver)
const GEAR_RE = /: "[^"]*(off the armory pile|handed me the|into the armory|still sitting in the armory|lying with|from beside|in my hands now|'s hands, the)/i;
const SAY_RE = /veteran|blooded|scarred|\belder\b|pack-leader|put down|killing blow|veteran kill|remember the name|MIRROR DRAFT|PRODUCERS|FINAL DRAFT|blood your fighters/i;

// LAUNCHCAPTURE (sim-launchcapture-b): dedicated holder-launch
// capture. Exactly the 3 templates in src/js/win-plan.js
// winPlanDepartLaunchBeat (shape = day % 3). Parse speaker/weapon
// from the spoken text; observation-only.
const LAUNCH_RES = [
  /^(.+?) hefts the (.+?)\. "This thing didn't come to me to hang on a wall\. I'm walking with you\."$/,
  /^"Ask (.+?)," someone says at the fire\. "That (.+?) of theirs is the best argument we've got\." .+? is already shouldering a pack\.$/,
  /^(.+?) checks the (.+?) one last time\. "If I'm carrying this, I'm carrying it out there\. Lead on\."$/,
];
function parseLaunchLine(line) {
  if (typeof line !== 'string') return null;
  for (let i = 0; i < LAUNCH_RES.length; i++) {
    const m = LAUNCH_RES[i].exec(line);
    if (m) return { speaker: m[1], weapon: m[2], shape: i };
  }
  return null;
}
const CAPTURE_CAP = 250000; // rolevacancy prereg S3: raised from 60000 (predecessor sysSay spam cap), both legs // endfiller: raised from 10000 (bondflip precedent, prereg S3)
// sysSay capture array: harness pushes joined strings; stamp day
// from live scholar state at call time (init beats stamp 0).
function makeSysCap(getGame) {
  const cap = [];
  cap.overflow = 0;
  const rawPush = Array.prototype.push;
  cap.push = function (line) {
    if (cap.length >= CAPTURE_CAP) { cap.overflow++; return cap.length; }
    let day = 0;
    try { const G = getGame(); day = ((G && G.state && G.state.scholar) || {}).day || 0; } catch (e) {}
    return rawPush.call(cap, { day: day, line: String(line).slice(0, 600) });
  };
  return cap;
}

// LAUNCHPARTY: monotonic row sequence (lets the analyzer join a launch
// depart row to the commit that authorized it) + commit-kind names.
// Copied verbatim from scripts/launchdef-driver-20261116.js.
let rowSeq = 0;
function nextSeq() { return ++rowSeq; }
// SEQFIX (sim-seqfix-b): rowSeq was module-global across seeds in
// one process, so an exposed seed shifted recorder seq for every
// later seed in that leg (riskfall 165114-116 identity defect).
// Reset per seed at oneRun start (default ON) so each seed's rows
// are deterministic regardless of process order; ROWSEQ_RESET=0
// restores exact old cross-seed pollution for paired measurement.
function resetRowSeq() { if (process.env.ROWSEQ_RESET !== '0') rowSeq = 0; }
function getRowSeq() { return rowSeq; }
function commitKindOf(commit) {
  if (!commit) return null;
  if (commit.part === 0) return 'dawn';
  if (commit.part === 1) return 'mid-day part-1';
  if (commit.part === 2) return 'mid-day part-2';
  return 'part-' + commit.part;
}

// LAUNCHPARTY-RECORDER (sim-partysize-recorder-b, finding #2488): the
// spawned monster HP, recovered AFTER the fight from the fight record.
// The pre-call capture (hpOf(m) || hpOf(mdef)) cannot work on the
// expedition path: villager-agency.js passes the monster DEF, whose
// hp is a RANGE ([950,1150]), so no spawned number exists before the
// call — fieldFights.js rolls it (lroll(hpDef)) into members[0].hp.
// After the call the record carries everything needed:
//   - fought, non-kill: mHpStart = rec.mHpLeft + rec.mDealt (the
//     monster's remaining HP plus everything dealt to it). Wave-4/5
//     monsters are pack-1, so mDealt is lead-only and the sum is
//     exact; the proof test cross-checks it against rec.mHpStart
//     (the CONTACTREC field) on live fixture fights.
//   - vKill: the kill's share is 1.0 by definition; exact spawned HP
//     is unrecoverable from the record (mHpLeft is 0 and the killing
//     blow may overkill), so mHpStart stays null and vKill is set —
//     the analyzer shares it at 1.0 and does not count it missing.
//   - no-contact (evade / alreadyDead, or rounds 0 with 0 dealt):
//     no monster ever spawned for the fight — mHpStart stays null,
//     correctly; the analyzer does not count these missing.
//   - otherwise (a record without the fields): fall back to the
//     pre-call live-instance read, if any.
// Pure: reads only, no RNG, no state writes. Exported for the proof
// test (scripts/test-launchparty-recorder-b.js).
function recoverMHpStart(rec, preHp) {
  var pre = (typeof preHp === 'number' && isFinite(preHp) && preHp > 0) ? preHp : null;
  if (!rec) return { mHpStart: pre, vKill: false, noContact: false };
  var rounds = rec.rounds | 0;
  var dealt = rec.mDealt | 0;
  var noContact = rec.outcome === 'evade' || rec.outcome === 'alreadyDead' || (rounds === 0 && dealt === 0);
  if (noContact) return { mHpStart: null, vKill: false, noContact: true };
  if (rec.outcome === 'vKill') return { mHpStart: null, vKill: true, noContact: false };
  if (rec.mHpLeft != null && rec.mDealt != null) {
    var v = Math.max(0, rec.mHpLeft) + Math.max(0, rec.mDealt);
    if (v > 0) return { mHpStart: v, vKill: false, noContact: false };
  }
  return { mHpStart: pre, vKill: false, noContact: false };
}

// LAUNCHPARTY: the agencyTick skip-reason recorder, copied verbatim
// from scripts/launchdef-driver-20261116.js (same code path oneRun
// uses). installSkipRecorder(Game, mode, errors, skips): wraps
// agencyTick + chains onto vbrainExecuteDepart; returns
// { skips, uninstall }. Pure reads + writes to the caller's skips
// array; the original tick runs exactly once, untouched.
// NOTE: mode is always passed as 'on' by this driver — the PROFILEGATE
// bypass is landed in this base, so profile can never veto a
// party_launch commit; a residual veto would surface as `other`.
function planOfGame(Game, vid) {
  try { const v = (Game.state || {}).village || {}; return (v.winPlan || {})[vid] || null; } catch (e) { return null; }
}
function installSkipRecorder(Game, mode, errors, skips) {
  let tickExecute = null;
  function skipSnapshot(vid) {
    const day = gday(Game);
    let commit = null;
    try { commit = (typeof Game.vbrainCommit === 'function') ? Game.vbrainCommit(vid) : null; } catch (e) {}
    if (!commit || commit.day !== day || commit.winPlanAction !== 'party_launch') return null;
    const plan = planOfGame(Game, vid);
    if (!planIsWave4(Game, plan)) return null;
    const snap = { vid: vid, day: day, part: (Game.dayPart | 0), target: plan.target || null,
      stage: plan.stage || null, party: (plan.party || []).slice(),
      commitKind: commitKindOf(commit), commitPart: (commit.part != null ? commit.part : null),
      leg: mode, profile: null, node: null, haven: null, exped: null, away: null,
      night: null, engaged: null, indoor: null, danger: null, dead: null };
    try { snap.profile = Game.npcRangeProfile ? Game.npcRangeProfile(vid) : null; } catch (e) {}
    try {
      const v = Game.state.village || {};
      const hx = (v.px != null ? v.px : 4), hy = (v.py != null ? v.py : 4);
      let n = null;
      try { n = Game.npcNode ? Game.npcNode(vid) : null; } catch (e) {}
      snap.node = n ? { nx: n.nx, ny: n.ny } : null;
      snap.haven = !!(n && n.nx === hx && n.ny === hy);
    } catch (e) {}
    try { const a = Game.agencyState ? Game.agencyState() : null; snap.exped = !!(a && a.exped && a.exped[vid]); } catch (e) {}
    try { snap.away = !!(((Game.state.village || {}).away || {})[vid]); } catch (e) {}
    try { snap.night = Game.isNight ? !!Game.isNight() : false; } catch (e) {}
    try { snap.engaged = Game.isEngaged ? !!Game.isEngaged(vid) : false; } catch (e) {}
    try {
      let dead = false;
      try { const p = Game.getPerson ? Game.getPerson(vid) : null; if (p && p.dead) dead = true; } catch (e2) {}
      snap.dead = dead;
    } catch (e) {}
    try {
      if (Game.objOf) {
        const oo = Game.objOf(vid);
        let brainExped = false;
        try { const bc = Game.vbrainCommit ? Game.vbrainCommit(vid) : null; brainExped = !!(bc && bc.kind === 'EXPEDITION' && bc.day === day); } catch (e2) {}
        snap.indoor = !!(oo && oo.indoor && oo.state === 'indoor' && !brainExped);
      } else snap.indoor = false;
    } catch (e) {}
    try { snap.danger = Game.npcTrigger ? !!Game.npcTrigger(vid, 'expedition_launch') : false; } catch (e) {}
    return snap;
  }
  function deriveSkipReason(snap, executeResult) {
    if (snap.dead) return 'holder-dead';
    if (snap.engaged) return 'engaged';
    if (snap.exped) return (snap.stage === 'hunt') ? 'away-on-expedition' : 'away-as-companion';
    if (mode === 'control' && snap.profile !== 'wanderer' && snap.profile !== 'explorer') return 'profile-gate-veto';
    if (!snap.haven) return 'not-at-haven';
    if (snap.night) return 'night';
    if (snap.indoor) return 'indoor-objective';
    if (snap.danger) return 'danger-gate';
    if (executeResult === 'normal') return 'execute-returned-normal';
    return 'other';
  }
  const origAgencyTick = Game.agencyTick;
  const origExecute = Game.vbrainExecuteDepart;
  let installedTick = false, installedExec = false;
  try {
    if (typeof origExecute === 'function') {
      Game.vbrainExecuteDepart = function (vid, hx, hy, announce) {
        const ret = origExecute.apply(this, arguments);
        try { if (tickExecute) tickExecute[vid] = ret; } catch (e) {}
        return ret;
      };
      installedExec = true;
    }
  } catch (e) { errors.push('launchparty-skip-exec-install: ' + String(e.message).slice(0, 80)); }
  try {
    if (typeof origAgencyTick === 'function') {
      Game.agencyTick = function () {
        let snaps = [];
        try {
          const wp = ((Game.state || {}).village || {}).winPlan || {};
          for (const pvid of Object.keys(wp)) {
            const sn = skipSnapshot(pvid);
            if (sn) snaps.push(sn);
          }
        } catch (e) { errors.push('launchparty-skip-snapshot: ' + String(e.message).slice(0, 80)); }
        tickExecute = {};
        let ret = null;
        try { ret = origAgencyTick.apply(this, arguments); }
        finally {
          try {
            const calls = tickExecute || {};
            tickExecute = null;
            for (const sn of snaps) {
              const res = calls[sn.vid];
              if (res === 'launch' || res === 'hold') continue; // depart row governs
              const reason = deriveSkipReason(sn, res);
              skips.push({ seq: nextSeq(), day: sn.day, part: sn.part, vid: sn.vid,
                target: sn.target, stage: sn.stage, party: sn.party,
                commitKind: sn.commitKind, commitPart: sn.commitPart, leg: mode,
                reason: reason, executeResult: (res != null ? res : null),
                raw: { profile: sn.profile, node: sn.node, haven: sn.haven,
                  exped: sn.exped, away: sn.away, night: sn.night,
                  engaged: sn.engaged, indoor: sn.indoor, danger: sn.danger,
                  dead: sn.dead } });
            }
          } catch (e) { errors.push('launchparty-skip-log: ' + String(e.message).slice(0, 80)); }
        }
        return ret;
      };
      installedTick = true;
    }
  } catch (e) { errors.push('agencyTick-wrap-install: ' + String(e.message).slice(0, 80)); }
  return {
    skips: skips,
    uninstall: function () {
      try { if (installedTick) Game.agencyTick = origAgencyTick; } catch (e) {}
      try { if (installedExec) Game.vbrainExecuteDepart = origExecute; } catch (e) {}
    },
  };
}

// ---- PARTYDMG RECORDER (prereg §4, additions 1-5 inherited + 6) ----
// installPartydmgRecorder(Game, L, errors): installs the five
// partydmg instruments as wraps on the live Game object. L is the
// ledger bundle the caller owns:
//   { spearDeparts, allStarts, expFights, spearTrack, w4dmgFights,
//     v4departs, dawnbidDeparts, v4encounters, v4gates, open }
// (v4encounters/v4gates are read-only inputs for the met counts;
// open is the vid -> open spear-departure-row map, owned here.)
// Pure reads + driver-local writes; every original runs exactly
// once, untouched. Returns { uninstall } restoring the originals.
// The departs wraps (winPlanDepart / vbrainExecuteDepart) live here
// — not inline in oneRun — so the proof test installs the exact
// same wrap code oneRun runs.
//   (1) spearDeparts: wraps villagerStageBow. EVERY staging call
//       that actually stages (the game-side bowOpen counters move)
//       gets a row; early returns inside stageBow (scholar, dead,
//       BOWOPEN off) get none — the changed-check on the bowOpen
//       counters is the discriminator. isSpear is the live-def read
//       (melee, range > 1, no weapon.ammo) via the shared taxonomy.
//       spearSeenBump is the per-call counter read, so the analyzer
//       can reconcile ledger rows against the game-maintained
//       spearSeen counter exactly (a non-spear melee in the slot
//       bumps spearSeen too — it is recorded with isSpear false).
//       A spear row OPENS a tracked departure in L.open; a
//       re-depart while one is still open supersedes the old row
//       (close-out 'superseded', counted openly, never double-
//       counted). NOTE: stageBow runs INSIDE startExpedition,
//       BEFORE st.exped[vid] is set — so there is no expedAfter
//       on this row; the allStarts ledger is the depart proof.
//   (2) allStarts: wraps startExpedition. EVERY call gets a row
//       (day, vid, directed, target, stage, expedAfter) — the
//       empirical close of "did they depart".
//   (3) v4departs holder kit: both departs wraps add
//       holderRangedId / holderAmmo / partyRanged (post-call pure
//       reads — staging has run by then on a launch).
//   (4) expFights: wraps fieldFight (OUTER — install after the
//       v4encounters wrap so it chains on top; it re-reads the
//       entry kit itself, so the two wraps never share state).
//       Every expedition-origin fight, ANY wave, gets a light row
//       (day, vid, mid, wave, outcome, rounds, rangedId, allyVids,
//       allySpearVids). Origin is the fightOrigin stack read.
//   (5) spearTrack: updateSpearTrack (daily, called from the
//       snapshot block) + closeSpearTrack (end of run) — see below.
function installPartydmgRecorder(Game, L, errors) {
  const installed = [];
  function wrapMethod(name, makeWrap) {
    try {
      const orig = Game[name];
      if (RECORDER_ON && typeof orig === 'function') {
        Game[name] = makeWrap(orig);
        installed.push({ name: name, orig: orig });
      } else if (RECORDER_ON) errors.push(name + '-wrap: not a function');
    } catch (e) { errors.push(name + '-wrap-install: ' + String(e.message).slice(0, 80)); }
  }
  // (1) spearDeparts — the staging ledger.
  wrapMethod('villagerStageBow', function (origStage) {
    return function (vid) {
      let pre = null, plan = null, bowOpenBefore = '{}';
      try { pre = rangedKitOf(Game, vid); } catch (e) {}
      try { plan = planOfGame(Game, vid); } catch (e) {}
      try { bowOpenBefore = JSON.stringify((((Game.state || {}).village || {}).bowOpen) || {}); } catch (e) {}
      const ret = origStage.apply(this, arguments);
      try {
        let post = null, bowOpenAfter = bowOpenBefore, byVidAfter = null;
        try { post = rangedKitOf(Game, vid); } catch (e2) {}
        try { bowOpenAfter = JSON.stringify((((Game.state || {}).village || {}).bowOpen) || {}); } catch (e2) {}
        try { const bv = (((Game.state || {}).village || {}).bowOpenByVid || {})[vid]; byVidAfter = bv ? { day: bv.day, source: bv.source, itemId: bv.itemId || null } : null; } catch (e2) {}
        if (bowOpenAfter === bowOpenBefore) return ret; // early return inside stageBow — no staging happened, no row.
        const seenBump = (function () {
          try {
            const b = JSON.parse(bowOpenBefore), a = JSON.parse(bowOpenAfter);
            return ((a.spearSeen | 0) > (b.spearSeen | 0));
          } catch (e2) { return false; }
        })();
        const isSpear = !!(pre && pre.rangedId && weaponClass(pre.rangedId, ITEM_DEFS) === 'spear');
        const row = { seq: nextSeq(), day: gday(Game), vid: vid, isSpear: isSpear,
          preRangedId: pre ? pre.rangedId : null, preAmmo: pre ? pre.ammo : 0,
          spearSeenBump: seenBump,
          source: (ret && ret.source) || null, stagedItemId: (ret && ret.itemId) || null,
          staged: !!(ret && ret.staged), craftedOk: !!(ret && ret.craftedOk),
          byVid: byVidAfter,
          postRangedId: post ? post.rangedId : null, postAmmo: post ? post.ammo : 0,
          planStage: plan ? plan.stage : null, planTarget: plan ? plan.target : null,
          planNeedWave: plan ? (plan.needWave != null ? plan.needWave : null) : null,
          planParty: plan && plan.party ? plan.party.slice() : [] };
        L.spearDeparts.push(row);
        if (isSpear) {
          try {
            const open = L.open[vid];
            if (open) closeSpearDeparture(Game, L, open, 'superseded', gday(Game));
            L.open[vid] = row;
          } catch (e2) { errors.push('spear-track-open: ' + String(e2.message).slice(0, 80)); }
        }
      } catch (e) { errors.push('spear-depart-log: ' + String(e.message).slice(0, 80)); }
      return ret;
    };
  });
  // (2) allStarts — every startExpedition call.
  wrapMethod('startExpedition', function (origStart) {
    return function (vid, hx, hy, announce, opts) {
      let before = null;
      try { before = planOfGame(Game, vid); } catch (e) {}
      const ret = origStart.apply(this, arguments);
      try {
        let expedAfter = false;
        try { const a = this.agencyState ? this.agencyState() : null; expedAfter = !!(a && a.exped && a.exped[vid]); } catch (e2) {}
        L.allStarts.push({ seq: nextSeq(), day: gday(Game), vid: vid,
          directed: !!(opts && opts.tx != null && opts.ty != null),
          target: before ? (before.target || null) : null,
          stage: before ? (before.stage || null) : null,
          expedAfter: expedAfter });
      } catch (e) { errors.push('spear-allstarts-log: ' + String(e.message).slice(0, 80)); }
      return ret;
    };
  });
  // (4) expFights — every expedition-origin fieldFight, any wave.
  // (6) PARTYDMG w4dmgFights — every expedition-origin wave-4+
  //     fieldFight gets a RICH row (entry kits, per-fighter tallies,
  //     volley, contact finish, ambush, full log). The rich row is
  //     built in the same wrap (same pre-call kit reads, same rec),
  //     so it can never disagree with the light row about the
  //     fight. Kits are read BEFORE the call (what they walked in
  //     with — the engine's gear-up is re-equip only); post-call
  //     kits are read for the lead as a cross-check
  //     (postLeadKit / gearUpChanged).
  wrapMethod('fieldFight', function (origFF) {
    return function (vid, mdef, m, opts) {
      let origin = null, preRanged = null, preAllies = [];
      let preLeadKit = null, preFighterKits = [];
      try { origin = fightOrigin(); } catch (e) {}
      if (origin === 'expedition') {
        try { preRanged = rangedKitOf(Game, vid); } catch (e) {}
        try {
          preAllies = ((opts && opts.allyVids) || []).slice(0, 2).map(function (avid) {
            const k = rangedKitOf(Game, avid);
            return { vid: avid, rangedId: k.rangedId, ammo: k.ammo };
          });
        } catch (e) { preAllies = []; }
        // PARTYDMG (6): full entry kits (lead + ALL allies, up to 3
        // — the light row caps at 2 for spearlead comparability,
        // the rich row does not).
        try { preLeadKit = fighterKitOf(Game, vid); } catch (e) { preLeadKit = null; }
        try {
          preFighterKits = ((opts && opts.allyVids) || []).slice(0, 3).map(function (avid) {
            return fighterKitOf(Game, avid);
          });
        } catch (e) { preFighterKits = []; }
      }
      const rec = origFF.apply(this, arguments);
      try {
        // LEADSHIELD2 allFights: EVERY field fight, any wave, any
        // origin — the lever's fires and conjunction denominators
        // are counted where they happen, not only in expedition
        // wave-4+ rows (predecessor scope defect). Light row only;
        // shield voice lines kept for sense-testing.
        if (L.allFights && rec) {
          L.allFights.push({ seq: nextSeq(), day: gday(Game), vid: vid,
            mid: (mdef && mdef.id) || null, wave: (mdef && (mdef.wave | 0)) || 0,
            origin: origin || 'unclassified',
            outcome: rec.outcome || null, rounds: rec.rounds | 0,
            allyFromStart: !!(opts && opts.allyFromStart),
            gearTier: rec.gearTier ? { on: !!rec.gearTier.on, leadTier: rec.gearTier.leadTier, leadMult: rec.gearTier.leadMult, allyMult: rec.gearTier.allyMult, ally2Mult: rec.gearTier.ally2Mult, ally3Mult: rec.gearTier.ally3Mult } : null,
            leadShieldFires: rec.leadShieldFires | 0,
            leadShield: rec.leadShield ? { fires: rec.leadShield.fires | 0,
              shapeWounded: !!rec.leadShield.shapeWounded,
              leadAimedWoundedBlows: rec.leadShield.leadAimedWoundedBlows | 0,
              eligibleBlows: rec.leadShield.eligibleBlows | 0,
              fleeBeforeBlow: !!rec.leadShield.fleeBeforeBlow,
              fleeBeforeEligibleBlow: !!rec.leadShield.fleeBeforeEligibleBlow } : null,
            shieldLines: (rec.log || []).filter(function (ln) { return String(ln).includes("You've taken enough"); }).map(String),
            fleeStay: rec.fleeStay ? { on: !!rec.fleeStay.on, narrow: !!rec.fleeStay.narrow, checks: rec.fleeStay.checks | 0,
              shapeChecks: rec.fleeStay.shapeChecks | 0, hopelessShapeChecks: rec.fleeStay.hopelessShapeChecks | 0,
              eligibleChecks: rec.fleeStay.eligibleChecks | 0, narrowChecks: rec.fleeStay.narrowChecks | 0, fires: rec.fleeStay.fires | 0,
              eligibleRow: !!rec.fleeStay.eligibleRow, firstEligible: rec.fleeStay.firstEligible || null,
              voice: rec.fleeStay.voice ? JSON.parse(JSON.stringify(rec.fleeStay.voice)) : null } : null,
            stayLines: (rec.log || []).filter(function (ln) { return String(ln).includes('(Stay decision)'); }).map(String) });
        }
        if (origin === 'expedition' && mdef && mdef.id) {
          const spearAllies = preAllies.filter(function (a) { return a.rangedId && weaponClass(a.rangedId, ITEM_DEFS) === 'spear'; }).map(function (a) { return a.vid; });
          L.expFights.push({ seq: nextSeq(), day: gday(Game), vid: vid, mid: mdef.id,
            wave: (mdef.wave | 0), origin: 'expedition',
            outcome: (rec && rec.outcome) || null, rounds: rec ? (rec.rounds | 0) : null,
            rangedId: preRanged ? preRanged.rangedId : null,
            allyVids: ((opts && opts.allyVids) || []).slice(0, 2),
            allySpearVids: spearAllies });
          // PARTYDMG (6): the rich damage row, wave 4+ only.
          if (L.w4dmgFights && (mdef.wave | 0) >= 4 && rec) {
            let postLeadKit = null, gearUpChanged = false;
            try { postLeadKit = fighterKitOf(Game, vid); } catch (e) { postLeadKit = null; }
            try {
              if (preLeadKit && postLeadKit && (preLeadKit.meleeId !== postLeadKit.meleeId || preLeadKit.rangedId !== postLeadKit.rangedId)) gearUpChanged = true;
            } catch (e) {}
            const names = [preLeadKit ? preLeadKit.name : null].concat(preFighterKits.map(function (k) { return k.name; }));
            let nameCollision = false;
            try {
              const seen = {};
              for (const n of names) { if (!n || n === 'Someone') continue; if (seen[n]) { nameCollision = true; break; } seen[n] = true; }
            } catch (e) {}
            let mHpStart = null, vKill = false, noContact = false;
            try { const r = recoverMHpStart(rec, null); mHpStart = r.mHpStart; vKill = r.vKill; noContact = r.noContact; } catch (e) {}
            let ambushDmg = null;
            try {
              for (const ln of (rec.log || [])) {
                const m2 = /ambush! Opening strike for (\d+)/.exec(String(ln));
                if (m2) { ambushDmg = parseInt(m2[1], 10); break; }
              }
            } catch (e) {}
            L.w4dmgFights.push({ seq: nextSeq(), day: gday(Game), vid: vid, mid: mdef.id,
              wave: (mdef.wave | 0), origin: 'expedition',
              outcome: rec.outcome || null, rounds: rec.rounds | 0,
              mHpStart: mHpStart, vKill: vKill, noContact: noContact,
              leadKit: preLeadKit, fighterKits: preFighterKits,
              postLeadKit: postLeadKit, gearUpChanged: gearUpChanged,
              nameCollision: nameCollision,
              leadDealt: (rec.mDealt | 0) - (rec.allyDealt | 0),
              allyDealt: rec.allyDealt | 0, ally2Dealt: rec.ally2Dealt | 0, ally3Dealt: rec.ally3Dealt | 0,
              mDealt: rec.mDealt | 0, vTaken: rec.vTaken | 0,
              allyVid: rec.allyVid || null, ally2Vid: rec.ally2Vid || null, ally3Vid: rec.ally3Vid || null,
              // DAMAGE-B: the call-site flag, same as the
              // v4encounters row — so the proof test (and any later
              // reader) can tell a party that fought from round 1
              // from one that answered shouts, on the rich row too.
              // GEARUP-B2: the engine's own tier record, same as the
              // v4encounters row — so the proof test (and any later
              // reader) can tell a tier-scaled fight from an unscaled
              // one, on the rich row too.
              gearTier: rec.gearTier ? { on: !!rec.gearTier.on, leadTier: rec.gearTier.leadTier, leadMult: rec.gearTier.leadMult, allyMult: rec.gearTier.allyMult, ally2Mult: rec.gearTier.ally2Mult, ally3Mult: rec.gearTier.ally3Mult } : null,
              allyFromStart: !!(opts && opts.allyFromStart),
              // DAMAGE-B (7): the same classification fields the
              // v4encounters row carries, via the shared helper — one
              // code path, so the two row types can never disagree.
              fleeClass: fleeClassFields(rec, rec.outcome || null),
              volley: rec.volley ? { shots: rec.volley.shots | 0, hits: rec.volley.hits | 0, dmg: rec.volley.dmg | 0, ammoLeft: rec.volley.ammoLeft != null ? rec.volley.ammoLeft : null } : null,
              contactFinishAttempted: !!rec.contactFinishAttempted,
              contactFinishKill: !!rec.contactFinishKill,
              contactFinishInstrument: rec.contactFinishInstrument || null,
              contactFinishWeapon: rec.contactFinishWeapon || null,
              contactFinishDmg: rec.contactFinishDmg != null ? rec.contactFinishDmg : null,
              ambushDmg: ambushDmg,
              leadShieldFires: rec.leadShieldFires | 0,
              leadShield: rec.leadShield ? { fires: rec.leadShield.fires | 0,
                shapeWounded: !!rec.leadShield.shapeWounded,
                leadAimedWoundedBlows: rec.leadShield.leadAimedWoundedBlows | 0,
                eligibleBlows: rec.leadShield.eligibleBlows | 0,
                fleeBeforeBlow: !!rec.leadShield.fleeBeforeBlow,
                fleeBeforeEligibleBlow: !!rec.leadShield.fleeBeforeEligibleBlow } : null,
              fleeStay: rec.fleeStay ? { on: !!rec.fleeStay.on, narrow: !!rec.fleeStay.narrow, checks: rec.fleeStay.checks | 0,
                shapeChecks: rec.fleeStay.shapeChecks | 0, hopelessShapeChecks: rec.fleeStay.hopelessShapeChecks | 0,
                eligibleChecks: rec.fleeStay.eligibleChecks | 0, narrowChecks: rec.fleeStay.narrowChecks | 0, fires: rec.fleeStay.fires | 0,
                eligibleRow: !!rec.fleeStay.eligibleRow, firstEligible: rec.fleeStay.firstEligible || null,
              voice: rec.fleeStay.voice ? JSON.parse(JSON.stringify(rec.fleeStay.voice)) : null } : null,
              log: (rec.log || []).slice(),
              roundsDetail: rec.roundsDetail ? JSON.parse(JSON.stringify(rec.roundsDetail)) : null });
          }
        }
      } catch (e) { errors.push('expfight-log: ' + String(e.message).slice(0, 80)); }
      return rec;
    };
  });
  // (3) v4departs holder kit — winPlanDepart path.
  wrapMethod('winPlanDepart', function (origDepart) {
    return function (vid, hx, hy, playerAtHaven) {
      const ret = origDepart.apply(this, arguments);
      try {
        const plan = planOfGame(Game, vid);
        if (plan && (ret === 'hold' || ret === 'launch')) {
          const ps = partyStats(Game, plan.party || []);
          const hk = rangedKitOf(Game, vid);
          const pr = (plan.party || []).map(function (pid) { const k = rangedKitOf(Game, pid); return { vid: pid, rangedId: k.rangedId, ammo: k.ammo }; });
          L.v4departs.push({ day: gday(Game), vid: vid, source: 'winPlanDepart', result: ret, stage: plan.stage,
            target: plan.target || null, party: (plan.party || []).slice(), partySize: (plan.party || []).length + 1,
            partyKillers: ps.killers, partyArmed: ps.armed,
            targetWave: plan.needWave || null,
            holderRangedId: hk.rangedId, holderAmmo: hk.ammo, partyRanged: pr });
        }
      } catch (e) { errors.push('v4depart-log: ' + String(e.message).slice(0, 80)); }
      return ret;
    };
  });
  // (3) v4departs holder kit — brain path (plus the DAWNBID extended
  // depart row, verbatim from the spearopen driver).
  wrapMethod('vbrainExecuteDepart', function (origBrainDepart) {
    return function (vid, hx, hy, playerAtHaven) {
      let commit = null;
      try { commit = (typeof this.vbrainCommit === 'function') ? this.vbrainCommit(vid) : null; } catch (e) {}
      const ret = origBrainDepart.apply(this, arguments);
      try {
        const plan = planOfGame(Game, vid);
        if ((ret === 'hold' || ret === 'launch') && commit && commit.winPlanAction) {
          const ps = partyStats(Game, plan ? (plan.party || []) : []);
          const hk = rangedKitOf(Game, vid);
          const pr = (plan && plan.party ? plan.party : []).map(function (pid) { const k = rangedKitOf(Game, pid); return { vid: pid, rangedId: k.rangedId, ammo: k.ammo }; });
          L.v4departs.push({ day: gday(Game), vid: vid, result: ret, source: 'brain',
            winPlanAction: commit.winPlanAction, companion: commit.companion || null,
            companion2: commit.companion2 || null,
            companion3: commit.companion3 || null,
            stage: plan ? plan.stage : null, target: plan ? plan.target : null,
            party: (plan && plan.party) ? plan.party.slice() : [],
            partySize: plan && plan.party ? plan.party.length + 1 : 1,
            partyKillers: ps.killers, partyArmed: ps.armed,
            targetWave: plan ? (plan.needWave || null) : null,
            holderRangedId: hk.rangedId, holderAmmo: hk.ammo, partyRanged: pr });
        }
        // DAWNBID: extended depart row — expedition outcomes +
        // derived launch blockers, for every execute call where
        // the holder holds a wave-4 plan or the commit carries a
        // win-plan action (any result, including 'normal').
        try {
          const isW4 = planIsWave4(Game, plan);
          if (isW4 || (commit && commit.winPlanAction)) {
            let vidExped = false, compExped = null;
            try {
              const a = this.agencyState ? this.agencyState() : null;
              vidExped = !!(a && a.exped && a.exped[vid]);
              if (commit && commit.companion) compExped = !!(a && a.exped && a.exped[commit.companion]);
            } catch (e2) {}
            let vidBlock = null, companionBlock = null;
            if (commit && commit.winPlanAction === 'party_launch') {
              if (!vidExped) { const b = deriveLaunchBlock(Game, vid); vidBlock = b || 'unknown'; }
              if (commit.companion && compExped === false) { const b = deriveLaunchBlock(Game, commit.companion); companionBlock = b || 'unknown'; }
            }
            L.dawnbidDeparts.push({ seq: nextSeq(), day: gday(Game), vid: vid, source: 'brain', result: ret,
              winPlanAction: commit ? (commit.winPlanAction || null) : null,
              commitKind: commitKindOf(commit), commitPart: (commit && commit.part != null ? commit.part : null),
              companion: commit ? (commit.companion || null) : null,
              companion2: commit ? (commit.companion2 || null) : null,
              companion3: commit ? (commit.companion3 || null) : null,
              vidExped: vidExped, companionExped: compExped,
              vidBlock: vidBlock, companionBlock: companionBlock,
              stage: plan ? plan.stage : null, target: plan ? plan.target : null,
              party: (plan && plan.party) ? plan.party.slice() : [] });
          }
        } catch (e) { errors.push('dawnbid-depart-log: ' + String(e.message).slice(0, 80)); }
      } catch (e) { errors.push('v4braindepart-log: ' + String(e.message).slice(0, 80)); }
      return ret;
    };
  });
  return {
    uninstall: function () {
      for (let i = installed.length - 1; i >= 0; i--) {
        try { Game[installed[i].name] = installed[i].orig; } catch (e) {}
      }
    },
  };
}

// (5) spearTrack — the daily lifecycle of open spear departures.
// spearTrackMetCounts(L, vid, departDay): meetings since the
// departure, from the expedition ledgers only (expFights is the
// expedition-origin set; v4gates is the win-plan fight gate, fired
// on the expedition path). metW4Lead counts lead fights of wave
// 4+; metW4Comp counts fights where the vid is a spear-carrying
// ally; metW4Avoid counts gate-avoid rows. metAnyW4 is the union.
function spearTrackMetCounts(L, vid, departDay) {
  let metExp = 0, metW4Lead = 0, metW4Comp = 0, metW4Avoid = 0;
  for (const f of (L.expFights || [])) {
    if (f.day < departDay) continue;
    if (f.vid === vid) { metExp++; if ((f.wave | 0) >= 4) metW4Lead++; }
    else if ((f.allySpearVids || []).indexOf(vid) !== -1 && (f.wave | 0) >= 4) metW4Comp++;
  }
  for (const g of (L.v4gates || [])) {
    if (g.vid === vid && g.day >= departDay && g.result === 'avoid' && (g.wave | 0) >= 4) metW4Avoid++;
  }
  return { metExp: metExp, metW4Lead: metW4Lead, metW4Comp: metW4Comp, metW4Avoid: metW4Avoid,
    metAnyW4: (metW4Lead + metW4Comp + metW4Avoid) > 0 };
}
function spearTrackState(Game, vid) {
  let alive = true, away = false, exped = false, node = null;
  try { const p = Game.getPerson ? Game.getPerson(vid) : null; if (p && p.dead) alive = false; } catch (e) {}
  try { away = !!(((Game.state || {}).village || {}).away || {})[vid]; } catch (e) {}
  try { const a = Game.agencyState ? Game.agencyState() : null; exped = !!(a && a.exped && a.exped[vid]); } catch (e) {}
  try { const n = Game.npcNode ? Game.npcNode(vid) : null; if (n) node = { nx: n.nx, ny: n.ny }; } catch (e) {}
  return { alive: alive, away: away, exped: exped, node: node };
}
function closeSpearDeparture(Game, L, depRow, outcome, day) {
  const st = spearTrackState(Game, depRow.vid);
  const met = spearTrackMetCounts(L, depRow.vid, depRow.day);
  L.spearTrack.push(Object.assign({ kind: 'close', day: day, seq: depRow.seq, vid: depRow.vid, outcome: outcome }, st, met));
  if (L.open[depRow.vid] === depRow) delete L.open[depRow.vid];
}
// updateSpearTrack(Game, L, day): one daily row per open spear
// departure (alive / away / exped / node / met counts); closes the
// departure as 'died' when the carrier is dead, 'returned' when
// they are neither away nor on expedition. Called once per sim day
// from the daily snapshot block. Pure reads + ledger writes.
function updateSpearTrack(Game, L, day) {
  const vids = Object.keys(L.open || {});
  for (const vid of vids) {
    const dep = L.open[vid];
    if (!dep) continue;
    const st = spearTrackState(Game, vid);
    const met = spearTrackMetCounts(L, vid, dep.day);
    L.spearTrack.push(Object.assign({ kind: 'daily', day: day, seq: dep.seq, vid: vid }, st, met));
    if (!st.alive) closeSpearDeparture(Game, L, dep, 'died', day);
    else if (!st.away && !st.exped) closeSpearDeparture(Game, L, dep, 'returned', day);
  }
}
// closeSpearTrack(Game, L, day): end-of-run close of whatever is
// still open — 'died' / 'returned' on final state, else
// 'still-away-at-end'. Every departure gets exactly one close-out.
function closeSpearTrack(Game, L, day) {
  const vids = Object.keys(L.open || {});
  for (const vid of vids) {
    const dep = L.open[vid];
    if (!dep) continue;
    const st = spearTrackState(Game, vid);
    let outcome = 'still-away-at-end';
    if (!st.alive) outcome = 'died';
    else if (!st.away && !st.exped) outcome = 'returned';
    closeSpearDeparture(Game, L, dep, outcome, day);
  }
}

// ---- GEARACCESS recorder (sim-gearaccess-b) ----
// Tier>1 weapon = def.weapon && (def.tier || def.lootTier || 1) > 1
// (prereg §2). Grants/takes of tier>1 weapons AND other alien/tier>1
// items are recorded; daily/end holder snapshots track tier>1
// weapons only (the funnel that matters for TIERSTRIKE). Pure reads
// + driver-local writes; every original runs exactly once.
function gearDefOf(Game, id) {
  try { const items = (Game.data && Game.data.items) || []; for (let i = 0; i < items.length; i++) if (items[i].id === id) return items[i]; } catch (e) {}
  return null;
}
function gearTierOfDef(def) { return def ? (def.tier || def.lootTier || 1) : 1; }
function gearIsTierWeapon(def) { return !!(def && def.weapon && gearTierOfDef(def) > 1); }
function gearIsTrackedItem(def) { return !!(def && gearTierOfDef(def) > 1 && (def.weapon || def.origin === 'alien' || def.lootTier)); }
function gearIdOfEntry(e) { return (typeof e === 'string') ? e : (e && (e.itemId || e.id)) || null; }
function gearTierWeaponsIn(Game, arr) {
  const out = [];
  for (const e of (arr || [])) { const id = gearIdOfEntry(e); if (!id) continue; const d = gearDefOf(Game, id); if (gearIsTierWeapon(d)) out.push(id); }
  return out;
}
function gearEquippedTierWeapons(Game, eq) {
  const out = [];
  for (const slot of Object.keys(eq || {})) { const id = gearIdOfEntry(eq[slot]); if (!id) continue; const d = gearDefOf(Game, id); if (gearIsTierWeapon(d)) out.push({ slot: slot, id: id, tier: gearTierOfDef(d) }); }
  return out;
}
// gearHolderSnapshot(Game): who holds tier>1 weapons right now —
// scholar (pack spare vs equipped), each roster villager
// (items/stashed/equipped), armory pile, corpses. Pure reads.
function gearHolderSnapshot(Game) {
  const st = Game.state || {}; const vil = st.village || {}; const sch = st.scholar || {};
  const schEq = gearEquippedTierWeapons(Game, sch.equipped || {});
  const schEqIds = schEq.map(x => x.id);
  const schPack = gearTierWeaponsIn(Game, sch.inventory || []);
  const holders = [];
  for (const vid of (vil.roster || [])) {
    if (vid === Game.villagerId) continue;
    let p = null; try { p = Game.getPerson ? Game.getPerson(vid) : null; } catch (e) {}
    if (!p) continue;
    const held = gearTierWeaponsIn(Game, p.items || []);
    const stash = gearTierWeaponsIn(Game, p.stashed || []);
    const eq = gearEquippedTierWeapons(Game, p.equipped || {});
    if (!held.length && !stash.length && !eq.length) continue;
    holders.push({ vid: vid, name: refNameOf(Game, vid), dead: !!p.dead,
      held: held, stash: stash, equipped: eq,
      eqTier: eq.length ? Math.max.apply(null, eq.map(x => x.tier)) : 1 });
  }
  let armory = [];
  try { const s2 = Game.stashState ? Game.stashState() : null; armory = gearTierWeaponsIn(Game, (s2 && s2.weapons) || []); } catch (e) {}
  let corpse = [];
  try { const list = Game.corpses ? Game.corpses() : (st.corpses || []);
    for (const c of list) { if (c && !c.buried) corpse = corpse.concat(gearTierWeaponsIn(Game, c.items || [])); } } catch (e) {}
  // stayrepeat pure reads (corpsegear definitions): haven-node
  // unburied person-corpse tier>1 pool + living equipped holders.
  let havenCorpseTier = 0;
  try { const hx = (vil.px != null ? vil.px : 4), hy = (vil.py != null ? vil.py : 4);
    const list2 = Game.corpses ? Game.corpses() : (st.corpses || []);
    for (const c of list2) { if (!c || c.buried || !c.node || c.node.x !== hx || c.node.y !== hy) continue;
      if (Game.corpseIsPerson && !Game.corpseIsPerson(c)) continue;
      havenCorpseTier += gearTierWeaponsIn(Game, c.items || []).length; } } catch (e) {}
  return { day: gday(Game),
    scholarPack: schPack, scholarEquipped: schEq,
    scholarSpare: schPack.filter(id => schEqIds.indexOf(id) === -1),
    holders: holders, armory: armory, corpse: corpse,
    havenCorpseTier: havenCorpseTier,
    holdersEquipped: holders.filter(h => !h.dead && (h.eqTier | 0) > 1).length };
}
function gearSourceOf(stack) {
  const s = String(stack || '');
  if (/_cxItemPrize/.test(s)) return 'contest';
  if (/_showVillagerEnd/.test(s)) return 'broadcast-villager';
  if (/_showEnd|apCarePackage|apClubBoon/.test(s)) return 'broadcast-player';
  if (/tbKillRewards/.test(s)) return 'kill-corpse';
  if (/betrayal/.test(s)) return 'trade';
  if (/alienPlayers/.test(s)) return 'alien-player';
  if (/contests/.test(s)) return 'contest-other';
  return 'other';
}
// installGearRecorder(Game, L, errors): L = { gearGrants, gearTakes,
// gearFightEntry }. Wraps grant/take verbs + fieldFight entry read.
function installGearRecorder(Game, L, errors) {
  const installed = [];
  function wrapMethod(name, makeWrap) {
    try {
      const orig = Game[name];
      if (RECORDER_ON && typeof orig === 'function') { Game[name] = makeWrap(orig); installed.push({ name: name, orig: orig }); }
      else if (RECORDER_ON) errors.push(name + '-gearwrap: not a function');
    } catch (e) { errors.push(name + '-gearwrap-install: ' + String(e.message).slice(0, 80)); }
  }
  function grantRow(itemId, source, dest, vid, extra) {
    const def = gearDefOf(Game, itemId);
    if (!gearIsTrackedItem(def)) return;
    L.gearGrants.push(Object.assign({ seq: nextSeq(), day: gday(Game), itemId: itemId,
      tier: gearTierOfDef(def), weapon: !!def.weapon, alien: def.origin === 'alien',
      source: source, dest: dest, vid: vid || null,
      name: vid ? refNameOf(Game, vid) : null }, extra || {}));
  }
  wrapMethod('alienLootGrant', function (orig) {
    return function (itemId, toCorpse) {
      const stack = (new Error('gearaccess-caller')).stack || '';
      const ret = orig.apply(this, arguments);
      try {
        if (ret) {
          let dest = 'scholar', vid = null;
          if (toCorpse && toCorpse.items) {
            if (toCorpse.kind) dest = 'corpse';
            else { dest = 'villager'; vid = toCorpse.id || null; }
          }
          grantRow(itemId, gearSourceOf(stack), dest, vid, null);
        }
      } catch (e) { errors.push('gear-grant-log: ' + String(e.message).slice(0, 80)); }
      return ret;
    };
  });
  wrapMethod('villagerKillLoot', function (orig) {
    return function (vid, mdef) {
      const ret = orig.apply(this, arguments);
      try { if (ret) grantRow(ret, 'villager-kill', 'villager', vid, { mid: mdef && mdef.id, wave: mdef && mdef.wave }); }
      catch (e) { errors.push('gear-vkill-log: ' + String(e.message).slice(0, 80)); }
      return ret;
    };
  });
  wrapMethod('apGrantItem', function (orig) {
    return function (itemId) {
      const stack = (new Error('gearaccess-caller')).stack || '';
      const ret = orig.apply(this, arguments);
      try { grantRow(itemId, gearSourceOf(stack), 'scholar', null, null); }
      catch (e) { errors.push('gear-apgrant-log: ' + String(e.message).slice(0, 80)); }
      return ret;
    };
  });
  wrapMethod('maybeGrantCapstoneItem', function (orig) {
    return function (vid, isPlayer) {
      let before = [];
      try { const snap = gearHolderSnapshot(Game); before = snap.scholarPack.concat(snap.scholarEquipped.map(x => x.id));
        for (const h of snap.holders) before = before.concat(h.held); } catch (e) {}
      const ret = orig.apply(this, arguments);
      try {
        const snap = gearHolderSnapshot(Game);
        let after = snap.scholarPack.concat(snap.scholarEquipped.map(x => x.id));
        for (const h of snap.holders) after = after.concat(h.held);
        const counts = {}; for (const id of before) counts[id] = (counts[id] || 0) + 1;
        for (const id of after) { if (counts[id] > 0) { counts[id]--; continue; }
          grantRow(id, 'capstone', isPlayer ? 'scholar' : 'villager', isPlayer ? null : vid, null); }
      } catch (e) { errors.push('gear-capstone-log: ' + String(e.message).slice(0, 80)); }
      return ret;
    };
  });
  wrapMethod('corpseTakeItem', function (orig) {
    return function (cid, idx) {
      let itemId = null;
      try { const list = this.corpses ? this.corpses() : []; const c = list.find(x => x.id === cid);
        if (c) itemId = gearIdOfEntry((c.items || [])[idx]); } catch (e) {}
      const ret = orig.apply(this, arguments);
      try {
        const def = itemId && gearDefOf(Game, itemId);
        if (ret && gearIsTrackedItem(def)) L.gearTakes.push({ seq: nextSeq(), day: gday(Game),
          itemId: itemId, tier: gearTierOfDef(def), weapon: !!def.weapon, dest: 'scholar' });
      } catch (e) { errors.push('gear-take-log: ' + String(e.message).slice(0, 80)); }
      return ret;
    };
  });
  // Fight-entry held-vs-equipped (outer wrap; install AFTER the
  // partydmg recorder so origin stack still classifies).
  wrapMethod('fieldFight', function (origFF) {
    return function (vid, mdef, m, opts) {
      try {
        const origin = fightOrigin();
        if (origin === 'expedition' && mdef && (mdef.wave | 0) >= 4) {
          const fighters = [vid].concat(((opts && opts.allyVids) || []).slice(0, 3));
          const rows = fighters.map(function (fvid) {
            let p = null; try { p = Game.getPerson ? Game.getPerson(fvid) : null; } catch (e) {}
            if (!p) return { vid: fvid, name: refNameOf(Game, fvid), held: [], stash: [], equipped: [], eqTier: 1 };
            const eq = gearEquippedTierWeapons(Game, p.equipped || {});
            return { vid: fvid, name: refNameOf(Game, fvid),
              held: gearTierWeaponsIn(Game, p.items || []),
              stash: gearTierWeaponsIn(Game, p.stashed || []),
              equipped: eq, eqTier: eq.length ? Math.max.apply(null, eq.map(x => x.tier)) : 1 };
          });
          L.gearFightEntry.push({ seq: nextSeq(), day: gday(Game), vid: vid,
            mid: mdef.id, wave: mdef.wave | 0, fighters: rows });
        }
      } catch (e) { errors.push('gear-fightentry-log: ' + String(e.message).slice(0, 80)); }
      return origFF.apply(this, arguments);
    };
  });
  return { uninstall: function () {
    for (let i = installed.length - 1; i >= 0; i--) { try { Game[installed[i].name] = installed[i].orig; } catch (e) {} }
  } };
}

// ---- STANDING199 pin census (sim-standing199-b) ----
// classifyPin: gated==199 has exactly three causes by construction
// (standing.js villageStandingTotal): defer5 / cap / raw199.
function classifyPin(o) {
  if (!o || o.gated !== 199) return null;
  if (o.capped >= 200 && !o.rd5Ready && o.peak < 5) return 'defer5';
  if (o.raw >= 200 && o.capped < 200 && o.peak < 5) return 'cap';
  if (o.raw === 199) return 'raw199';
  return 'unclassified';
}
// pinSnapshot(Game): daily standing/gate state from PURE reads only.
// villageStandingTotal() is deliberately NOT called (it fires hold
// beats + the peak ratchet); gated is replicated from its formula.
function pinSnapshot(Game) {
  const st = Game.state || {}; const vil = st.village || {};
  const s = Game.villageStanding ? Game.villageStanding() : { total: 0, war: 0, diplomacy: 0, plenty: 0 };
  const raw = (s.total | 0) || 0;
  const capped = Game.standingPlentyCappedTotal ? (Game.standingPlentyCappedTotal() | 0) : raw;
  const peak = Game._standingPeakWave ? (Game._standingPeakWave() | 0) : 0;
  const rd5 = Game.waveUnlockReady ? Game.waveUnlockReady(5) : null;
  const rd4 = Game.waveUnlockReady ? Game.waveUnlockReady(4) : null;
  const cfg = Game.standingCfg ? Game.standingCfg() : {};
  const t4 = (cfg.t4 | 0) || 100, t5 = (cfg.t5 | 0) || 200;
  const holds = [];
  if (raw >= t5 && capped < t5 && peak < 5) holds.push(t5 - 1);
  if (raw >= t4 && rd4 && !rd4.ready && peak < 4) holds.push(t4 - 1);
  if (capped >= t5 && rd5 && !rd5.ready && peak < 5) holds.push(t5 - 1);
  let gated = raw;
  for (const b of holds) if (b < gated) gated = b;
  const floor = peak >= 5 ? t5 : peak >= 4 ? t4 : 0;
  gated = Math.max(gated, floor);
  const dem = (rd5 && rd5.demand) || {};
  const vetIds = Game.livingVeteranIds ? (Game.livingVeteranIds(5) || []) : [];
  let rosterAlive = 0;
  for (const vid of (vil.roster || [])) {
    if (vid === Game.villagerId) { rosterAlive++; continue; }
    let p = null; try { p = Game.getPerson ? Game.getPerson(vid) : null; } catch (e) {}
    if (p && !p.dead) rosterAlive++;
  }
  return { day: gday(Game), raw: raw, war: s.war | 0, diplomacy: s.diplomacy | 0,
    plenty: s.plenty | 0, capped: capped, gated: gated, peak: peak,
    pinKind: classifyPin({ gated: gated, raw: raw, capped: capped, peak: peak, rd5Ready: !!(rd5 && rd5.ready) }),
    rd5: rd5 ? { ready: !!rd5.ready, armored: rd5.armored | 0, armed: rd5.armed | 0,
      tricks: rd5.tricks | 0, veterans: rd5.veterans | 0, short: (rd5.short || []).slice(),
      demand: dem } : null,
    rd4Short: rd4 ? (rd4.short || []).slice() : null,
    deficits: { armor: Math.max(0, (dem.armored | 0) - ((rd5 && rd5.armored) | 0)),
      weapons: Math.max(0, (dem.armed | 0) - ((rd5 && rd5.armed) | 0)),
      tricks: Math.max(0, (dem.tricks | 0) - ((rd5 && rd5.tricks) | 0)),
      veterans: Math.max(0, (dem.veterans | 0) - ((rd5 && rd5.veterans) | 0)) },
    vetIds: vetIds, vetNames: vetIds.map(id => refNameOf(Game, id)),
    rosterAlive: rosterAlive };
}


// ---- SECONDLINK census (sim-secondlink-b) ----
// secondlinkSnapshot(Game): daily link/candidate-supply/raiser-gate
// census (prereg S2). Computation runs IDENTICALLY on both legs;
// sole variable is output retention (SECONDLINK_CENSUS). Reads are
// pure except lazy empty-lore-object creation inside
// knowsVillage/vgoalWeights, identical both legs. No RNG.
// Event wrappers are this-preserving passthroughs installed both
// legs, recorded after leg only.
function slActiveLinks(Game) {
  const out = [];
  try {
    const ls = Game.hierarchyState ? (Game.hierarchyState() || []) : [];
    for (const l of ls) {
      if (!l || l.status !== 'active') continue;
      out.push({ kind: l.kind || 'primary', primary: l.primary || null,
        subordinate: l.subordinate || null, a: l.a || null, b: l.b || null,
        day: l.day != null ? l.day : null, trust: l.trust != null ? l.trust : null,
        status: l.status });
    }
  } catch (e) {}
  return out;
}
function slLinkedIds(Game) {
  const ids = {};
  for (const l of slActiveLinks(Game)) {
    for (const id of [l.primary, l.subordinate, l.a, l.b]) {
      if (id && id !== 'haven') ids[id] = 1;
    }
  }
  return ids;
}
function slScholarKnows(Game, ov) {
  // Pure replica of knowsVillage(ov) for the player knower: direct
  // state reads only (villageLoreOf lazily writes empty objects).
  try {
    if (!ov || ov.id === 'haven') return true;
    const st = Game.state || {}; const vil = st.village || {};
    const lore = vil.villageLore || {};
    const me = Game.villagerId || 'player';
    if (lore[me] && lore[me][ov.id]) return true;
    if (ov.generated) return true;
    if (ov.rumored) {
      const rumors = (st.scholar || {}).rumors || [];
      for (const r of rumors) {
        if (r && r.type === 'village' && r.villageId === ov.id && r.delivered) return true;
      }
    }
  } catch (e) {}
  return false;
}
function slLivingVillagers(Game) {
  const vil = (Game.state || {}).village || {};
  const out = [];
  for (const vid of (vil.roster || [])) {
    if (!vid || vid === Game.villagerId) continue;
    let p = null; try { p = Game.getPerson ? Game.getPerson(vid) : null; } catch (e) {}
    if (p && p.dead) continue;
    try { if (Game.deadMarked && Game.deadMarked(vid)) continue; } catch (e) {}
    out.push(vid);
  }
  return out;
}
// slRaiseGate(Game, vid, villageId): replica of bondLinkRaiseCand
// gates (bond-initiation.js) returning per-gate booleans. Drive
// read via vgoalWeights (identical both legs).
function slRaiseGate(Game, vid, villageId) {
  const st = Game.state || {}; const vil = st.village || {};
  const day = (st.scholar || {}).day || 0;
  const g = { alive: false, trustOk: false, driveOk: false, lore: false,
    pendingFree: false, cooldownClear: false, unlinked: false,
    exists: false, talkFree: false, eligible: false, trust: null,
    buildStanding: null };
  try {
    g.alive = slLivingVillagers(Game).indexOf(vid) !== -1;
    const t = (vil.trust || {})[vid];
    g.trust = t != null ? t : null;
    g.trustOk = t != null && t >= 20;
    let w = null;
    try { w = Game.vgoalWeights ? Game.vgoalWeights(vid) : null; } catch (e) { w = null; }
    g.buildStanding = w && w.build_standing != null ? Math.round(w.build_standing * 1000) / 1000 : null;
    g.driveOk = !!(w && (w.build_standing || 0) >= 1);
    const lore = (vil.villageLore || {})[vid] || {};
    g.lore = !!lore[villageId];
    g.pendingFree = !((vil.linkRaises || {})[vid]);
    // pairKey replica: bondKey if present else sorted join. The
    // linkRaiseState key is pairKey(vid, villageId).
    let lk = null;
    try { lk = Game.bondKey ? Game.bondKey(vid, villageId) : (vid < villageId ? vid + '|' + villageId : villageId + '|' + vid); }
    catch (e) { lk = vid < villageId ? vid + '|' + villageId : villageId + '|' + vid; }
    const rec = (vil.linkRaiseState || {})[lk] || null;
    g.cooldownClear = !(rec && day - (rec.day || 0) < 14);
    g.unlinked = !slLinkedIds(Game)[villageId];
    g.exists = (st.otherVillages || []).some(ov => ov && ov.id === villageId);
    const treq = (vil.talkRequests || {})[vid];
    g.talkFree = !(treq && !treq.delivered);
    // bondLinkRaiseCand does NOT check talkFree (stageLinkRaise
    // does); eligible = cand gates, stageable adds talkFree.
    g.eligible = !!(g.alive && g.trustOk && g.driveOk && g.lore &&
      g.pendingFree && g.cooldownClear && g.unlinked && g.exists);
    g.stageable = !!(g.eligible && g.talkFree);
  } catch (e) {}
  return g;
}
// ENDFILLER table observation (turnpick lineage, prereg S3): pure reads only —
// tableSeat/tablePreview/progState recompute live, write nothing.
function tableSnapshot(Game) {
  const t = { seat: null, waiting: false, done: false, previewSeat: null, previewReady: false };
  try { const ts = Game.tableSeat ? Game.tableSeat() : null; t.seat = ts ? (ts.seat || null) : null; } catch (e) {}
  try { const pg = Game.progState ? Game.progState() : null; t.waiting = !!(pg && pg.tableWaiting); t.done = !!(pg && pg.tableDone); } catch (e) {}
  try { const pv = Game.tablePreview ? Game.tablePreview() : null; if (pv) { t.previewSeat = pv.seat || null; t.previewReady = !!pv.ready; } } catch (e) {}
  return t;
}
function secondlinkSnapshot(Game) {
  const st = Game.state || {}; const vil = st.village || {};
  const pin = pinSnapshot(Game);
  const links = slActiveLinks(Game);
  const linked = slLinkedIds(Game);
  let broken = 0;
  try {
    for (const l of (Game.hierarchyState ? (Game.hierarchyState() || []) : [])) {
      if (l && l.status === 'broken') broken++;
    }
  } catch (e) {}
  const villagers = slLivingVillagers(Game);
  const loreAll = vil.villageLore || {};
  const candidates = [];
  const supply = { villages: 0, scholarKnownUnlinked: 0,
    villagerKnownUnlinked: 0, peerEligible: 0, shutDoor: 0,
    scholarKnown: 0, villagerKnown: 0 };
  for (const ov of (st.otherVillages || [])) {
    if (!ov || ov.id === 'haven') continue;
    supply.villages++;
    const sk = slScholarKnows(Game, ov);
    let vk = 0;
    for (const vid of villagers) if (loreAll[vid] && loreAll[vid][ov.id]) vk++;
    const isLinked = !!linked[ov.id];
    const opinion = ov.opinion != null ? ov.opinion : 0;
    if (sk) supply.scholarKnown++;
    if (vk > 0) supply.villagerKnown++;
    if (!isLinked && sk) supply.scholarKnownUnlinked++;
    if (!isLinked && vk > 0) supply.villagerKnownUnlinked++;
    if (!isLinked && sk && opinion >= 10) supply.peerEligible++;
    if (!isLinked && opinion <= -20) supply.shutDoor++;
    candidates.push({ id: ov.id, name: ov.name || ov.id, scholarKnows: sk,
      villagerKnowers: vk, linkedActive: isLinked, opinion: opinion,
      generated: !!ov.generated, rumored: !!ov.rumored,
      courtshipDeclinedDay: ov.courtshipDeclined != null ? ov.courtshipDeclined : null });
  }
  // Raiser-gate decomposition over (villager x lore village) pairs.
  const gates = { lorePairs: 0, unlinkedPairs: 0, trustOk: 0, driveOk: 0,
    pendingFree: 0, cooldownClear: 0, talkFree: 0, eligiblePairs: 0,
    stageablePairs: 0, eligibleVillagers: 0, eligibleVillages: 0 };
  const eligVids = {}, eligVillages = {};
  for (const vid of villagers) {
    const lore = loreAll[vid] || {};
    for (const villageId of Object.keys(lore)) {
      gates.lorePairs++;
      const g = slRaiseGate(Game, vid, villageId);
      if (g.unlinked) gates.unlinkedPairs++;
      if (g.unlinked && g.trustOk) gates.trustOk++;
      if (g.unlinked && g.trustOk && g.driveOk) gates.driveOk++;
      if (g.unlinked && g.trustOk && g.driveOk && g.pendingFree) gates.pendingFree++;
      if (g.unlinked && g.trustOk && g.driveOk && g.pendingFree && g.cooldownClear) gates.cooldownClear++;
      if (g.eligible) { gates.eligiblePairs++; eligVids[vid] = 1; eligVillages[villageId] = 1; }
      if (g.stageable) gates.stageablePairs++;
      if (g.eligible && g.talkFree) gates.talkFree++;
    }
  }
  gates.eligibleVillagers = Object.keys(eligVids).length;
  gates.eligibleVillages = Object.keys(eligVillages).length;
  const pendingRaises = [];
  for (const vid of Object.keys(vil.linkRaises || {})) {
    const r = (vil.linkRaises || {})[vid];
    if (r) pendingRaises.push({ vid: vid, villageId: r.villageId || null,
      day: r.day != null ? r.day : null, line: r.line || null });
  }
  const raiseOutcomes = {};
  for (const k of Object.keys(vil.linkRaiseState || {})) {
    const rec = (vil.linkRaiseState || {})[k];
    if (rec && rec.outcome) raiseOutcomes[rec.outcome] = (raiseOutcomes[rec.outcome] || 0) + 1;
  }
  const pc = st.pendingCounter || null;
  const pn = st.pendingNational || null;
  let rank = null;
  try { rank = Game.scaleRank ? Game.scaleRank() : null; } catch (e) { rank = null; }
  return {
    day: gday(Game),
    links: links, activeLinks: links.length, brokenLinks: broken,
    pendingCounter: pc ? { targetId: pc.targetId || null,
      kind: pc.kind || 'primary', day: pc.day != null ? pc.day : null } : null,
    pendingNational: pn ? { shape: pn.shape || null,
      day: pn.day != null ? pn.day : null } : null,
    scaleRank: rank,
    standing: { gated: pin.gated, raw: pin.raw, diplomacy: pin.diplomacy,
      peakWave: pin.peak },
    candidates: candidates, supply: supply, gates: gates,
    pendingRaises: pendingRaises, raiseOutcomes: raiseOutcomes,
    table: tableSnapshot(Game),
    livingVillagers: villagers.length, living: pin.rosterAlive,
    won: !!Game.won, over: !!Game.over, villageLost: !!Game.villageLost,
  };
}
// installSecondlinkWrappers(Game, events, errors): passthrough
// recorders for every proposal channel. Installed BOTH legs;
// events recorded into the array on both legs but only retained
// in output on the census leg. No RNG, no state writes beyond
// the original call.
function slReturnClass(r) {
  if (r == null) return 'null';
  if (r === 'counter') return 'counter';
  if (typeof r === 'object') {
    if (r.status === 'active' && (r.primary || r.a)) return 'formed-link';
    if (r.ok === true) return 'ok';
    if (r.ok === false) return 'not-ok';
    return 'object';
  }
  return String(r);
}
function slPreState(Game, targetId) {
  const st = Game.state || {};
  const ov = (st.otherVillages || []).find(x => x && x.id === targetId) || null;
  const pc = st.pendingCounter || null;
  return { activeLinks: slActiveLinks(Game).length,
    alreadyLinked: targetId ? !!slLinkedIds(Game)[targetId] : null,
    scholarKnows: ov ? slScholarKnows(Game, ov) : null,
    opinion: ov && ov.opinion != null ? ov.opinion : null,
    villageExists: !!ov,
    pendingCounter: pc ? { targetId: pc.targetId || null, kind: pc.kind || 'primary' } : null };
}
function installSecondlinkWrappers(Game, events, errors, censusRows, censusOn) {
  const wrap = function (name, channel, describe) {
    if (typeof Game[name] !== 'function') {
      if (errors) errors.push('secondlink-wrap-missing: ' + name);
      return;
    }
    const orig = Game[name];
    Game[name] = function () {
      const args = Array.prototype.slice.call(arguments);
      let pre = null, extra = {};
      try { extra = describe(args) || {}; pre = slPreState(Game, extra.targetId || null); } catch (e) {}
      let r, threw = null;
      try { r = orig.apply(this, arguments); }
      catch (e) { threw = String(e && e.message).slice(0, 80); throw e; }
      finally {
        try {
          events.push(Object.assign({ day: gday(Game), channel: channel,
            pre: pre, ret: threw ? 'threw' : slReturnClass(r),
            threw: threw, postActiveLinks: slActiveLinks(Game).length,
            postPendingCounter: (Game.state && Game.state.pendingCounter)
              ? { targetId: Game.state.pendingCounter.targetId || null,
                  kind: Game.state.pendingCounter.kind || 'primary' } : null }, extra));
        } catch (e) { if (errors) errors.push('secondlink-event: ' + String(e.message).slice(0, 80)); }
      }
      return r;
    };
  };
  wrap('proposeLink', 'proposeLink', a => ({ targetId: a[0] || null,
    asSubordinate: !!(a[1] && a[1].asSubordinate),
    tributeKcalPerWeek: a[1] && a[1].tributeKcalPerWeek != null ? a[1].tributeKcalPerWeek : null }));
  wrap('proposeCovenant', 'proposeCovenant', a => ({ targetId: a[0] || null, kind: 'covenant' }));
  wrap('proposeTrade', 'proposeTrade', a => ({ targetId: a[0] || null, kind: 'trade' }));
  wrap('answerCounter', 'answerCounter', a => {
    const pc = (Game.state || {}).pendingCounter || null;
    return { how: a[0] || null, targetId: pc ? pc.targetId || null : null,
      kind: pc ? pc.kind || 'primary' : null };
  });
  wrap('acceptLinkRaise', 'acceptLinkRaise', a => {
    let villageId = null;
    try { const p = Game.pendingLinkRaise ? Game.pendingLinkRaise(a[0]) : null; villageId = p ? p.villageId : null; } catch (e) {}
    return { vid: a[0] || null, targetId: villageId };
  });
  wrap('declineLinkRaise', 'declineLinkRaise', a => {
    let villageId = null;
    try { const p = Game.pendingLinkRaise ? Game.pendingLinkRaise(a[0]) : null; villageId = p ? p.villageId : null; } catch (e) {}
    return { vid: a[0] || null, targetId: villageId };
  });
  wrap('stageLinkRaise', 'stageLinkRaise', a => ({ vid: a[0] || null, targetId: a[1] || null }));
  // Formation channels (pilot repair): first link on this surface
  // forms via ladder stage-3 reward -> _formLink, never proposeLink.
  wrap('_formLink', 'formLink', a => ({ targetId: a[0] || null,
    asSubordinate: !!(a[1] && a[1].asSubordinate),
    tributeKcalPerWeek: a[1] && a[1].tributeKcalPerWeek != null ? a[1].tributeKcalPerWeek : null }));
  wrap('_formPeerLink', 'formPeerLink', a => ({ targetId: a[0] || null,
    kind: a[1] && a[1].kind ? a[1].kind : null }));
  wrap('_ladderRewardLink', 'ladderRewardLink', () => ({}));
  wrap('ladderGrantStageReward', 'ladderGrantStageReward', () => ({}));
  // ENDFILLER funnel recorders (turnpick lineage): seating -> spoken
  // -> offered -> picked. Passthroughs, both legs identical, no
  // RNG, no state writes beyond the original call.
  const slPendingRaise = vid => {
    try { const p = Game.pendingLinkRaise ? Game.pendingLinkRaise(vid) : null;
      return p ? (p.villageId || null) : null; } catch (e) { return null; }
  };
  if (typeof Game.talkTo === 'function') {
    const origTalk = Game.talkTo;
    Game.talkTo = function (vid) {
      const pendingVillage = slPendingRaise(vid);
      const preLinks = slActiveLinks(Game).length;
      const r = origTalk.apply(this, arguments);
      try { events.push({ day: gday(Game), channel: 'talkOpen', vid: vid || null,
        targetId: pendingVillage, pendingRaiseVillage: pendingVillage,
        pre: { activeLinks: preLinks }, ret: slReturnClass(r),
        postActiveLinks: slActiveLinks(Game).length }); }
      catch (e) { if (errors) errors.push('rolefit-talkopen: ' + String(e.message).slice(0, 80)); }
      return r;
    };
  } else if (errors) errors.push('rolefit-wrap-missing: talkTo');
  // ROLETRIM offered-choice census (prereg S3): union of
  // convoChoices ids offered to each vid since that vid's last
  // non-navigation turn (menu:more paging unions pages, matching
  // what the picker sees); stamped on rolepick events. Recorder
  // only, both legs identical, no RNG/state writes.
  const offeredUnion = {};
  if (typeof Game.convoTurn === 'function') {
    const origTurn = Game.convoTurn;
    Game.convoTurn = function (vid, choiceId) {
      const pendingVillage = slPendingRaise(vid);
      // ROLEFIT fit capture (prereg S3): raw person inputs pre-turn
      // on rolepick picks, read directly from Game (not via
      // competent.js) so the analyzer recomputes coherence from
      // recorded inputs. Both legs identical; recorder only.
      let fitRec = null;
      if (String(choiceId || '').indexOf('party_rolepick:') === 0) {
        try {
          const vil = (Game.state || {}).village || {};
          const comp = {};
          for (const t of ['tend', 'patrol', 'hunt', 'scout', 'forage', 'teach', 'wood', 'stone']) {
            try { comp[t] = Game.villagerCompetence ? Game.villagerCompetence(vid, t) : 1; } catch (e) { comp[t] = 1; }
          }
          const held = {};
          const pr = vil.partyRoles || {};
          for (const id of Object.keys(pr)) if (pr[id]) held[pr[id]] = id;
          const hpRaw = (vil.health || {})[vid];
          fitRec = {
            occ: String((Game.occupationLabel ? Game.occupationLabel(vid) : '') || '').toLowerCase(),
            comp, hp: hpRaw == null ? 100 : hpRaw,
            sick: !!((vil.sick || {})[vid]),
            temper: (Game.npcTemper ? Game.npcTemper(vid) : 'steady') || 'steady',
            held,
          };
        } catch (e) { fitRec = null; }
      }
      let spoken = null;
      try { const c = Game.convoGet ? Game.convoGet(vid) : null;
        spoken = c ? !!c.linkRaiseSpoken : null; } catch (e) {}
      // TRADEPRICE recorder (prereg S4): offered trade ids the
      // picker saw (union since last non-navigation turn),
      // pre-turn pending context, post-turn outcome. Pure reads
      // both legs; never records hidden ware-truth fields.
      let tradeRec = null;
      try {
        const TRADE_IDS = ['trade', 'hawker', 'trade_yes', 'trade_no', 'hawker_yes', 'hawker_no'];
        const offeredTradeIds = Object.keys(offeredUnion[vid] || {})
          .filter(id => TRADE_IDS.indexOf(id) !== -1);
        const c = Game.convoGet ? Game.convoGet(vid) : null;
        const st = Game.state || {}, vil = st.village || {}, sch = st.scholar || {};
        const finishedOf = () => (sch.inventory || []).reduce((t, it) => {
          try {
            if (!it || (it.kcalEach || 0) <= 0 || (it.units || 0) <= 0) return t;
            if (Game.isFinishedFood && !Game.isFinishedFood(it)) return t;
            return t + (it.kcalEach || 0) * (it.units || 1);
          } catch (e) { return t; }
        }, 0);
        const pantryOf = () => (vil.pantry || []).reduce((t, i) =>
          t + (i.kcalEach || 0) * (i.units || 1), 0);
        let ware = null;
        if (c && c.pendingHawk) {
          const w = (vil.hawkerStock || {})[vid];
          if (w && !w.sold) {
            let price = w.price || 0;
            try { if (Game.goodsTradePrice) price = Game.goodsTradePrice(w.price); } catch (e) {}
            ware = { name: w.name || null, kind: w.kind || null, price,
              valueKcal: w.kind === 'food' ? (w.units || 1) * (w.kcalEach || 0) : 0 };
          }
        }
        const pid = c && c.pendingTrade ? (c.pendingTrade.pid || null) : null;
        const lvlOf = () => {
          if (!pid) return null;
          const e = ((st.codex || {}).plants || {})[pid];
          return e ? (e.level || 0) : 0;
        };
        tradeRec = {
          offeredTradeIds,
          pendingKind: c && c.pendingTrade ? 'trade' : (c && c.pendingHawk ? 'hawker' : null),
          priceKind: c && c.pendingTrade ? (c.pendingTrade.price || null) : null,
          pid, plantLevelBefore: lvlOf(),
          scholarKcalBefore: sch.kcal || 0,
          pantryKcalBefore: pantryOf(), finishedKcalBefore: finishedOf(),
          ware,
          invNamesBefore: choiceId === 'hawker_yes'
            ? (sch.inventory || []).map(it => it.name || it.itemId || it.id || null) : null,
          _finishedOf: finishedOf, _lvlOf: lvlOf,
        };
      } catch (e) { tradeRec = null; }
      const preLinks = slActiveLinks(Game).length;
      const offeredIds = String(choiceId || '').indexOf('party_rolepick:') === 0
        ? Object.keys(offeredUnion[vid] || {}) : null;
      const r = origTurn.apply(this, arguments);
      if (choiceId !== 'menu:more') delete offeredUnion[vid];
      if (tradeRec) {
        try {
          const c2 = Game.convoGet ? Game.convoGet(vid) : null;
          const sch2 = (Game.state || {}).scholar || {};
          tradeRec.pendingKindAfter = c2 && c2.pendingTrade ? 'trade'
            : (c2 && c2.pendingHawk ? 'hawker' : null);
          tradeRec.plantLevelAfter = tradeRec._lvlOf ? tradeRec._lvlOf() : null;
          tradeRec.scholarKcalAfter = sch2.kcal || 0;
          tradeRec.finishedKcalAfter = tradeRec._finishedOf ? tradeRec._finishedOf() : null;
          tradeRec.wareAcquired = null;
          if (choiceId === 'hawker_yes' && Array.isArray(tradeRec.invNamesBefore)) {
            const beforeCounts = {};
            for (const nm of tradeRec.invNamesBefore) beforeCounts[nm] = (beforeCounts[nm] || 0) + 1;
            for (const it of (sch2.inventory || [])) {
              const nm = it.name || it.itemId || it.id || null;
              if ((beforeCounts[nm] || 0) > 0) beforeCounts[nm]--;
              else { tradeRec.wareAcquired = nm; break; }
            }
          }
        } catch (e) {}
        delete tradeRec._finishedOf; delete tradeRec._lvlOf;
        delete tradeRec.invNamesBefore;
      }
      try { events.push({ day: gday(Game), channel: 'convoTurn', vid: vid || null,
        choiceId: choiceId || null, fit: fitRec, offeredIds: offeredIds, trade: tradeRec, targetId: pendingVillage,
        pendingRaiseVillage: pendingVillage, linkRaiseSpoken: spoken,
        pre: { activeLinks: preLinks }, ret: slReturnClass(r),
        postActiveLinks: slActiveLinks(Game).length }); }
      catch (e) { if (errors) errors.push('rolefit-convoturn: ' + String(e.message).slice(0, 80)); }
      return r;
    };
  } else if (errors) errors.push('rolefit-wrap-missing: convoTurn');
  if (typeof Game.convoChoices === 'function') {
    const origChoices = Game.convoChoices;
    Game.convoChoices = function (vid) {
      const r = origChoices.apply(this, arguments);
      try {
        const ids = (Array.isArray(r) ? r : []).map(c => c && c.id).filter(Boolean);
        try { const u = offeredUnion[vid] || (offeredUnion[vid] = {}); for (const id of ids) u[id] = 1; } catch (e) {}
        const pendingVillage = slPendingRaise(vid);
        if (pendingVillage || ids.some(id => String(id).indexOf('link:') === 0)) {
          events.push({ day: gday(Game), channel: 'convoOffer', vid: vid || null,
            targetId: pendingVillage, pendingRaiseVillage: pendingVillage,
            choiceIds: ids, pre: { activeLinks: slActiveLinks(Game).length },
            ret: 'object', postActiveLinks: slActiveLinks(Game).length });
        }
      } catch (e) { if (errors) errors.push('rolefit-convooffer: ' + String(e.message).slice(0, 80)); }
      return r;
    };
  } else if (errors) errors.push('rolefit-wrap-missing: convoChoices');
  // npcLinkRaiseTick: record pending-raise sets pre/post so staged
  // and expired raises are visible even between daily snapshots.
  if (typeof Game.npcLinkRaiseTick === 'function') {
    const origTick = Game.npcLinkRaiseTick;
    Game.npcLinkRaiseTick = function () {
      const snap = () => {
        const vil = (Game.state || {}).village || {};
        return Object.keys(vil.linkRaises || {}).map(vid => {
          const r = (vil.linkRaises || {})[vid] || {};
          return { vid: vid, villageId: r.villageId || null, day: r.day != null ? r.day : null, line: r.line || null };
        });
      };
      let pre = [];
      try { pre = snap(); } catch (e) {}
      const r = origTick.apply(this, arguments);
      // Daily census row from the tick (fires every simulated day;
      // policy-daily snapshot missed contest days — pilot repair).
      // Computed BOTH legs, retained census leg only.
      try { const _row = secondlinkSnapshot(Game); if (censusOn && censusRows) censusRows.push(_row); }
      catch (e) { if (errors) errors.push('secondlink-census-tick: ' + String(e.message).slice(0, 80)); }
      try {
        events.push({ day: gday(Game), channel: 'npcLinkRaiseTick',
          preRaises: pre, postRaises: snap(),
          pre: slPreState(Game, null), ret: slReturnClass(r),
          postActiveLinks: slActiveLinks(Game).length,
          postPendingCounter: (Game.state && Game.state.pendingCounter)
            ? { targetId: Game.state.pendingCounter.targetId || null,
                kind: Game.state.pendingCounter.kind || 'primary' } : null });
      } catch (e) { if (errors) errors.push('secondlink-tick-event: ' + String(e.message).slice(0, 80)); }
      return r;
    };
  } else if (errors) errors.push('secondlink-wrap-missing: npcLinkRaiseTick');
}
async function oneRun(seed) {
  resetRowSeq(); // SEQFIX: per-seed seq determinism (ROWSEQ_RESET=0 exact old)
  const policy = riskAware;
  let sysCap = null;
  const sysCapRef = { game: null };
  if (CAPTURE_ON) sysCap = makeSysCap(function () { return sysCapRef.game || (globalThis.Scattering && globalThis.Scattering.Game); });
  const loadOpts = { seed: seed, mode: 'tradecontact-' + MODE, fullTelemetry: false };
  if (CAPTURE_ON) loadOpts.captureSysSay = sysCap;
  const { Game } = await loadGame(loadOpts);
  sysCapRef.game = Game;
  const vetSays = [];
  const pinSays = [];
  const launchSays = [];
  let launchOverflow = 0;
  let sysSayCalls = null;
  if (CAPTURE_ON) {
    sysSayCalls = sysCap.length + sysCap.overflow;
    const origSysSay = Game.sysSay;
    Game.sysSay = function () { sysSayCalls++; return origSysSay.apply(this, arguments); };
  }
  // ARENAFALL: observation-neutral contestChoose return-class
  // wrapper, installed BOTH legs identically so no-advance
  // exposure (null + {arena} without log) is countable in the
  // before leg too. this-preserving, return/throw passthrough,
  // no RNG, no game-state writes.
  const chooseCounts = { calls: 0, blocked: 0, null: 0, arenaNoLog: 0, arenaLog: 0, done: 0, phase: 0, other: 0, threw: 0 };
  const chooseNoAdvanceDays = {}; // day -> no-advance returns that day
  if (typeof Game.contestChoose === 'function') {
    const origChoose = Game.contestChoose;
    Game.contestChoose = function () {
      chooseCounts.calls++;
      let r;
      try { r = origChoose.apply(this, arguments); }
      catch (e) { chooseCounts.threw++; throw e; }
      let cls = 'other';
      if (r == null) cls = 'null';
      else if (r.blocked) cls = 'blocked';
      else if (r.arena) cls = r.log ? 'arenaLog' : 'arenaNoLog';
      else if (r.done) cls = 'done';
      else if (r.phase) cls = 'phase';
      chooseCounts[cls]++;
      if (cls === 'null' || cls === 'arenaNoLog') {
        const d = gday(Game);
        chooseNoAdvanceDays[d] = (chooseNoAdvanceDays[d] || 0) + 1;
      }
      return r;
    };
  }
  const gearLines = [], takeLines = [], teleTakes = []; // stayrepeat corpse-take recorders
  let sayCount = 0;
  const errors = [];
  if (RECORDER_ON) try {
    const origSay = Game.say;
    Game.say = function () {
      try {
        const arg = arguments.length ? arguments[0] : null;
        if (typeof arg === 'string') {
          sayCount++;
          if (SAY_RE.test(arg) && vetSays.length < 400) vetSays.push({ day: gday(Game), line: String(arg).slice(0, 600) });
          if (PIN_SAY_RE.test(arg) && pinSays.length < 600) pinSays.push({ day: gday(Game), line: String(arg).slice(0, 600) });
          if (CAPTURE_ON) {
            const lp = parseLaunchLine(arg);
            if (lp) {
              if (launchSays.length < CAPTURE_CAP) launchSays.push({ day: gday(Game), speaker: lp.speaker, weapon: lp.weapon, shape: lp.shape, line: String(arg).slice(0, 600) });
              else launchOverflow++;
            }
          }
          if (GEAR_RE.test(arg)) gearLines.push({ day: gday(Game), line: String(arg).slice(0, 600) });
          if (TAKE_RE.test(arg)) takeLines.push({ day: gday(Game), line: String(arg).slice(0, 600) });
        }
      } catch (e) { errors.push('say-wrap: ' + String(e.message).slice(0, 80)); }
      return origSay.apply(this, arguments);
    };
  } catch (e) { errors.push('say-wrap-install: ' + String(e.message).slice(0, 80)); }
  try { const origTele = Game.tele;
    if (typeof origTele === 'function') Game.tele = function (kind, data) {
      try { if (kind === 'villager_gear' && data && data.via === 'corpse')
        teleTakes.push({ day: gday(Game), vid: data.vid || null, item: data.item || null }); } catch (e) {}
      return origTele.apply(this, arguments);
    }; } catch (e) { errors.push('tele-wrap-install: ' + String(e.message).slice(0, 80)); }

  await setupGame(Game);
  let vf = null;
  vf = VF.install(Game);
  let lastSnapDay = -1;
  let lastCtx = null;

  // ---- WAVE-4 PER-ENCOUNTER RECORDER ----
  // (inherited from the vetparty driver; skipped whole when the
  // recorder is off — determinism leg D2.)
  const v4encounters = [];
  const v4gates = [];
  const v4seeds = [];
  const v4departs = [];
  // ---- DAWNBID CAPTURE ----
  const dawnbidScores = [];
  const dawnbidDeparts = [];
  const dawnbidCensus = [];
  const dawnbidStarts = [];
  // ---- PARTYDMG LEDGERS (prereg §4) ----
  const spearDeparts = [];
  const allStarts = [];
  const expFights = [];
  const spearTrack = [];
  // ---- PARTYDMG LEDGER (prereg §4) ----
  const w4dmgFights = [];
  const allFights = []; // LEADSHIELD2: every field fight, any wave/origin
  // The recorder's ledger bundle (v4encounters/v4gates are
  // read-only inputs for the spearTrack met counts).
  const spearL = { spearDeparts: spearDeparts, allStarts: allStarts, expFights: expFights,
    spearTrack: spearTrack, w4dmgFights: w4dmgFights, allFights: allFights, v4departs: v4departs, dawnbidDeparts: dawnbidDeparts,
    v4encounters: v4encounters, v4gates: v4gates, open: {} };
  // ---- LAUNCHPARTY: skip-reason rows ----
  const launchdefSkips = [];
  // ---- COMPANIONPOOL CAPTURE ----
  const companionPool = [];
  // ---- GEARACCESS ledgers ----
  const gearGrants = [], gearTakes = [], gearFightEntry = [], gearDaily = [];
  const pinDaily = [];
  const secondlinkDaily = [];
  const secondlinkEvents = [];
  // SECONDLINK: proposal-channel wrappers BOTH legs (prereg S2).
  try { installSecondlinkWrappers(Game, secondlinkEvents, errors, secondlinkDaily, CENSUS_ON); } catch (e) { errors.push('secondlink-wrap-install: ' + String(e.message).slice(0, 80)); }
  const gearL = { gearGrants: gearGrants, gearTakes: gearTakes, gearFightEntry: gearFightEntry };
  // ---- LAUNCHSURVIVE TRACKER (sim-launchsurvive-a) ----
  // One row per live wave-4 plan holder per day (recorded in the
  // daily snapshot block alongside dawnbidCensus). LAUNCHSURVIVE=1
  // only; flag unset = this array stays empty and no
  // `v4launchTrack` key is written on the output.
  const v4launchTrack = [];
  const lastGateByVid = {};
  function waveOf(mdef) { try { return (mdef && mdef.wave) | 0; } catch (e) { return 0; } }
  function trickKnownOf(mid) { try { return !!(Game.villageKnowsTrick && Game.villageKnowsTrick(mid)); } catch (e) { return false; } }
  function planOf(vid) { try { const v = (Game.state || {}).village || {}; return (v.winPlan || {})[vid] || null; } catch (e) { return null; } }
  function needWaveOf() {
    try {
      const beat = (Game.state || {})._standingDeferBeat || {};
      if (beat[5] != null && Game.waveUnlockReady) { const r5 = Game.waveUnlockReady(5); if (r5 && (r5.short || []).indexOf('veterans') !== -1) return 4; }
      if (beat[4] != null && Game.waveUnlockReady) { const r4 = Game.waveUnlockReady(4); if (r4 && (r4.short || []).indexOf('veterans') !== -1) return 3; }
    } catch (e) {}
    return null;
  }
  try {
    const origGate = Game.winPlanFightGate;
    if (RECORDER_ON && typeof origGate === 'function') {
      Game.winPlanFightGate = function (vid, mdef) {
        const ret = origGate.apply(this, arguments);
        try {
          const w = waveOf(mdef);
          if (w >= 4 && mdef && mdef.id) { // LAUNCHPARTY: gate stage covers wave-4+ (was wave == 4)
            let sensed = [vid];
            try { const s = (typeof this.villagerFightAllies === 'function') ? (this.villagerFightAllies(vid) || []) : []; for (const x of s) if (sensed.indexOf(x) === -1) sensed.push(x); } catch (e) {}
            const gateParty = (ret && ret.party) ? ret.party.slice() : null;
            let allArmed = true, allArmored = true;
            const gear = {};
            const judged = gateParty || sensed;
            for (const p of judged) { const g = gearOfReplica(this, p); gear[p] = { armed: g.armed, armored: g.armored, armorP: g.armorP }; if (!g.armed) allArmed = false; if (!g.armored) allArmored = false; }
            const plan = planOf(vid);
            const row = { day: gday(Game), vid: vid, mid: mdef.id, wave: w,
              result: ret ? (ret.avoid ? 'avoid' : (ret.seek ? 'seek' : 'other')) : 'null',
              reason: (ret && ret.reason) || null,
              partySize: gateParty ? gateParty.length : sensed.length,
              sensedSize: sensed.length,
              countedSize: gateParty ? Math.max(0, gateParty.length - sensed.length) : 0,
              party: gateParty || sensed.slice(), sensed: sensed.slice(),
              allArmed: allArmed, allArmored: allArmored, gear: gear,
              trickKnown: trickKnownOf(mdef.id),
              planStage: plan ? plan.stage : null, planTarget: plan ? plan.target : null,
              planParty: plan && plan.party ? plan.party.slice() : [],
              needWave: needWaveOf() };
            v4gates.push(row);
            lastGateByVid[vid] = row;
          }
        } catch (e) { errors.push('v4gate-log: ' + String(e.message).slice(0, 80)); }
        return ret;
      };
    } else if (RECORDER_ON) errors.push('winPlanFightGate-wrap: not a function');
  } catch (e) { errors.push('winPlanFightGate-wrap-install: ' + String(e.message).slice(0, 80)); }
  try {
    const origSeed = Game.winPlanSeedFromFight;
    if (RECORDER_ON && typeof origSeed === 'function') {
      Game.winPlanSeedFromFight = function (vid, mdef, outcome) {
        // SEEDPATHS: classify the firing path BEFORE the call, from
        // the outcome + the caller's stack (the stack is a pure read;
        // the classification never touches game state or RNG).
        let seedPath = 'unknown-no-stack';
        let seedCaller = null;
        try {
          const st = (new Error('launchparty-caller')).stack || '';
          seedCaller = firstCallerFrame(st);
          seedPath = classifySeedPath(outcome || null, st);
        } catch (e) { seedPath = 'unknown-stack-error'; }
        const ret = origSeed.apply(this, arguments);
        try {
          const w = waveOf(mdef);
          if (w >= 3 && mdef && mdef.id) {
            const plan = planOf(vid);
            v4seeds.push({ day: gday(Game), vid: vid, mid: mdef.id, wave: w, outcome: outcome || null,
              path: seedPath, caller: seedCaller, blocked: (ret == null),
              stageAfter: plan ? plan.stage : null, target: plan ? plan.target : null,
              node: plan && plan.node ? { nx: plan.node.nx, ny: plan.node.ny } : null });
          }
        } catch (e) { errors.push('v4seed-log: ' + String(e.message).slice(0, 80)); }
        return ret;
      };
    } else if (RECORDER_ON) errors.push('winPlanSeedFromFight-wrap: not a function');
  } catch (e) { errors.push('winPlanSeedFromFight-wrap-install: ' + String(e.message).slice(0, 80)); }
  try {
    const origFF = Game.fieldFight;
    if (RECORDER_ON && typeof origFF === 'function') {
      Game.fieldFight = function (vid, mdef, m, opts) {
        const w = waveOf(mdef);
        const watch = (SEEDLAND ? w >= 4 : w === 4) && mdef && mdef.id;
        let row = null;
        // Pre-call live-instance read ONLY (a fallback for records
        // without the post-call fields). On the expedition path the
        // monster DEF's hp is a RANGE, never a spawned number — the
        // spawned HP is recovered AFTER the call (recoverMHpStart).
        let preHp = null;
        try {
          var hpOf = function (o) { if (!o) return null; var v = (o.maxHp != null ? o.maxHp : o.hp); return (typeof v === 'number' && isFinite(v) && v > 0) ? v : null; };
          preHp = hpOf(m) || hpOf(mdef);
        } catch (e) {}
        // BOWOPEN: ranged kit at fight entry (pre-call read — the
        // volley spends ammo, so the post-call pack no longer shows
        // what the fighter opened with). Pure reads, no RNG, no writes.
        let rangedId = null, ammoAtEntry = 0;
        try {
          const vp = (this.getPerson ? this.getPerson(vid) : null);
          const S = (typeof globalThis !== 'undefined' ? globalThis.Scattering : null) || {};
          if (vp && S.equipment && S.equipment.rangedWeaponOf) {
            const rw = S.equipment.rangedWeaponOf(vp, this.data.items);
            if (rw) {
              rangedId = rw.itemId || rw.id || null;
              const rdef = (this.data.items || []).find(function (d) { return d.id === rangedId; });
              const ammoId = (rdef && rdef.weapon && rdef.weapon.ammo) || null;
              if (ammoId) {
                for (let ai = 0; ai < (vp.items || []).length; ai++) {
                  const ent = vp.items[ai];
                  const eid = (typeof ent === 'string') ? ent : (ent && (ent.itemId || ent.id || ent.material));
                  if (eid === ammoId) ammoAtEntry += (typeof ent === 'string') ? 1 : (ent.units || 1);
                }
              }
            }
          }
        } catch (e) {}
        // PARTYDMG: allies' ranged kit at entry (the same pure read
        // as the lead's, per ally vid in opts.allyVids). The volley
        // is lead-only, so allies never volley — but the spear-carrier
        // share question counts every fighter present at entry, not
        // just the lead. Pure reads, no RNG, no writes.
        let allyKit = [];
        try {
          const allyVidsPre = ((opts && opts.allyVids) || []).slice(0, 2);
          const S2 = (typeof globalThis !== 'undefined' ? globalThis.Scattering : null) || {};
          for (let ai2 = 0; ai2 < allyVidsPre.length; ai2++) {
            const avid = allyVidsPre[ai2];
            let aRangedId = null, aAmmo = 0;
            try {
              const ap = (this.getPerson ? this.getPerson(avid) : null);
              if (ap && S2.equipment && S2.equipment.rangedWeaponOf) {
                const arw = S2.equipment.rangedWeaponOf(ap, this.data.items);
                if (arw) {
                  aRangedId = arw.itemId || arw.id || null;
                  const adef = (this.data.items || []).find(function (d) { return d.id === aRangedId; });
                  const aAmmoId = (adef && adef.weapon && adef.weapon.ammo) || null;
                  if (aAmmoId) {
                    for (let aj = 0; aj < (ap.items || []).length; aj++) {
                      const aent = ap.items[aj];
                      const aeid = (typeof aent === 'string') ? aent : (aent && (aent.itemId || aent.id || aent.material));
                      if (aeid === aAmmoId) aAmmo += (typeof aent === 'string') ? 1 : (aent.units || 1);
                    }
                  }
                }
              }
            } catch (e2) {}
            allyKit.push({ vid: avid, rangedId: aRangedId, ammoAtEntry: aAmmo });
          }
        } catch (e) { allyKit = []; }
        if (watch) {
          const lg = lastGateByVid[vid] || null;
          row = { day: gday(Game), vid: vid, mid: mdef.id, wave: w,
            mHpStart: null, // recovered post-call from the fight record
            vKill: false,
            mHpStartRec: null, // diagnostic: CONTACTREC's rec.mHpStart
            alliesN: (opts && opts.allies) | 0,
            allyVids: ((opts && opts.allyVids) || []).slice(0, 2),
            allyFromStart: !!(opts && opts.allyFromStart),
            gate: lg ? { result: lg.result, reason: lg.reason,
              partySize: lg.partySize, sensedSize: lg.sensedSize, countedSize: lg.countedSize,
              allArmed: lg.allArmed, allArmored: lg.allArmored, trickKnown: lg.trickKnown,
              planStage: lg.planStage, planTarget: lg.planTarget } : null,
            outcome: null, rounds: null, vTaken: null, mDealt: null,
            calledHelp: null, allyVid: null, fleeHpFrac: null,
            fleeWise: null, fleeLearn: null,
            // BOWOPEN: ranged kit at entry + the opening volley itself
            // (rec.volley: shots/hits/dmg, null when no ranged kit).
            rangedId: rangedId, ammoAtEntry: ammoAtEntry, volley: null,
            // PARTYDMG: allies' kit at entry + the contact finish
            // (the spear's only entry contribution).
            allyKit: allyKit, contactFinish: null,
            trickBefore: trickKnownOf(mdef.id), trickAfter: null, lines: [], log: [] };
          // LAUNCHPARTY: SEEDLAND hard-on — every encounter row
          // carries `origin` (expedition / world-tick / patrol /
          // aid / other:<fn> / unclassified), read from the call
          // stack at the wrap.
          if (SEEDLAND) row.origin = fightOrigin();
        }
        let rec = null;
        try { rec = origFF.apply(this, arguments); }
        finally { if (watch) { /* row closed below */ } }
        try {
          if (watch && row && rec) {
            // RECORDER REPAIR (finding #2488): spawned HP recovered
            // AFTER the call from the fight record — the agency path
            // passes a DEF (hp range), so no pre-call number exists.
            var recov = recoverMHpStart(rec, preHp);
            row.mHpStart = recov.mHpStart;
            row.vKill = !!recov.vKill;
            try { row.mHpStartRec = (typeof rec.mHpStart === 'number' && isFinite(rec.mHpStart)) ? rec.mHpStart : null; } catch (e) {}
            row.outcome = rec.outcome || null;
            row.rounds = rec.rounds | 0;
            row.vTaken = rec.vTaken | 0;
            row.mDealt = rec.mDealt | 0;
            // BOWOPEN: the opening volley, straight from the fight
            // record (the field engine's own numbers — never snapshots).
            try { row.volley = (rec.volley && typeof rec.volley.shots === 'number') ? { shots: rec.volley.shots | 0, hits: rec.volley.hits | 0, dmg: rec.volley.dmg | 0, ammoLeft: (rec.volley.ammoLeft != null ? rec.volley.ammoLeft | 0 : null) } : null; } catch (e) { row.volley = null; }
            // PARTYDMG: the contact finish, straight from the fight
            // record (fieldFights.js contactfinish block, wave>=3 —
            // a spear in the ranged slot counts as kind 'spear').
            try {
              row.contactFinish = (rec.contactFinishAttempted || rec.contactFinishKill)
                ? { attempted: !!rec.contactFinishAttempted, instrument: rec.contactFinishInstrument || null,
                    weapon: rec.contactFinishWeapon || null, dmg: (rec.contactFinishDmg != null ? rec.contactFinishDmg | 0 : null),
                    kill: !!rec.contactFinishKill, beastHp: (rec.contactFinishBeastHp != null ? rec.contactFinishBeastHp | 0 : null) }
                : null;
            } catch (e) { row.contactFinish = null; }
            row.calledHelp = !!rec.calledHelp;
            row.allyVid = rec.allyVid || null;
            // GEARUP-B2: the engine's own tier record for this fight
            // (rec.gearTier: on/leadTier/leadMult/allyMults) — the
            // analyzer's W0 engagement check reads it from here.
            try { row.gearTier = rec.gearTier ? { on: !!rec.gearTier.on, leadTier: rec.gearTier.leadTier, leadMult: rec.gearTier.leadMult, allyMult: rec.gearTier.allyMult, ally2Mult: rec.gearTier.ally2Mult, ally3Mult: rec.gearTier.ally3Mult } : null; } catch (e) { row.gearTier = null; }
            row.ally2Vid = rec.ally2Vid || null; // SENSE: the fight's second joiner (old driver: allyVid only)
            row.fleeHpFrac = (rec.fleeHpFrac != null ? +rec.fleeHpFrac.toFixed(2) : null);
            row.fleeWise = !!rec.fleeWise;
            row.fleeLearn = !!rec.fleeLearn;
            // DAMAGE-B (7): flee-classification fields via the
            // shared helper (same code the rich row uses — one code
            // path, so the two row types can never disagree about a
            // fight). mHpLeft/vHpLeft are the close-of-fight values;
            // the live-numbers race is computed in the analyzer.
            try { Object.assign(row, fleeClassFields(rec, row.outcome)); } catch (e) { row.fleeBranch = (row.outcome === 'vFlee' ? 'other' : null); }
            row.trickAfter = trickKnownOf(mdef.id);
            try { row.log = (rec.log || []).slice(0, 20).map(function (s) { return String(s).slice(0, 400); }); } catch (e) { row.log = []; }
            v4encounters.push(row);
          }
        } catch (e) { errors.push('v4enc-log: ' + String(e.message).slice(0, 80)); }
        return rec;
      };
    } else if (RECORDER_ON) errors.push('fieldFight-wrap: not a function');
  } catch (e) { errors.push('fieldFight-wrap-install: ' + String(e.message).slice(0, 80)); }
  // PARTYDMG: install the five additions (stageBow ledger,
  // allStarts, expFights, departs holder kit). Installed AFTER
  // the v4encounters fieldFight wrap (the recorder's expFights
  // wrap chains on top of it) and BEFORE the DAWNBID
  // startExpedition wrap (which chains on top of the recorder's
  // allStarts wrap). The departs wraps live in the recorder, not
  // inline here, so the proof test installs the exact same code.
  if (RECORDER_ON) { try { installPartydmgRecorder(Game, spearL, errors); } catch (e) { errors.push('partydmg-install: ' + String(e.message).slice(0, 80)); } }
  if (RECORDER_ON) { try { installGearRecorder(Game, gearL, errors); } catch (e) { errors.push('gear-install: ' + String(e.message).slice(0, 80)); } }

  // ---- DAWNBID: startExpedition outcomes (supplementary) ----
  // Records, for a wave-4 plan holder, whether each startExpedition
  // call left an expedition standing. The depart-row derivation
  // (post-call exped checks) stays primary; this wrap names the
  // exact call that failed. Pure reads + driver-local writes.
  try {
    const origStartExp = Game.startExpedition;
    if (RECORDER_ON && typeof origStartExp === 'function') {
      Game.startExpedition = function (vid, hx, hy, announce, opts) {
        let before = null;
        try { before = planOf(vid); } catch (e) {}
        const watch = planIsWave4(Game, before);
        const ret = origStartExp.apply(this, arguments);
        try {
          if (watch) {
            let expedAfter = false;
            try { const a = this.agencyState ? this.agencyState() : null; expedAfter = !!(a && a.exped && a.exped[vid]); } catch (e2) {}
            dawnbidStarts.push({ day: gday(Game), vid: vid,
              directed: !!(opts && opts.tx != null && opts.ty != null),
              target: before ? (before.target || null) : null,
              stage: before ? (before.stage || null) : null,
              expedAfter: expedAfter });
          }
        } catch (e) { errors.push('dawnbid-start-log: ' + String(e.message).slice(0, 80)); }
        return ret;
      };
    } else if (!RECORDER_ON) { /* wraps off — determinism leg D2 */ }
    else errors.push('startExpedition-wrap: not a function');
  } catch (e) { errors.push('startExpedition-wrap-install: ' + String(e.message).slice(0, 80)); }
  // ---- DAWNBID: candidate-bid capture in the dawn scorer ----
  // Wraps vbrainScorePick (the Game method that receives the FULL
  // candidate list, win-plan extras included) and records, per
  // scoring call for a wave-4 plan holder (or any call carrying a
  // win-plan candidate): the bid list, the pick, the commit, and
  // the holder's plan + gear at scoring time. Pure reads: the
  // candidate projection is taken BEFORE the call; the commit/log
  // are read AFTER it. No state writes, no RNG.
  try {
    const origScore = Game.vbrainScorePick;
    if (RECORDER_ON && typeof origScore === 'function') {
      Game.vbrainScorePick = function (vid, cands, opts) {
        let candsProj = null;
        try {
          candsProj = (cands || []).map(function (c) {
            return c ? { kind: c.kind || null, w: (c.w != null ? c.w : null),
              winPlanAction: c.winPlanAction || null,
              companion: c.companion || null,
              companion2: c.companion2 || null,
              companion3: c.companion3 || null,
              vbrainSrc: c.vbrainSrc || null } : null;
          });
        } catch (e) { candsProj = null; }
        const ret = origScore.apply(this, arguments);
        try {
          const plan = planOf(vid);
          const hasWinPlanCand = (candsProj || []).some(function (c) { return c && c.winPlanAction; });
          if (planIsWave4(Game, plan) || hasWinPlanCand) {
            let commit = null;
            try { commit = (typeof this.vbrainCommit === 'function') ? this.vbrainCommit(vid) : null; } catch (e) {}
            let log = null;
            try { log = (typeof this.vbrainLastLog === 'function') ? this.vbrainLastLog(vid) : null; } catch (e) {}
            let logCands = null;
            try {
              logCands = (log && log.candidates) ? log.candidates.map(function (c) {
                return c ? { kind: c.kind || null, score: (c.score != null ? c.score : null),
                  winPlanAction: c.winPlanAction || null } : null;
              }) : null;
            } catch (e) { logCands = null; }
            const g = gearOfReplica(Game, vid);
            dawnbidScores.push({ day: gday(Game), part: (Game.dayPart | 0), vid: vid,
              cands: candsProj,
              pick: log ? { kind: log.pick || null, winPlanAction: log.winPlanAction || null,
                override: log.override || null, corePick: log.corePick || null } : null,
              logCands: logCands,
              commit: commit ? { kind: commit.kind || null,
                winPlanAction: commit.winPlanAction || null,
                companion: commit.companion || null,
                companion2: commit.companion2 || null,
                companion3: commit.companion3 || null } : null,
              plan: plan ? { stage: plan.stage || null, target: plan.target || null,
                needWave: (plan.needWave != null ? plan.needWave : null),
                party: (plan.party || []).slice() } : null,
              holderGear: { armed: g.armed, armored: g.armored } });
            // COMPANIONPOOL: one pool row per SCORED dawn (part 0) for
            // a wave-4+ plan holder. The bid companion (if any) is read
            // off the same candidate projection, so the analyzer can
            // check the replica's ranked pick against the real
            // findCompanion pick the scorer saw. Pure reads only.
            try {
              if (planIsWave4(Game, plan) && (Game.dayPart | 0) === 0) {
                const pool = poolReplica(Game, vid);
                if (pool) {
                  let bidCompanion = null;
                  try {
                    const launch = (candsProj || []).find(function (c) { return c && c.winPlanAction === 'party_launch'; });
                    bidCompanion = launch ? (launch.companion || null) : null;
                  } catch (e2) { bidCompanion = null; }
                  companionPool.push({ day: gday(Game), part: 0, vid: vid,
                    target: plan.target || null, stage: plan.stage || null,
                    holderProfile: pool.holderProfile, holderNode: pool.holderNode,
                    haven: pool.haven, rosterN: pool.rosterN,
                    counts: pool.counts, fails: pool.fails,
                    eligible: pool.eligible.slice(),
                    rankedOrder: pool.rankedOrder, rankedPick: pool.rankedPick,
                    rankedVia: pool.rankedVia, bidCompanion: bidCompanion,
                    agree: bidCompanion == null ? null : (pool.rankedPick === bidCompanion),
                    members: pool.members });
                } else {
                  errors.push('launchparty-replica-null: day ' + gday(Game) + ' vid ' + vid);
                }
              }
            } catch (e) { errors.push('launchparty-log: ' + String(e.message).slice(0, 80)); }
          }
        } catch (e) { errors.push('dawnbid-score-log: ' + String(e.message).slice(0, 80)); }
        return ret;
      };
    } else if (!RECORDER_ON) { /* wraps off — determinism leg D2 */ }
    else errors.push('vbrainScorePick-wrap: not a function');
  } catch (e) { errors.push('vbrainScorePick-wrap-install: ' + String(e.message).slice(0, 80)); }
  // LAUNCHPARTY: install the agencyTick skip-reason recorder (shared
  // game). Skipped whole when the recorder is off (D2). Mode 'on':
  // the PROFILEGATE bypass is landed in this base.
  let skipRec = null;
  if (RECORDER_ON) { try { skipRec = installSkipRecorder(Game, 'on', errors, launchdefSkips); } catch (e) { errors.push('launchparty-skip-install: ' + String(e.message).slice(0, 80)); } }

  const wrapped = Object.assign({}, policy, {
    daily: function (Gm, ctx) {
      lastCtx = ctx;
      try { return policy.daily(Gm, ctx); } finally {
        try {
          const d = gday(Game);
          if (vf && d !== lastSnapDay) {
            lastSnapDay = d;
            vf.snapshot();
            // DAWNBID census: one row per live wave-4 plan at end
            // of day (churn detection — stage/target/deletion diffs
            // day over day). Pure reads.
            if (RECORDER_ON) {
              try {
                const wp = ((Game.state || {}).village || {}).winPlan || {};
                for (const pvid of Object.keys(wp)) {
                  const pl = wp[pvid];
                  if (!planIsWave4(Game, pl)) continue;
                  let alive = true;
                  try { const p = Game.getPerson ? Game.getPerson(pvid) : null; if (p && p.dead) alive = false; } catch (e) {}
                  let node = null;
                  try { const n = Game.npcNode ? Game.npcNode(pvid) : null; if (n) node = { nx: n.nx, ny: n.ny }; } catch (e) {}
                  let exped = false;
                  try { const a = Game.agencyState ? Game.agencyState() : null; exped = !!(a && a.exped && a.exped[pvid]); } catch (e) {}
                  let sick = false, health = 100;
                  try { sick = !!(((Game.state || {}).village || {}).sick || {})[pvid]; } catch (e) {}
                  try { const h = (((Game.state || {}).village || {}).health || {})[pvid]; if (h !== undefined) health = h; } catch (e) {}
                  const g = gearOfReplica(Game, pvid);
                  dawnbidCensus.push({ day: d, vid: pvid, target: pl.target || null,
                    needWave: (pl.needWave != null ? pl.needWave : null),
                    stage: pl.stage || null, party: (pl.party || []).slice(),
                    holderAlive: alive, holderNode: node, holderExped: exped,
                    holderSick: sick, holderHealth: health,
                    holderGear: { armed: g.armed, armored: g.armored } });
                }
              } catch (e) { errors.push('dawnbid-census: ' + String(e.message).slice(0, 80)); }
            }
            // LAUNCHSURVIVE tracker: one row per live wave-4 plan
            // holder per day — holder/companion nodes, last-known
            // tile, target persistence. Same population + cadence
            // as the census (end of day). Pure reads.
            if (RECORDER_ON && LAUNCHSURVIVE) {
              try {
                const wp = ((Game.state || {}).village || {}).winPlan || {};
                const vil = (Game.state || {}).village || {};
                const hx = (vil.px != null ? vil.px : 4), hy = (vil.py != null ? vil.py : 4);
                const sightings = vil.monsterSightings || {};
                for (const pvid of Object.keys(wp)) {
                  const pl = wp[pvid];
                  if (!planIsWave4(Game, pl)) continue;
                  let alive = true;
                  try { const p = Game.getPerson ? Game.getPerson(pvid) : null; if (p && p.dead) alive = false; } catch (e) {}
                  let node = null;
                  try { const n = Game.npcNode ? Game.npcNode(pvid) : null; if (n) node = { nx: n.nx, ny: n.ny }; } catch (e) {}
                  let exped = false;
                  try { const a = Game.agencyState ? Game.agencyState() : null; exped = !!(a && a.exped && a.exped[pvid]); } catch (e) {}
                  let sick = false, health = 100;
                  try { sick = !!((vil.sick || {})[pvid]); } catch (e) {}
                  try { const h = (vil.health || {})[pvid]; if (h !== undefined) health = h; } catch (e) {}
                  const partyNodes = {};
                  try {
                    for (const pid of (pl.party || [])) {
                      let pn = null;
                      try { const n = Game.npcNode ? Game.npcNode(pid) : null; if (n) pn = { nx: n.nx, ny: n.ny }; } catch (e) {}
                      partyNodes[pid] = pn;
                    }
                  } catch (e) { errors.push('launch-track-partynodes: ' + String(e.message).slice(0, 80)); }
                  let planNode = null;
                  try { if (pl.node) planNode = { nx: pl.node.nx, ny: pl.node.ny }; } catch (e) {}
                  let sightingTile = null;
                  try {
                    const list = sightings[pvid] || [];
                    for (let i = list.length - 1; i >= 0; i--) {
                      const s = list[i];
                      if (s && s.mid === pl.target) { sightingTile = { tx: s.tx, ty: s.ty, day: s.day }; break; }
                    }
                  } catch (e) {}
                  let lastKnownTile = null, lastKnownSource = null;
                  if (sightingTile) { lastKnownTile = { nx: sightingTile.tx, ny: sightingTile.ty }; lastKnownSource = 'sighting'; }
                  else if (planNode) { lastKnownTile = planNode; lastKnownSource = 'planNode'; }
                  const tp = targetPersistence(Game, pl.target, lastKnownTile);
                  v4launchTrack.push({ day: d, vid: pvid, target: pl.target || null,
                    needWave: (pl.needWave != null ? pl.needWave : null),
                    stage: pl.stage || null, party: (pl.party || []).slice(),
                    holderAlive: alive, holderNode: node, holderExped: exped,
                    holderSick: sick, holderHealth: health,
                    haven: { nx: hx, ny: hy },
                    partyNodes: partyNodes, planNode: planNode,
                    sightingTile: sightingTile,
                    lastKnownTile: lastKnownTile, lastKnownSource: lastKnownSource,
                    targetNearDist: tp.nearDist, targetNearCount: tp.nearCount,
                    targetAliveCount: tp.aliveCount });
                }
              } catch (e) { errors.push('launch-track: ' + String(e.message).slice(0, 80)); }
            }
            // PARTYDMG: daily lifecycle of open spear departures.
            if (RECORDER_ON) {
              try { updateSpearTrack(Game, spearL, d); } catch (e) { errors.push('spear-track-daily: ' + String(e.message).slice(0, 80)); }
            }
            // GEARACCESS: daily tier>1-weapon holder snapshot.
            if (RECORDER_ON) {
              try { gearDaily.push(gearHolderSnapshot(Game)); } catch (e) { errors.push('gear-daily: ' + String(e.message).slice(0, 80)); }
            }
            // STANDING199: daily pin snapshot (pure reads).
            if (RECORDER_ON) {
              try { pinDaily.push(pinSnapshot(Game)); } catch (e) { errors.push('pin-daily: ' + String(e.message).slice(0, 80)); }
            }
            // SECONDLINK: daily census computed BOTH legs
            // (identical reads), retained census leg only.
            try { secondlinkSnapshot(Game); } catch (e) { errors.push('secondlink-census: ' + String(e.message).slice(0, 80)); }
          }
        } catch (e) { errors.push('snapshot: ' + String(e.message).slice(0, 80)); }
      }
    },
  });

  let result = null;
  await quietLog(async function () { result = await runDays(Game, wrapped, { days: DAYS, manifest: undefined, sampleEvery: 1 }); });
  try { if (vf) vf.snapshot(); } catch (e) {}
  try { if (vf) vf.uninstall(); } catch (e) { errors.push('uninstall-vf: ' + String(e.message).slice(0, 80)); }
  // PARTYDMG: end-of-run close of open spear departures.
  try { closeSpearTrack(Game, spearL, gday(Game)); } catch (e) { errors.push('spear-track-close: ' + String(e.message).slice(0, 80)); }
  try { const _slFinal = secondlinkSnapshot(Game); if (CENSUS_ON && (!secondlinkDaily.length || secondlinkDaily[secondlinkDaily.length - 1].day !== _slFinal.day)) secondlinkDaily.push(_slFinal); } catch (e) { errors.push('secondlink-census-final: ' + String(e.message).slice(0, 80)); }

  const st = Game.state || {};
  let scaleRank = null, unlocked = null;
  try { scaleRank = Game.scaleRank ? Game.scaleRank() : null; } catch (e) { errors.push('scaleRank: ' + String(e.message).slice(0, 80)); }
  try { unlocked = Game.unlockedWave ? Game.unlockedWave() : null; } catch (e) { errors.push('unlockedWave: ' + String(e.message).slice(0, 80)); }
  let standing = null;
  try { standing = Game.villageStandingTotal ? Game.villageStandingTotal() : null; } catch (e) {}
  let pantryKcal = 0;
  try {
    pantryKcal = ((st.village || {}).pantry || []).reduce(function (a, i) { return a + (i.kcalEach || 0) * (i.units || 1); }, 0);
  } catch (e) {}
  let ready4 = null, ready5 = null, ladderVets4 = null, winPlanStats = null;
  try { ready4 = Game.waveCombatReadiness ? Game.waveCombatReadiness(4) : null; } catch (e) { errors.push('ready4: ' + String(e.message).slice(0, 80)); }
  try { ready5 = Game.waveCombatReadiness ? Game.waveCombatReadiness(5) : null; } catch (e) { errors.push('ready5: ' + String(e.message).slice(0, 80)); }
  try { ladderVets4 = (typeof Game._ladderLivingVeterans === 'function') ? Game._ladderLivingVeterans(4) : null; } catch (e) { errors.push('ladderVets4: ' + String(e.message).slice(0, 80)); }
  try { winPlanStats = (typeof Game.winPlanStats === 'function') ? Game.winPlanStats() : null; } catch (e) { errors.push('winPlanStats: ' + String(e.message).slice(0, 80)); }

  const deaths = ((result && result.samples && result.samples.deaths) || []).map(function (d) {
    return { day: d.day, kind: d.kind || null, who: d.who || null, cause: d.cause || null, player: !!d.player };
  });

  const out = {
    seed: seed, arm: 'tradecontact-b', run: RUN, mode: MODE, leg: MODE,
    anchorCommit: ANCHOR, standingMarker: STANDING_MARKER,
    brainSha: BRAIN_SHA, carryPresent: CARRY_PRESENT,
    wiringSha: WIRING_SHA, sensePresent: SENSE_PRESENT,
    gameSha: GAME_SHA, bowopenPresent: BOWOPEN_PRESENT,
    speargatePresent: SPEARGATE_PRESENT, speargateOn: SPEARGATE_ON,
    senseexpedOn: SENSEEXPED_ON, fightally2On: FIGHTALLY2_ON,
    bowopenOn: BOWOPEN_ON, partystartOn: PARTYSTART_ON,
    tierstrikeOn: TIERSTRIKE_ON, tierstrikeEnv: TIERSTRIKE_ENV, tierstrikeDefaultOn: TIERSTRIKE_DEFAULT_ON, fightsSha: FIGHTS_SHA, tierstrikePresent: TIERSTRIKE_PRESENT,
    realarmorOn: REALARMOR_ON, realarmorEnv: REALARMOR_ENV, realarmorPresent: REALARMOR_PRESENT, realarmorDefaultOn: REALARMOR_DEFAULT_ON,
    gearaccessOn: GEARACCESS_ON, gearaccessEnv: GEARACCESS_ENV, gearaccessPresent: GEARACCESS_PRESENT,
    holderlaunchOn: HOLDERLAUNCH_ON, holderlaunchEnv: HOLDERLAUNCH_ENV, holderlaunchPresent: HOLDERLAUNCH_PRESENT,
    leadshieldOn: LEADSHIELD_ON, leadshieldEnv: LEADSHIELD_ENV, leadshieldPresent: LEADSHIELD_PRESENT,
    fleestayOn: FLEESTAY_ON, fleestayEnv: FLEESTAY_ENV, fleestayPresent: FLEESTAY_PRESENT,
    grantvoiceEnv: GRANTVOICE_ENV, stayvoiceEnv: STAYVOICE_ENV, stayseverityEnv: STAYSEVERITY_ENV, stayrepeatEnv: STAYREPEAT_ENV, prizeorderEnv: PRIZEORDER_ENV,
    courtAnswerEnv: COURT_ANSWER_ENV, counterAnswerEnv: COUNTER_ANSWER_ENV,
    sitverbEnv: (process.env.SITVERB != null ? process.env.SITVERB : null),
    corpsegearEnv: CORPSEGEAR_ENV, corpsegearOn: CORPSEGEAR_ON,
    gearvoiceEnv: (process.env.GEARVOICE != null ? process.env.GEARVOICE : null),
    courtPresent: COURT_PRESENT, counterPresent: COUNTER_PRESENT,
    champrestraintEnv: CHAMPRESTRAINT_ENV,
    agencySha: AGENCY_SHA, partystartPresent: PARTYSTART_PRESENT,
    recorderOn: RECORDER_ON,
    policySha: POLICY_SHA, policy: 'risk-aware', noadvanceEnv: NOADVANCE_ENV, censusEnv: CENSUS_ENV,
    talkEnv: TALK_ENV, raiserEnv: RAISER_ENV, turnpickEnv: TURNPICK_ENV, endfillerEnv: ENDFILLER_ENV, rolefitEnv: ROLEFIT_ENV, rolepickEnv: ROLEPICK_ENV, acceptfloorEnv: ACCEPTFLOOR_ENV, rolevacancyEnv: ROLEVACANCY_ENV, roletrimEnv: ROLETRIM_ENV, acceptrationEnv: ACCEPTRATION_ENV, tradepriceEnv: TRADEPRICE_ENV, tradestageEnv: TRADESTAGE_ENV, tradecoolEnv: TRADECOOL_ENV, tradecontactEnv: TRADEGIVEUP_ENV,
    talkSummary: { deepConvos: (lastCtx || {}).deepConvos || 0, deepTurns: (lastCtx || {}).deepTurns || 0, talked: (lastCtx || {}).talked || 0, convoActionRefused: (lastCtx || {}).convoActionRefused || 0, endfillerEnds: (lastCtx || {}).endfillerEnds || 0, endfillerGuarded: (lastCtx || {}).endfillerGuarded || 0 },
    sitSummary: { sitverbSat: (lastCtx || {}).sitverbSat || 0, sitverbSeatKind: (lastCtx || {}).sitverbSeatKind || null, sitverbSeatDay: (lastCtx || {}).sitverbSeatDay || null, sitverbSeatAttempts: (lastCtx || {}).sitverbSeatAttempts || 0, sitverbSeatFailed: (lastCtx || {}).sitverbSeatFailed || 0 },
    riskSummary: { riskContestBlockedSkips: (lastCtx || {}).riskContestBlockedSkips || 0, riskContestFallthroughs: (lastCtx || {}).riskContestFallthroughs || 0, riskContestFallthroughRefusals: (lastCtx || {}).riskContestFallthroughRefusals || 0, riskContestAllBlocked: (lastCtx || {}).riskContestAllBlocked || 0, riskContestNoAdvance: (lastCtx || {}).riskContestNoAdvance || 0, riskContestThrew: (lastCtx || {}).riskContestThrew || 0 },
    arenaSummary: { harnessContestNoAdvance: (lastCtx || {}).harnessContestNoAdvance || 0, harnessContestArenaBreaks: (lastCtx || {}).harnessContestArenaBreaks || 0, harnessContestBlockedSkips: (lastCtx || {}).harnessContestBlockedSkips || 0, harnessContestFallthroughs: (lastCtx || {}).harnessContestFallthroughs || 0, harnessContestAllBlocked: (lastCtx || {}).harnessContestAllBlocked || 0 },
    chooseCounts: chooseCounts,
    chooseNoAdvanceDays: Object.keys(chooseNoAdvanceDays).map(d => ({ day: +d, count: chooseNoAdvanceDays[d] })).sort((a, b) => a.day - b.day),
    days: result.days, gameDays: (st.scholar && st.scholar.day) || 0,
    endReason: result.endReason, won: !!Game.won, over: !!Game.over,
    villageLost: !!Game.villageLost, scaleRank: scaleRank,
    maxWave: result.maxWaveUnlocked || 1, unlockedWave: unlocked, standing: standing,
    endPantryKcal: pantryKcal,
    ready4: ready4, ready5: ready5, ladderVets4: ladderVets4,
    winPlanStats: winPlanStats,
    // BOWOPEN: launch gear-up staging counters (village.bowOpen) +
    // how many distinct villagers were staged — the mechanism
    // section's denominators, read from live state at run end.
    bowOpen: (st.village && st.village.bowOpen) ? JSON.parse(JSON.stringify(st.village.bowOpen)) : null,
    bowOpenStagedVids: (st.village && st.village.bowOpenByVid) ? Object.keys(st.village.bowOpenByVid).length : 0,
    // SPEARGATE gate-replication counters (sim-instrument-a, blank
    // #4): the per-departure spear-gate seen/passed counts for this
    // seed, read from the live village.bowOpen counters the game
    // code maintains inside villagerStageBow (src/js/game.js).
    // spearSeen = departures whose equipped ranged entry is a spear
    // (a melee weapon sitting in the ranged slot, carrying no ammo);
    // spearPassed = of those, the ones the gate passes over to the
    // sources (SPEARGATE on only — the gate read uses volleyWeaponOf
    // when on, rangedWeaponOf when off). One villagerStageBow call
    // = one departure gear-up. When staging never ran (BOWOPEN off
    // — the ctl leg), village.bowOpen is absent and both counters
    // are null (unobserved), never 0: a zero would claim the gate
    // saw nobody, which is unmeasured. When staging ran, a missing
    // key means zero seen (the game bumps the key only on sighting).
    spearSeen: (st.village && st.village.bowOpen) ? (st.village.bowOpen.spearSeen | 0) : null,
    spearPassed: (st.village && st.village.bowOpen) ? (st.village.bowOpen.spearPassed | 0) : null,
    // SPEARGATE: the per-vid staging map (bowopen §12 gap) — {vid: {day, source, itemId}}
    // so alreadyHad-with-a-spear can be cross-checked by item id.
    bowOpenByVid: (st.village && st.village.bowOpenByVid) ? JSON.parse(JSON.stringify(st.village.bowOpenByVid)) : null,
    vetSays: vetSays, pinSays: pinSays, pinDaily: pinDaily, sayCount: sayCount,
    secondlinkDaily: CENSUS_ON ? secondlinkDaily : null, // endfiller: census ON both legs
    secondlinkEvents: CENSUS_ON ? secondlinkEvents : null,
    captureOn: CAPTURE_ON, launchSays: launchSays, launchOverflow: launchOverflow,
    sysSays: CAPTURE_ON ? Array.from(sysCap) : [], sysSayCalls: sysSayCalls,
    sysOverflow: CAPTURE_ON ? sysCap.overflow : 0,
    gearLines: gearLines, takeLines: takeLines, teleTakes: teleTakes,
    instrumentErrors: (vf ? vf.t.instrumentErrors : []).concat(errors),
    deaths: deaths,
    samples: result.samples || null,
    v4seeds: v4seeds, v4departs: v4departs, v4gates: v4gates, v4encounters: v4encounters,
    spearDeparts: spearDeparts, allStarts: allStarts, expFights: expFights, spearTrack: spearTrack,
    w4dmgFights: w4dmgFights, allFights: allFights,
    dawnbidScores: dawnbidScores, dawnbidDeparts: dawnbidDeparts, dawnbidCensus: dawnbidCensus,
    dawnbidStarts: dawnbidStarts, launchdefSkips: launchdefSkips,
    companionPool: companionPool,
    gearaccessFires: (st.village && st.village.gearAccessFires) || 0,
    holderLaunchFires: (st.village && st.village.holderLaunchFires) || 0,
    gearGrants: gearGrants, gearTakes: gearTakes, gearFightEntry: gearFightEntry,
    gearDaily: gearDaily, gearEnd: (function () { try { return gearHolderSnapshot(Game); } catch (e) { return null; } })(),
    wave4Ids: loadWave4Ids(),
  };
  // LAUNCHSURVIVE=1 only: the launch tracker array + flag. Flag
  // unset = no `v4launchTrack` key at all (the seedland no-origin-
  // key pattern), so flag-unset corpora stay byte-identical to
  // seedpaths/seedland output.
  if (LAUNCHSURVIVE) { out.v4launchTrack = v4launchTrack; out.launchTrackOn = true; }
  if (vf) {
    out.killCalls = vf.t.killCalls;
    out.pyrrhicCalls = vf.t.pyrrhicCalls;
    out.casts = vf.t.casts;
    out.spawns = vf.t.spawns;
    out.fights = vf.t.fights;
    out.teleCounts = vf.t.teleCounts;
    out.teleRows = vf.t.teleRows;
    out.regDeaths = vf.t.deaths;
    out.daily = vf.t.daily;
    out.wrapLive = vf.t.wrapLive;
  }
  return out;
}

if (require.main === module) (async function () {
  if (['before', 'after', 'equiv'].indexOf(MODE) < 0) { console.error('TRADECONTACT-B STOP: MODE must be before, after or equiv, got ' + JSON.stringify(MODE)); process.exit(2); }
  if (CENSUS_ENV !== '1') { console.error('TRADECONTACT-B STOP: SECONDLINK_CENSUS=1 required on BOTH legs (both legs classifiable, prereg).'); process.exit(2); }
  if (TALK_ENV !== null || RAISER_ENV !== null) { console.error('TRADECONTACT-B STOP: COMPETENT_TALK and RAISER_SEAT must be UNSET both legs (talkflip default substrate, prereg).'); process.exit(2); }
  // Shipped-default substrate (prereg S2): conversation gates
  // default-ON unset, ROLEPICK opt-in unset — spelled values
  // refuse, so the stack is judged as it would ship.
  if (TURNPICK_ENV !== null) { console.error('TRADECONTACT-B STOP: TURNPICK must be UNSET both legs (default-ON substrate, prereg).'); process.exit(2); }
  if (ENDFILLER_ENV !== null) { console.error('TRADECONTACT-B STOP: ENDFILLER must be UNSET both legs (default-ON substrate, prereg).'); process.exit(2); }
  if (ROLETRIM_ENV !== null) { console.error('TRADECONTACT-B STOP: ROLETRIM must be UNSET both legs (default-ON substrate, prereg).'); process.exit(2); }
  if (ACCEPTRATION_ENV !== null) { console.error('TRADECONTACT-B STOP: ACCEPTRATION must be UNSET both legs (default-ON substrate, prereg).'); process.exit(2); }
  if (ROLEPICK_ENV !== null) { console.error('TRADECONTACT-B STOP: ROLEPICK must be UNSET both legs (opt-in default off, prereg).'); process.exit(2); }
  if (ACCEPTFLOOR_ENV !== null) { console.error('TRADECONTACT-B STOP: ACCEPTFLOOR must be UNSET both legs (default-ON substrate, prereg).'); process.exit(2); }
  // ROLEFIT/ROLEVACANCY default-ON since stackflip pooled GO:
  // UNSET both legs (shipped-default staffing, prereg S3).
  if (ROLEFIT_ENV !== null) { console.error('TRADECONTACT-B STOP: ROLEFIT must be UNSET both legs (default-ON substrate, prereg).'); process.exit(2); }
  if (ROLEVACANCY_ENV !== null) { console.error('TRADECONTACT-B STOP: ROLEVACANCY must be UNSET both legs (default-ON substrate, prereg).'); process.exit(2); }
  // Substrate: TRADEPRICE=1 BOTH legs (carried price-aware picker,
  // prereg S2). Sole variable: TRADESTAGE (prereg S3/S6).
  if (TRADEPRICE_ENV !== '1') { console.error('TRADECONTACT-B STOP: TRADEPRICE=1 required on BOTH legs (substrate, prereg).'); process.exit(2); }
  if (TRADESTAGE_ENV !== '1') { console.error('TRADECONTACT-B STOP: TRADESTAGE=1 required on BOTH legs (staging substrate, prereg S2).'); process.exit(2); }
  if (TRADECOOL_ENV !== '2') { console.error('TRADECONTACT-B STOP: TRADECOOL=2 required on BOTH legs (cooldown substrate, prereg).'); process.exit(2); }
  if (MODE === 'before' && TRADEGIVEUP_ENV !== null) { console.error('TRADECONTACT-B STOP: before/control leg requires TRADEGIVEUP UNSET (prereg).'); process.exit(2); }
  if (MODE === 'after' && TRADEGIVEUP_ENV !== '1') { console.error('TRADECONTACT-B STOP: after/treatment leg requires TRADEGIVEUP=1 (give-up, prereg).'); process.exit(2); }
  if (MODE === 'equiv' && TRADEGIVEUP_ENV !== '0') { console.error('TRADECONTACT-B STOP: equiv leg requires TRADEGIVEUP=0 (identity spelling vs unset, prereg S2/S7).'); process.exit(2); }
  if (NOADVANCE_ENV !== null) { console.error('TRADECONTACT-B STOP: CONTEST_NOADVANCE_GUARD must be UNSET both legs (landed default-ON substrate, prereg).'); process.exit(2); }
  if (process.env.ROWSEQ_RESET != null) { console.error('TRADECONTACT-B STOP: ROWSEQ_RESET must be UNSET both legs (seqfix per-seed reset default-ON substrate, prereg).'); process.exit(2); }
  if (process.env.CAPABLE_BLOCKED_FALLTHROUGH != null) { console.error('TRADECONTACT-B STOP: CAPABLE_BLOCKED_FALLTHROUGH must be UNSET both legs (landed default-ON substrate, prereg).'); process.exit(2); }
  if (process.env.HARNESS_BLOCKED_FALLTHROUGH != null) { console.error('TRADECONTACT-B STOP: HARNESS_BLOCKED_FALLTHROUGH must be UNSET both legs (landed default-ON substrate, prereg).'); process.exit(2); }
  if (process.env.RISK_BLOCKED_FALLTHROUGH != null) { console.error('TRADECONTACT-B STOP: RISK_BLOCKED_FALLTHROUGH must be UNSET both legs (landed default-ON substrate, prereg).'); process.exit(2); }
  if (process.env.TIERSTRIKE !== '1') { console.error('TRADECONTACT-B STOP: TIERSTRIKE=1 required on BOTH legs (substrate).'); process.exit(2); }
  if (REALARMOR_ENV !== null) { console.error('TRADECONTACT-B STOP: REALARMOR must be UNSET on both legs (NO-GO arm closed).'); process.exit(2); }
  if (GEARACCESS_ENV !== '1') { console.error('TRADECONTACT-B STOP: GEARACCESS=1 required on BOTH legs (pair on, prereg).'); process.exit(2); }
  if (HOLDERLAUNCH_ENV !== '1') { console.error('TRADECONTACT-B STOP: HOLDERLAUNCH=1 required on BOTH legs (pair on, prereg).'); process.exit(2); }
  if (LEADSHIELD_ENV !== '0') { console.error('TRADECONTACT-B STOP: LEADSHIELD=0 required on BOTH legs (shield judged PILOT-NO-GO, prereg).'); process.exit(2); }
  if (FLEESTAY_ENV !== 'narrow') { console.error('TRADECONTACT-B STOP: FLEESTAY=narrow required on BOTH legs (voice inside narrow, prereg).'); process.exit(2); }
  if (!FLEESTAY_PRESENT) { console.error('TRADECONTACT-B STOP: FLEESTAY lever code + expedition tag must be present (both legs).'); process.exit(2); }
  if (GRANTVOICE_ENV !== null) { console.error('TRADECONTACT-B STOP: GRANTVOICE must be UNSET both legs (default ON landed, shipped game includes it, prereg).'); process.exit(2); }
  if (COURT_ANSWER_ENV !== null) { console.error('TRADECONTACT-B STOP: COURT_ANSWER must be UNSET both legs (default ON, prereg).'); process.exit(2); }
  if (COUNTER_ANSWER_ENV !== null) { console.error('TRADECONTACT-B STOP: COUNTER_ANSWER must be UNSET both legs (prereg).'); process.exit(2); }
  if (process.env.SITVERB != null) { console.error('TRADECONTACT-B STOP: SITVERB must be UNSET both legs (default ON, prereg).'); process.exit(2); }
  if (CORPSEGEAR_ENV !== null) { console.error('TRADECONTACT-B STOP: CORPSEGEAR must be UNSET both legs (default ON, prereg).'); process.exit(2); }
  if (STAYVOICE_ENV !== null) { console.error('TRADECONTACT-B STOP: STAYVOICE must be UNSET both legs (default-on-inside-narrow, prereg).'); process.exit(2); }
  if (STAYSEVERITY_ENV !== null) { console.error('TRADECONTACT-B STOP: STAYSEVERITY must be UNSET both legs (default-on-inside-narrow, prereg).'); process.exit(2); }
  if (PRIZEORDER_ENV !== null) { console.error('TRADECONTACT-B STOP: PRIZEORDER must be UNSET both legs (default ON, prereg).'); process.exit(2); }
  if (STAYREPEAT_ENV !== null) { console.error('TRADECONTACT-B STOP: STAYREPEAT must be UNSET both legs (default-on-inside-narrow; capture is sole variable, prereg).'); process.exit(2); }
  if (process.env.GEARVOICE != null) { console.error('TRADECONTACT-B STOP: GEARVOICE must be UNSET both legs (default ON, prereg).'); process.exit(2); }
  if (DAYS !== 120) { console.error('TRADECONTACT-B STOP: DAYS must be 120 (prereg horizon).'); process.exit(2); }
  if (!LEADSHIELD_PRESENT) { console.error('TRADECONTACT-B STOP: LEADSHIELD lever code must be present in src/js/fieldFights.js (both legs).'); process.exit(2); }
  if (process.env.CHAMPRESTRAINT === '1') { console.error('TRADECONTACT-B STOP: CHAMPRESTRAINT must be OFF on both legs (restraint is not part of the pair, prereg).'); process.exit(2); }
  if (!GEARACCESS_PRESENT) { console.error('TRADECONTACT-B STOP: GEARACCESS lever code must be present (villager-build.js/game.js) for the after leg.'); process.exit(2); }
  if (!HOLDERLAUNCH_PRESENT) { console.error('TRADECONTACT-B STOP: HOLDERLAUNCH lever code must be present (companion-score.js + win-plan.js + villager-brain.js) for the after leg.'); process.exit(2); }
  if (process.env.HYPOFLOOR === '1') { console.error('TRADECONTACT-B STOP: HYPOFLOOR must be UNSET on both legs (prereg).'); process.exit(2); }
  if (process.env.PARTYSTART !== '1') { console.error('TRADECONTACT-B STOP: PARTYSTART=1 required on BOTH legs (substrate).'); process.exit(2); }
  if (process.env.PINQUAD === '1') { console.error('TRADECONTACT-B STOP: PINQUAD must be UNSET on both legs (prereg §5).'); process.exit(2); }
  if (process.env.ALLYSLOT3 === '1') { console.error('TRADECONTACT-B STOP: ALLYSLOT3 must be UNSET on both legs (prereg §5).'); process.exit(2); }
  if (process.env.DMGPIN === '1') { console.error('TRADECONTACT-B STOP: DMGPIN must be UNSET on both legs (prereg §5).'); process.exit(2); }
  if (!TIERSTRIKE_PRESENT) { console.error('TRADECONTACT-B STOP: the TIERSTRIKE lever must be present in src/js/fieldFights.js (substrate).'); process.exit(2); }
  if (!PARTYSTART_PRESENT) { console.error('TRADECONTACT-B STOP: the PARTYSTART lever must be present in src/js/villager-agency.js (substrate).'); process.exit(2); }
  // W3 NOTE: the before leg does NOT require the lever present — the
  // off-mode identity check (prereg §4 W3) runs the before leg
  // against pre-lever code, where TIERSTRIKE_PRESENT is false by
  // design. The MODE=before + TIERSTRIKE-unset guards above are the
  // ones that pin the before leg off.
  if (!SENSE_PRESENT) { console.error('TRADECONTACT-B STOP: the SENSEEXPED launch-preference sense must be present in src/js/party-wiring.js (substrate).'); process.exit(2); }
  if (!SENSEEXPED_ON) { console.error('TRADECONTACT-B STOP: SENSEEXPED=1 required (substrate).'); process.exit(2); }
  if (!BOWOPEN_PRESENT) { console.error('TRADECONTACT-B STOP: the bow-staging mechanism (villagerStageBow) must be present in src/js/game.js.'); process.exit(2); }
  if (!SPEARGATE_PRESENT) { console.error('TRADECONTACT-B STOP: the spear-gate fix (SPEARGATE + volleyWeaponOf in villagerStageBow) must be present in src/js/game.js (substrate).'); process.exit(2); }
  if (!SPEARGATE_ON) { console.error('TRADECONTACT-B STOP: SPEARGATE=1 required (fixed gate ground).'); process.exit(2); }
  if (!BOWOPEN_ON) { console.error('TRADECONTACT-B STOP: BOWOPEN=1 required (substrate).'); process.exit(2); }
  if (process.env.VETREENGAGE !== '1') { console.error('TRADECONTACT-B STOP: VETREENGAGE=1 required (substrate).'); process.exit(2); }
  if (process.env.PARTYSIZE4 !== '1') { console.error('TRADECONTACT-B STOP: PARTYSIZE4=1 required (substrate).'); process.exit(2); }
  if (process.env.FLEEREPAIR2 !== '1') { console.error('TRADECONTACT-B STOP: FLEEREPAIR2=1 required (substrate).'); process.exit(2); }
  if (process.env.FIGHTALLY2 !== '1') { console.error('TRADECONTACT-B STOP: FIGHTALLY2=1 required (substrate — the second seat must be able to join the fight).'); process.exit(2); }
  // DAMAGE-B: the guards stay off, and the carriers stay off. A set
  // guard is a loud stop, never a silent mislabel.
  if (process.env.FLEEGUARD === '1') { console.error('TRADECONTACT-B STOP: FLEEGUARD must be UNSET on both legs (prereg §5).'); process.exit(2); }
  if (process.env.FLEEREPAIR3 === '1') { console.error('TRADECONTACT-B STOP: FLEEREPAIR3 must be UNSET on both legs (prereg §5).'); process.exit(2); }
  if (process.env.DOORFLEE2 === '1') { console.error('TRADECONTACT-B STOP: DOORFLEE2 must be UNSET on both legs (prereg §5).'); process.exit(2); }
  if (process.env.FIELDCAPDMG === '1' || process.env.RAGEFREE === '1' || process.env.FREESTRIKE === '1') { console.error('TRADECONTACT-B STOP: carriers FIELDCAPDMG/RAGEFREE/FREESTRIKE must be OFF (prereg §5).'); process.exit(2); }
  if (!SEEDS.length) { console.error('TRADECONTACT-B STOP: SEEDS required.'); process.exit(2); }
  const outDir = path.join(REPO, 'evidence', '2026-12-12', OUTDIR);
  fs.mkdirSync(outDir, { recursive: true });
  for (const seed of SEEDS) {
    const file = path.join(outDir, 'tradecontact-b-s' + seed + '-field.json');
    if (fs.existsSync(file)) { console.error('TRADECONTACT-B STOP: refusing to overwrite ' + file); process.exit(3); }
  }
  let lostSeeds = [];
  for (const seed of SEEDS) {
    const out = await oneRun(seed);
    const file = path.join(outDir, 'tradecontact-b-s' + seed + '-field.json');
    const saved = writeRobust(file, JSON.stringify(out, null, 2) + '\n');
    if (!saved) {
      lostSeeds.push(seed);
      console.error('TRADECONTACT-B STOP: could not write ' + path.relative(REPO, file) + ' after 10 min of retries (write flap?) — seed ' + seed + ' NOT saved; re-run this seed after the flap clears.');
    }
    console.log(JSON.stringify({
      seed: out.seed, mode: out.mode, anchor: (out.anchorCommit || '').slice(0, 12),
      brainSha: out.brainSha, carryPresent: out.carryPresent,
      wiringSha: out.wiringSha, sensePresent: out.sensePresent,
      gameSha: out.gameSha, bowopenPresent: out.bowopenPresent,
      speargatePresent: out.speargatePresent, speargateOn: out.speargateOn,
      senseexpedOn: out.senseexpedOn, fightally2On: out.fightally2On,
      bowopenOn: out.bowopenOn, partystartOn: out.partystartOn,
      spearSeen: out.spearSeen, spearPassed: out.spearPassed,
      policySha: out.policySha, standingMarker: out.standingMarker,
      recorderOn: out.recorderOn,
      days: out.days, endReason: out.endReason, won: out.won,
      maxWave: out.maxWave, standing: out.standing, scaleRank: out.scaleRank,
      endPantryKcal: out.endPantryKcal,
      killCalls: out.killCalls ? out.killCalls.length : null,
      snapshots: out.daily ? out.daily.length : null,
      vetSays: out.vetSays.length, pinDays: out.pinDaily.filter(x => x.pinKind).length, pinSays: out.pinSays.length,
      captureOn: out.captureOn, noadvanceEnv: out.noadvanceEnv, censusEnv: out.censusEnv, talkEnv: out.talkEnv, raiserEnv: out.raiserEnv, turnpickEnv: out.turnpickEnv, endfillerEnv: out.endfillerEnv, rolefitEnv: out.rolefitEnv, rolepickEnv: out.rolepickEnv, acceptfloorEnv: out.acceptfloorEnv, rolevacancyEnv: out.rolevacancyEnv, roletrimEnv: out.roletrimEnv, acceptrationEnv: out.acceptrationEnv, tradepriceEnv: out.tradepriceEnv, tradestageEnv: out.tradestageEnv, tradecoolEnv: out.tradecoolEnv, tradecontactEnv: out.tradecontactEnv, talkSummary: out.talkSummary, censusRows: out.secondlinkDaily ? out.secondlinkDaily.length : null, censusEvents: out.secondlinkEvents ? out.secondlinkEvents.length : null, refusalLines: out.sysSays.filter(x => /don't have the body/.test(x.line)).length, blockedSkips: out.riskSummary.riskContestBlockedSkips, fallthroughs: out.riskSummary.riskContestFallthroughs, allBlocked: out.riskSummary.riskContestAllBlocked, chooseCounts: out.chooseCounts, arenaSummary: out.arenaSummary, riskNoAdvance: out.riskSummary.riskContestNoAdvance, launchSays: out.launchSays.length, holderLaunchFires: out.holderLaunchFires, sysSays: out.sysSays.length, sysSayCalls: out.sysSayCalls,
      deaths: out.deaths.length,
      v4seeds: out.v4seeds.length, v4departs: out.v4departs.length,
      v4gates: out.v4gates.length, v4encounters: out.v4encounters.length,
      dawnbidScores: out.dawnbidScores.length, dawnbidDeparts: out.dawnbidDeparts.length,
      dawnbidCensus: out.dawnbidCensus.length, dawnbidStarts: out.dawnbidStarts.length,
      launchdefSkips: out.launchdefSkips.length,
      companionPool: out.companionPool.length,
      gearGrants: out.gearGrants.length, gearTakes: out.gearTakes.length, teleTakes: out.teleTakes.length, takeLines: out.takeLines.length,
      gearFightEntry: out.gearFightEntry.length, gearDaily: out.gearDaily.length,
      launchTrack: out.v4launchTrack ? out.v4launchTrack.length : 0,
      spearDeparts: out.spearDeparts.length, allStarts: out.allStarts.length,
      expFights: out.expFights.length, spearTrack: out.spearTrack.length,
      w4dmgFights: out.w4dmgFights.length, allFights: out.allFights.length,
      shieldFiresAll: out.allFights.reduce(function (a, r) { return a + (r.leadShieldFires | 0); }, 0),
      errors: out.instrumentErrors.length,
      file: path.relative(REPO, file),
    }));
  }
  if (lostSeeds.length) {
    console.error('TRADECONTACT-B STOP: ' + lostSeeds.length + ' seed(s) NOT saved (' + lostSeeds.join(',') + ') — re-run them after the flap clears. Exit 4.');
    process.exitCode = 4;
  }
})().catch(function (e) { console.error(e.stack); process.exitCode = 1; });

module.exports = { oneRun: oneRun, loadWave4Ids: loadWave4Ids, planIsWave4: planIsWave4, deriveLaunchBlock: deriveLaunchBlock, poolReplica: poolReplica, classifySeedPath: classifySeedPath, firstCallerFrame: firstCallerFrame, fightOrigin: fightOrigin, targetPersistence: targetPersistence, SEED_PATHS: SEED_PATHS, SEEDLAND: SEEDLAND, LAUNCHSURVIVE: LAUNCHSURVIVE, installSkipRecorder: installSkipRecorder, commitKindOf: commitKindOf, recoverMHpStart: recoverMHpStart, installPartydmgRecorder: installPartydmgRecorder, updateSpearTrack: updateSpearTrack, closeSpearTrack: closeSpearTrack, closeSpearDeparture: closeSpearDeparture, spearTrackMetCounts: spearTrackMetCounts, spearTrackState: spearTrackState, rangedKitOf: rangedKitOf, ammoCountOf: ammoCountOf, partyStats: partyStats, weaponClass: weaponClass, ammoCapable: ammoCapable, loadDefs: loadDefs, fighterKitOf: fighterKitOf, refNameOf: refNameOf, fleeBranchOf: fleeBranchOf, fleeClassFields: fleeClassFields, installGearRecorder: installGearRecorder, gearHolderSnapshot: gearHolderSnapshot, gearIsTierWeapon: gearIsTierWeapon, gearSourceOf: gearSourceOf, classifyPin: classifyPin, pinSnapshot: pinSnapshot, secondlinkSnapshot: secondlinkSnapshot, tableSnapshot: tableSnapshot, installSecondlinkWrappers: installSecondlinkWrappers, slRaiseGate: slRaiseGate, slScholarKnows: slScholarKnows, slActiveLinks: slActiveLinks, CENSUS_ON: CENSUS_ON, PIN_SAY_RE: PIN_SAY_RE, SAY_RE: SAY_RE, parseLaunchLine: parseLaunchLine, makeSysCap: makeSysCap, CAPTURE_ON: CAPTURE_ON, CAPTURE_CAP: CAPTURE_CAP, resetRowSeq: resetRowSeq, nextSeq: nextSeq, getRowSeq: getRowSeq };
