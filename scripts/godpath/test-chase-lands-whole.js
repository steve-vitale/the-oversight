'use strict';
// You run over the edge of a fight and what chases you comes through after you
// (game.js tbBarrierExit). It is set down with its whole body on the new board,
// on free ground. Only its corner used to be kept in, so a ten-wide mast came
// through hanging two rows off the edge and never moved again (seed 719202).
const K = require('./lib'), T = K.reporter('chase-lands-whole');

(async () => {
  const G = await K.load({ seed: Number(process.env.SEED || 11) });
  G.travelBlockage = () => null; // PREPARED: no fallen tree or creek on the road
  // One crossing on open ground: grid, how wide it is, which edge, the dice, what stands on the new ground.
  const cross = (grid, size, [dx, dy], dice, trees) => {
    K.newRun(G);
    G.map.px = 6; G.map.py = 6;
    const nx = 6 + dx, ny = 6 + dy;
    for (const v of G.state.otherVillages || []) if (v.x === nx && v.y === ny) { v.x = 0; v.y = 8; }
    const dest = (G.map.tiles[ny] || [])[nx]; if (dest && dest.type === 'creek') { dest.needsBridge = false; dest.bridged = true; }
    const m = K.fight(G, 'hushwolf', { px: 4, py: 4, mx: 2, my: 2, hp: 100 }), f = G.tbfight, p = G.tbFighter('p');
    f.fighters = f.fighters.filter(q => q === p || q === m);
    if (grid !== 9) f.gridSize = grid;
    if (size > 3) m.battleSize = size; else m.size = size;
    m.mdef = Object.assign({}, m.mdef, { size, follows: true, relentless: true, speed: 2 }); m.speed = 2;
    m.mx = m.my = Math.floor((grid - size) / 2);
    p.mx = dx > 0 ? grid - 1 : dx < 0 ? 0 : 4; p.my = dy > 0 ? grid - 1 : dy < 0 ? 0 : 4; p.moveLeft = 3; p.acted = false;
    const d = G.genDetail(nx, ny);
    for (let y = 0; y < grid; y++) d[y] = Array.from({ length: Math.max(grid, 9) }, (_, x) => trees && (x * 7 + y * 5) % 4 === 0 ? 'tree' : null);
    const old = Math.random; Math.random = K.H.mulberry32(dice); let went; try { went = G.tbBarrierExit(dx, dy); } finally { Math.random = old; }
    const here = G.map.px === nx && G.map.py === ny && G.tbfight === f && !f.over;
    const off = G.fighterTiles(m).filter(([x, y]) => x < 0 || y < 0 || x >= grid || y >= grid).length, max = grid - G.fighterSize(m);
    return { went, here, at: [m.mx, m.my], size: G.fighterSize(m), over: off || m.mx > max || m.my > max, fits: G.tbCanOccupy(m, m.mx, m.my), p: [p.mx, p.my] };
  };
  const EDGES = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  const many = (grid, size, trees) => EDGES.flatMap(e => [1, 2, 3, 4, 5, 6].map(i => cross(grid, size, e, i * 101, trees)));

  for (const [what, grid, size] of [['ten wide on the army board', 24, 10], ['two wide', 9, 2], ['an ordinary beast', 9, 1]]) {
    const L = many(grid, size, false);
    T.ok(`${what}: it comes through after you every time`, L.length === 24 && L.every(r => r.went && r.here && r.size === size), JSON.stringify(L.find(r => !r.here || r.size !== size)));
    T.ok(`${what}: all of it is on the board, on free ground`, L.every(r => !r.over && r.fits), JSON.stringify(L.filter(r => r.over || !r.fits).slice(0, 3)));
  }
  const wood = many(9, 1, true);
  T.ok('where trees stand it is set down beside them, not in one', wood.every(r => r.here && r.fits), JSON.stringify(wood.filter(r => !r.fits).slice(0, 3)));

  T.section('control');
  const real = G.tbStand; G.tbStand = function (f, x, y) { // its corner alone, as it was, a slow one two squares further back
    if (f.kind !== 'monster') return real.apply(this, arguments);
    const c = Math.floor(this.tbGridMax() / 2), e = this.__edge; f.mx = Math.min(this.tbGridMax(), Math.max(0, c - e[0] * 5)); f.my = Math.min(this.tbGridMax(), Math.max(0, c - e[1] * 5)); return true; };
  const bad = EDGES.map(e => { G.__edge = e; return cross(24, 10, e, 101, false); }); G.tbStand = real; delete G.__edge;
  T.ok('control: set down by its corner, some of it hangs off', bad.some(r => r.over), JSON.stringify(bad.map(r => r.at)));
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
