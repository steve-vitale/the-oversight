#!/usr/bin/env node
// Haven's hearth, Form A, under the play loop (2026-12-21, agent/w11-fire):
// with the hearth cold the counter's fire work is offered blocked, saying
// the hearth is cold, and a blocked choice looks blocked (no fill, an
// outline, a dim label); Sleep at a cold Haven settles into the cold hall;
// after the night, the villagers at home have cut wood and the hearth is
// lit again (said once), and the counter's cooking is open. At 390x736 and
// 390x844, trusted touch only.
//
// PREPARED SCENE (labelled; Game API, before any screen is read): a new
// village (the first generated survivor), departed, playloop on; the
// hearth set cold (v.hearth.cold, no logs in the pile or the stash); a
// cleaned deer haunch on the counter. Saved, reloaded, entered by its
// Continue button. After that only touches.
//
// Usage: PLAYWRIGHT=<package> [CHROMIUM=<browser executable>] node hearth-browser.js <root> <outDir>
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
    window.__clicks = []; document.addEventListener('click', e => window.__clicks.push({ trusted: e.isTrusted, b: ((e.target.closest && e.target.closest('button')) || {}).outerHTML?.slice(0, 80) || String(e.target && e.target.tagName) }), true);
    document.addEventListener('pointerdown', e => { if (e.pointerType === 'touch') window.fieldTouches.push({ trusted: e.isTrusted, control: (e.target.closest('button') || {}).outerHTML?.slice(0, 90) || null }); }, true);
  }, SEED);
  const shots = path.join(OUT, 'shots'); fs.mkdirSync(shots, { recursive: true });
  const trace = [], taps = [];
  const where = (sel) => page.evaluate((sel) => {
    const b = document.querySelector(sel);
    if (!b || !b.offsetParent) return null;
    const r = b.getBoundingClientRect();
    const at = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2);
    return { x: r.x, y: r.y, w: r.width, h: r.height, onScreen: r.top >= 0 && r.bottom <= innerHeight && r.left >= 0 && r.right <= innerWidth, top: !!at && (at === b || b.contains(at)) };
  }, sel);
  async function touchAt(x, y) {
    await c.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
    await page.waitForTimeout(80); // a finger rests on the glass for a moment
    await c.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  }
  async function tap(sel) {
    const r = await where(sel);
    if (!r || !r.onScreen || !r.top) throw Error('Offscreen, covered or missing control ' + sel + ' ' + JSON.stringify(r));
    await touchAt(r.x + r.w / 2, r.y + r.h / 2);
    taps.push(sel);
    await page.waitForTimeout(600);
  }
  // Bring a control into view with trusted swipes (the opened pack list
  // scrolls: a management list, docs/PHONE-FRAME.md).
  async function swipeTo(sel) {
    let r = await where(sel);
    for (let i = 0; i < 12 && r && !(r.onScreen && r.top); i++) {
      // Swipe inside the control's own scrolling list.
      const box = await page.evaluate((sel) => {
        let e = document.querySelector(sel);
        while (e && e !== document.body) { const cs = getComputedStyle(e); if (/(auto|scroll)/.test(cs.overflowY) && e.scrollHeight > e.clientHeight) break; e = e.parentElement; }
        const r = (e && e !== document.body ? e : document.documentElement).getBoundingClientRect();
        return { top: Math.max(0, r.top), bottom: Math.min(innerHeight, r.bottom) };
      }, sel);
      const x = 195, y0 = box.top + (box.bottom - box.top) * 0.8, y1 = box.top + (box.bottom - box.top) * 0.2;
      const dir = r.y > (box.top + box.bottom) / 2 ? 1 : -1;
      const a = dir > 0 ? y0 : y1, b = dir > 0 ? y1 : y0;
      await c.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y: a }] });
      // A drag that stops before the finger lifts: the list does not fling.
      for (let k = 1; k <= 12; k++) { await c.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x, y: a + (b - a) * k / 12 }] }); await page.waitForTimeout(25); }
      await page.waitForTimeout(200);
      await c.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
      taps.push('swipe');
      await page.waitForTimeout(500);
      r = await where(sel);
    }
    if (!r || !r.onScreen || !r.top) throw Error('not reachable ' + sel + ' ' + JSON.stringify(r));
    // Let the list's fling settle: a touch on a moving list stops it and is
    // not a tap.
    let last = null;
    for (let i = 0; i < 20; i++) { await page.waitForTimeout(150); const n = await where(sel); if (last && n && Math.abs(n.y - last.y) < 0.5) break; last = n; }
  }
  async function answerSheets() {
    for (let i = 0; i < 4; i++) {
      const open = await page.evaluate(() => [...document.querySelectorAll('[data-sheetbtn]')].some(b => b.offsetParent));
      if (!open) return;
      await tap('[data-sheetbtn]');
    }
  }
  async function frame(label) {
    const r = await page.evaluate((label) => {
      const G = Scattering.Game, s = G.state.scholar, v = G.state.village || {}, d = document;
      const btns = [...d.querySelectorAll('[data-pl-stash]')].filter(b => b.offsetParent).map(b => {
        const cs = getComputedStyle(b), sp = b.querySelector('span'), sm = b.querySelector('small');
        const r = b.getBoundingClientRect();
        return { verb: b.dataset.plStash, label: sp ? sp.innerText : b.innerText, small: sm ? sm.innerText : '', disabled: b.disabled, dim: b.classList.contains('dim'), bg: cs.backgroundColor, shadow: cs.boxShadow, labelColor: sp ? getComputedStyle(sp).color : '', top: r.top, bottom: r.bottom };
      });
      return {
        label, day: s.day, part: G.dayPart, lit: G.havenHearthLit ? G.havenHearthLit() : null, fuel: G.havenFuelLogs ? G.havenFuelLogs() : null,
        quality: G.sleepQuality ? G.sleepQuality() : null,
        counter: btns, more: !!d.querySelector('[data-pl="counter-more"]'),
        says: (window.__says || []).slice(-6),
        page: { scrollH: d.documentElement.scrollHeight, inner: innerHeight },
        clicks: (window.__clicks || []).slice(-3), lastTouch: (window.fieldTouches || []).slice(-1)[0] || null, touches: (window.fieldTouches || []).length, trusted: (window.fieldTouches || []).every(t => t.trusted),
        phone: { touch: navigator.maxTouchPoints, coarse: matchMedia('(pointer: coarse)').matches, hover: matchMedia('(hover: hover)').matches },
      };
    }, label);
    trace.push(r);
    await page.screenshot({ path: path.join(shots, String(trace.length).padStart(2, '0') + '-' + label.replace(/\W+/g, '-') + '-' + height + '.png') });
    return r;
  }
  const has = (sel) => page.evaluate((sel) => [...document.querySelectorAll(sel)].some(b => b.offsetParent), sel);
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
      v.wood = 0; const m = G.stashState().materials; m.wood = 0; m.branch = 0;
      v.hearth = { cold: true, owed: 0, since: s.day, cause: 'no-hands' };
      G.prepStash().push({ id: 'meat_deer', itemId: 'meat_deer', plantId: 'meat_deer', name: 'Deer meat', foodKind: 'meat', foodState: 'cleaned', kcalEach: 900, units: 1, rawKcal: 900, spoilDay: s.day + 5 });
      v.counterHands = { mode: 'off' };
      G.save();
      return { key: G.state.runKey, bearer: G.villagerId, lit: G.havenHearthLit(), fuel: G.havenFuelLogs() };
    });
    await page.reload();
    await page.waitForFunction(() => document.querySelector('[data-load]'), null, { timeout: 60000 });
    await page.evaluate(() => {
      const G = Scattering.Game; window.__says = [];
      const say = G.say; G.say = function (t) { window.__says.push(String(t)); return say.apply(this, arguments); };
    });
    await tap('button[data-load="' + prep.key + '"]');
    await page.waitForTimeout(1200);
    await answerSheets();
    await frame('loaded');
    if (await has('[data-pl="stay"]')) { await tap('[data-pl="stay"]'); await answerSheets(); }
    let f1 = await frame('cold counter');
    if (f1.lit !== false) throw Error('hearth not cold ' + JSON.stringify(f1));
    let blocked = f1.counter.filter(b => b.disabled && /hearth is cold/i.test(b.small));
    // Open the counter's whole list, so every fire choice is read.
    if (f1.more) {
      await tap('[data-pl="counter-more"]');
      f1 = await frame('cold counter, more');
      blocked = f1.counter.filter(b => b.disabled && /hearth is cold/i.test(b.small));
      if (blocked.length) {
        await page.evaluate(() => { const b = [...document.querySelectorAll('[data-pl-stash]')].find(b => b.disabled && /hearth is cold/i.test(b.innerText)); b.setAttribute('data-proof', 'cold-cook'); });
        await swipeTo('[data-proof="cold-cook"]');
        f1 = await frame('cold cook in view');
        blocked = f1.counter.filter(b => b.disabled && /hearth is cold/i.test(b.small));
      }
    }
    if (!blocked.length) throw Error('no blocked cook saying the hearth is cold ' + JSON.stringify(f1.counter));
    // Every fire choice, yours or an ask, is blocked (pilot 1 found the asks offered open).
    const fireRows = f1.counter.filter(b => /^(ask)?(cook|smoke)$/.test(b.verb));
    if (fireRows.length < 2 || !fireRows.every(b => b.disabled && /hearth is cold/i.test(b.small))) throw Error('a fire choice is offered open at a cold hearth ' + JSON.stringify(fireRows));
    const open = f1.counter.find(b => !b.disabled);
    const b0 = blocked[0];
    if (!(b0.bg === 'rgba(0, 0, 0, 0)' && /inset/.test(b0.shadow) && open && open.bg !== b0.bg && open.labelColor !== b0.labelColor)) throw Error('blocked does not look blocked ' + JSON.stringify({ b0, open }));
    // A tap on the blocked row does nothing.
    const clicks0 = (await frame('before blocked tap')).clicks.length;
    await touchAt(195, (b0.top + b0.bottom) / 2); taps.push('blocked cook');
    await page.waitForTimeout(600);
    const fb = await frame('after blocked tap');
    if (fb.counter.length !== f1.counter.length || fb.lit !== false) throw Error('blocked tap changed the counter ' + JSON.stringify(fb.counter));
    if (await has('[data-pl="counter-more"]') && f1.label !== 'cold counter') { await tap('[data-pl="counter-more"]'); }
    await tap('[data-pl="fire"]');
    await page.waitForTimeout(1200);
    await answerSheets();
    await frame('night');
    await tap('[data-pl="sleep"]');
    await page.waitForTimeout(2500);
    await answerSheets();
    const dawn = await frame('dawn');
    const all = await page.evaluate(() => window.__says.slice());
    if (!all.some(t => /settle into the cold hall/.test(t))) throw Error('did not sleep in the cold hall ' + JSON.stringify(all.filter(t => /settle/.test(t))));
    const lit = all.filter(t => /hearth is lit again/.test(t));
    if (lit.length !== 1 || !dawn.lit) throw Error('hearth not lit once by morning ' + JSON.stringify({ lit, dawn: dawn.lit, fuel: dawn.fuel }));
    prep.saidAtNight = all.filter(t => /hearth|upkeep|settle/i.test(t));
    if (await has('[data-pl="stay"]')) { await tap('[data-pl="stay"]'); await answerSheets(); }
    const f2 = await frame('lit counter');
    if (f2.counter.length && f2.counter.some(b => /hearth is cold/i.test(b.small))) throw Error('counter still cold ' + JSON.stringify(f2.counter));
    if (!f2.trusted || !f2.touches) throw Error('untrusted input');
  } catch (e) { failure = String(e && e.stack || e); }
  const out = { height, seed: SEED, prepared: prep, taps, trace, errors, failure };
  fs.writeFileSync(path.join(OUT, 'hearth-' + height + (failure ? '.failed' : '') + '.json'), JSON.stringify(out, null, 1));
  await ctx.close();
  return out;
}

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const srv = await serve();
  const base = 'http://127.0.0.1:' + srv.address().port;
  const browser = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {});
  let bad = 0;
  try {
    for (const h of [736, 844]) {
      const r = await run(browser, base, h);
      console.log(h, r.failure ? 'FAIL ' + r.failure.split('\n')[0] : 'ok', JSON.stringify(r.trace.map(t => t.label)));
      if (r.failure) bad++;
    }
  } finally { await browser.close(); srv.close(); }
  process.exit(bad ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
