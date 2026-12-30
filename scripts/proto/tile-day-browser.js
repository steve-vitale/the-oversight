#!/usr/bin/env node
// tile-day-browser.js: PROTOTYPE driver (proto/tile-day). One day on the tile
// board at a 390x844 phone, driven by trusted CDP touch through the real game
// (scripts/lib/phone-touch.js serves the checkout on a loopback port and stops
// it at the end). Screenshots + log.json go to --out (never into the repo).
//   PLAYWRIGHT=<pkg> node scripts/proto/tile-day-browser.js --out D:/owtmp/tileday/run [--seed 4242] [--target 3,2] [--target2 2,2]
'use strict';
const path = require('path'), fs = require('fs');
const P = require('../lib/phone-touch');
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i >= 0 ? process.argv[i + 1] : d; };
const OUT = path.resolve(arg('out', 'D:/owtmp/tileday/run'));
const [TX, TY] = String(arg('target', '3,2')).split(',').map(Number);
const [T2X, T2Y] = String(arg('target2', '2,2')).split(',').map(Number);
const log = [], taps = [];
const note = (H, what) => H.page.evaluate(() => { const G = Scattering.Game, s = G.state.scholar; return { t: s.dayTicks, part: G.dayPart, day: s.day, map: [G.map.px, G.map.py], me: [s.mx, s.my], inside: !!s.insideHaven, animal: s.animal && s.animal.id, kcal: Math.round(s.kcal), hyd: Math.round(s.hydration), kg: Math.round(G.packWeight() * 10) / 10, td: Scattering.ui.tdState(), msg: (document.querySelector('.ord-narration') || {}).innerText, row: [...document.querySelectorAll('.phone-primary-actions button')].map(b => b.innerText.replace(/\s+/g, ' ').trim() + (b.disabled ? ' [disabled]' : '')), home: (document.querySelector('[data-home-line] .home-text') || {}).innerText, sheet: (document.querySelector('.td-sheet') || {}).innerText, board: (() => { const g = document.querySelector('.ord-gridwrap'); return g ? Math.round(g.getBoundingClientRect().height) : null; })() }; }).then(r => { log.push(Object.assign({ what, taps: taps.length }, r)); console.log(what, JSON.stringify(r)); return r; });
async function settle(H, n) {
  let last = '';
  for (let i = 0; i < (n || 160); i++) {
    await H.page.waitForTimeout(250);
    const k = await H.page.evaluate(() => { const G = Scattering.Game, s = G.state.scholar, t = Scattering.ui.tdState(); return [G.map.px, G.map.py, s.mx, s.my, s.dayTicks, t.card, !!(t.far && !t.far.stopped)].join(','); });
    if (k === last && !/true$/.test(k)) return; last = k;
  }
}
(async () => {
  const run = await P.open({ out: OUT, seed: Number(arg('seed', '4242')) });
  await run.session(844, 'day', async H => {
    const tap = async (sel, why) => { taps.push({ sel, why, t: Date.now() }); await H.tap(sel); };
    const leaveIfCard = async (label) => { if (await H.has('[data-td="leave"]')) { await tap('[data-td="leave"]', label || 'leave it, walk on'); await settle(H); return true; } return false; };
    const pickStay = async (word, label) => {
      if (!(await H.has('[data-td-stay]:not([disabled])'))) return false;
      await tap('[data-td-stay]', 'stay…'); await H.page.waitForTimeout(300);
      const id = await H.page.evaluate(w => { const b = [...document.querySelectorAll('[data-td-stay-pick]')].filter(x => !x.disabled); const m = b.find(x => x.innerText.includes(w)) || b[0]; return m ? m.dataset.tdStayPick : null; }, word);
      await note(H, label + ' sheet'); await H.shot(label + '-sheet');
      if (!id) { await tap('[data-td-x]', 'close'); return false; }
      await tap(`[data-td-stay-pick="${id}"]`, 'stay ' + id); await settle(H, 60);
      return true;
    };
    await H.prepare('a new run through genRoster/newGame/depart, world monsters cleared (no fight in this loop proof), saved, Continued by touch', () => {
      localStorage.removeItem('oversight.playloop');
      const G = Scattering.Game; G.genRoster('Columbus, Ohio'); G.newGame('Columbus, Ohio', null, G.generatedRoster[0].id); G.depart(); G.state.worldMonsters = [];
    });
    const k = await H.page.evaluate(() => { const G = Scattering.Game; if (Scattering.state.save(G.state) !== true) throw Error('save refused'); return G.state.runKey; });
    await H.page.reload();
    await H.page.waitForFunction(() => document.querySelector('[data-load]'), null, { timeout: 60000 });
    await tap('button[data-load="' + k + '"]', 'Continue'); await H.page.waitForTimeout(1500); await H.sheets();
    taps.length = 0; // the day starts here
    await note(H, '01 dawn'); await H.shot('01-dawn');
    const adj = await H.page.evaluate(() => { const G = Scattering.Game, s = G.state.scholar, d = G.genDetail(G.map.px, G.map.py); for (const [dx, dy] of [[0, 1], [1, 0], [-1, 0], [0, -1]]) { const x = s.mx + dx, y = s.my + dy; if (x >= 0 && y >= 0 && x <= 8 && y <= 8 && !G.cellProps(d[y][x]).blocks) return [x, y]; } return null; });
    await tap(`.ord-gridwrap .detail .cell[data-cx="${adj[0]}"][data-cy="${adj[1]}"]`, 'step one square');
    await settle(H); await note(H, '02 step'); await H.shot('02-step');
    await tap('[data-worldinset]', 'open world map');
    await tap(`#mapoverlay .minimap .tile[data-x="${TX}"][data-y="${TY}"]`, 'pick far tile');
    await note(H, '03 far pick'); await H.shot('03-far-pick');
    await tap('[data-td-walk]', 'walk there'); await settle(H);
    let r = await note(H, '04 walk stopped'); await H.shot('04-sighting');
    if (r.td.card) {
      for (let i = 0; i < 8; i++) {
        const bold = await H.text('[data-td="bold"]');
        if (bold && /^Strike/.test(bold)) break;
        if (!(await H.has('[data-td="quiet"]'))) break;
        await tap('[data-td="quiet"]', 'quietly'); await settle(H, 20);
        r = await note(H, '05 quiet ' + i); if (!r.td.card) break;
      }
      if (await H.has('[data-td-more]')) { await tap('[data-td-more]', 'all ways'); await note(H, '05b ways sheet'); await H.shot('05b-ways-sheet'); await tap('[data-td-x]', 'close sheet'); }
      for (let i = 0; i < 4 && await H.has('[data-td="bold"]'); i++) {
        const bold = await H.text('[data-td="bold"]');
        if (!/^Strike/.test(bold || '')) { await tap('[data-td="quiet"]', 'quietly'); await settle(H, 20); continue; }
        await tap('[data-td="bold"]', 'strike'); await settle(H, 20);
        await note(H, '06 strike ' + i); await H.shot('06-strike-' + i);
      }
    }
    for (let i = 0; i < 5; i++) {
      if (await leaveIfCard()) { await note(H, '07 left ' + i); continue; }
      if (await H.has('[data-td-on]')) { await tap('[data-td-on]', 'walk on'); await settle(H); const q = await note(H, '07 walk on ' + i); if (q.td.card) await H.shot('07-stop-' + i); continue; }
      break;
    }
    await note(H, '08 arrived'); await H.shot('08-arrived');
    await pickStay('midday', '09-stay1'); await note(H, '09 stayed'); await H.shot('09-stayed');
    await leaveIfCard();
    await tap('[data-worldinset]', 'open world map'); await tap(`#mapoverlay .minimap .tile[data-x="${T2X}"][data-y="${T2Y}"]`, 'pick further');
    await H.shot('10-further-pick'); await tap('[data-td-walk]', 'walk there'); await settle(H);
    for (let i = 0; i < 5; i++) { const q = await note(H, '11 further ' + i); await H.shot('11-further-' + i); if (await leaveIfCard()) continue; if (await H.has('[data-td-on]')) { await tap('[data-td-on]', 'walk on'); await settle(H); continue; } break; }
    for (let i = 0; i < 3 && (await H.page.evaluate(() => Scattering.Game.dayPart)) < 2; i++) {
      await leaveIfCard('leave it');
      if (!(await pickStay('dusk', '12-stay2-' + i))) break;
      await note(H, '12 stayed ' + i); await H.shot('12-stayed-' + i);
    }
    await leaveIfCard('leave it');
    await note(H, '13 before home'); await H.shot('13-before-home');
    if (await H.has('[data-td-home]')) { await tap('[data-td-home]', 'head home'); await settle(H); }
    for (let i = 0; i < 6 && !(await H.page.evaluate(() => Scattering.Game.state.scholar.insideHaven)); i++) {
      const q = await note(H, '14 home walk ' + i); await H.shot('14-home-' + i);
      if (await leaveIfCard('leave it, walk on home')) continue;
      if (await H.has('[data-td-on]')) { await tap('[data-td-on]', 'walk on home'); await settle(H); continue; }
      break;
    }
    await note(H, '15 homecoming'); await H.shot('15-homecoming');
    if (await H.has('[data-td-x]')) { await tap('[data-td-x]', 'close sheet'); await note(H, '16 fire'); await H.shot('16-fire'); }
    // A second outing while the day lasts: the dawn lead (journeyKinds) is
    // offered at Haven until night.
    for (let o = 0; o < 2 && (await H.page.evaluate(() => Scattering.Game.dayPart)) < 2 && await H.has('[data-td-lead]'); o++) {
      await tap('[data-td-lead]', 'head out again'); await settle(H);
      for (let i = 0; i < 4; i++) { const q = await note(H, `17 out${o} ${i}`); await H.shot(`17-out${o}-${i}`); if (await leaveIfCard()) continue; if (await H.has('[data-td-on]')) { await tap('[data-td-on]', 'walk on'); await settle(H); continue; } break; }
      for (let i = 0; i < 2 && (await H.page.evaluate(() => Scattering.Game.dayPart)) < 2; i++) { await leaveIfCard('leave it'); if (!(await pickStay('dusk', `18-stay-o${o}-${i}`))) break; await note(H, `18 stayed ${o} ${i}`); await H.shot(`18-stayed-o${o}-${i}`); }
      await leaveIfCard('leave it');
      if (await H.has('[data-td-home]')) { await tap('[data-td-home]', 'head home'); await settle(H); }
      for (let i = 0; i < 6 && !(await H.page.evaluate(() => Scattering.Game.state.scholar.insideHaven)); i++) {
        await note(H, `19 home${o} ${i}`); await H.shot(`19-home${o}-${i}`);
        if (await leaveIfCard('leave it, walk on home')) continue;
        if (await H.has('[data-td-on]')) { await tap('[data-td-on]', 'walk on home'); await settle(H); continue; }
        break;
      }
      await note(H, `20 homecoming ${o}`); await H.shot(`20-homecoming-${o}`);
      if (await H.has('[data-td-x]')) { await tap('[data-td-x]', 'close sheet'); await note(H, `21 fire ${o}`); await H.shot(`21-fire-${o}`); }
    }
    if (await H.has('[data-td-sleep]')) { await tap('[data-td-sleep]', 'sleep till dawn'); await settle(H); await note(H, '22 slept'); await H.shot('22-slept'); }
    fs.writeFileSync(path.join(OUT, 'log.json'), JSON.stringify({ log, taps }, null, 1));
  });
  await run.close('tile-day');
})();
