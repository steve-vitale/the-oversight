// test-organicconfirm-b.js — proof for sim-organicconfirm-b
// (prereg evidence/2026-12-12/sim-organicconfirm-b-prereg.md S6).
// Driver env guards spawned under minimal env (substrate pin
// refused, spelled =1 treatment refused, split stack refused,
// unknown env key refused, valid legs pass guards to the SEEDS
// check, record labels substrateEnv all-null); analyzer
// --selftest green (GO / wall-unmoved NO-GO / harm NO-GO /
// floor + mechanism insufficient broken controls); default
// spelling: unset stack ON staffs medical healer, =0/=0 point
// monoculture, in picker unit + staged encounter-gear fixture
// (geared scholar WITH party — Steve 2026-11-13) on organic
// defaults-only substrate (every pin/default env cleared).
// Real load via sim-harness (full src/js in index.html order
// minus DOM-only, seeded before eval, Game.save never stubbed).
// Run: node scripts/test-organicconfirm-b.js
'use strict';
const assert = require('assert');
const { execFileSync, spawnSync } = require('child_process');
const path = require('path');
let n = 0;
const eq = (a, b, m) => { assert.strictEqual(a, b, m); n++; };
const ok = (c, m) => { assert(c, m); n++; };
const competent = require('./policies/competent');
const menu = ids => ids.map(id => ({ id, label: id }));
const ROLE_MENU = ['recap', 'party_rolepick:point', 'party_rolepick:healer',
  'party_rolepick:carrier', 'party_rolepick:talker', 'party_rolepick:scout',
  'leave'];
const fit = (vid, occ, comp, extra) => Object.assign({
  vid, occ, hp: 100, sick: false, temper: 'steady', held: {},
  comp: Object.assign({ tend: 1, patrol: 1, hunt: 1, scout: 1, forage: 1, teach: 1, wood: 1, stone: 1 }, comp || {}),
}, extra || {});
const LOCKED = fit('p_pharm', 'pharmacist', { tend: 1.0, wood: 1.4, stone: 1.4 },
  { held: { carrier: 'p_pharm' } });
const FLAT = fit('p_flat', 'programmer', { scout: 1.4 }, { held: { scout: 'p_flat' } });
function setStack(a, b) {
  if (a === null) delete process.env.ROLEFIT; else process.env.ROLEFIT = a;
  if (b === null) delete process.env.ROLEVACANCY; else process.env.ROLEVACANCY = b;
}
const ORGANIC_CLEAR = ['ROLETRIM', 'TURNPICK', 'ENDFILLER', 'ACCEPTFLOOR',
  'ACCEPTRATION', 'ROLEPICK', 'COMPETENT_TALK', 'RAISER_SEAT',
  'TIERSTRIKE', 'GEARACCESS', 'HOLDERLAUNCH', 'PARTYSTART', 'SENSEEXPED',
  'SPEARGATE', 'BOWOPEN', 'VETREENGAGE', 'PARTYSIZE4', 'FLEEREPAIR2',
  'FIGHTALLY2', 'FLEESTAY', 'LEADSHIELD'];
function clearOrganic() { for (const k of ORGANIC_CLEAR) delete process.env[k]; }

function driverSpawn(extraEnv) {
  const env = Object.assign({ PATH: process.env.PATH, HOME: process.env.HOME,
    RUN: 'organicconfirm-b', SECONDLINK_CENSUS: '1' }, extraEnv);
  return spawnSync(process.execPath,
    [path.join(__dirname, 'organicconfirm-field-driver-b.js')],
    { env, encoding: 'utf8' });
}

(async function () {
  clearOrganic();

  // ---- driver env guards (spawned, minimal env) ----
  let r = driverSpawn({ MODE: 'after', GEARACCESS: '1' });
  eq(r.status, 2, 'substrate pin GEARACCESS=1 refused');
  ok(/allowlist|substrate pin/.test(r.stderr), 'pin refusal named: ' + r.stderr.trim());
  r = driverSpawn({ MODE: 'after', FLEESTAY: 'narrow' });
  eq(r.status, 2, 'substrate pin FLEESTAY=narrow refused');
  r = driverSpawn({ MODE: 'after', TIERSTRIKE: '1' });
  eq(r.status, 2, 'even default-ON pin TIERSTRIKE=1 refused spelled (absent is organic)');
  r = driverSpawn({ MODE: 'after', ROLEFIT: '1', ROLEVACANCY: '1' });
  eq(r.status, 2, 'spelled =1 treatment refused');
  ok(/UNSET/.test(r.stderr), '=1 refusal says UNSET: ' + r.stderr.trim());
  r = driverSpawn({ MODE: 'before', ROLEFIT: '0' });
  eq(r.status, 2, 'split stack control refused');
  r = driverSpawn({ MODE: 'after', ROLETRIM: '0' });
  eq(r.status, 2, 'spelled shipped-default ROLETRIM refused');
  r = driverSpawn({ MODE: 'after', SOME_UNKNOWN_LEVER: '1' });
  eq(r.status, 2, 'unknown env key refused by allowlist');
  r = driverSpawn({ MODE: 'after' });
  eq(r.status, 2, 'valid treatment guards pass to SEEDS check');
  ok(/SEEDS required/.test(r.stderr), 'treatment unset passes guards: ' + r.stderr.trim());
  r = driverSpawn({ MODE: 'before', ROLEFIT: '0', ROLEVACANCY: '0' });
  ok(/SEEDS required/.test(r.stderr), 'control 0/0 passes guards: ' + r.stderr.trim());
  // record labels: driver exports substrateEnv all-null + allowlist
  const labelOut = execFileSync(process.execPath, ['-e',
    'const d=require(process.argv[1]);console.log(JSON.stringify({sub:d.SUBSTRATE_ENV,keys:d.ENV_KEYS,allow:d.ENV_ALLOWLIST}))',
    path.join(__dirname, 'organicconfirm-field-driver-b.js')],
    { env: { PATH: process.env.PATH, HOME: process.env.HOME }, encoding: 'utf8' });
  const labels = JSON.parse(labelOut.trim().split('\n').pop());
  ok(Object.values(labels.sub).every(v => v === null), 'substrateEnv labels all null');
  eq(Object.keys(labels.sub).length, 13, '13 substrate pins labeled');
  ok(labels.keys.every(k => labels.allow.indexOf(k) >= 0), 'envKeys within allowlist');

  // ---- default spelling: unset ON, =0 exact old ----
  setStack(null, null);
  eq(competent.rolefitOn(), true, 'ROLEFIT unset = ON (shipped default)');
  eq(competent.rolevacancyOn(), true, 'ROLEVACANCY unset = ON (shipped default)');
  setStack('0', '0');
  eq(competent.rolefitOn(), false, 'ROLEFIT =0 off (exact pre-flip)');
  eq(competent.rolevacancyOn(), false, 'ROLEVACANCY =0 off (exact pre-flip)');

  let draws = 0; const realRandom = Math.random;
  Math.random = function () { draws++; return realRandom(); };
  const pick = f => competent.pickTalkChoice(menu(ROLE_MENU),
    { __salt: 'x@1#1', __fit: f || LOCKED }).id;
  setStack(null, null);
  eq(pick(), 'party_rolepick:healer', 'unset stack: medical + unheld healer => healer');
  ok(pick(FLAT) !== 'party_rolepick:healer', 'unset stack: non-medical NOT forced healer');
  setStack('0', '0');
  eq(pick(), 'party_rolepick:point', '=0/=0: point monoculture even for medical person');
  eq(pick(FLAT), 'party_rolepick:point', '=0/=0: point for flat person too');
  setStack(null, null);
  eq(competent.pickTalkChoice(menu(['link:accept', 'party_rolepick:point', 'party_rolepick:healer']),
    { __salt: 'x', __fit: LOCKED }).id, 'link:accept', 'link:accept not displaced by stack');
  Math.random = realRandom;
  eq(draws, 0, 'picker path draws no RNG');

  // ---- analyzer selftest green ----
  const self = execFileSync(process.execPath,
    [path.join(__dirname, 'analyze-organicconfirm-b.js'), '--selftest'],
    { encoding: 'utf8' });
  ok(/selftest \d+\/\d+/.test(self) && !/FAIL/.test(self),
    'analyzer --selftest green: ' + self.trim().split('\n').pop());

  // ---- staged encounter-gear fixture, organic substrate ----
  clearOrganic();
  setStack(null, null);
  const { loadGame, setupGame, quietLog } = require('./sim-harness');
  const sysLines = [];
  const { Game, loadFails } = await loadGame({ seed: 7, mode: 'organicconfirm-b-unit', captureSysSay: sysLines });
  if (loadFails && loadFails.length) { console.log('FAIL module load: ' + loadFails.join(';')); process.exitCode = 1; return; }
  await quietLog(async () => { await setupGame(Game); });
  const sch = Game.state.scholar;
  const roster = (Game.state.village.roster || []).filter(id => id !== Game.villagerId);
  ok(roster.length >= 2, 'party present (geared scholar + companions, not solo)');
  sch.equipped = { melee: { itemId: 'starfall_lance', name: 'Starfall lance' },
    ranged: { itemId: 'crude_bow', name: 'Crude bow' } };
  sch.health = Game.maxHealth ? Game.maxHealth() : 100;
  sch.codexUnlocked = true;
  const vil = Game.state.village;
  vil.partyUnlocked = true; Game.state.systemArrived = true;
  const [med, other] = roster;
  vil.party = [med, other];
  vil.partyName = 'The Hearth';
  vil.partyRoles = { [med]: 'scout' };
  const person = Game.getPerson(med);
  person.formerOccupation = 'Pharmacist';
  if (vil.health) vil.health[med] = 100;
  if (vil.sick) delete vil.sick[med];
  ok(Game.partyUnlocked() && Game.inParty(med), 'formal party staged, medical member in party');
  const convo = Game.convoGet(med);
  convo.pendingPartyRole = true; convo.wasNonverbal = false; convo.thread = null;
  const LONG = ['goon', 'recap', 'dlg:subject', 'ask:goal', 'leave'];
  const realMenu = () => {
    const choices = menu(LONG.slice());
    Game.partyConvoChoices(med, choices, 7);
    return choices;
  };
  const realIds = realMenu().map(c => c.id);
  console.log('organicconfirm staged menu (organic defaults): ' + realIds.join(','));
  for (const role of ['point', 'healer', 'carrier', 'talker', 'scout'])
    ok(realIds.includes('party_rolepick:' + role),
      'organic defaults offer party_rolepick:' + role + ' (ROLETRIM default-ON)');
  const realFit = competent.rolefitContext(Game, med);
  ok(realFit && realFit.occ === 'pharmacist', 'real fit reads pharmacist');
  eq(realFit.held.scout, String(med), 'medical member holds scout, healer unheld');
  setStack(null, null);
  eq(competent.pickTalkChoice(realMenu(), { __salt: 'real@1#1', __fit: realFit }).id,
    'party_rolepick:healer', 'unset stack, real context: medical member staffed healer');
  setStack('0', '0');
  eq(competent.pickTalkChoice(realMenu(), { __salt: 'real@1#1', __fit: realFit }).id,
    'party_rolepick:point', '=0 control, real context: point monoculture');
  setStack(null, null);
  const raiseChoices = menu(['link:accept', 'goon', 'recap', 'silence',
    'dlg:subject', 'ask:goal', 'leave']);
  Game.partyConvoChoices(med, raiseChoices, 7);
  ok(raiseChoices.map(c => c.id).includes('link:accept'), 'link:accept survives trim');
  eq(competent.pickTalkChoice(raiseChoices, { __salt: 'real@1#1', __fit: realFit }).id,
    'link:accept', 'raise answered before role staffing');

  console.log('test-organicconfirm-b ' + n + '/' + n + ' pass');
})().catch(e => { console.error(e.stack); process.exitCode = 1; });
