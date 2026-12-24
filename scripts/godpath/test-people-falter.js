#!/usr/bin/env node
'use strict';
// A stun or a falter costs a person who came at you what it costs anything
// else, and wears off (minds.js, statusEffects.js seSpend, 2026-12-24). Their
// turns never read either: they struck on, and stayed "controlled" for the
// whole fight, so a knife opened a wound with every blow.
// Usage: node scripts/godpath/test-people-falter.js [seed]
const K = require('./lib'), T = K.reporter('people-falter');
const seed = Number(process.argv.slice(2).find(a => /^\d+$/.test(a))) || 7;

(async () => {
  const G = await K.load({ seed });
  K.newRun(G);
  const s = G.state.scholar, v = G.state.village;
  const [a1, a2] = v.roster.filter(x => x !== G.villagerId && G.npcAge(x) >= 18);
  s.day = 30; G.state.systemArrived = true; v.party = []; s.abilities = []; s.backgroundAbilities = [];
  const D = id => Object.assign(JSON.parse(JSON.stringify((G.data.items.items || G.data.items).find(x => x.id === id))), { itemId: id, units: 1 });
  s.equipped = { melee: D('stone_knife') };
  G.genDetail = () => Array.from({ length: 9 }, () => Array(9).fill('grass'));
  let blows = 0; const hit = G.tbDamage; G.tbDamage = function () { blows++; return hit.apply(this, arguments); };
  let p; const after = G.tbAfterPlayerAction; G.tbAfterPlayerAction = () => {};
  const fight = (o) => {
    p = { key: 'p', kind: 'player', name: 'You', hp: 100, maxHp: 100, speed: 4, mx: 4, my: 4, alive: true, fled: false, moveLeft: 4 }; s.health = 100; s.mx = 4; s.my = 4;
    G.over = false; if (!v.roster.includes(a1)) v.roster.push(a1); (v.health = v.health || {})[a1] = 100; G.getPerson(a1).dead = false;
    const h = Object.assign(G.tbHumanFighter(a1, 'hostile', { mx: 5, my: 4 }), { hp: 100, maxHp: 100, _begged: true, _talked: true }, o);
    const all = [p, h]; G.tbfight = { id: 'falter', betrayal: true, betrayer: a1, fighters: all, order: all.map(x => x.key), turnIdx: 0, round: 2, over: false, result: null, terraform: {} };
    return h;
  };
  const turn = h => { blows = 0; const at = h.mx; G.tbHostileTurn(h); return { blows, moved: h.mx !== at }; };
  const stab = h => { p.acted = false; h.hp = 100; if (h.statuses) h.statuses = h.statuses.filter(x => x.id !== 'bleed'); G.tbPlayerStrike(h.key); return G.hasStatus(h, 'bleed'); };

  let h = fight();
  T.ok('control: standing beside you, they strike', turn(h).blows === 1);
  T.ok('control: and the knife finds no gap', !stab(h));
  for (const [name, put] of [['a stun', x => G.applyStatus(x, 'stun', { turns: 1, source: 'a cry' })], ['a falter', x => G.applyControl(x, 'hesitate', 1, { mode: 'max' })]]) {
    T.section(name);
    h = fight(); put(h);
    T.ok('the knife finds the gap while it lasts', !!stab(h));
    T.ok('it costs them the turn', turn(h).blows === 0);
    T.ok('and only one: they strike again', turn(h).blows === 1);
    T.ok('and the gap is closed', !stab(h));
  }
  T.section('tied, or rooted');
  h = fight({ mx: 8, my: 4 }); T.ok('control: free, they come on', turn(h).moved);
  h = fight({ mx: 8, my: 4 }); G.applyControl(h, 'bound', 2);
  T.ok('they do not come on for as long as the rope holds', !turn(h).moved && !turn(h).moved && turn(h).moved);
  h = fight(); G.applyControl(h, 'bound', 2);
  T.ok('but their hands are free', turn(h).blows === 1);
  h = fight({ hp: 5, mx: 8, my: 4, _yielded: true }); G.applyControl(h, 'bound', 40);
  const mr = Math.random; Math.random = () => 0.35; for (let i = 0; i < 6; i++) G.tbHostileTurn(h); const tied = h.fled;
  h = fight({ hp: 5, mx: 8, my: 4, _yielded: true }); for (let i = 0; i < 6 && !h.fled; i++) G.tbHostileTurn(h); Math.random = mr;
  T.ok('and nobody tied runs away (control: untied, they do)', !tied && h.fled === true, tied + ' ' + h.fled);

  T.section('slowed, or afraid');
  h = fight({ mx: 8, my: 4 }); const x0 = h.mx; G.tbHostileTurn(h); const free = x0 - h.mx;
  h = fight({ mx: 8, my: 4 }); G.applyStatus(h, 'slow', { source: 'a stone' }); G.tbHostileTurn(h);
  T.ok('slowed, they come on more slowly', free >= 2 && 8 - h.mx < free && 8 - h.mx >= 1, free + ' ' + (8 - h.mx));
  const fz = G.seFizzle; let asked = 0; G.seFizzle = function (f) { asked++; return G.hasStatus(f, 'fear'); };
  h = fight(); G.applyStatus(h, 'fear', { source: 'the plate' });
  T.ok('afraid, the turn can slip as it does for a beast, and it passes', turn(h).blows === 0 && asked === 1 && turn(h).blows + turn(h).blows > 0, String(asked));
  G.seFizzle = fz;

  T.section('one reader');
  const real = G.seSpend; const read = []; G.seSpend = function (f, k) { if ((f[k] || 0) > 0) read.push(f.key + ':' + k); return real.apply(this, arguments); };
  h = fight({ stunned: 1 }); G.tbHostileTurn(h);
  const w = Object.assign(G.tbHumanFighter(a2, 'villager', { mx: 3, my: 4 }), { stunned: 1 }); G.tbfight.fighters.push(w); G.tbVillagerTurn(w);
  const mdef = JSON.parse(JSON.stringify(G.data.monsters.find(m => m.name === 'Dustboar'))); const m = { key: 'm_0', kind: 'monster', name: 'The beast', mdef, hp: 200, maxHp: 200, speed: 3, mx: 7, my: 7, alive: true, fled: false, stunned: 1 }; G.tbfight.fighters.push(m); G.tbMonsterTurn(m);
  const x = Object.assign(G.apBuildFighter('howl', 0, 0), { stunned: 1, mx: 0, my: 0 }); G.tbfight.fighters.push(x); G.tbAlienTurn(x);
  T.ok('theirs, yours, a beast\'s and a stranger\'s', [h, w, m, x].every(o => read.includes(o.key + ':stunned') && !o.stunned), read.join(' '));
  G.seSpend = real;

  T.section('a wound bleeds on every turn, a lost one too');
  const adv = G.tbAdvance, holds = G.tbHoldTurn; G.tbAdvance = () => {}; G.tbHoldTurn = () => false; // nobody stops it
  const bodies = () => {
    if (!v.roster.includes(a2)) v.roster.push(a2); G.getPerson(a2).dead = false; v.health[a2] = 100;
    const a = fight({ _bound: 99 });
    const f1 = G.tbHumanFighter(a2, 'villager', { mx: 3, my: 4 }), m1 = Object.assign({}, m, { hp: 200, stunned: 0, statuses: [] }), x1 = Object.assign(G.apBuildFighter('howl', 0, 0), { mx: 0, my: 0 });
    for (const b of [f1, m1, x1]) { b.speed = 0; G.tbfight.fighters.push(b); G.tbfight.order.push(b.key); }
    return [['an attacker', a, () => G.tbHostileTurn(a)], ['a friend', f1, () => G.tbVillagerTurn(f1)], ['a beast', m1, () => G.tbMonsterTurn(m1)], ['a stranger', x1, () => G.tbAlienTurn(x1)],
      ['you', p, () => { G.tbfight.turnIdx = 0; G.tbBeginTurn(); }]];
  };
  G.tbDamage = () => 0; // only the wound takes anything
  for (let i = 0; i < 5; i++) for (const stun of [false, true]) {
    const run = (hp, stacks) => {
      const [name, b, go] = bodies()[i]; b.hp = hp; if (b === p) s.health = hp;
      G.applyStatus(b, 'bleed', { source: 'a cut' }); b.statuses.find(q => q.id === 'bleed').stacks = stacks;
      const lose = () => { if (stun) { G.applyStatus(b, b === p ? 'stun_full' : 'stun', { turns: 1, source: 'a cry', silent: true }); } };
      lose(); go(); const one = b.hp, up = b.alive; lose(); b.acted = b.fled = false; go(); // whoever ran is brought back: this asks about the wound
      return { name, one, up, two: b.hp, owed: b.stunned || 0, left: (b.statuses.find(q => q.id === 'bleed') || {}).turnsLeft };
    };
    const slow = run(60, 1), fast = run(4, 3);
    T.ok(`${slow.name}${stun ? ', stunned' : ''}: once a turn`, slow.one === 56 && slow.two === 52 && slow.left === 1 && !slow.owed, JSON.stringify(slow));
    T.ok(`${slow.name}${stun ? ', stunned' : ''}: a new wound does not finish them, the next tick does`, fast.one === 1 && fast.up && fast.two === 0, JSON.stringify(fast));
  }
  G.tbAdvance = adv; G.tbHoldTurn = holds; G.tbDamage = hit;

  T.section('on the phone');
  // The paced turns the phone uses took an attacker for a beast and threw.
  h = fight(); s.health = p.hp = 100; const errs = [], warn = console.warn; console.warn = (...w) => { errs.push(w.map(String).join(' ')); };
  let took = 0; const ht = G.tbHostileTurn; G.tbHostileTurn = function (q) { if (q === h) took++; return ht.apply(this, arguments); };
  G.tbAdvanceAsync(); for (let i = 0; i < 60 && !(took && G.tbIsPlayerTurn()); i++) await new Promise(r => setTimeout(r, 100));
  console.warn = warn; G.tbHostileTurn = ht;
  T.ok('somebody who attacks you takes their own turn', took === 1 && !errs.some(e => /turn failed/.test(e)), took + ' ' + errs.join(' | ').slice(0, 200));
  G.tbDamage = hit; G.tbAfterPlayerAction = after; G.tbfight = null;
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
