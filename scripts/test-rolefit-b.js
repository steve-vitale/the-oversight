// test-rolefit-b.js — proof for sim-rolefit-b
// (prereg evidence/2026-12-12/sim-rolefit-b-prereg.md S3/S6).
// Gate semantics (ROLEFIT default-ON after sim-stackflip-b
// pooled GO flip; =0 exact old, supersedes ROLEPICK), staged
// persons staffed to fitting roles, same person stable across
// salts/days, different persons diverge, promise continuity /
// handover cost, =0 exact old scout sequence, unset = on, ans/teach/
// link:accept never displaced, seen-exclusion, no-__fit base
// pick, no RNG, analyzer coherence, staged encounter-gear
// fixture (geared scholar WITH party — Steve 2026-11-13):
// ROLEFIT=1 sitting staffs fitting role + answers staged raise.
// Env contrast: on pre-ROLEFIT code competent.rolefitOn is
// undefined and this proof fails immediately. Real load via
// sim-harness (full src/js in index.html order minus DOM-only,
// seeded before eval, Game.save never stubbed).
// Run: node scripts/test-rolefit-b.js
'use strict';
const assert = require('assert');
let n = 0;
const eq = (a, b, m) => { assert.strictEqual(a, b, m); n++; };
const ok = (c, m) => { assert(c, m); n++; };
const competent = require('./policies/competent');
const menu = ids => ids.map(id => ({ id }));
const ROLE_MENU = ['dlg:subject', 'party_rolepick:scout', 'party_rolepick:talker',
  'party_rolepick:carrier', 'party_rolepick:healer', 'party_rolepick:point',
  'recap', 'silence', 'leave'];
const fit = (vid, occ, comp, extra) => Object.assign({
  vid, occ, hp: 100, sick: false, temper: 'steady', held: {},
  comp: Object.assign({ tend: 1, patrol: 1, hunt: 1, scout: 1, forage: 1, teach: 1, wood: 1, stone: 1 }, comp || {}),
}, extra || {});
const PERSONS = {
  healer: fit('p_healer', 'er nurse', { tend: 1.4, patrol: 0.7 }, { temper: 'gentle' }),
  point: fit('p_point', 'infantry soldier', { patrol: 1.4, hunt: 1.4 }, { temper: 'bold' }),
  talker: fit('p_talker', 'interpreter', { teach: 1.4 }, { temper: 'warm' }),
  scout: fit('p_scout', 'hunting guide', { scout: 1.4, forage: 1.2, hunt: 1.4 }, { temper: 'restless' }),
  carrier: fit('p_carrier', 'dockworker', { wood: 1.4, stone: 1.2 }),
};

(async function () {
  // ---- gate semantics (default-ON post stackflip flip) ----
  delete process.env.ROLEFIT; process.env.TURNPICK = '0'; process.env.ENDFILLER = '0';
  process.env.ROLEPICK = '0'; process.env.ACCEPTFLOOR = '0';
  eq(typeof competent.rolefitOn, 'function', 'rolefitOn exists (fails on pre-ROLEFIT code)');
  eq(competent.rolefitOn(), true, 'rolefitOn ON unset (default-ON flip)');
  process.env.ROLEFIT = '1'; eq(competent.rolefitOn(), true, 'on at =1 (treatment)');
  process.env.ROLEFIT = 'yes'; eq(competent.rolefitOn(), true, 'on at =yes (only =0 opts out)');
  process.env.ROLEFIT = '0'; eq(competent.rolefitOn(), false, 'off at =0 (exact old)');

  let draws = 0; const realRandom = Math.random;
  Math.random = function () { draws++; return realRandom(); };

  // ---- exact old at =0: scout fallthrough even with fit ----
  for (const gate of ['0']) {
    if (gate === null) delete process.env.ROLEFIT; else process.env.ROLEFIT = gate;
    for (const role of Object.keys(PERSONS)) {
      eq(competent.pickTalkChoice(menu(ROLE_MENU),
        { __salt: 'x@1#1', __fit: PERSONS[role] }).id,
        'party_rolepick:scout', 'gate ' + gate + ': exact old scout for ' + role + '-fit person');
    }
  }

  // ---- treatment: each staged person staffed to fitting role ----
  process.env.ROLEFIT = '1';
  const picked = {};
  for (const role of Object.keys(PERSONS)) {
    const p = competent.pickTalkChoice(menu(ROLE_MENU),
      { __salt: 'p@10#1', __fit: PERSONS[role] });
    picked[role] = p.id;
    eq(p.id, 'party_rolepick:' + role, role + '-fit person -> ' + role);
  }
  eq(new Set(Object.values(picked)).size, 5, 'different persons diverge: five roles for five people');

  // same person stable across salts/days/sittings (judgement, not roulette)
  for (const role of Object.keys(PERSONS)) {
    for (let d = 0; d < 30; d++) {
      eq(competent.pickTalkChoice(menu(ROLE_MENU),
        { __salt: PERSONS[role].vid + '@' + d + '#' + (d * 3), __fit: PERSONS[role] }).id,
        'party_rolepick:' + role, role + ' stable day ' + d);
    }
  }
  // near-top band: flat person, stable per vid, diverges across vids
  const flatPicks = new Set();
  for (let i = 0; i < 40; i++) {
    const f = fit('flat_' + i, 'programmer', {});
    const a = competent.pickTalkChoice(menu(ROLE_MENU), { __salt: 'a@1#1', __fit: f }).id;
    const b = competent.pickTalkChoice(menu(ROLE_MENU), { __salt: 'a@99#7', __fit: f }).id;
    eq(a, b, 'flat person stable across days ' + i);
    flatPicks.add(a);
  }
  // flat healthy steady person: carrier 10 / point 5 top the band —
  // judgement concentrates flat people on haul/fight promises,
  // stable per person, diverging across vids within the band.
  eq(flatPicks.size, 2, 'flat persons diverge within near-top band: ' + [...flatPicks].join(','));

  // ---- ROLEFIT supersedes ROLEPICK rotation (frozen) ----
  process.env.ROLEPICK = '1';
  for (let d = 0; d < 20; d++) {
    eq(competent.pickTalkChoice(menu(ROLE_MENU),
      { __salt: 'p_healer@' + d + '#' + d, __fit: PERSONS.healer }).id,
      'party_rolepick:healer', 'ROLEFIT+ROLEPICK: fit wins over rotation, day ' + d);
  }
  process.env.ROLEPICK = '0';

  // ---- promise terms: continuity + handover cost ----
  const flatHolder = fit('p_hold', 'programmer', {}, { held: { scout: 'p_hold' } });
  eq(competent.pickTalkChoice(menu(ROLE_MENU), { __salt: 'x', __fit: flatHolder }).id,
    'party_rolepick:scout', 'continuity: flat person keeps held scout promise');
  const flatOther = fit('p_other', 'programmer', {}, { held: { scout: 'someone_else', talker: 'p_other' } });
  eq(competent.pickTalkChoice(menu(ROLE_MENU), { __salt: 'x', __fit: flatOther }).id,
    'party_rolepick:talker', 'handover cost + continuity: keeps own talker, does not steal scout');
  const hurtFighter = fit('p_hurt', 'infantry soldier', { patrol: 1.4, hunt: 1.4 },
    { temper: 'bold', hp: 15, sick: true });
  ok(competent.pickTalkChoice(menu(ROLE_MENU), { __salt: 'x', __fit: hurtFighter }).id !==
    'party_rolepick:point', 'critically hurt/sick fighter not staffed point');

  // ---- non-rolepick choices never displaced ----
  eq(competent.pickTalkChoice(menu(['party_rolepick:scout', 'party_rolepick:healer', 'ans:q:a']),
    { __salt: 'x', __fit: PERSONS.healer }).id, 'ans:q:a', 'ans still wins over rolepicks');
  eq(competent.pickTalkChoice(menu(['party_rolepick:scout', 'party_rolepick:healer', 'teach']),
    { __salt: 'x', __fit: PERSONS.healer }).id, 'teach', 'teach still wins over rolepicks');
  eq(competent.pickTalkChoice(menu(['link:accept', 'party_rolepick:scout', 'party_rolepick:healer']),
    { __salt: 'x', __fit: PERSONS.healer }).id, 'link:accept', 'link:accept fallthrough not displaced');
  process.env.TURNPICK = '1';
  eq(competent.pickTalkChoice(menu(['party_rolepick:scout', 'party_rolepick:healer', 'link:accept']),
    { __salt: 'x', __fit: PERSONS.healer }).id, 'link:accept', 'link:accept wins under TURNPICK ranking');
  process.env.TURNPICK = '0';
  eq(competent.pickTalkChoice(menu(['dlg:more', 'party_rolepick:scout', 'party_rolepick:healer']),
    { __salt: 'x', __fit: PERSONS.healer }).id, 'dlg:more', 'non-rolepick fallthrough untouched');
  eq(competent.pickTalkChoice(menu(['party_rolepick:healer', 'recap']),
    { __salt: 'x', __fit: PERSONS.point }).id, 'party_rolepick:healer', 'single rolepick returned as-is');
  eq(competent.pickTalkChoice(menu(ROLE_MENU),
    { __salt: 'x', __fit: PERSONS.healer, 'party_rolepick:healer': 1 }).id !== 'party_rolepick:healer',
    true, 'seen role excluded');
  eq(competent.pickTalkChoice(menu(ROLE_MENU), { __salt: 'x' }).id,
    'party_rolepick:scout', 'no __fit: base pick as-is (no rotation fallback)');
  eq(competent.pickTalkChoice([], { __salt: 'x', __fit: PERSONS.healer }), null, 'empty menu null');

  // ---- fake-Game sittings: plumbing + fitting role + raise ----
  function fakeGame(pages, person) {
    const turns = [];
    let page = 0, ended = 0;
    return {
      turns,
      get ended() { return ended; },
      state: { scholar: { day: 10 }, village: { health: {}, sick: {}, partyRoles: {} } },
      talkTo() {}, endConvo() { ended++; },
      convoGet() { return { active: true, over: false }; },
      pendingLinkRaise() { return null; },
      convoChoices() { return pages[page]; },
      occupationLabel() { return person.occ; },
      villagerCompetence(vid, task) { return person.comp[task] || 1; },
      npcTemper() { return person.temper; },
      convoTurn(vid, id) {
        turns.push(id);
        if (id === 'menu:more') { page = (page + 1) % pages.length; return { navigation: true, choices: pages[page] }; }
        page = 0;
        return { ok: true };
      },
    };
  }
  process.env.ROLEFIT = '1';
  let g = fakeGame([menu(['link:accept'].concat(ROLE_MENU.slice(1)))], PERSONS.healer);
  competent.holdConversation(g, {}, 'p_healer');
  eq(g.turns[0], 'link:accept', 'sitting answers raise first (not displaced by staffing)');
  eq(g.turns[1], 'party_rolepick:healer', 'sitting staffs fitting role (healer person -> healer): ' + g.turns.join(','));
  eq(g.ended, 1, 'treatment sitting closes honestly');
  g = fakeGame([menu(ROLE_MENU)], PERSONS.point);
  competent.holdConversation(g, {}, 'p_point');
  eq(g.turns[0], 'party_rolepick:point', 'fighter sitting staffs point first: ' + g.turns.join(','));
  eq(new Set(g.turns).size, g.turns.length, 'sitting never repeats a role');
  process.env.ROLEFIT = '0';
  g = fakeGame([menu(ROLE_MENU)], PERSONS.healer);
  competent.holdConversation(g, {}, 'p_healer');
  eq(g.turns.join(','),
    'party_rolepick:scout,party_rolepick:talker,party_rolepick:carrier,party_rolepick:healer,party_rolepick:point',
    '=0 sitting exact old splice-order sequence');

  Math.random = realRandom;
  eq(draws, 0, 'rolefit path draws no RNG');

  // ---- analyzer coherence (independent rule) ----
  const { fitCoherence, turnCensus } = require('./analyze-rolefit-b');
  const coh = fitCoherence([{ secondlinkEvents: [
    { channel: 'convoTurn', choiceId: 'party_rolepick:healer',
      fit: { comp: { tend: 1.4, patrol: 0.7, scout: 1, forage: 1, teach: 1, wood: 1, stone: 1 } } },
    { channel: 'convoTurn', choiceId: 'party_rolepick:point',
      fit: { comp: { tend: 1.4, patrol: 0.7, scout: 1, forage: 1, teach: 1, wood: 1, stone: 1 } } },
    { channel: 'convoTurn', choiceId: 'party_rolepick:scout' },
  ] }]);
  eq(coh.n, 2, 'coherence n excludes missing fit');
  eq(coh.coherent, 1, 'coherence counts competence-top pick only');
  eq(coh.missing, 1, 'coherence missing counted');
  const tc = turnCensus([{ secondlinkEvents: [
    { channel: 'convoTurn', choiceId: 'party_rolepick:healer', fit: { comp: { tend: 1.4 } } },
    { channel: 'convoTurn', choiceId: 'party_rolepick:scout', fit: { comp: { tend: 1.4 } } },
    { channel: 'convoTurn', choiceId: 'recap' }], talkSummary: {} }]);
  eq(tc.healerShare, 0.5, 'census healer share');

  // ---- staged encounter-gear fixture, real verbs ----
  process.env.ROLEFIT = '1'; process.env.ROLEPICK = '0'; process.env.ACCEPTFLOOR = '0';
  process.env.TURNPICK = '0'; process.env.ENDFILLER = '0';
  process.env.SECONDLINK_CENSUS = '1';
  delete process.env.COMPETENT_TALK; delete process.env.RAISER_SEAT;
  const { loadGame, setupGame, quietLog } = require('./sim-harness');
  const driver = require('./rolefit-field-driver-b');
  const sysLines = [];
  const { Game, loadFails } = await loadGame({ seed: 7, mode: 'rolefit-b-unit', captureSysSay: sysLines });
  if (loadFails && loadFails.length) { console.log('FAIL module load: ' + loadFails.join(';')); process.exitCode = 1; return; }
  await quietLog(async () => { await setupGame(Game); });
  const sch = Game.state.scholar;
  const roster = (Game.state.village.roster || []).filter(id => id !== Game.villagerId);
  ok(roster.length >= 2, 'party present (geared scholar + companions, not solo)');
  sch.equipped = { melee: { itemId: 'starfall_lance', name: 'Starfall lance' },
    ranged: { itemId: 'crude_bow', name: 'Crude bow' } };
  sch.health = Game.maxHealth ? Game.maxHealth() : 100;
  const ovs = Game.state.otherVillages.filter(v => v && v.id !== 'haven');
  ok(ovs.length >= 2, 'at least two other villages staged');
  const [ovA, ovB] = ovs;
  ovA.opinion = 60; ovB.opinion = 60;
  Game.recordVillageLore(Game.villagerId, ovA.id, { how: 'visit' });
  Game.recordVillageLore(Game.villagerId, ovB.id, { how: 'visit' });
  let raiser = null;
  for (const vid of roster) {
    Game.recordVillageLore(vid, ovB.id, { how: 'told', toldBy: Game.villagerId, secondhand: true });
    Game.state.village.trust[vid] = 50;
    if (Game.bondLinkRaiseCand(vid, ovB.id) && !raiser) raiser = vid;
  }
  ok(raiser, 'eligible raiser staged');
  const events = [], errors = [];
  driver.installSecondlinkWrappers(Game, events, errors);
  eq(errors.length, 0, 'wrappers install clean');
  const r1 = Game.proposeLink(ovA.id, { asSubordinate: false, tributeKcalPerWeek: 4000 });
  const ev1 = events.find(e => e.channel === 'proposeLink' && e.targetId === ovA.id);
  ok(ev1, 'first proposeLink recorded: ' + (ev1 && ev1.ret));
  if (ev1.ret === 'counter') Game.answerCounter('accept');
  if (driver.secondlinkSnapshot(Game).activeLinks < 1) {
    Game.state.pendingCounter = null;
    const link = Game._formLink(ovA.id, { asSubordinate: false, tributeKcalPerWeek: 4000 }, null);
    ok(link && link.status === 'active', 'fixture first link formed');
  }
  const stagedRaise = Game.stageLinkRaise(raiser, ovB.id);
  ok(stagedRaise && stagedRaise.villageId === ovB.id, 'raise staged');
  ok(Game.pendingLinkRaise && Game.pendingLinkRaise(raiser), 'pending raise visible');
  const before = events.length;
  await quietLog(async () => { competent.holdConversation(Game, {}, raiser); });
  const evs = events.slice(before);
  const turnIds = evs.filter(e => e.channel === 'convoTurn').map(e => e.choiceId);
  console.log('raiser sitting turns (ROLEFIT=1): ' + turnIds.join(','));
  ok(turnIds.includes('link:accept'), 'policy picked link:accept in held sitting (raise not starved)');
  ok(evs.some(e => e.channel === 'acceptLinkRaise' && e.ret === 'ok'), 'acceptLinkRaise fired');
  ok(evs.some(e => e.channel === 'proposeLink' && e.targetId === ovB.id), 'second proposal fired');
  // fitting role from REAL context: stage the raiser as medical,
  // System arrived (party-unlock precondition), read real context.
  const person = Game.getPerson(raiser);
  ok(person, 'raiser person record exists');
  person.formerOccupation = 'ER nurse';
  Game.state.systemArrived = true;
  const realFit = competent.rolefitContext(Game, raiser);
  ok(realFit && realFit.occ === 'er nurse', 'real rolefitContext reads gated occupation: ' + (realFit && realFit.occ));
  eq(competent.pickTalkChoice(menu(ROLE_MENU), { __salt: 'real@1#1', __fit: realFit }).id,
    'party_rolepick:healer', 'real-context medical person staffed healer');
  const other = roster.find(id => id !== raiser);
  const before2 = events.length;
  await quietLog(async () => { competent.holdConversation(Game, {}, other); });
  const turnIds2 = events.slice(before2).filter(e => e.channel === 'convoTurn').map(e => e.choiceId);
  console.log('ordinary sitting turns (ROLEFIT=1): ' + turnIds2.join(','));
  ok(turnIds2.length >= 1, 'ordinary sitting took turns');

  console.log('test-rolefit-b ' + n + '/' + n + ' pass');
})().catch(e => { console.error(e.stack); process.exitCode = 1; });
