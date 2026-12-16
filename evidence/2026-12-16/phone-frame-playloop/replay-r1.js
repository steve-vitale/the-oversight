#!/usr/bin/env node
// The standing phone-frame proof, in play-loop terms (ledger C16, 2026-12-16).
// The play loop replaced the old field screen on 2026-12-14; this recipe
// keeps the old recipe's strictness (evidence/2026-10-18/phone-frame-replay-r1.js)
// and walks the same kind of day through the play loop's own screens.
//
// It serves this checkout from a disposable loopback server (no cache, no
// service worker), opens a headless Chromium phone (390 wide, touch, coarse
// pointer, no hover) and plays with trusted touch only: CDP touch events at
// the centre of each control, refused when the control is off screen or
// covered (no automatic scrolling, no desktop clicks). Controls are found by
// role and data attributes, never by position.
//
// PREPARED SCENE (labelled; Game API, before any screen is read): a new
// village (the first generated survivor), the bearer departed, the map
// marked known so the dawn has routes, one worn accessory taken off with the
// game's own unequip (so the pack has something to Wear), and a monster set
// on the second stop of the first plan with two stops (the first stop
// cleared). Saved, then the page reloads and the run is entered by its
// Continue button. Math.random is seeded before any script loads (a
// deterministic world for the recipe; seed in the receipt). After that,
// everything is a tap: no gameplay helper calls, no grants.
//
// 16 stages: dawn map; dawn choice; travel; place action; pack open; pack
// worn (Wear and its effect); monster met in the place; zero moves one
// action; Wait resolved; edge escape; evening at Haven; conversation
// choices; paged choices (resource-neutral); real reply; night; Continue
// after reload (a fresh page, the saved dawn).
//
// Usage: node evidence/2026-12-16/phone-frame-playloop/replay-r1.js [outDir]
//   writes receipt-736-r1.json and receipt-844-r1.json (and one screenshot
//   per stage under PF_SHOTS, default outDir/shots: inspect them, keep a few), then:
//   node scripts/phone-frame-proof-update.js <outDir>/receipt-736-r1.json <outDir>/receipt-844-r1.json
// Needs playwright: PLAYWRIGHT=<path to the package> when it is not on the
// module path; CHROME=<chromium binary> when the package's own is absent.
// A failing run still writes its partial trace (receipt-<h>-r1.failed.json).
'use strict';
const path = require('path');
const fs = require('fs');
const http = require('http');
const ROOT = path.resolve(__dirname, '..', '..', '..');
const OUT = path.resolve(process.argv[2] || __dirname);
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
  const trace = [], taps = [];
  const responses = new Map(), pending = new Map(), bodyJobs = [], networkFailures = [];
  await c.send('Network.enable');
  c.on('Network.responseReceived', e => {
    const u = new URL(e.response.url);
    if (u.origin === base && e.response.status === 200 && !u.pathname.startsWith('/evidence/') &&
      (u.pathname === '/' || /\.(js|json|css|html)$/.test(u.pathname))) pending.set(e.requestId, u.pathname + u.search);
  });
  c.on('Network.loadingFinished', e => {
    const url = pending.get(e.requestId); if (!url) return;
    bodyJobs.push(c.send('Network.getResponseBody', { requestId: e.requestId }).then(body => responses.set(url, body)).catch(error => networkFailures.push({ url, error: error.message })));
  });
  await c.send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
  await page.addInitScript((seed) => {
    // Seeded before any game script loads (modules capture Math.random).
    let a = seed >>> 0;
    Math.random = function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
    window.fieldTouches = [];
    document.addEventListener('pointerdown', e => { if (e.pointerType === 'touch') window.fieldTouches.push({ trusted: e.isTrusted, x: e.clientX, y: e.clientY, control: (e.target.closest('button,[data-cx]') || {}).outerHTML?.slice(0, 90) || null }); }, true);
  }, SEED);
  const shots = process.env.PF_SHOTS || path.join(OUT, 'shots');
  fs.mkdirSync(shots, { recursive: true });

  async function tap(selector) {
    const el = page.locator(selector).first();
    const r = await el.boundingBox();
    if (!r || r.y < 0 || r.y + r.height > height || r.x < 0 || r.x + r.width > 390) throw Error('Offscreen or missing control ' + selector + ' ' + JSON.stringify(r));
    const hit = await el.evaluate(e => { const r = e.getBoundingClientRect(), at = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return at === e || e.contains(at); });
    if (!hit) throw Error('Covered control ' + selector);
    await c.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: r.x + r.width / 2, y: r.y + r.height / 2 }] });
    await c.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    taps.push(selector);
    await page.waitForTimeout(450);
  }
  // A list opened on purpose (the pack) scrolls inside itself: a slow touch
  // swipe, held still before release so it does not fling.
  async function swipe(selector, dy) {
    const r = await page.locator(selector).first().boundingBox();
    if (!r) throw Error('Missing list ' + selector);
    const x = r.x + r.width / 2, y0 = Math.min(r.y + r.height - 20, height - 20);
    await c.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y: y0 }] });
    for (let i = 1; i <= 8; i++) { await c.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x, y: y0 - dy * i / 8 }] }); await page.waitForTimeout(16); }
    await page.waitForTimeout(350);
    await c.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    taps.push('swipe ' + selector);
    await page.waitForTimeout(500);
  }
  async function frame(label, extra) {
    const r = await page.evaluate(({ label, extra }) => {
      const G = Scattering.Game, s = G.state.scholar, d = document;
      const pl = d.querySelector('.pl');
      const screen = (d.body.classList.contains('playloop') && pl) ? (['dawn', 'place', 'evening', 'night'].find(m => pl.classList.contains('pl-' + m)) || 'unknown')
        : d.querySelector('.field-layout') ? 'field' : 'unknown';
      const SEL = { dawn: ['.pl-map', '.pl-route', '.pl-foot'], place: ['.pl-art', '.pl-title', '.pl-choices'], evening: ['.pl-art', '.pl-title', '.pl-foot'], night: ['.pl-art', '.pl-title', '.pl-foot'], field: ['.detail', '.ord-narration', '.ord-controls', '.ord-lowermenu'] }[screen] || [];
      const rects = Object.fromEntries(SEL.map(q => { const e = d.querySelector(q); const b = e ? e.getBoundingClientRect() : { x: 0, y: 0, width: 0, height: 0, bottom: 0 }; return [q, { x: b.x, y: b.y, width: b.width, height: b.height, bottom: b.bottom }]; }));
      const f = G.tbfight, p = f && f.fighters.find(x => x.key === 'p');
      const slot = d.querySelector('#inlineslot .inlinecard');
      const msgEl = screen === 'field' ? d.querySelector('.ord-narration') : (d.querySelector('.pl .pl-line') || d.querySelector('.pl .pl-route') || d.querySelector('.pl .pl-title'));
      const ctrl = screen === 'field' ? [...d.querySelectorAll('.phone-primary-actions button')] : [...d.querySelectorAll('.pl button')];
      const sd = (() => { try { return G.standoffRead ? G.standoffRead() : null; } catch (e) { return null; } })();
      const threat = d.querySelector('.pl-threat');
      const eq = s.equipped || {};
      const toast = d.querySelector('#toast');
      return Object.assign({
        label, screen,
        field: screen !== 'field' ? null : f && !f.over ? 'fight' : d.querySelector('#dlg-end') ? 'chat' : slot ? 'sheet' : 'board',
        viewport: [innerWidth, innerHeight], scroll: [scrollX, scrollY, d.documentElement.scrollHeight], rects,
        bearer: G.villagerId, day: s.day, part: G.dayPart || 0, home: !!(G.journeyAtHome && G.journeyAtHome()),
        hp: s.health, kcal: s.kcal, ticks: s.dayTicks, pos: [G.map.px, G.map.py],
        fight: !!(f && !f.over), player: p ? { x: p.mx, y: p.my, moves: p.moveLeft, acted: !!p.acted } : null,
        sheet: slot ? slot.innerText.trim().split('\n')[0].slice(0, 60) : null,
        worn: Object.keys(eq).filter(k => eq[k]).sort().map(k => k + ':' + (eq[k].itemId || eq[k].id)),
        threat: threat ? threat.innerText.replace(/\s+/g, ' ').trim() : null,
        standoff: sd ? { aware: sd.aware, shown: !!sd.shown, dist: sd.dist } : null,
        message: msgEl ? msgEl.innerText : '',
        controls: ctrl.filter(b => b.offsetParent).map(b => ({ id: b.id || null, data: Object.entries(b.dataset).map(([k, v]) => k + '=' + v).join(','), text: b.innerText.replace(/\s+/g, ' ').trim().slice(0, 80), disabled: b.disabled })),
        floating: [d.querySelectorAll('.toast-layer .toast').length, d.querySelectorAll('.speech-bubble').length, !!(toast && !toast.classList.contains('hidden'))],
        phone: { touch: navigator.maxTouchPoints, coarse: matchMedia('(pointer: coarse)').matches, hover: matchMedia('(hover: hover)').matches, dpr: devicePixelRatio },
        touches: (window.fieldTouches || []).slice(),
      }, extra || {});
    }, { label, extra });
    trace.push(r);
    await page.screenshot({ path: path.join(shots, String(trace.length).padStart(2, '0') + '-' + label.replace(/\W+/g, '-') + '-' + height + '.png') });
    if (r.scroll[0] || r.scroll[1] || r.scroll[2] > height + 1) throw Error('Page scrolling at ' + label);
    if (Object.values(r.rects).some(b => b.y < 0 || b.bottom > height + 1 || b.width <= 0 || b.height <= 0)) throw Error('Frame out of viewport at ' + label + ' ' + JSON.stringify(r.rects));
    return r;
  }
  async function answerSheets() {
    for (let i = 0; i < 4; i++) {
      const open = await page.evaluate(() => [...document.querySelectorAll('[data-sheetbtn]')].some(b => b.offsetParent));
      if (!open) return;
      await tap('[data-sheetbtn]');
      await page.waitForTimeout(400);
    }
  }
  const fightState = () => page.evaluate(() => { const G = Scattering.Game, f = G.tbfight; if (!f || f.over) return { over: true }; const p = G.tbFighter('p'); return { over: false, mine: G.tbIsPlayerTurn() && !!p && p.moveLeft > 0, moves: p ? p.moveLeft : 0 }; });
  async function untilMyTurn() {
    for (let t = 0; t < 60; t++) { const s = await fightState(); if (s.over || s.mine) return s; await page.waitForTimeout(250); }
    throw Error('The enemy turn never handed back');
  }
  // A lit square (the play loop marks only squares the move will reach),
  // read from the board: the one that spends exactly the moves left, an
  // edge first; with keep > 0, an edge square that leaves that many.
  const pickSquare = (keep) => page.evaluate((keep) => {
    const G = Scattering.Game, p = G.tbFighter('p'), gm = G.tbGridMax();
    const cells = [...document.querySelectorAll('body.pl-fight .field-layout .detail .cell.pl-reach[data-cx]')].map(el => {
      const cx = +el.dataset.cx, cy = +el.dataset.cy, path = G.findPath(p.mx, p.my, cx, cy) || [];
      return { cx, cy, cost: path.reduce((s, [tx, ty]) => s + G.tbTerrainCost(tx, ty), 0), edge: cx === 0 || cy === 0 || cx === gm || cy === gm };
    }).filter(q => keep ? (q.edge && q.cost <= p.moveLeft - keep) : true);
    cells.sort((a, b) => keep ? (b.cost - a.cost) : ((b.cost === p.moveLeft) - (a.cost === p.moveLeft) || b.edge - a.edge || b.cost - a.cost));
    return cells[0] || null;
  }, keep || 0);
  const cellSel = q => 'body.pl-fight .field-layout .detail .cell[data-cx="' + q.cx + '"][data-cy="' + q.cy + '"]';

  let prep = null, failure = null;
  try {
    await page.goto(base + '/');
    await page.waitForFunction(() => globalThis.Scattering && Scattering.Game && Scattering.Game.data && Scattering.Game.data.monsters, null, { timeout: 60000 });
    // ---- PREPARED SCENE (Game API, labelled) ----
    prep = await page.evaluate(() => {
      const G = Scattering.Game;
      localStorage.setItem('oversight.playloop', 'on');
      G.genRoster('Columbus, Ohio');
      G.newGame('Columbus, Ohio', null, G.generatedRoster[0].id);
      G.depart();
      for (let y = 0; y < G.map.tiles.length; y++) for (let x = 0; x < G.map.tiles[0].length; x++) G.markSeen(x, y, 'shared', 'prepared');
      let pick = null;
      for (const k of G.journeyKinds()) k.plans.forEach((p, i) => { if (!pick && k.id !== 'visit' && p.path.length >= 2) pick = { kind: k.id, plan: i, path: p.path.map(q => ({ x: q.x, y: q.y })) }; });
      if (!pick) throw Error('No two-stop plan on this map');
      const [a, b] = pick.path;
      G.state.worldMonsters = G.worldMonsters().filter(m => !((m.tx === a.x && m.ty === a.y) || (m.tx === b.x && m.ty === b.y)));
      const mon = G.spawnWorldMonster({ id: 'gallowdeer' }, b.x, b.y, { mx: 4, my: 1 });
      const off = Object.keys(G.state.scholar.equipped || {}).filter(k => /^acc/.test(k) && G.state.scholar.equipped[k]).pop();
      if (off) G.unequip(off);
      G.save();
      return { pick, monster: { id: mon.id, tx: mon.tx, ty: mon.ty, mx: mon.mx, my: mon.my }, unequipped: off || null, key: G.state.runKey, bearer: G.villagerId };
    });
    await page.reload();
    await page.waitForFunction(() => document.querySelector('[data-load]'), null, { timeout: 60000 });
    await tap('button[data-load="' + prep.key + '"]');
    await page.waitForTimeout(1200);
    await answerSheets();

    // ---- the dawn ----
    const dawn = await frame('dawn map', { kinds: await page.locator('[data-pl-kind]').count() });
    await tap('[data-pl-kind="' + prep.pick.kind + '"]');
    for (let i = 0; i < prep.pick.plan; i++) await tap('[data-pl="other"]');
    await frame('dawn choice', { picked: await page.evaluate(() => { const b = document.querySelector('[data-pl-kind].on'); return b ? b.dataset.plKind : null; }) });

    // ---- travel, the place and its action ----
    await tap('[data-pl="setout"]'); await page.waitForTimeout(600);
    await frame('travel');
    await tap('.pl-choices [data-pl-act]'); await page.waitForTimeout(600);
    await frame('place action');

    // ---- the pack: Wear and its effect ----
    await tap('[data-pl="menu"]');
    await tap('[data-pl-menu="pack"]'); await page.waitForTimeout(500);
    await frame('pack open');
    const wear = '#inlineslot [data-wear-acc], #inlineslot [data-equip-a]';
    for (let i = 0; i < 6; i++) {
      const box = await page.locator(wear).first().boundingBox();
      if (!box) throw Error('Nothing to Wear in the pack');
      const inView = await page.locator(wear).first().evaluate(e => { const r = e.getBoundingClientRect(), at = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return r.y >= 0 && r.bottom <= innerHeight && (at === e || e.contains(at)); });
      if (inView) break;
      await swipe('#inlineslot', 150);
    }
    await tap(wear); await page.waitForTimeout(400);
    await frame('pack worn');
    await tap('#inlineslot [data-x]'); await page.waitForTimeout(400);

    // ---- a monster met in the place ----
    await tap('[data-pl="next"]'); await page.waitForTimeout(700);
    const met = await frame('monster met', { sdChoices: await page.locator('.pl-choices [data-pl-sd]').count() });
    if (!met.threat) throw Error('No monster drawn in the place');

    // ---- the fight from where you stood: zero moves, Wait, the edge ----
    await tap('.pl-choices [data-pl-sd="strike"]'); await page.waitForTimeout(900);
    let fs0 = await untilMyTurn();
    if (fs0.over) throw Error('The fight ended before a turn');
    const turnStart = fs0.moves;
    for (let i = 0; i < 4; i++) {
      const q = await pickSquare(0);
      if (!q) break;
      await tap(cellSel(q)); await page.waitForTimeout(300);
      if (!(await fightState()).moves) break;
    }
    const zero = await frame('zero moves one action', { turnStart });
    if (!zero.fight || zero.player.moves !== 0 || zero.player.acted) throw Error('Did not reach the zero-move, one-action turn');
    await tap('#c-wait');
    fs0 = await untilMyTurn();
    if (fs0.over) throw Error('The fight ended during Wait');
    await frame('Wait resolved');
    if (!(await page.locator('.pl-run button').count())) {
      const q = await pickSquare(1);
      if (!q) throw Error('No edge in reach');
      await tap(cellSel(q)); await page.waitForTimeout(300);
    }
    await tap('.pl-run button'); await page.waitForTimeout(900);
    await frame('edge escape');

    // ---- home: the evening at Haven ----
    for (let i = 0; i < 6 && !(await page.evaluate(() => Scattering.Game.journeyAtHome())); i++) {
      await tap('[data-pl="home"]'); await page.waitForTimeout(700);
    }
    await frame('evening at Haven');

    // ---- a real conversation: everyone at Haven, by the classic field ----
    // Walk (d-pad taps) to the nearest person on your side of the door; with
    // nobody out here, to the lodge and in. Steering reads the board only.
    await tap('[data-pl="classic"]'); await page.waitForTimeout(700);
    let talked = false;
    for (let i = 0; i < 24 && !talked; i++) {
      const st = await page.evaluate(() => {
        const G = Scattering.Game, s = G.state.scholar, pos = G.state.village.positions || {};
        const near = (list) => { let best = null; for (const q of list) { const d = Math.max(Math.abs(q.x - s.mx), Math.abs(q.y - s.my)); if (!best || d < best.d) best = Object.assign({ d }, q); } return best; };
        const person = near(Object.keys(pos).map(id => ({ x: pos[id].mx, y: pos[id].my })));
        const ctx = [...document.querySelectorAll('.phone-primary-actions [data-ctx]')].filter(b => !b.disabled);
        const talk = ctx.find(b => /^Talk\b/.test(b.innerText.trim()));
        const inside = ctx.find(b => /^Go inside\b/.test(b.innerText.trim()));
        let lodge = null;
        if (!person) { const d = G.genDetail(G.map.px, G.map.py), cells = []; for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) if (d[y] && d[y][x] === 'lodge') cells.push({ x, y }); lodge = near(cells); }
        return { me: [s.mx, s.my], person, lodge, talk: talk ? talk.dataset.ctx : null, inside: inside ? inside.dataset.ctx : null };
      });
      if (st.talk != null) { await tap('.phone-primary-actions [data-ctx="' + st.talk + '"]'); talked = true; break; }
      if (!st.person && st.inside != null) { await tap('.phone-primary-actions [data-ctx="' + st.inside + '"]'); await page.waitForTimeout(500); continue; }
      const to = st.person || st.lodge;
      if (!to) throw Error('Nobody at Haven to talk to, and no way in');
      await tap('button[data-dx="' + Math.sign(to.x - st.me[0]) + '"][data-dy="' + Math.sign(to.y - st.me[1]) + '"]');
    }
    if (!talked) throw Error('Never close enough to talk');
    await page.waitForTimeout(400);
    if (await page.locator('.phone-primary-actions [data-tidx="0"]').count()) await tap('.phone-primary-actions [data-tidx="0"]');
    await tap('.phone-primary-actions [data-act="talk"]'); await page.waitForTimeout(1200);
    for (let n = 0; n < 8 && await page.locator('.phone-primary-actions #dlg-next').count(); n++) { await tap('.phone-primary-actions #dlg-next'); await page.waitForTimeout(300); }
    const conversation = await frame('conversation choices');
    const pager = page.locator('[data-reply-page]');
    const label = await pager.count() ? await pager.textContent() : '';
    const pages = Number((label.match(/\/\s*(\d+)/) || [])[1] || 1);
    const choices = [];
    for (let n = 0; n < pages; n++) { choices.push(await page.locator('.phone-primary-actions').innerText()); if (await pager.count()) await tap('[data-reply-page]'); }
    const paged = await frame('paged choices', { pages, pageTaps: pages, choices });
    if (paged.kcal !== conversation.kcal || paged.ticks !== conversation.ticks || paged.message !== conversation.message || JSON.stringify(paged.controls) !== JSON.stringify(conversation.controls)) throw Error('Browsing replies changed the conversation');
    await tap('.phone-primary-actions [data-cid]'); await page.waitForTimeout(1400);
    await frame('real reply');
    for (let n = 0; n < 8 && await page.locator('.phone-primary-actions #dlg-next').count(); n++) { await tap('.phone-primary-actions #dlg-next'); await page.waitForTimeout(300); }
    if (await page.locator('#dlg-end').count()) await tap('#dlg-end');
    await page.waitForTimeout(500);
    await tap('#pl-return'); await page.waitForTimeout(500);

    // ---- the night, then Continue after a reload ----
    await tap('[data-pl="fire"]'); await page.waitForTimeout(600);
    await frame('night');
    await tap('[data-pl="sleep"]'); await page.waitForTimeout(2500);
    const saved = await page.evaluate(() => { const G = Scattering.Game, raw = localStorage.getItem(G.state.runKey), d = raw ? JSON.parse(raw) : null; window.__phoneProofToken = 'before-reload'; return d && d.scholar ? { day: d.scholar.day, kcal: d.scholar.kcal, ticks: d.scholar.dayTicks, bearer: d.villagerId || null } : null; });
    if (!saved) throw Error('Nothing was saved after the night');
    await page.reload();
    await page.waitForFunction(() => document.querySelector('[data-load]'), null, { timeout: 60000 });
    await tap('button[data-load="' + prep.key + '"]'); await page.waitForTimeout(1500);
    await frame('Continue after reload', { saved, fresh: await page.evaluate(() => window.__phoneProofToken === undefined) });
  } catch (e) {
    failure = e.message;
  }
  const networkInputs = {};
  await Promise.all(bodyJobs);
  for (const [url, response] of responses) {
    networkInputs[url] = { normalizedSha256: await page.evaluate(async ({ body, base64Encoded }) => {
      const text = (base64Encoded ? new TextDecoder().decode(Uint8Array.from(atob(body), c => c.charCodeAt(0))) : body).replace(/\r\n/g, '\n');
      return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)))).map(b => b.toString(16).padStart(2, '0')).join('');
    }, response) };
  }
  await ctx.close();
  return {
    fixture: 'Play-loop phone frame (ledger C16). PREPARED SCENE, labelled: new village, map marked known, one accessory taken off with unequip, a monster set on the second stop of the first two-stop plan; saved and entered by Continue. Math.random seeded before load. After that trusted touch only (taps; one slow swipe inside the opened pack list); no gameplay helper calls or grants.',
    recipe: 'evidence/2026-12-16/phone-frame-playloop/replay-r1.js', seed: SEED, height, prepared: prep,
    taps, trace, networkInputs, networkFailures, pageErrors: errors, failure,
  };
}

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const srv = await serve();
  const base = `http://127.0.0.1:${srv.address().port}`;
  const browser = await chromium.launch(Object.assign({ headless: true }, process.env.CHROME ? { executablePath: process.env.CHROME } : {}));
  let bad = 0;
  try {
    for (const h of [736, 844]) {
      const r = await run(browser, base, h);
      const file = path.join(OUT, `receipt-${h}-r1${r.failure ? '.failed' : ''}.json`);
      fs.writeFileSync(file, JSON.stringify(r, null, 1) + '\n');
      console.log(`${h}: ${r.failure ? 'FAILED at stage ' + (r.trace.length + 1) + ': ' + r.failure : r.trace.length + ' stages'} -> ${path.relative(ROOT, file).replace(/\\/g, '/')}`);
      if (r.failure) bad++;
    }
  } finally {
    await browser.close();
    srv.close();
  }
  process.exitCode = bad ? 1 : 0;
})().catch(e => { console.error(e); process.exitCode = 1; });
