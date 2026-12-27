'use strict';
// Fights on the bigger boards (12 for a titan, up to 24 when allies march):
// orders and monsters use the board's real size, not the 9 squares of a place.
//   --control  the board read as 9 squares again: must fail
const fs = require('fs'), path = require('path');
const K = require('./lib'), F = require('../lib/fight-fixture');
const CONTROL = process.argv.includes('--control');
const T = K.reporter('board-size' + (CONTROL ? ' (control)' : ''));

(async () => {
  const G = await K.load({ seed: Number(process.env.SEED || 7) });
  const real = G.tbGridMax;
  const setup = (size, people, mon, me) => {
    F.meet(G, 'bulldozer', { i: 0, known: true, hp: 100 });
    const f = G.tbfight, p = G.tbFighter('p'), m = f.fighters.find(x => x.kind === 'monster');
    const det = G.genDetail(G.map.px, G.map.py); for (let y = 0; y <= 8; y++) for (let x = 0; x <= 8; x++) det[y][x] = 'grass';
    f.gridSize = size; f.terraform = {}; m.telegraph = null; Object.assign(m, { battleSize: 1, hp: 200, maxHp: 200 }, mon);
    [p.mx, p.my] = me || [2, 2]; G.state.scholar.mx = p.mx; G.state.scholar.my = p.my;
    f.fighters = [p, m].concat(people.map(([mx, my, q], i) => Object.assign({ key: 'v_b' + i, kind: 'villager', villagerId: 'b' + i, name: 'P' + i, alive: true, fled: false, hp: 80, maxHp: 80, speed: 3, ai: 'brave', mx, my }, q)));
    G.tbGridMax = CONTROL ? () => 8 : real;
    return { f, p, m, v: f.fighters.slice(2) };
  };
  const at = o => o.mx + ',' + o.my, d = (a, b) => Math.max(Math.abs(a.mx - b.mx), Math.abs(a.my - b.my));
  for (const size of [12, 24]) {
    const e = size - 1;
    T.section(`orders on a board of ${size}`);
    let S = setup(size, [[e - 5, e - 5, { order: 'distract' }]], { mx: e, my: e }), was = d(S.v[0], S.m);
    G.execOrder(S.v[0], S.f); T.ok('distract closes in', d(S.v[0], S.m) === Math.max(2, was - 3), at(S.v[0]));
    S = setup(size, [[e - 4, e - 4, { order: 'flank' }]], { mx: e - 3, my: e - 3 }, [e - 7, e - 7]);
    G.execOrder(S.v[0], S.f); T.ok('flank gets behind it past the ninth square', S.v[0].mx > 8 && G.tbIsBehind(S.m, S.v[0].mx, S.v[0].my), at(S.v[0]));
    S = setup(size, [[e - 3, e - 3, { order: 'carry' }], [e - 3, e - 4, { hp: 10 }]], { mx: e - 4, my: e - 5 }); was = [d(S.v[0], S.m), d(S.v[1], S.m)];
    G.execOrder(S.v[0], S.f); T.ok('carry gets the hurt one clear', d(S.v[0], S.m) === was[0] + 2 && d(S.v[1], S.m) > was[1], S.f.fighters.map(at).join(' '));
    S = setup(size, [[e, e - 1, { order: 'distract' }]], { mx: e, my: e - 9 }); G.execOrder(S.v[0], S.f);
    T.ok('and nobody leaves the board', S.f.fighters.every(o => o.mx >= 0 && o.my >= 0 && o.mx <= e && o.my <= e), S.f.fighters.map(at).join(' '));
  }
  T.section('what the enemy does past the ninth square');
  let S = setup(24, [[20, 18], [20, 22]], { mx: 20, my: 20 }, [21, 18]);
  const wall = G.tbEvictionWallCells(); T.ok('the eviction wall runs the whole board', !!wall && Math.max(...wall.cells.map(c => Math.max(c.cx, c.cy))) === 23, wall && String(wall.cells.length));
  S = setup(24, [], { mx: 15, my: 15, bufPending: { type: 'step', dx: 1, dy: 0, n: 'right' } }, [18, 18]);
  globalThis.MonsterBehaviorHooks.bufMirage(G, S.m); T.ok('Buffering steps where it said', at(S.m) === '16,15', at(S.m));

  T.section('on a place of 9 nothing changes');
  S = setup(9, [[2, 3, { order: 'flank' }]], { mx: 3, my: 3 }, [1, 1]); G.execOrder(S.v[0], S.f); T.ok('flank', at(S.v[0]) === '3,4' || at(S.v[0]) === '4,4' || at(S.v[0]) === '4,3', at(S.v[0]));
  S = setup(9, [[8, 8, { order: 'flank' }]], { mx: 7, my: 7 }, [6, 6]); G.execOrder(S.v[0], S.f); T.ok('and someone behind it at the edge stays there', at(S.v[0]) === '8,8', at(S.v[0]));

  T.section('no bound of nine in the fight files');
  const js = path.join(__dirname, '../../src/js'), hit = [];
  for (const n of ['party-formal.js', 'partyTactics.js', 'sigW3a.js', 'sigW3b.js', 'sigW3c.js', 'sigW4.js', 'sigW5.js', 'keepsakes.js', 'fightChoices.js', 'godpath.js', 'godverbs.js', 'minds.js', 'monsterBehaviors.js', 'engine/triggers.js'])
    fs.readFileSync(path.join(js, n), 'utf8').split('\n').forEach((l, i) => { if (/\b(\w*[xy]|mx|my)\b ?(>|<=) ?[78]\b|Math\.min\([78], ?\w+\.m[xy]/.test(l)) hit.push(n + ':' + (i + 1)); });
  T.ok('orders, tactics and signatures ask the board', !hit.length, hit.join(' '));
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
