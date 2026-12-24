#!/usr/bin/env node
'use strict';
// People who come at you bleed like anyone else (minds.js, 2026-12-24). Their
// turns never ticked it: a knife opened a wound that did nothing. One rule both
// ways: it ticks at the start of their turn, a new wound's first tick finishes
// nobody, they may hold their own or each other's by the same judgment as
// yours, and one who bleeds out dies as somebody you killed.
// Usage: node scripts/godpath/test-people-bleed.js [seed]
const K = require('./lib'), T = K.reporter('people-bleed');
const seed = Number(process.argv.slice(2).find(a => /^\d+$/.test(a))) || 7;

(async () => {
  const G = await K.load({ seed });
  K.newRun(G);
  const s = G.state.scholar, v = G.state.village, me = G.villagerId;
  const [a1, a2, a3] = v.roster.filter(x => x !== me && G.npcAge(x) >= 18);
  s.day = 30; G.state.systemArrived = true; v.party = []; s.abilities = []; s.backgroundAbilities = []; s.equipped = {};
  G.genDetail = () => Array.from({ length: 9 }, () => Array(9).fill('grass'));
  const person = (id, kind, o) => Object.assign(G.tbHumanFighter(id, kind, { mx: 6, my: 4 }), { hp: 60, maxHp: 100, _begged: true, _talked: true }, o);
  const fight = (...others) => {
    const p = { key: 'p', kind: 'player', name: 'You', hp: 100, maxHp: 100, speed: 4, mx: 4, my: 4, alive: true, fled: false, moveLeft: 4 };
    s.health = 100; s.mx = 4; s.my = 4;
    const all = [p, ...others];
    G.tbfight = { id: 'people', fighters: all, order: all.map(x => x.key), turnIdx: 0, round: 2, over: false, result: null, terraform: {}, aggressor: 'npc' };
    return p;
  };
  const cut = o => { G.applyStatus(o, 'bleed', { source: 'the knife', by: 'p', silent: true }); return o; };
  const hpTick = G.seDef('bleed').tick.hp, temper = G.lureTemper, aff = G.pairAffinity; let hot = true, dislike = 0;
  G.lureTemper = () => hot ? 'hot' : 'steady'; G.pairAffinity = () => dislike;
  let blows = 0; const hit = G.tbDamage; G.tbDamage = function () { blows++; return hit.apply(this, arguments); };

  T.section('it bleeds them');
  let h = cut(person(a1, 'hostile')); fight(h, person(a2, 'hostile', { mx: 8, my: 8 })); G.tbHostileTurn(h);
  T.ok('once, at the start of their turn', h.hp === 60 - hpTick, String(h.hp));
  h = cut(person(a1, 'hostile', { talkStun: 1 })); fight(h, person(a2, 'hostile', { mx: 8, my: 8 })); G.tbHostileTurn(h);
  T.ok('and when words have stopped them', h.hp === 60 - hpTick, String(h.hp));
  h = person(a1, 'hostile'); fight(h, person(a2, 'hostile', { mx: 8, my: 8 })); G.tbHostileTurn(h);
  T.ok('control: no wound, no loss', h.hp === 60);

  T.section('and can finish them, not at once');
  const deaths = []; const rd = G.registerDeath; G.registerDeath = function (d) { deaths.push(d); return rd.apply(this, arguments); };
  const events = []; const ve = G.villageEvent; G.villageEvent = function (k) { events.push(k); return ve.apply(this, arguments); };
  h = cut(person(a1, 'hostile', { hp: 3 })); const w = person(a2, 'hostile', { mx: 8, my: 8 }); fight(h, w); G.seTickFighter(h);
  T.ok('the first tick leaves them one', h.alive && h.hp === 1 && !deaths.length);
  blows = 0; G.tbHostileTurn(h);
  T.ok('the next is their death, and they strike nobody', !h.alive && blows === 0);
  T.ok('it is on record as yours, once, and as self-defense when they came first', deaths.filter(d => d.kind === 'person' && d.villagerId === a1).length === 1 && deaths[0].killerId === me && deaths[0].justified === true && events.filter(k => k === 'murder').length === 1, JSON.stringify(deaths.map(d => [d.kind, d.villagerId, d.justified])));
  G.registerDeath = rd; G.villageEvent = ve;

  T.section('they hold wounds too');
  hot = false;
  h = cut(person(a2, 'hostile', { hp: 5 })); fight(h, person(a3, 'hostile', { mx: 8, my: 8 })); blows = 0; G.tbHostileTurn(h);
  T.ok('their own, for their turn', h.alive && !G.hasStatus(h, 'bleed') && blows === 0);
  hot = true; h = cut(person(a2, 'hostile', { hp: 9 })); fight(h, person(a3, 'hostile', { mx: 8, my: 8 })); G.tbHoldTurn(h);
  T.ok('control: not a hot head', !!G.hasStatus(h, 'bleed'));
  let o = person(a3, 'hostile', { mx: 6, my: 6 }); h = cut(person(a2, 'hostile', { hp: 5 })); fight(h, o); G.tbHostileTurn(o);
  T.ok('each other\'s', !G.hasStatus(h, 'bleed'));
  dislike = -2; o = person(a3, 'hostile', { mx: 6, my: 6 }); h = cut(person(a2, 'hostile', { hp: 5 })); fight(h, o); G.tbHoldTurn(o);
  T.ok('control: not for someone they are set against', !!G.hasStatus(h, 'bleed')); dislike = 0;
  o = person(a3, 'hostile', { mx: 5, my: 5 }); const p = fight(o, person(a2, 'villager', { hp: 5, mx: 5, my: 4 })); cut(G.tbfight.fighters[2]); p.hp = 5; cut(p); G.tbHoldTurn(o);
  T.ok('never yours or your people\'s', !!G.hasStatus(p, 'bleed') && !!G.hasStatus(G.tbfight.fighters[2], 'bleed'));
  o = person(a3, 'villager', { mx: 5, my: 5 }); h = cut(person(a2, 'hostile', { hp: 5, mx: 5, my: 4 })); fight(o, h); G.tbHoldTurn(o);
  T.ok('nor yours theirs', !!G.hasStatus(h, 'bleed'));

  G.lureTemper = temper; G.pairAffinity = aff; G.tbDamage = hit; G.tbfight = null;
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
