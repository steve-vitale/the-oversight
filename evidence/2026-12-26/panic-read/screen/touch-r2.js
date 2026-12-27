#!/usr/bin/env node
// Panic read, trusted-touch receipt (agent tool, 2026-12-26; r2 2026-12-27:
// after closing in it strikes if in reach, and ends a turn that has no steps
// left, since a broken person beside you may now run rather than kneel).
// Serves this checkout from a disposable loopback server (no cache, no
// service worker) and opens a headless Chromium phone (390 wide, touch).
// Every game input after the prepared scene is page.touchscreen.tap at the
// centre of the control, refused when the control is off screen or covered.
//
// PREPARED SCENE (labelled; Game API): Math.random seeded before load; a new
// village (first generated survivor), the bearer departed, play loop on,
// saved; reload and Continue by touch; the dawn's first plan set out by
// touch. Then the bearer moved to map tile (2,2), away from Haven's sector,
// and startBetrayalCombat(vid,
// {aggressor:'npc'}) for the first roster villager, the hostile set to
// hp 35 of 100 with _hpPrev 35 (no fresh hit shock), _begged/_talked true,
// fear 0 (same scene as the Browser pane receipt).
// Then by touch: Hold still once, then Strike (moving in first when needed)
// until the fight ends or 14 turns pass. Each turn records the card's
// bearing line, the foe chip, health bars, the hostile's state and the
// turn's said lines.
// Usage: PLAYWRIGHT=<pkg> CHROME=<binary> node touch-r1.js <outDir>
'use strict';
const path = require('path'), fs = require('fs'), http = require('http');
const ROOT = path.resolve(__dirname, '..', '..', '..', '..');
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
  const errors = [], trace = [], taps = [], bodies = {};
  page.on('pageerror', e => errors.push(String(e && e.message || e)));
  page.on('response', async r => { const u = new URL(r.url()); if (/^\/src\/js\/(party|fightChoices|playloop-fight)\.js$/.test(u.pathname)) { try { bodies[u.pathname] = (await r.text()); } catch (e) { errors.push('body ' + u.pathname + ' ' + e.message); } } });
  await page.addInitScript((seed) => {
    let a = seed >>> 0;
    Math.random = function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
    window.fieldTouches = [];
    document.addEventListener('pointerdown', e => { window.fieldTouches.push({ type: e.pointerType, trusted: e.isTrusted, x: Math.round(e.clientX), y: Math.round(e.clientY), control: (e.target.closest('button') || {}).dataset ? JSON.stringify(e.target.closest('button').dataset) : null }); }, true);
  }, SEED);
  fs.mkdirSync(OUT, { recursive: true });
  async function tap(selector) {
    const el = page.locator(selector).first();
    const r = await el.boundingBox();
    if (!r || r.y < 0 || r.y + r.height > height || r.x < 0 || r.x + r.width > 390) throw Error('Offscreen or missing control ' + selector + ' ' + JSON.stringify(r));
    const hit = await el.evaluate(e => { const r = e.getBoundingClientRect(), at = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return at === e || e.contains(at); });
    if (!hit) throw Error('Covered control ' + selector);
    await page.touchscreen.tap(r.x + r.width / 2, r.y + r.height / 2);
    taps.push(selector);
    await page.waitForTimeout(500);
  }
  async function shot(label) {
    const r = await page.evaluate((label) => {
      const G = Scattering.Game, d = document, f = G.tbfight;
      const h = f && f.fighters.find(x => x.kind === 'hostile');
      const p = f && f.fighters.find(x => x.key === 'p');
      const line = d.querySelector('.pl .pl-line');
      return {
        label, viewport: [innerWidth, innerHeight], scroll: [scrollX, scrollY, d.documentElement.scrollHeight],
        inPlace: d.body.classList.contains('playloop') && !!d.querySelector('.pl-fc'),
        line: line ? line.innerText : null,
        chips: [...d.querySelectorAll('.pl-threat, .pl-fc-foe, [class*="pl-fc-chip"]')].map(e => e.innerText.replace(/\s+/g, ' ').trim()).slice(0, 4),
        bars: d.querySelectorAll('.pl-fc-bar').length,
        message: [...d.querySelectorAll('.pl em, .pl .pl-said, .pl .pl-sub')].map(e => e.innerText.trim()).filter(Boolean).slice(0, 3),
        controls: [...d.querySelectorAll('.pl button')].filter(b => b.offsetParent).map(b => (b.dataset.plFc || b.dataset.pl || '') + ' | ' + b.innerText.replace(/\s+/g, ' ').trim().slice(0, 50)),
        fight: f ? { over: !!f.over, round: f.round || null } : null,
        hostile: h ? { hp: h.hp, maxHp: h.maxHp, yielded: !!h._yielded, froze: !!h._froze, fled: !!h.fled || !!h._fled, enraged: !!h.enraged, bearing: G.tbPanicBearing ? G.tbPanicBearing(h) : null, dist: p ? Math.abs(h.mx - p.mx) + Math.abs(h.my - p.my) : null } : null,
        player: { health: G.state.scholar.health, fled: !!(p && p.fled) },
        touches: (window.fieldTouches || []).slice(-3),
      };
    }, label);
    trace.push(r);
    await page.screenshot({ path: path.join(OUT, String(trace.length).padStart(2, '0') + '-' + label.replace(/\W+/g, '-') + '-' + height + '.png') });
    return r;
  }
  const fs1 = () => page.evaluate(() => { const G = Scattering.Game, f = G.tbfight; if (!f || f.over) return { over: true }; const p = G.tbFighter('p'); return { over: false, mine: G.tbIsPlayerTurn() && !!p && p.moveLeft > 0 }; });
  async function untilMyTurn() { for (let t = 0; t < 80; t++) { const s = await fs1(); if (s.over || s.mine) return s; await page.waitForTimeout(250); } throw Error('The enemy turn never handed back'); }
  async function answerSheets() { for (let i = 0; i < 4; i++) { const open = await page.evaluate(() => [...document.querySelectorAll('[data-sheetbtn]')].some(b => b.offsetParent)); if (!open) return; await tap('[data-sheetbtn]'); } }

  let prep = null, failure = null, said = [];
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
    // ---- PREPARED: the betrayal at this stop ----
    prep = await page.evaluate(() => {
      const G = Scattering.Game, v = G.state.village;
      if (G.journeyAtHome && G.journeyAtHome()) throw Error('Still at Haven');
      // Haven's sector counts as Haven for the fight screen (playerAtHaven):
      // move the bearer to tile (2,2), as in the pane receipt.
      G.map.px = 2; G.map.py = 2;
      if (G.playerAtHaven && G.playerAtHaven()) throw Error('Tile (2,2) reads as Haven');
      const vid = (v.roster || []).find(id => id !== G.villagerId);
      G.startBetrayalCombat(vid, { aggressor: 'npc' });
      const f = G.tbfight, h = f && f.fighters.find(x => x.kind === 'hostile');
      if (!h) throw Error('No hostile fighter');
      h.maxHp = h.maxHp || 100; h.hp = 35; h._hpPrev = 35; h._begged = true; h._talked = true;
      const n = G.npcNeeds ? G.npcNeeds(vid) : null; if (n) n.fear = 0;
      if (Scattering.App && Scattering.App.render) Scattering.App.render();
      return { vid, temper: G.npcTemper ? G.npcTemper(vid) : null, pos: [G.map.px, G.map.py], home: !!(G.journeyAtHome && G.journeyAtHome()), inPlace: G.fightInPlace ? G.fightInPlace() : null, hostile: { key: h.key, hp: h.hp, maxHp: h.maxHp } };
    });
    await page.waitForTimeout(800);
    await untilMyTurn();
    await page.evaluate(() => { const G = Scattering.Game, o = G.say; window.__said = []; G.say = function (t) { window.__said.push(String(t)); return o.apply(this, arguments); }; });
    await shot('prepared card');
    // ---- Hold still ----
    await tap('[data-pl-fc="end:hold"]');
    let st = await untilMyTurn();
    said.push(await page.evaluate(() => window.__said.splice(0)));
    await shot('after hold still');
    // ---- Strike until the fight ends ----
    for (let turn = 0; turn < 14 && !st.over; turn++) {
      const strike = await page.evaluate(() => { const b = [...document.querySelectorAll('[data-pl-fc^="act:strike:"]')].find(e => !e.disabled && e.offsetParent); return b ? b.dataset.plFc : null; });
      if (strike) await tap('[data-pl-fc="' + strike + '"]');
      else {
        const mv = await page.evaluate(() => { const b = [...document.querySelectorAll('[data-pl-fc^="move:"]')].filter(e => !e.disabled && e.offsetParent && /closer|close|in\b|toward/i.test(e.innerText)); return b[0] ? b[0].dataset.plFc : null; });
        if (mv) await tap('[data-pl-fc="' + mv + '"]'); else await tap('[data-pl-fc="end:hold"]');
        // r2: closing in can spend the steps; then strike if the blow is now in reach.
        if (mv) { const s2 = await page.evaluate(() => { const b = [...document.querySelectorAll('[data-pl-fc^="act:strike:"]')].find(e => !e.disabled && e.offsetParent); return b ? b.dataset.plFc : null; }); if (s2) await tap('[data-pl-fc="' + s2 + '"]'); }
      }
      // spend what is left of the turn: end it with whichever end control is shown
      const left = await page.evaluate(() => { const G = Scattering.Game, f = G.tbfight; return !!(f && !f.over && G.tbIsPlayerTurn()); }); // r2: end the turn even with no steps left
      if (left) {
        const end = await page.evaluate(() => { const b = [...document.querySelectorAll('[data-pl-fc^="end:"]')].find(e => !e.disabled && e.offsetParent); return b ? b.dataset.plFc : null; });
        if (end) await tap('[data-pl-fc="' + end + '"]');
      }
      st = await untilMyTurn();
      said.push(await page.evaluate(() => window.__said.splice(0)));
      await shot('turn ' + (turn + 1));
    }
    if (!st.over) failure = 'fight not over after 14 turns';
  } catch (e) { failure = String(e && e.stack || e); try { await shot('failure'); } catch (e2) { errors.push('failure shot ' + e2.message); } }
  const crypto = require('crypto');
  const hashes = Object.fromEntries(Object.entries(bodies).map(([k, b]) => [k, crypto.createHash('sha256').update(b.replace(/\r/g, '')).digest('hex')]));
  const disk = Object.fromEntries(Object.keys(bodies).map(k => [k, crypto.createHash('sha256').update(fs.readFileSync(path.join(ROOT, k), 'utf8').replace(/\r/g, '')).digest('hex')]));
  const out = { height, seed: SEED, prep, failure, errors, taps, said, trace, served: hashes, disk, servedMatchesDisk: Object.keys(disk).length === 3 && Object.keys(disk).every(k => disk[k] === hashes[k]), allTouchesTrusted: trace.every(t => t.touches.every(x => x.type === 'touch' && x.trusted)) };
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
      const last = r.trace[r.trace.length - 1] || {};
      console.log(h, 'failure:', r.failure ? r.failure.split('\n')[0] : null, 'turns:', r.trace.length, 'end hostile:', JSON.stringify(last.hostile), 'player:', JSON.stringify(last.player), 'served=disk:', r.servedMatchesDisk, 'trusted:', r.allTouchesTrusted, 'errors:', r.errors.length);
    }
  } finally { await browser.close(); srv.close(); }
})().catch(e => { console.error(e); process.exit(1); });
