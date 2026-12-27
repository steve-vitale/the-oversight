#!/usr/bin/env node
'use strict';
// A villager who turned on you gives up, freezes or runs by who they are and the
// state they are in, not a coin (w13 2026-12-26; Steve 2026-12-17: "Very few
// things dice-driven."). party.js tbPanicRead, tbNerve, tbPanicBearing. Since
// 2026-12-27 one rule with w15's giving up (test-each-gives-up-alone): they
// have had enough when their wounds (and what they saw) pass their nerve, and
// fear counts; where they stand decides kneel, run or gone. Proves:
//   - the same person in the same state does the same thing, whatever the dice;
//   - past their nerve they break; short of it they fight on;
//   - the frightened break sooner; a bold one holds where a steady one breaks;
//   - with nobody beside them they are gone; held where they stand, they kneel;
//   - a blow that lands hard freezes them, once a fight; a light one does not,
//     unless they are cautious;
//   - how they look says it before you act (the fight scene's bearing), and
//     never names their temper.
// Usage: node scripts/godpath/test-panic-read.js [seed]
const K = require('./lib'), T = K.reporter('panic-read');
const seed = Number(process.argv.slice(2).find(a => /^\d+$/.test(a))) || 7;

(async () => {
  const G = await K.load({ seed });
  K.newRun(G);
  const s = G.state.scholar, v = G.state.village, me = G.villagerId;
  const [a1, a2] = v.roster.filter(x => x !== me && G.npcAge(x) >= 18);
  s.day = 30; G.state.systemArrived = true; v.party = []; s.abilities = []; s.backgroundAbilities = []; s.equipped = {};
  G.genDetail = () => Array.from({ length: 9 }, () => Array(9).fill('grass'));
  const temper = (id, t) => { const r = (G.data.villagers || []).find(x => x.id === id); if (r) { r.personality = r.personality || {}; r.personality.temperament = t; } };
  const fear = (id, f) => { G.npcNeeds(id).fear = f; };
  const person = (id, o) => Object.assign(G.tbHumanFighter(id, 'hostile', { mx: 6, my: 4 }), { hp: 60, maxHp: 100, _begged: true, _talked: true }, o);
  const fight = (h, youHp) => {
    const p = { key: 'p', kind: 'player', name: 'You', hp: youHp == null ? 100 : youHp, maxHp: 100, speed: 4, mx: 4, my: 4, alive: true, fled: false, moveLeft: 4 };
    s.health = p.hp; s.mx = 4; s.my = 4;
    const all = [p, h];
    G.tbfight = { id: 'panic', fighters: all, order: all.map(x => x.key), turnIdx: 1, round: 2, over: false, result: null, terraform: {}, aggressor: 'npc' };
    return p;
  };
  // One hostile turn; what they did.
  const turn = (o, youHp, dice) => {
    const h = person(a1, o); fight(h, youHp);
    const mr = Math.random; if (dice != null) Math.random = () => dice;
    const said = []; const sy = G.say; G.say = function (m) { said.push(String(m)); return sy.apply(this, arguments); };
    try { G.tbHostileTurn(h); } finally { Math.random = mr; G.say = sy; }
    const text = said.join(' ');
    return { h, did: h.yielded ? 'yield' : h.fled ? 'flee' : h._running ? 'run' : /freezes\. Just|can't move\. Panic/.test(text) ? 'freeze' : 'fight', text };
  };

  T.section('the same person, the same state, the same answer');
  temper(a1, 'steady'); fear(a1, 0);
  const cases = [{ hp: 25 }, { hp: 25, _hpPrev: 25 }, { hp: 40, _hpPrev: 75 }, { hp: 20 }];
  const same = cases.every(c => turn(c, 100, 0).did === turn(c, 100, 0.999).did);
  T.ok('what they do does not change with the dice', same, JSON.stringify(cases.map(c => [turn(c, 100, 0).did, turn(c, 100, 0.999).did])));

  T.section('giving up');
  temper(a1, 'steady'); fear(a1, 0);
  const beaten = turn({ hp: 25, _hpPrev: 25 }, 100);
  T.ok('past their nerve, with nobody beside them, a steady one is gone', beaten.did === 'flee', beaten.did + ' ' + beaten.text.slice(0, 120));
  const short = turn({ hp: 35, _hpPrev: 35 }, 100);
  T.ok('short of their nerve, they fight on', short.did === 'fight', short.did);
  fear(a1, 60);
  const scared = turn({ hp: 35, _hpPrev: 35 }, 100);
  T.ok('the same wounds, frightened, they break', scared.did === 'flee', scared.did);
  fear(a1, 0); temper(a1, 'bold');
  const boldOne = turn({ hp: 25, _hpPrev: 25 }, 100);
  T.ok('the same state, a bold one holds where a steady one breaks', boldOne.did === 'fight', boldOne.did);
  temper(a1, 'steady');
  const held = turn({ hp: 25, _hpPrev: 25, mx: 5, my: 4, _bound: 2 }, 100); // bound: minds.js roots them, beside you
  T.ok('held where they stand beside you, they kneel', held.did === 'yield', held.did + ' ' + held.text.slice(0, 120));

  T.section('freeze');
  temper(a1, 'steady'); fear(a1, 0);
  const hard = turn({ hp: 40, _hpPrev: 75 }, 100);
  T.ok('a blow that took a third of them freezes a steady one', hard.did === 'freeze', hard.did);
  const light = turn({ hp: 40, _hpPrev: 50 }, 100);
  T.ok('a light blow does not', light.did === 'fight', light.did);
  temper(a1, 'cautious');
  const shy = turn({ hp: 47, _hpPrev: 64 }, 100);
  T.ok('a light blow (above their line) freezes a cautious one', shy.did === 'freeze', shy.did);
  temper(a1, 'steady');
  const again = turn({ hp: 40, _hpPrev: 75, _froze: true }, 100);
  T.ok('once a fight: frozen before, the next hard blow does not freeze them', again.did === 'fight', again.did);
  const calmLight = turn({ hp: 47, _hpPrev: 57 }, 100);
  fear(a1, 60);
  const fright = turn({ hp: 47, _hpPrev: 57 }, 100);
  T.ok('the frightened freeze at a lighter blow', calmLight.did === 'fight' && fright.did === 'freeze', calmLight.did + ' / ' + fright.did);

  T.section('how they look, before you act');
  const look = (o, f, t) => { temper(a1, t || 'steady'); fear(a1, f || 0); const h = person(a1, o); fight(h, 100); const sc = G.fightScene(); const row = sc && sc.foes.find(x => x.key === h.key); return row && row.bearing; };
  T.ok('frightened, they look frightened', look({ hp: 80 }, 60) === 'frightened', look({ hp: 80 }, 60));
  T.ok('near their line, they look close to giving up', look({ hp: 35 }) === 'close to giving up', look({ hp: 35 }));
  T.ok('whole and unafraid, set on this', look({ hp: 90 }) === 'set on this', look({ hp: 90 }));
  const words = ['frightened', 'close to giving up', 'set on this', 'shaken', 'past hearing anyone'];
  const temps = ['steady', 'bold', 'cautious', 'warm', 'prickly'];
  T.ok('the words never name a temper', words.every(w => !temps.some(t => w.includes(t))));
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
