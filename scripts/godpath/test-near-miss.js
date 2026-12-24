#!/usr/bin/env node
// Someone met a stranger and lived (2026-12-24). A refusal of death asked
// off the screen kept a villager alive and nobody at Haven heard a word.
// Proves on the real engine:
//   - the survivor remembers it, it is told at the next first light, and they
//     say it when asked;
//   - it goes round from them, and from whoever stood there in a fight;
//   - the bearer's own is told by whoever saw it, and by nobody if alone;
//   - it is what they saw: a stranger, never a name or what they are, even
//     when you know.
// Usage: node scripts/godpath/test-near-miss.js [seed]
'use strict';
const K = require('./lib'), T = K.reporter('near-miss');
const seed = Number(process.argv.slice(2).find(a => /^\d+$/.test(a))) || 9;

(async () => {
  const G = await K.load({ seed });
  let s, v, me, id, other, third;
  const fresh = held => {
    G.over = false; G.won = false; G.tbfight = null; K.newRun(G);
    s = G.state.scholar; v = G.state.village; me = G.villagerId;
    [id, other, third] = v.roster.filter(x => x !== me && G.npcAge(x) >= 18);
    s.day = 85; s.health = 100; s.kcal = 2400; s.abilities = []; s.backgroundAbilities = [];
    G.state.systemArrived = true; v.memory = {}; v.gossip = []; G.state.nightWord = null;
    v.health = { [id]: 100, [other]: 100 }; v.npcAbilities = { [id]: held || [] };
    v.pantry = [{ name: 'Prepared stores', units: 200, kcalEach: 500, safe: true, spoilDay: 9999 }];
    const h = G.favorHomePoint(); G.map.px = h.x; G.map.py = h.y;
    G.apState().known = { vex_marlowe: 'x' };
  };
  const memory = x => ((v.memory || {})[x] || []).filter(m => m.t === 'left_for_dead');
  const news = () => (v.gossip || []).filter(g => g.action === 'near_miss');
  const prey0 = G.apPlaygroundPrey;
  const caught = held => {
    fresh(held); G.apPlaygroundPrey = () => id; G.apState().lastVillagerKillDay = -999;
    try { G.apPlaygroundKill('vex_marlowe', 'villager'); } finally { G.apPlaygroundPrey = prey0; }
    s.day += 1; G.dayPart = 0;
  };
  // What someone says when asked what they have heard, with nothing else going round.
  const rnd = Math.random;
  const ask = who => { v.gossip = news(); const says = K.captureSays(G), n = says.length; Math.random = () => 0.99; try { G.askAbout(who, 'gossip', { inConvo: true, skipSigs: [] }); } finally { Math.random = rnd; } return says.slice(n).join(' '); };

  caught([]);
  T.ok('control: someone who dies out there is no near miss', !v.roster.includes(id) && !news().length && !memory(id).length);
  caught(['molt']);
  const word = G.nightWord().map(w => w.text).join(' ');
  T.ok('they remember it', v.roster.includes(id) && memory(id).length === 1);
  T.ok('it is told at first light', /met a stranger and barely walked away/.test(word), word);
  T.ok('it is on their mind when you talk', (() => { const e = G.t2LatelyEvent(id); return !!e && e.kind === 'threat' && e.own === true && /barely/.test(e.note); })());
  const own = ask(id);
  T.ok('asked, they say it themselves', /"I met a stranger and barely walked away\."/.test(own), own);
  T.ok('nobody else knows yet', news()[0].heard.join() === id);
  Math.random = () => 0; try { G.spreadGossip(); } finally { Math.random = rnd; }
  const next = news()[0].heard.find(x => x !== id), told = next ? ask(next) : '';
  T.ok('and then it goes round', !!next && /Did you hear\?.* met a stranger and barely walked away/.test(told), told);
  const all = [word, own, told, memory(id)[0].note].join(' ');
  T.ok('a stranger, and never more, even when you know who', !/vex|marlowe|alien|player/i.test(all), all);

  // In a fight.
  const fight = (n, whose) => {
    fresh(); const party = [id, other].slice(0, n), who = whose === 'them' ? id : whose; v.party = party;
    const m = Object.assign(G.apBuildFighter('vex_marlowe', 6, 4));
    const p = { key: 'p', kind: 'player', name: 'You', hp: 60, maxHp: 100, alive: true, fled: false, mx: 4, my: 4 };
    const vs = party.map((x, i) => ({ key: 'v_' + i, kind: 'villager', villagerId: x, name: G.displayName(x), hp: 60, maxHp: 100, alive: true, fled: false, mx: 3, my: 3 + i }));
    G.tbfight = { id: 'nm', over: false, round: 2, fighters: [p, m, ...vs], order: ['p', m.key, ...vs.map(x => x.key)], turnIdx: 0 };
    const t = who === 'you' ? p : vs.find(x => x.villagerId === who);
    if (t && who === 'you') { s.abilities = [{ id: 'second_wind', level: 1 }]; t.hp = 0; t.alive = false; s.health = 0; G.tbEndCheck(); }
    else if (t) { v.npcAbilities[who] = ['second_wind']; t.hp = 0; G.tbWouldFall(t); }
    if (G.tbfight && !G.tbfight.over) { m.fled = true; m._wantsRetreat = true; G.tbEnd('won'); }
    return t;
  };
  const quiet = fight(2, null);
  T.ok('control: a fight nobody nearly died in is not that news', !quiet && !news().length && !memory(id).length);
  const t1 = fight(2, 'them');
  T.ok('someone who nearly fell beside you is talked about by both of them', t1.hp > 0 && memory(id).length === 1 && news().length === 1 && news()[0].heard.slice().sort().join() === [id, other].sort().join(), JSON.stringify([t1.hp, news()]));
  T.ok('you were there, so it is not brought to you as news', !G.nightWord().some(w => /met a stranger/.test(w.text)));
  const t2 = fight(1, 'you'), said = news().length ? ask(id) : '';
  T.ok('your own is told by whoever saw it', t2.hp > 0 && news().length === 1 && /"You met a stranger and barely walked away/.test(said), JSON.stringify([t2.hp, t2._nearMiss, news(), said]));
  const t3 = fight(0, 'you');
  T.ok('control: alone out there, nobody at Haven knows', t3.hp > 0 && !news().length, JSON.stringify([t3.hp, news()]));
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
