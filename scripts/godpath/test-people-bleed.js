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

  T.section('and you can spare them');
  const nt = G.npcTemper; let how = 'steady'; G.npcTemper = () => how; const ends = []; const te = G.tbEnd; G.tbEnd = function (r) { ends.push(r); this.tbfight.over = true; };
  const after = G.tbAfterPlayerAction; G.tbAfterPlayerAction = () => {}; // what they do next is their own turn
  const near = (hp, o) => { h = cut(person(a2, 'hostile', Object.assign({ hp, mx: 5, my: 4 }, o))); const q = fight(h); ends.length = 0; return q; };
  const spare = () => G.fightChoices().choices.find(c => c.id === 'act:hold:' + h.key);
  near(5); let row = G.fightScene().bleeding[0], c = spare();
  T.ok('the card says they are bleeding their last', row && row.key === h.key && row.ends && /is bleeding, and has little left/.test(row.text), JSON.stringify(row));
  T.ok('and offers your hands, saying what happens without', !!c && c.check.kind === 'spare' && c.check.ends && /bleed to death without it/.test(c.promise), JSON.stringify(c));
  T.ok('it stops, and that is where the fight ends', G.fightChoose(c.id).ok && h.alive && !G.hasStatus(h, 'bleed') && h.yielded === true && ends.join() === 'betrayal_yielded', ends.join());
  how = 'bold'; const p2 = near(5); G.tbHoldWound(h.key);
  T.ok('a bold one lives and does not yield', h.alive && !G.hasStatus(h, 'bleed') && !h.yielded && !ends.length && p2.acted); how = 'steady';
  near(60); G.tbHoldWound(h.key);
  T.ok('nor does one who was not dying', !G.hasStatus(h, 'bleed') && !h.yielded && !ends.length);
  near(5, { mx: 7 }); T.ok('control: out of reach it is shown, not offered', !spare() && G.fightScene().bleeding.length === 1);

  T.section('whoever kneels, and whoever bleeds');
  const tr = v.trust = v.trust || {}; hot = false;
  const met = (hurt, helper) => { G.applyStatus(hurt, 'bleed', { source: 'x', by: 'x', silent: true }); const q = fight(hurt, helper); ends.length = 0; G.tbHoldTurn(helper); return q; };
  let x = person(a2, 'hostile', { hp: 5, mx: 5, my: 4 }), y = person(a3, 'villager', { mx: 5, my: 5 }); dislike = 25; met(x, y);
  T.ok('a friend of yours stops the wound of an attacker dear to them, and that ends it', !G.hasStatus(x, 'bleed') && x.yielded && ends.join() === 'betrayal_yielded');
  x = person(a2, 'villager', { hp: 5, mx: 5, my: 4 }); y = person(a3, 'hostile', { mx: 5, my: 5 }); met(x, y);
  T.ok('an attacker does the same for one of yours, and is done fighting', !G.hasStatus(x, 'bleed') && y.yielded && !x.yielded && ends.join() === 'betrayal_yielded');
  dislike = 0; x = person(a2, 'villager', { hp: 5, mx: 5, my: 4 }); y = person(a3, 'hostile', { mx: 5, my: 5 }); met(x, y);
  T.ok('control: not for somebody they do not care for', !!G.hasStatus(x, 'bleed') && !ends.length);
  for (const [t0, want] of [[60, true], [10, false]]) {
    tr[a3] = t0; y = person(a3, 'hostile', { mx: 5, my: 5 }); const q = fight(y); q.hp = 5; s.health = 5; cut(q); ends.length = 0; G.tbHoldTurn(y);
    T.ok(want ? 'yours, from one who trusted you' : 'control: not from one who never did', !G.hasStatus(q, 'bleed') === want && (ends.join() === 'betrayal_yielded') === want);
  }
  G.tbEnd = te; G.npcTemper = nt; G.tbAfterPlayerAction = after;

  const strike = (...foes) => { fight(...foes); return G.fightChoices().choices.filter(c => c.id.startsWith('act:strike:')).map(c => c.label); };
  const c1 = person(a2, 'hostile', { mx: 5, my: 4 }), c2 = person(a3, 'hostile', { mx: 4, my: 5 }), one = strike(c1), two = strike(c1, c2);
  T.ok('the card calls one attacker "them", and names two as people are named', one.length === 1 && /^\S+ them\b/.test(one[0]) && two.length === 2 && two.every((l, i) => l.includes([c1, c2][i].name)), JSON.stringify([one, two]));

  G.lureTemper = temper; G.pairAffinity = aff; G.tbDamage = hit; G.tbfight = null;
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
