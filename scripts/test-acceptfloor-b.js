// test-acceptfloor-b.js — proof for sim-acceptfloor-b
// (prereg evidence/2026-12-12/sim-acceptfloor-b-prereg.md S2/S7).
// ACCEPTFLOOR=1 on TURNPICK=1+ENDFILLER=1: consequential accepts
// (dlg:commit/betrayal:accept/secret:promise) sometimes promoted
// over decline/deflect/engage picks (commit/promise 1/3 of
// sittings, betrayal 1/4), sometimes declined — neither 100%.
// =0/unset exact combo picker (zero accepts on same menus: env
// contrast = failure on old behavior); TURNPICK=0+ACCEPTFLOOR=1
// exact old; ans/link:accept/teach never displaced; trade_yes
// never promoted (price-bearing, excluded by prereg); no RNG.
// Staged encounter-gear fixture (geared scholar WITH party —
// Steve 2026-11-13) through real verbs: pending raise still
// answered under all three levers; staged-menu sittings show a
// commit and a promise actually taken. Real load via sim-harness
// (full src/js in index.html order minus DOM-only, seeded before
// eval, Game.save never stubbed).
// Run: node scripts/test-acceptfloor-b.js
'use strict';
const assert = require('assert');
let n = 0;
const eq = (a, b, m) => { assert.strictEqual(a, b, m); n++; };
const ok = (c, m) => { assert(c, m); n++; };
const competent = require('./policies/competent');
const menu = ids => ids.map(id => ({ id }));

(async function () {
  // ---- gate semantics (opt-in at build; prereg S2) ----
  delete process.env.TURNPICK; delete process.env.ENDFILLER; delete process.env.ACCEPTFLOOR;
  process.env.ACCEPTRATION = '0'; // pin predecessor substrate (ration default-ON since sim-acceptration-b GO)
  eq(competent.acceptfloorOn(), true, 'acceptfloorOn ON unset (default-ON flip, sim-acceptration-b GO)');
  process.env.ACCEPTFLOOR = '1';
  eq(competent.acceptfloorOn(), true, 'acceptfloor on at =1');
  process.env.ACCEPTFLOOR = '0';
  eq(competent.acceptfloorOn(), false, 'acceptfloor off at =0 (exact combo)');
  ok(competent.isConsequentialAccept('dlg:commit'), 'commit eligible');
  ok(competent.isConsequentialAccept('betrayal:accept'), 'betrayal eligible');
  ok(competent.isConsequentialAccept('secret:promise'), 'promise eligible');
  ok(!competent.isConsequentialAccept('trade_yes'), 'trade_yes excluded (price-bearing)');
  ok(!competent.isConsequentialAccept('hawker_yes'), 'hawker_yes excluded (price-bearing)');

  process.env.TURNPICK = '1'; process.env.ENDFILLER = '1';
  let draws = 0; const realRandom = Math.random;
  Math.random = function () { draws++; return realRandom(); };

  // ---- sometimes / sometimes across salts, per kind ----
  const PAIRS = [
    ['dlg:commit', 'dlg:cant', 0.20, 0.47],
    ['secret:promise', 'secret:deflect', 0.20, 0.47],
    ['betrayal:accept', 'betrayal:decline', 0.13, 0.37],
  ];
  process.env.ACCEPTFLOOR = '1';
  for (const [accept, decline, lo, hi] of PAIRS) {
    let taken = 0; const N = 300;
    for (let i = 0; i < N; i++) {
      const pick = competent.pickTalkChoice(menu([decline, accept]),
        { __salt: 'v' + i + '@' + (i % 90) + '#' + i });
      if (pick.id === accept) taken++;
      else eq(pick.id, decline, accept + ' menu: non-accept pick is the decline');
    }
    const frac = taken / N;
    console.log(accept + ' promoted ' + taken + '/' + N + ' = ' + frac.toFixed(3));
    ok(taken > 0 && taken < N, accept + ': sometimes, never always/never');
    ok(frac >= lo && frac <= hi, accept + ' fraction near frozen rate (' + frac.toFixed(3) + ')');
  }
  // Engage-tier base pick (dlg:more, 60) also sometimes yields.
  let commitOverMore = 0;
  for (let i = 0; i < 300; i++) {
    const pick = competent.pickTalkChoice(menu(['dlg:more', 'dlg:commit', 'dlg:cant']),
      { __salt: 'w' + i + '@' + (i % 90) + '#' + i });
    if (pick.id === 'dlg:commit') commitOverMore++;
  }
  ok(commitOverMore > 0 && commitOverMore < 300,
    'commit sometimes over engage tier (' + commitOverMore + '/300)');

  // ---- env contrast: =0 zero accepts on identical menus ----
  process.env.ACCEPTFLOOR = '0';
  for (const [accept, decline] of PAIRS) {
    let taken = 0;
    for (let i = 0; i < 300; i++) {
      const pick = competent.pickTalkChoice(menu([decline, accept]),
        { __salt: 'v' + i + '@' + (i % 90) + '#' + i });
      if (pick.id === accept) taken++;
    }
    eq(taken, 0, accept + ': ACCEPTFLOOR=0 exact combo, zero accepts (old behavior)');
  }
  // TURNPICK=0 + ACCEPTFLOOR=1: exact old picker (live[0] fallthrough).
  process.env.TURNPICK = '0'; process.env.ACCEPTFLOOR = '1';
  eq(competent.pickTalkChoice(menu(['betrayal:decline', 'betrayal:accept']), { __salt: 'v1@1#1' }).id,
    'betrayal:decline', 'TURNPICK=0: floor inert, exact old');
  process.env.TURNPICK = '1';

  // ---- never displaced: ans / link:accept / teach / ask ----
  for (const strong of ['ans:q_origin:a_tell', 'link:accept', 'teach', 'ask', 'dlg:comfort']) {
    for (let i = 0; i < 60; i++) {
      const pick = competent.pickTalkChoice(menu([strong, 'dlg:commit', 'betrayal:accept']),
        { __salt: 's' + i + '@' + i + '#' + i });
      eq(pick.id, strong, strong + ' never displaced by accept floor');
    }
  }
  // trade_yes never promoted over trade_no.
  let tradeTaken = 0;
  for (let i = 0; i < 300; i++) {
    const pick = competent.pickTalkChoice(menu(['trade_no', 'trade_yes']),
      { __salt: 't' + i + '@' + (i % 90) + '#' + i });
    if (pick.id === 'trade_yes') tradeTaken++;
  }
  eq(tradeTaken, 0, 'trade_yes never promoted (excluded by prereg)');
  // Seen accept is not re-promoted (no repeats within sitting).
  for (let i = 0; i < 60; i++) {
    const pick = competent.pickTalkChoice(menu(['dlg:cant', 'dlg:commit']),
      { __salt: 'v' + i + '@1#1', 'dlg:commit': 1 });
    eq(pick.id, 'dlg:cant', 'seen commit not re-taken');
  }

  // ---- fake-Game sittings: commit + promise actually taken ----
  function fakeGame(pages, pending) {
    const turns = []; let page = 0, ended = 0;
    return {
      turns, get ended() { return ended; },
      state: { scholar: { day: 10 } },
      talkTo() {}, endConvo() { ended++; },
      convoGet() { return { active: true, over: false }; },
      pendingLinkRaise() { return pending; },
      convoChoices() { return pages[page]; },
      convoTurn(vid, id) {
        turns.push(id);
        if (id === 'menu:more') { page = (page + 1) % pages.length; return { navigation: true, choices: pages[page] }; }
        page = 0; return { ok: true };
      },
    };
  }
  // Find a vid whose sitting salt promotes commit (deterministic scan
  // through the public picker, day 10 sitting #1 as holdConversation stamps).
  function vidFor(accept, decline) {
    for (let i = 0; i < 500; i++) {
      const vid = 'v' + i;
      const pick = competent.pickTalkChoice(menu([decline, accept]),
        { __salt: vid + '@10#1' });
      if (pick.id === accept) return vid;
    }
    return null;
  }
  process.env.ACCEPTFLOOR = '1';
  let g = fakeGame([menu(['dlg:more', 'dlg:cant', 'dlg:commit', 'leave'])], null);
  let ctx = {};
  competent.holdConversation(g, ctx, vidFor('dlg:commit', 'dlg:cant'));
  ok(g.turns.includes('dlg:commit'), 'sitting: dlg:commit actually taken (' + g.turns.join(',') + ')');
  g = fakeGame([menu(['secret:deflect', 'secret:comfort', 'secret:promise', 'leave'])], null);
  ctx = {};
  competent.holdConversation(g, ctx, vidFor('secret:promise', 'secret:deflect'));
  ok(g.turns.includes('secret:promise'), 'sitting: secret:promise actually taken (' + g.turns.join(',') + ')');
  // Same commit menu, floor off: commit never taken.
  process.env.ACCEPTFLOOR = '0';
  g = fakeGame([menu(['dlg:more', 'dlg:cant', 'dlg:commit', 'leave'])], null);
  ctx = {};
  competent.holdConversation(g, ctx, vidFor('dlg:commit', 'dlg:cant') || 'v1');
  // Static fake menu exhausts to commit eventually; the floor's
  // contrast is order: floor=0 deflects (more/cant) first, floor=1
  // commits on turn one. Real menus close the want after cant,
  // which is how corpus commit reached exactly 0.
  ok(g.turns[0] !== 'dlg:commit' && g.turns.indexOf('dlg:cant') < g.turns.indexOf('dlg:commit'),
    'sitting floor=0: deflects before commit (' + g.turns.join(',') + ')');
  process.env.ACCEPTFLOOR = '1';

  Math.random = realRandom;
  eq(draws, 0, 'acceptfloor path draws no RNG');

  // ---- analyzer census + rarefied ----
  const { turnCensus, rarefiedDistinct } = require('./analyze-acceptfloor-b');
  const tc = turnCensus([{ secondlinkEvents: [
    { channel: 'talkOpen' },
    { channel: 'convoTurn', choiceId: 'dlg:commit' },
    { channel: 'convoTurn', choiceId: 'betrayal:accept' },
    { channel: 'convoTurn', choiceId: 'secret:promise' },
    { channel: 'convoTurn', choiceId: 'betrayal:decline' },
    { channel: 'convoTurn', choiceId: 'recap' }],
    talkSummary: { endfillerEnds: 2, endfillerGuarded: 0 } }]);
  eq(tc.acceptsTotal, 3, 'census accepts'); eq(tc.counterpartsTotal, 1, 'census counterparts');
  eq(tc.acceptRatio, 0.75, 'census accept ratio');
  eq(rarefiedDistinct({ a: 5, b: 3, c: 2 }, 10), 3, 'rarefy to self = distinct');
  ok(Math.abs(rarefiedDistinct({ a: 25, b: 25, c: 25, d: 25 }, 4) - 2.7604) < 0.01,
    'rarefy uniform known value');

  // ---- staged encounter-gear fixture, real verbs ----
  process.env.TURNPICK = '1'; process.env.ENDFILLER = '1'; process.env.ACCEPTFLOOR = '1';
  process.env.SECONDLINK_CENSUS = '1';
  delete process.env.COMPETENT_TALK; delete process.env.RAISER_SEAT;
  const { loadGame, setupGame, quietLog } = require('./sim-harness');
  const driver = require('./acceptfloor-field-driver-b');
  const sysLines = [];
  const { Game, loadFails } = await loadGame({ seed: 7, mode: 'acceptfloor-b-unit', captureSysSay: sysLines });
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
  console.log('raiser sitting turns (combo+floor): ' + turnIds.join(',') +
    ' ends=' + (ctxR.endfillerEnds || 0) + ' guarded=' + (ctxR.endfillerGuarded || 0));
  ok(turnIds.includes('link:accept'), 'raise still answered under accept floor (not displaced)');
  ok(evs.some(e => e.channel === 'acceptLinkRaise' && e.ret === 'ok'), 'acceptLinkRaise fired');
  ok(evs.some(e => e.channel === 'proposeLink' && e.targetId === ovB.id), 'second proposal fired');
  const other = roster.find(id => id !== raiser);
  const before2 = events.length; const ctxB = {};
  await quietLog(async () => { competent.holdConversation(Game, ctxB, other); });
  const turnIds2 = events.slice(before2).filter(e => e.channel === 'convoTurn').map(e => e.choiceId);
  console.log('ordinary sitting turns (combo+floor): ' + turnIds2.join(',') +
    ' ends=' + (ctxB.endfillerEnds || 0));
  ok(turnIds2.length >= 1, 'ordinary sitting took turns');
  ok(!turnIds2.includes('recap') && !turnIds2.includes('silence'),
    'ordinary sitting: no recap/silence filler');

  console.log('test-acceptfloor-b ' + n + '/' + n + ' pass');
})().catch(e => { console.error(e.stack); process.exitCode = 1; });
