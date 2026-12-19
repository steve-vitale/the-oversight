#!/usr/bin/env node
// Browser proof: Haven's person card, round 4 (w13, 2026-12-18), at a phone
// viewport by trusted touch (CDP touch events at the centre of each control,
// refused when the control is off screen or covered; no desktop clicks, no
// scrolling to a control; an opened list scrolls inside itself by a slow
// touch swipe). The harness is round 3's garden proof's.
//
// What it shows, each by touch:
//   1. "Ask for help": asked once for water, the list then shows water as
//      what they do ("Doing it each day"), drawn as text, not a button; a
//      touch on it does nothing (no time passes, nothing is said); the other
//      tasks are still asks;
//   2. a story about you that you do not know the first person carries
//      offers no confront;
//   3. the second person, whose story you were told of: "Confront what they
//      have been saying" reads its causes in words (the engine's confrontRead
//      at that moment); tapped, it goes as those causes say (clears x0.4 or
//      hardens x1.3), and the choice is gone.
//
// PREPARED SCENE (labelled, Game API): onboarding by DOM clicks; an empty
// counter; trust 90 and 50 for the first two people at the fire; two stories
// about you (theft), one unknown to you, one you were told of (gossip.pk).
//
// Usage: PLAYWRIGHT=<playwright package> [CHROME=<chromium binary>] node people-proof.js <height> [outDir]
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
        buttons: [...d.querySelectorAll('.pl button')].filter(b => b.offsetParent).map(b => ({ data: Object.entries(b.dataset).map(([k, x]) => k + '=' + x).join(','), text: b.innerText.replace(/\s+/g, ' ').trim().slice(0, 240), disabled: b.disabled })),
        now: [...d.querySelectorAll('.pl-now')].filter(e => e.offsetParent).map(e => ({ id: e.dataset.plhNow, text: e.innerText.replace(/\s+/g, ' ').trim() })),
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
  const row = (f, re) => f.buttons.find(b => re.test(b.data));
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
    // PREPARED (Game API, labelled): the first two people at the fire trust
    // you (90 and 50); a story about you (theft, honest -15) that the second
    // carries and told you of (gossip.pk), and one about you the first has
    // heard that you do not know of.
    prep = await page.evaluate(() => {
      const G = Scattering.Game, v = G.state.village, d = G.state.scholar.day;
      const ppl = (G.havenPeople() || []).map(p => p.vid).filter(id => id !== G.villagerId);
      const [a, b] = ppl; v.trust = v.trust || {}; v.trust[a] = 90; v.trust[b] = 50; G.repOf(b).honest = 0;
      v.gossip = v.gossip || [];
      v.gossip.push({ action: 'theft', dims: { honest: -15 }, heard: [a], distortion: 0, day: d, partKey: 'prep:a', noTrust: true });
      v.gossip.push({ action: 'theft', dims: { honest: -15 }, heard: [b], distortion: 3, day: d, partKey: 'prep:b', noTrust: true, pk: { [b]: d } });
      return { a, b, names: [G.displayName(a), G.displayName(b)], temper: G.npcTemper(G.villagerId) };
    });
    await tap('[data-pl="menu"]'); await tap('[data-pl="menu-x"]'); // a touch redraws
    let f = await frame('evening at haven');
    // ---- 1. ask for water, then the ask list shows it as what they do ----
    await tap('[data-plh="list"]');
    f = await frame('haven people', true);
    await tapInList(`[data-plh-person="${prep.a}"]`);
    f = await frame('first person', true);
    want(!row(f, /plhDo=confront/), 'a confront for a story you do not know of: ' + JSON.stringify(f.buttons));
    await tapInList('[data-plh-do="ask"]');
    f = await frame('ask for help: the list', true);
    want(row(f, /plhDo=ask,arg=water/) && !f.now.length, 'the ask list before: ' + JSON.stringify({ b: f.buttons, now: f.now }));
    await tapInList('[data-plh-do="ask"][data-arg="water"]');
    f = await frame('asked for water', true);
    want((f.asks[prep.a] || {}).task === 'water', 'no standing water ask: ' + JSON.stringify(f.asks));
    await tapInList('[data-plh-do="ask"]');
    f = await frame('ask for help: water is what they do', true);
    const nw = f.now.find(x => x.id === 'water');
    want(nw && /Doing it each day/.test(nw.text) && !row(f, /plhDo=ask,arg=water/) && row(f, /plhDo=ask,arg=fish/), 'the ask list after: ' + JSON.stringify({ b: f.buttons, now: f.now }));
    // A touch on the state does nothing: no press, no time, nothing said.
    const before = await page.evaluate(() => ({ t: Scattering.Game.state.scholar.dayTicks, n: (Scattering.Game.log || []).length }));
    // in view inside the opened list (a slow swipe), and nothing else under the touch
    const nowSel = '[data-plh-now="water"]';
    const nowView = () => page.locator(nowSel).first().evaluate(e => { const r = e.getBoundingClientRect(), at = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return r.y >= 0 && r.bottom <= innerHeight && (at === e || e.contains(at)); }).catch(() => false);
    for (let i = 0; i < 8 && !(await nowView()); i++) await swipe('.pl-choices.scroll', 120);
    want(await nowView(), 'the state row is not in view');
    const r = await page.locator(nowSel).first().boundingBox();
    await c.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: r.x + r.width / 2, y: r.y + r.height / 2 }] });
    await c.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); taps.push('touch on the state'); await page.waitForTimeout(600);
    f = await frame('touched the state', true);
    const after = await page.evaluate(() => ({ t: Scattering.Game.state.scholar.dayTicks, n: (Scattering.Game.log || []).length }));
    want(before.t === after.t && before.n === after.n && f.now.some(x => x.id === 'water'), 'a touch on the state did something: ' + JSON.stringify({ before, after }));
    await tap('[data-plh="back"]');
    // ---- 2. confront what the second has been saying ----
    await tap('[data-plh="list"]');
    await tapInList(`[data-plh-person="${prep.b}"]`);
    f = await frame('second person', true);
    const cf = row(f, /plhDo=confront/);
    // the engine's own reading of the causes at this moment (trust, how honest they think you, the story's growth)
    const exp = await page.evaluate(b => { const G = Scattering.Game, g = (G.state.village.gossip || []).find(x => x.partKey === 'prep:b'); const r = G.confrontRead(b, g); return { words: r.words, clears: r.clears, honest0: g.dims.honest, trust: G.state.village.trust[b], rep: G.repOf(b).honest }; }, prep.b);
    want(cf && cf.text.endsWith(exp.words) && /story has grown in the telling/.test(cf.text) && !/\d/.test(cf.text), 'the confront choice: ' + JSON.stringify({ cf, exp }));
    await tapInList('[data-plh-do="confront"]');
    f = await frame('confronted', true);
    const st = await page.evaluate(b => { const g = (Scattering.Game.state.village.gossip || []).find(x => x.partKey === 'prep:b'); return { confronted: g && g.confronted, honest: g && g.dims.honest }; }, prep.b);
    want(st.confronted && st.confronted.cleared === exp.clears && st.honest === Math.round(exp.honest0 * (exp.clears ? 0.4 : 1.3)) && (exp.clears ? /loses its teeth/ : /gets worse/).test(f.log.join(' ')), 'the confrontation: ' + JSON.stringify({ st, exp, log: f.log.slice(-3) }));
    want(!row(f, /plhDo=confront/), 'confront offered again after the story was answered: ' + JSON.stringify(f.buttons));
    want(f.untrusted === 0, 'an untrusted touch');
  } catch (e) {
    failure = String(e && e.stack || e);
    await page.screenshot({ path: path.join(OUT, 'FAILED-people-' + W + 'x' + H + '.png') }).catch(() => {});
  }
  const result = { viewport: [W, H], seed: SEED, prep, taps, failure, errors, pageTallWithList: tall, trace };
  fs.writeFileSync(path.join(OUT, (failure ? 'FAILED-people-' : 'people-') + W + 'x' + H + '.json'), JSON.stringify(result, null, 1));
  console.log(failure ? 'FAILED ' + failure : 'ok ' + W + 'x' + H + ' ' + taps.length + ' taps', errors.slice(0, 3));
  await browser.close(); srv.close();
  process.exit(failure ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
