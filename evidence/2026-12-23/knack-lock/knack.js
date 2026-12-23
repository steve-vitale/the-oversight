#!/usr/bin/env node
// The first-knack lock by trusted touch at 390x736 and 390x844 (w11, 2026-12-23).
// Trusted CDP touch for every press; PREPARED SCENES are labelled in the
// report (Game API calls before or between presses, then S.ui.rerender()).
// Usage: PLAYWRIGHT=<pkg> CHROME=<exe> node knack.js <root> <outDir> <midrun.json>
'use strict';
const path = require('path'), fs = require('fs'), http = require('http');
const ROOT = path.resolve(process.argv[2]), OUT = path.resolve(process.argv[3]), MID = process.argv[4], EARLY = process.argv[5];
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
const report = [];

async function session(browser, base, height, name, body) {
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
    document.addEventListener('pointerdown', e => { if (e.pointerType === 'touch') window.fieldTouches.push({ trusted: e.isTrusted }); }, true);
  }, SEED);
  fs.mkdirSync(path.join(OUT, 'shots'), { recursive: true });
  const H = {
    page, height, prepared: [],
    async tap(selector) {
      const el = page.locator(selector).first();
      const r = await el.boundingBox();
      if (!r || r.y < 0 || r.y + r.height > height || r.x < 0 || r.x + r.width > 390) throw Error('Offscreen or missing control ' + selector + ' ' + JSON.stringify(r));
      const hit = await el.evaluate(e => { const r = e.getBoundingClientRect(), at = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return at === e || e.contains(at); });
      if (!hit) throw Error('Covered control ' + selector);
      await c.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: r.x + r.width / 2, y: r.y + r.height / 2 }] });
      await c.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
      await page.waitForTimeout(500);
    },
    async has(selector) { return page.evaluate(s => [...document.querySelectorAll(s)].some(b => b.offsetParent), selector); },
    // Bring an element into view inside its own scrolling list by slow touch swipes.
    async swipeTo(selector) {
      for (let i = 0; i < 45; i++) {
        const st = await page.evaluate((sel) => {
          const e = document.querySelector(sel); if (!e) return null;
          const r = e.getBoundingClientRect(), at = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2);
          let s = e.parentElement; while (s && s !== document.body) { const cs = getComputedStyle(s); if (/(auto|scroll)/.test(cs.overflowY) && s.scrollHeight > s.clientHeight) break; s = s.parentElement; }
          const b = (s && s !== document.body ? s : document.documentElement).getBoundingClientRect();
          return { ok: r.top >= b.top - 1 && r.bottom <= b.bottom + 1 && r.top >= 0 && r.bottom <= innerHeight && (at === e || e.contains(at)), y: r.top, top: Math.max(0, b.top), bottom: Math.min(innerHeight, b.bottom) };
        }, selector);
        if (!st) throw Error('missing ' + selector);
        if (st.ok) return;
        const x = 195, down = st.y > (st.top + st.bottom) / 2;
        const a = down ? st.top + (st.bottom - st.top) * 0.75 : st.top + (st.bottom - st.top) * 0.25;
        const b = down ? st.top + (st.bottom - st.top) * 0.3 : st.top + (st.bottom - st.top) * 0.7;
        await c.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y: a }] });
        for (let k = 1; k <= 10; k++) { await c.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x, y: a + (b - a) * k / 10 }] }); await page.waitForTimeout(25); }
        await page.waitForTimeout(250);
        await c.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
        await page.waitForTimeout(500);
      }
      throw Error('not reachable ' + selector);
    },
    async answerSheets() {
      for (let i = 0; i < 4; i++) { if (!(await H.has('[data-sheetbtn]'))) return; await H.tap('[data-sheetbtn]'); }
    },
    async prep(label, fn, arg) { H.prepared.push(label); return page.evaluate(fn, arg); },
    // Screenshot and the phone checks: no page scroll, the target on screen,
    // uncovered, and its text not clipped (scroll size larger than its box).
    async shot(label, target) {
      const file = path.join(OUT, 'shots', `${name}-${label.replace(/\W+/g, '-')}-${height}.png`);
      const r = await page.evaluate((target) => {
        const d = document;
        const clipped = (el) => [el, ...el.querySelectorAll('*')].filter(x => x.offsetParent && (x.scrollHeight > x.clientHeight + 2 || x.scrollWidth > x.clientWidth + 2) && !/(auto|scroll)/.test(getComputedStyle(x).overflowY) && getComputedStyle(x).overflow !== 'visible').map(x => ({ tag: x.tagName, cls: x.className, text: x.innerText.slice(0, 90), sh: x.scrollHeight, ch: x.clientHeight, sw: x.scrollWidth, cw: x.clientWidth }));
        let t = null;
        if (target) {
          const e = typeof target === 'string' ? d.querySelector(target) : null;
          const el = e || [...d.querySelectorAll('button,p,div,small,span')].filter(x => x.offsetParent && x.innerText && x.innerText.includes(target.text)).sort((a, b) => a.innerText.length - b.innerText.length)[0];
          if (el) {
            const b = el.getBoundingClientRect(), at = d.elementFromPoint(b.x + b.width / 2, Math.min(innerHeight - 1, b.y + b.height / 2));
            t = { text: el.innerText.replace(/\s+/g, ' ').slice(0, 300), top: Math.round(b.top), bottom: Math.round(b.bottom), onScreen: b.top >= 0 && b.bottom <= innerHeight, uncovered: !!at && (at === el || el.contains(at) || at.contains(el)), disabled: !!el.disabled, cls: el.className, clipped: clipped(el) };
          } else t = { missing: true };
        }
        return { scrollH: d.documentElement.scrollHeight, inner: innerHeight, scrolled: scrollY, target: t, touches: (window.fieldTouches || []).length, trusted: (window.fieldTouches || []).every(x => x.trusted) };
      }, target || null);
      await page.screenshot({ path: file });
      const row = Object.assign({ scene: name, label, height, shot: path.basename(file), prepared: H.prepared.slice() }, r);
      report.push(row);
      console.log(`${height} ${name} / ${label}: page ${r.scrollH}/${r.inner}${r.target ? ' target ' + JSON.stringify({ on: r.target.onScreen, unc: r.target.uncovered, dis: r.target.disabled, clip: (r.target.clipped || []).length, missing: r.target.missing }) : ''}`);
      return row;
    },
  };
  try {
    await page.goto(base + '/');
    await page.waitForFunction(() => globalThis.Scattering && Scattering.Game && Scattering.Game.data && Scattering.Game.data.monsters, null, { timeout: 60000 });
    await body(H);
  } catch (e) {
    console.log(`${height} ${name}: FAILED ${e.message}`);
    report.push({ scene: name, height, failed: e.message, prepared: H.prepared });
    try { await page.screenshot({ path: path.join(OUT, 'shots', `${name}-FAILED-${height}.png`) }); } catch (e2) { console.warn(e2.message); }
  } finally {
    if (errors.length) report.push({ scene: name, height, pageErrors: errors.slice(0, 5) });
    await ctx.close();
  }
}

// Load a mid-run save blob through the game's own save (index and all), then Continue.
// The first-knack lock, by touch (w11 2026-12-23). The save is a real
// playloop sim whose bot never answered the first-knack sheet while other
// grants filled all six slots: the state the softlock came from.
async function scene(browser, base, height, blob) {
  await session(browser, base, height, 'knack', async (H) => {
    const key = await H.prep('mid-run playloop sim save (knack never answered, every slot full) written through Scattering.state.save', (json) => {
      localStorage.setItem('oversight.playloop', 'on');
      const st = JSON.parse(json);
      const ok = Scattering.state.save(st);
      if (ok !== true) throw Error('save refused ' + ok);
      return st.runKey;
    }, blob);
    const state = () => H.page.evaluate(() => { const G = Scattering.Game, s = G.state.scholar; return { pending: (s.knackChoices || []).map(c => c.id), live: G.liveKnackChoices().map(c => c.id), chosen: !!s.knackChosen, held: (s.abilities || []).map(a => a.id || a), slots: G.abilitySlots(), sheet: !!document.querySelector('.sheet [data-sheetbtn]') && /Something changed in you/.test((document.querySelector('.sheet-head') || {}).innerText || ''), waitSaid: (G.log || []).filter(e => /It waits\. It will come back/.test(String((e && e.text) || e))).length }; });
    const cont = async () => {
      await H.page.reload();
      await H.page.waitForFunction(() => document.querySelector('[data-load]'), null, { timeout: 60000 });
      await H.tap('button[data-load="' + key + '"]');
      await H.page.waitForTimeout(1500);
    };
    await cont();
    let r = await H.shot('full: Continue, no sheet', null); r.state = await state();
    // The game goes on: its other pending sheets and the day answer touch.
    await H.answerSheets();
    const before = await H.page.evaluate(() => document.querySelector('.pl') && document.querySelector('.pl').className);
    if (await H.has('[data-pl="stay"]')) await H.tap('[data-pl="stay"]');
    await H.page.waitForTimeout(900); await H.answerSheets();
    const after = await H.page.evaluate(() => document.querySelector('.pl') && document.querySelector('.pl').className);
    r = await H.shot('full: the day goes on by touch', null); r.state = await state(); r.screens = [before, after];
    // A second Continue while still full: still no sheet, nothing lost.
    await cont();
    r = await H.shot('full: second Continue', null); r.state = await state();
    // A slot opens: PREPARED, one held ability let go (no slot count changes).
    await H.prep('one held ability let go (the last in s.abilities) so a slot is free; then the screen redraws', () => { const G = Scattering.Game, s = G.state.scholar; const gone = s.abilities.pop(); (Scattering.ui && Scattering.ui.rerender && Scattering.ui.rerender()); return gone && (gone.id || gone); });
    await H.page.waitForTimeout(800);
    r = await H.shot('slot free: the sheet is back', '.sheet'); r.state = await state();
    const offered = await H.page.evaluate(() => [...document.querySelectorAll('.sheet [data-sheetbtn]')].map(b => b.innerText.split('\n')[0].trim()));
    r.offered = offered;
    await H.swipeTo('.sheet [data-sheetbtn="0"]');
    await H.tap('.sheet [data-sheetbtn="0"]');
    await H.page.waitForTimeout(800);
    r = await H.shot('picked by touch', null); r.state = await state();
    await H.page.evaluate(() => Scattering.Game.save());
    await cont();
    r = await H.shot('after the pick: Continue', null); r.state = await state();
  });
}
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const srv = await serve();
  const base = 'http://127.0.0.1:' + srv.address().port;
  const browser = await chromium.launch(Object.assign({ headless: true }, process.env.CHROME ? { executablePath: process.env.CHROME } : {}));
  const blob = fs.readFileSync(MID, 'utf8');
  try { for (const h of [736, 844]) await scene(browser, base, h, blob); }
  finally {
    await browser.close(); srv.close();
    fs.writeFileSync(path.join(OUT, 'knack-report.json'), JSON.stringify({ root: '.', seed: SEED, mid: path.basename(MID), rows: report }, null, 1));
  }
})().catch(e => { console.error(e); process.exit(1); });
