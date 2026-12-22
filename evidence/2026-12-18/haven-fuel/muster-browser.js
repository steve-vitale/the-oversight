#!/usr/bin/env node
// Asks under a muster in the browser (2026-12-18, agent/w11 round 7): with a
// wave-4 monster within the yard's reach, the play-loop person card's "Ask
// for help" row says the standing wood ask waits on a crew, the wood choice
// says why, and the water choice is disabled with its reason; a tap on it
// changes nothing. At
// 390x736 and 390x844, trusted touch only.
//
// PREPARED SCENE (labelled; Game API, before any screen is read): a new
// village (the first generated survivor), departed, playloop on; a wave-4
// monster spawned one square from Haven and the muster check run (everyone
// sheltered); the first resident trusts the bearer (60) and holds a standing
// wood ask. Saved, reloaded, entered by its Continue button.
// After that only taps: Stay and tend Haven, set any evening ask aside,
// Haven's people, the first person, Ask for help, trusted swipes in the
// list, the held water choice, Back.
//
// Usage: PLAYWRIGHT=<package> node muster-browser.js <root> <outDir>
'use strict';
const path = require('path');
const fs = require('fs');
const http = require('http');
const ROOT = path.resolve(process.argv[2]);
const OUT = path.resolve(process.argv[3]);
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
  const errors = [];
  page.on('pageerror', e => errors.push(String(e && e.message || e)));
  const c = await ctx.newCDPSession(page);
  await page.addInitScript((seed) => {
    let a = seed >>> 0;
    Math.random = function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
    window.fieldTouches = [];
    document.addEventListener('pointerdown', e => { if (e.pointerType === 'touch') window.fieldTouches.push({ trusted: e.isTrusted, control: (e.target.closest('button') || {}).outerHTML?.slice(0, 90) || null }); }, true);
  }, SEED);
  const shots = path.join(OUT, 'shots'); fs.mkdirSync(shots, { recursive: true });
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
  async function answerSheets() {
    for (let i = 0; i < 4; i++) {
      const open = await page.evaluate(() => [...document.querySelectorAll('[data-sheetbtn]')].some(b => b.offsetParent));
      if (!open) return;
      await tap('[data-sheetbtn]');
    }
  }
  async function frame(label, allowScroll) {
    const r = await page.evaluate((label) => {
      const G = Scattering.Game, s = G.state.scholar, v = G.state.village, d = document;
      const card = d.querySelector('.pl-person, .pl-people, .pl-ask');
      const pl = d.querySelector('.pl');
      const screen = pl ? (['dawn', 'place', 'evening', 'night'].find(m => pl.classList.contains('pl-' + m)) || 'unknown') : 'not-playloop';
      const meters = d.querySelector('.pl-meters');
      const msg = d.querySelector('.pl .pl-line') || d.querySelector('.pl .pl-route') || d.querySelector('.pl .pl-title');
      return {
        label, screen, day: s.day, hydration: s.hydration, bottles: (s.water || []).length, cisternClean: (v.water || {}).clean,
        meters: meters ? meters.getAttribute('aria-label') : null, message: msg ? msg.innerText : '', card: card ? card.innerText.replace(/\s+/g, ' ').slice(0, 600) : null, disabled: [...d.querySelectorAll('.pl button[disabled]')].map(b => b.innerText.replace(/\s+/g, ' ').trim()), asg: JSON.stringify((v.assignments || {})), mustered: !!v.shelterMustered,
        scroll: [scrollX, scrollY, d.documentElement.scrollHeight],
        controls: [...d.querySelectorAll('.pl button')].filter(b => b.offsetParent).map(b => b.innerText.replace(/\s+/g, ' ').trim().slice(0, 50)),
        drinkPresses: window.__drinkPresses || 0, cupLines: (window.__says || []).filter(t => /cistern|Village meal|water/i.test(t)),
        touches: (window.fieldTouches || []).length, trusted: (window.fieldTouches || []).every(t => t.trusted),
        phone: { touch: navigator.maxTouchPoints, coarse: matchMedia('(pointer: coarse)').matches, hover: matchMedia('(hover: hover)').matches },
      };
    }, label);
    trace.push(r);
    await page.screenshot({ path: path.join(shots, String(trace.length).padStart(2, '0') + '-' + label.replace(/\W+/g, '-') + '-' + height + '.png') });
    if (r.scroll[1] || r.scroll[2] > height + 1) { r.overflow = true; if (!allowScroll) throw Error('Page scrolling at ' + label); }
    return r;
  }
  let prep = null, failure = null;
  try {
    await page.goto(base + '/');
    await page.waitForFunction(() => globalThis.Scattering && Scattering.Game && Scattering.Game.data && Scattering.Game.data.monsters, null, { timeout: 60000 });
    prep = await page.evaluate(() => {
      const G = Scattering.Game;
      localStorage.setItem('oversight.playloop', 'on');
      G.genRoster('Columbus, Ohio');
      G.newGame('Columbus, Ohio', null, G.generatedRoster[0].id);
      G.depart();
      const s = G.state.scholar, v = G.state.village;
      const hx = v.px ?? 4, hy = v.py ?? 4;
      const w4 = (G.data.monsters || []).find(m => (m.wave || 1) === 4);
      G.state.worldMonsters = []; G.spawnWorldMonster(w4, hx + 1, hy, {});
      G.shelterMusterCheck();
      const vid = G.havenPeople()[0].vid;
      v.trust = v.trust || {}; v.trust[vid] = 60;
      v.health = v.health || {}; v.health[vid] = 100;
      v.assignments = v.assignments || {}; v.assignments[vid] = { task: 'wood', assignedDay: s.day, assignedPart: 0, standing: true };
      G.save();
      return { key: G.state.runKey, bearer: G.villagerId, vid, mustered: !!v.shelterMustered, sheltered: G.isSheltered(vid), yardOpen: G.havenWoodlotOpen() };
    });
    await page.reload();
    await page.waitForFunction(() => document.querySelector('[data-load]'), null, { timeout: 60000 });
    await page.evaluate(() => {
      const G = Scattering.Game; window.__says = []; window.__drinkPresses = 0;
      const say = G.say; G.say = function (t) { window.__says.push(String(t)); return say.apply(this, arguments); };
      const dw = G.drinkWater; G.drinkWater = function () { window.__drinkPresses++; return dw.apply(this, arguments); };
    });
    await tap('button[data-load="' + prep.key + '"]');
    await page.waitForTimeout(1200);
    await answerSheets();
    await frame('dawn');
    await tap('[data-pl="stay"]');
    await answerSheets();
    // The mustered evening card is not this change's card (shelter ask, w12);
    // its overflow at 736 is recorded, not failed here (it also overflows on
    // the baseline 053978696).
    await frame('evening at Haven', true);
    for (let i = 0; i < 4; i++) {
      const vis = await page.evaluate(() => { const b = document.querySelector('[data-plh="list"]'); return !!(b && b.offsetParent); });
      if (vis) break;
      const later = await page.evaluate(() => { const b = document.querySelector('[data-plh-later]'); return !!(b && b.offsetParent); });
      if (!later) break;
      await tap('[data-plh-later]');
    }
    await tap('[data-plh="list"]');
    await frame('people');
    await tap('[data-plh-person="' + prep.vid + '"]');
    // The person card overflows 736 by 26px in this scene on the baseline too
    // (053978696: 762px, the long two-line eyebrow); recorded, not failed.
    await frame('person', true);
    await tap('[data-plh-do="ask"]');
    await frame('ask choices');
    const woodBtn = '[data-plh-do="ask"][data-arg="water"]';
    // Bring the held choice into the list's view with trusted swipes inside
    // the scrolling list, then tap it where it is the element on top.
    const inView = () => page.evaluate((sel) => {
      const b = document.querySelector(sel), l = b && b.closest('.pl-choices');
      if (!b || !l) return null;
      const r = b.getBoundingClientRect(), lr = l.getBoundingClientRect();
      const at = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2);
      return { r: { x: r.x, y: r.y, w: r.width, h: r.height }, list: { y: lr.y, h: lr.height }, inside: r.top >= lr.top - 1 && r.bottom <= lr.bottom + 1 && r.bottom <= innerHeight, top: !!at && (at === b || b.contains(at)) };
    }, woodBtn);
    let iv = await inView();
    for (let i = 0; i < 8 && iv && !(iv.inside && iv.top); i++) {
      const x = 195, y0 = iv.list.y + iv.list.h * 0.8, y1 = iv.list.y + iv.list.h * 0.3;
      await c.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y: y0 }] });
      for (let k = 1; k <= 6; k++) await c.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x, y: y0 + (y1 - y0) * k / 6 }] });
      await c.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
      taps.push('swipe in the list');
      await page.waitForTimeout(500);
      iv = await inView();
    }
    if (!iv || !iv.inside || !iv.top) throw Error('wood choice not reachable ' + JSON.stringify(iv));
    await frame('held water choice in view');
    const r = iv.r;
    await c.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: r.x + r.w / 2, y: r.y + r.h / 2 }] });
    await c.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    taps.push(woodBtn + ' (disabled)');
    await page.waitForTimeout(600);
    await frame('after tapping held water');
    await tap('[data-plh="back"]');
    await frame('back', true);
  } catch (e) { failure = String(e && e.stack || e); }
  const receipt = { height, seed: SEED, prepared: prep, taps, trace, errors, failure };
  fs.writeFileSync(path.join(OUT, 'muster-' + height + (failure ? '.failed' : '') + '.json'), JSON.stringify(receipt, null, 1));
  await ctx.close();
  return receipt;
}

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const srv = await serve();
  const base = 'http://127.0.0.1:' + srv.address().port;
  const browser = await chromium.launch(Object.assign({ headless: true }, process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {}));
  try {
    for (const h of [736, 844]) {
      const r = await run(browser, base, h);
      console.log(h + ': ' + (r.failure ? 'FAILED ' + r.failure.split('\n')[0] : 'ok'));
      for (const t of r.trace) console.log('   ' + t.label + ' | ' + (t.card || '').slice(0, 260) + ' | disabled ' + JSON.stringify(t.disabled) + ' | asg ' + t.asg + ' | trusted ' + t.trusted + (t.overflow ? ' | OVERFLOW' : ''));
    }
  } finally { await browser.close(); srv.close(); }
})().catch(e => { console.error(e); process.exit(1); });
