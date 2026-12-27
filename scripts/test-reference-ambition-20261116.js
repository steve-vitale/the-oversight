#!/usr/bin/env node
// test-reference-ambition-20261116.js — the ambition layer of the reference
// bot (scripts/policies/ambition.js) and the dark variant
// (scripts/policies/reference-dark.js). Steve 2026-11-16: "We need our sims
// playing the whole game."
//
// Fake-Game unit checks (fast, no harness): every rule reads only what the
// Game object exposes, so a stub with the same functions proves the choice.
//  1. god intent: job path before abilities, held path over job, a named
//     class wins; the payoff leads the draft priority.
//  2. the full-seat hold: holds while the shortfall moves; lets go when it
//     stalls 21 days, late (day 130), weak (roster < 6) or 3 lost waiting.
//  3. capstones wait for the seat (the delivery opens the mercy window);
//     the tribute is paid only when it is the last bar (or only wave 5 is left).
//  4. contests: participate until three are survived, unless hurt.
//  5. capable hooks: ctx.capHoldFull keeps the bot from sitting; the trial
//     is never volunteered without ctx.capTrialOk, and is with it.
//  6. the dark variant raids (terms at 1.2x standing, else strike with 7+).
'use strict';
const K = require('./godpath/lib');
const H = K.H;
const T = K.reporter('test-reference-ambition-20261116');

global.__policyRandom = H.mulberry32(1116);
const A = require('./policies/ambition');
const cap = require('./policies/capable');
const dark = require('./policies/reference-dark');

const GODPATHS = { paths: {
  explorer: { god: { id: 'all_seeing', deed: { event: 'field_truth_shared' } }, subclasses: { seer: { payoff: 'prophecy' }, cartographer: { payoff: 'cartographers_eye' } } },
  brawler: { god: { id: 'one_person_army', deed: { event: 'outmatched_kill' } }, subclasses: { berserker: { payoff: 'blood_frenzy' } } },
} };
const ABIL = [
  { id: 'third_eye', lane: 'magic', path: 'explorer', subclass: 'seer' },
  { id: 'prophecy', lane: 'magic', path: 'explorer', subclass: 'seer' },
  { id: 'map_sense', lane: 'magic', path: 'explorer', subclass: 'cartographer' },
  { id: 'cartographers_eye', lane: 'magic', path: 'explorer', subclass: 'cartographer' },
  { id: 'rage', lane: 'magic', path: 'brawler', subclass: 'berserker' },
  { id: 'iron_fist', lane: 'magic', path: 'brawler', subclass: 'berserker' },
  { id: 'blood_frenzy', lane: 'magic', path: 'brawler', subclass: 'berserker' },
];
function fake(o) {
  o = o || {};
  const G = {
    data: { godpaths: GODPATHS, abilities: ABIL },
    state: { scholar: { day: o.day || 40, health: o.hp == null ? 100 : o.hp, maxHealth: 100, kcal: 2000, abilities: (o.held || []).map(id => ({ id })) },
      village: { roster: new Array(o.roster == null ? 8 : o.roster).fill(0).map((_, i) => 'v' + i), pantry: [{ kcalEach: o.pantry == null ? 20000 : o.pantry, units: 1 }] } },
    villagerId: 'me',
    holderJobPaths: () => o.jobs || [],
    godpathClass: () => o.cls || null,
    maxHealth: () => 100,
    kcalCap: () => 3000,
  };
  return G;
}

(async () => {
  T.section('1. god intent');
  let ctx = {};
  T.ok('no abilities: the old job\'s path', (A.choosePath(fake({ jobs: ['brawler'], day: 3 }), ctx) || {}).path === 'brawler');
  ctx = {};
  T.ok('a held path outranks the job', (A.choosePath(fake({ jobs: ['brawler'], held: ['third_eye', 'map_sense'], day: 5 }), ctx) || {}).path === 'explorer');
  T.ok('two held abilities lock the intent', ctx._ambLocked === 1);
  ctx = {};
  T.ok('a named class wins', (A.choosePath(fake({ jobs: ['explorer'], held: ['third_eye'], cls: { path: 'brawler', subclass: 'berserker' } }), ctx) || {}).path === 'brawler');
  const pri = A.priorityFor(fake({}), 'explorer', 'cartographer');
  T.ok('the subclass payoff leads the priority', pri[0] === 'cartographers_eye', pri.join(','));
  T.ok('then its own subclass, then the rest of the path', pri[1] === 'map_sense' && pri.indexOf('prophecy') > 1 && pri.indexOf('rage') < 0, pri.join(','));
  ctx = {};
  A.godIntent(fake({ jobs: ['explorer'], held: ['third_eye', 'prophecy'] }), ctx);
  T.ok('godIntent sets capable\'s offer priority', Array.isArray(ctx.capOfferPriority) && ctx.capOfferPriority[0] === 'prophecy' && ctx.ambPath === 'explorer', JSON.stringify(ctx.capOfferPriority));
  process.env.AMBITION_INTENT = '0';
  const off = {}; A.godIntent(fake({ jobs: ['explorer'] }), off);
  T.ok('AMBITION_INTENT=0: no intent', off.capOfferPriority === undefined);
  delete process.env.AMBITION_INTENT;

  T.section('2. the full-seat hold');
  const pv = (o) => Object.assign({ ready: true, fullReady: false, overtime: 0, losses: 0, key: false }, o || {});
  const miss1 = ['only 1 of 2 different wave-5 monsters faced', 'standing is regional'];
  ctx = {};
  let G = fake({ day: 60 });
  T.ok('moving shortfall, strong village: holds', A.holdFull(G, ctx, pv(), miss1) === true);
  G.state.scholar.day = 75;
  T.ok('same shortfall 15 days on: still holds', A.holdFull(G, ctx, pv(), miss1) === true);
  G.state.scholar.day = 83;
  T.ok('same shortfall 23 days on: stalled, sits', A.holdFull(G, ctx, pv(), miss1) === false && (ctx.ambHoldReleased || {}).stalled === 1);
  T.ok('the shortfall moves again: holds again', A.holdFull(G, ctx, pv(), ['standing is regional']) === true);
  T.ok('day 130: sits', A.holdFull(fake({ day: 130 }), {}, pv(), miss1) === false);
  T.ok('roster under 6: sits', A.holdFull(fake({ roster: 5 }), {}, pv(), miss1) === false);
  T.ok('3 lost while waiting: sits', A.holdFull(fake({}), {}, pv({ losses: 3 }), miss1) === false);
  T.ok('overtime 3 weeks: sits', A.holdFull(fake({}), {}, pv({ overtime: 3 }), miss1) === false);
  T.ok('full seat ready: no hold', A.holdFull(fake({}), {}, pv({ fullReady: true }), miss1) === false);

  T.section('3. capstones');
  const delivered = [];
  function capGame(o) {
    const g = fake({ day: 70 });
    g.progState = () => ({});
    g.tbfight = null;
    g.tablePreview = () => ({ ready: !!o.seat, fullShortfall: 'For a full seat, the ledger still wants: ' + (o.miss || []).join('; ') + '.' });
    g.ladderCapstoneReady = (k) => (o.ready || {})[k] || { ready: false, reason: 'not' };
    g.ladderDeliverCapstone = (k) => { delivered.push(k); return { ok: true, kind: k }; };
    g.playerAtHaven = () => true;
    return g;
  }
  ctx = {};
  A.capstones(capGame({ seat: false, ready: { feast_embassy: { ready: true } } }), ctx);
  T.ok('feast embassy ready, seat not ready: waits', delivered.length === 0 && ctx.ambCapstoneWaitsForSeat === 1);
  ctx = {};
  A.capstones(capGame({ seat: true, ready: { feast_embassy: { ready: true } } }), ctx);
  T.ok('seat ready: the feast embassy is delivered', delivered[0] === 'feast_embassy' && ctx.ambCapstoneKind === 'feast_embassy');
  delivered.length = 0; ctx = {};
  A.capstones(capGame({ seat: true, miss: ['only 2 of 3 contests survived', 'no capstone deed delivered'], ready: { military_tribute: { ready: true, payable: 2 } } }), ctx);
  T.ok('tribute held while other bars are short', delivered.length === 0 && ctx.ambTributeHeld === 1);
  ctx = {};
  A.capstones(capGame({ seat: true, miss: ['only 1 of 2 different wave-5 monsters faced', 'no capstone deed delivered (military tribute, trade charter, or feast embassy)'], ready: { military_tribute: { ready: true, payable: 2 } } }), ctx);
  T.ok('tribute paid when only wave 5 and the capstone are left', delivered[0] === 'military_tribute');

  T.section('4. contests');
  function contestGame(o) {
    const g = fake({ hp: o.hp });
    const picks = [];
    g.state.activeContest = { contestId: 'c1', participant: 'player', phaseIdx: 0, phases: [{ choices: [{ label: 'Participate', next: 1 }, { label: 'Refuse', next: 'REFUSE' }] }] };
    g.deedState = () => ({ contestsSurvived: o.survived || 0 });
    g.contestPool = () => [{ id: 'c1', risk: o.risk || 'high' }];
    g.contestChoose = (i) => picks.push(i);
    g.picks = picks;
    return g;
  }
  let cg = contestGame({ hp: 90 });
  T.ok('under three survived, fit: participates', A.enterContest(cg, {}) === true && cg.picks[0] === 0);
  cg = contestGame({ hp: 40 });
  T.ok('hurt (40%): leaves it to the base', A.enterContest(cg, {}) === false && !cg.picks.length);
  cg = contestGame({ hp: 60, risk: 'extreme' });
  T.ok('extreme billing under 70%: leaves it to the base', A.enterContest(cg, {}) === false);
  cg = contestGame({ hp: 90, survived: 3 });
  T.ok('three survived: the base decides', A.enterContest(cg, {}) === false);

  T.section('5. capable hooks');
  const trial = { id: 'trial_by_combat', label: 'TRIAL BY COMBAT' };
  T.ok('no ctx: the trial is never volunteered', cap.scoreTableOption({ tableEarnedPaths: () => [] }, trial, {}, '') === -100);
  T.ok('ctx.capTrialOk true: volunteered', cap.scoreTableOption({ tableEarnedPaths: () => [] }, trial, {}, '', { capTrialOk: () => true }) > 0);
  T.ok('ctx.capTrialOk false: never', cap.scoreTableOption({ tableEarnedPaths: () => [] }, trial, {}, '', { capTrialOk: () => false }) === -100);
  delete process.env.CAPABLE_GREEDY;
  T.ok('greedyWaits forced by a policy flag', cap.greedyWaits(fake({ day: 100 }), pv(), true) === true && cap.greedyWaits(fake({ day: 100 }), pv(), false) === false);
  // tableRoad: a ready lesser seat and a hold rule that says hold -> no sit.
  let sat = 0;
  const tg = fake({ day: 70 });
  tg.progState = () => ({});
  tg.tablePreview = () => ({ ready: true, seat: 'lesser', fullReady: false, fullShortfall: 'For a full seat, the ledger still wants: standing is regional.', overtime: 0, losses: 0 });
  tg.tableTakeSeat = () => { sat++; return { ok: true }; };
  const hctx = { capHoldFull: () => true };
  cap.tableRoad(tg, hctx);
  T.ok('ctx.capHoldFull holding: the bot does not sit', sat === 0 && hctx.capFullSeatHolds === 1, 'sat ' + sat);
  const sctx = { capHoldFull: () => false };
  // DESIGN CHANGE ON PURPOSE (2026-12-26): TABLE_JUDGE=0 belongs to the price
  // rule, no longer the default, so it is named here.
  process.env.TABLE_JUDGE = '0'; process.env.TABLE_SIT_RULE = 'price';
  cap.tableRoad(tg, sctx);
  delete process.env.TABLE_JUDGE; delete process.env.TABLE_SIT_RULE;
  T.ok('ctx.capHoldFull letting go: the bot sits', sat === 1 && sctx.capSeatTaken === 1, 'sat ' + sat);

  T.section('6. the dark variant');
  function raidGame(o) {
    const g = fake({ roster: o.roster });
    const calls = [];
    g.state.pendingRaid = { target: 'x' };
    g.regionalStanding = () => o.ours;
    g.villageStandingOf = () => o.theirs;
    g.answerRaid = (how) => { calls.push(how); g.state.pendingRaid = null; return how; };
    g.calls = calls;
    return g;
  }
  let rg = raidGame({ ours: 120, theirs: 100, roster: 8 });
  dark.raids(rg, {});
  T.ok('standing 1.2x theirs: terms', rg.calls[0] === 'terms');
  rg = raidGame({ ours: 100, theirs: 100, roster: 8 });
  dark.raids(rg, {});
  T.ok('even standing, 7+ people: strike', rg.calls[0] === 'strike');
  rg = raidGame({ ours: 100, theirs: 100, roster: 5 });
  dark.raids(rg, {});
  T.ok('even standing, few people: withdraw', rg.calls[0] === 'withdraw');
  const dctx = {};
  dark.referenceDark.setup.call(dark.referenceDark, Object.assign(fake({}), { state: Object.assign(fake({}).state) }), dctx);
  T.ok('dark setup: greedy, dark lean, trial judgment, the ambition hold', dctx.capGreedy === 1 && dctx.capLean === 'dark' && typeof dctx.capTrialOk === 'function' && typeof dctx.capHoldFull === 'function');
  T.ok('reference-dark is registered with the sweep', /'reference-dark'/.test(require('fs').readFileSync(require.resolve('./sweep-compare'), 'utf8')));

  T.done();
})();
