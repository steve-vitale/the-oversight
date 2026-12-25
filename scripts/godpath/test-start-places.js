#!/usr/bin/env node
'use strict';
// Where a big animal stands when a fight opens (game.js startCombat): its whole
// body on free ground if there is any, never on anybody, and as far from you as
// a one-square animal would open there.
//   --control  bodies put back where only their corner is looked at: must fail
const K = require('./lib');
const CONTROL = process.argv.includes('--control');
const T = K.reporter('start-places' + (CONTROL ? ' (control)' : ''));

(async () => {
  const G = await K.load({ seed: Number(process.env.SEED || 7) });
  K.newRun(G, 'Columbus, Ohio');
  const s0 = G.state.scholar; s0.day = 10; G.state.systemArrived = true; G.say = () => {};
  const party = G.state.village.roster.filter(id => id !== G.villagerId).slice(0, 3);
  const snap = JSON.stringify(G.state);
  const solid = (x, y) => { const D = G.genDetail(G.map.px, G.map.py); return !D[y] || D[y][x] === undefined || !!G.cellProps(D[y][x]).blocks; };
  const open = (id, k, src) => {
    G.state = JSON.parse(snap); G.over = false; G.tbfight = null; G.map.px = k % 9; G.map.py = Math.floor(k / 9);
    const s = G.state.scholar; s.insideHaven = false; s.health = 100; G.state.village.party = k % 2 ? party.slice() : [];
    // Somewhere the bearer can stand.
    let c = (k * 31 + 40) % 81; while (solid(c % 9, Math.floor(c / 9))) c = (c + 7) % 81;
    s.mx = c % 9; s.my = Math.floor(c / 9);
    if (src) s.monster = Object.assign({ id }, src);
    G.startCombat(id);
    const f = G.tbfight; if (!f) return null;
    const p = G.tbFighter('p'), ms = f.fighters.filter(o => o.kind === 'monster');
    if (CONTROL) for (const m of ms) if (G.fighterSize(m) > 1) { m.mx = Math.min(p.mx, 9 - G.fighterSize(m)); m.my = Math.min(p.my, 9 - G.fighterSize(m)); }
    return { f, p, ms };
  };
  const room = (size, p) => { // any free square of ground this big, clear of the bearer?
    for (let y = 0; y + size <= 9; y++) for (let x = 0; x + size <= 9; x++) {
      let ok = true;
      for (let c = 0; c < size * size && ok; c++) { const a = x + c % size, b = y + Math.floor(c / size); ok = !solid(a, b) && !(a === p.mx && b === p.my); }
      if (ok) return true;
    }
    return false;
  };
  const big = G.data.monsters.filter(d => (d.size || 1) > 1 && !d.snake && !G.isTitan(d.id));
  let n = 0, on = 0, off = 0, among = 0, tight = 0, gaps = {}; const bad = [];
  for (const d of big) for (let k = 0; k < 81; k += d.size > 2 ? 1 : 4) {
    const S = open(d.id, k); if (!S) continue;
    for (const m of S.ms) {
      n++; const mine = G.fighterTiles(m), at = new Set(mine.map(t => t.join()));
      if (S.f.fighters.some(o => o !== m && o.alive && !o.fled && G.fighterTiles(o).some(t => at.has(t.join())))) { on++; bad.push(d.id + '@' + k); }
      if (mine.some(([x, y]) => x < 0 || y < 0 || x > 8 || y > 8)) off++;
      if (mine.some(([x, y]) => solid(x, y))) { if (room(G.fighterSize(m), S.p)) among++; else tight++; }
      if (m.key === 'm_0') { const g = G.fighterDistTo(m, S.p.mx, S.p.my); gaps[g] = (gaps[g] || 0) + 1; }
    }
  }
  T.ok('no big animal opens on top of anybody', n > 300 && on === 0, JSON.stringify({ n, on, bad: bad.slice(0, 6) }));
  T.ok('all of it is on the board', off === 0, off);
  T.ok('it stands on free ground wherever there is room for it', among === 0, among);
  T.ok('grounds with no room for it are among those tried', tight > 0, tight);
  T.ok('one that walked into you is touching you, as a small one would be, where there is room', (gaps[1] || 0) > n * 0.5, JSON.stringify(gaps));

  // Read as they are set down: a quick one may have moved by your first turn.
  const put = G.tbPlaceHumans; let down = null;
  G.tbPlaceHumans = function (fs) { const m = fs.find(o => o.kind === 'monster'), p = fs.find(o => o.key === 'p'); if (m && p && !down) down = { m, p: [p.mx, p.my], gap: G.fighterDistTo(m, p.mx, p.my) }; return put.apply(this, arguments); };
  const setDown = (id, k, from) => { down = null; open(id, k, from); return down; };
  // One that is seen across the ground opens as far off as a small one does.
  const small = G.data.monsters.find(d => (d.size || 1) === 1 && !d.snake && !(d.pack) && d.wave === 1).id;
  let same = 0, tried = 0, apart = 0; const D0 = G.genDetail;
  G.genDetail = () => Array.from({ length: 9 }, () => Array(9).fill('grass'));
  for (let k = 0; k < 81; k += 5) for (const id of ['anaconda_empress', 'sweeps_week']) {
    const from = { mx: (k * 5) % 9, my: (k * 7 + 3) % 9 };
    const a = setDown(small, k, from), b = setDown(id, k, from); if (!a || !b) continue;
    const far = Math.max(...b.p, ...b.p.map(v => 8 - v)) - G.fighterSize(b.m) + 1;
    tried++; if (a.gap > 1) apart++; if (b.gap === Math.min(a.gap, far)) same++;
  }
  G.genDetail = D0; G.tbPlaceHumans = put;
  T.ok('one seen from afar opens as far off as a small one, as the board allows', tried > 20 && apart > 10 && same === tried, JSON.stringify({ tried, apart, same }));
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
