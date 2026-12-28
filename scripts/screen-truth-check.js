#!/usr/bin/env node
// screen-truth-check.js: what the phone screen says, proved in a real browser
// at 390x844 by trusted touch (w11, blind study 1 gaps, 2026-12-24). Each
// scene starts a real new game from the title screen; any state set up past
// that is PREPARED and labelled in the scene. Writes screenshots to
// $SHOTS (default <temp>/screen-truth) and nothing into the repo.
//   PLAYWRIGHT=<playwright package> CHROME=<chromium exe> node scripts/screen-truth-check.js [--only name,name] [--height 736] [--unsaved]
// On no check list (it needs a browser); the godpath node tests carry the
// engine side, this carries what the page draws.
'use strict';
const fs = require('fs'), path = require('path'), http = require('http'), os = require('os');
const ROOT = path.join(__dirname, '..');
const SHOTS = process.env.SHOTS || path.join(os.tmpdir(), 'screen-truth');
const arg = (k) => { const i = process.argv.indexOf('--' + k); return i >= 0 ? process.argv[i + 1] : null; };
const ONLY = (arg('only') || '').split(',').filter(Boolean);
const HEIGHT = Number(arg('height')) || 844; // 390x844, or --height 736 for the shorter phone
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.svg': 'image/svg+xml', '.webmanifest': 'application/manifest+json', '.mp3': 'audio/mpeg' };
let pass = 0, fail = 0;
// Trust said as a number on screen: "Trust +5", "trust -15", "Trust in you: -8", "trust 40", "(40/100".
const TRUST_NUMBER = /\b[Tt]rust(?: (?:in|with) [^:()\n]{1,40}:)? ?[+\u2212-]?\s?\d+|\(\d+\/100\b/;
const ok = (scene, name, cond, info) => { if (cond) { pass++; console.log(`ok   ${scene}: ${name}`); } else { fail++; console.log(`FAIL ${scene}: ${name}${info === undefined ? '' : ' — ' + JSON.stringify(info).slice(0, 500)}`); } };

function serve() {
  const srv = http.createServer((req, res) => {
    let u = decodeURIComponent(req.url.split('?')[0]); if (u === '/') u = '/index.html';
    const f = path.join(ROOT, u);
    if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); res.end(); return; }
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-store' }); res.end(fs.readFileSync(f));
  });
  return new Promise(r => srv.listen(0, '127.0.0.1', () => r(srv)));
}

// THE RUN'S DICE (w6 2026-12-26). In a browser nothing seeds Math.random, so a
// scene seeds it here to get the same run each time. The music's tick and the
// drawing on each frame draw from Math.random as well, as often as the machine
// lets them, and the run's own seed is drawn after the music starts. On one
// stream a busy machine gave another run. Whatever a repeating timer or a frame
// wakes, and whatever that sets for later, draws from a stream of its own.
// window.__draws counts both. Runs in the page: page.addInitScript(runDice, seed).
function runDice(seed) {
  const stream = (a) => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  let run, other; const n = window.__draws = { run: 0, timer: 0 };
  window.__seed = (s) => { run = stream(s); other = stream(s + 1); }; // a scene may start its dice again part way
  window.__seed(seed);
  let onTimer = false;
  const woken = (cb) => typeof cb !== 'function' ? cb : function () { const was = onTimer; onTimer = true; try { return cb.apply(this, arguments); } finally { onTimer = was; } };
  const every = window.setInterval.bind(window), frame = window.requestAnimationFrame.bind(window), later = window.setTimeout.bind(window);
  window.setInterval = (cb, ...a) => every(woken(cb), ...a);
  window.requestAnimationFrame = (cb) => frame(woken(cb));
  window.setTimeout = (cb, ...a) => later(onTimer ? woken(cb) : cb, ...a);
  // The first sound effect fills its noise from the run's dice, as many draws as
  // the sound card's rate asks for: one rate, so every machine takes the same.
  const Sound = window.AudioContext;
  if (Sound) window.AudioContext = class extends Sound { constructor(o) { super(Object.assign({}, o, { sampleRate: 48000 })); } };
  Math.random = () => onTimer ? (n.timer++, other()) : (n.run++, run());
}

async function phone(browser, base) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: HEIGHT }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, serviceWorkers: 'block' });
  // --unsaved: every scene again with the "Can't save" line standing on top, to
  // find a screen that does not make room for it.
  if (process.argv.includes('--unsaved')) await ctx.addInitScript(() => setInterval(() => {
    const el = document.getElementById('unsaved'); if (!el) return;
    if (Scattering.Game && Scattering.Game.onSave) Scattering.Game.onSave = () => {}; // or a good save would take it down under a finger
    if (!document.body.classList.contains('has-unsaved')) { document.body.classList.add('has-unsaved'); el.textContent = 'Can\u2019t save: storage may be full. Last save: day 12.'; }
    document.documentElement.style.setProperty('--unsaved-h', el.offsetHeight + 'px');
  }, 30));
  const page = await ctx.newPage(); const errors = [];
  page.on('pageerror', e => errors.push(String(e && e.message || e)));
  await page.addInitScript(runDice, 20261224);
  await page.addInitScript(() => {
    localStorage.setItem('oversight.playloop', 'on');
  });
  const cdp = await ctx.newCDPSession(page);
  const P = { page, errors, panelSwipes: [],
    async tapAt(x, y) { await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] }); await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await page.waitForTimeout(450); },
    // Touch the first visible element matching sel (and text, if given), scrolling it into reach by touch swipes.
    async tap(sel, text) {
      for (let i = 0; i < 12; i++) {
        const r = await page.evaluate(([s, t]) => {
          let els = [...document.querySelectorAll(s)].filter(e => e.getClientRects().length > 0 && !e.disabled && (!t || e.textContent.includes(t)));
          // With text: the deepest such element (a title button may be a div).
          if (t) els = els.filter(e => ![...e.querySelectorAll('*')].some(c => els.includes(c)));
          const e = els[0]; if (!e) return null; const b = e.getBoundingClientRect(); const cx = b.x + b.width / 2, cy = b.y + b.height / 2; const at = document.elementFromPoint(cx, cy);
          // CLIPPED IN A PANEL (w11 2026-12-25): the nearest scroll container
          // that hides the element's centre, and whether it can scroll to it.
          let clip = null;
          for (let a = e.parentElement; a && a !== document.body && a !== document.documentElement; a = a.parentElement) {
            const cs = getComputedStyle(a); if (!/(auto|scroll|hidden)/.test(cs.overflowY)) continue;
            const ab = a.getBoundingClientRect();
            if (cy > ab.bottom - 1) clip = { dir: 'down', can: /(auto|scroll)/.test(cs.overflowY) && a.scrollTop + a.clientHeight < a.scrollHeight - 1, x: ab.x + ab.width / 2, top: ab.top, bottom: ab.bottom };
            else if (cy < ab.top + 1) clip = { dir: 'up', can: /(auto|scroll)/.test(cs.overflowY) && a.scrollTop > 0, x: ab.x + ab.width / 2, top: ab.top, bottom: ab.bottom };
            if (clip) break;
          }
          // Clipped, an ancestor at that point (the page showing through the gap
          // under the panel) is not the element: a touch there presses nothing.
          const atName = at ? (at.id ? '#' + at.id : at.tagName.toLowerCase() + (at.className && typeof at.className === 'string' ? '.' + at.className.split(' ')[0] : '')) : 'nothing';
          return { x: cx, y: cy, top: b.top, bottom: b.bottom, hit: !!at && (at === e || e.contains(at) || (!clip && at.contains(e))), clip, atName };
        }, [sel, text || '']);
        if (!r) throw Error('missing ' + sel + ' ' + (text || ''));
        if (r.top >= 0 && r.bottom <= HEIGHT) {
          if (r.hit) return P.tapAt(r.x, r.y);
          if (r.clip) {
            // A panel that cannot scroll to it is a fault, not a reason to tap blind.
            if (!r.clip.can) throw Error('clipped in a panel that cannot scroll to it: ' + sel + ' ' + (text || ''));
            // A real touch swipe inside that panel, then look again; logged,
            // because a main action that needs a swipe is a layout fault.
            P.panelSwipes.push((sel + ' ' + (text || '')).trim());
            const span = Math.max(40, (r.clip.bottom - r.clip.top) * 0.6), mid = (r.clip.top + r.clip.bottom) / 2;
            if (r.clip.dir === 'down') await P.swipe(r.clip.x, mid + span / 2, r.clip.x, mid - span / 2);
            else await P.swipe(r.clip.x, mid - span / 2, r.clip.x, mid + span / 2);
            continue;
          }
          if (i < 8) { await page.waitForTimeout(600); continue; } // a sheet still fading out covers it
          // Still covered by something else: a fault, never a blind tap.
          throw Error('covered: ' + sel + ' ' + (text || '') + ' lies under ' + r.atName);
        }
        const down = r.top > 422; await P.swipe(195, down ? 650 : 250, 195, down ? 300 : 600);
      }
      throw Error('not reachable ' + sel);
    },
    async has(sel, text) { return page.evaluate(([s, t]) => [...document.querySelectorAll(s)].some(e => e.getClientRects().length > 0 && !e.disabled && (!t || e.textContent.includes(t))), [sel, text || '']); },
    async swipe(x1, y1, x2, y2) {
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: x1, y: y1 }] });
      for (let k = 1; k <= 10; k++) { await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x1 + (x2 - x1) * k / 10, y: y1 + (y2 - y1) * k / 10 }] }); await page.waitForTimeout(25); }
      await page.waitForTimeout(250); await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await page.waitForTimeout(450);
    },
    async shot(name) { await P.trustScan(name); fs.mkdirSync(SHOTS, { recursive: true }); const f = path.join(SHOTS, name + '.png'); await page.screenshot({ path: f }); return f; },
    // TRUST IN WORDS (w12 2026-12-25): no visible text may say trust with a
    // number ("Trust +5", "trust 40", "(40/100"). Read at every shot and at
    // the scene's end; every scene carries the check.
    trustHits: [],
    async trustScan(at) {
      const hits = await page.evaluate((src) => { const re = new RegExp(src, 'g'); return (document.body.innerText.match(re) || []); }, TRUST_NUMBER.source).catch(() => []);
      for (const h of hits) P.trustHits.push(at + ': ' + h);
    },
    async sheets() { for (let i = 0; i < 5 && await P.has('[data-sheetbtn]'); i++) await P.tap('[data-sheetbtn]'); },
    // PREPARED state: run fn(Game) in the page, then redraw.
    async prep(fn, argv) { const r = await page.evaluate(([src, a]) => { const G = Scattering.Game; const out = (new Function('G', 'a', 'return (' + src + ')(G, a)'))(G, a); if (Scattering.ui && Scattering.ui.rerender) Scattering.ui.rerender(); return out; }, [fn.toString(), argv]); await page.waitForTimeout(300); return r; },
    close: () => ctx.close(),
  };
  await page.goto(base);
  await page.waitForFunction(() => globalThis.Scattering && Scattering.Game && Scattering.Game.data && Scattering.Game.data.monsters && Scattering.Game.dataReady, null, { timeout: 120000 });
  return P;
}
// A real new game from the title screen to day 1's plan, by touch.
async function newRun(P) {
  await P.page.waitForFunction(() => document.body && document.body.innerText.includes('New Expedition'), null, { timeout: 120000 });
  await P.tap('*', 'New Expedition');
  await P.tap('*', 'Choose your story');
  await P.tap('*', 'Chicago');
  await P.tap('*', 'I am ');
  for (let i = 0; i < 5; i++) await P.tap('.itempick:not(.sel)');
  await P.tap('#b-go');
  await P.tap('*', 'Begin');
  await P.tap('*', 'Open your eyes');
  await P.tap('*', 'Join the others');
  for (let i = 0; i < 4 && !(await P.has('[data-pl="setout"]')); i++) {
    if (await P.has('[data-sheetbtn]')) await P.sheets();
    else { const r = await P.page.evaluate(() => { const c = [...document.querySelectorAll('button, [role=button], .knack, .ability-card')].find(e => e.offsetParent && /Bloodhound|Beast|Night|Iron|calm/i.test(e.textContent)); if (!c) return null; const b = c.getBoundingClientRect(); return { x: b.x + b.width / 2, y: b.y + b.height / 2 }; }); if (r) await P.tapAt(r.x, r.y); else await P.page.waitForTimeout(500); }
  }
  await P.sheets(); // the knack: the first one offered
  if (!(await P.has('[data-pl="setout"]'))) throw Error('no day plan after the opening');
}

const SCENES = {};
module.exports = { SCENES, phone, newRun, ok, runDice };

if (require.main === module) (async () => {
  for (const f of fs.readdirSync(path.join(__dirname, 'screen-truth'))) if (/\.js$/.test(f)) require(path.join(__dirname, 'screen-truth', f));
  // A name that matches no scene is a failure, not a pass with nothing run.
  const unknown = ONLY.filter(n => !SCENES[n]);
  if (unknown.length) { console.error('screen-truth-check: no such scene: ' + unknown.join(', ')); process.exit(1); }
  const { chromium } = require(process.env.PLAYWRIGHT);
  const srv = await serve(); const base = 'http://127.0.0.1:' + srv.address().port + '/';
  const browser = await chromium.launch({ headless: true, executablePath: process.env.CHROME });
  for (const [name, fn] of Object.entries(SCENES)) {
    if (ONLY.length && !ONLY.includes(name)) continue;
    const P = await phone(browser, base);
    try { await newRun(P); await fn(P, (n, c, i) => ok(name, n, c, i)); }
    catch (e) { ok(name, 'the scene ran', false, e.message); await P.shot(name + '-error').catch(() => {}); }
    await P.trustScan('end');
    ok(name, 'no trust number on screen', P.trustHits.length === 0, P.trustHits.slice(0, 3));
    ok(name, 'no page errors', P.errors.length === 0, P.errors.slice(0, 3));
    if (P.panelSwipes.length) console.log(`PANEL-SWIPE ${name}: ${P.panelSwipes.join(' | ')}`);
    await P.close();
  }
  await browser.close(); srv.close();
  console.log(`screen-truth-check: ${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e && e.stack || e); process.exit(1); });
