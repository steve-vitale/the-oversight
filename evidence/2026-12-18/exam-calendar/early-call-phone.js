#!/usr/bin/env node
// Phone pass for the exam calendar's early-call row (w7, 2026-12-18).
// NOT the phone-frame proof (that proof is not refreshed here); a pass on the
// one card this change adds: Haven's people list, "The show", "Call the
// second draft early".
//
// Serves a checkout from a disposable loopback server (no cache, no service
// worker), opens a headless Chromium phone (390 wide, touch, coarse pointer)
// and plays with trusted touch only: CDP touch events at the centre of each
// control, refused when the control is off screen or covered.
//
// PREPARED SCENE (labelled; Game API, before any screen is read): a new
// village, the System marked arrived, wave 1's ledger bar filled and wave 1's
// held places marked cleared (so wave 1 is mastered by the rule), dusk at
// Haven (dayPart 2). Saved; the page reloads and the run is entered by its
// Continue button. After that, everything is a tap.
//
// Stages: evening at Haven; Haven's people list with the call row; the call
// taken (the System's line, wave 2 now); Continue after a reload (the call is
// in the saved run).
//
// Usage: PLAYWRIGHT=<pkg> node early-call-phone.js <checkoutRoot> <outDir>
'use strict';
const path = require('path');
const fs = require('fs');
const http = require('http');
const ROOT = path.resolve(process.argv[2] || process.cwd());
const OUT = path.resolve(process.argv[3] || '.');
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

async function run(browser, base, height) {
  const ctx = await browser.newContext({ viewport: { width: 390, height }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, serviceWorkers: 'block' });
  const page = await ctx.newPage();
  const errors = [], warns = [];
  page.on('pageerror', e => errors.push(String(e && e.message || e)));
  page.on('console', m => { if (m.type() === 'warning' || m.type() === 'error') warns.push(m.text().slice(0, 200)); });
  const c = await ctx.newCDPSession(page);
  await c.send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
  await page.addInitScript((seed) => {
    let a = seed >>> 0;
    Math.random = function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
    window.fieldTouches = [];
    document.addEventListener('pointerdown', e => { if (e.pointerType === 'touch') window.fieldTouches.push({ trusted: e.isTrusted, x: e.clientX, y: e.clientY, control: (e.target.closest('button,[data-cx]') || {}).outerHTML?.slice(0, 90) || null }); }, true);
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
    await page.waitForTimeout(450);
  }
  const visible = sel => page.evaluate(s => [...document.querySelectorAll(s)].some(b => { const r = b.getBoundingClientRect(); return b.offsetParent && r.height > 0 && r.y >= 0 && r.bottom <= innerHeight; }), sel);
  async function frame(label, extra) {
    const r = await page.evaluate(({ label }) => {
      const G = Scattering.Game, s = G.state.scholar, d = document;
      const pl = d.querySelector('.pl');
      const screen = (d.body.classList.contains('playloop') && pl) ? (['dawn', 'place', 'evening', 'night'].find(m => pl.classList.contains('pl-' + m)) || 'unknown') : 'unknown';
      const SEL = ['.pl-art', '.pl-title', '.pl-foot', '.pl-card'];
      const rects = Object.fromEntries(SEL.map(q => { const e = d.querySelector(q); const b = e ? e.getBoundingClientRect() : null; return [q, b ? { x: b.x, y: b.y, width: b.width, height: b.height, bottom: b.bottom } : null]; }));
      const row = d.querySelector('[data-plh-gather="wave:call"]');
      const rb = row ? row.getBoundingClientRect() : null;
      const cal = G.state.waveCalendar || {};
      return {
        label, screen, viewport: [innerWidth, innerHeight], scroll: [scrollX, scrollY, d.documentElement.scrollHeight], rects,
        day: s.day, part: G.dayPart || 0, home: !!(G.journeyAtHome && G.journeyAtHome()), wave: G.unlockedWave(),
        calendar: { arrived: cal.arrived || null, called: cal.called || null, calls: cal.calls || null },
        viewership: (G.state.village || {}).viewership, offer: (() => { try { return G.waveEarlyCallOffer(); } catch (e) { return String(e); } })(), sysArrived: !!G.state.systemArrived,
        callRow: row ? { text: row.innerText.replace(/\s+/g, ' ').trim(), rect: { y: rb.y, bottom: rb.bottom, height: rb.height }, spill: row.scrollHeight > row.clientHeight + 1 } : null,
        result: (d.querySelector('.pl-result') || {}).innerText || null,
        line: (d.querySelector('.pl .pl-line') || {}).innerText || null,
        lastLog: (G.log || []).slice(-4).map(x => (typeof x === 'string' ? x : (x && (x.text || x.msg)) || '').slice(0, 200)),
        controls: [...d.querySelectorAll('.pl button')].filter(b => b.offsetParent).map(b => ({ data: Object.entries(b.dataset).map(([k, v]) => k + '=' + v).join(','), text: b.innerText.replace(/\s+/g, ' ').trim().slice(0, 80), disabled: b.disabled })),
        phone: { touch: navigator.maxTouchPoints, coarse: matchMedia('(pointer: coarse)').matches, hover: matchMedia('(hover: hover)').matches, dpr: devicePixelRatio },
        touches: (window.fieldTouches || []).slice(),
      };
    }, { label });
    Object.assign(r, extra || {});
    trace.push(r);
    await page.screenshot({ path: path.join(shots, String(trace.length).padStart(2, '0') + '-' + label.replace(/\W+/g, '-') + '-' + height + '.png') });
    if (r.scroll[0] || r.scroll[1] || r.scroll[2] > height + 1) throw Error('Page scrolling at ' + label);
    if (Object.values(r.rects).some(b => b && (b.y < 0 || b.bottom > height + 1))) throw Error('Frame out of viewport at ' + label + ' ' + JSON.stringify(r.rects));
    return r;
  }
  async function answerSheets() {
    for (let i = 0; i < 4; i++) {
      if (!(await visible('[data-sheetbtn]'))) return;
      await tap('[data-sheetbtn]'); await page.waitForTimeout(400);
    }
  }
  async function enter(key) {
    await page.reload();
    await page.waitForFunction(() => document.querySelector('[data-load]'), null, { timeout: 60000 });
    await tap('button[data-load="' + key + '"]');
    await page.waitForTimeout(1200);
    await answerSheets();
  }

  let prep = null, failure = null;
  try {
    await page.goto(base + '/');
    await page.waitForFunction(() => globalThis.Scattering && Scattering.Game && Scattering.Game.data && Scattering.Game.data.monsters && Scattering.Game.data.earlyVariety && Scattering.Game.data.earlyVariety.held, null, { timeout: 60000 });
    // ---- PREPARED SCENE (Game API, labelled) ----
    prep = await page.evaluate(() => {
      const G = Scattering.Game;
      localStorage.setItem('oversight.playloop', 'on');
      G.genRoster('Columbus, Ohio');
      G.newGame('Columbus, Ohio', null, G.generatedRoster[0].id);
      G.depart();
      const S = G.state;
      const arrivedBefore = !!S.systemArrived;
      S.systemArrived = true;
      const L = G.ledgerState(); L[1].points = G.waveLedgerCfg().barsPerWave[1];
      const held = G.heldEnsure().filter(p => (p.cohort | 0) === 1);
      for (const p of held) if (!p.cleared) p.cleared = { day: S.scholar.day, by: null, how: 'prepared', who: null };
      const h = G.journeyAtHome();
      G.dayPart = 2;
      G.save();
      return { key: S.runKey, day: S.scholar.day, home: h, arrivedBefore, held1: held.length, mastered: G.waveMastered(1), offer: G.waveEarlyCallOffer(), wave: G.unlockedWave() };
    });
    if (!prep.offer || !prep.offer.ok) throw Error('The prepared scene did not open the call ' + JSON.stringify(prep));
    await enter(prep.key);
    await frame('evening at Haven');
    // Into Haven's people (an ask's "Not now" first, if one waits).
    for (let i = 0; i < 6 && !(await visible('[data-plh-gather="wave:call"]')); i++) {
      if (await visible('[data-plh="list"]')) await tap('[data-plh="list"]');
      else if (await visible('[data-plh-later]')) await tap('[data-plh-later]');
      else break;
      await page.waitForTimeout(400);
    }
    const list = await frame('people list with the call row');
    if (!list.callRow) throw Error('No early-call row on Haven\'s list');
    if (!/^Call the second draft early Price: \d+ new kinds? .*hunts? from tonight, \d+ days early .*Prize: its headliner ×2, the audience/.test(list.callRow.text)) throw Error('The row does not show both sides: ' + list.callRow.text);
    if (list.callRow.rect.bottom > list.viewport[1] || list.callRow.spill) throw Error('The row is cut off or its text spills: ' + JSON.stringify(list.callRow));
    await tap('[data-plh-gather="wave:call"]'); await page.waitForTimeout(700);
    const called = await frame('call taken');
    if (called.wave !== 2) throw Error('The call did not air wave 2: ' + called.wave);
    if (called.callRow) throw Error('The row still shows after the call');
    if (!/HAVEN CALLS FOR THE NEXT ACT/.test(called.line || '')) throw Error('The System\'s on-air line is not on the screen after the call: ' + called.line);
    await enter(prep.key);
    const back = await frame('Continue after reload');
    if (back.wave !== 2 || !(back.calendar.called && back.calendar.called[2] != null)) throw Error('The call is not in the saved run: ' + JSON.stringify(back.calendar));
  } catch (e) { failure = String(e && e.stack || e); }
  const rec = { height, seed: SEED, base, prepared: 'PREPARED SCENE (labelled): new village; System marked arrived; wave 1 ledger bar filled and wave 1 held places marked cleared; dayPart 2 at Haven; saved, reload, Continue. Then trusted touch only.', prep, taps, trace, errors, warns: warns.slice(0, 40), failure };
  fs.writeFileSync(path.join(OUT, 'early-call-' + height + (failure ? '.failed' : '') + '.json'), JSON.stringify(rec, null, 1));
  await ctx.close();
  return rec;
}

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const srv = await serve();
  const base = 'http://127.0.0.1:' + srv.address().port;
  const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
  let bad = 0;
  for (const h of [736, 844]) {
    const r = await run(browser, base, h);
    console.log(h, r.failure ? 'FAIL ' + r.failure.split('\n')[0] : 'ok', 'errors=' + r.errors.length, (r.trace || []).map(t => t.label + ':' + t.screen + ':w' + t.wave).join(' | '));
    if (r.failure || r.errors.length) bad++;
  }
  await browser.close(); srv.close();
  process.exit(bad ? 1 : 0);
})();
