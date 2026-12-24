// test-clean-escape: "You get clear" is ground covered (blind study 1 item I,
// 2026-12-23: "It says I got away but it's standing 3 paces from me"). A clean
// escape leaves you farther off and out of its sight where the ground allows;
// one that fails says who ran you down and leaves you in the fight.
//
// Run: node scripts/godpath/test-clean-escape.js
'use strict';
const K = require('./lib');
const T = K.reporter('test-clean-escape');

(async () => {
  const G = await K.load({ seed: 84102, narration: true });
  K.newRun(G);
  const s = G.state.scholar;
  G.state.village.positions = {};
  const cheb = (a, b) => Math.max(Math.abs(a.mx - b.mx), Math.abs(a.my - b.my));
  const places = [];
  for (let y = 0; y < 9 && places.length < 8; y++) for (let x = 0; x < 9 && places.length < 8; x++) if (!G.isSafeTile(x, y) && G.isWildTile(x, y)) places.push({ x, y });
  const meet = (id, at) => {
    if (G.tbfight && !G.tbfight.over) G.tbEnd('fled');
    G.tbfight = null; G.state.worldMonsters = []; s.health = 100; s.inventory = [];
    G.map.px = at.x; G.map.py = at.y;
    const det = G.genDetail(at.x, at.y), open = [];
    for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) if (!G.cellProps(det[y][x]).blocks) open.push({ mx: x, my: y });
    for (const p of open) for (const m of open) if (cheb(p, m) === 3 && G.canSee(m.mx, m.my, p.mx, p.my)) {
      s.mx = p.mx; s.my = p.my;
      G.spawnWorldMonster({ id }, at.x, at.y, { mx: m.mx, my: m.my, titan: true }); // titan: it holds its ground, so it is put back after the fight
      const wm = G.playerMonster();
      G.startCombat(id);
      return G.tbfight ? wm : null;
    }
    return null;
  };
  const slow = G.data.monsters.find(m => m.follows === false && !m.titan && (m.wave || 1) <= 2) || G.data.monsters.find(m => m.follows === false);

  T.section('a clean escape');
  let n = 0, farther = 0, unseen = 0, said = 0, near = [];
  for (const at of places) {
    const wm = meet(slow.id, at);
    if (!wm) continue;
    if (!G.fightEscapePlan('haul').clear) continue;
    G.log = [];
    const me = G.tbFighter('p'), it = G.tbfight.fighters.find(f => f.kind === 'monster');
    const before = cheb(me, it);
    const r = G.fightEscape('haul');
    if (!r.clear || G.over) continue;
    n++;
    const now = G.playerMonster();
    if (!now) continue;
    const d = cheb(s, now), sees = G.canSee(now.mx, now.my, s.mx, s.my);
    if (d > before) farther++; if (!sees) unseen++;
    near.push([before, d, sees]);
    if (/get clear/.test(G.log.join('\n'))) said++;
  }
  T.ok('fixture: real escapes happened', n >= 3, { n, places: places.length, id: slow.id });
  T.ok('every one leaves you farther off than you were', farther === n, JSON.stringify(near));
  T.ok('and out of its sight on most ground', unseen * 2 >= n, JSON.stringify(near));
  T.section('controls');
  {
    const real = G.standoffApart; G.standoffApart = null;
    const m0 = meet(slow.id, places[0]); const b0 = cheb(G.tbFighter('p'), G.tbfight.fighters.find(f => f.kind === 'monster'));
    G.fightEscape('haul');
    const n0 = G.playerMonster();
    T.ok('without the move, it stands as near as before (the reported bug)', !!m0 && !!n0 && cheb(s, n0) <= b0, n0 && { b0, d: cheb(s, n0) });
    G.standoffApart = real;
  }
  T.ok('and it is said', said === n, said + '/' + n);

  T.section('beside Haven, and the beast that broke');
  const h = G.favorHomePoint();
  let by = null;
  for (let y = h.y - 1; y <= h.y + 1; y++) for (let x = h.x - 1; x <= h.x + 1; x++) if (!by && !(x === h.x && y === h.y) && !G.isSafeTile(x, y)) by = { x, y };
  let wm = by && meet(slow.id, by);
  if (wm) { delete wm.titan; G.tbfight.worldOrigin = null; G.tbfight.havenOrigin = wm; G.markLeftHaven(G.tbfight, true); }
  const was = wm && cheb(G.tbFighter('p'), G.tbfight.fighters.find(f => f.kind === 'monster'));
  if (wm) G.tbEnd('fled');
  let left = G.playerMonster();
  T.ok('one left beside Haven on its own ground is left behind too', !!left && cheb(s, left) > was, left && { was, d: cheb(s, left) });
  meet(slow.id, places[0]);
  const stood = { mx: G.tbFighter('p').mx, my: G.tbFighter('p').my };
  G.tbEnd('routed');
  T.ok('when it breaks instead, you stay where you stood', s.mx === stood.mx && s.my === stood.my);

  T.section('a failed one');
  const fast = G.data.monsters.filter(m => m.follows !== false && (m.speed || 3) > 4 && !m.titan && !m.nocturnal);
  let caught = null;
  for (const m of fast) {
    if (!meet(m.id, places[0])) continue;
    const plan = G.fightEscapePlan('haul');
    if (!plan.ok || plan.clear) continue;
    s.health = 100; const p = G.tbFighter('p'); p.hp = p.maxHp = 9999;
    G.log = [];
    G.fightEscape('haul');
    caught = { id: m.id, line: G.log.join('\n'), still: !!(G.tbfight && !G.tbfight.over) };
    break;
  }
  T.ok('it says it ran you down and why, and the fight goes on', caught && /runs you down: /.test(caught.line) && caught.still && !/You get clear/.test(caught.line), JSON.stringify(caught).slice(0, 400));
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
