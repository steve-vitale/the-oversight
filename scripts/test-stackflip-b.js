// test-stackflip-b.js — proof for sim-stackflip-b
// (prereg evidence/2026-12-12/sim-stackflip-b-prereg.md S6).
// Gate semantics in whichever spelling is current (pre-flip
// opt-in === '1' / post-flip default-ON !== '0'; proof detects
// spelling from the gate functions and pins the matching
// contract, naming which), =0/=0 exact shipped-default
// staffing (point fallthrough under default menu order, even
// with fit context), stack =1/=1 staffs medical healer,
// vacancy inert at ROLEFIT=0, fit-only continuity lock at
// ROLEVACANCY=0, non-medical not forced, hurt/no-steal guards,
// ans/link never displaced, no RNG, staged encounter-gear
// fixture (geared scholar WITH party — Steve 2026-11-13):
// medical party member staffed healer under stack on the
// shipped-default substrate (all substrate gates UNSET),
// point under =0 control, raise still answered. Analyzer
// --selftest run as a child and required green.
// Real load via sim-harness (full src/js in index.html order
// minus DOM-only, seeded before eval, Game.save never stubbed).
// Run: node scripts/test-stackflip-b.js
'use strict';
const assert = require('assert');
const { execFileSync } = require('child_process');
const path = require('path');
let n = 0;
const eq = (a, b, m) => { assert.strictEqual(a, b, m); n++; };
const ok = (c, m) => { assert(c, m); n++; };
const competent = require('./policies/competent');
const menu = ids => ids.map(id => ({ id, label: id }));
// Shipped-default role menu shape (ROLETRIM block order).
const ROLE_MENU = ['recap', 'party_rolepick:point', 'party_rolepick:healer',
  'party_rolepick:carrier', 'party_rolepick:talker', 'party_rolepick:scout',
  'leave'];
const fit = (vid, occ, comp, extra) => Object.assign({
  vid, occ, hp: 100, sick: false, temper: 'steady', held: {},
  comp: Object.assign({ tend: 1, patrol: 1, hunt: 1, scout: 1, forage: 1, teach: 1, wood: 1, stone: 1 }, comp || {}),
}, extra || {});
// Pharmacist holding carrier, healer unheld (rolefit autopsy
// continuity lock): carrier 42 vs healer 33 fit-only.
const LOCKED = fit('p_pharm', 'pharmacist', { tend: 1.0, wood: 1.4, stone: 1.4 },
  { held: { carrier: 'p_pharm' } });
const FLAT = fit('p_flat', 'programmer', { scout: 1.4 }, { held: { scout: 'p_flat' } });
function setStack(a, b) {
  if (a === null) delete process.env.ROLEFIT; else process.env.ROLEFIT = a;
  if (b === null) delete process.env.ROLEVACANCY; else process.env.ROLEVACANCY = b;
}
function clearSubstrate() {
  for (const k of ['ROLETRIM', 'TURNPICK', 'ENDFILLER', 'ACCEPTFLOOR',
    'ACCEPTRATION', 'ROLEPICK', 'COMPETENT_TALK', 'RAISER_SEAT'])
    delete process.env[k];
}

(async function () {
  clearSubstrate();
  eq(typeof competent.rolefitOn, 'function', 'rolefitOn exists');
  eq(typeof competent.rolevacancyOn, 'function', 'rolevacancyOn exists');

  // ---- gate spelling contract (detected, named) ----
  setStack(null, null);
  const unsetFit = competent.rolefitOn(), unsetVac = competent.rolevacancyOn();
  eq(unsetFit, unsetVac, 'both gates share one spelling (stack flips together)');
  const flipped = unsetFit === true;
  console.log('stackflip spelling: ' + (flipped
    ? 'DEFAULT-ON (!== 0, pooled GO flip landed)'
    : 'OPT-IN (=== 1, pre-flip)'));
  setStack('1', '1');
  eq(competent.rolefitOn(), true, 'ROLEFIT on at =1');
  eq(competent.rolevacancyOn(), true, 'ROLEVACANCY on at =1');
  setStack('0', '0');
  eq(competent.rolefitOn(), false, 'ROLEFIT off at =0 (exact old)');
  eq(competent.rolevacancyOn(), false, 'ROLEVACANCY off at =0 (exact old)');
  setStack('yes', 'yes');
  eq(competent.rolefitOn(), flipped, 'ROLEFIT at =yes matches spelling (only ' +
    (flipped ? '=0 opts out' : '=1 opts in') + ')');
  eq(competent.rolevacancyOn(), flipped, 'ROLEVACANCY at =yes matches spelling');
  setStack('', '');
  eq(competent.rolefitOn(), flipped, "ROLEFIT at ='' matches spelling (why corpus deletes vars)");

  let draws = 0; const realRandom = Math.random;
  Math.random = function () { draws++; return realRandom(); };
  const pick = f => competent.pickTalkChoice(menu(ROLE_MENU),
    { __salt: 'x@1#1', __fit: f || LOCKED }).id;

  // ---- =0/=0 exact shipped-default staffing: point monoculture ----
  setStack('0', '0');
  eq(pick(), 'party_rolepick:point',
    'stack =0/=0: point fallthrough even for medical person with fit context');
  eq(pick(FLAT), 'party_rolepick:point', 'stack =0/=0: point for flat person too');
  for (let d = 0; d < 10; d++) {
    eq(competent.pickTalkChoice(menu(ROLE_MENU),
      { __salt: 'p_pharm@' + d + '#' + d, __fit: LOCKED }).id,
      'party_rolepick:point', 'stack =0/=0 point stable day ' + d);
  }
  eq(competent.rolefitScores(LOCKED).healer, 33, '=0: healer score exact fit-only');

  // ---- stack on: medical staffed healer, judgement not roulette ----
  setStack('1', '1');
  eq(competent.rolefitScores(LOCKED).healer, 93, 'stack on: healer 33 + 60 vacancy');
  eq(pick(), 'party_rolepick:healer', 'stack on: medical + unheld healer => healer');
  ok(pick(FLAT) !== 'party_rolepick:healer', 'stack on: non-medical NOT forced healer');
  const hurt = fit('p_pharm', 'pharmacist', { tend: 1.0, wood: 1.4, stone: 1.4 },
    { held: { carrier: 'p_pharm' }, hp: 40 });
  eq(competent.rolefitScores(hurt).healer, 33, 'hurt medical: no vacancy conscription');
  const heldOther = fit('p_pharm', 'pharmacist', { tend: 1.0, wood: 1.4, stone: 1.4 },
    { held: { carrier: 'p_pharm', healer: 'someone_else' } });
  eq(pick(heldOther), 'party_rolepick:carrier', 'healer held by another: no steal');

  // ---- split stack: each half inert/locked as frozen ----
  setStack('0', '1');
  eq(pick(), 'party_rolepick:point', 'ROLEFIT=0 ROLEVACANCY=1: vacancy inert, point');
  setStack('1', '0');
  eq(pick(), 'party_rolepick:carrier',
    'ROLEFIT=1 ROLEVACANCY=0: fit-only continuity lock (carrier)');

  // ---- unset spelling pick = judged spelling pick ----
  setStack(null, null);
  eq(pick(), flipped ? 'party_rolepick:healer' : 'party_rolepick:point',
    'unset/unset pick matches ' + (flipped ? '=1/=1 (default-ON)' : '=0/=0 (opt-in)'));

  // ---- consequential choices never displaced (default substrate) ----
  setStack('1', '1');
  eq(competent.pickTalkChoice(menu(['party_rolepick:point', 'party_rolepick:healer', 'ans:q:a']),
    { __salt: 'x', __fit: LOCKED }).id, 'ans:q:a', 'ans wins over stack rolepicks');
  eq(competent.pickTalkChoice(menu(['link:accept', 'party_rolepick:point', 'party_rolepick:healer']),
    { __salt: 'x', __fit: LOCKED }).id, 'link:accept', 'link:accept not displaced by stack');
  eq(competent.pickTalkChoice(menu(ROLE_MENU), { __salt: 'x' }).id,
    'party_rolepick:point', 'no __fit: base pick as-is');
  eq(competent.pickTalkChoice([], { __salt: 'x', __fit: LOCKED }), null, 'empty menu null');
  Math.random = realRandom;
  eq(draws, 0, 'picker path draws no RNG either spelling');

  // ---- analyzer selftest green ----
  const self = execFileSync(process.execPath,
    [path.join(__dirname, 'analyze-stackflip-b.js'), '--selftest'],
    { encoding: 'utf8' });
  ok(/selftest \d+\/\d+/.test(self) && !/FAIL/.test(self),
    'analyzer --selftest green: ' + self.trim().split('\n').pop());

  // ---- staged encounter-gear fixture, shipped-default substrate ----
  clearSubstrate();
  setStack('1', '1');
  const { loadGame, setupGame, quietLog } = require('./sim-harness');
  const sysLines = [];
  const { Game, loadFails } = await loadGame({ seed: 7, mode: 'stackflip-b-unit', captureSysSay: sysLines });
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
  console.log('stackflip staged menu (substrate unset): ' + realIds.join(','));
  for (const r of ['point', 'healer', 'carrier', 'talker', 'scout'])
    ok(realIds.includes('party_rolepick:' + r),
      'default substrate offers party_rolepick:' + r + ' (ROLETRIM default-ON)');
  const realFit = competent.rolefitContext(Game, med);
  ok(realFit && realFit.occ === 'pharmacist', 'real fit reads pharmacist');
  eq(realFit.held.scout, String(med), 'medical member holds scout, healer unheld');
  setStack('1', '1');
  eq(competent.pickTalkChoice(realMenu(), { __salt: 'real@1#1', __fit: realFit }).id,
    'party_rolepick:healer', 'stack on, real context: medical member staffed healer');
  setStack('0', '0');
  eq(competent.pickTalkChoice(realMenu(), { __salt: 'real@1#1', __fit: realFit }).id,
    'party_rolepick:point', 'stack =0 control, real context: point monoculture');
  setStack(null, null);
  eq(competent.pickTalkChoice(realMenu(), { __salt: 'real@1#1', __fit: realFit }).id,
    flipped ? 'party_rolepick:healer' : 'party_rolepick:point',
    'unset stack, real context: matches spelling');
  // raise answered first under stack
  setStack('1', '1');
  const raiseChoices = menu(['link:accept', 'goon', 'recap', 'silence',
    'dlg:subject', 'ask:goal', 'leave']);
  Game.partyConvoChoices(med, raiseChoices, 7);
  ok(raiseChoices.map(c => c.id).includes('link:accept'), 'link:accept survives trim');
  eq(competent.pickTalkChoice(raiseChoices, { __salt: 'real@1#1', __fit: realFit }).id,
    'link:accept', 'raise answered before role staffing');

  console.log('test-stackflip-b ' + n + '/' + n + ' pass');
})().catch(e => { console.error(e.stack); process.exitCode = 1; });
