// phone-touch.js: a phone-sized page of this checkout driven by trusted CDP
// touch, shared by browser proofs (docs/BROWSER-PLAYTESTING.md,
// docs/MOBILE-PLAYTEST.md). Serves the checkout from a loopback server.
//
//   const P = require('./lib/phone-touch');
//   const run = await P.open({ out, seed });          // PLAYWRIGHT, CHROME env
//   await run.session(736, 'scene', async H => { await H.newRun(); await H.tap('[data-pl="stay"]'); });
//   await run.close('name');                           // writes trace.json, sets the exit code
'use strict';
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..', '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.svg': 'image/svg+xml', '.webmanifest': 'application/manifest+json' };
function serve() {
  const srv = http.createServer((req, res) => {
    let u = decodeURIComponent(req.url.split('?')[0]);
    if (u === '/') u = '/index.html';
    const f = path.join(ROOT, u);
    if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); res.end(); return; }
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
    res.end(fs.readFileSync(f));
  });
  return new Promise(r => srv.listen(0, '127.0.0.1', () => r(srv)));
}
async function open(opts) {
  const pw = require(process.env.PLAYWRIGHT || 'playwright');
  const srv = await serve(), base = 'http://127.0.0.1:' + srv.address().port;
  const browser = await pw.chromium.launch(Object.assign({ headless: true }, process.env.CHROME ? { executablePath: process.env.CHROME } : {}));
  const OUT = path.resolve(opts.out), SEED = opts.seed || 4242;
  fs.mkdirSync(path.join(OUT, 'shots'), { recursive: true });
  const trace = []; let pass = 0, fail = 0;
  const check = (h, scene, name, ok, info) => {
    if (ok) pass++; else fail++;
    trace.push({ height: h, scene, check: name, ok: !!ok, info: info === undefined ? null : info });
    console.log(`${ok ? 'ok  ' : 'FAIL'} ${h} ${scene}: ${name}${ok || info === undefined ? '' : ' — ' + JSON.stringify(info)}`);
  };
  async function session(height, scene, body) {
    const ctx = await browser.newContext({ viewport: { width: 390, height }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, serviceWorkers: 'block' });
    const page = await ctx.newPage(), errors = [];
    page.on('pageerror', e => errors.push(String((e && e.message) || e)));
    // A tile-day render that throws is caught and warned, never silent: count it.
    page.on('console', m => { const t = m.text(); if (/^\[tileday\]/.test(t)) errors.push(t.slice(0, 200)); });
    const c = await ctx.newCDPSession(page);
    await c.send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
    await page.addInitScript(require('../screen-truth-check.js').runDice, SEED);
    await page.addInitScript(() => {
      window.__touches = [];
      document.addEventListener('pointerdown', e => { if (e.pointerType === 'touch') window.__touches.push(e.isTrusted); }, true);
    });
    const H = {
      page, height, scene,
      check: (name, ok, info) => check(height, scene, name, ok, info),
      async tap(sel) {
        const el = page.locator(sel).first(), r = await el.boundingBox({ timeout: 8000 });
        if (!r || r.y < 0 || r.y + r.height > height || r.x < 0 || r.x + r.width > 390) throw Error('offscreen or missing ' + sel + ' ' + JSON.stringify(r));
        const hit = await el.evaluate(e => { const b = e.getBoundingClientRect(), at = document.elementFromPoint(b.x + b.width / 2, b.y + b.height / 2); return at === e || e.contains(at); });
        if (!hit) throw Error('covered ' + sel);
        await c.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: r.x + r.width / 2, y: r.y + r.height / 2 }] });
        await c.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
        await page.waitForTimeout(500);
      },
      // A trusted touch at a point, whatever is there now (a thumb landing
      // again where a control was). Returns what it hit.
      async tapAt(x, y) {
        const hit = await page.evaluate(([px, py]) => { const e = document.elementFromPoint(px, py); const b = e && e.closest('button'); return b ? b.innerText.replace(/\s+/g, ' ').trim().slice(0, 60) : (e ? '[' + e.tagName + ']' : null); }, [x, y]);
        await c.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
        await c.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
        await page.waitForTimeout(500);
        return hit;
      },
      async has(sel) { return page.evaluate(s => [...document.querySelectorAll(s)].some(b => b.offsetParent), sel); },
      async text(sel) { return page.evaluate(s => { const e = document.querySelector(s); return e ? e.innerText : null; }, sel); },
      async sheets() { for (let i = 0; i < 6 && await H.has('[data-sheetbtn]'); i++) await H.tap('[data-sheetbtn]'); },
      async shot(label) { await page.screenshot({ path: path.join(OUT, 'shots', `${scene}-${label.replace(/\W+/g, '-')}-${height}.png`) }); },
      // A prepared scene: fn runs in the page and is labelled in the trace.
      async prepare(label, fn, arg) { trace.push({ height, scene, prepared: label }); const r = await page.evaluate(fn, arg); await page.waitForTimeout(300); return r; },
      async redraw() { await page.evaluate(() => Scattering.ui.rerender()); await page.waitForTimeout(300); },
      async newRun(prep, arg) {
        trace.push({ height, scene, prepared: 'new run through newGame/depart, world monsters cleared, play loop on, saved and Continued by touch' });
        const key = await page.evaluate(() => {
          const G = Scattering.Game;
          localStorage.setItem('oversight.playloop', 'on');
          G.genRoster('Columbus, Ohio'); G.newGame('Columbus, Ohio', null, G.generatedRoster[0].id); G.depart();
          G.state.worldMonsters = [];
          return null;
        });
        if (prep) await H.prepare('scene set up', prep, arg);
        const k = await page.evaluate(() => { const G = Scattering.Game; if (Scattering.state.save(G.state) !== true) throw Error('save refused'); return G.state.runKey; });
        await page.reload();
        await page.waitForFunction(() => document.querySelector('[data-load]'), null, { timeout: 60000 });
        await H.tap('button[data-load="' + k + '"]');
        await page.waitForTimeout(1500);
        await H.sheets();
        return key;
      },
      async fits(name) {
        const f = await page.evaluate(() => ({ page: document.documentElement.scrollHeight, inner: innerHeight, off: [...document.querySelectorAll('.pl button')].filter(b => b.offsetParent && !b.closest('.scroll') && b.getBoundingClientRect().bottom > innerHeight + 0.5).map(b => b.innerText.slice(0, 30)) }));
        H.check((name || 'the screen') + ' fits one phone screen', f.page <= f.inner && !f.off.length, f);
      },
      // The night by touch: stay in, answer nothing, the fire, sleep.
      async night() {
        if (await H.has('[data-pl="stay"]')) { await H.tap('[data-pl="stay"]'); await H.sheets(); }
        for (let i = 0; i < 8 && await H.has('[data-plh-later]'); i++) await H.tap('[data-plh-later]');
        await H.tap('[data-pl="fire"]'); await page.waitForTimeout(900); await H.sheets();
        await H.tap('[data-pl="sleep"]'); await page.waitForTimeout(1500); await H.sheets();
      },
    };
    try {
      await page.goto(base + '/');
      await page.waitForFunction(() => globalThis.Scattering && Scattering.Game && Scattering.Game.data && Scattering.Game.data.monsters && Scattering.Game.dataReady, null, { timeout: 60000 });
      await body(H);
    } catch (e) {
      check(height, scene, 'scene ran to its end', false, e.message);
      try { await H.shot('FAILED'); } catch (e2) { console.warn('screenshot', e2.message); }
    } finally {
      check(height, scene, 'every press was a trusted touch', await page.evaluate(() => (window.__touches || []).every(Boolean)).catch(() => false));
      const broke = await page.evaluate(() => (Scattering.Game && Scattering.Game.turnErrors) || []).catch(() => ['page gone']);
      check(height, scene, 'nobody\'s turn broke in a fight', broke.length === 0, broke.slice(0, 3));
      check(height, scene, 'no page errors', errors.length === 0, errors.slice(0, 3));
      await ctx.close();
    }
  }
  return {
    session, check,
    async close(name) {
      await browser.close(); srv.close();
      fs.writeFileSync(path.join(OUT, 'trace.json'), JSON.stringify({ seed: SEED, pass, fail, trace }, null, 1));
      console.log(`\n${name}: ${pass} passed, ${fail} failed`);
      process.exit(fail ? 1 : 0);
    },
  };
}
module.exports = { open, ROOT };
