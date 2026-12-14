// test-roletrim-b.js — proof for sim-roletrim-b
// (prereg evidence/2026-12-12/sim-roletrim-b-prereg.md S2/S6).
// Gate semantics (ROLETRIM default-ON after pooled GO in
// party-formal.js; =0 exact old splice+trim incl. long-menu
// healer-eaten case, unset = on),
// gate-on five role picks survive as a block in PARTY_ROLES
// order displacing only allowlisted small talk, consequential
// choices (ans:*/teach/link:*/invite_party/leave/ask:others/
// menu:more) never displaced, namepick/opener paths exact old,
// nonverbal guard, no RNG, staged encounter-gear fixture
// (geared scholar WITH party — Steve 2026-11-13): medical party
// member, long menu, gate on all five offered + vacancy picker
// staffs healer, link:accept survives and is answered first.
// Real load via sim-harness (full src/js in index.html order
// minus DOM-only, seeded before eval, Game.save never stubbed).
// Run: node scripts/test-roletrim-b.js
'use strict';
const assert = require('assert');
let n = 0;
const eq = (a, b, m) => { assert.strictEqual(a, b, m); n++; };
const ok = (c, m) => { assert(c, m); n++; };
const competent = require('./policies/competent');
const menu = ids => ids.map(id => ({ id, label: id }));
const idsOf = choices => choices.map(c => c.id).join(',');
const ROLES = ['point', 'healer', 'carrier', 'talker', 'scout']
  .map(r => 'party_rolepick:' + r);
// Diagnostic shape (205104): short base menu — old loop PUSHES
// point/healer/carrier at the end, then talker/scout splices
// trim them back off. Base 5 + MAXC 7 reproduces it exactly:
// goon,scout,talker,carrier,recap,dlg:subject,leave.
const LONG = ['goon', 'recap', 'dlg:subject', 'ask:goal', 'leave'];

(async function () {
  process.env.TURNPICK = '0'; process.env.ENDFILLER = '0';
  process.env.ROLEPICK = '0'; process.env.ACCEPTFLOOR = '0';
  process.env.ROLEFIT = '1'; process.env.ROLEVACANCY = '1';
  delete process.env.ROLETRIM;

  const { loadGame, setupGame, quietLog } = require('./sim-harness');
  const sysLines = [];
  const { Game, loadFails } = await loadGame({ seed: 7, mode: 'roletrim-b-unit', captureSysSay: sysLines });
  if (loadFails && loadFails.length) { console.log('FAIL module load: ' + loadFails.join(';')); process.exitCode = 1; return; }
  await quietLog(async () => { await setupGame(Game); });
  eq(typeof Game.partyConvoChoices, 'function', 'partyConvoChoices exists');

  // staged party: geared scholar + two companions (encounter gear)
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

  let draws = 0; const realRandom = Math.random;
  Math.random = function () { draws++; return realRandom(); };
  const run = (gate, base, maxc) => {
    if (gate === null) delete process.env.ROLETRIM; else process.env.ROLETRIM = gate;
    const choices = menu(base.slice());
    Game.partyConvoChoices(med, choices, maxc == null ? 7 : maxc);
    return choices;
  };

  // ---- exact old at =0; default ON at unset (pooled GO flip) ----
  const oldExpected = idsOf(run('0', LONG));
  console.log('old long menu: ' + oldExpected);
  eq(idsOf(run('0', LONG)), oldExpected, 'gate 0: exact old menu byte-for-byte');
  eq(idsOf(run(null, LONG)), idsOf(run('1', LONG)),
    'gate unset: default ON (pooled GO enablement flip)');
  eq(idsOf(run('yes', LONG)), idsOf(run('1', LONG)),
    'gate yes: on (only =0 opts out)');
  ok(!oldExpected.includes('party_rolepick:healer'),
    'old trim eats healer in long menu (predecessor mechanism reproduced)');
  ok(!oldExpected.includes('party_rolepick:point'),
    'old trim eats point in long menu');

  // ---- gate on: block survives, only small talk displaced ----
  const on = run('1', LONG);
  const onIds = idsOf(on);
  console.log('roletrim long menu: ' + onIds);
  for (const r of ROLES) ok(onIds.includes(r), 'gate on offers ' + r);
  eq(on.slice(1, 6).map(c => c.id).join(','), ROLES.join(','),
    'five picks as a block at index 1 in PARTY_ROLES order');
  ok(onIds.includes('leave'), 'leave never displaced');
  ok(onIds.includes('goon'), 'spoken continuer at index 0 kept');
  eq(on.length, 7, 'gate-on menu bounded at MAXC when small talk can go');
  for (const gone of ['recap', 'dlg:subject', 'ask:goal'])
    ok(!onIds.split(',').includes(gone), 'allowlisted small talk displaced: ' + gone);
  const teachMenu = idsOf(run('1', ['goon', 'teach', 'recap', 'leave']));
  ok(teachMenu.split(',').includes('teach'), 'teach never displaced');
  for (const r of ROLES) ok(teachMenu.includes(r), 'teach menu offers ' + r);

  // ---- consequential fixture: nothing protected displaced ----
  const CONS = ['ans:q_theory:a_aliens', 'teach', 'link:accept', 'link:decline',
    'invite_party', 'ask:others', 'menu:more', 'leave'];
  const consOn = idsOf(run('1', CONS));
  console.log('roletrim consequential menu: ' + consOn);
  for (const id of CONS) ok(consOn.split(',').includes(id), 'consequential kept: ' + id);
  for (const r of ROLES) ok(consOn.includes(r), 'consequential menu still offers ' + r);
  ok(consOn.split(',').length > 7, 'menu exceeds MAXC rather than eating protected choices');

  // ---- short menu: block inserted, nothing displaced ----
  eq(idsOf(run('1', ['recap', 'leave'])),
    ['recap'].concat(ROLES, ['leave']).join(','),
    'short menu: block at index 1, recap+leave kept, length = MAXC');

  // ---- already-present pick not duplicated ----
  const dup = run('1', ['party_rolepick:healer', 'recap', 'silence', 'dlg:more',
    'subject', 'ask:goal', 'leave']);
  eq(dup.filter(c => c.id === 'party_rolepick:healer').length, 1, 'healer not duplicated');
  for (const r of ROLES) ok(idsOf(dup).includes(r), 'dup fixture offers ' + r);

  // ---- ask:others protection kept under gate on ----
  const others = idsOf(run('1', ['goon', 'ask:others', 'recap', 'silence',
    'dlg:more', 'subject', 'leave']));
  ok(others.split(',').includes('ask:others'), 'ask:others never displaced (r59 kept)');
  for (const r of ROLES) ok(others.includes(r), 'ask:others menu offers ' + r);

  // ---- opener + namepick paths exact old under gate on ----
  convo.pendingPartyRole = false;
  eq(idsOf(run('1', LONG)), idsOf(run('0', LONG)),
    'party_role opener path exact old under gate on');
  ok(idsOf(run('1', LONG)).includes('party_role'), 'opener offered');
  vil.partyName = null;
  convo.pendingPartyNames = ['The Hearth', 'The Company'];
  eq(idsOf(run('1', LONG)), idsOf(run('0', LONG)),
    'party_namepick path exact old under gate on');
  convo.pendingPartyNames = null;
  eq(idsOf(run('1', LONG)), idsOf(run('0', LONG)),
    'party_name path exact old under gate on');
  vil.partyName = 'The Hearth';
  convo.pendingPartyRole = true;

  // ---- nonverbal guard both gates ----
  convo.wasNonverbal = true;
  eq(idsOf(run('1', LONG)), LONG.join(','), 'nonverbal: no role picks gate on');
  eq(idsOf(run('0', LONG)), LONG.join(','), 'nonverbal: no role picks gate off');
  convo.wasNonverbal = false;

  Math.random = realRandom;
  eq(draws, 0, 'partyConvoChoices draws no RNG either gate');

  // ---- vacancy staffing on the gate-on menu, real context ----
  process.env.ROLETRIM = '1';
  const realFit = competent.rolefitContext(Game, med);
  ok(realFit && realFit.occ === 'pharmacist', 'real fit reads pharmacist: ' + (realFit && realFit.occ));
  eq(realFit.held.scout, String(med), 'medical member holds scout, healer unheld');
  const staffMenu = run('1', LONG);
  eq(competent.pickTalkChoice(staffMenu, { __salt: 'real@1#1', __fit: realFit }).id,
    'party_rolepick:healer',
    'gate-on menu + vacancy: medical member staffed healer (judgement, not roulette)');
  const oldMenu = run('0', LONG);
  ok(competent.pickTalkChoice(oldMenu, { __salt: 'real@1#1', __fit: realFit }).id !==
    'party_rolepick:healer',
    'gate-off menu: healer unoffered, picker cannot staff it (substrate reproduced)');
  // raise answered first, link:accept survives trim
  const raiseMenu = run('1', ['link:accept', 'goon', 'recap', 'silence',
    'dlg:subject', 'ask:goal', 'leave']);
  ok(idsOf(raiseMenu).includes('link:accept'), 'link:accept survives gate-on trim');
  eq(competent.pickTalkChoice(raiseMenu, { __salt: 'real@1#1', __fit: realFit }).id,
    'link:accept', 'raise answered before role staffing');
  // non-medical not forced healer on gate-on menu
  const flatFit = Object.assign({}, realFit, { occ: 'programmer',
    comp: { tend: 1, patrol: 1, hunt: 1, scout: 1.4, forage: 1, teach: 1, wood: 1, stone: 1 },
    held: { scout: String(med) } });
  ok(competent.pickTalkChoice(staffMenu, { __salt: 'real@1#1', __fit: flatFit }).id !==
    'party_rolepick:healer', 'non-medical not forced healer under vacancy + trim protection');

  console.log('test-roletrim-b ' + n + '/' + n + ' pass');
})().catch(e => { console.error(e.stack); process.exitCode = 1; });
