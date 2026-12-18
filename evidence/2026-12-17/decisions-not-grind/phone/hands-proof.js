#!/usr/bin/env node
// Browser proof: Haven's hands at the counter, and Into the pantry only when
// there is room (decisions-not-grind fixes C and A), at a phone viewport by
// trusted touch (CDP touch events at the centre of each control, refused
// when the control is off screen or covered; no desktop clicks, no scrolling
// to a control).
//
// It serves this checkout from a disposable loopback server (no cache,
// service workers blocked) and seeds Math.random before any script loads.
//
// PREPARED SCENE (labelled, Game API, before the screen is read):
//   - onboarding by DOM clicks (as evidence/2026-12-16/food/phone);
//   - one resident at Haven set to a season's practice at the counter
//     (foodXp butcher/cook/preserver 30) with nothing under way; every
//     other resident resting indoors;
//   - on the counter: a deer carcass (foodCarcass), a bag of unfamiliar
//     greens and a cooked batch of nettle;
//   - the clock set 2 ticks before the part turns, so the next press that
//     spends time turns it.
// Stage 6 fills the pantry with real pantryAdd items (labelled) for fix A.
// Everything else is a tap.
//
// Usage: PLAYWRIGHT=<playwright package> [CHROME=<chromium binary>] node hands-proof.js <height> [outDir]
'use strict';
const path = require('path');
const fs = require('fs');
const http = require('http');
const ROOT = path.resolve(__dirname, '..', '..', '..', '..');
const H = Number(process.argv[2] || 736), W = 390;
const OUT = path.resolve(process.argv[3] || __dirname);
const SEED = 20261217;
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
      const G = Scattering.Game, s = G.state.scholar, v = G.state.village, d = document;
      const card = d.querySelector('.pl-counter');
      return {
        label, day: s.day, part: G.dayPart, ticks: s.dayTicks,
        scroll: [scrollX, scrollY, d.documentElement.scrollHeight],
        card: card ? card.innerText.replace(/\s+/g, ' ').trim() : null,
        cardRect: card ? (b => ({ y: b.y, bottom: b.bottom }))(card.getBoundingClientRect()) : null,
        buttons: [...d.querySelectorAll('.pl button')].filter(b => b.offsetParent).map(b => ({ data: Object.entries(b.dataset).map(([k, x]) => k + '=' + x).join(','), text: b.innerText.replace(/\s+/g, ' ').trim().slice(0, 70), disabled: b.disabled })),
        counter: G.prepStash().map(it => it.foodState + ':' + (it.plantId || it.material || it.name) + 'x' + (it.units ?? 1)),
        pantry: Math.round(G.pantryKcal()), mode: (v.counterHands || {}).mode || null,
        handsLast: v.counterHandsLast || null,
        log: (G.log || []).slice(-25).map(e => String((e && e.text) || e).slice(0, 140)),
        touches: (window.fieldTouches || []).length, untrusted: (window.fieldTouches || []).filter(t => !t.trusted).length,
      };
    }, label);
    trace.push(r);
    await page.screenshot({ path: path.join(shots, String(trace.length).padStart(2, '0') + '-' + label.replace(/\W+/g, '-') + '-' + H + '.png') });
    if (r.scroll[1] || r.scroll[2] > H + 1) throw Error('Page scrolls at ' + label + ' ' + JSON.stringify(r.scroll));
    if (r.cardRect && (r.cardRect.y < 0 || r.cardRect.bottom > H + 1)) throw Error('Counter card off screen at ' + label);
    return r;
  }
  const has = (f, re) => f.buttons.some(b => re.test(b.data));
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
    // ---- PREPARED SCENE ----
    prep = await page.evaluate(() => {
      const G = Scattering.Game, s = G.state.scholar, v = G.state.village;
      const ids = (v.roster || []).filter(id => id !== G.villagerId && G.gardenKeeperReady(id));
      const A = ids[0];
      if (!A) throw Error('nobody at Haven');
      for (const id of v.roster || []) {
        if (id === G.villagerId) continue;
        const o = G.objOf(id);
        Object.assign(o, id === A ? { kind: 'idle', state: 'idle', indoor: false, partsLeft: null } : { kind: 'REST', purpose: 'rest', state: 'indoor', indoor: true, partsLeft: 9 });
      }
      v.assignments = {}; v.taskLeads = {};
      G.getPerson(A).foodXp = { butcher: 30, cook: 30, preserver: 30 };
      const deer = G.data.animals.find(a => a.id === 'white_tailed_deer');
      s.prepStash = [];
      s.prepStash.push(G.foodCarcass(deer, 20000, s.day));
      s.prepStash.push({ lump: { stinging_nettle: { units: 3, day: s.day } }, lumpForm: 'leafy', units: 3, kg: 0.1, spoilDay: s.day + 3, name: 'Bag of unfamiliar greens', foodKind: 'plant', foodState: 'unknown', edible: false, kcalEach: 0 });
      s.prepStash.push({ name: 'Stinging Nettle', plantId: 'stinging_nettle', foodKind: 'plant', foodState: 'cooked', edible: true, safe: true, units: 4, kcalEach: 17, kg: 0.05, spoilDay: s.day + 5 });
      return { A, name: G.displayName(A), day: s.day, bearer: G.villagerId, key: G.state.runKey };
    });
    // ---- 1. evening at Haven: the counter card ----
    await tap('[data-pl="stay"]'); await page.waitForTimeout(600);
    let f = await frame('evening counter, hands free');
    want(f.card && /unfamiliar|greens/i.test(f.card), 'the unknown bag is not up front on the counter: ' + f.card);
    want(/will see to 2 more on the counter/.test(f.card), 'no line saying who sees to the rest: ' + f.card);
    want(!has(f, /plStash=(clean|askclean|putaway)/), 'the carcass or Into the pantry is on the card');
    // ---- 2. the standing choice under More ----
    await tap('[data-pl="counter-more"]');
    f = await frame('more at the counter');
    want(has(f, /plStash=hands,i=off/) && has(f, /plStash=hands,i=smoke/) && has(f, /plStash=hands,i=cook/), 'the standing choice rows are missing');
    await tapInList('[data-pl-stash="hands"][data-i="off"]');
    f = await frame('leave the counter to me');
    want(f.mode === 'off', 'mode not saved: ' + f.mode);
    want(/carcass/i.test(f.card) && has(f, /plStash=(clean|askclean)/), 'the carcass is not the bearer\'s after Leave it to me: ' + f.card);
    want(!/will see to/.test(f.card), 'still says the hands will see to it');
    // ---- 3. back to the hands: smoke it ----
    await tap('[data-pl="counter-more"]');
    await frame('more again');
    await tapInList('[data-pl-stash="hands"][data-i="smoke"]');
    f = await frame('hands smoke it');
    want(f.mode === 'smoke' && !has(f, /plStash=(clean|askclean)/), 'smoke mode did not take the carcass back');
    // ---- 4. the part turns on the bearer's own press ----
    await page.evaluate(() => { const G = Scattering.Game, s = G.state.scholar, P = G.TIME.TICKS_PER_PART; s.dayTicks = (Math.floor(s.dayTicks / P) + 1) * P - 2; }); // PREPARED: 2 ticks before the turn
    const pre = await frame('before the turn');
    const testSel = '.pl-counter [data-pl-stash="test"]';
    want(await page.locator(testSel).count(), 'no Test cautiously on the bag');
    await tap(testSel); await page.waitForTimeout(800);
    f = await frame('after the part turned');
    want(f.handsLast && f.handsLast.done && f.handsLast.done.butcher === 1, 'the hands did not clean the carcass: ' + JSON.stringify(f.handsLast));
    want(f.counter.some(x => /^cleaned:meat_white_tailed_deer/.test(x)), 'no cleaned deer on the counter: ' + f.counter);
    want(f.pantry === pre.pantry + 68, 'the finished nettle was not shelved: ' + pre.pantry + ' -> ' + f.pantry);
    want(f.log.some(l => /work.? the counter/.test(l)), 'nothing said: ' + f.log.join(' | '));
    // ---- 5. fix A: a full pantry, the counter left to the bearer ----
    await tap('[data-pl="counter-more"]');
    await tapInList('[data-pl-stash="hands"][data-i="off"]');
    await page.evaluate(() => { // PREPARED: a finished batch and the pantry filled with real items to within 30 kcal
      const G = Scattering.Game, s = G.state.scholar;
      s.prepStash.push({ name: 'Stinging Nettle', plantId: 'stinging_nettle', foodKind: 'plant', foodState: 'cooked', edible: true, safe: true, units: 4, kcalEach: 17, kg: 0.05, spoilDay: s.day + 5 });
      const left = G.pantryCapKcal() - G.pantryKcal() - 30;
      const units = Math.floor(left / 500);
      if (units > 0) G.pantryAdd({ name: 'Smoked venison', plantId: 'meat_deer', foodKind: 'meat', foodState: 'preserved', edible: true, safe: true, units, kcalEach: 500, kg: 0.3, spoilDay: 9999 });
      const rest = Math.round(left - units * 500);
      if (rest > 0) G.pantryAdd({ name: 'Smoked venison', plantId: 'meat_deer', foodKind: 'meat', foodState: 'preserved', edible: true, safe: true, units: 1, kcalEach: rest, kg: 0.1, spoilDay: 9999 });
    });
    await tap('[data-pl="counter-more"]'); // touches redraw the card: the list open, then shut
    f = await frame('full pantry, list open');
    want(!has(f, /plStash=putaway/), 'Into the pantry is offered with no room (list open)');
    await tap('[data-pl="counter-more"]');
    f = await frame('full pantry, counter left to me');
    want(/pantry is full/i.test(f.card || ''), 'the full pantry is not said: ' + f.card);
    want(!has(f, /plStash=putaway/), 'Into the pantry is offered with no room');
    // ---- 6. saved: reload and Continue ----
    await page.evaluate(() => Scattering.Game.save());
    await page.goto(base + '/'); await page.waitForTimeout(2000);
    await tap('button[data-load="' + prep.key + '"]'); await page.waitForTimeout(1200);
    f = await frame('after reload and Continue');
    want(f.mode === 'off', 'the standing choice did not survive a reload: ' + f.mode);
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
