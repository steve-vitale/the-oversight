#!/usr/bin/env node
// tile-day-browser.js: PROTOTYPE driver (proto/tile-day). One day on the tile
// board at a 390x844 phone, driven by trusted CDP touch through the real game
// (scripts/lib/phone-touch.js serves the checkout on a loopback port and stops
// it at the end). Screenshots + trace.json go to --out (never into the repo).
//   PLAYWRIGHT=<pkg> node scripts/proto/tile-day-browser.js --out D:/owtmp/tileday/run [--seed 4242] [--target 6,3]
'use strict';
const path = require('path');
const P = require('../lib/phone-touch');
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i >= 0 ? process.argv[i + 1] : d; };
const OUT = path.resolve(arg('out', 'D:/owtmp/tileday/run'));
const [TX, TY] = String(arg('target', '6,3')).split(',').map(Number);
const log = [];
const note = (H, what, extra) => H.page.evaluate(() => { const G = Scattering.Game, s = G.state.scholar; return { t: s.dayTicks, part: G.dayPart, map: [G.map.px, G.map.py], me: [s.mx, s.my], inside: !!s.insideHaven, animal: s.animal && s.animal.id, kcal: Math.round(s.kcal), td: Scattering.ui.tdState(), msg: (document.querySelector('.ord-narration') || {}).innerText, row: [...document.querySelectorAll('.phone-primary-actions button')].map(b => b.innerText.replace(/\s+/g, ' ').trim()), home: (document.querySelector('[data-home-line]') || {}).innerText }; }).then(r => { log.push(Object.assign({ what }, r, extra || {})); console.log(what, JSON.stringify(r)); return r; });
async function settle(H, ms) { // wait until no walk is moving
  let last = '';
  for (let i = 0; i < (ms || 120); i++) {
    await H.page.waitForTimeout(250);
    const k = await H.page.evaluate(() => { const G = Scattering.Game, s = G.state.scholar, t = Scattering.ui.tdState(); return [G.map.px, G.map.py, s.mx, s.my, t.card, !!(t.far && !t.far.stopped)].join(','); });
    if (k === last && !/true$/.test(k)) return; last = k;
  }
}
const taps = [];
(async () => {
  const run = await P.open({ out: OUT, seed: Number(arg('seed', '4242')) });
  await run.session(844, 'day', async H => {
    const tap = async (sel, why) => { taps.push({ sel, why, t: Date.now() }); await H.tap(sel); };
    await H.prepare('a new run through genRoster/newGame/depart, world monsters cleared (no fight in this loop proof), saved, Continued by touch', () => {
      localStorage.removeItem('oversight.playloop');
      const G = Scattering.Game; G.genRoster('Columbus, Ohio'); G.newGame('Columbus, Ohio', null, G.generatedRoster[0].id); G.depart(); G.state.worldMonsters = [];
    });
    const k = await H.page.evaluate(() => { const G = Scattering.Game; if (Scattering.state.save(G.state) !== true) throw Error('save refused'); return G.state.runKey; });
    await H.page.reload();
    await H.page.waitForFunction(() => document.querySelector('[data-load]'), null, { timeout: 60000 });
    await tap('button[data-load="' + k + '"]', 'Continue'); await H.page.waitForTimeout(1500); await H.sheets();
    await note(H, '01 dawn at Haven'); await H.shot('01-dawn-haven');
    // 2. one step: an adjacent walkable square
    const adj = await H.page.evaluate(() => { const G = Scattering.Game, s = G.state.scholar, d = G.genDetail(G.map.px, G.map.py); for (const [dx, dy] of [[0, 1], [1, 0], [-1, 0], [0, -1], [1, 1], [-1, 1]]) { const x = s.mx + dx, y = s.my + dy; if (x >= 0 && y >= 0 && x <= 8 && y <= 8 && !G.cellProps(d[y][x]).blocks) return [x, y]; } return null; });
    await tap(`.ord-gridwrap .detail .cell[data-cx="${adj[0]}"][data-cy="${adj[1]}"]`, 'step one square');
    await settle(H); await note(H, '02a one step'); await H.shot('02a-one-step');
    // the far tile: the world map, a tile, Walk there
    await tap('[data-worldinset]', 'open world map');
    await tap(`#mapoverlay .minimap .tile[data-x="${TX}"][data-y="${TY}"]`, 'pick a far tile');
    await note(H, '02b far tile picked'); await H.shot('02b-far-tile');
    await tap('[data-td-walk]', 'walk there');
    await settle(H); const s3 = await note(H, '03 walk stopped');
    await H.shot('03-sighting');
    if (s3.td.card) {
      // creep in quietly until a strike is offered, then strike: each press is one decision
      for (let i = 0; i < 8; i++) {
        const bold = await H.text('[data-td="bold"]');
        if (bold && /^Strike/.test(bold)) break;
        if (!(await H.has('[data-td="quiet"]'))) break;
        await tap('[data-td="quiet"]', 'quietly'); await settle(H, 20);
        const r = await note(H, '04 quiet ' + i); if (i === 0) await H.shot('04a-quiet');
        if (!r.td.card) break;
      }
      if (await H.has('[data-td-more]')) { await tap('[data-td-more]', 'all ways'); await note(H, '04b depth'); await H.shot('04b-depth'); await tap('[data-td-more]', 'fewer'); }
      for (let i = 0; i < 4 && await H.has('[data-td="bold"]'); i++) {
        const bold = await H.text('[data-td="bold"]');
        if (!/^Strike/.test(bold || '')) { await tap('[data-td="quiet"]', 'quietly'); await settle(H, 20); await note(H, '04c reposition ' + i); continue; }
        await tap('[data-td="bold"]', 'strike'); await settle(H, 20);
        await note(H, '04c strike ' + i); await H.shot('04c-strike-' + i);
      }
      if (await H.has('[data-td="leave"]')) { await tap('[data-td="leave"]', 'leave it, walk on'); await settle(H); }
    }
    for (let i = 0; i < 4 && await H.has('[data-td-on]'); i++) { await tap('[data-td-on]', 'walk on'); await settle(H); const r = await note(H, '05 walk on ' + i); await H.shot('05-walk-on-' + i); if (r.td.card && await H.has('[data-td="leave"]')) { await tap('[data-td="leave"]', 'leave it, walk on'); await settle(H); } }
    await note(H, '05 arrived'); await H.shot('05-arrived');
    if (await H.has('[data-td-stay="work:1"]')) { await tap('[data-td-stay="work:1"]', 'forage till the next part'); await settle(H, 40); await note(H, '06 stay 1'); await H.shot('06-stay-1'); }
    // further out: a second far tile
    const [T2X, T2Y] = String(arg('target2', '2,2')).split(',').map(Number);
    await tap('[data-worldinset]', 'open world map'); await tap(`#mapoverlay .minimap .tile[data-x="${T2X}"][data-y="${T2Y}"]`, 'pick further tile');
    await H.shot('06b-further-pick'); await tap('[data-td-walk]', 'walk there'); await settle(H);
    for (let i = 0; i < 4; i++) { const r = await note(H, '06c further ' + i); await H.shot('06c-further-' + i); if (await H.has('[data-td="leave"]')) { await tap('[data-td="leave"]', 'leave it, walk on'); await settle(H); } else if (await H.has('[data-td-on]')) { await tap('[data-td-on]', 'walk on'); await settle(H); } else break; }
    const stay2 = (await H.has('[data-td-stay="work:2"]')) ? 'work:2' : (await H.has('[data-td-stay="work:1"]')) ? 'work:1' : null;
    if (stay2) { await tap(`[data-td-stay="${stay2}"]`, 'forage long'); await settle(H, 40); await note(H, '06d stay 2'); await H.shot('06d-stay-2'); }
    for (let i = 0; i < 2 && (await H.page.evaluate(() => Scattering.Game.dayPart)) < 2; i++) {
      if (await H.has('[data-td="leave"]')) { await tap('[data-td="leave"]', 'leave it'); await settle(H); }
      const sel = (await H.has('[data-td-stay="work:1"]')) ? '[data-td-stay="work:1"]' : null; if (!sel) break;
      await tap(sel, 'forage again'); await settle(H, 40); await note(H, '06e stay ' + i); await H.shot('06e-stay-' + i);
    }
    // home
    if (await H.has('[data-td-home]')) { await tap('[data-td-home]', 'head home'); await settle(H); }
    for (let i = 0; i < 4 && !(await H.page.evaluate(() => Scattering.Game.state.scholar.insideHaven)); i++) {
      const r = await note(H, '07 home walk ' + i); await H.shot('07-home-' + i);
      if (await H.has('[data-td="leave"]')) { await tap('[data-td="leave"]', 'leave it, walk on home'); await settle(H); }
      else if (await H.has('[data-td-on]')) { await tap('[data-td-on]', 'walk on home'); await settle(H); }
      else break;
    }
    await note(H, '08 home'); await H.shot('08-home');
    if ((await H.page.evaluate(() => Scattering.Game.dayPart)) < 2) {
      await tap('[data-field-panel="menu"]', 'Menu'); await H.shot('08b-menu');
      if (await H.has('[data-lm="wait"]')) { await tap('[data-lm="wait"]', 'Wait'); await settle(H, 10); }
      if (await H.has('[data-field-close]')) { try { await tap('[data-field-close]', 'close'); } catch (e) { console.log('close', e.message); } }
      await note(H, '09 evening'); await H.shot('09-evening');
    }
    require('fs').writeFileSync(path.join(OUT, 'log.json'), JSON.stringify({ log, taps }, null, 1));
  });
  await run.close('tile-day');
})();
