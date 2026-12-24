#!/usr/bin/env node
// phone-fixes-browser.js: two phone fixes proved in a real browser at
// 390x736 and 390x844 with trusted CDP touch (w11 phone fixes, 2026-12-23;
// docs/BROWSER-PLAYTESTING.md, docs/MOBILE-PLAYTEST.md).
//
// 1. An opened line is read in its own scroll. Unclamped with no cap it ran
//    the evening to 790/736 and 854/844 and put "Go to the fire" below the
//    screen. Evening and place: after a touch on the line the page is no
//    taller than the viewport, the line scrolls inside itself and is read to
//    its end by touch swipes, a second touch closes it, and with the line
//    open "Go to the fire" is on screen, uncovered, and takes you to the night.
// 2. The arrival cinematic does not replay from the classic view on a
//    play-loop save past the arrival (it opened a day-161 save on "Day 8.
//    Dawn. The sky glitches."). A run that passes the arrival in the play
//    loop, and an old save written with the arrival unmarked and Continued
//    in the play loop, open the classic view on the field. Control: the same
//    unmarked save Continued with the play loop off (a classic game) still
//    plays the cinematic.
//
// PREPARED scenes are labelled in the trace: a new run is started through
// newGame/depart; long lines are said through Game.say so the line clamps;
// the arrival is reached by setting day 7 and calling checkSystemArrival.
// Every press after that is a trusted touch. The checkout is served by a
// loopback server that reads files with fs.readFileSync (so a mutation run's
// in-memory edit reaches the browser). Screenshots and trace.json go to
// --out. Exit 0 only when every check passes at both heights.
//
//   PLAYWRIGHT=<playwright package> [CHROME=<chromium exe>] \
//     node scripts/phone-fixes-browser.js [--out <dir>] [--heights 736,844]
'use strict';
const http = require('http');
const fs = require('fs');
const os = require('os');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i >= 0 ? process.argv[i + 1] : d; };
const OUT = path.resolve(arg('out', path.join(os.tmpdir(), 'phone-fixes-browser')));
const HEIGHTS = String(arg('heights', '736,844')).split(',').map(Number);
const SEED = Number(arg('seed', '4242'));
const pw = require(process.env.PLAYWRIGHT || 'playwright');
fs.mkdirSync(path.join(OUT, 'shots'), { recursive: true });

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.svg': 'image/svg+xml', '.webmanifest': 'application/manifest+json', '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg', '.wav': 'audio/wav', '.woff2': 'font/woff2' };
function serve() {
  const srv = http.createServer((req, res) => {
    let u = decodeURIComponent(req.url.split('?')[0]);
    if (u === '/') u = '/index.html';
    const f = path.join(ROOT, u);
    if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); res.end(); return; }
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
    res.end(fs.readFileSync(f));
  });
  return new Promise(r => srv.listen(0, '127.0.0.1', () => r(srv)));
}

const trace = [];
let pass = 0, fail = 0;
const check = (h, scene, name, ok, info) => {
  if (ok) pass++; else fail++;
  trace.push({ height: h, scene, check: name, ok: !!ok, info: info === undefined ? null : info });
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${h} ${scene}: ${name}${ok || info === undefined ? '' : ' — ' + JSON.stringify(info)}`);
};

async function session(browser, base, height, scene, body) {
  const ctx = await browser.newContext({ viewport: { width: 390, height }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, serviceWorkers: 'block' });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(String(e && e.message || e)));
  const c = await ctx.newCDPSession(page);
  await c.send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
  await page.addInitScript((seed) => {
    let a = seed >>> 0;
    Math.random = function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
    window.__touches = [];
    document.addEventListener('pointerdown', e => { if (e.pointerType === 'touch') window.__touches.push(e.isTrusted); }, true);
  }, SEED);
  const H = {
    page, height,
    async tap(sel) {
      const el = page.locator(sel).first();
      const r = await el.boundingBox();
      if (!r || r.y < 0 || r.y + r.height > height || r.x < 0 || r.x + r.width > 390) throw Error('offscreen or missing ' + sel + ' ' + JSON.stringify(r));
      const hit = await el.evaluate(e => { const b = e.getBoundingClientRect(), at = document.elementFromPoint(b.x + b.width / 2, b.y + b.height / 2); return at === e || e.contains(at); });
      if (!hit) throw Error('covered ' + sel);
      await c.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: r.x + r.width / 2, y: r.y + r.height / 2 }] });
      await c.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
      await page.waitForTimeout(450);
    },
    // a slow upward touch swipe inside an element (reads further down it)
    async swipeUp(sel) {
      const r = await page.locator(sel).first().boundingBox();
      const x = r.x + r.width / 2, a = r.y + r.height * 0.8, b = r.y + r.height * 0.2;
      await c.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y: a }] });
      for (let k = 1; k <= 10; k++) { await c.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x, y: a + (b - a) * k / 10 }] }); await page.waitForTimeout(25); }
      await page.waitForTimeout(200);
      await c.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
      await page.waitForTimeout(400);
    },
    async has(sel) { return page.evaluate(s => [...document.querySelectorAll(s)].some(b => b.offsetParent), sel); },
    async sheets() { for (let i = 0; i < 4 && await H.has('[data-sheetbtn]'); i++) await H.tap('[data-sheetbtn]'); },
    async shot(label) { await page.screenshot({ path: path.join(OUT, 'shots', `${scene}-${label.replace(/\W+/g, '-')}-${height}.png`) }); },
    prepared(label) { trace.push({ height, scene, prepared: label }); },
    // a new play-loop (or classic) run written through the game's own save, then Continued by touch
    async newRun(opts) {
      H.prepared('new run through newGame/depart' + (opts.arrived ? ', day 7 and checkSystemArrival' : '') + (opts.unmark ? ', the arrival left unmarked as a save from before the fix' : '') + (opts.noMonsters ? ', world monsters cleared' : '') + ', play loop ' + (opts.playloop ? 'on' : 'off'));
      const key = await page.evaluate((o) => {
        const G = Scattering.Game;
        localStorage.setItem('oversight.playloop', o.playloop ? 'on' : 'off');
        G.genRoster('Columbus, Ohio'); G.newGame('Columbus, Ohio', null, G.generatedRoster[0].id); G.depart();
        if (o.noMonsters) G.state.worldMonsters = [];
        if (o.arrived) {
          G.state.scholar.day = 7; G.checkSystemArrival();
          const s = G.state.scholar; s.knackChosen = true; s.knackChoices = null; s.abilityChoices = null;
        }
        if (o.unmark) delete G.state.systemAnimationShown;
        const ok = Scattering.state.save(G.state);
        if (ok !== true) throw Error('save refused ' + ok);
        return G.state.runKey;
      }, opts);
      await page.reload();
      await page.waitForFunction(() => document.querySelector('[data-load]'), null, { timeout: 60000 });
      await H.tap('button[data-load="' + key + '"]');
      await page.waitForTimeout(1500);
      return key;
    },
    async fits() { return page.evaluate(() => ({ page: document.documentElement.scrollHeight, inner: innerHeight, ok: document.documentElement.scrollHeight <= innerHeight })); },
  };
  try {
    await page.goto(base + '/');
    await page.waitForFunction(() => globalThis.Scattering && Scattering.Game && Scattering.Game.data && Scattering.Game.data.monsters, null, { timeout: 60000 });
    await body(H);
  } catch (e) {
    check(height, scene, 'scene ran to its end', false, e.message);
    try { await H.shot('FAILED'); } catch (e2) { console.warn('screenshot', e2.message); }
  } finally {
    check(height, scene, 'every press was a trusted touch', await page.evaluate(() => (window.__touches || []).every(Boolean)).catch(() => false));
    check(height, scene, 'no page errors', errors.length === 0, errors.slice(0, 3));
    await ctx.close();
  }
}

// The long lines: said through the game's own narration so the screen's line clamps.
// The evening's line reads in full when the fire has room (w10 8c11978490), so
// the last (the one the evening shows) is longer than any room the day-1 fire leaves at 390x844: still cut,
// and long enough that the opened line scrolls inside itself.
const LONG = [
  'The creek ran high all afternoon and the ford at the bend is gone under brown water; whoever crosses tomorrow goes by the fallen oak upstream, and the far bank there is soft. The rope that was strung across it last week is gone too, and nobody saw it go.',
  'Someone at the fire swears the smoke to the north is a second camp, not a burn, and three people argued it until the light went; nobody agreed, and nobody went to look. Two of them say they will go at first light, and the third says that is how people stop coming back.',
  'The pantry shelves were counted twice and came out different both times; the second count was the honest one, and it was the lower one, and everybody heard it. Nobody said who had been at the shelves, and nobody had to; the quiet afterwards said enough for all of them. Later someone counted a third time, alone, by the last of the fire, and did not say the number, only put the lid back on the jar and sat with their hands between their knees until the others had gone to sleep. In the morning the jar was where it had been, and the number was still nobody\'s to say, and the shelves looked the same as they always had, which was the worst of it. By noon three people had found reasons to walk past the pantry, and each of them looked at the jar and none of them touched it, and the cook said, to nobody, that a count is only a count until someone has to go without, and then it is a name. There used to be stories about a jar like that, in the world before; people tell them to each other here, badly, by the fire, when the wind is up and nobody can sleep, and every telling ends with someone going without.',
];
async function sayLong(H) {
  H.prepared('three long lines said through Game.say, then the screen redrawn');
  await H.page.evaluate((lines) => { const G = Scattering.Game; for (const l of lines) G.say(l); Scattering.ui.rerender(); }, LONG);
  await H.page.waitForTimeout(400);
}
async function openedLine(H, scene, where) {
  const sel = `.pl-${where} [data-pl="line"]`;
  const before = await H.page.evaluate(s => { const l = document.querySelector(s); return l && { sh: l.scrollHeight, ch: l.clientHeight }; }, sel);
  check(H.height, scene, 'setup: the line is clamped before the touch', before && before.sh > before.ch + 2, before);
  await H.tap(sel);
  const st = await H.page.evaluate(s => {
    const l = document.querySelector(s), r = l.getBoundingClientRect();
    return { open: l.classList.contains('open'), sh: l.scrollHeight, ch: l.clientHeight, top: r.top, bottom: r.bottom, page: document.documentElement.scrollHeight, inner: innerHeight };
  }, sel);
  await H.shot(where + ' line opened');
  check(H.height, scene, 'a touch opens the line', st.open, st);
  check(H.height, scene, 'with the line open the page is no taller than the viewport', st.page <= st.inner, st);
  check(H.height, scene, 'the opened line keeps at least two lines and sits on screen', st.ch >= 46 && st.top >= 0 && st.bottom <= st.inner, st);
  // read it to its end by touch
  // The swipe budget is worked out, not fixed: the first swipe's measured
  // travel sets how many it takes to cover the rest, plus 2. A line whose
  // scroll stalls or slows after the first swipe runs out of budget and fails;
  // a first swipe that moves nothing leaves no budget at all.
  const pos = () => H.page.evaluate(s => { const l = document.querySelector(s); return { top: l.scrollTop, left: l.scrollHeight - l.clientHeight - l.scrollTop }; }, sel);
  let budget = 1, swipes = 0;
  for (let i = 0; i < budget; i++) {
    const p0 = await pos();
    if (p0.left <= 1) break;
    await H.swipeUp(sel); swipes++;
    if (i === 0) { const moved = (await pos()).top - p0.top; budget = moved > 0 ? 1 + Math.ceil((p0.left - moved) / moved) + 2 : 1; }
  }
  const end = await H.page.evaluate(s => { const l = document.querySelector(s); return { top: l.scrollTop, ch: l.clientHeight, sh: l.scrollHeight, page: document.documentElement.scrollHeight, inner: innerHeight, scrolled: scrollY }; }, sel);
  check(H.height, scene, 'touch swipes read the line to its end, inside the line (the page does not move)', end.top + end.ch >= end.sh - 1 && end.scrolled === 0 && end.page <= end.inner, Object.assign(end, { swipes, budget }));
  await H.shot(where + ' line read to its end');
  await H.tap(sel);
  const closed = await H.page.evaluate(s => { const l = document.querySelector(s); return { open: l.classList.contains('open'), maxHeight: l.style.maxHeight, page: document.documentElement.scrollHeight, inner: innerHeight }; }, sel);
  check(H.height, scene, 'a second touch closes it and the page still fits', !closed.open && !closed.maxHeight && closed.page <= closed.inner, closed);
}

async function main() {
  const srv = await serve();
  const base = 'http://127.0.0.1:' + srv.address().port;
  const browser = await pw.chromium.launch(Object.assign({ headless: true }, process.env.CHROME ? { executablePath: process.env.CHROME } : {}));
  try {
    for (const h of HEIGHTS) {
      // 1a. the evening's opened line, and Go to the fire with it open
      await session(browser, base, h, 'evening-line', async (H) => {
        await H.newRun({ playloop: true });
        await H.sheets();
        await H.tap('[data-pl="stay"]'); await H.sheets();
        for (let i = 0; i < 6 && await H.has('[data-plh-later]'); i++) { H.prepared('evening ask put off with Not now (touch)'); await H.tap('[data-plh-later]'); }
        if (!(await H.has('.pl-evening'))) throw Error('no evening screen');
        await sayLong(H);
        await openedLine(H, 'evening-line', 'evening');
        await H.tap('.pl-evening [data-pl="line"]');
        const f = await H.page.evaluate(() => { const b = document.querySelector('[data-pl="fire"]'), r = b && b.getBoundingClientRect(); const at = r && document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return r && { top: r.top, bottom: r.bottom, inner: innerHeight, uncovered: !!at && (at === b || b.contains(at)) }; });
        check(h, 'evening-line', 'with the line open, Go to the fire is on screen and uncovered', f && f.top >= 0 && f.bottom <= f.inner && f.uncovered, f);
        await H.tap('[data-pl="fire"]');
        await H.page.waitForTimeout(800);
        check(h, 'evening-line', 'Go to the fire, pressed with the line open, goes to the night', await H.has('.pl-night'));
        await H.shot('night after the fire');
      });
      // 1b. the place's opened line
      await session(browser, base, h, 'place-line', async (H) => {
        await H.newRun({ playloop: true, noMonsters: true });
        await H.sheets();
        await H.tap('[data-pl="setout"]'); await H.page.waitForTimeout(700); await H.sheets();
        if (!(await H.has('.pl-place'))) throw Error('no place screen');
        await sayLong(H);
        await openedLine(H, 'place-line', 'place');
      });
      // 2a. a run that passes the arrival in the play loop, then the classic view
      await session(browser, base, h, 'arrival-playloop', async (H) => {
        await H.newRun({ playloop: true, arrived: true });
        await H.sheets();
        check(h, 'arrival-playloop', 'the play loop marked the arrival told', await H.page.evaluate(() => Scattering.Game.state.systemAnimationShown === true));
        await H.tap('[data-pl="menu"]'); await H.tap('[data-pl-menu="classic"]');
        await H.page.waitForTimeout(1500);
        await H.shot('classic view');
        check(h, 'arrival-playloop', 'the classic view opens without the arrival cinematic', !(await H.page.evaluate(() => !!document.querySelector('.system-arrival-overlay'))));
      });
      // 2b. an old save (arrival unmarked) Continued in the play loop, then the classic view
      await session(browser, base, h, 'arrival-old-save', async (H) => {
        await H.newRun({ playloop: true, arrived: true, unmark: true });
        await H.sheets();
        check(h, 'arrival-old-save', 'Continued in the play loop, the old save is marked', await H.page.evaluate(() => Scattering.Game.state.systemAnimationShown === true));
        await H.tap('[data-pl="menu"]'); await H.tap('[data-pl-menu="classic"]');
        await H.page.waitForTimeout(1500);
        await H.shot('classic view');
        check(h, 'arrival-old-save', 'the classic view opens without the arrival cinematic', !(await H.page.evaluate(() => !!document.querySelector('.system-arrival-overlay'))));
      });
      // 2c. control: the same unmarked save as a classic game still plays it
      await session(browser, base, h, 'arrival-classic', async (H) => {
        await H.newRun({ playloop: false, arrived: true, unmark: true });
        await H.page.waitForTimeout(1500);
        await H.shot('classic game');
        check(h, 'arrival-classic', 'control: a classic game past the arrival plays the cinematic', await H.page.evaluate(() => !!document.querySelector('.system-arrival-overlay')));
      });
    }
  } finally {
    await browser.close(); srv.close();
    fs.writeFileSync(path.join(OUT, 'trace.json'), JSON.stringify({ seed: SEED, heights: HEIGHTS, pass, fail, trace }, null, 1));
  }
  console.log(`\nphone-fixes-browser: ${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
}
main().catch(e => { console.error(e); process.exit(1); });
