#!/usr/bin/env node
// Browser proof: a standing ask on Haven's people card (decisions-not-grind
// B, lead 2026-12-18: "an ask stands until the player changes it, the person
// refuses, or they can't"), at a phone viewport by trusted touch (CDP touch
// events at the centre of each control, refused when the control is off
// screen or covered; no desktop clicks, no scrolling to a control).
//
// PREPARED SCENE (labelled, Game API, before the screen is read):
//   - onboarding by DOM clicks (as evidence/2026-12-16/food/phone);
//   - the counter emptied; the first person on Haven's list given trust 60;
//   - the day's clock run on through Game.tickAction (a day passing).
// Everything else is a tap.
//
// Usage: PLAYWRIGHT=<playwright package> [CHROME=<chromium binary>] node standing-proof.js <height> [outDir]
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
    for (let i = 0; i < 8 && !(await inView()); i++) await swipe('.pl-choices.scroll', 120);
    await tap(sel);
  }
  // Haven's people sheet (its list, a person, their asks) is opened by the
  // player. On this base it
  // makes the page taller than the phone at 390x736 (found here, not caused
  // here: this proof's change is the person card's ask row). It is recorded
  // (pageTallWithList), not failed; every other frame must fit.
  const tall = [];
  async function frame(label, listOpen) {
    const r = await page.evaluate((label) => {
      const G = Scattering.Game, s = G.state.scholar, v = G.state.village, d = document;
      return {
        label, day: s.day, part: G.dayPart, ticks: s.dayTicks,
        asks: JSON.parse(JSON.stringify(v.assignments || {})),
        scroll: [scrollX, scrollY, d.documentElement.scrollHeight],
        buttons: [...d.querySelectorAll('.pl button')].filter(b => b.offsetParent).map(b => ({ data: Object.entries(b.dataset).map(([k, x]) => k + '=' + x).join(','), text: b.innerText.replace(/\s+/g, ' ').trim().slice(0, 80) })),
        log: (G.log || []).slice(-10).map(e => String((e && e.text) || e).slice(0, 160)),
        touches: (window.fieldTouches || []).length, untrusted: (window.fieldTouches || []).filter(t => !t.trusted).length,
      };
    }, label);
    trace.push(r);
    await page.screenshot({ path: path.join(shots, String(trace.length).padStart(2, '0') + '-' + label.replace(/\W+/g, '-') + '-' + H + '.png') });
    if (listOpen && !r.scroll[1] && r.scroll[2] > H + 1) tall.push({ label, scrollHeight: r.scroll[2] });
    else if (r.scroll[1] || r.scroll[2] > H + 1) throw Error('Page scrolls at ' + label + ' ' + JSON.stringify(r.scroll));
    return r;
  }
  const want = (cond, msg) => { if (!cond) throw Error(msg); };
  const askRow = f => f.buttons.find(b => /plhDo=ask$/.test(b.data));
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
    await page.evaluate(() => { Scattering.Game.state.scholar.prepStash = []; }); // PREPARED: an empty counter
    await tap('[data-pl="stay"]'); await page.waitForTimeout(600);
    // ---- 1. Haven's people: the first person ----
    await tap('[data-plh="list"]');
    let f = await frame('haven people', true);
    const vid = await page.locator('[data-plh-person]').first().getAttribute('data-plh-person');
    prep = await page.evaluate(vid => { const G = Scattering.Game; (G.state.village.trust = G.state.village.trust || {})[vid] = 60; return { vid, name: G.displayName(vid), key: G.state.runKey }; }, vid); // PREPARED: trust 60
    await tap('[data-plh-person="' + vid + '"]');
    f = await frame('the person', true);
    want(askRow(f) && !/Each day/.test(askRow(f).text), 'no Ask for help row, or a standing ask already: ' + JSON.stringify(askRow(f)));
    // ---- 2. ask them to fetch water ----
    await tap('[data-plh-do="ask"]');
    f = await frame('ask for help', true);
    await tapInList('[data-plh-do="ask"][data-arg="water"]');
    f = await frame('asked to fetch water', true);
    want((f.asks[vid] || {}).task === 'water' && f.asks[vid].standing, 'no standing ask: ' + JSON.stringify(f.asks));
    want(f.log.some(l => /Each day, until you say otherwise/.test(l)), 'the ask does not say it stands: ' + f.log.join(' | '));
    // ---- 3. a day on, the card still names it ----
    await page.evaluate(vid => { const G = Scattering.Game, s = G.state.scholar, d0 = s.day; const here = () => (G.havenPeople() || []).some(p => p.vid === vid); for (let i = 0; i < 240 && !G.over && !(s.day > d0 && here()); i++) G.tickAction(16); }, vid); // PREPARED: a day passes, until they are back at the fire
    await tap('[data-pl="menu"]'); await tap('[data-pl="menu-x"]'); // a touch redraws
    f = await frame('a day on', true);
    if (await page.locator('[data-pl="stay"]').count()) await tap('[data-pl="stay"]');
    f = await frame('staying at Haven', true);
    // A visitor's card may be waiting (the river trader on this seed): it is
    // answered by touch, the free answer, so Haven's people show again.
    if (await page.locator('[data-pl-trader="snub"]').count()) { await tap('[data-pl-trader="snub"]'); f = await frame('the trader turned away', true); want(!f.buttons.some(b => /plTrader=/.test(b.data)), 'the trader card stays after it was answered'); }
    // Evening asks waiting on this day are set aside by touch ("Not now").
    for (let i = 0; i < 4 && !(await page.locator('[data-plh="list"]').count()) && (await page.locator('[data-plh-later]').count()); i++) { await tap('[data-plh-later]'); f = await frame('an ask set aside', true); }
    await tap('[data-plh="list"]');
    await tap('[data-plh-person="' + vid + '"]');
    f = await frame('a day later', true);
    want(f.day > trace[0].day, 'no day passed');
    want((f.asks[vid] || {}).task === 'water' && f.asks[vid].lastDay != null, 'the ask did not stand or was not worked: ' + JSON.stringify(f.asks[vid]));
    want(/Each day: fetch water/i.test((askRow(f) || {}).text || ''), 'the card does not name the standing ask: ' + JSON.stringify(askRow(f)));
    // ---- 4. "You should rest." ends it ----
    await tap('[data-plh-do="ask"]');
    await tapInList('[data-plh-do="ask"][data-arg="rest"]');
    f = await frame('told to rest', true);
    want(!f.asks[vid], 'the ask did not end: ' + JSON.stringify(f.asks[vid]));
    // ---- 5. the trader asks once (found by this proof: the card stayed) ----
    await tap('[data-plh="close"]');
    await page.evaluate(() => { const G = Scattering.Game; G.evRiverTrader({ id: 'river_trader' }); }); // PREPARED: the scheduler's call
    await tap('[data-pl="menu"]'); await tap('[data-pl="menu-x"]'); // a touch redraws
    f = await frame('the trader at the gate', true);
    want(f.buttons.some(b => /plTrader=snub/.test(b.data)), 'no trader card: ' + JSON.stringify(f.buttons));
    await tap('[data-pl-trader="snub"]');
    f = await frame('the trader answered', true);
    want(!f.buttons.some(b => /plTrader=/.test(b.data)), 'the trader card stays after it was answered');
    want(f.untrusted === 0, 'an untrusted touch');
  } catch (e) {
    failure = String(e && e.stack || e);
    await page.screenshot({ path: path.join(OUT, 'FAILED-standing-' + W + 'x' + H + '.png') }).catch(() => {});
  }
  const result = { viewport: [W, H], seed: SEED, prep, taps, failure, errors, pageTallWithList: tall, trace };
  fs.writeFileSync(path.join(OUT, (failure ? 'FAILED-standing-' : 'standing-') + W + 'x' + H + '.json'), JSON.stringify(result, null, 1));
  console.log(failure ? 'FAILED ' + failure : 'ok ' + W + 'x' + H + ' ' + taps.length + ' taps', errors.slice(0, 3));
  await browser.close(); srv.close();
  process.exit(failure ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
