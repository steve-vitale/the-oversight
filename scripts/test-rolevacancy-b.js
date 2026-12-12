// test-rolevacancy-b.js — proof for sim-rolevacancy-b
// (prereg evidence/2026-12-12/sim-rolevacancy-b-prereg.md S2/S6).
// Gate semantics (ROLEVACANCY opt-in, layered on ROLEFIT, inert
// without it), unset/=0 exact ROLEFIT incl. continuity-lock case,
// gate-on medical + unheld healer + holding scout => healer,
// pharmacist/dentist occupation-only (tend 1.0), tend>=1.3
// non-listed, healer held by another => no override steal,
// held by self => no double term, non-medical + unheld => NOT
// forced healer, hurt/sick medical => no override,
// ans/teach/link:accept never displaced, seen-exclusion, no RNG,
// staged encounter-gear fixture (geared scholar WITH party —
// Steve 2026-11-13): medical party member staffed healer under
// vacancy in real context + staged raise still answered.
// Env contrast: on pre-ROLEVACANCY code competent.rolevacancyOn
// is undefined and this proof fails immediately. Real load via
// sim-harness (full src/js in index.html order minus DOM-only,
// seeded before eval, Game.save never stubbed).
// Run: node scripts/test-rolevacancy-b.js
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
// Continuity-lock case from the rolefit autopsy: paramedic
// already holding scout, healer unheld. Scout stack: scout comp
// 1.4 -> 16 + forage 0 + restless 8 + continuity 18 = 42.
// Healer base: tend 1.4 -> 16 + occupation 30 = 46... inside
// the 6pt band; gate-off pick is band-hash, not decisive.
// Use pharmacist holding talker for the decisive lock:
// talker teach 1.4 -> 10 + warm 8 + continuity 18 = 36 vs
// healer occupation-only 30 + warm 5 = 35: gate off talker
// (band 6: healer 35 within band of 36 — hash decides).
// Decisive lock needs >6 gap: musician-trained pharmacist is
// not a real occupation; use paramedic holding point:
// point patrol 1.2 -> 8 + hunt 1.2 -> 3 + bold 8 + hp 5 +
// continuity 18 = 42 vs healer 16+30+0 = 46. Still band.
// The autopsy lock: medical holding scout AND healer held by
// another (-18) — but vacancy requires unheld, so the pure
// continuity lock is: pharmacist (healer 30) holding carrier
// with wood 1.4/stone 1.2 (8+3) + steady 5 + hp 5 +
// continuity 18 = 39 vs healer 30+3 = 33: gap 6, band edge.
// wood 1.4 stone 1.4: carrier 8+6+5+5+18 = 42 vs 33: decisive.
const LOCKED = fit('p_pharm', 'pharmacist', { tend: 1.0, wood: 1.4, stone: 1.4 },
  { held: { carrier: 'p_pharm' } });
const MEDIC_SCOUT = fit('p_medic', 'paramedic', { tend: 1.4, scout: 1.4 },
  { temper: 'restless', held: { scout: 'p_medic' } });
const DENTIST = fit('p_dent', 'dentist', { tend: 1.0, teach: 1.4 },
  { temper: 'warm', held: { talker: 'p_dent' } });
const FIREFIGHTER = fit('p_fire', 'firefighter', { tend: 1.4, patrol: 1.2, wood: 1.2 },
  { held: { point: 'p_fire' } });
const TEACHER = fit('p_teach', 'teacher', { tend: 1.2, teach: 1.4 },
  { temper: 'warm', held: { talker: 'p_teach' } });
const FLAT = fit('p_flat', 'programmer', {}, { held: { scout: 'p_flat' } });

(async function () {
  // ---- gate semantics (opt-in at build; prereg S2) ----
  process.env.TURNPICK = '0'; process.env.ENDFILLER = '0';
  process.env.ROLEPICK = '0'; process.env.ACCEPTFLOOR = '0';
  delete process.env.ROLEVACANCY; delete process.env.ROLEFIT;
  eq(typeof competent.rolevacancyOn, 'function', 'rolevacancyOn exists (fails on pre-ROLEVACANCY code)');
  eq(competent.rolevacancyOn(), false, 'rolevacancyOn OFF unset (exact rolefit)');
  process.env.ROLEVACANCY = '1'; eq(competent.rolevacancyOn(), true, 'on at =1 (opt-in treatment)');
  process.env.ROLEVACANCY = 'yes'; eq(competent.rolevacancyOn(), false, 'off at =yes (only =1 opts in)');
  process.env.ROLEVACANCY = '0'; eq(competent.rolevacancyOn(), false, 'off at =0 (exact rolefit)');

  let draws = 0; const realRandom = Math.random;
  Math.random = function () { draws++; return realRandom(); };

  // ---- medical definition (frozen) ----
  eq(competent.rolefitMedical(LOCKED), true, 'pharmacist medical via occupation (tend 1.0)');
  eq(competent.rolefitMedical(DENTIST), true, 'dentist medical via occupation (tend 1.0)');
  eq(competent.rolefitMedical(FIREFIGHTER), true, 'firefighter medical via tend 1.4 >= 1.3');
  eq(competent.rolefitMedical(TEACHER), false, 'teacher tend 1.2 NOT medical (excluded tier)');
  eq(competent.rolefitMedical(FLAT), false, 'flat programmer not medical');
  eq(competent.rolefitMedical(fit('p_prac', 'programmer', { tend: 1.3 })), true,
    'practiced tender tend 1.3 medical');
  eq(competent.rolefitMedical(fit('p_soc', 'social worker', { tend: 1.2 })), false,
    'social worker tend 1.2 not vacancy-medical');

  // ---- exact ROLEFIT at gate unset/=0, incl. continuity lock ----
  process.env.ROLEFIT = '1';
  for (const gate of [null, '0']) {
    if (gate === null) delete process.env.ROLEVACANCY; else process.env.ROLEVACANCY = gate;
    eq(competent.pickTalkChoice(menu(ROLE_MENU), { __salt: 'x@1#1', __fit: LOCKED }).id,
      'party_rolepick:carrier', 'gate ' + gate + ': continuity lock holds (pharmacist stays carrier)');
    const sc = competent.rolefitScores(LOCKED);
    eq(sc.healer, 33, 'gate ' + gate + ': healer score exact rolefit (30 occ + 3 steady)');
    eq(sc.carrier, 42, 'gate ' + gate + ': carrier score exact rolefit (stack + continuity)');
  }

  // ---- treatment: vacancy overrides the lock ----
  process.env.ROLEVACANCY = '1';
  eq(competent.rolefitScores(LOCKED).healer, 93, 'gate on: healer 33 + 60 vacancy');
  eq(competent.pickTalkChoice(menu(ROLE_MENU), { __salt: 'x@1#1', __fit: LOCKED }).id,
    'party_rolepick:healer', 'medical + unheld healer + holding carrier => healer');
  eq(competent.pickTalkChoice(menu(ROLE_MENU), { __salt: 'x@1#1', __fit: MEDIC_SCOUT }).id,
    'party_rolepick:healer', 'paramedic holding scout, healer unheld => healer');
  eq(competent.pickTalkChoice(menu(ROLE_MENU), { __salt: 'x@1#1', __fit: DENTIST }).id,
    'party_rolepick:healer', 'dentist occupation-only (tend 1.0) => healer under vacancy');
  eq(competent.pickTalkChoice(menu(ROLE_MENU), { __salt: 'x@1#1', __fit: FIREFIGHTER }).id,
    'party_rolepick:healer', 'tend>=1.3 non-listed (firefighter) => healer under vacancy');
  // stable across salts/days
  for (let d = 0; d < 30; d++) {
    eq(competent.pickTalkChoice(menu(ROLE_MENU),
      { __salt: 'p_pharm@' + d + '#' + d, __fit: LOCKED }).id,
      'party_rolepick:healer', 'vacancy healer stable day ' + d);
  }

  // ---- no steal: healer held by another ----
  const heldOther = fit('p_pharm', 'pharmacist', { tend: 1.0, wood: 1.4, stone: 1.4 },
    { held: { carrier: 'p_pharm', healer: 'someone_else' } });
  eq(competent.rolefitScores(heldOther).healer, 15, 'healer held by another: 33 - 18 handover, no vacancy term');
  eq(competent.pickTalkChoice(menu(ROLE_MENU), { __salt: 'x', __fit: heldOther }).id,
    'party_rolepick:carrier', 'no override steal when healer held');
  // held by self: continuity, no double term
  const heldSelf = fit('p_pharm', 'pharmacist', { tend: 1.0 },
    { held: { healer: 'p_pharm' } });
  eq(competent.rolefitScores(heldSelf).healer, 51, 'healer held by self: 33 + 18 continuity, no vacancy term');
  eq(competent.pickTalkChoice(menu(ROLE_MENU), { __salt: 'x', __fit: heldSelf }).id,
    'party_rolepick:healer', 'self-held healer kept');

  // ---- non-medical NOT forced healer under vacancy ----
  eq(competent.rolefitScores(FLAT).healer, 3, 'flat person: no vacancy term (steady 3 only)');
  ok(competent.pickTalkChoice(menu(ROLE_MENU), { __salt: 'x', __fit: FLAT }).id !==
    'party_rolepick:healer', 'non-medical + unheld healer NOT forced healer');
  eq(competent.pickTalkChoice(menu(ROLE_MENU), { __salt: 'x', __fit: TEACHER }).id,
    'party_rolepick:talker', 'teacher (tend 1.2) keeps talker under vacancy');

  // ---- hurt/sick guard: no vacancy override ----
  const hurt = fit('p_pharm', 'pharmacist', { tend: 1.0, wood: 1.4, stone: 1.4 },
    { held: { carrier: 'p_pharm' }, hp: 40 });
  eq(competent.rolefitScores(hurt).healer, 33, 'hurt medical (hp 40): no vacancy term');
  // ordinary fit may still staff them healer (carrier stack is
  // hp-penalized) — prereg withholds only the +60 override, so
  // gate-on pick must equal gate-off pick exactly.
  const hurtOn = competent.pickTalkChoice(menu(ROLE_MENU), { __salt: 'x', __fit: hurt }).id;
  process.env.ROLEVACANCY = '0';
  const hurtOff = competent.pickTalkChoice(menu(ROLE_MENU), { __salt: 'x', __fit: hurt }).id;
  process.env.ROLEVACANCY = '1';
  eq(hurtOn, hurtOff, 'hurt medical: gate-on pick = exact rolefit pick (no conscription)');
  const sick = fit('p_pharm', 'pharmacist', { tend: 1.0, wood: 1.4, stone: 1.4 },
    { held: { carrier: 'p_pharm' }, sick: true });
  eq(competent.rolefitScores(sick).healer, 33, 'sick medical: no vacancy term');
  const edge = fit('p_pharm', 'pharmacist', { tend: 1.0, wood: 1.4, stone: 1.4 },
    { held: { carrier: 'p_pharm' }, hp: 50 });
  eq(competent.rolefitScores(edge).healer, 93, 'hp exactly 50: vacancy fires (guard is hp >= 50)');

  // ---- inert without ROLEFIT (frozen) ----
  process.env.ROLEVACANCY = '1';
  for (const rf of [null, '0']) {
    if (rf === null) delete process.env.ROLEFIT; else process.env.ROLEFIT = rf;
    eq(competent.pickTalkChoice(menu(ROLE_MENU), { __salt: 'x@1#1', __fit: LOCKED }).id,
      'party_rolepick:scout', 'ROLEVACANCY=1 ROLEFIT=' + rf + ': exact old scout (inert)');
  }
  process.env.ROLEFIT = '1';

  // ---- non-rolepick choices never displaced; seen-exclusion ----
  eq(competent.pickTalkChoice(menu(['party_rolepick:scout', 'party_rolepick:healer', 'ans:q:a']),
    { __salt: 'x', __fit: LOCKED }).id, 'ans:q:a', 'ans still wins over vacancy rolepicks');
  eq(competent.pickTalkChoice(menu(['party_rolepick:scout', 'party_rolepick:healer', 'teach']),
    { __salt: 'x', __fit: LOCKED }).id, 'teach', 'teach still wins over vacancy rolepicks');
  eq(competent.pickTalkChoice(menu(['link:accept', 'party_rolepick:scout', 'party_rolepick:healer']),
    { __salt: 'x', __fit: LOCKED }).id, 'link:accept', 'link:accept not displaced by vacancy');
  process.env.TURNPICK = '1';
  eq(competent.pickTalkChoice(menu(['party_rolepick:scout', 'party_rolepick:healer', 'link:accept']),
    { __salt: 'x', __fit: LOCKED }).id, 'link:accept', 'link:accept wins under TURNPICK ranking');
  process.env.TURNPICK = '0';
  eq(competent.pickTalkChoice(menu(ROLE_MENU),
    { __salt: 'x', __fit: LOCKED, 'party_rolepick:healer': 1 }).id !== 'party_rolepick:healer',
    true, 'seen healer excluded even under vacancy');
  eq(competent.pickTalkChoice(menu(ROLE_MENU), { __salt: 'x' }).id,
    'party_rolepick:scout', 'no __fit: base pick as-is');
  eq(competent.pickTalkChoice([], { __salt: 'x', __fit: LOCKED }), null, 'empty menu null');

  // ---- fake-Game sittings: plumbing + vacancy + raise ----
  function fakeGame(pages, person, partyRoles) {
    const turns = [];
    let page = 0, ended = 0;
    return {
      turns,
      get ended() { return ended; },
      state: { scholar: { day: 10 },
        village: { health: {}, sick: {}, partyRoles: partyRoles || {} } },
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
  process.env.ROLEFIT = '1'; process.env.ROLEVACANCY = '1';
  let g = fakeGame([menu(['link:accept'].concat(ROLE_MENU.slice(1)))], LOCKED,
    { p_pharm: 'carrier' });
  competent.holdConversation(g, {}, 'p_pharm');
  eq(g.turns[0], 'link:accept', 'sitting answers raise first (not displaced by vacancy staffing)');
  eq(g.turns[1], 'party_rolepick:healer', 'sitting staffs vacancy healer (pharmacist holding carrier): ' + g.turns.join(','));
  eq(g.ended, 1, 'treatment sitting closes honestly');
  process.env.ROLEVACANCY = '0';
  g = fakeGame([menu(ROLE_MENU)], LOCKED, { p_pharm: 'carrier' });
  competent.holdConversation(g, {}, 'p_pharm');
  eq(g.turns[0], 'party_rolepick:carrier', 'control sitting: continuity lock (carrier first): ' + g.turns.join(','));
  // inert without ROLEFIT: no __fit stash, exact old sequence
  delete process.env.ROLEFIT; process.env.ROLEVACANCY = '1';
  g = fakeGame([menu(ROLE_MENU)], LOCKED, { p_pharm: 'carrier' });
  competent.holdConversation(g, {}, 'p_pharm');
  eq(g.turns.join(','),
    'party_rolepick:scout,party_rolepick:talker,party_rolepick:carrier,party_rolepick:healer,party_rolepick:point',
    'ROLEVACANCY=1 without ROLEFIT: exact old splice-order sequence (inert)');
  process.env.ROLEFIT = '1'; process.env.ROLEVACANCY = '1';

  Math.random = realRandom;
  eq(draws, 0, 'vacancy path draws no RNG');

  // ---- staged encounter-gear fixture, real verbs ----
  process.env.ROLEPICK = '0'; process.env.ACCEPTFLOOR = '0';
  process.env.TURNPICK = '0'; process.env.ENDFILLER = '0';
  process.env.SECONDLINK_CENSUS = '1';
  delete process.env.COMPETENT_TALK; delete process.env.RAISER_SEAT;
  const { loadGame, setupGame, quietLog } = require('./sim-harness');
  const driver = require('./rolevacancy-field-driver-b');
  const sysLines = [];
  const { Game, loadFails } = await loadGame({ seed: 7, mode: 'rolevacancy-b-unit', captureSysSay: sysLines });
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
  console.log('raiser sitting turns (ROLEFIT=1 ROLEVACANCY=1): ' + turnIds.join(','));
  ok(turnIds.includes('link:accept'), 'policy picked link:accept in held sitting (raise not starved)');
  ok(evs.some(e => e.channel === 'acceptLinkRaise' && e.ret === 'ok'), 'acceptLinkRaise fired');
  ok(evs.some(e => e.channel === 'proposeLink' && e.targetId === ovB.id), 'second proposal fired');
  // medical party member, healer unheld, holding scout: real
  // context vacancy staffing (pharmacist — tend 1.0 occupation-
  // only case) with observable +60 score effect gate on/off.
  const person = Game.getPerson(raiser);
  ok(person, 'raiser person record exists');
  person.formerOccupation = 'Pharmacist';
  Game.state.systemArrived = true;
  Game.state.village.partyRoles = Game.state.village.partyRoles || {};
  for (const k of Object.keys(Game.state.village.partyRoles)) delete Game.state.village.partyRoles[k];
  Game.state.village.partyRoles[raiser] = 'scout';
  if (Game.state.village.health) Game.state.village.health[raiser] = 100;
  if (Game.state.village.sick) delete Game.state.village.sick[raiser];
  const realFit = competent.rolefitContext(Game, raiser);
  ok(realFit && realFit.occ === 'pharmacist', 'real rolefitContext reads gated occupation: ' + (realFit && realFit.occ));
  eq(realFit.held.scout, String(raiser), 'real held map: raiser holds scout, healer unheld');
  process.env.ROLEVACANCY = '1';
  const onScore = competent.rolefitScores(realFit).healer;
  process.env.ROLEVACANCY = '0';
  const offScore = competent.rolefitScores(realFit).healer;
  eq(onScore - offScore, 60, 'real-context vacancy term exactly +60 (on ' + onScore + ' vs off ' + offScore + ')');
  process.env.ROLEVACANCY = '1';
  eq(competent.pickTalkChoice(menu(ROLE_MENU), { __salt: 'real@1#1', __fit: realFit }).id,
    'party_rolepick:healer', 'real-context medical party member staffed healer under vacancy');
  // healer held by another party member: no steal in real context
  const other = roster.find(id => id !== raiser);
  Game.state.village.partyRoles[other] = 'healer';
  const realFit2 = competent.rolefitContext(Game, raiser);
  eq(competent.rolefitScores(realFit2).healer, offScore - 18,
    'real-context healer held by another: handover -18, no vacancy term');
  delete Game.state.village.partyRoles[other];
  const before2 = events.length;
  await quietLog(async () => { competent.holdConversation(Game, {}, other); });
  const turnIds2 = events.slice(before2).filter(e => e.channel === 'convoTurn').map(e => e.choiceId);
  console.log('ordinary sitting turns (ROLEFIT=1 ROLEVACANCY=1): ' + turnIds2.join(','));
  ok(turnIds2.length >= 1, 'ordinary sitting took turns');

  console.log('test-rolevacancy-b ' + n + '/' + n + ' pass');
})().catch(e => { console.error(e.stack); process.exitCode = 1; });
