#!/usr/bin/env node
// Browser proof: the quiet woods' one choice in the play loop (w6
// 2026-12-18: the event came 23 times and the play loop had no button for
// it), at a phone viewport by trusted touch (CDP touch events at the centre
// of each control, refused when the control is off screen or covered; no
// desktop clicks, no scrolling to a control).
//
// It serves this checkout from a disposable loopback server (no cache,
// service workers blocked) and seeds Math.random before any script loads.
//
// PREPARED SCENE (labelled, Game API, before the screen is read):
//   - onboarding by DOM clicks (as evidence/2026-12-16/food/phone);
//   - the counter emptied, so Haven's screen shows its own actions;
//   - the quiet woods fired through its own handler (evQuietWoods), as the
//     event scheduler does on its day.
// Everything else is a tap.
//
// Usage: PLAYWRIGHT=<playwright package> [CHROME=<chromium binary>] node quiet-proof.js <height> [outDir]
'use strict';
const path = require('path');
const fs = require('fs');
const http = require('http');
const ROOT = path.resolve(__dirname, '..', '..', '..', '..');
const H = Number(process.argv[2] || 736), W = 390;
const OUT = path.resolve(process.argv[3] || __dirname);
const SEED = 20261218;
const { chromium } = require(process.env.PLAYWRIGHT || 'playwright');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.svg': 'image/svg+xml', '.webmanifest': 'application/manifest+json' };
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

(async () => {
  const srv = await serve();
  const base = 'http://127.0.0.1:' + srv.address().port;
  const browser = await chromium.launch(Object.assign({ headless: true }, process.env.CHROME ? { executablePath: process.env.CHROME } : {}));
  const ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, serviceWorkers: 'block' });
  const page = await ctx.newPage();
  const errors = []; page.on('pageerror', e => errors.push(String(e && e.message || e)));
  const c = await ctx.newCDPSession(page);
  await c.send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
  await page.addInitScript((seed) => {
    let a = seed >>> 0;
    Math.random = function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
    window.fieldTouches = [];
    document.addEventListener('pointerdown', e => { if (e.pointerType === 'touch') window.fieldTouches.push({ trusted: e.isTrusted, control: (e.target.closest('button') || {}).outerHTML?.slice(0, 90) || null }); }, true);
  }, SEED);
  const trace = [], taps = [];
  const shots = path.join(OUT, 'shots'); fs.mkdirSync(shots, { recursive: true });
  async function tap(sel) {
    const el = page.locator(sel).first(); const r = await el.boundingBox();
    if (!r || r.y < 0 || r.y + r.height > H || r.x < 0 || r.x + r.width > W) throw Error('Offscreen or missing control ' + sel + ' ' + JSON.stringify(r));
    const hit = await el.evaluate(e => { const r = e.getBoundingClientRect(), at = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return at === e || e.contains(at); });
    if (!hit) throw Error('Covered control ' + sel);
    await c.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: r.x + r.width / 2, y: r.y + r.height / 2 }] });
    await c.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    taps.push(sel); await page.waitForTimeout(600);
  }
  // The opened list scrolls inside itself: a slow touch swipe, held before
  // release so it does not fling, until the row is in view.
  async function swipe(sel, dy) {
    const r = await page.locator(sel).first().boundingBox();
    if (!r) throw Error('Missing list ' + sel);
    const x = r.x + r.width / 2, y0 = Math.min(r.y + r.height - 20, H - 20);
    await c.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y: y0 }] });
    for (let i = 1; i <= 8; i++) { await c.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x, y: y0 - dy * i / 8 }] }); await page.waitForTimeout(16); }
    await page.waitForTimeout(350);
    await c.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    taps.push('swipe ' + sel); await page.waitForTimeout(500);
  }
  async function tapInList(sel) {
    const inView = () => page.locator(sel).first().evaluate(e => { const r = e.getBoundingClientRect(), at = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return r.y >= 0 && r.bottom <= innerHeight && (at === e || e.contains(at)); }).catch(() => false);
    for (let i = 0; i < 8 && !(await inView()); i++) await swipe('.pl-counter .pl-choices', 120);
    await tap(sel);
  }
  async function frame(label) {
    const r = await page.evaluate((label) => {
      const G = Scattering.Game, s = G.state.scholar, d = document;
      return {
        label, day: s.day, part: G.dayPart, ticks: s.dayTicks, quietWoods: s.quietWoods || null,
        pack: G.worldMonsters().filter(m => m.id === 'hushwolf').length, inCombat: !!(G.inCombat && G.inCombat()),
        scroll: [scrollX, scrollY, d.documentElement.scrollHeight],
        buttons: [...d.querySelectorAll('.pl button')].filter(b => b.offsetParent).map(b => ({ data: Object.entries(b.dataset).map(([k, x]) => k + '=' + x).join(','), text: b.innerText.replace(/\s+/g, ' ').trim().slice(0, 70) })),
        log: (G.log || []).slice(-12).map(e => String((e && e.text) || e).slice(0, 140)),
        touches: (window.fieldTouches || []).length, untrusted: (window.fieldTouches || []).filter(t => !t.trusted).length,
      };
    }, label);
    trace.push(r);
    await page.screenshot({ path: path.join(shots, String(trace.length).padStart(2, '0') + '-' + label.replace(/\W+/g, '-') + '-' + H + '.png') });
    if (r.scroll[1] || r.scroll[2] > H + 1) throw Error('Page scrolls at ' + label + ' ' + JSON.stringify(r.scroll));
    return r;
  }
  const QW = '[data-pl-act="Investigate the quiet woods"]';
  const want = (cond, msg) => { if (!cond) throw Error(msg); };
  let failure = null, prep = null;
  try {
    await page.goto(base + '/'); await page.waitForTimeout(2000);
    const clickSel = async (sel) => { await page.evaluate(s => { const e = document.querySelector(s); if (!e) throw Error('missing ' + s); e.click(); }, sel); await page.waitForTimeout(500); };
    await clickSel('#b-new'); await clickSel('#b-c1');
    await clickSel('button[data-origin="Tucson, Arizona"]');
    await clickSel('button[data-v]');
    for (let i = 0; i < 5; i++) await page.evaluate(k => { [...document.querySelectorAll('.itempick')][k].click(); }, i).then(() => page.waitForTimeout(200));
    await clickSel('#b-go'); await clickSel('#b-name-go'); await page.waitForTimeout(1500);
    await clickSel('#b-wake'); await clickSel('#b-qnext'); await clickSel('[data-sheetbtn="0"]');
    // ---- 1. Haven, before the event: no such choice ----
    await page.evaluate(() => { Scattering.Game.state.scholar.prepStash = []; }); // PREPARED: an empty counter
    await tap('[data-pl="stay"]'); await page.waitForTimeout(600);
    let f = await frame('haven before the event');
    want(!f.buttons.some(b => /Investigate the quiet woods/.test(b.data)), 'the choice shows before the event');
    // ---- 2. the event fires: one choice, first among Haven's actions ----
    prep = await page.evaluate(() => { const G = Scattering.Game; G.evQuietWoods({ id: 'quiet_woods' }); return { day: G.state.scholar.day, key: G.state.runKey }; }); // PREPARED: the scheduler's call
    // The screen redraws on a touch: open the menu and shut it (no game time).
    await tap('[data-pl="menu"]'); await tap('[data-pl="menu-x"]');
    f = await frame('the quiet woods asks');
    want(f.pack > 0 && f.quietWoods, 'the event did not fire: ' + JSON.stringify({ pack: f.pack, q: f.quietWoods }));
    const row = f.buttons.find(b => /Investigate the quiet woods/.test(b.data));
    want(row && /A day-part/.test(row.text), 'no quiet woods choice with its cost on Haven\'s screen: ' + JSON.stringify(f.buttons));
    // ---- 3. tap it: the day-part goes to the treeline ----
    await tap(QW); await page.waitForTimeout(800);
    f = await frame('after investigating');
    const before = trace[trace.length - 2];
    want(!f.quietWoods, 'the question is still open');
    want((f.day - before.day) * 512 + f.ticks - before.ticks >= 128, 'no day-part spent: ' + before.ticks + ' -> ' + f.ticks);
    want(f.log.some(l => /treeline/.test(l)), 'nothing said: ' + f.log.join(' | '));
    want(!f.buttons.some(b => /Investigate the quiet woods/.test(b.data)), 'the choice is still offered after it was answered');
    want(f.untrusted === 0, 'an untrusted touch');
  } catch (e) {
    failure = String(e && e.stack || e);
    await page.screenshot({ path: path.join(OUT, 'FAILED-' + W + 'x' + H + '.png') }).catch(() => {});
  }
  const result = { viewport: [W, H], seed: SEED, prep, taps, failure, errors, trace };
  fs.writeFileSync(path.join(OUT, (failure ? 'FAILED-' : 'result-') + W + 'x' + H + '.json'), JSON.stringify(result, null, 1));
  console.log(failure ? 'FAILED ' + failure : 'ok ' + W + 'x' + H + ' ' + taps.length + ' taps', errors.slice(0, 3));
  await browser.close(); srv.close();
  process.exit(failure ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
