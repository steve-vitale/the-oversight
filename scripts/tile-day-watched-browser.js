#!/usr/bin/env node
// tile-day-watched-browser.js: Head home under a monster's eye, on the tile
// board at a phone, by trusted CDP touch (blind study p20, 2027-01-02: "The
// walk stops: watched." and Head home pressed again did nothing). The
// prepared scene is labelled in the trace: a new run through
// genRoster/newGame/depart, saved and Continued by touch; then a step off
// Haven (travelTo), nobody else on the board, and a deer that has warned
// you standing where it watches you mid-board, with the engine's walk to an
// edge out of its reach (standoffLeave blocked, standoffGoPlan walk). After
// that it only taps Head home. Before the deer, it taps a tree or water
// square and reads its panel (blind study p13 "Water", p14 "Tree": blank). Shots and trace go to --out, never the repo.
//   PLAYWRIGHT=<pkg> node scripts/tile-day-watched-browser.js --out <dir> [--height 844]
'use strict';
const path = require('path');
const P = require('./lib/phone-touch');
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i >= 0 ? process.argv[i + 1] : d; };
const OUT = path.resolve(arg('out', path.join(require('os').tmpdir(), 'tile-day-watched')));
const HEIGHT = Number(arg('height', '844'));
(async () => {
  const run = await P.open({ out: OUT, seed: Number(arg('seed', '4242')) });
  await run.session(HEIGHT, 'watched', async H => {
    await H.prepare('a new run through genRoster/newGame/depart (the play loop not chosen), saved, Continued by touch', () => {
      localStorage.removeItem('oversight.playloop');
      const G = Scattering.Game; G.genRoster('Columbus, Ohio'); G.newGame('Columbus, Ohio', null, G.generatedRoster[0].id); G.depart();
    });
    const k = await H.page.evaluate(() => { const G = Scattering.Game; if (Scattering.state.save(G.state) !== true) throw Error('save refused'); return G.state.runKey; });
    await H.page.reload();
    await H.page.waitForFunction(() => document.querySelector('[data-load]'), null, { timeout: 60000 });
    await H.tap('button[data-load="' + k + '"]'); await H.page.waitForTimeout(1500); await H.sheets();
    const off = await H.prepare('a step off Haven (travelTo), nobody else on the board', () => {
      const G = Scattering.Game, s = G.state.scholar;
      if (s.insideHaven) G.exitBuilding();
      const home = { x: G.map.px, y: G.map.py };
      let away = null;
      for (const [dx, dy] of [[0, -1], [1, 0], [-1, 0], [0, 1]]) { const t = G.tileAt(home.x + dx, home.y + dy); if (t && !(G.isSafeTile && G.isSafeTile(home.x + dx, home.y + dy))) { away = { x: home.x + dx, y: home.y + dy }; break; } }
      G.travelTo(away.x, away.y);
      G.state.village.positions = {};
      let m; while ((m = G.playerMonster())) G.removeWorldMonster(m);
      G.state.scholar.animal = null;
      // A square you cannot walk onto that is not a wall (a tree, water): its panel.
      const detail = G.genDetail(G.map.px, G.map.py);
      let sq = null;
      for (let y = 0; y <= 8 && !sq; y++) for (let x = 0; x <= 8 && !sq; x++) { const c = detail[y] && detail[y][x]; if (c && c !== 'wall' && G.cellProps(c).blocks) sq = { x, y, cell: c }; }
      return { home, away, sq };
    });
    await H.redraw();
    // BLANK PANELS (blind study 2027-01-02, p13 "Water", p14 "Tree"): a
    // square you cannot walk onto opens a panel that says what it is and
    // what you can do there, never only its name.
    H.check('prepared: a tree or water square on this board', !!off.sq, off);
    if (off.sq) {
      await H.tap(`.cell[data-cx="${off.sq.x}"][data-cy="${off.sq.y}"]`);
      await H.page.waitForTimeout(500);
      const tp = await H.page.evaluate(() => { const p = document.querySelector('.tilepanel'); return p ? { name: (p.querySelector('.tp-head b') || {}).innerText, desc: ((p.querySelector('p.small') || {}).innerText || '').trim(), acts: [...p.querySelectorAll('[data-tpact]')].map(b => b.innerText.trim()) } : null; });
      console.log('panel', JSON.stringify(tp));
      await H.shot('00-square-panel');
      H.check(`the ${off.sq.cell} square's panel says what it is and what you can do, never only its name`, !!tp && tp.desc.length > 0 && tp.acts.length > 0, tp);
      if (await H.has('#tp-close')) await H.tap('#tp-close');
    }
    const scene = await H.prepare('a deer that has warned you watching you mid-board with a walk to the edge', (o) => {
      const G = Scattering.Game, s = G.state.scholar, home = o.home;
      const detail = G.genDetail(G.map.px, G.map.py), cells = [];
      for (let y = 0; y <= 8; y++) for (let x = 0; x <= 8; x++) if (!G.cellProps(detail[y] && detail[y][x]).blocks) cells.push([x, y]);
      const d = (a, b) => Math.max(Math.abs(a[0] - b[0]), Math.abs(a[1] - b[1]));
      const edge = (p) => p[0] === 0 || p[1] === 0 || p[0] === 8 || p[1] === 8;
      const clear = () => { let m; while ((m = G.playerMonster())) G.removeWorldMonster(m); };
      for (const M of cells) for (const Pq of cells) {
        if (edge(Pq) || d(M, Pq) < 3 || !G.canSee(M[0], M[1], Pq[0], Pq[1])) continue;
        clear(); G.spawnWorldMonster({ id: 'gallowdeer' }, G.map.px, G.map.py, { mx: M[0], my: M[1], stance: 'territorial', warned: true }); s.mx = Pq[0]; s.my = Pq[1];
        const gp = G.standoffGoPlan();
        if (G.standoffLeave().kind === 'blocked' && gp.kind === 'walk' && /edge/.test(gp.why)) return { home, deer: M, me: Pq, why: gp.why };
      }
      clear();
      return { home, none: true };
    }, off);
    console.log('prepared', JSON.stringify(scene));
    H.check('prepared: a watched spot mid-board with a walk to the edge', !scene.none, scene);
    if (scene.none) return;
    await H.redraw();
    const btn = await H.page.evaluate(() => { const b = document.querySelector('[data-td-home]'); return b && b.offsetParent ? b.innerText.replace(/\s+/g, ' ').trim() : null; });
    await H.shot('01-watched-head-home');
    H.check('Head home is offered, and says the walk to the edge before you press it', !!btn && /edge/i.test(btn), btn);
    const cut = await H.page.evaluate(() => [...document.querySelectorAll('[data-td-home], [data-td-home] small')].filter(e => e.offsetParent && (e.scrollHeight > e.clientHeight + 1 || e.scrollWidth > e.clientWidth + 1)).map(e => e.innerText.replace(/\s+/g, ' ').trim()));
    H.check('Head home shows all of its words (nothing cut off)', cut.length === 0, cut);
    await H.tap('[data-td-home]');
    // The walk plays out tile by tile: wait until it has stopped.
    for (let i = 0; i < 40; i++) {
      await H.page.waitForTimeout(400);
      const busy = await H.page.evaluate(() => { const t = Scattering.ui.tdState(); return !!(t.far && !t.far.stopped); });
      if (!busy) break;
    }
    await H.page.waitForTimeout(600);
    const after = await H.page.evaluate(() => { const G = Scattering.Game, s = G.state.scholar; return { map: [G.map.px, G.map.py], inside: !!s.insideHaven, combat: G.inCombat(), msg: (document.querySelector('.ord-narration') || {}).innerText || '', log: (G.log || []).slice(-8).map(e => typeof e === 'string' ? e : (e && e.text) || JSON.stringify(e).slice(0, 160)) }; });
    console.log('after', JSON.stringify(after));
    await H.shot('02-after-head-home');
    const home = after.map[0] === scene.home.x && after.map[1] === scene.home.y;
    H.check('one tap on Head home under its eye gets you home (or into the fight it cut you off with, said)', home || after.combat, after);
    H.check('the screen never ends on the bare refusal', !/The walk stops: watched|Not with the .* watching you/.test(after.msg), after.msg);
  });
  await run.close('tile-day-watched');
})();
