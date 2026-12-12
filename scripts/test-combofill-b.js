// test-combofill-b.js — proof for sim-combofill-b
// (prereg evidence/2026-12-11/sim-combofill-b-prereg.md S2/S5).
// Combined TURNPICK=1 + ENDFILLER=1: ranked picker skips
// mid-sitting filler AND sitting ends when only filler remains;
// each lever alone leaves the other half (contrast controls);
// both =0 exact old; pending-raise guards hold; no RNG. Staged
// encounter-gear fixture (geared scholar WITH party — Steve
// 2026-11-13) through real verbs: combined sitting still answers
// a staged raise (link:accept), ordinary sitting takes no
// recap/silence. Real load via sim-harness (full src/js in
// index.html order minus DOM-only, seeded before eval,
// Game.save never stubbed).
// Run: node scripts/test-combofill-b.js
'use strict';
const assert = require('assert');
let n = 0;
const eq = (a, b, m) => { assert.strictEqual(a, b, m); n++; };
const ok = (c, m) => { assert(c, m); n++; };
const competent = require('./policies/competent');
const menu = ids => ids.map(id => ({ id }));

(async function () {
  // ---- gate semantics (both opt-in at build; prereg S1) ----
  delete process.env.TURNPICK; delete process.env.ENDFILLER;
  process.env.ACCEPTFLOOR = '0'; process.env.ACCEPTRATION = '0'; // pin combo substrate
  eq(competent.turnpickOn(), true, 'turnpickOn ON unset (default-ON flip, sim-acceptration-b GO)');
  eq(competent.endfillerOn(), true, 'endfillerOn ON unset (default-ON flip)');
  process.env.TURNPICK = '1'; process.env.ENDFILLER = '1';
  eq(competent.turnpickOn(), true, 'turnpick on at =1');
  eq(competent.endfillerOn(), true, 'endfiller on at =1');
  process.env.TURNPICK = '0'; process.env.ENDFILLER = '0';
  eq(competent.turnpickOn(), false, 'turnpick off at =0 (exact old)');
  eq(competent.endfillerOn(), false, 'endfiller off at =0 (exact old)');

  // ---- fake-Game sittings ----
  function fakeGame(pages, pending, opts) {
    const turns = [];
    let page = 0, ended = 0;
    return {
      turns,
      get ended() { return ended; },
      state: { scholar: { day: 10 } },
      talkTo() {}, endConvo() { ended++; },
      convoGet() { return { active: true, over: false }; },
      pendingLinkRaise() {
        if (opts && opts.pendingThrows) throw new Error('pending boom');
        return pending;
      },
      convoChoices() { return pages[page]; },
      convoTurn(vid, id) {
        turns.push(id);
        if (id === 'menu:more') { page = (page + 1) % pages.length; return { navigation: true, choices: pages[page] }; }
        page = 0;
        return { ok: true };
      },
    };
  }
  const MIXED = () => [menu(['recap', 'silence', 'dlg:more', 'dlg:react', 'leave'])];
  let draws = 0; const realRandom = Math.random;
  Math.random = function () { draws++; return realRandom(); };

  // COMBINED: filler listed first, substance behind it, filler tail.
  // Ranking skips mid-sitting recap/silence; end-on-filler cuts tail.
  process.env.TURNPICK = '1'; process.env.ENDFILLER = '1';
  let g = fakeGame(MIXED(), null); let ctx = {};
  competent.holdConversation(g, ctx, 'v1');
  eq(g.turns.slice().sort().join(','), 'dlg:more,dlg:react',
    'combined: only substantive turns, no recap/silence mid-sitting or tail');
  eq(ctx.endfillerEnds, 1, 'combined: ends on filler-only remainder');
  eq(g.ended, 1, 'combined: endConvo(left) closes honestly');

  // Contrast TURNPICK alone: skips mid-sitting filler, tail remains.
  process.env.ENDFILLER = '0';
  g = fakeGame(MIXED(), null); ctx = {};
  competent.holdConversation(g, ctx, 'v1');
  eq(g.turns.length, 4, 'turnpick alone: 2 substantive + recap/silence tail');
  ok(g.turns.includes('recap') && g.turns.includes('silence'),
    'turnpick alone: filler tail taken (endfiller half missing)');
  eq(ctx.endfillerEnds || 0, 0, 'turnpick alone: zero ends');

  // Contrast ENDFILLER alone: mid-sitting live[0] filler taken first.
  process.env.TURNPICK = '0'; process.env.ENDFILLER = '1';
  g = fakeGame(MIXED(), null); ctx = {};
  competent.holdConversation(g, ctx, 'v1');
  eq(g.turns[0], 'recap', 'endfiller alone: mid-sitting recap fallthrough taken');
  eq(g.turns.length, 4, 'endfiller alone: filler before substance, all 4 turns');

  // BOTH =0 exact old (broken control): live[0] order, no ends.
  process.env.TURNPICK = '0'; process.env.ENDFILLER = '0';
  g = fakeGame(MIXED(), null); ctx = {};
  competent.holdConversation(g, ctx, 'v1');
  eq(g.turns.join(','), 'recap,silence,dlg:more,dlg:react',
    'both =0: exact old live[0] sitting');
  eq(ctx.endfillerEnds || 0, 0, 'both =0: zero ends');
  eq(ctx.turnpickShortcut || 0, 0, 'both =0: zero shortcuts');

  // Combined filler-only opening: ends at zero turns.
  process.env.TURNPICK = '1'; process.env.ENDFILLER = '1';
  g = fakeGame([menu(['recap', 'silence', 'leave'])], null); ctx = {};
  competent.holdConversation(g, ctx, 'v1');
  eq(g.turns.length, 0, 'combined filler-only: zero turns taken');
  eq(ctx.endfillerEnds, 1, 'combined filler-only: end counted');

  // Combined pending raise + filler-only: NEVER end early.
  g = fakeGame([menu(['recap', 'silence', 'leave'])], { villageId: 'ovB' }); ctx = {};
  competent.holdConversation(g, ctx, 'v1');
  eq(g.turns.join(','), 'recap,silence', 'combined pending raise: old turns run');
  eq(ctx.endfillerEnds || 0, 0, 'combined pending raise: zero ends');
  ok((ctx.endfillerGuarded || 0) >= 1, 'combined pending raise: guard counted');

  // Combined pending raise + link:accept behind a page: full paging,
  // raise answered, not ended/shortcut past.
  g = fakeGame([menu(['ask', 'menu:more']), menu(['link:accept', 'recap', 'menu:more'])],
    { villageId: 'ovB' }); ctx = {};
  competent.holdConversation(g, ctx, 'v1');
  ok(g.turns.includes('menu:more'), 'combined pending raise: full paging runs');
  ok(g.turns.includes('link:accept'), 'combined pending raise: link:accept taken');
  eq(ctx.endfillerEnds || 0, 0, 'combined pending raise with accept: zero ends');

  // Combined substantive behind menu:more is NOT cut.
  g = fakeGame([menu(['recap', 'silence', 'menu:more']), menu(['teach', 'leave', 'menu:more'])], null); ctx = {};
  competent.holdConversation(g, ctx, 'v1');
  ok(g.turns.includes('teach'), 'combined: hidden substantive teach taken through paging');
  ok(!g.turns.includes('recap') && !g.turns.includes('silence'),
    'combined: no filler around hidden substantive');

  Math.random = realRandom;
  eq(draws, 0, 'combined path draws no RNG');

  // ---- analyzer census ----
  const { turnCensus } = require('./analyze-combofill-b');
  const tc = turnCensus([{ secondlinkEvents: [
    { channel: 'talkOpen' },
    { channel: 'convoTurn', choiceId: 'recap' }, { channel: 'convoTurn', choiceId: 'silence' },
    { channel: 'convoTurn', choiceId: 'menu:more' }, { channel: 'convoTurn', choiceId: 'dlg:more' },
    { channel: 'convoTurn', choiceId: 'party_rolepick:scout' }],
    talkSummary: { endfillerEnds: 4, endfillerGuarded: 1 } }]);
  eq(tc.total, 5, 'census total'); eq(tc.filler, 3, 'census filler');
  eq(tc.recapSilence, 2, 'census recap+silence');
  eq(tc.rolepickTotal, 1, 'census rolepick'); eq(tc.rolepickScoutShare, 1, 'census scout share');
  eq(tc.sittings, 1, 'census sittings'); eq(tc.endfillerEnds, 4, 'census ends');

  // ---- staged encounter-gear fixture, real verbs ----
  process.env.TURNPICK = '1'; process.env.ENDFILLER = '1';
  process.env.SECONDLINK_CENSUS = '1';
  delete process.env.COMPETENT_TALK; delete process.env.RAISER_SEAT;
  const { loadGame, setupGame, quietLog } = require('./sim-harness');
  const driver = require('./combofill-field-driver-b');
  const sysLines = [];
  const { Game, loadFails } = await loadGame({ seed: 7, mode: 'combofill-b-unit', captureSysSay: sysLines });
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
  ok(Game.pendingLinkRaise && Game.pendingLinkRaise(raiser), 'pending raise visible to guards');
  const before = events.length;
  const ctxR = {};
  await quietLog(async () => { competent.holdConversation(Game, ctxR, raiser); });
  const evs = events.slice(before);
  const turnIds = evs.filter(e => e.channel === 'convoTurn').map(e => e.choiceId);
  console.log('raiser sitting turns (combined): ' + turnIds.join(',') +
    ' ends=' + (ctxR.endfillerEnds || 0) + ' guarded=' + (ctxR.endfillerGuarded || 0));
  ok(turnIds.includes('link:accept'), 'combined policy picked link:accept (raise not starved)');
  ok(evs.some(e => e.channel === 'acceptLinkRaise' && e.ret === 'ok'), 'acceptLinkRaise fired');
  ok(evs.some(e => e.channel === 'proposeLink' && e.targetId === ovB.id), 'second proposal fired');
  // Ordinary sitting with a non-raiser under combined levers:
  // substantive turns, no recap/silence filler.
  const other = roster.find(id => id !== raiser);
  const before2 = events.length; const ctxB = {};
  await quietLog(async () => { competent.holdConversation(Game, ctxB, other); });
  const turnIds2 = events.slice(before2).filter(e => e.channel === 'convoTurn').map(e => e.choiceId);
  console.log('ordinary sitting turns (combined): ' + turnIds2.join(',') +
    ' ends=' + (ctxB.endfillerEnds || 0));
  ok(turnIds2.length >= 1, 'ordinary sitting took turns');
  ok(!turnIds2.includes('recap') && !turnIds2.includes('silence'),
    'ordinary combined sitting: no recap/silence filler');

  console.log('test-combofill-b ' + n + '/' + n + ' pass');
})().catch(e => { console.error(e.stack); process.exitCode = 1; });
