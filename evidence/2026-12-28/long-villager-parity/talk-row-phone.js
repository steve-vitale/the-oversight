#!/usr/bin/env node
// talk-row-phone.js: the phone proof of the Talk row line "They want a word
// with you" (havenLife.js, 5aa1da37b1), with trusted touch (CDP touch events
// at each control's centre), at one phone size.
//
// Usage: PLAYWRIGHT=<playwright package dir> [CHROMIUM=<chromium exe>] node talk-row-phone.js OUT_DIR WIDTHxHEIGHT [SEED]
// Serves this checkout from a disposable loopback server (no cache, service
// worker blocked). Prepared scene (labelled in the receipt): a new expedition
// through the real start screens; then, set by script, the evening at Haven,
// one adult given trust 40, a visit's knowledge of one neighbour, a wish to
// make Haven known (villager-goals build_standing), and the real
// stageLinkRaise. Everything after that is tapped: Haven's people, their
// card (the line), Talk (the idea heard, the link answers offered), End it,
// the card again (the line gone).
'use strict';
const fs = require('fs');
const path = require('path');
const http = require('http');
const { chromium } = require(process.env.PLAYWRIGHT || 'playwright');

const ROOT = path.resolve(__dirname, '..', '..', '..');
const OUT = path.resolve(process.argv[2] || '.');
const [W, H] = String(process.argv[3] || '390x844').split('x').map(Number);
const SEED = +(process.argv[4] || 6303);
fs.mkdirSync(OUT, { recursive: true });
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.png': 'image/png', '.svg': 'image/svg+xml', '.webmanifest': 'application/manifest+json', '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg', '.wav': 'audio/wav' };
const server = http.createServer((req, res) => {
  const p = path.join(ROOT, decodeURIComponent(req.url.split('?')[0]));
  if (!p.startsWith(ROOT)) { res.writeHead(403); return res.end(); }
  fs.readFile(p, (err, buf) => {
    if (err) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(p)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
    res.end(buf);
  });
});

const steps = [];
let shotN = 0;
server.listen(0, '127.0.0.1', async () => {
  const PORT = server.address().port;
  const browser = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {});
  let bad = 0;
  try {
    const ctx = await browser.newContext({ viewport: { width: W, height: H }, hasTouch: true, isMobile: true, deviceScaleFactor: 1, serviceWorkers: 'block' });
    await ctx.addInitScript(seed => { let s = seed >>> 0; Math.random = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }, SEED);
    const page = await ctx.newPage();
    const cdp = await ctx.newCDPSession(page);
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    const tag = `${W}x${H}`;
    const shot = async (name) => { const f = `${String(++shotN).padStart(2, '0')}-${name}-${tag}.png`; await page.screenshot({ path: path.join(OUT, f) }); return f; };
    const G = (fn, arg) => page.evaluate(fn, arg);
    const step = async (name, fn) => {
      try { const r = await fn(); steps.push(Object.assign({ step: name, ok: true }, r || {})); console.log('ok - ' + name); }
      catch (e) { bad++; const f = await shot('FAIL-' + name.replace(/\W+/g, '-').slice(0, 40)); steps.push({ step: name, ok: false, error: e.message, shot: f }); console.log('FAIL - ' + name + ' :: ' + e.message); }
    };
    const touches = [];
    async function touchTap(x, y) {
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
      await page.waitForTimeout(70);
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
      touches.push([Math.round(x), Math.round(y)]);
      await page.waitForTimeout(600);
    }
    // A visible control by its text, wholly inside the phone screen and not
    // covered (hit test at its centre); never scrolled to.
    // The Talk row is the button whose text starts with "Talk" (not the list's "Sit and talk").
    const talkRow = () => page.locator('button', { hasText: /^\s*Talk/ }).filter({ visible: true }).first();
    async function tap(text, sel) { return tapLoc(page.locator(sel || 'button', { hasText: text }).filter({ visible: true }).first(), text); }
    async function tapLoc(loc, text) {
      await loc.waitFor({ state: 'visible', timeout: 5000 });
      const box = await loc.boundingBox();
      if (!box || box.y < 0 || box.y + box.height > H + 1) throw Error(`"${text}" is not on the screen (y ${box && Math.round(box.y)})`);
      const x = box.x + box.width / 2, y = box.y + Math.min(box.height / 2, 20);
      const hit = await loc.evaluate((el, p) => { const t = document.elementFromPoint(p.x, p.y); return !!t && (t === el || el.contains(t)); }, { x, y });
      if (!hit) throw Error(`"${text}" is covered at its centre`);
      await touchTap(x, y);
      return box;
    }
    async function clearSheets() {
      for (let i = 0; i < 4; i++) {
        await page.waitForTimeout(400);
        const open = await G(() => { const r = document.getElementById('sheet-root'); return !!(r && r.offsetHeight > 50 && r.innerText.trim()); });
        if (!open) break;
        const b = page.locator('#sheet-root button, #sheet-root [role="button"]').filter({ visible: true }).first();
        const box = await b.boundingBox();
        if (!box) break;
        await touchTap(box.x + box.width / 2, Math.min(box.y + box.height / 2, H - 4));
      }
    }
    await page.goto(`http://127.0.0.1:${PORT}/index.html`);
    await page.waitForSelector('#b-new', { timeout: 90000 });
    await step('a new expedition through the start screens', async () => {
      await page.tap('#b-new'); await page.waitForTimeout(600);
      for (let i = 0; i < 14; i++) {
        if (await G(() => document.body.classList.contains('playloop'))) break;
        const picks = await page.$$('.itempick[aria-pressed="false"]');
        const go = await page.$('#b-go');
        if (picks.length && go && await go.isDisabled()) {
          for (let k = 0; k < 5; k++) { const c = page.locator('.itempick[aria-pressed="false"]').first(); await c.tap(); await page.waitForTimeout(200); if (!await page.$('#b-go') || !await page.locator('#b-go').isDisabled()) break; }
          continue;
        }
        await page.locator('button').filter({ visible: true }).first().tap(); await page.waitForTimeout(700);
      }
      if (!await G(() => document.body.classList.contains('playloop'))) throw Error('never reached the play loop');
      await page.waitForTimeout(1500);
      await clearSheets();
      return { shot: await shot('start') };
    });
    let who = null;
    await step('prepared: the evening at Haven, an adult with a link idea (the real stageLinkRaise)', async () => {
      who = await G(() => {
        const g = globalThis.Scattering.Game;
        if (g.state.journey) g.journeyEnd();
        g.dayPart = 2;
        const v = g.state.village, me = g.villagerId;
        const vid = v.roster.find(x => x !== me && g.npcAge(x) >= 18 && !(v.away || {})[x]);
        const ov = (g.state.otherVillages || []).find(o => o && o.id !== 'haven' && !(g.linkWith && g.linkWith(o.id)));
        v.trust = v.trust || {}; v.trust[vid] = 40;
        g.recordVillageLore(vid, ov.id, { how: 'visit' });
        const w = g.vgoalWeights; g.vgoalWeights = function (x) { return x === vid ? Object.assign({}, w.call(this, x), { build_standing: 2 }) : w.call(this, x); };
        const p = g.stageLinkRaise(vid, ov.id);
        g.vgoalWeights = w;
        globalThis.Scattering.ui.rerender();
        return { vid, name: g.displayName(vid), village: ov.name || ov.id, staged: !!p };
      });
      if (!who.staged) throw Error('the raise did not stage');
      return who;
    });
    await step("tap Haven's people: the list", async () => {
      for (let i = 0; i < 6 && await page.locator('.pl-ask').count(); i++) await tap('Not now');
      await tap("Haven's people");
      const n = await G(() => document.querySelectorAll('[data-plh-person]').length);
      if (!n) throw Error('no people listed');
      return { people: n, shot: await shot('people-list') };
    });
    await step('tap the person: their Talk row says they want a word', async () => {
      await tapLoc(page.locator(`[data-plh-person="${who.vid}"]`).filter({ visible: true }).first(), who.name);
      const row = talkRow();
      await row.waitFor({ state: 'visible', timeout: 5000 });
      const text = await row.innerText();
      if (!/want a word/.test(text)) throw Error('Talk row: ' + text.replace(/\s+/g, ' '));
      const box = await row.boundingBox();
      const fits = await G(() => ({ scrollH: document.documentElement.scrollHeight, innerH: window.innerHeight }));
      return { talkRow: text.replace(/\s+/g, ' ').trim(), rowBox: box, fits, shot: await shot('card-wants-a-word') };
    });
    await step('tap Talk: the idea is heard, the link answers are offered', async () => {
      await tapLoc(talkRow(), 'Talk');
      await page.waitForTimeout(500);
      const replies = await G(() => [...document.querySelectorAll('[data-plh-reply]')].map(b => b.dataset.plhReply + ': ' + b.innerText.split('\n')[0]));
      if (!replies.some(r => /^link:/.test(r))) throw Error('replies: ' + replies.join(' | '));
      const delivered = await G(v => { const t = ((globalThis.Scattering.Game.state.village || {}).talkRequests || {})[v]; return !t || !!t.delivered; }, who.vid);
      return { replies, delivered, shot: await shot('talk-link-idea') };
    });
    await step('tap End it: the card again, the line is gone', async () => {
      await tap('End it');
      const row = talkRow();
      await row.waitFor({ state: 'visible', timeout: 5000 });
      const text = (await row.innerText()).replace(/\s+/g, ' ').trim();
      if (/want a word/.test(text)) throw Error('still says it: ' + text);
      return { talkRow: text, shot: await shot('card-heard') };
    });
    fs.writeFileSync(path.join(OUT, `receipt-${tag}.json`), JSON.stringify({ viewport: tag, seed: SEED, prepared: 'new expedition; evening at Haven; one adult: trust 40, a visit\'s knowledge of one neighbour, build_standing 2, real stageLinkRaise', touches, steps, pageErrors: errors }, null, 1));
  } catch (e) { bad++; console.error(e); }
  await browser.close();
  server.close();
  process.exit(bad ? 1 : 0);
});
