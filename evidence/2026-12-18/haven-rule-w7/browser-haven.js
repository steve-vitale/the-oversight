// Round 7 browser pilot (2026-12-18): a Haven fight you can leave, and the
// combat Actions list / message card after Loom, on a phone.
// Trusted touch only: CDP Input.dispatchTouchEvent at the control's centre,
// refused when the control is out of view or covered (never auto-scrolled).
// PREPARED SCENE (labelled; Game API, before the screen is read):
//   - Math.random seeded (SEED, default 7) before the game loads;
//   - a new village, the map known, play loop on, the run saved and entered
//     by its Continue button;
//   - scene H: the bearer on the Haven tile, everyone at home well, a boar
//     ('bulldozer', tired: it has run this bearer down once) spawned on the
//     Haven tile and met with the game's own startCombat; once it is your
//     turn the bearer stands in the grid's south-west corner so the grid
//     offers its "Run for it" edges. The pilot reads what the Run button
//     says, taps it, and reads what happened at the door;
//   - scene L: the bearer given fear_aura in chooseAbility's shape, a
//     hushwolf fight started with startCombat; the pilot opens Actions,
//     counts the Loom buttons and reads their label, taps Loom, and reads
//     the message card.
// Usage: node browser-haven.js <outDir>  (env SEED, PLAYWRIGHT, CHROME)
// A failing run still writes its receipt with the failure.
'use strict';
const path = require('path');
const fs = require('fs');
const http = require('http');
const ROOT = path.join(__dirname, '..', '..', '..');
const { chromium } = require(process.env.PLAYWRIGHT || 'playwright');
const OUT = path.resolve(process.argv[2] || path.join(__dirname, 'browser'));
const SEED = Number(process.env.SEED || 7);
fs.mkdirSync(OUT, { recursive: true });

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

async function run(browser, base, w, h) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, serviceWorkers: 'block' });
  await ctx.addInitScript((seed) => {
    let a = seed >>> 0;
    Math.random = function () { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    window.fieldTouches = [];
    document.addEventListener('pointerdown', e => { if (e.pointerType === 'touch') window.fieldTouches.push({ trusted: e.isTrusted, control: (e.target.closest('button') || {}).innerText?.slice(0, 60) || null }); }, true);
  }, SEED);
  const page = await ctx.newPage();
  const log = [], errors = [];
  page.on('pageerror', e => errors.push(String(e && e.message || e)));
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  const cdp = await ctx.newCDPSession(page);
  const shot = async (name) => { const f = path.join(OUT, `${name}-${h}.png`); await page.screenshot({ path: f }); log.push({ shot: path.basename(f) }); };
  const tap = async (sel, text) => {
    const box = await page.evaluate(([sel, text]) => {
      const el = [...document.querySelectorAll(sel)].find(e => e.offsetParent && (!text || e.innerText.includes(text)));
      if (!el) return null;
      const r = el.getBoundingClientRect();
      const at = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2);
      return { x: r.x + r.width / 2, y: r.y + r.height / 2, inView: r.top >= 0 && r.bottom <= innerHeight, covered: !(at === el || el.contains(at)), label: el.innerText.replace(/\s+/g, ' ').slice(0, 120) };
    }, [sel, text || null]);
    if (!box) { log.push({ tap: sel + ' ' + (text || ''), missing: true }); return false; }
    if (!box.inView || box.covered) { log.push({ tap: box.label, outOfView: !box.inView, covered: box.covered }); return false; }
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: box.x, y: box.y }] });
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await page.waitForTimeout(500);
    log.push({ tap: box.label });
    return true;
  };
  // A trusted swipe inside the list that holds the control, until the
  // control's centre is uncovered (an opened Actions list scrolls; a player
  // swipes it). Never scrollIntoView.
  const swipeTo = async (sel) => {
    for (let i = 0; i < 6; i++) {
      const st = await page.evaluate((sel) => {
        const el = [...document.querySelectorAll(sel)].find(e => e.offsetParent);
        if (!el) return null;
        let box = el.parentElement;
        while (box && !(box.scrollHeight > box.clientHeight + 2 && /auto|scroll/.test(getComputedStyle(box).overflowY))) box = box.parentElement;
        const r = el.getBoundingClientRect();
        const at = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2);
        const clear = r.top >= 0 && r.bottom <= innerHeight && (at === el || el.contains(at));
        if (!box) return { clear, box: null };
        const b = box.getBoundingClientRect();
        return { clear, box: { x: b.x + b.width / 2, top: b.top, bottom: b.bottom } };
      }, sel);
      if (!st) return false;
      if (st.clear) return true;
      if (!st.box) return false;
      const y0 = Math.min(st.box.bottom - 20, st.box.top + (st.box.bottom - st.box.top) * 0.75), y1 = Math.max(st.box.top + 20, y0 - 160);
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: st.box.x, y: y0 }] });
      for (let k = 1; k <= 8; k++) { await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: st.box.x, y: y0 + (y1 - y0) * k / 8 }] }); await page.waitForTimeout(16); }
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
      await page.waitForTimeout(400);
      log.push({ swipe: sel, from: Math.round(y0), to: Math.round(y1) });
    }
    return false;
  };
  const screen = () => page.evaluate(() => {
    const G = Scattering.Game;
    const vis = (b) => { const r = b.getBoundingClientRect(); return { t: b.innerText.replace(/\s+/g, ' ').trim().slice(0, 200), inView: r.top >= 0 && r.bottom <= innerHeight, top: Math.round(r.top), h: Math.round(r.height), disabled: !!b.disabled }; };
    const v = G.state.village || {};
    return {
      at: [G.map.px, G.map.py], haven: [v.px ?? 4, v.py ?? 4], atHaven: G.playerAtHaven ? G.playerAtHaven() : null,
      hp: G.state.scholar.health, combat: !!(G.inCombat && G.inCombat()), mine: !!(G.tbfight && !G.tbfight.over && G.tbIsPlayerTurn && G.tbIsPlayerTurn()),
      body: document.body.className,
      narr: ((document.querySelector('.narr-box') || {}).innerText || '').replace(/\s+/g, ' ').slice(0, 400),
      card: ((document.querySelector('.pl-line') || {}).innerText || '').replace(/\s+/g, ' ').slice(0, 400),
      run: [...document.querySelectorAll('.pl-run button')].filter(b => b.offsetParent).map(vis),
      loom: [...document.querySelectorAll('button')].filter(b => b.offsetParent && /loom/i.test(b.innerText)).map(vis),
      log: (G.log || []).slice(-8).map(x => String(x.text || x.msg || x).slice(0, 220)),
      atDoor: G.worldMonsters().filter(m => m.tx === (v.px ?? 4) && m.ty === (v.py ?? 4)).map(m => ({ id: m.id, hp: m.hp, lingering: !!m.lingering })),
      homeHealth: Object.assign({}, v.health || {}),
      scrollH: document.documentElement.scrollHeight, innerH: innerHeight,
    };
  });
  const waitMine = async () => { try { await page.waitForFunction(() => { const G = Scattering.Game; return !G.tbfight || G.tbfight.over || G.tbIsPlayerTurn(); }, null, { timeout: 20000 }); } catch (e) { log.push({ waitMine: 'timeout' }); } };

  await page.goto(base + '/index.html');
  await page.waitForFunction(() => globalThis.Scattering && Scattering.Game && Scattering.Game.data && Scattering.Game.data.monsters, null, { timeout: 90000 });
  // ---- PREPARED SCENE: a new village, saved, entered by Continue ----
  const prep = await page.evaluate(() => {
    const G = Scattering.Game;
    localStorage.setItem('oversight.playloop', 'on');
    G.genRoster('Columbus, Ohio');
    G.newGame('Columbus, Ohio', null, G.generatedRoster[0].id);
    G.depart();
    for (let y = 0; y < G.map.tiles.length; y++) for (let x = 0; x < G.map.tiles[0].length; x++) G.markSeen(x, y, 'shared', 'prepared');
    G.save();
    return { home: [G.map.px, G.map.py] };
  });
  log.push({ prepared: prep });
  await page.reload();
  await page.waitForFunction(() => document.querySelector('[data-load]'), null, { timeout: 90000 });
  await tap('[data-load]');
  await page.waitForTimeout(1500);
  for (let i = 0; i < 4; i++) {
    const open = await page.evaluate(() => [...document.querySelectorAll('.sheet-btns button')].some(b => b.offsetParent));
    if (!open) break;
    await tap('.sheet-btns button');
  }
  const result = { viewport: `${w}x${h}` };

  // ---- Scene H: a fight on the Haven tile, left by Run for it ----
  const hp = await page.evaluate(() => {
    const G = Scattering.Game, s = G.state.scholar, v = G.state.village;
    const hx = v.px ?? 4, hy = v.py ?? 4;
    if (G.tbfight && !G.tbfight.over) G.tbEnd('fled');
    G.map.px = hx; G.map.py = hy; G.state.journey = null;
    for (const m of G.worldMonsters().filter(m => m.tx === hx && m.ty === hy)) G.removeWorldMonster(m);
    v.health = v.health || {}; for (const id of v.roster || []) v.health[id] = 100; v.away = {};
    s.health = s.maxHealth || 100;
    const md = G.data.monsters.find(m => m.id === 'bulldozer');
    const m = G.spawnWorldMonster(md, hx, hy, { mx: 6, my: 1 });
    const ok = G.startCombat(m.id);
    for (const x of (G.tbfight && G.tbfight.fighters) || []) if (x.kind === 'monster') x._pursuit = 1;
    return { ok: !!ok, monster: m.id, origin: !!(G.tbfight && G.tbfight.havenOrigin === m), open: !!(G.havenFightOpen && G.tbfight && G.havenFightOpen(G.tbfight)) };
  });
  log.push({ preparedH: hp });
  await waitMine();
  const hp2 = await page.evaluate(() => {
    const G = Scattering.Game, f = G.tbfight;
    if (!f || f.over) return { fight: false };
    const gm = G.tbGridMax(), p = G.tbFighter('p');
    p.mx = 0; p.my = gm; p.moveLeft = Math.max(1, p.moveLeft || 0);
    for (const x of f.fighters) if (x.kind === 'monster') { x.mx = gm; x.my = 0; }
    Scattering.ui.rerender();
    return { fight: true, p: [p.mx, p.my], gm };
  });
  log.push({ preparedH2: hp2 });
  await page.waitForTimeout(600);
  const h0 = await screen();
  log.push({ sceneH: h0 });
  await shot('h-run-offered');
  result.h = { prepared: hp, fits: h0.scrollH <= h0.innerH, run: h0.run, body: h0.body };
  let ran = false;
  for (let i = 0; i < 2 && !ran; i++) {
    const s0 = await screen();
    const btn = s0.run[i] || s0.run[0];
    if (!btn) break;
    const word = btn.t.split('·')[1] ? btn.t.split('·')[1].trim().split(/\s/)[0] : '';
    if (!(await tap('.pl-run button', word ? 'Run for it · ' + word : 'Run for it'))) break;
    await page.waitForTimeout(900);
    const s1 = await screen();
    ran = !s1.atHaven || !s1.combat;
    log.push({ afterRun: s1 });
  }
  const h1 = await screen();
  await shot('h-after-run');
  result.h.after = { at: h1.at, atHaven: h1.atHaven, combat: h1.combat, card: h1.card, narr: h1.narr, log: h1.log, atDoor: h1.atDoor, homeHealth: h1.homeHealth, fits: h1.scrollH <= h1.innerH };

  // ---- Scene L: Loom in a fight; Actions once; the message card ----
  const c = await page.evaluate(() => {
    const G = Scattering.Game, s = G.state.scholar;
    if (G.tbfight && !G.tbfight.over) G.tbEnd('fled');
    s.health = s.maxHealth || 100;
    s.abilities = s.abilities || [];
    if (!s.abilities.some(a => a.id === 'fear_aura')) { const d = G.data.abilities.find(a => a.id === 'fear_aura') || {}; s.abilities.push({ id: 'fear_aura', name: d.name || 'fear_aura', desc: d.description || '', level: 1, xp: 0 }); }
    s.kcal = Math.max(s.kcal || 0, 1500);
    const ok = G.startCombat('hushwolf');
    Scattering.ui.rerender();
    return { ok: !!ok, fight: !!(G.inCombat && G.inCombat()) };
  });
  log.push({ preparedL: c });
  result.l = { prepared: c };
  await waitMine();
  await page.waitForTimeout(600);
  await shot('l-fight-open');
  if (await tap('button', 'Actions')) {
    await page.waitForTimeout(500);
    const a = await screen();
    await shot('l-actions');
    result.l.actions = { loom: a.loom, count: a.loom.length, fits: a.scrollH <= a.innerH };
    if (a.loom.length && !a.loom[0].disabled) {
      const before = await page.evaluate(() => { const G = Scattering.Game, p = G.tbFighter('p'), m = G.tbfight.fighters.find(x => x.kind === 'monster'); return { d: Math.max(Math.abs(p.mx - m.mx), Math.abs(p.my - m.my)), kcal: G.state.scholar.kcal }; });
      result.l.swiped = await swipeTo('[data-combat-ability^="fear_aura"]');
      result.l.tapped = await tap('[data-combat-ability^="fear_aura"]');
      await page.waitForTimeout(900);
      const b = await screen();
      await shot('l-after-loom');
      const after = await page.evaluate(() => { const G = Scattering.Game, f = G.tbfight; const out = { kcal: G.state.scholar.kcal }; if (f && !f.over) { const p = G.tbFighter('p'), m = f.fighters.find(x => x.kind === 'monster'); if (m) Object.assign(out, { d: Math.max(Math.abs(p.mx - m.mx), Math.abs(p.my - m.my)), hesitate: !!m.loomHesitate, cornered: !!m.loomCornered }); } return out; });
      result.l.used = { before, after, narr: b.narr, log: b.log, fits: b.scrollH <= b.innerH };
    }
  }
  result.touches = await page.evaluate(() => ({ n: (window.fieldTouches || []).length, untrusted: (window.fieldTouches || []).filter(t => !t.trusted).length }));
  result.errors = errors;
  await ctx.close();
  return { result, log };
}

(async () => {
  const srv = await serve();
  const base = `http://127.0.0.1:${srv.address().port}`;
  const browser = await chromium.launch(Object.assign({ headless: true }, process.env.CHROME ? { executablePath: process.env.CHROME } : {}));
  const out = [];
  try {
    for (const h of [736, 844]) {
      try { out.push(await run(browser, base, 390, h)); } catch (e) { out.push({ result: { viewport: '390x' + h, failed: String(e && e.stack || e) } }); }
    }
  } finally {
    await browser.close();
    srv.close();
  }
  fs.writeFileSync(path.join(OUT, 'receipt.json'), JSON.stringify({ seed: SEED, runs: out }, null, 1));
  console.log(JSON.stringify(out.map(r => r.result), null, 1));
})().catch(e => { console.error(e); process.exit(1); });
