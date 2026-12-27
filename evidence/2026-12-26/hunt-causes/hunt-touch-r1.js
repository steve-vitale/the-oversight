#!/usr/bin/env node
// The hunt strike from causes, trusted-touch receipt (agent tool, w13 2026-12-26).
// Serves this checkout from a disposable loopback server (no cache, no
// service worker); headless Chromium phone, 390 wide, touch. Every game input
// after the prepared scene is page.touchscreen.tap at a control's centre,
// refused when off screen or covered.
// PREPARED SCENE (labelled; Game API): seeded Math.random; a new village, the
// bearer departed, play loop on, saved; reload, Continue and set out by touch.
// At the first stop the ground near you is made open grass, and an animal is
// set down one pace off: a calm box turtle, a calm cottontail, a wide-awake
// deer, then a calm deer. Before each strike the frame records the chip words and, as an
// observation only, the band the game's own dry read gives
// (encStrikeBand(encStrikeRead())). Then Strike is tapped by touch, and the
// frame records whether a kill landed (an observing wrap of landKill).
// Checks: the chip shows the band's word; a clean shot kills; a sure miss
// does not; the run shows at least one clean shot and one sure miss.
// Usage: PLAYWRIGHT=<pkg> CHROME=<binary> node hunt-touch-r1.js <outDir>
'use strict';
const path = require('path'), fs = require('fs'), http = require('http');
const ROOT = path.resolve(__dirname, '..', '..', '..');
const OUT = path.resolve(process.argv[2] || '.');
const SEED = Number(process.env.PF_SEED || 4242);
const { chromium } = require(process.env.PLAYWRIGHT || 'playwright');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.svg': 'image/svg+xml', '.webmanifest': 'application/manifest+json' };
function serve() {
  const srv = http.createServer((req, res) => {
    let u = decodeURIComponent(req.url.split('?')[0]); if (u === '/') u = '/index.html';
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
  page.setDefaultTimeout(6000); page.setDefaultNavigationTimeout(60000);
  const errors = [], trace = [], taps = [], bodies = {};
  page.on('pageerror', e => errors.push(String(e && e.message || e)));
  page.on('response', async r => { const u = new URL(r.url()); if (/^\/src\/js\/(encounters|fieldChoices|playloop-field)\.js$/.test(u.pathname)) { try { bodies[u.pathname] = (await r.text()); } catch (e) { errors.push('body ' + u.pathname + ' ' + e.message); } } });
  await page.addInitScript((seed) => {
    let a = seed >>> 0;
    Math.random = function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
    window.fieldTouches = [];
    document.addEventListener('pointerdown', e => { const b = e.target.closest('button'); window.fieldTouches.push({ type: e.pointerType, trusted: e.isTrusted, x: Math.round(e.clientX), y: Math.round(e.clientY), control: b ? JSON.stringify(b.dataset) : null, target: b ? null : (e.target.tagName + '.' + String(e.target.className || '')).slice(0, 60) }); }, true);
  }, SEED);
  fs.mkdirSync(OUT, { recursive: true });
  const cdp = await ctx.newCDPSession(page);
  // An opened list scrolls inside itself: a slow trusted touch swipe, held before release.
  async function swipe(selector, dy) {
    const r = await page.locator(selector).first().boundingBox();
    if (!r) throw Error('Missing list ' + selector);
    const x = r.x + r.width / 2, y0 = dy > 0 ? Math.min(r.y + r.height - 20, height - 80) : Math.max(r.y + 20, 20);
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y: y0 }] });
    for (let i = 1; i <= 8; i++) { await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x, y: y0 - dy * i / 8 }] }); await page.waitForTimeout(16); }
    await page.waitForTimeout(350);
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    taps.push('swipe ' + selector + ' ' + dy);
    await page.waitForTimeout(1000); // let the list settle before anything is read or tapped
  }
  async function tap(selector) {
    const el = page.locator(selector).first();
    const r = await el.boundingBox();
    if (!r || r.y < 0 || r.y + r.height > height || r.x < 0 || r.x + r.width > 390) throw Error('Offscreen or missing control ' + selector + ' ' + JSON.stringify(r));
    const hit = await el.evaluate(e => { const r = e.getBoundingClientRect(), at = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return at === e || e.contains(at); });
    if (!hit) throw Error('Covered control ' + selector);
    const n0 = await page.evaluate(() => window.fieldTouches.length);
    await page.touchscreen.tap(r.x + r.width / 2, r.y + r.height / 2);
    taps.push(selector);
    await page.waitForTimeout(700);
    // The touch must have landed on the control meant (a list still moving can put it elsewhere).
    const landed = await page.evaluate((n0) => (window.fieldTouches[n0] || {}).control, n0);
    const want = (selector.match(/data-([a-z-]+)="([^"]+)"/) || []);
    if (want[2] && !(landed && landed.includes(want[2]))) { const now = await el.boundingBox().catch(() => null); const t = await page.evaluate((n0) => window.fieldTouches[n0], n0); throw Error('Touch for ' + selector + ' landed on ' + landed + ' rect before ' + JSON.stringify(r) + ' after ' + JSON.stringify(now) + ' touch ' + JSON.stringify(t)); }
  }
  async function shot(label) {
    const r = await page.evaluate((label) => {
      const G = Scattering.Game, d = document, s = G.state.scholar, a = s.animal;
      const said = (window.__said || []).splice(0);
      return {
        label, viewport: [innerWidth, innerHeight], scroll: [scrollX, scrollY, d.documentElement.scrollHeight],
        chip: (d.querySelector('.pl-threat') || {}).innerText ? d.querySelector('.pl-threat').innerText.replace(/\s+/g, ' ').trim() : null,
        controls: [...d.querySelectorAll('.pl button')].filter(b => b.offsetParent).map(b => { const q = b.getBoundingClientRect(); return (b.dataset.plFc || b.dataset.pl || '') + ' | ' + b.innerText.replace(/\s+/g, ' ').trim().slice(0, 40) + ' | ' + Math.round(q.top) + '-' + Math.round(q.bottom); }),
        band: (G.encStrikeBand && a) ? G.encStrikeBand(G.encStrikeRead()) : null, kills: (window.__kills || []).slice(), health: s.health, you: [s.mx, s.my], animal: a ? { id: a.id, at: [a.mx, a.my], pstate: a.pstate, hissed: !!a.hissed, rattled: !!a.rattled } : null,
        said, touches: (window.fieldTouches || []).slice(-2),
      };
    }, label);
    trace.push(r);
    await page.screenshot({ path: path.join(OUT, String(trace.length).padStart(2, '0') + '-' + label.replace(/\W+/g, '-') + '-' + height + '.png') });
    if (r.scroll[0] || r.scroll[1] || r.scroll[2] > height + 1) throw Error('Page scrolling at ' + label);
    return r;
  }
  // Tap the first shown control among ids (a field row); open "More here" once if none is shown.
  async function pick(ids, label) {
    const shown = () => page.evaluate((ids) => { for (const id of ids) { const b = [...document.querySelectorAll('[data-pl-fc="' + id + '"]')].find(e => e.offsetParent && !e.disabled); if (b) { const r = b.getBoundingClientRect(); if (r.top >= 0 && r.bottom <= innerHeight) return id; } } return null; }, ids);
    let id = await shown();
    const inView = (id) => page.evaluate((id) => { const b = document.querySelector('[data-pl-fc="' + id + '"]'); if (!b || !b.offsetParent) return false; const r = b.getBoundingClientRect(), at = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return r.top >= 0 && r.bottom <= innerHeight && (at === b || b.contains(at)); }, id);
    if (id && !(await inView(id))) id = null;
    if (!id && await page.locator('[data-pl="more"]').count()) {
      await tap('[data-pl="more"]');
      const want = await page.evaluate((ids) => ids.find(id => [...document.querySelectorAll('[data-pl-fc="' + id + '"]')].some(e => e.offsetParent && !e.disabled)) || null, ids);
      // Bring the row clear of the list's lower edge, not just inside it.
      const low = (id) => page.evaluate((id) => { const b = document.querySelector('[data-pl-fc="' + id + '"]'); const r = b.getBoundingClientRect(); return r.bottom > innerHeight * 0.75; }, id);
      for (let i = 0; want && i < 6 && (!(await inView(want)) || await low(want)); i++) await swipe('.pl-choices', 110);
      if (want && await inView(want)) id = want;
    }
    if (!id) throw Error('None of ' + ids.join('/') + ' shown for ' + label);
    await tap('[data-pl-fc="' + id + '"]');
    if (await page.locator('[data-pl="more"]').count() && /Fewer/.test(await page.locator('[data-pl="more"]').innerText())) await tap('[data-pl="more"]');
    return id;
  }
  async function answerSheets() { for (let i = 0; i < 4; i++) { const open = await page.evaluate(() => [...document.querySelectorAll('[data-sheetbtn]')].some(b => b.offsetParent)); if (!open) return; await tap('[data-sheetbtn]'); } }
  // PREPARED (labelled): an animal set down in this place at a square near you.
  const place = (o) => page.evaluate((o) => {
    const G = Scattering.Game, s = G.state.scholar;
    G.genDetail = (function (orig) { return function (x, y) { const d = orig.call(G, x, y).map(r => r.slice()); for (let yy = 2; yy <= 6; yy++) for (let xx = 2; xx <= 7; xx++) d[yy][xx] = 'grass'; return d; }; })(G.__origDetail || (G.__origDetail = G.genDetail));
    s.mx = o.you[0]; s.my = o.you[1];
    s.animal = Object.assign({ id: o.id, mx: o.at[0], my: o.at[1], aware: 1, stamina: 2, pstate: 'graze', edgeTurns: 0, hunger: 40, turns: 3, wild: true, lastPX: o.you[0], lastPY: o.you[1] }, o.extra || {});
    s.health = 100;
    if (!window.__saidHooked) { window.__saidHooked = true; window.__said = []; window.__kills = []; const lk = G.landKill; if (lk) G.landKill = function () { window.__kills.push(String((this.state.scholar.animal || {}).id || arguments[0] && arguments[0].id || '?')); return lk.apply(this, arguments); }; for (const fn of ['say', 'feedback']) { const f = G[fn]; G[fn] = function (t) { window.__said.push(String(t)); return f.apply(this, arguments); }; } }
    window.__said.length = 0;
    const ui = Scattering.ui; if (ui && ui.rerender) ui.rerender();
    return { you: [s.mx, s.my], animal: s.animal.id, at: [s.animal.mx, s.animal.my], map: [G.map.px, G.map.py] };
  }, o);

  let prep = [], failure = null; const checks = [];
  try {
    await page.goto(base + '/');
    await page.waitForFunction(() => globalThis.Scattering && Scattering.Game && Scattering.Game.data && Scattering.Game.data.monsters, null, { timeout: 60000 });
    const key = await page.evaluate(() => {
      const G = Scattering.Game; localStorage.setItem('oversight.playloop', 'on');
      G.genRoster('Columbus, Ohio'); G.newGame('Columbus, Ohio', null, G.generatedRoster[0].id); G.depart(); G.save(); return G.state.runKey;
    });
    await page.reload();
    await page.waitForFunction(() => document.querySelector('[data-load]'), null, { timeout: 60000 });
    await tap('button[data-load="' + key + '"]'); await page.waitForTimeout(1200);
    await answerSheets();
    await tap('[data-pl="setout"]'); await page.waitForTimeout(900);
    await answerSheets();
    const scenes = [
      { label: 'calm box turtle one pace off', id: 'box_turtle', aware: 0 },
      { label: 'calm cottontail one pace off', id: 'cottontail_rabbit', aware: 0.05 },
      { label: 'wide-awake deer one pace off', id: 'white_tailed_deer', aware: 1 },
      { label: 'calm deer one pace off', id: 'white_tailed_deer', aware: 0.05 },
    ];
    for (const sc of scenes) {
      prep.push(await place({ id: sc.id, at: [5, 4], you: [6, 4], extra: { aware: sc.aware, pstate: 'graze' } }));
      await page.waitForTimeout(500);
      const before = await shot(sc.label);
      const k0 = before.kills.length;
      if (!before.band || !before.band.word) throw Error('No band read for ' + sc.label);
      if (!(before.chip || '').includes(before.band.word)) throw Error('Chip does not say "' + before.band.word + '" for ' + sc.label + ': ' + before.chip);
      await pick(['strike'], 'strike');
      const after = await shot('struck: ' + sc.label);
      const killed = after.kills.length > k0;
      checks.push({ scene: sc.label, band: before.band.kind, word: before.band.word, chip: before.chip, killed });
      if (before.band.kind === 'clean' && !killed) throw Error('Clean shot did not kill: ' + sc.label);
      if (before.band.kind === 'miss' && killed) throw Error('Sure miss killed: ' + sc.label);
      await answerSheets();
    }
    if (!checks.some(c => c.band === 'clean') || !checks.some(c => c.band === 'miss')) throw Error('No clean shot or no sure miss in the run');
  } catch (e) { failure = String(e && e.stack || e); try { await shot('failure'); } catch (e2) { errors.push('failure shot ' + e2.message); } }
  const crypto = require('crypto');
  const hashes = Object.fromEntries(Object.entries(bodies).map(([k, b]) => [k, crypto.createHash('sha256').update(b.replace(/\r/g, '')).digest('hex')]));
  const disk = Object.fromEntries(Object.keys(bodies).map(k => [k, crypto.createHash('sha256').update(fs.readFileSync(path.join(ROOT, k), 'utf8').replace(/\r/g, '')).digest('hex')]));
  const out = { height, seed: SEED, prep, checks, failure, errors, taps, trace, served: hashes, disk, servedMatchesDisk: Object.keys(disk).length === 3 && Object.keys(disk).every(k => disk[k] === hashes[k]), allTouchesTrusted: trace.every(t => t.touches.every(x => x.type === 'touch' && x.trusted)) };
  fs.writeFileSync(path.join(OUT, 'receipt-' + height + (failure ? '.failed' : '') + '.json'), JSON.stringify(out, null, 1));
  await ctx.close();
  return out;
}

(async () => {
  const srv = await serve(); const base = 'http://127.0.0.1:' + srv.address().port;
  const browser = await chromium.launch(Object.assign({ headless: true }, process.env.CHROME ? { executablePath: process.env.CHROME } : {}));
  try {
    for (const h of [736, 844]) {
      const r = await run(browser, base, h);
      console.log(h, 'failure:', r.failure ? r.failure.split('\n')[0] : null, 'frames:', r.trace.length, 'checks:', JSON.stringify(r.checks.map(c => c.band + (c.killed ? '+kill' : '-'))), 'served=disk:', r.servedMatchesDisk, 'trusted:', r.allTouchesTrusted, 'errors:', r.errors.length);
    }
  } finally { await browser.close(); srv.close(); }
})().catch(e => { console.error(e); process.exit(1); });
