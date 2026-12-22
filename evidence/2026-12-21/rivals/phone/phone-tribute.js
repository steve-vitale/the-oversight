#!/usr/bin/env node
// Phone pass for the rival's tribute card (rivals.js, havenLife.js ask
// 'tribute'). Same rules as evidence/2026-12-16/phone-frame-playloop/replay-r1.js:
// a disposable loopback server (no cache, no service worker), a headless
// Chromium phone (390 wide, touch, coarse pointer), trusted CDP touch at each
// control's centre, refused when off screen or covered; controls found by
// data attributes.
//
// PREPARED SCENE (Game API, labelled, before any screen is read): a new
// village, departed, the map marked known; the System arrived; the first
// other village led by a hotheaded leader, its people given the deeds of a
// long run (rival XP), and made to know Haven; rivalsDaily run once so it
// asks its tribute; Haven's stores stocked so Pay is open. Saved, reloaded,
// entered by Continue. After that only taps: set out, come home, the
// evening's ask card ("Not now" on any ask ahead of it), then the card's own
// choice (PT_CHOICE: refuse | pay). State is read after: the demand answered,
// the stores or their resolve moved.
// Usage: PLAYWRIGHT=<pkg> node phone-tribute.js <checkout> <outDir>
'use strict';
const path = require('path');
const fs = require('fs');
const http = require('http');
const ROOT = path.resolve(process.argv[2]);
const OUT = path.resolve(process.argv[3]);
const SEED = Number(process.env.PF_SEED || 4242);
const CHOICE = process.env.PT_CHOICE || 'refuse';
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
  const ctx = await browser.newContext({ viewport: { width: 390, height }, deviceScaleFactor: 1, isMobile: true, hasTouch: true, serviceWorkers: 'block' });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(String(e && e.message || e)));
  const c = await ctx.newCDPSession(page);
  await c.send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
  await page.addInitScript((seed) => {
    let a = seed >>> 0;
    Math.random = function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
    window.fieldTouches = [];
    document.addEventListener('pointerdown', e => { if (e.pointerType === 'touch') window.fieldTouches.push({ trusted: e.isTrusted, x: e.clientX, y: e.clientY, control: (e.target.closest('button') || {}).outerHTML?.slice(0, 120) || null }); }, true);
  }, SEED);
  const taps = [], trace = [];
  async function tap(selector) {
    const el = page.locator(selector).first();
    const r = await el.boundingBox();
    if (!r || r.y < 0 || r.y + r.height > height || r.x < 0 || r.x + r.width > 390) throw Error('Offscreen or missing control ' + selector + ' ' + JSON.stringify(r));
    const hit = await el.evaluate(e => { const r = e.getBoundingClientRect(), at = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return at === e || e.contains(at); });
    if (!hit) throw Error('Covered control ' + selector);
    await c.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: r.x + r.width / 2, y: r.y + r.height / 2 }] });
    await c.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    taps.push(selector);
    await page.waitForTimeout(500);
  }
  async function frame(label) {
    const r = await page.evaluate((label) => {
      const d = document, pl = d.querySelector('.pl');
      const screen = (d.body.classList.contains('playloop') && pl) ? (['dawn', 'place', 'evening', 'night'].find(m => pl.classList.contains('pl-' + m)) || 'unknown') : 'unknown';
      const card = d.querySelector('.pl-ask');
      const cr = card ? card.getBoundingClientRect() : null;
      return { label, screen, viewport: [innerWidth, innerHeight], scroll: [scrollX, scrollY, d.documentElement.scrollHeight],
        ask: card ? { id: card.dataset.ask, text: card.innerText.replace(/\s+/g, ' ').trim().slice(0, 240), rect: { y: cr.y, bottom: cr.bottom, h: cr.height } } : null,
        controls: [...d.querySelectorAll('.pl button')].filter(b => b.offsetParent).map(b => ({ data: Object.entries(b.dataset).map(([k, v]) => k + '=' + v).join(','), text: b.innerText.replace(/\s+/g, ' ').trim().slice(0, 80), disabled: b.disabled })),
        phone: { touch: navigator.maxTouchPoints, coarse: matchMedia('(pointer: coarse)').matches, hover: matchMedia('(hover: hover)').matches } };
    }, label);
    trace.push(r);
    await page.screenshot({ path: path.join(OUT, 'tribute-' + trace.length + '-' + label.replace(/\W+/g, '-') + '-' + height + '.png') });
    if (r.scroll[1] || r.scroll[2] > height + 1) throw Error('Page scrolling at ' + label + ' ' + JSON.stringify(r.scroll));
    return r;
  }
  let prep = null, after = null, failure = null;
  try {
    await page.goto(base + '/');
    await page.waitForFunction(() => globalThis.Scattering && Scattering.Game && Scattering.Game.data && Scattering.Game.data.monsters, null, { timeout: 60000 });
    prep = await page.evaluate(() => {
      const G = Scattering.Game;
      localStorage.setItem('oversight.playloop', 'on');
      G.genRoster('Columbus, Ohio');
      G.newGame('Columbus, Ohio', null, G.generatedRoster[0].id);
      G.depart();
      for (let y = 0; y < G.map.tiles.length; y++) for (let x = 0; x < G.map.tiles[0].length; x++) G.markSeen(x, y, 'shared', 'prepared');
      G.state.systemArrived = true;
      const ov = (G.state.otherVillages || []).find(o => o && !o.extinct);
      if (!Array.isArray(ov.roster)) G.genVillageRoster(ov);
      G.ensureFaces(ov); ov.faces.leaderTemper = 'hotheaded';
      const r = G._rivalOf(ov);
      for (const p of ov.roster) if (p.alive !== false) r.xp[p.id] = { field: 200, craft: 200, combat: 200 };
      G.recordVillageLore('village:' + ov.id, 'haven', { how: 'prepared' });
      G.stockPantry(60000, 'prepared stores');
      G.rivalsDaily();
      const q = G.rivalDemands()[0];
      if (!q) throw Error('No tribute asked in the prepared scene');
      G.save();
      return { village: { id: ov.id, name: ov.name }, demand: q, key: G.state.runKey, rivalStage: G.rivalLadder(ov).stage, havenPeak: G.ladderPeakStage() };
    });
    await page.reload();
    await page.waitForFunction(() => document.querySelector('[data-load]'), null, { timeout: 60000 });
    await tap('button[data-load="' + prep.key + '"]');
    await page.waitForTimeout(1200);
    for (let i = 0; i < 4; i++) {
      const open = await page.evaluate(() => [...document.querySelectorAll('[data-sheetbtn]')].some(b => b.offsetParent));
      if (!open) break;
      await tap('[data-sheetbtn]'); await page.waitForTimeout(400);
    }
    await frame('dawn');
    const kind = await page.evaluate(() => { const b = document.querySelector('[data-pl-kind]'); return b ? b.dataset.plKind : null; });
    if (kind) await tap('[data-pl-kind="' + kind + '"]');
    await tap('[data-pl="setout"]'); await page.waitForTimeout(600);
    for (let i = 0; i < 8 && !(await page.evaluate(() => Scattering.Game.journeyAtHome())); i++) {
      if (await page.locator('[data-pl="home"]').count()) { await tap('[data-pl="home"]'); await page.waitForTimeout(700); }
      else if (await page.locator('[data-pl="next"]').count()) { await tap('[data-pl="next"]'); await page.waitForTimeout(700); }
      else break;
    }
    const askSel = '.pl-ask[data-ask="tribute:' + prep.village.id + '"]';
    for (let i = 0; i < 12 && !(await page.locator(askSel).count()); i++) {
      const later = await page.evaluate(() => { const b = document.querySelector('.pl-ask [data-plh-later]'); return b ? b.dataset.plhLater : null; });
      if (!later) break;
      await tap('.pl-ask [data-plh-later="' + later + '"]');
    }
    const ev = await frame('evening tribute card');
    if (!ev.ask || ev.ask.id !== 'tribute:' + prep.village.id) throw Error('The tribute card is not on the evening screen ' + JSON.stringify(ev.ask));
    if (ev.ask.rect.y < 0 || ev.ask.rect.bottom > height + 1) throw Error('The tribute card is cut off');
    const before = await page.evaluate((id) => { const G = Scattering.Game; const RS = G.raidState(); return { stores: Math.round(G.pantryKcalLive()), intent: ((RS.villages || {})[id] || {}).intent || 0, theirs: Math.round(G.state.otherVillages.find(o => o.id === id).pantryKcal || 0) }; }, prep.village.id);
    await tap(askSel + ' [data-c="' + CHOICE + '"]'); await page.waitForTimeout(700);
    await frame('after ' + CHOICE);
    after = await page.evaluate((id) => { const G = Scattering.Game; const RS = G.raidState(); const q = G.rivalsState().demands[id]; return { answered: q && q.answered, stores: Math.round(G.pantryKcalLive()), intent: ((RS.villages || {})[id] || {}).intent || 0, theirs: Math.round(G.state.otherVillages.find(o => o.id === id).pantryKcal || 0), stillAsked: G.havenAsks().some(a => a.id === 'tribute:' + id), touches: window.fieldTouches.slice() }; }, prep.village.id);
    after.before = before;
  } catch (e) { failure = String(e && e.stack || e); }
  await ctx.close();
  return { height, seed: SEED, choice: CHOICE, prep, trace, taps, after, errors, failure };
}
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const srv = await serve();
  const base = 'http://127.0.0.1:' + srv.address().port;
  const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
  const out = [];
  for (const h of [736, 844]) {
    const r = await run(browser, base, h);
    fs.writeFileSync(path.join(OUT, 'receipt-tribute-' + CHOICE + '-' + h + '.json'), JSON.stringify(r, null, 1));
    out.push([h, r.failure ? 'FAIL ' + r.failure.split('\n')[0] : 'ok', r.after && JSON.stringify({ answered: r.after.answered, before: r.after.before, stores: r.after.stores, intent: r.after.intent, theirs: r.after.theirs, stillAsked: r.after.stillAsked, trusted: r.after.touches.every(t => t.trusted) })]);
  }
  await browser.close(); srv.close();
  for (const o of out) console.log(o.join(' '));
})().catch(e => { console.error(e); process.exit(1); });
