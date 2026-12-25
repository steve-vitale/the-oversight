// The ducks in a row go round walls (w14 2026-12-24). The snake's own comment
// said obstacles are routed around, but it read the board wrong and walked
// straight through them. Run: node scripts/godpath/test-snake-walls.js
// --control lets it through walls again: the wall claims must fail.
'use strict';
const K = require('./lib');
const F = require('../lib/fight-fixture');
const FB = require('../lib/fight-choice-bot');
const T = K.reporter('snake-walls');
(async () => {
  const G = await K.load({ seed: 7 });
  if (process.argv.includes('--control')) {
    const move = G.tbSnakeMove, props = G.cellProps;
    G.tbSnakeMove = function (...a) { G.cellProps = () => ({}); try { return move.apply(this, a); } finally { G.cellProps = props; } };
  }
  const real = G.genDetail;
  const segs = () => G.tbfight.fighters.filter(x => x.kind === 'monster' && x.alive && x.snakeId).sort((a, b) => a.segmentIndex - b.segmentIndex);
  // Three ducks behind a head at (6,6), the bearer at (2,6), walls as drawn.
  const scene = (walls) => {
    F.meet(G, 'ducks_in_a_row', { i: 0, known: true, kit: { weapon: 'spear' }, hp: 400 });
    const row = segs();
    row.slice(4).forEach(s => { s.alive = false; });
    row.slice(0, 4).forEach((s, i) => { s.mx = 6 + Math.min(i, 2); s.my = 6 + Math.max(0, i - 2); });
    const p = G.tbFighter('p'); p.mx = 2; p.my = 6; p.hp = p.maxHp = 9999;
    const grid = Array.from({ length: 9 }, (_, y) => Array.from({ length: 9 }, (_, x) => (walls(x, y) ? 'wall' : 'grass')));
    G.genDetail = () => grid;
    const head = segs()[0];
    let inWall = 0, moves = 0; const at = [];
    for (; moves < 6 && !(head.mx === p.mx && head.my === p.my); moves++) {
      G.tbSnakeMove(head, p);
      inWall += segs().filter(s => walls(s.mx, s.my)).length;
      at.push(head.mx + ',' + head.my);
    }
    G.genDetail = real;
    return { inWall, moves, there: head.mx === p.mx && head.my === p.my, at };
  };
  const open = scene(() => false);
  T.ok('open ground: it runs straight at you and is there in one move', open.there && open.moves === 1, JSON.stringify(open));
  const gap = scene((x, y) => x === 4 && y > 0);
  T.ok('a wall with one gap, far from the straight way: no duck ever stands in the wall', gap.inWall === 0, JSON.stringify(gap));
  T.ok('... and it does come round, in two moves (12 steps by way of the gap)', gap.there && gap.moves === 2, JSON.stringify(gap));
  const pocket = scene((x, y) => (x === 4 && y >= 4) || (y === 4 && x >= 4 && x <= 7));
  T.ok('a pocket it has to back out of: it does, and never through the wall', pocket.there && pocket.inWall === 0, JSON.stringify(pocket));
  const shut = scene(x => x === 4);
  T.ok('no way through at all: it stays on its own side', !shut.there && shut.inWall === 0, JSON.stringify(shut));

  // Whole fights on real ground, as the bot plays them.
  let n = 0, seen = 0, stood = 0, solid = 0;
  const move = G.tbSnakeMove;
  for (let i = 0; i < 6; i++) {
    F.meet(G, 'ducks_in_a_row', { i, known: true, kit: { weapon: 'spear' } });
    const d = G.genDetail(G.map.px, G.map.py);
    const hard = (x, y) => !!G.cellProps(d[y] && d[y][x]).blocks;
    for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) if (hard(x, y)) solid++;
    G.tbSnakeMove = function (m, t) {
      const was = new Set(segs().map(s => s.key + ':' + s.mx + ',' + s.my));
      const r = move.call(this, m, t);
      if (m.isHead) { seen++; stood += segs().filter(s => s.snakeId === m.snakeId && hard(s.mx, s.my) && !was.has(s.key + ':' + s.mx + ',' + s.my)).length; }
      return r;
    };
    FB.drive(G, FB.state({ weapons: null })); n++;
    G.tbSnakeMove = move;
  }
  T.ok(`${n} whole fights on real ground (${solid} solid squares, ${seen} snake moves): no duck walks into one`, seen > 5 && solid > 0 && stood === 0, JSON.stringify({ seen, solid, stood }));
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
