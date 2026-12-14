// test-turnpick-b.js — proof for sim-turnpick-b
// (prereg evidence/2026-12-11/sim-turnpick-b-prereg.md S3/S6).
// Gate semantics, control identity (TURNPICK=0 = exact old picker),
// treatment ranking/rotation (no RNG), paging shortcut + pending-raise
// full-paging guard on a fake Game, and staged encounter-gear fixture
// (geared scholar WITH party — Steve 2026-11-13) through real verbs:
// holdConversation answers a staged raise (link:accept picked by the
// policy itself). Real load via sim-harness (full src/js in index.html
// order minus DOM-only, seeded before eval, Game.save never stubbed).
// Run: node scripts/test-turnpick-b.js
'use strict';
const assert = require('assert');
let n = 0;
const eq = (a, b, m) => { assert.strictEqual(a, b, m); n++; };
const ok = (c, m) => { assert(c, m); n++; };
const competent = require('./policies/competent');
const pick = (ids, seen) => {
  const c = competent.pickTalkChoice(ids.map(id => ({ id })), seen || {});
  return c && c.id;
};

(async function () {
  // ---- gate semantics ----
  delete process.env.TURNPICK; process.env.ACCEPTFLOOR = '0'; process.env.ACCEPTRATION = '0';
  eq(competent.turnpickOn(), true, 'turnpickOn ON unset (default-ON flip, sim-acceptration-b GO)');
  process.env.TURNPICK = '1'; eq(competent.turnpickOn(), true, 'on at =1');
  process.env.TURNPICK = 'yes'; eq(competent.turnpickOn(), true, 'on at =yes (only =0 opts out)');
  process.env.TURNPICK = '0'; eq(competent.turnpickOn(), false, 'off at =0 (exact old)');

  // ---- control identity: =0 exact old ans>teach>gq>ask>live[0] ----
  eq(pick(['recap', 'silence', 'dlg:more']), 'recap', 'old: live[0] fallthrough');
  eq(pick(['recap', 'ask', 'teach']), 'teach', 'old: teach before ask');
  eq(pick(['teach', 'ans:q:a']), 'ans:q:a', 'old: ans first');
  eq(pick(['recap', 'gq:yn:yes']), 'gq:yn:yes', 'old: gq before fallthrough');
  eq(pick(['recap', 'ask']), 'ask', 'old: ask before fallthrough');
  eq(pick(['menu:more', 'leave', 'recap']), 'recap', 'old: structural excluded');
  eq(pick(['recap'], { recap: 1 }), null, 'old: seen excluded, empty -> null');

  // ---- treatment ranking ----
  process.env.TURNPICK = '1';
  eq(pick(['ans:q:a', 'link:accept']), 'link:accept', 'raise answer top, never rotated away');
  eq(pick(['teach', 'ans:q:a']), 'ans:q:a', 'answer their question');
  ok(pick(['recap', 'silence', 'dlg:more', 'party_role']) === 'dlg:more',
    'substantive thread over recap/silence/party_role');
  ok(['recap', 'silence'].includes(pick(['silence', 'recap'])), 'filler only when nothing substantive');
  ok(pick(['betrayal:accept', 'dlg:react']) === 'dlg:react', 'consequential accept not fallthrough');
  ok(pick(['party_rolepick:scout', 'agency:ask_field']) === 'agency:ask_field', 'rolepick demoted');
  eq(pick(['recap', 'dlg:more'], { 'dlg:more': 1 }), 'recap', 'no-repeat per sitting kept');
  eq(pick(['menu:more', 'leave']), null, 'structural-only -> null');
  // rotation: deterministic per salt, varies across salts, no RNG
  const menu = ['dlg:more', 'dlg:react', 'agency:ask_field', 'ask:lately'];
  let draws = 0; const realRandom = Math.random;
  Math.random = function () { draws++; return realRandom(); };
  const picks = new Set();
  for (let i = 0; i < 40; i++) picks.add(pick(menu, { __salt: 'v@' + i + '#1' }));
  const again = pick(menu, { __salt: 'v@3#1' });
  Math.random = realRandom;
  eq(draws, 0, 'picker draws no RNG');
  ok(picks.size >= 3, 'rotation varies across sittings: ' + [...picks].join(','));
  eq(again, pick(menu, { __salt: 'v@3#1' }), 'rotation deterministic per salt');
  ok(competent.talkChoiceScore('link:accept') > competent.talkChoiceScore('ans:x') &&
     competent.talkChoiceScore('ans:x') > competent.talkChoiceScore('dlg:more') &&
     competent.talkChoiceScore('dlg:more') > competent.talkChoiceScore('recap') &&
     competent.talkChoiceScore('recap') > competent.talkChoiceScore('silence'),
     'score order link>ans>substantive>recap>silence');

  // ---- paging shortcut + pending-raise guard (fake Game) ----
  function fakeGame(pending) {
    const turns = [];
    let page = 0;
    const pages = [
      [{ id: 'recap' }, { id: 'ask' }, { id: 'menu:more' }],
      [{ id: 'link:accept' }, { id: 'silence' }],
    ];
    return {
      turns,
      state: { scholar: { day: 10 } },
      talkTo() {}, endConvo() {},
      convoGet() { return { active: turns.length < 1, over: false }; },
      pendingLinkRaise() { return pending; },
      convoChoices() { return pages[page]; },
      convoTurn(vid, id) {
        turns.push(id);
        if (id === 'menu:more') { page = 1; return { navigation: true, choices: pages[1] }; }
        return { ok: true };
      },
    };
  }
  let g = fakeGame(null); const ctx1 = {};
  competent.holdConversation(g, ctx1, 'v1');
  eq(g.turns[0], 'ask', 'shortcut: strong page-1 pick taken, no menu paging');
  ok(!g.turns.includes('menu:more'), 'shortcut: zero menu:more turns');
  eq(ctx1.turnpickShortcut, 1, 'shortcut counted');
  g = fakeGame({ villageId: 'ovB' }); const ctx2 = {};
  competent.holdConversation(g, ctx2, 'v1');
  ok(g.turns.includes('menu:more'), 'pending raise: full paging runs (link:accept not hidden)');
  ok(g.turns.includes('link:accept'), 'pending raise: link:accept picked through paging');
  // broken control: TURNPICK=0 pages exactly as old even with strong page 1
  process.env.TURNPICK = '0';
  g = fakeGame(null); const ctx3 = {};
  competent.holdConversation(g, ctx3, 'v1');
  ok(g.turns.includes('menu:more'), 'TURNPICK=0: exact old paging');
  eq(ctx3.turnpickShortcut || 0, 0, 'TURNPICK=0: no shortcut');
  process.env.TURNPICK = '1'; // staged fixture runs treatment opt-in

  // ---- analyzer turn census ----
  const { turnCensus } = require('./analyze-turnpick-b');
  const tc = turnCensus([{ secondlinkEvents: [
    { channel: 'convoTurn', choiceId: 'recap' }, { channel: 'convoTurn', choiceId: 'dlg:more' },
    { channel: 'convoTurn', choiceId: 'dlg:more' }, { channel: 'talkOpen' }] }]);
  eq(tc.total, 3, 'census total'); eq(tc.filler, 1, 'census filler');
  eq(tc.distinct, 2, 'census distinct'); ok(tc.entropyBits > 0.9, 'census entropy');

  // ---- staged encounter-gear fixture, real verbs ----
  process.env.SECONDLINK_CENSUS = '1';
  delete process.env.COMPETENT_TALK; delete process.env.RAISER_SEAT;
  const { loadGame, setupGame, quietLog } = require('./sim-harness');
  const driver = require('./turnpick-field-driver-b');
  const sysLines = [];
  const { Game, loadFails } = await loadGame({ seed: 7, mode: 'turnpick-b-unit', captureSysSay: sysLines });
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
  // The policy itself holds the sitting and must answer the raise.
  const before = events.length;
  const ctx = {};
  await quietLog(async () => { competent.holdConversation(Game, ctx, raiser); });
  const evs = events.slice(before);
  const turnIds = evs.filter(e => e.channel === 'convoTurn').map(e => e.choiceId);
  console.log('raiser sitting turns: ' + turnIds.join(','));
  ok(turnIds.includes('link:accept'), 'policy picked link:accept in held sitting (raise not starved)');
  ok(evs.some(e => e.channel === 'acceptLinkRaise' && e.ret === 'ok'), 'acceptLinkRaise fired');
  ok(evs.some(e => e.channel === 'proposeLink' && e.targetId === ovB.id), 'second proposal fired');
  // Ordinary sitting with a non-raiser: substantive turns happen.
  const other = roster.find(id => id !== raiser);
  const before2 = events.length; const ctxB = {};
  await quietLog(async () => { competent.holdConversation(Game, ctxB, other); });
  const turnIds2 = events.slice(before2).filter(e => e.channel === 'convoTurn').map(e => e.choiceId);
  console.log('ordinary sitting turns: ' + turnIds2.join(','));
  ok(turnIds2.length >= 1, 'ordinary sitting took turns');

  console.log('test-turnpick-b ' + n + '/' + n + ' pass');
})().catch(e => { console.error(e.stack); process.exitCode = 1; });
