#!/usr/bin/env node
'use strict';
// Each of them decides alone when they have had enough (w15 2026-12-24).
// One attacker kneeling used to end the fight for all four, on a 55% roll.
// Now: their own wounds, and what they saw happen to their side, against their
// nerve. Nothing is rolled. One with open ground to reach runs for it, so the
// ones here who are to give up are held by the feet (_bound) unless set open. Who gives up is out of it and still there; the
// fight ends when nobody is left in it.
const saves = new Map();
global.localStorage = { getItem: k => saves.get(String(k)) ?? null, setItem: (k, v) => { saves.set(String(k), String(v)); }, removeItem: k => { saves.delete(String(k)); }, key: i => [...saves.keys()][i] || null, get length() { return saves.size; } };
const K = require('./lib');
const seed = Number(process.argv[2]) || 7;
(async () => {
  const G = await K.load({ seed }), T = K.reporter('each-gives-up-alone');
  K.newRun(G); let s; const bind = () => { s = G.state.scholar; }; bind(); s.day = 12; s.knackChosen = true; s.mx = 4; s.my = 4; G.state.systemArrived = true; G.state.village.party = [];
  const cells = {}; G.genDetail = () => Array.from({ length: 9 }, (_, y) => Array.from({ length: 9 }, (_, x) => cells[x + ',' + y] || 'grass'));
  const ids = G.state.village.roster.filter(x => x !== G.villagerId && G.npcAge(x) >= 18).slice(0, 4);
  const temper = {}; const nt = G.npcTemper; G.npcTemper = function (v) { return temper[v] || nt.apply(this, arguments); };
  const said = []; const say = G.say; G.say = function (t) { said.push(String(t)); return say.apply(this, arguments); };
  const ends = []; const te = G.tbEnd; G.tbEnd = function (r) { ends.push(r); return te.apply(this, arguments); };
  G.playerDeath = () => {};
  // Four who came at you, set down where the test needs them.
  function mob(list, tempers) {
    for (const k of Object.keys(cells)) delete cells[k];
    ids.forEach((v, i) => { temper[v] = (tempers || [])[i] || 'steady'; if (!G.state.village.roster.includes(v)) G.state.village.roster.push(v); });
    ends.length = said.length = 0; G.over = false; s.health = 100; G.state.village.justice = null; G.state.village.betrayal = null;
    const p = { key: 'p', kind: 'player', name: 'You', hp: 100, maxHp: 100, speed: 4, mx: 4, my: 4, alive: true, fled: false, moveLeft: 0, acted: false };
    const hs = list.map((o, i) => Object.assign(G.tbHumanFighter(ids[i], 'hostile', { mx: 0, my: 0 }), { hp: 100, maxHp: 100, varmor: 0, _begged: true, _talked: true, _bound: o.hp < 100 && !o.open ? 9 : 0 }, o));
    const all = [p].concat(hs);
    G.tbfight = { id: 'mob', betrayal: true, uprising: true, aggressor: 'npc', betrayer: ids[0], uprisingAttackers: ids.slice(0, hs.length), fighters: all, order: all.map(x => x.key), turnIdx: 0, round: 2, over: false, result: null, terraform: {} };
    G._lastBetrayal = { betrayer: ids[0], aggressor: 'npc', uprising: true, uprisingAttackers: ids.slice(0, hs.length), uprisingAllies: [], witnesses: [] };
    return { p, hs };
  }
  const at = (mx, my, o) => Object.assign({ mx, my }, o);

  T.section('one gives up');
  let m = mob([at(5, 4, { hp: 25 }), at(5, 5), at(3, 3), at(3, 5)]);
  G.tbHostileTurn(m.hs[1]);
  T.ok('control: unhurt, and nothing seen, they fight on', m.hs[1].kind === 'hostile' && !m.hs[1].fled);
  G.tbHostileTurn(m.hs[0]);
  T.ok('they are on their knees, and the fight is not over', m.hs[0].knelt && m.hs[0].alive && !ends.length && G.tbfight && !G.tbfight.over, ends.join());
  T.ok('the others have not given up with them', m.hs.slice(1).every(h => h.kind === 'hostile' && !h.yielded));
  const hp0 = m.p.hp; G.tbTakeTurn(m.hs[0]); T.ok('they do nothing more to you', m.p.hp === hp0 && !m.hs[0].fled);
  const R = G.fightChoices();
  T.ok('they are not offered as somebody to fight', R && !R.choices.concat(R.more || []).some(c => c.id === 'act:strike:' + m.hs[0].key) && !R.scene?.foes?.some(x => x.key === m.hs[0].key), JSON.stringify(R && R.choices && R.choices.map(c => c.id)));

  T.section('no roll');
  const mr = Math.random; let same = true;
  for (const r of [0.01, 0.5, 0.99]) { m = mob([at(5, 4, { hp: 25 }), at(5, 5)]); Math.random = () => r; G.tbHostileTurn(m.hs[0]); Math.random = mr; same = same && m.hs[0].knelt === true; }
  T.ok('the same wounds, the same answer, whatever the dice', same);

  T.section('their own nerve');
  const gives = (temp, hp) => { const q = mob([at(5, 4, { hp }), at(5, 5)], [temp]); Math.random = () => 0.99; G.tbHostileTurn(q.hs[0]); Math.random = mr; return !!q.hs[0].knelt; };
  T.ok('at 40 health the cautious give up; the steady and the bold do not', gives('cautious', 40) && !gives('steady', 40) && !gives('bold', 40));
  T.ok('at 25 the steady do; the bold still do not', gives('steady', 25) && !gives('bold', 25));
  T.ok('at 10 the bold do', gives('bold', 10));

  T.section('what they saw');
  const shaken = (o) => { const q = mob([at(5, 4), at(5, 5, { hp: 60 }), at(3, 3), at(3, 5)]); if (o.wall) for (let y = 0; y < 9; y++) cells['4,' + y] = 'wall'; if (o.wall) { q.hs[1].mx = 0; q.hs[1].my = 5; q.p.mx = 1; q.p.my = 5; } for (const i of o.down) { q.hs[i].alive = false; q.hs[i].hp = 0; } Math.random = () => 0.99; const b = G.tbBroken(q.hs[1]); Math.random = mr; return b; };
  T.ok('control: at 60 health, nobody down, they are not broken', !shaken({ down: [] }));
  T.ok('the one who began it falling breaks them', shaken({ down: [0] }));
  T.ok('one of the others falling does not', !shaken({ down: [2] }));
  T.ok('but two of the others do', shaken({ down: [2, 3] }));
  T.ok('unseen, it does not shake them', !shaken({ down: [0], wall: true }));

  T.section('who began it');
  m = mob([at(5, 4), at(5, 5), at(3, 3)]);
  T.ok('nobody brought a case: the one the mob formed behind', G.tbLeader(G.tbfight) === ids[0]);
  m = mob([at(5, 4), at(5, 5), at(3, 3)]); G.state.village.betrayal = { invites: {}, plots: [], cases: [{ accuser: ids[2], accused: [G.villagerId] }], seq: 1, strangers: [] };
  T.ok('the one who brought the case against you, when they came', G.tbLeader(G.tbfight) === ids[2]);
  m = mob([at(5, 4), at(5, 5)]); G.state.village.betrayal = { invites: {}, plots: [], cases: [{ accuser: ids[3], accused: [G.villagerId] }], seq: 1, strangers: [] };
  T.ok('not when they stayed away', G.tbLeader(G.tbfight) === ids[0]);

  T.section('giving up, or running');
  m = mob([at(8, 0, { hp: 20, open: true }), at(5, 5)]); G.tbHostileTurn(m.hs[0]);
  T.ok('with nobody on them, they run', m.hs[0].fled && !m.hs[0].knelt);

  const far = (a, b) => Math.max(Math.abs(a.mx - b.mx), Math.abs(a.my - b.my));
  const runner = () => { const q = mob([at(5, 4, { hp: 20, open: true }), at(3, 3)]); G.tbHostileTurn(q.hs[0]); return q; };
  m = runner();
  T.ok('with one beside them and open ground, they make for it', m.hs[0]._running && !m.hs[0].knelt && !m.hs[0].fled && far(m.hs[0], m.p) > 1, far(m.hs[0], m.p));
  T.ok('and strike nobody on the way', m.p.hp === 100);
  T.ok('the card says who is running', (G.fightScene().knelt || []).some(t => t === m.hs[0].name + ' is running.'));
  G.tbHostileTurn(m.hs[0]); T.ok('let go, they are gone on their next turn', m.hs[0].fled && !m.hs[0].knelt);
  m = runner(); m.p.mx = m.hs[0].mx - 1; m.p.my = m.hs[0].my; G.tbHostileTurn(m.hs[0]);
  T.ok('run down, they give up', m.hs[0].knelt && !m.hs[0].fled);
  m = mob([at(5, 4, { hp: 20, open: true }), at(3, 3)]); for (let x = 3; x < 8; x++) for (let y = 2; y < 7; y++) if (x === 3 || x === 7 || y === 2 || y === 6) cells[x + ',' + y] = 'wall';
  m.p.mx = 5; m.p.my = 4; m.hs[0].mx = 6; m.hs[0].my = 4; G.tbHostileTurn(m.hs[0]);
  T.ok('hemmed in with nowhere clear of you, they give up', m.hs[0].knelt && !m.hs[0]._running);

  // The sims' player lets a runner go and turns to whoever still means it.
  m = runner(); m.p.mx = m.hs[0].mx - 1; m.p.my = m.hs[0].my; m.hs[1].mx = m.p.mx - 1; m.hs[1].my = m.p.my; G.tbfight.turnIdx = 0; m.p.moveLeft = 4;
  const B = require('../lib/fight-choice-bot'), hits = []; const ps = G.tbPlayerStrike; G.tbPlayerStrike = function (k) { hits.push(k); return ps.apply(this, arguments); };
  const turnOf = () => { const f = G.tbfight, r = f.round; for (let i = 0; i < 6 && G.tbfight === f && f.round === r && !m.p.acted; i++) if (!B.turn({ fightChoices: () => G.fightChoices(), fightChoose: id => G.fightChoose(id) }, B.state({ committed: true }))) break; };
  turnOf(); G.tbPlayerStrike = ps;
  T.ok('a bot strikes the one still in it, not the one running', hits.length > 0 && hits.every(k => k === m.hs[1].key), hits.join() + ' of ' + m.hs.map(h => h.key));

  T.section('whom they go for');
  const fv = G.state.village.roster.find(x => x !== G.villagerId && !ids.includes(x) && G.npcAge(x) >= 18);
  const struck = (o) => {
    const q = mob([at(5, 4)]), h = q.hs[0]; const fr = Object.assign(G.tbHumanFighter(fv, 'villager', { mx: 0, my: 0 }), { mx: 6, my: 4, hp: 100, maxHp: 100 }, o.fr || {}); if (o.held) h._bound = 9;
    G.tbfight.fighters.push(fr); G.tbfight.order.push(fr.key);
    if (o.wall) for (let y = 0; y < 9; y++) cells['6,' + y] = 'wall'; if (o.blind) h.blind = 1;
    if (o.wound) { G.applyStatus(h, 'bleed', { source: 'a wire', by: fr.key }); G.seList(h).forEach(x => { x.ticked = false; }); const was = h.hp; G.tickStatuses(h, 'turn'); G.tickStatuses(h, 'turn'); o.bled = was - h.hp; h.statuses = []; }
    if (o.byFriend) G.tbDamage(h.key, o.byFriend, fr.name, fr.key, { quiet: true }); if (o.byYou) G.tbDamage(h.key, o.byYou, 'you', null, { quiet: true });
    const hit = []; const td = G.tbDamage; G.tbDamage = function (k, d, l, src) { if (src === h.key) hit.push(k); return td.apply(this, arguments); };
    Math.random = () => 0.99; try { G.tbHostileTurn(h); } finally { Math.random = mr; G.tbDamage = td; } return hit[0] === 'p' ? 'you' : hit[0] === fr.key ? 'friend' : String(hit[0]);
  };
  T.ok('nobody has hurt them: you, whom they came for', struck({}) === 'you');
  T.ok('your friend beside them has hurt them: your friend', struck({ byFriend: 12 }) === 'friend');
  T.ok('you have hurt them more: you', struck({ byFriend: 5, byYou: 20 }) === 'you');
  const w = { wound: true };
  T.ok('a wound taking its toll tells them nothing of whose it was: you', struck(w) === 'you' && w.bled > 0, w.bled);
  T.ok('nor a blow while they are blind: you', struck({ byFriend: 12, blind: true }) === 'you');
  const unseen = { byFriend: 12, wall: true, fr: { mx: 7, my: 4 } };
  T.ok('nor one from where they cannot see: you', struck(unseen) === 'you' && !G.tbfight.fighters.find(x => x.villagerId === ids[0])._hurt);
  T.ok('a friend who hurt them and is out of their reach: you', struck({ byFriend: 12, held: true, fr: { mx: 8, my: 8 } }) === 'you');

  T.section('it ends when nobody is left in it');
  m = mob([at(5, 4, { hp: 20 }), at(5, 5, { hp: 20 }), at(3, 3, { hp: 20 })]);
  const t0 = ids.map(v => G.state.village.trust[v]);
  G.tbHostileTurn(m.hs[0]); G.tbHostileTurn(m.hs[1]); const before = ends.length; G.tbHostileTurn(m.hs[2]);
  T.ok('two on their knees: still on; the third: over', before === 0 && ends.join() === 'betrayal_yielded', ends.join());
  T.ok('Haven goes back to shutting you out, and no further', G.justiceState().stage === 3);
  T.ok('all three are alive, at Haven, and trust you less', ids.slice(0, 3).every((v, i) => G.state.village.roster.includes(v) && (G.state.village.trust[v] || 0) <= (t0[i] || 0)));
  T.ok('"One by one, they stop" is said, and is true', said.some(x => /One by one, they stop/.test(x)));

  T.section('kept across a save');
  m = mob([at(5, 4, { hp: 25 }), at(5, 5)]); G.tbHostileTurn(m.hs[0]);
  const ok = G.save(), back = G.load(G.state.runKey); const kk = back && G.tbfight && G.tbFighter(m.hs[0].key);
  T.ok('they are still on their knees when you come back', !!kk && kk.kind === 'kneeling' && kk.knelt === true, JSON.stringify([ok, back, !!G.tbfight, kk && kk.kind]));

  bind();
  T.section('striking somebody who gave up');
  const strike = () => { G.equippedWeapon && 0; const q = mob([at(5, 4, { hp: 25 }), at(5, 5)]); G.tbHostileTurn(q.hs[0]); G.tbfight.turnIdx = 0; q.p.acted = false; q.p.moveLeft = 4; return q; };
  m = strike(); let c = G.fightChoices().choices.concat(G.fightChoices().more || []).find(x => x.id === 'act:struck:' + m.hs[0].key);
  T.ok('it is offered, and says what it is', c && /given up/.test(c.promise) && /seen/.test(c.promise), JSON.stringify(c));
  if (c) {
    const kn = m.hs[0], hp = kn.hp; const td = G.tbDamage; G.tbDamage = function (k, d, l, src, o) { return td.call(this, k, k === kn.key ? 5 : d, l, src, o); };
    G.fightChoose(c.id); G.tbDamage = td;
    T.ok('it lands, and they do not get up for it', kn.hp < hp && (kn.knelt && !kn.fled), hp + ' ' + kn.hp);
    T.ok('it is a crime, and known, since it was seen', (G.justiceState().crimes || []).some(x => x.type === 'attack' && x.victim === ids[0] && x.witnessed !== false));
  }
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
