// test-defaulteq-b.js — proof for sim-defaulteq-b
// (prereg evidence/2026-12-12/sim-defaulteq-b-prereg.md S2/S6).
// Default equivalence at unit level for all five flipped gates:
// TURNPICK/ENDFILLER/ACCEPTFLOOR/ACCEPTRATION (competent.js,
// node-only policy) + ROLETRIM (src/js/party-formal.js,
// player-facing): unset == =1, =0 differs, ='' reads ON for the
// policy gates (hence Leg D truly deletes vars, env -i).
// Browser audit: the shipped ROLETRIM expression evaluated with
// `process` undefined (browser has no process global, no shim in
// index.html) — pinned to its ACTUAL value, loudly.
// Staged encounter-gear fixture (geared scholar WITH party —
// Steve 2026-11-13): role sub-menu offers all five picks under
// defaults and explicit identically; consequential accept taken
// sometimes (not never/always) under defaults over salts.
// Real load via sim-harness (full src/js in index.html order
// minus DOM-only, seeded before eval, Game.save never stubbed).
// Run: node scripts/test-defaulteq-b.js
'use strict';
const assert = require('assert');
const fs = require('fs');
const path = require('path');
let n = 0;
const eq = (a, b, m) => { assert.strictEqual(a, b, m); n++; };
const ok = (c, m) => { assert(c, m); n++; };
const competent = require('./policies/competent');
const menu = ids => ids.map(id => ({ id, label: id }));
const GATES = ['TURNPICK', 'ENDFILLER', 'ACCEPTFLOOR', 'ACCEPTRATION', 'ROLETRIM'];
const POLICY_GATES = [
  ['TURNPICK', () => competent.turnpickOn()],
  ['ENDFILLER', () => competent.endfillerOn()],
  ['ACCEPTFLOOR', () => competent.acceptfloorOn()],
  ['ACCEPTRATION', () => competent.acceptrationOn()],
];
function setGate(gate, val) {
  if (val === null) delete process.env[gate]; else process.env[gate] = val;
}
function allExplicit() { for (const g of GATES) process.env[g] = '1'; }
function allUnset() { for (const g of GATES) delete process.env[g]; }

(async function () {
  // ---- gate semantics: unset == =1 == '' (on), =0 off ----
  for (const [gate, fn] of POLICY_GATES) {
    setGate(gate, null); eq(fn(), true, gate + ' ON unset (default-ON)');
    setGate(gate, '1'); eq(fn(), true, gate + ' ON at =1');
    setGate(gate, ''); eq(fn(), true, gate + " ON at ='' (empty is not '0' — Leg D must delete, not blank)");
    setGate(gate, '0'); eq(fn(), false, gate + ' OFF at =0 (exact old)');
  }

  let draws = 0; const realRandom = Math.random;
  Math.random = function () { draws++; return realRandom(); };

  // ---- picker sequences per policy gate (others explicit =1) ----
  const BATTERY = [
    ['recap', 'silence', 'dlg:more'], ['recap', 'ask', 'teach'],
    ['dlg:cant', 'dlg:commit'], ['secret:deflect', 'secret:promise'],
    ['betrayal:decline', 'betrayal:accept'], ['dlg:more', 'dlg:commit', 'dlg:cant'],
    ['party_rolepick:scout', 'agency:ask_field'], ['silence', 'recap'],
    ['ans:q_origin:a_tell', 'dlg:commit'], ['link:accept', 'betrayal:accept'],
    ['teach', 'secret:promise'], ['dlg:react', 'dlg:more', 'ask:lately'],
  ];
  const pickSeq = () => {
    const seq = [];
    for (const ids of BATTERY)
      for (let i = 0; i < 120; i++) {
        const c = competent.pickTalkChoice(menu(ids),
          { __salt: 'v' + i + '@' + (i % 90) + '#' + i });
        seq.push(c ? c.id : '(null)');
      }
    return seq.join(',');
  };
  for (const gate of ['TURNPICK', 'ACCEPTFLOOR', 'ACCEPTRATION']) {
    allExplicit(); setGate(gate, null); const unset = pickSeq();
    allExplicit(); const one = pickSeq();
    allExplicit(); setGate(gate, '0'); const zero = pickSeq();
    eq(unset, one, gate + ' picker sequence unset == =1');
    ok(zero !== one, gate + ' picker sequence =0 differs');
  }

  // ---- ENDFILLER via fake-Game sittings (acts in holdConversation) ----
  function fakeGame(pages) {
    const turns = []; let page = 0, ended = 0;
    return {
      turns, get ended() { return ended; },
      state: { scholar: { day: 10 } },
      talkTo() {}, endConvo() { ended++; },
      convoGet() { return { active: true, over: false }; },
      pendingLinkRaise() { return null; },
      convoChoices() { return pages[page]; },
      convoTurn(vid, id) {
        turns.push(id);
        if (id === 'menu:more') { page = (page + 1) % pages.length; return { navigation: true, choices: pages[page] }; }
        page = 0; return { ok: true };
      },
    };
  }
  const sittingSeq = () => {
    const out = [];
    for (const pages of [
      [menu(['recap', 'silence', 'leave'])],
      [menu(['dlg:more', 'recap', 'silence'])],
      [menu(['recap', 'silence', 'menu:more']), menu(['teach', 'leave', 'menu:more'])],
    ]) {
      const g = fakeGame(pages); const ctx = {};
      competent.holdConversation(g, ctx, 'v1');
      out.push(g.turns.join(',') + '|ends=' + (ctx.endfillerEnds || 0) + '|ended=' + g.ended);
    }
    return out.join(';');
  };
  allExplicit(); setGate('ENDFILLER', null); const efUnset = sittingSeq();
  allExplicit(); const efOne = sittingSeq();
  allExplicit(); setGate('ENDFILLER', '0'); const efZero = sittingSeq();
  eq(efUnset, efOne, 'ENDFILLER sittings unset == =1');
  ok(efZero !== efOne, 'ENDFILLER sittings =0 differs (filler tail taken)');
  console.log('endfiller unset/=1: ' + efOne);
  console.log('endfiller =0:      ' + efZero);

  // ---- accepts sometimes under full defaults (all five unset) ----
  allUnset();
  let commits = 0;
  for (let i = 0; i < 600; i++) {
    const c = competent.pickTalkChoice(menu(['dlg:cant', 'dlg:commit']),
      { __salt: 'v' + i + '@' + (i % 90) + '#' + i });
    if (c && c.id === 'dlg:commit') commits++;
  }
  console.log('defaults commit taken ' + commits + '/600');
  ok(commits > 0 && commits < 600, 'defaults: commit sometimes, never always/never');

  // ---- ROLETRIM browser audit (pinned actual, prereg S2) ----
  const partySrc = fs.readFileSync(path.join(__dirname, '..', 'src', 'js', 'party-formal.js'), 'utf8');
  const shipped = "!(typeof process !== 'undefined' && process.env && process.env.ROLETRIM === '0')";
  ok(partySrc.includes(shipped), 'shipped ROLETRIM gate expression present verbatim in party-formal.js');
  const indexHtml = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
  ok(!/window\.process|globalThis\.process/.test(indexHtml), 'index.html defines no process shim');
  ok(!/competent\.js/.test(indexHtml), 'competent.js (four policy gates) not shipped to browser');
  const evalGate = new Function('process', 'return (' + shipped + ');');
  eq(evalGate(undefined), true,
    'BROWSER AUDIT (coordinator fix): ROLETRIM house-pattern expression with process undefined evaluates TRUE (browser default ON)');
  eq(evalGate({ env: {} }), true, 'node unset ROLETRIM evaluates ON');
  eq(evalGate({ env: { ROLETRIM: '1' } }), true, 'node =1 ROLETRIM ON');
  eq(evalGate({ env: { ROLETRIM: '0' } }), false, 'node =0 ROLETRIM OFF');
  const house = "!(typeof process !== 'undefined' && process.env && process.env.ROLETRIM === '0')";
  eq(new Function('process', 'return (' + house + ');')(undefined), true,
    'house default-ON pattern (RAISEVOICE/PRIZEORDER shape) evaluates ON in browser — contrast');
  console.log('BROWSER AUDIT: shipped ROLETRIM browser-unset = ON (node unset = ON), ' +
    'coordinator house-pattern fix; original positive form was browser OFF.');

  eq(draws, 0, 'unit picker/sittings/menu-expression sections draw no RNG');
  Math.random = realRandom;

  // ---- staged encounter-gear fixture: geared scholar WITH party ----
  allUnset();
  const { loadGame, setupGame, quietLog } = require('./sim-harness');
  const sysLines = [];
  const { Game, loadFails } = await loadGame({ seed: 7, mode: 'defaulteq-b-unit', captureSysSay: sysLines });
  if (loadFails && loadFails.length) { console.log('FAIL module load: ' + loadFails.join(';')); process.exitCode = 1; return; }
  await quietLog(async () => { await setupGame(Game); });
  eq(typeof Game.partyConvoChoices, 'function', 'partyConvoChoices exists');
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
  const ROLES = ['point', 'healer', 'carrier', 'talker', 'scout']
    .map(r => 'party_rolepick:' + r);
  const roleMenu = val => {
    setGate('ROLETRIM', val);
    const choices = menu(LONG.slice());
    Game.partyConvoChoices(med, choices, 7);
    return choices.map(c => c.id);
  };
  const mUnset = roleMenu(null), mOne = roleMenu('1'), mZero = roleMenu('0');
  console.log('role menu unset: ' + mUnset.join(','));
  console.log('role menu =1:    ' + mOne.join(','));
  console.log('role menu =0:    ' + mZero.join(','));
  eq(mUnset.join(','), mOne.join(','), 'ROLETRIM role menu unset == =1 (node)');
  ok(mZero.join(',') !== mOne.join(','), 'ROLETRIM role menu =0 differs (exact old trim)');
  for (const r of ROLES) ok(mUnset.includes(r), 'defaults menu offers ' + r);
  ok(!mZero.includes('party_rolepick:healer'), '=0 menu eats healer (predecessor diagnostic shape)');

  console.log('test-defaulteq-b ' + n + '/' + n);
})().catch(e => { console.error(e.stack); process.exitCode = 1; });
