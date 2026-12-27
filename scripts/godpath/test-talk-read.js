#!/usr/bin/env node
'use strict';
// Words to a villager who turned on you land by what you can see of them, not
// a coin (w13 2026-12-26; Steve 2026-12-17: "Very few things dice-driven.").
// justice.js tbTalkRead. Proves on the real engine:
//   - each word does the same thing whatever the dice;
//   - beg reaches someone who cares for you or is hurt, once a fight;
//   - reason reaches someone here for the village's vote, not one with their
//     own grievance, unless they care for you;
//   - the System lie reaches only the frightened;
//   - a threat sends the frightened or badly hurt running, and only angers
//     someone whole and unafraid;
//   - a bribe buys off the hungry;
//   - a taunt stalls the hurt and enrages the whole;
//   - nothing reaches someone past hearing (enraged), but a taunt;
//   - the card says what you can see (how they look, how they stand with
//     you), never their temper;
//   - they speak once a fight, by why they are here, not by a coin.
// Usage: node scripts/godpath/test-talk-read.js [seed]
const K = require('./lib'), T = K.reporter('talk-read');
const seed = Number(process.argv.slice(2).find(a => /^\d+$/.test(a))) || 7;

(async () => {
  const G = await K.load({ seed });
  K.newRun(G);
  const s = G.state.scholar, v = G.state.village, me = G.villagerId;
  const [a1, a2] = v.roster.filter(x => x !== me && G.npcAge(x) >= 18);
  s.day = 30; G.state.systemArrived = true; v.party = []; s.abilities = []; s.backgroundAbilities = []; s.equipped = {};
  G.genDetail = () => Array.from({ length: 9 }, () => Array(9).fill('grass'));
  const set = (o) => { v.trust = Object.assign({}, v.trust, { [a1]: o.trust == null ? 10 : o.trust }); const n = G.npcNeeds(a1); n.fear = o.fear || 0; n.hunger = o.hunger == null ? 30 : o.hunger; };
  const person = (o) => Object.assign(G.tbHumanFighter(a1, 'hostile', { mx: 5, my: 4 }), { hp: 90, maxHp: 100, _begged: true, _talked: true }, o);
  const fight = (h, f) => {
    const p = { key: 'p', kind: 'player', name: 'You', hp: 100, maxHp: 100, speed: 4, mx: 4, my: 4, alive: true, fled: false, moveLeft: 4, acted: false };
    s.health = 100; s.mx = 4; s.my = 4;
    const all = [p, h];
    G.tbfight = Object.assign({ id: 'talk', fighters: all, order: all.map(x => x.key), turnIdx: 0, round: 2, over: false, result: null, terraform: {}, aggressor: 'npc' }, f || {});
    return p;
  };
  const say = (tactic, st, o, f, dice) => {
    set(st || {}); const h = person(o); fight(h, f);
    s.inventory = [{ id: 'dried_meat', name: 'Dried meat', units: 10, kcalEach: 400 }];
    const mr = Math.random; if (dice != null) Math.random = () => dice;
    try { G.tbPlayerTalk(h.key, tactic); } finally { Math.random = mr; }
    return h.talkStun > 0 ? 'stunned' : h.fled ? 'fled' : h.enraged && !(o && o.enraged) ? 'enraged' : 'nothing';
  };

  T.section('no coin');
  const tries = [['beg', { trust: 10 }, { hp: 60 }], ['reason', { trust: 30 }, {}, { uprising: true }], ['lie', { fear: 40 }, {}], ['intimidate', {}, { hp: 40 }], ['bribe', { hunger: 55 }, {}], ['taunt', {}, { hp: 55 }]];
  const same = tries.map(([t, st, o, f]) => [say(t, st, o, f, 0), say(t, st, o, f, 0.999)]);
  T.ok('every word does the same whatever the dice', same.every(([a, b]) => a === b), JSON.stringify(same));

  T.section('beg');
  T.ok('to someone who likes you, a plea lands', say('beg', { trust: 60 }) === 'stunned');
  T.ok('to someone who barely knows you, whole, it does not', say('beg', { trust: 10 }) === 'nothing');
  T.ok('hurt, they hear it', say('beg', { trust: 10 }, { hp: 40 }) === 'stunned');
  T.ok('once a fight: heard before, the next plea does not land', say('beg', { trust: 60 }, { _heardBeg: true }) === 'nothing');

  T.section('reason');
  T.ok('here for the village\'s vote and not hostile to you, reason lands', say('reason', { trust: 30 }, {}, { uprising: true }) === 'stunned');
  T.ok('with their own grievance, it does not', say('reason', { trust: 30 }) === 'nothing');
  T.ok('if you struck first, they can be reasoned with', say('reason', { trust: 30 }, {}, { aggressor: 'player' }) === 'stunned');
  T.ok('someone who likes you hears it whatever brought them', say('reason', { trust: 60 }) === 'stunned');

  T.section('the System lie');
  T.ok('the frightened believe it', say('lie', { fear: 60 }) === 'stunned');
  T.ok('the unafraid laugh', say('lie', { fear: 10 }) === 'nothing');

  T.section('threat');
  T.ok('badly hurt, a threat sends them running', say('intimidate', {}, { hp: 25 }) === 'fled');
  T.ok('frightened, it sends them running', say('intimidate', { fear: 60 }) === 'fled');
  T.ok('whole and unafraid, it only angers them', say('intimidate', {}, { hp: 90 }) === 'enraged');
  T.ok('in between, nothing', say('intimidate', {}, { hp: 50 }) === 'nothing');

  T.section('bribe and taunt');
  T.ok('the hungry take the food and go', say('bribe', { hunger: 70 }) === 'fled');
  T.ok('the fed kick it aside', say('bribe', { hunger: 20 }) === 'nothing');
  T.ok('a taunt stalls the hurt', say('taunt', {}, { hp: 40 }) === 'stunned');
  T.ok('a taunt enrages the whole', say('taunt', {}, { hp: 90 }) === 'enraged');
  T.ok('past hearing, not even a friend\'s plea lands', say('beg', { trust: 60 }, { enraged: true }) === 'nothing');

  T.section('the card');
  set({ trust: 30, fear: 60 }); const h = person({ hp: 80 }); fight(h);
  const fc = G.fightChoices();
  const beg = (fc.choices || []).find(c => c.id === `act:talk:${h.key}:beg`);
  T.ok('the card says how they look and how they stand with you', !!beg && /They look frightened/.test(beg.promise) && /wary of you/.test(beg.promise), beg && beg.promise);
  const temps = ['steady', 'bold', 'cautious', 'warm', 'prickly', 'gentle', 'withdrawn'];
  T.ok('and never their temper', !!beg && !temps.some(t => new RegExp('\\b' + t + '\\b', 'i').test(beg.promise)), beg && beg.promise);

  T.section('they speak once, by why they are here');
  const speaks = (st, o, f) => { set(st || {}); const x = person(Object.assign({ _talked: false, _begged: false }, o)); fight(x, Object.assign({ turnIdx: 1 }, f)); G.tbHostileTurn(x); return !!x._talked; };
  T.ok('sent by the vote, they speak first', speaks({}, { hp: 95 }, { uprising: true }));
  T.ok('a stranger, whole, with their own grievance, says nothing', !speaks({ trust: 10 }, { hp: 95 }));
  T.ok('hurt, they speak', speaks({ trust: 10 }, { hp: 70 }));
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
