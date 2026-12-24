#!/usr/bin/env node
// The way home over a washed-out bank, on a phone (w13 2026-12-24).
// Serves this checkout from a disposable loopback server (no cache, no
// service worker), opens a headless Chromium phone (390 wide, touch, coarse
// pointer) at 390x736 and 390x844 and plays by trusted CDP touch at each
// control's centre, refused when the control is off screen or covered.
//
// PREPARED SCENE (labelled; Game API before any screen is read): a new
// village with Haven at 4,4, the map marked known, the world's monsters
// removed and encounters off, and the tiles laid out as in AB3 playloop
// 75903: the bearer on creek tile 8,5, the way back a washed-out bank that
// guards 7,5's east side, 8,4 and 8,6 fast creeks, no wood in the pack, and
// the outward explore journey whose next step is the creek at 8,6. Saved,
// reloaded, entered by Continue. Then only taps: Head home, the block card
// (its Scramble across), Head home again until Haven.
// A second prepared copy is walled in (7,5 a fast creek too): Head home
// shows the line that says there is no way home and names the creek.
// A third starts at Haven's dawn with the ground round Haven ringed one
// step out (Haven's own steps are never blocked): rockfall no hands clear,
// except a fallen tree on the west side of 6,4. A visit to any other fire has
// to cross the tree, so its dawn plan should name it and its cost before
// setting out ("Crosses a fallen tree to clear"). Each kind is tapped and
// its route line read.
//
// Usage: PLAYWRIGHT=<pkg> [SCENE_MODES=bank,walled,dawn] node evidence/2026-12-24/stranded-phone/scene.js <outDir>
'use strict';
const path = require('path');
const fs = require('fs');
const http = require('http');
const ROOT = path.resolve(__dirname, '..', '..', '..');
const OUT = path.resolve(process.argv[2] || path.join(require('os').tmpdir(), 'stranded-phone'));
const SEED = Number(process.env.PF_SEED || 4242);
const { chromium } = require(process.env.PLAYWRIGHT || 'playwright');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.svg': 'image/svg+xml', '.webmanifest': 'application/manifest+json', '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg', '.wav': 'audio/wav' };
function serve() {
  const srv = http.createServer((req, res) => {
    let u = decodeURIComponent(req.url.split('?')[0]);
    if (u === '/') u = '/index.html';
    const f = path.join(ROOT, u);
    if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); res.end(); return; }
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
    fs.createReadStream(f).pipe(res);
  });
  return new Promise(r => srv.listen(0, '127.0.0.1', () => r(srv)));
}

async function run(browser, base, height, mode) {
  const walled = mode === 'walled', dawn = mode === 'dawn';
  const ctx = await browser.newContext({ viewport: { width: 390, height }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, serviceWorkers: 'block' });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(String(e && e.message || e)));
  const c = await ctx.newCDPSession(page);
  await c.send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
  await page.addInitScript((seed) => {
    let a = seed >>> 0;
    Math.random = function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
    window.fieldTouches = [];
    document.addEventListener('pointerdown', e => { if (e.pointerType === 'touch') window.fieldTouches.push({ trusted: e.isTrusted, x: e.clientX, y: e.clientY }); }, true);
  }, SEED);
  const shots = path.join(OUT, 'shots');
  fs.mkdirSync(shots, { recursive: true });
  const trace = [], taps = [];
  async function tap(selector) {
    const el = page.locator(selector).first();
    const r = await el.boundingBox();
    if (!r || r.y < 0 || r.y + r.height > height || r.x < 0 || r.x + r.width > 390) throw Error('Offscreen or missing control ' + selector + ' ' + JSON.stringify(r));
    const hit = await el.evaluate(e => { const r = e.getBoundingClientRect(), at = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return at === e || e.contains(at); });
    if (!hit) throw Error('Covered control ' + selector);
    await c.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: r.x + r.width / 2, y: r.y + r.height / 2 }] });
    await c.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    taps.push(selector);
    await page.waitForTimeout(600);
  }
  async function frame(label) {
    const r = await page.evaluate((label) => {
      const G = Scattering.Game, s = G.state.scholar, d = document;
      const pl = d.querySelector('.pl');
      const card = d.querySelector('.pl-trouble');
      const line = d.querySelector('.pl .pl-line');
      return {
        label, screen: pl ? ['dawn', 'place', 'evening', 'night'].find(m => pl.classList.contains('pl-' + m)) || 'other' : 'none',
        viewport: [innerWidth, innerHeight], scroll: [scrollX, scrollY, d.documentElement.scrollHeight],
        pos: [G.map.px, G.map.py], home: G.journeyAtHome(), journey: G.state.journey ? G.state.journey.kind : null,
        kcal: s.kcal, bank: G.tileAt(7, 5).blockFrom ? G.tileAt(7, 5).blockFrom.type : null,
        card: card ? card.innerText.replace(/\s+/g, ' ').trim() : null,
        cardRect: card ? (b => ({ y: b.y, bottom: b.bottom }))(card.getBoundingClientRect()) : null,
        line: line ? line.innerText : null,
        controls: [...d.querySelectorAll('.pl button')].filter(b => b.offsetParent).map(b => ({ data: Object.entries(b.dataset).map(([k, v]) => k + '=' + v).join(','), text: b.innerText.replace(/\s+/g, ' ').trim().slice(0, 60) })),
        touches: (window.fieldTouches || []).length,
      };
    }, label);
    trace.push(r);
    await page.screenshot({ path: path.join(shots, (mode !== 'bank' ? mode + '-' : '') + String(trace.length).padStart(2, '0') + '-' + label.replace(/\W+/g, '-') + '-' + height + '.png') });
    if (r.scroll[1] || r.scroll[2] > height + 1) throw Error('Page scrolling at ' + label);
    if (r.cardRect && (r.cardRect.y < 0 || r.cardRect.bottom > height + 1)) throw Error('Card out of the viewport at ' + label);
    return r;
  }
  let prep = null, failure = null;
  try {
    await page.goto(base + '/');
    await page.waitForFunction(() => globalThis.Scattering && Scattering.Game && Scattering.Game.data && Scattering.Game.data.monsters, null, { timeout: 60000 });
    prep = await page.evaluate(({ walled, dawn }) => {
      const G = Scattering.Game;
      localStorage.setItem('oversight.playloop', 'on');
      G.genRoster('Columbus, Ohio');
      G.newGame('Columbus, Ohio', null, G.generatedRoster[0].id);
      G.depart();
      const v = G.state.village, hx = v.px ?? 4, hy = v.py ?? 4;
      if (hx !== 4 || hy !== 4) throw Error('Haven is not at 4,4: ' + hx + ',' + hy);
      for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) {
        G.markSeen(x, y, 'shared', 'prepared');
        const t = G.tileAt(x, y); if (!t) continue;
        delete t.blockFrom; delete t.needsBridge; delete t.bridged; delete t.bridgeFrom;
        if (t.type !== 'haven') t.type = 'meadow';
      }
      for (const [x, y] of [[7, 4], [8, 4], [6, 5], [7, 5], [8, 5], [7, 6], [8, 6]]) G.tileAt(x, y).type = 'creek';
      for (const [x, y] of [[8, 4], [8, 6]]) G.tileAt(x, y).needsBridge = true;
      G.state.worldMonsters = [];
      const s = G.state.scholar;
      s.inventory = (s.inventory || []).filter(i => !(i && i.material === 'wood'));
      if (dawn) {
        for (const [x, y] of [[7, 4], [8, 4], [6, 5], [7, 5], [8, 5], [7, 6], [8, 6]]) { delete G.tileAt(x, y).needsBridge; G.tileAt(x, y).type = 'meadow'; }
        // Haven's own steps are never blocked (sweepHavenApproachBlockages),
        // so the ring is one step out: the 3x3 round Haven is open, its edge
        // is rockfall (no hands clear it) except a fallen tree on 6,4's west
        for (let k = 3; k <= 5; k++) {
          G.tileAt(6, k).blockFrom = { dx: -1, dy: 0, type: k === 4 ? 'fallen_tree' : 'rockfall' };
          G.tileAt(2, k).blockFrom = { dx: 1, dy: 0, type: 'rockfall' };
          G.tileAt(k, 2).blockFrom = { dx: 0, dy: 1, type: 'rockfall' };
          G.tileAt(k, 6).blockFrom = { dx: 0, dy: -1, type: 'rockfall' };
        }
        G.state.journey = null;
      } else {
        if (walled) G.tileAt(7, 5).needsBridge = true;
        else G.tileAt(7, 5).blockFrom = { dx: 1, dy: 0, type: 'washed_out' };
        G.map.px = 8; G.map.py = 5;
        G.state.journey = { kind: 'explore', at: 5, path: [{ x: 5, y: 4 }, { x: 6, y: 4 }, { x: 7, y: 4 }, { x: 7, y: 5 }, { x: 8, y: 5 }, { x: 8, y: 6 }], target: { x: 8, y: 6 } };
        G.state.journeyOutDay = s.day;
      }
      G.save();
      return { key: G.state.runKey, bearer: G.villagerId, wood: G.woodCount(), mode: dawn ? 'dawn' : walled ? 'walled' : 'bank' };
    }, { walled, dawn });
    // encounters off for the walk (labelled): set after the reload too
    await page.reload();
    await page.waitForFunction(() => document.querySelector('[data-load]'), null, { timeout: 60000 });
    await tap('button[data-load="' + prep.key + '"]');
    await page.waitForTimeout(1200);
    await page.evaluate(() => { const G = Scattering.Game; G.checkEncounter = () => null; G.state.worldMonsters = []; });
    for (let i = 0; i < 4 && await page.evaluate(() => [...document.querySelectorAll('[data-sheetbtn]')].some(b => b.offsetParent)); i++) await tap('[data-sheetbtn]');
    if (dawn) {
      await frame('dawn at Haven');
      trace.push({ label: 'dawn board', board: await page.evaluate(() => { const G = Scattering.Game; return { at: [G.map.px, G.map.py], b: [[6, 4, 5, 4], [2, 4, 3, 4], [4, 2, 4, 3], [4, 6, 4, 5]].map(([x, y, fx, fy]) => [x, y, G.tileAt(x, y) && G.tileAt(x, y).blockFrom, G.blockCrossing && JSON.stringify(G.blockCrossing(x, y, fx, fy))]), first: G.journeyKinds().map(k => [k.id, k.plans[0] && JSON.stringify(k.plans[0].path)]) }; }) });
      const kinds = await page.$$eval('[data-pl-kind]:not([disabled])', bs => bs.map(b => b.dataset.plKind));
      let seen = null; const routes = [];
      for (const k of kinds) {
        await tap('[data-pl-kind="' + k + '"]');
        const txt = await page.evaluate(() => { const r = document.querySelector('.pl-route'); return r ? r.innerText.replace(/\s+/g, ' ').trim() : ''; });
        routes.push({ kind: k, route: txt });
        if (!seen && /Crosses a fallen tree to clear/.test(txt)) { seen = k; await frame('plan names the tree'); }
      }
      trace.push({ label: 'routes', routes });
      if (!seen) throw Error('No dawn plan named the tree: ' + JSON.stringify(routes));
    } else {
    await frame('on the creek tile');
    await tap('[data-pl="home"]');
    const met = await frame(walled ? 'no way home' : 'the bank on the way home');
    if (walled) {
      if (!/No way home/.test(met.line || '') || !/creek runs fast/.test(met.line || '')) throw Error('No honest line: ' + met.line);
      if (met.journey) throw Error('The outward journey is still the next step');
    } else {
      if (!met.card || !/Scramble across/.test(met.card)) throw Error('No crossing on the card: ' + met.card);
      await tap('.pl-trouble [data-pl="clear"]');
      await frame('scrambled across');
      for (let i = 0; i < 4 && !(await page.evaluate(() => Scattering.Game.journeyAtHome())); i++) await tap('[data-pl="home"]');
      const end = await frame('home');
      if (!end.home) throw Error('Not home: ' + JSON.stringify(end.pos));
    }
    }
  } catch (e) { failure = String(e && e.message || e); }
  const receipt = { height, mode, seed: SEED, prepared: prep, taps, trace, errors, failure };
  fs.writeFileSync(path.join(OUT, `receipt-${mode !== 'bank' ? mode + '-' : ''}${height}${failure ? '.failed' : ''}.json`), JSON.stringify(receipt, null, 1));
  await ctx.close();
  return receipt;
}

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const srv = await serve();
  const base = 'http://127.0.0.1:' + srv.address().port;
  const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
  let bad = 0;
  for (const h of [736, 844]) for (const m of (process.env.SCENE_MODES ? process.env.SCENE_MODES.split(',') : ['bank', 'walled', 'dawn'])) {
    const r = await run(browser, base, h, m);
    console.log(h, m, r.failure ? 'FAIL ' + r.failure : 'ok', 'taps ' + r.taps.length, 'errors ' + r.errors.length);
    if (r.failure || r.errors.length) bad++;
  }
  await browser.close(); srv.close();
  process.exit(bad ? 1 : 0);
})().catch(e => { console.error(e.stack); process.exit(1); });
