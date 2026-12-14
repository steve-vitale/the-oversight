// test-acceptration-b.js — proof for sim-acceptration-b
// (prereg evidence/2026-12-12/sim-acceptration-b-prereg.md S2/S7).
// ACCEPTRATION=1 layered on TURNPICK=1+ENDFILLER=1+ACCEPTFLOOR=1:
// (a) no accept promotion in a pending-raise sitting
// (seen.__pendingRaise stamped by holdConversation from
// Game.pendingLinkRaise, fail-open on absent/throwing);
// (b) commit fraction 1/3 -> 1/6, betrayal 1/4 + promise 1/3
// unchanged. Unset/=0 exact ACCEPTFLOOR sequence on identical
// menus; ans/link:accept/teach never displaced; trade_yes never
// promoted; no RNG. Staged encounter-gear fixture (geared
// scholar WITH party — Steve 2026-11-13) through real verbs:
// raiser sitting answers the raise under ration; staged-menu
// sittings show commit/promise still taken when no raise pends.
// Real load via sim-harness (full src/js in index.html order
// minus DOM-only, seeded before eval, Game.save never stubbed).
// Run: node scripts/test-acceptration-b.js
'use strict';
const assert = require('assert');
let n = 0;
const eq = (a, b, m) => { assert.strictEqual(a, b, m); n++; };
const ok = (c, m) => { assert(c, m); n++; };
const competent = require('./policies/competent');
const menu = ids => ids.map(id => ({ id }));
const PAIRS = [
  ['dlg:commit', 'dlg:cant'],
  ['secret:promise', 'secret:deflect'],
  ['betrayal:accept', 'betrayal:decline'],
];
const salt = i => 'v' + i + '@' + (i % 90) + '#' + i;

(async function () {
  // ---- gate semantics (opt-in at build; prereg S2) ----
  delete process.env.TURNPICK; delete process.env.ENDFILLER;
  delete process.env.ACCEPTFLOOR; delete process.env.ACCEPTRATION;
  eq(competent.acceptrationOn(), true, 'acceptrationOn ON unset (default-ON flip, pooled GO)');
  process.env.ACCEPTRATION = '1';
  eq(competent.acceptrationOn(), true, 'acceptration on at =1');
  process.env.ACCEPTRATION = '0';
  eq(competent.acceptrationOn(), false, 'acceptration off at =0 (exact acceptfloor)');
  ok(competent.isConsequentialAccept('dlg:commit'), 'commit eligible');
  ok(!competent.isConsequentialAccept('trade_yes'), 'trade_yes excluded (price-bearing)');

  process.env.TURNPICK = '1'; process.env.ENDFILLER = '1'; process.env.ACCEPTFLOOR = '1';
  let draws = 0; const realRandom = Math.random;
  Math.random = function () { draws++; return realRandom(); };

  // ---- exact old behavior: ration =0 == acceptfloor; unset == =1 ----
  const seqFor = ration => {
    if (ration == null) delete process.env.ACCEPTRATION;
    else process.env.ACCEPTRATION = ration;
    const seq = [];
    for (const [accept, decline] of PAIRS)
      for (let i = 0; i < 300; i++)
        seq.push(competent.pickTalkChoice(menu([decline, accept]),
          { __salt: salt(i) }).id);
    return seq;
  };
  const seqUnset = seqFor(null), seqZero = seqFor('0'), seqOne = seqFor('1');
  eq(seqUnset.join(','), seqOne.join(','), 'ACCEPTRATION unset == =1 (default-ON)');
  ok(seqZero.join(',') !== seqOne.join(','), 'ACCEPTRATION =0 differs (exact acceptfloor)');
  ok(seqZero.includes('dlg:commit'), 'control sequence does take commits (floor live)');

  // ---- fractions over salts, both outcomes, neither 100% ----
  const fracFor = (accept, decline, ration, pending) => {
    process.env.ACCEPTRATION = ration;
    let taken = 0; const takenSalts = [];
    for (let i = 0; i < 600; i++) {
      const seen = { __salt: salt(i) };
      if (pending) seen.__pendingRaise = true;
      const pick = competent.pickTalkChoice(menu([decline, accept]), seen);
      if (pick.id === accept) { taken++; takenSalts.push(i); }
      else eq(pick.id, decline, accept + ' menu: non-accept pick is the decline');
    }
    return { taken, frac: taken / 600, takenSalts };
  };
  const commitOff = fracFor('dlg:commit', 'dlg:cant', '0', false);
  const commitOn = fracFor('dlg:commit', 'dlg:cant', '1', false);
  console.log('commit unrationed ' + commitOff.taken + '/600=' + commitOff.frac.toFixed(3) +
    ' rationed ' + commitOn.taken + '/600=' + commitOn.frac.toFixed(3));
  ok(commitOff.frac > 0.25 && commitOff.frac < 0.42, 'commit unrationed near 1/3');
  ok(commitOn.taken > 0 && commitOn.taken < 600, 'commit rationed sometimes, never always/never');
  ok(commitOn.frac > 0.09 && commitOn.frac < 0.25, 'commit rationed near 1/6 (' + commitOn.frac.toFixed(3) + ')');
  ok(commitOn.takenSalts.every(i => commitOff.takenSalts.includes(i)),
    'rationed commit salts subset of unrationed (hash%6 within hash%3)');
  for (const [accept, decline, lo, hi] of [
    ['betrayal:accept', 'betrayal:decline', 0.17, 0.33],
    ['secret:promise', 'secret:deflect', 0.25, 0.42]]) {
    const off = fracFor(accept, decline, '0', false);
    const on = fracFor(accept, decline, '1', false);
    console.log(accept + ' unrationed ' + off.taken + '/600 rationed ' + on.taken + '/600');
    eq(on.taken, off.taken, accept + ' fraction unchanged under ration');
    ok(on.frac >= lo && on.frac <= hi, accept + ' near frozen rate');
    ok(on.taken > 0 && on.taken < 600, accept + ': sometimes, never always/never');
  }

  // ---- pending-raise sitting never promotes (all 3 kinds) ----
  for (const [accept, decline] of PAIRS) {
    const p = fracFor(accept, decline, '1', true);
    eq(p.taken, 0, accept + ': pending-raise sitting never promotes');
    // Same salts with ration off DO promote sometimes: exclusion is
    // the ration's doing, not the menus.
    const offPending = fracFor(accept, decline, '0', true);
    ok(offPending.taken > 0, accept + ': ration off ignores flag (exact acceptfloor)');
  }
  // Engage-tier base pick also blocked while raise pending.
  process.env.ACCEPTRATION = '1';
  for (let i = 0; i < 300; i++) {
    const pick = competent.pickTalkChoice(menu(['dlg:more', 'dlg:commit', 'dlg:cant']),
      { __salt: salt(i), __pendingRaise: true });
    ok(pick.id !== 'dlg:commit', 'pending raise: commit not promoted over engage tier');
  }

  // ---- never displaced: ans / link:accept / teach / ask / comfort ----
  for (const strong of ['ans:q_origin:a_tell', 'link:accept', 'teach', 'ask', 'dlg:comfort']) {
    for (let i = 0; i < 60; i++) {
      const pick = competent.pickTalkChoice(menu([strong, 'dlg:commit', 'betrayal:accept']),
        { __salt: 's' + i + '@' + i + '#' + i });
      eq(pick.id, strong, strong + ' never displaced under ration');
    }
  }
  // trade_yes never promoted; seen accept not re-taken.
  let tradeTaken = 0;
  for (let i = 0; i < 300; i++)
    if (competent.pickTalkChoice(menu(['trade_no', 'trade_yes']), { __salt: salt(i) }).id === 'trade_yes')
      tradeTaken++;
  eq(tradeTaken, 0, 'trade_yes never promoted under ration');
  for (let i = 0; i < 60; i++)
    eq(competent.pickTalkChoice(menu(['dlg:cant', 'dlg:commit']),
      { __salt: 'v' + i + '@1#1', 'dlg:commit': 1 }).id, 'dlg:cant', 'seen commit not re-taken');
  // TURNPICK=0 + ration: exact old picker.
  process.env.TURNPICK = '0';
  eq(competent.pickTalkChoice(menu(['betrayal:decline', 'betrayal:accept']), { __salt: 'v1@1#1' }).id,
    'betrayal:decline', 'TURNPICK=0: ration inert, exact old');
  process.env.TURNPICK = '1';

  // ---- fake-Game sittings: plumbing stamps the flag ----
  function fakeGame(pages, pending, pendingThrows) {
    const turns = []; let page = 0, ended = 0;
    return {
      turns, get ended() { return ended; },
      state: { scholar: { day: 10 } },
      talkTo() {}, endConvo() { ended++; },
      convoGet() { return { active: true, over: false }; },
      pendingLinkRaise() { if (pendingThrows) throw new Error('boom'); return pending; },
      convoChoices() { return pages[page]; },
      convoTurn(vid, id) {
        turns.push(id);
        if (id === 'menu:more') { page = (page + 1) % pages.length; return { navigation: true, choices: pages[page] }; }
        page = 0; return { ok: true };
      },
    };
  }
  function vidFor(accept, decline) {
    for (let i = 0; i < 2000; i++) {
      const vid = 'v' + i;
      if (competent.pickTalkChoice(menu([decline, accept]),
        { __salt: vid + '@10#1' }).id === accept) return vid;
    }
    return null;
  }
  process.env.ACCEPTRATION = '1';
  const commitVid = vidFor('dlg:commit', 'dlg:cant');
  ok(commitVid, 'rationed commit salt exists for sitting');
  let g = fakeGame([menu(['dlg:more', 'dlg:cant', 'dlg:commit', 'leave'])], null);
  competent.holdConversation(g, {}, commitVid);
  ok(g.turns.includes('dlg:commit'), 'sitting no raise: dlg:commit taken (' + g.turns.join(',') + ')');
  // Same vid/menu, raise pending: promotion blocked — deflects first.
  // (Static fake menu exhausts eventually; real menus close the want
  // after cant. The contrast is order, as in the predecessor proof.)
  g = fakeGame([menu(['dlg:more', 'dlg:cant', 'dlg:commit', 'leave'])],
    { villageId: 'v2' });
  competent.holdConversation(g, {}, commitVid);
  ok(g.turns[0] !== 'dlg:commit' &&
     g.turns.indexOf('dlg:cant') < g.turns.indexOf('dlg:commit'),
    'sitting raise pending: no promotion, deflects first (' + g.turns.join(',') + ')');
  // Fail-open: pendingLinkRaise throws -> exact acceptfloor promotion.
  g = fakeGame([menu(['dlg:more', 'dlg:cant', 'dlg:commit', 'leave'])], null, true);
  competent.holdConversation(g, {}, commitVid);
  ok(g.turns.includes('dlg:commit'),
    'sitting pending check throws: fail-open promotion (' + g.turns.join(',') + ')');
  // Promise still taken when no raise pends.
  g = fakeGame([menu(['secret:deflect', 'secret:comfort', 'secret:promise', 'leave'])], null);
  competent.holdConversation(g, {}, vidFor('secret:promise', 'secret:deflect'));
  ok(g.turns.includes('secret:promise'), 'sitting: secret:promise taken (' + g.turns.join(',') + ')');

  Math.random = realRandom;
  eq(draws, 0, 'acceptration path draws no RNG');

  // ---- analyzer census + rarefied (cloned instrument) ----
  const { turnCensus, rarefiedDistinct } = require('./analyze-acceptration-b');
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

  // ---- staged encounter-gear fixture, real verbs ----
  process.env.TURNPICK = '1'; process.env.ENDFILLER = '1';
  process.env.ACCEPTFLOOR = '1'; process.env.ACCEPTRATION = '1';
  process.env.SECONDLINK_CENSUS = '1';
  delete process.env.COMPETENT_TALK; delete process.env.RAISER_SEAT;
  const { loadGame, setupGame, quietLog } = require('./sim-harness');
  const driver = require('./acceptration-field-driver-b');
  const sysLines = [];
  const { Game, loadFails } = await loadGame({ seed: 7, mode: 'acceptration-b-unit', captureSysSay: sysLines });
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
  console.log('raiser sitting turns (ration): ' + turnIds.join(',') +
    ' ends=' + (ctxR.endfillerEnds || 0) + ' guarded=' + (ctxR.endfillerGuarded || 0));
  ok(turnIds.includes('link:accept'), 'raiser sitting answers raise under ration');
  ok(turnIds.indexOf('link:accept') === 0 ||
     !['dlg:commit', 'betrayal:accept', 'secret:promise']
       .some(a => turnIds.indexOf(a) !== -1 && turnIds.indexOf(a) < turnIds.indexOf('link:accept')),
    'no accept promotion ahead of the raise answer');
  ok(evs.some(e => e.channel === 'acceptLinkRaise' && e.ret === 'ok'), 'acceptLinkRaise fired');
  ok(evs.some(e => e.channel === 'proposeLink' && e.targetId === ovB.id), 'second proposal fired');
  const other = roster.find(id => id !== raiser);
  const before2 = events.length; const ctxB = {};
  await quietLog(async () => { competent.holdConversation(Game, ctxB, other); });
  const turnIds2 = events.slice(before2).filter(e => e.channel === 'convoTurn').map(e => e.choiceId);
  console.log('ordinary sitting turns (ration): ' + turnIds2.join(',') +
    ' ends=' + (ctxB.endfillerEnds || 0));
  ok(turnIds2.length >= 1, 'ordinary sitting took turns');
  ok(!turnIds2.includes('recap') && !turnIds2.includes('silence'),
    'ordinary sitting: no recap/silence filler');

  console.log('test-acceptration-b ' + n + '/' + n + ' pass');
})().catch(e => { console.error(e.stack); process.exitCode = 1; });
