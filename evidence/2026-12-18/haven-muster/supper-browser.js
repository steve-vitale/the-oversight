#!/usr/bin/env node
// The hall's cup in the browser (2026-12-17, agent/w11): a night at Haven on
// the play-loop phone screen, played by trusted touch only, at 390x736 and
// 390x844. Does the bearer wake watered from the cistern with no drink press?
//
// PREPARED SCENE (labelled; Game API, before any screen is read): a new
// village (the first generated survivor), departed, playloop on; the bearer's
// water set to 70 and their bottles emptied (so any water must come from the
// cistern); the cistern's clean side set to 40 L. Saved, reloaded, entered by
// its Continue button. Math.random seeded before load.
// After that only taps: Stay and tend Haven, Go to the fire, Sleep. Observers
// only: G.say and G.drinkWater are wrapped to record (they still run).
//
// Usage: PLAYWRIGHT=<package> node cup-browser.js <root> <outDir>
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
  async function frame(label) {
    const r = await page.evaluate((label) => {
      const G = Scattering.Game, s = G.state.scholar, v = G.state.village, d = document;
      const pl = d.querySelector('.pl');
      const screen = pl ? (['dawn', 'place', 'evening', 'night'].find(m => pl.classList.contains('pl-' + m)) || 'unknown') : 'not-playloop';
      const meters = d.querySelector('.pl-meters');
      const msg = d.querySelector('.pl .pl-line') || d.querySelector('.pl .pl-route') || d.querySelector('.pl .pl-title');
      return {
        label, screen, day: s.day, hydration: s.hydration, bottles: (s.water || []).length, cisternClean: (v.water || {}).clean,
        meters: meters ? meters.getAttribute('aria-label') : null, message: msg ? msg.innerText : '', felt: [...d.querySelectorAll('.pl-felt p')].map(p => p.innerText),
        scroll: [scrollX, scrollY, d.documentElement.scrollHeight],
        controls: [...d.querySelectorAll('.pl button')].filter(b => b.offsetParent).map(b => b.innerText.replace(/\s+/g, ' ').trim().slice(0, 50)),
        drinkPresses: window.__drinkPresses || 0, cupLines: (window.__says || []).filter(t => /cistern|Village meal|water/i.test(t)),
        touches: (window.fieldTouches || []).length, trusted: (window.fieldTouches || []).every(t => t.trusted),
        phone: { touch: navigator.maxTouchPoints, coarse: matchMedia('(pointer: coarse)').matches, hover: matchMedia('(hover: hover)').matches },
      };
    }, label);
    trace.push(r);
    await page.screenshot({ path: path.join(shots, String(trace.length).padStart(2, '0') + '-' + label.replace(/\W+/g, '-') + '-' + height + '.png') });
    if (r.scroll[1] || r.scroll[2] > height + 1) throw Error('Page scrolling at ' + label);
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
      s.hydration = 40; s.water = [];
      v.water = v.water || { clean: 0, dirty: 0 }; v.water.clean = 40;
      G.save();
      return { key: G.state.runKey, bearer: G.villagerId, hydration: s.hydration, bottles: 0, cisternClean: v.water.clean, atHaven: G.pantryInReach() };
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
    await frame('evening at Haven');
    await tap('[data-pl="fire"]');
    await answerSheets();
    await frame('night');
    await tap('[data-pl="sleep"]');
    await page.waitForTimeout(2500);
    await answerSheets();
    await frame('next dawn');
  } catch (e) { failure = String(e && e.stack || e); }
  const receipt = { height, seed: SEED, prepared: prep, taps, trace, errors, failure };
  fs.writeFileSync(path.join(OUT, 'cup-' + height + (failure ? '.failed' : '') + '.json'), JSON.stringify(receipt, null, 1));
  await ctx.close();
  return receipt;
}

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const srv = await serve();
  const base = 'http://127.0.0.1:' + srv.address().port;
  const browser = await chromium.launch({ headless: true });
  try {
    for (const h of [736, 844]) {
      const r = await run(browser, base, h);
      const a = r.trace[r.trace.length - 1] || {}, n = r.trace.find(t => t.label === 'night') || {};
      console.log('   night felt: ' + JSON.stringify(n.felt));
      console.log(h + ': ' + (r.failure ? 'FAILED ' + r.failure.split('\n')[0] : 'ok') + ' | night ' + JSON.stringify({ h: n.hydration, bottles: n.bottles, clean: n.cisternClean }) + ' -> dawn ' + JSON.stringify({ day: a.day, h: a.hydration, bottles: a.bottles, clean: a.cisternClean, drinks: a.drinkPresses, trusted: a.trusted }) + '\n   ' + (a.cupLines || []).join(' || ').slice(0, 400));
    }
  } finally { await browser.close(); srv.close(); }
})().catch(e => { console.error(e); process.exit(1); });
