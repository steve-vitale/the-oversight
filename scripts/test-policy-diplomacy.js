#!/usr/bin/env node
// test-policy-diplomacy.js: the diplomacy bot (scripts/policies/diplomacy.js)
// works the neighbours from what the screens show, and only from that.
// Stub screens (the rows, cards and asks the play loop draws) check each
// reading; the failing control is the play-loop bot itself, which never
// musters, never proposes a trade league while it holds no covenant, and
// never studies a codex at a neighbour's fire. A real run on a development
// seed checks the bot plays through the policy surface (SURFACE).
// Usage: node scripts/test-policy-diplomacy.js
'use strict';
const path = require('path');
const ROOT = path.resolve(__dirname, '..');
const D = require(path.join(ROOT, 'scripts', 'policies', 'diplomacy.js'));
const PL = require(path.join(ROOT, 'scripts', 'policies', 'playloop.js'));

let pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; process.stdout.write('ok - ' + name + '\n'); }
  else { fail++; process.stdout.write('FAIL - ' + name + (extra ? ' :: ' + extra : '') + '\n'); }
}

// A stub of the play loop's surface: the rows, cards and asks a player sees.
function stub({ rows = [], cards = {}, asks = [], pantryDays = 10, pantryKcal = 120000, roster = 12, day = 40, target = null } = {}) {
  const pressed = [], answered = [], cardActs = [];
  let gs = rows.slice();
  const P = {
    st: () => ({ scholar: { day }, village: {} }),
    status: () => ({ pantryDays, rosterCount: roster }),
    view: { pantryKcal: () => pantryKcal },
    over: () => false, inCombat: () => false, journeyAtHome: () => true,
    havenGatherings: () => gs,
    havenGatherDo: (id) => { pressed.push(id); if (/^(covenant|trade):/.test(id)) { const vid = id.split(':')[1]; gs = gs.filter(y => !y.id.endsWith(':' + vid)); } return { ok: true }; },
    villageCard: (id) => cards[id] || null,
    villageCardAction: (vid, id, opts) => { cardActs.push(id + (opts && opts.giftKcal ? ':' + opts.giftKcal : '')); return true; },
    havenAsks: () => asks.filter(a => !answered.some(x => x.ask === a.id)),
    havenAnswer: (ask, choice) => { answered.push({ ask, choice }); return { ok: true }; },
    havenTalkState: () => ({ active: true, choices: [{ id: 'link:accept' }, { id: 'link:decline' }] }),
  };
  return { P, pressed, answered, cardActs, ctx: { plToday: target ? { target: { village: target } } : null } };
}
const nb = (vid, sub) => [
  { id: 'bow:' + vid, group: 'neighbours', sub, ok: true }, { id: 'askbow:' + vid, sub, ok: true },
  { id: 'covenant:' + vid, ok: true }, { id: 'trade:' + vid, ok: true }, { id: 'muster:' + vid, ok: true }];

(async () => {
  // Warm: a covenant first, one proposal an evening.
  let t = stub({ rows: nb('a', 'They think well of us').concat(nb('b', 'They think well of us')) });
  D.neighbours(t.P, t.ctx);
  ok('a warm neighbour is asked into a covenant, one proposal an evening', t.pressed.length === 1 && t.pressed[0] === 'covenant:a', JSON.stringify(t.pressed));
  ok('the bound village is counted from its rows going away', (t.ctx.dpLeagues || {}).covenant === 1 && t.ctx.dpFormed_covenant === 1, JSON.stringify(t.ctx.dpLeagues));
  D.neighbours(t.P, t.ctx);
  ok('the next evening, the next warm neighbour', t.pressed[1] === 'covenant:b', JSON.stringify(t.pressed));
  // Two covenants stand: a trade league (routes) next.
  t = stub({ rows: nb('c', 'They think well of us') });
  t.ctx.dpLeagues = { covenant: D.COVENANTS, trade: 0 };
  D.neighbours(t.P, t.ctx);
  ok('with two covenants standing, a warm neighbour is offered a trade league', t.pressed[0] === 'trade:c', JSON.stringify(t.pressed));
  // The same village is not asked again inside a fortnight.
  t = stub({ rows: nb('d', 'They think well of us') });
  t.ctx.dpAsked = { d: 35 };
  D.neighbours(t.P, t.ctx);
  ok('the same village is asked at most once a fortnight', !t.pressed.length, JSON.stringify(t.pressed));
  // Neither warm nor cold: nothing proposed (a cold ask costs regard).
  t = stub({ rows: nb('e', '') });
  D.neighbours(t.P, t.ctx);
  ok('a neighbour whose row says nothing of us is not asked', !t.pressed.length, JSON.stringify(t.pressed));

  // Cold: a war party only when Haven is the bigger fire.
  const cold = nb('f', 'They think poorly of us');
  t = stub({ rows: cold, cards: { f: { sub: '7 people · 40 days in · farmers' } }, roster: 12 });
  D.neighbours(t.P, t.ctx);
  ok('a cold neighbour smaller than Haven: a war party musters', t.pressed.includes('muster:f') && t.ctx.dpMusterDay === 40, JSON.stringify(t.pressed));
  D.neighbours(t.P, t.ctx);
  ok('at most one war party a month', t.pressed.filter(x => x === 'muster:f').length === 1);
  t = stub({ rows: cold, cards: { f: { sub: '15 people · 40 days in · farmers' } }, roster: 12 });
  D.neighbours(t.P, t.ctx);
  ok('a cold neighbour bigger than Haven: no war party', !t.pressed.includes('muster:f'), JSON.stringify(t.pressed));
  t = stub({ rows: cold, cards: { f: { sub: '7 people · 40 days in' } }, roster: 12, pantryDays: 2 });
  D.neighbours(t.P, t.ctx);
  ok('stores under three days: no war party', !t.pressed.includes('muster:f'));

  t = stub({ rows: nb('h', ''), cards: { h: { sub: '7 people' } }, roster: 12, pantryDays: 1 });
  D.neighbours(t.P, t.ctx);
  ok('stores nearly bare: a war party against a smaller neighbour that does not think well of us', t.pressed.includes('muster:h') && t.ctx.dpMusterHungry === true, JSON.stringify(t.pressed));
  t = stub({ rows: nb('i', 'They think well of us'), cards: { i: { sub: '7 people' } }, roster: 12, pantryDays: 1 });
  D.neighbours(t.P, t.ctx);
  ok('never against one that thinks well of us', !t.pressed.includes('muster:i'), JSON.stringify(t.pressed));
  const th = stub({ asks: [{ id: 'warparty', kind: 'warparty', text: 'War party mustered against H: 2 fighters, three days gone.', choices: ['strike', 'plunder', 'terms', 'withdraw'].map(id => ({ id, ok: true })) }] });
  th.ctx.dpTermsTried = { warparty: 40 }; th.ctx.dpMusterHungry = true;
  D.envoys(th.P, th.ctx);
  ok('a hungry war party, its terms refused, plunders and leaves', th.answered[0] && th.answered[0].choice === 'plunder', JSON.stringify(th.answered));

  // Envoys and the war party's answers.
  const envoy = kcal => ({ id: 'tribute:x', kind: 'tribute', text: `X ranks above Haven now and wants ~${kcal} kcal a week.`, choices: [{ id: 'pay', ok: true }, { id: 'refuse', ok: true }] });
  t = stub({ asks: [envoy('3,000')], pantryDays: 12, pantryKcal: 120000 });
  D.envoys(t.P, t.ctx);
  ok('a rival envoy is paid when a week of it leaves Haven deep', t.answered[0] && t.answered[0].choice === 'pay', JSON.stringify(t.answered));
  t = stub({ asks: [envoy('30,000')], pantryDays: 7, pantryKcal: 70000 });
  D.envoys(t.P, t.ctx);
  ok('and sent home when it would not', t.answered[0] && t.answered[0].choice === 'refuse', JSON.stringify(t.answered));
  const war = n => ({ id: 'warparty', kind: 'warparty', text: `War party mustered against F: ${n} fighters, three days gone, blood on the table.`, choices: ['strike', 'plunder', 'terms', 'withdraw'].map(id => ({ id, ok: true })) });
  t = stub({ asks: [war(4)] });
  D.envoys(t.P, t.ctx);
  ok('a war party offers terms first', t.answered[0] && t.answered[0].choice === 'terms', JSON.stringify(t.answered));
  const t2 = stub({ asks: [war(4)] }); t2.ctx.dpTermsTried = { warparty: 40 };
  D.envoys(t2.P, t2.ctx);
  ok('refused, three fighters or more strike', t2.answered[0] && t2.answered[0].choice === 'strike', JSON.stringify(t2.answered));
  const t3 = stub({ asks: [war(2)] }); t3.ctx.dpTermsTried = { warparty: 40 };
  D.envoys(t3.P, t3.ctx);
  ok('refused, two fighters withdraw', t3.answered[0] && t3.answered[0].choice === 'withdraw', JSON.stringify(t3.answered));

  // A villager's raise to make Haven a neighbour's head.
  t = stub({ rows: [{ id: 'grain:l1', ok: true }] });
  ok('holding a link, a raise is answered with the conversation\'s decline', D.raiseAnswer(t.P, 'v1', 'link:accept', t.ctx) === 'link:decline' && t.ctx.dpRaiseDeclined === 1);
  t = stub({ rows: [] });
  ok('holding none, the raise is taken (Haven\'s first link)', D.raiseAnswer(t.P, 'v1', 'link:accept', t.ctx) === 'link:accept' && t.ctx.dpRaiseAccepted === 1);
  ok('any other reply passes through untouched', D.raiseAnswer(t.P, 'v1', 'ask:food', t.ctx) === 'ask:food');

  // At a neighbour's fire: study, share, once a visit.
  t = stub({ target: 'g', cards: { g: { sub: '9 people · they know your face', actions: [{ id: 'talk' }, { id: 'study' }, { id: 'sharefood', giftKcal: 700 }, { id: 'sharefood', giftKcal: 1500 }] } }, pantryDays: 10 });
  D.courtAtFire(t.P, t.ctx);
  ok('at their fire: the codex studied and a day\'s food shared', t.cardActs.join() === 'study,sharefood:700', JSON.stringify(t.cardActs));
  D.courtAtFire(t.P, t.ctx);
  ok('once a visit', t.cardActs.length === 2);
  t = stub({ target: 'g', cards: { g: { sub: '', actions: [] } } });
  D.courtAtFire(t.P, t.ctx);
  ok('away from their fire (no card buttons) nothing is pressed', !t.cardActs.length);

  // Control: the play-loop bot's own evening rows (playloop.js gatherings)
  // on the same screens: it never musters against the cold neighbour, and
  // with two covenants standing it still asks the warm one for a covenant
  // (a trade league only after a covenant came to nothing).
  const c1 = stub({ rows: cold, cards: { f: { sub: '7 people · 40 days in' } }, roster: 12 });
  PL.sense.gatherings(c1.P, c1.ctx, 10);
  ok('control: the play-loop bot never musters against a cold, smaller neighbour', !c1.pressed.includes('muster:f'), JSON.stringify(c1.pressed));
  const c2 = stub({ rows: nb('c', 'They think well of us') });
  PL.sense.gatherings(c2.P, c2.ctx, 10);
  ok('control: the play-loop bot asks the warm neighbour for a covenant, never a trade league first', c2.pressed.includes('covenant:c') && !c2.pressed.includes('trade:c'), JSON.stringify(c2.pressed));
  const surfaceOk = D.diplomacy.SURFACE === PL.SURFACE && ['havenGatherings', 'havenGatherDo', 'havenAsks', 'havenAnswer', 'villageCard', 'villageCardAction'].every(k => PL.SURFACE.includes(k));
  ok('the diplomacy bot presses only the play loop\'s surface', surfaceOk);

  // The real game: setup puts this player's reading on the talk's reply and
  // the village card's buttons, and a day plays without a policy error.
  const K = require(path.join(ROOT, 'scripts', 'godpath', 'lib.js'));
  const Game = await K.load({ seed: 76002 });
  K.newRun(Game);
  const rctx = {};
  D.diplomacy.setup(Game, rctx);
  ok('setup answers through the conversation and village-card screens', !!(Game.havenTalkReply && Game.havenTalkReply.dpWrapped && Game.villageCardAction && Game.villageCardAction.dpWrapped));
  const once = Game.havenTalkReply;
  D.diplomacy.setup(Game, rctx);
  ok('set up twice, wrapped once', Game.havenTalkReply === once);
  D.diplomacy.upkeep(Game, rctx); D.diplomacy.daily(Game, rctx);
  ok('a real day plays with no policy error', !(rctx.dpErrors || []).length && !(rctx.plErrors || []).length, JSON.stringify([rctx.dpErrors, rctx.plErrors]));

  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
