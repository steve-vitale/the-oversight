#!/usr/bin/env node
'use strict';
// A fight that opens across the ground is a fight (w15 2026-12-24). One
// started from outside the reach of something that does not chase was over
// before anybody had a turn: "It comes apart — no one in reach, no one
// chasing", counted as an encounter survived, and twice gave its trick away.
// The reading is for people who walk clear, so they have to have been near.
const saves = new Map();
global.localStorage = { getItem: k => saves.get(String(k)) ?? null, setItem: (k, v) => { saves.set(String(k), String(v)); }, removeItem: k => { saves.delete(String(k)); }, key: i => [...saves.keys()][i] || null, get length() { return saves.size; } };
const K = require('./lib');
const seed = Number(process.argv[2]) || 7;
(async () => {
  const G = await K.load({ seed }), T = K.reporter('opening-holds');
  K.newRun(G);
  let s = G.state.scholar, v = G.state.village;
  s.day = 40; G.state.systemArrived = true; s.insideHaven = false; s.knackChosen = true;
  G.genDetail = () => Array.from({ length: 9 }, () => Array(9).fill('grass'));
  out: for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) if (!G.isSafeTile(x, y)) { G.map.px = x; G.map.py = y; break out; }
  const said = []; const say = G.say; G.say = function (t) { said.push(String(t)); return say.apply(this, arguments); };
  const ends = []; const te = G.tbEnd; G.tbEnd = function (r) { ends.push([r, this.tbfight && this.tbfight.round]); return te.apply(this, arguments); };
  const friend = v.roster.find(x => x !== G.villagerId);
  const seen = id => ((G.state.villageCounterObs || {})[id] || 0);
  // You at the west edge, it `gap` squares east, and the card's own Fight.
  function open(id, gap, party) {
    G.tbfight = null; G.over = false; s.health = 100; s.mx = 0; s.my = 4;
    v.party = party ? [friend] : []; v.positions = {}; if (party) v.positions[friend] = { mx: 0, my: 3 };
    G.worldMonsters().length = 0;
    const m = G.spawnWorldMonster(G.data.monsters.find(d => d.id === id), G.map.px, G.map.py, {});
    Object.assign(m, { mx: gap, my: 4, noticed: true }); s.monster = null;
    said.length = ends.length = 0;
    const rd = G.standoffRead(), dist = rd && rd.dist, ok = rd && rd.fight.ok;
    G.standoffStrike();
    return { dist, ok, m: G.tbfight && G.tbfight.fighters.find(x => x.kind === 'monster') };
  }
  const apart = () => said.some(t => /It comes apart/.test(t));

  T.section('from across the ground');
  for (const id of ['speedbump_turtle', 'landlord', 'moderator', 'gavel']) for (const party of [false, true]) {
    const o = open(id, id === 'moderator' ? 6 : 7, party);
    T.ok(`${id}${party ? ', with a friend' : ''}: Fight is offered, and there is one`, o.ok && o.dist >= 6 && G.tbfight && !G.tbfight.over && !ends.length && !apart(), JSON.stringify([o.dist, ends]));
    if (party) T.ok('and your friend is in it', G.tbfight && G.tbfight.fighters.some(x => x.villagerId === friend));
  }

  T.section('closing on it');
  let o = open('speedbump_turtle', 7, false);
  const p = () => G.tbFighter('p'), next = (round, mx) => { const f = G.tbfight; f.round = round; if (mx != null) p().mx = mx; return G.tbEndCheck(); };
  T.ok('three squares nearer by round two: it holds', !next(1, 3) && !next(2));
  T.ok('kept across a save', G.save() && G.load(G.state.runKey) !== false && G.tbfight && JSON.stringify(G.tbfight.fighters.find(x => x.kind === 'monster').approach) === JSON.stringify({ gap: 4, round: 1, met: false }), JSON.stringify(G.tbfight && G.tbfight.fighters.map(x => x.approach)));
  s = G.state.scholar; v = G.state.village;
  T.ok('nearer again: it holds in round three', !next(2, 4) && !next(3));

  T.section('nobody came nearer');
  const obs0 = seen('speedbump_turtle');
  o = open('speedbump_turtle', 7, false);
  T.ok('the whole first round is yours', !next(1));
  T.ok('then it comes apart', next(2) && apart() && ends[0][0] === 'routed', JSON.stringify(ends));
  T.ok('and one nobody got near to has shown nobody its moves', seen('speedbump_turtle') === obs0);

  T.section('control: walking clear of it');
  o = open('speedbump_turtle', 1, false);
  T.ok('beside it, the fight is on', !next(1) && !apart());
  if (o.m) o.m.telegraph = null;
  T.ok('four squares off, it is over at once, as ever', next(1, Math.max(0, o.m.mx >= 4 ? o.m.mx - 4 : o.m.mx + 4)) && apart(), JSON.stringify(ends));
  T.ok('and counts as an encounter survived', seen('speedbump_turtle') === obs0 + 1);
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
