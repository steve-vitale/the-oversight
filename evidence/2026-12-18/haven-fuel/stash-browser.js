#!/usr/bin/env node
// The pack's Stash press under the play loop (2026-12-18, agent/w11 round 7,
// w13's busy-work audit): a material the stash has no home for (bone) shows
// no Stash press; a stashable one (wood) does, and a trusted tap on it moves
// the logs into the hall stash with the hearth line said. At 390x736 and
// 390x844, trusted touch only.
//
// PREPARED SCENE (labelled; Game API, before any screen is read): a new
// village (the first generated survivor), departed, playloop on; 3 bones and
// 2 wood logs put in the bearer's pack at Haven. Saved, reloaded, entered by
// its Continue button. After that only touches: the menu, Pack, trusted
// swipes to bring the wood row's Stash into view, Stash.
//
// Usage: PLAYWRIGHT=<package> [CHROMIUM=<browser executable>] node stash-browser.js <root> <outDir>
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
      const G = Scattering.Game, s = G.state.scholar, d = document;
      const rows = [...d.querySelectorAll('p')].filter(p => /\bBones?\b|Wood log/.test(p.innerText) && p.querySelector('button'));
      const row = (re) => { const p = rows.find(p => re.test(p.innerText)); return p ? { text: p.innerText.replace(/\s+/g, ' ').slice(0, 200), stash: !!p.querySelector('[data-stashmat]'), buttons: [...p.querySelectorAll('button')].map(b => b.innerText.trim()) } : null; };
      return {
        label, day: s.day,
        pack: { bone: (s.inventory || []).filter(i => i.material === 'bone').reduce((t, i) => t + i.units, 0), wood: (s.inventory || []).filter(i => i.material === 'wood').reduce((t, i) => t + i.units, 0) },
        stash: Object.assign({}, (G.stashState().materials || {})),
        boneRow: row(/\bBones?\b/), woodRow: row(/Wood log/),
        says: (window.__says || []).slice(-3),
        scroll: [scrollX, scrollY, d.documentElement.scrollHeight],
        clicks: (window.__clicks || []).slice(-3), lastTouch: (window.fieldTouches || []).slice(-1)[0] || null, touches: (window.fieldTouches || []).length, trusted: (window.fieldTouches || []).every(t => t.trusted),
        phone: { touch: navigator.maxTouchPoints, coarse: matchMedia('(pointer: coarse)').matches, hover: matchMedia('(hover: hover)').matches },
      };
    }, label);
    trace.push(r);
    await page.screenshot({ path: path.join(shots, String(trace.length).padStart(2, '0') + '-' + label.replace(/\W+/g, '-') + '-' + height + '.png') });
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
      const s = G.state.scholar;
      s.inventory.push({ material: 'bone', units: 3, name: 'Bones', kcalEach: 0, spoilDay: 9999, kg: 0.2 });
      s.inventory.push({ itemId: 'wood', id: 'wood', material: 'wood', name: 'Wood log', units: 2, kcalEach: 0, kg: 2.0, unit: 'log' });
      G.save();
      return { key: G.state.runKey, bearer: G.villagerId, access: G.havenStoresAccess ? G.havenStoresAccess() : null };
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
    await frame('dawn');
    await tap('[data-pl="menu"]');
    await tap('[data-pl-menu="pack"]');
    await page.waitForTimeout(600);
    const packed = await frame('pack open');
    if (!packed.boneRow || !packed.woodRow) throw Error('pack rows missing ' + JSON.stringify(packed));
    if (packed.boneRow.stash) throw Error('bone offered a Stash press');
    if (!packed.woodRow.stash) throw Error('wood offered no Stash press');
    const woodStash = await page.evaluate(() => { const p = [...document.querySelectorAll('p')].find(p => /Wood log/.test(p.innerText) && p.querySelector('[data-stashmat]')); const b = p.querySelector('[data-stashmat]'); b.setAttribute('data-proof', 'wood-stash'); return b.dataset.stashmat; });
    await swipeTo('[data-proof="wood-stash"]');
    await frame('wood stash in view');
    await tap('[data-proof="wood-stash"]');
    const after = await frame('after stashing wood');
    if (after.pack.wood !== 0 || (after.stash.wood || 0) !== (packed.stash.wood || 0) + 2) throw Error('wood did not reach the stash ' + JSON.stringify(after));
    if (!after.says.some(t => /hearth burns them/.test(t))) throw Error('hearth line not said ' + JSON.stringify(after.says));
    if (after.pack.bone !== 3 || after.stash.bone) throw Error('bones moved ' + JSON.stringify(after));
    if (!after.trusted || !after.touches) throw Error('untrusted input');
    prep.woodIdx = woodStash;
  } catch (e) { failure = String(e && e.stack || e); }
  const out = { height, seed: SEED, prepared: prep, taps, trace, errors, failure };
  fs.writeFileSync(path.join(OUT, 'stash-' + height + (failure ? '.failed' : '') + '.json'), JSON.stringify(out, null, 1));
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
