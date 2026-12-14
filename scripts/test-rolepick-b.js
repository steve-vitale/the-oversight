// test-rolepick-b.js — proof for sim-rolepick-b
// (prereg evidence/2026-12-11/sim-rolepick-b-prereg.md S3/S6).
// Gate semantics, rotation varied across salts, =0/unset exact old
// first-role (scout fallthrough), non-rolepick choices untouched,
// seen role never re-picked, determinism, no RNG, analyzer census,
// and staged encounter-gear fixture (geared scholar WITH party —
// Steve 2026-11-13) through real verbs: ROLEPICK=1 (TURNPICK=0
// ENDFILLER=0) holdConversation still answers a staged raise
// (link:accept). Real load via sim-harness (full src/js in
// index.html order minus DOM-only, seeded before eval, Game.save
// never stubbed). Run: node scripts/test-rolepick-b.js
'use strict';
const assert = require('assert');
let n = 0;
const eq = (a, b, m) => { assert.strictEqual(a, b, m); n++; };
const ok = (c, m) => { assert(c, m); n++; };
const competent = require('./policies/competent');
const menu = ids => ids.map(id => ({ id }));
// Menu shape as spliced by partyConvoChoices: scout first among
// rolepicks (each item spliced at index 1 in PARTY_ROLES order).
const ROLE_MENU = ['dlg:subject', 'party_rolepick:scout', 'party_rolepick:talker',
  'party_rolepick:carrier', 'party_rolepick:healer', 'party_rolepick:point',
  'recap', 'silence', 'leave'];

(async function () {
  // ---- gate semantics (opt-in at build; prereg S1) ----
  delete process.env.ROLEPICK; process.env.TURNPICK = '0'; process.env.ENDFILLER = '0';
  eq(competent.rolepickOn(), false, 'rolepickOn OFF unset (exact old)');
  process.env.ROLEPICK = '1'; eq(competent.rolepickOn(), true, 'on at =1 (opt-in treatment)');
  process.env.ROLEPICK = 'yes'; eq(competent.rolepickOn(), false, 'off at =yes (only =1 opts in)');
  process.env.ROLEPICK = '0'; eq(competent.rolepickOn(), false, 'off at =0 (exact old)');

  // ---- isRolepickChoice truth table ----
  ok(competent.isRolepickChoice('party_rolepick:scout'), 'rolepick scout');
  ok(competent.isRolepickChoice('party_rolepick:point'), 'rolepick point');
  ok(!competent.isRolepickChoice('party_role'), 'party_role opener is not a pick');
  ok(!competent.isRolepickChoice('party_namepick:0'), 'namepick is not rolepick');
  ok(!competent.isRolepickChoice('recap'), 'recap not rolepick');
  ok(!competent.isRolepickChoice(null), 'null not rolepick');

  let draws = 0; const realRandom = Math.random;
  Math.random = function () { draws++; return realRandom(); };

  // ---- exact old at unset/=0: scout fallthrough every salt ----
  delete process.env.ROLEPICK;
  for (let i = 0; i < 20; i++) {
    eq(competent.pickTalkChoice(menu(ROLE_MENU), { __salt: 'v' + i + '@' + i + '#' + i }).id,
      'party_rolepick:scout', 'unset: exact old scout, salt ' + i);
  }
  process.env.ROLEPICK = '0';
  for (let i = 0; i < 20; i++) {
    eq(competent.pickTalkChoice(menu(ROLE_MENU), { __salt: 'v' + i + '@' + i + '#' + i }).id,
      'party_rolepick:scout', '=0: exact old scout, salt ' + i);
  }

  // ---- treatment: varied across salts, all five roles reachable ----
  process.env.ROLEPICK = '1';
  const counts = {};
  for (let i = 0; i < 1000; i++) {
    const p = competent.pickTalkChoice(menu(ROLE_MENU),
      { __salt: 'v' + (i % 37) + '@' + (i % 120) + '#' + i });
    counts[p.id] = (counts[p.id] || 0) + 1;
  }
  eq(Object.keys(counts).length, 5, 'all five roles picked across salts: ' + JSON.stringify(counts));
  const maxShare = Math.max.apply(null, Object.values(counts)) / 1000;
  ok(maxShare <= 0.60, 'max role share <=60% across salts: ' + maxShare);
  ok(maxShare < 0.35, 'rotation near-uniform, max share <35%: ' + maxShare);

  // determinism: same salt + menu -> same pick, every time
  const first = competent.pickTalkChoice(menu(ROLE_MENU), { __salt: 'v9@40#3' }).id;
  for (let i = 0; i < 10; i++) {
    eq(competent.pickTalkChoice(menu(ROLE_MENU), { __salt: 'v9@40#3' }).id, first,
      'deterministic same-salt pick ' + i);
  }

  // successive picks in one sitting: seen role never re-picked,
  // five turns staff five distinct roles
  const seen = { __salt: 'v9@40#3' }; const seq = [];
  for (let t = 0; t < 5; t++) {
    const p = competent.pickTalkChoice(menu(ROLE_MENU), seen);
    seq.push(p.id); seen[p.id] = 1;
  }
  eq(new Set(seq).size, 5, 'sitting staffs five distinct roles: ' + seq.join(','));
  ok(seq.every(id => competent.isRolepickChoice(id)), 'sitting picks all rolepicks');

  // ---- non-rolepick choices untouched under =1 ----
  eq(competent.pickTalkChoice(menu(['party_rolepick:scout', 'party_rolepick:point', 'ans:q:a']),
    { __salt: 'x' }).id, 'ans:q:a', 'ans still wins over rolepicks');
  eq(competent.pickTalkChoice(menu(['party_rolepick:scout', 'party_rolepick:point', 'teach']),
    { __salt: 'x' }).id, 'teach', 'teach still wins over rolepicks');
  eq(competent.pickTalkChoice(menu(['dlg:more', 'party_rolepick:scout', 'party_rolepick:point']),
    { __salt: 'x' }).id, 'dlg:more', 'non-rolepick fallthrough untouched');
  eq(competent.pickTalkChoice(menu(['recap', 'silence']), { __salt: 'x' }).id,
    'recap', 'filler menu untouched');
  eq(competent.pickTalkChoice(menu(['party_rolepick:healer', 'recap']),
    { __salt: 'x' }).id, 'party_rolepick:healer', 'single rolepick returned as-is');
  eq(competent.pickTalkChoice(menu(['party_rolepick:scout', 'party_rolepick:point']),
    { __salt: 'x', 'party_rolepick:scout': 1 }).id, 'party_rolepick:point',
    'seen role excluded, remaining role picked');
  eq(competent.pickTalkChoice([], { __salt: 'x' }), null, 'empty menu null');
  eq(competent.pickTalkChoice(null, null), null, 'null menu null');

  // ---- fake-Game sittings ----
  function fakeGame(pages) {
    const turns = [];
    let page = 0, ended = 0;
    return {
      turns,
      get ended() { return ended; },
      state: { scholar: { day: 10 } },
      talkTo() {}, endConvo() { ended++; },
      convoGet() { return { active: true, over: false }; },
      pendingLinkRaise() { return null; },
      convoChoices() { return pages[page]; },
      convoTurn(vid, id) {
        turns.push(id);
        if (id === 'menu:more') { page = (page + 1) % pages.length; return { navigation: true, choices: pages[page] }; }
        page = 0;
        return { ok: true };
      },
    };
  }
  process.env.ROLEPICK = '1';
  let g = fakeGame([menu(ROLE_MENU)]); let ctx = {};
  competent.holdConversation(g, ctx, 'v1');
  eq(g.turns.length, 5, 'treatment sitting takes five turns');
  eq(new Set(g.turns).size, 5, 'treatment sitting five distinct roles: ' + g.turns.join(','));
  eq(g.ended, 1, 'treatment sitting closes honestly');
  process.env.ROLEPICK = '0';
  g = fakeGame([menu(ROLE_MENU)]); ctx = {};
  competent.holdConversation(g, ctx, 'v1');
  eq(g.turns.join(','),
    'party_rolepick:scout,party_rolepick:talker,party_rolepick:carrier,party_rolepick:healer,party_rolepick:point',
    '=0 sitting exact old splice-order sequence');

  Math.random = realRandom;
  eq(draws, 0, 'rolepick path draws no RNG');

  // ---- analyzer census (rolepick primary) ----
  const { turnCensus } = require('./analyze-rolepick-b');
  const tc = turnCensus([{ secondlinkEvents: [
    { channel: 'talkOpen' },
    { channel: 'convoTurn', choiceId: 'party_rolepick:scout' },
    { channel: 'convoTurn', choiceId: 'party_rolepick:point' },
    { channel: 'convoTurn', choiceId: 'party_rolepick:point' },
    { channel: 'convoTurn', choiceId: 'recap' }],
    talkSummary: {} }]);
  eq(tc.rolepickTotal, 3, 'census rolepick total');
  eq(tc.rolepickDistinct, 2, 'census distinct roles');
  eq(tc.rolepickMaxShare, 0.6667, 'census max share');
  eq(tc.filler, 1, 'census filler');

  // ---- staged encounter-gear fixture, real verbs ----
  process.env.ROLEPICK = '1';
  process.env.TURNPICK = '0'; process.env.ENDFILLER = '0';
  process.env.SECONDLINK_CENSUS = '1';
  delete process.env.COMPETENT_TALK; delete process.env.RAISER_SEAT;
  const { loadGame, setupGame, quietLog } = require('./sim-harness');
  const driver = require('./rolepick-field-driver-b');
  const sysLines = [];
  const { Game, loadFails } = await loadGame({ seed: 7, mode: 'rolepick-b-unit', captureSysSay: sysLines });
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
  const ctxR = {};
  await quietLog(async () => { competent.holdConversation(Game, ctxR, raiser); });
  const evs = events.slice(before);
  const turnIds = evs.filter(e => e.channel === 'convoTurn').map(e => e.choiceId);
  console.log('raiser sitting turns (ROLEPICK=1): ' + turnIds.join(','));
  ok(turnIds.includes('link:accept'), 'policy picked link:accept in held sitting (raise not starved)');
  ok(evs.some(e => e.channel === 'acceptLinkRaise' && e.ret === 'ok'), 'acceptLinkRaise fired');
  ok(evs.some(e => e.channel === 'proposeLink' && e.targetId === ovB.id), 'second proposal fired');
  const other = roster.find(id => id !== raiser);
  const before2 = events.length; const ctxB = {};
  await quietLog(async () => { competent.holdConversation(Game, ctxB, other); });
  const turnIds2 = events.slice(before2).filter(e => e.channel === 'convoTurn').map(e => e.choiceId);
  console.log('ordinary sitting turns (ROLEPICK=1): ' + turnIds2.join(','));
  ok(turnIds2.length >= 1, 'ordinary sitting took turns');

  console.log('test-rolepick-b ' + n + '/' + n + ' pass');
})().catch(e => { console.error(e.stack); process.exitCode = 1; });
