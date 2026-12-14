// test-endfiller-b.js — proof for sim-endfiller-b
// (prereg evidence/2026-12-11/sim-endfiller-b-prereg.md S3/S6).
// Gate semantics, filler-only truth table, fake-Game sittings
// (filler-only ends with zero filler turns; substantive behind
// menu:more does NOT end; pending-raise filler-only does NOT end
// early; unset/=0 exact old; pending-check error fails open; no
// RNG), and staged encounter-gear fixture (geared scholar WITH
// party — Steve 2026-11-13) through real verbs: ENDFILLER=1
// holdConversation still answers a staged raise (link:accept).
// Real load via sim-harness (full src/js in index.html order minus
// DOM-only, seeded before eval, Game.save never stubbed).
// Run: node scripts/test-endfiller-b.js
'use strict';
const assert = require('assert');
let n = 0;
const eq = (a, b, m) => { assert.strictEqual(a, b, m); n++; };
const ok = (c, m) => { assert(c, m); n++; };
const competent = require('./policies/competent');
const menu = ids => ids.map(id => ({ id }));

(async function () {
  // ---- gate semantics (opt-in at build; prereg S1) ----
  delete process.env.ENDFILLER; process.env.TURNPICK = '0';
  process.env.ACCEPTFLOOR = '0'; process.env.ACCEPTRATION = '0';
  eq(competent.endfillerOn(), true, 'endfillerOn ON unset (default-ON flip, sim-acceptration-b GO)');
  process.env.ENDFILLER = '1'; eq(competent.endfillerOn(), true, 'on at =1');
  process.env.ENDFILLER = 'yes'; eq(competent.endfillerOn(), true, 'on at =yes (only =0 opts out)');
  process.env.ENDFILLER = '0'; eq(competent.endfillerOn(), false, 'off at =0 (exact old)');

  // ---- filler truth table ----
  ok(competent.isFillerTalkChoice('recap'), 'recap is filler');
  ok(competent.isFillerTalkChoice('silence'), 'silence is filler');
  ok(!competent.isFillerTalkChoice('nv:gesture'), 'nv gesture is NOT filler (nonverbal conversation)');
  ok(!competent.isFillerTalkChoice('dlg:more'), 'dlg:more substantive');
  ok(!competent.isFillerTalkChoice('link:accept'), 'link:accept substantive');
  ok(!competent.isFillerTalkChoice('menu:more'), 'menu:more structural, not filler class');
  ok(competent.fillerOnlyMenu(menu(['recap', 'silence', 'leave']), {}), 'recap+silence+leave filler-only');
  ok(competent.fillerOnlyMenu(menu(['recap', 'menu:more']), {}), 'recap+menu:more filler-only (structural excluded)');
  ok(!competent.fillerOnlyMenu(menu(['recap', 'dlg:more']), {}), 'substantive present -> not filler-only');
  ok(!competent.fillerOnlyMenu(menu(['recap', 'nv:gesture']), {}), 'nv present -> not filler-only');
  ok(!competent.fillerOnlyMenu(menu(['leave', 'menu:more']), {}), 'structural-only -> not filler-only (no live choice)');
  ok(!competent.fillerOnlyMenu([], {}), 'empty -> not filler-only');
  ok(competent.fillerOnlyMenu(menu(['dlg:more', 'recap']), { 'dlg:more': 1 }),
    'seen substantive spent, recap remains -> filler-only');
  ok(!competent.fillerOnlyMenu(menu(['recap', 'silence']), { recap: 1, silence: 1 }),
    'all filler seen -> nothing live -> not filler-only');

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
        page = 0; // engine rebuilds the menu at page one after a real turn
        return { ok: true };
      },
    };
  }
  let draws = 0; const realRandom = Math.random;
  Math.random = function () { draws++; return realRandom(); };

  process.env.ENDFILLER = '1';
  // filler-only opening menu: ends at zero turns, no filler taken
  let g = fakeGame([menu(['recap', 'silence', 'leave'])], null);
  let ctx = {};
  competent.holdConversation(g, ctx, 'v1');
  eq(g.turns.length, 0, 'filler-only: zero turns taken');
  eq(ctx.endfillerEnds, 1, 'filler-only: end counted');
  eq(g.ended, 1, 'filler-only: endConvo(left) still closes honestly');
  // substantive first, then filler tail: take substance, leave tail
  g = fakeGame([menu(['dlg:more', 'recap', 'silence'])], null); ctx = {};
  competent.holdConversation(g, ctx, 'v1');
  eq(g.turns.join(','), 'dlg:more', 'substantive taken, filler tail left');
  eq(ctx.endfillerEnds, 1, 'tail end counted');
  // substantive hidden behind menu:more is NOT cut
  g = fakeGame([menu(['recap', 'silence', 'menu:more']), menu(['teach', 'leave', 'menu:more'])], null); ctx = {};
  competent.holdConversation(g, ctx, 'v1');
  ok(g.turns.includes('teach'), 'hidden substantive teach taken through paging');
  ok(!g.turns.includes('recap') && !g.turns.includes('silence'), 'no filler turn taken around hidden substantive');
  eq(ctx.endfillerEnds, 1, 'ends only after teach spent and filler-only remains');
  // pending raise + filler-only menu: NEVER end early (guard)
  g = fakeGame([menu(['recap', 'silence', 'leave'])], { villageId: 'ovB' }); ctx = {};
  competent.holdConversation(g, ctx, 'v1');
  eq(g.turns.join(','), 'recap,silence', 'pending raise: old filler turns run, sitting not ended');
  eq(ctx.endfillerEnds || 0, 0, 'pending raise: zero ends');
  ok((ctx.endfillerGuarded || 0) >= 1, 'pending raise: guard counted');
  // pending raise + link:accept behind a page: answered, not ended
  g = fakeGame([menu(['link:accept', 'menu:more']), menu(['recap', 'silence', 'menu:more'])],
    { villageId: 'ovB' }); ctx = {};
  competent.holdConversation(g, ctx, 'v1');
  ok(g.turns.includes('link:accept'), 'pending raise: link:accept taken');
  eq(ctx.endfillerEnds || 0, 0, 'pending raise with accept offered: zero ends');
  // pending check throws: fail open to old sitting
  g = fakeGame([menu(['recap', 'silence'])], null, { pendingThrows: true }); ctx = {};
  competent.holdConversation(g, ctx, 'v1');
  eq(g.turns.join(','), 'recap,silence', 'pending error: fail-open old turns');
  eq(ctx.endfillerEnds || 0, 0, 'pending error: zero ends');
  // nv gesture sitting: gesture taken, recap tail left
  g = fakeGame([menu(['nv:gesture', 'recap'])], null); ctx = {};
  competent.holdConversation(g, ctx, 'v1');
  eq(g.turns.join(','), 'nv:gesture', 'nv gesture taken (not filler), recap tail left');

  // exact old at =0 and unset (broken controls)
  process.env.ENDFILLER = '0';
  g = fakeGame([menu(['recap', 'silence', 'leave'])], null); ctx = {};
  competent.holdConversation(g, ctx, 'v1');
  eq(g.turns.join(','), 'recap,silence', 'ENDFILLER=0: exact old filler turns');
  eq(ctx.endfillerEnds || 0, 0, 'ENDFILLER=0: zero ends');
  delete process.env.ENDFILLER;
  g = fakeGame([menu(['recap', 'silence', 'leave'])], null); ctx = {};
  competent.holdConversation(g, ctx, 'v1');
  eq(g.turns.join(','), '', 'ENDFILLER unset: default-ON ends filler sitting');
  eq(ctx.endfillerEnds || 0, 1, 'ENDFILLER unset: one end (default-ON)');

  Math.random = realRandom;
  eq(draws, 0, 'endfiller path draws no RNG');

  // ---- analyzer census (filler + rolepick) ----
  const { turnCensus } = require('./analyze-endfiller-b');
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
  process.env.ENDFILLER = '1';
  process.env.TURNPICK = '0'; // pin predecessor substrate
  process.env.SECONDLINK_CENSUS = '1';
  delete process.env.COMPETENT_TALK; delete process.env.RAISER_SEAT;
  const { loadGame, setupGame, quietLog } = require('./sim-harness');
  const driver = require('./endfiller-field-driver-b');
  const sysLines = [];
  const { Game, loadFails } = await loadGame({ seed: 7, mode: 'endfiller-b-unit', captureSysSay: sysLines });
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
  ok(Game.pendingLinkRaise && Game.pendingLinkRaise(raiser), 'pending raise visible to guard');
  // ENDFILLER=1 sitting with the raiser must NOT end early.
  const before = events.length;
  const ctxR = {};
  await quietLog(async () => { competent.holdConversation(Game, ctxR, raiser); });
  const evs = events.slice(before);
  const turnIds = evs.filter(e => e.channel === 'convoTurn').map(e => e.choiceId);
  console.log('raiser sitting turns (ENDFILLER=1): ' + turnIds.join(',') +
    ' ends=' + (ctxR.endfillerEnds || 0) + ' guarded=' + (ctxR.endfillerGuarded || 0));
  ok(turnIds.includes('link:accept'), 'policy picked link:accept in held sitting (raise not starved)');
  ok(evs.some(e => e.channel === 'acceptLinkRaise' && e.ret === 'ok'), 'acceptLinkRaise fired');
  ok(evs.some(e => e.channel === 'proposeLink' && e.targetId === ovB.id), 'second proposal fired');
  // Ordinary sitting with a non-raiser under ENDFILLER=1.
  const other = roster.find(id => id !== raiser);
  const before2 = events.length; const ctxB = {};
  await quietLog(async () => { competent.holdConversation(Game, ctxB, other); });
  const turnIds2 = events.slice(before2).filter(e => e.channel === 'convoTurn').map(e => e.choiceId);
  console.log('ordinary sitting turns (ENDFILLER=1): ' + turnIds2.join(',') +
    ' ends=' + (ctxB.endfillerEnds || 0));
  ok(turnIds2.length >= 1, 'ordinary sitting took turns');

  console.log('test-endfiller-b ' + n + '/' + n + ' pass');
})().catch(e => { console.error(e.stack); process.exitCode = 1; });
