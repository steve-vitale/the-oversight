// Held place + smoke sighting on one phone screen (ledger C10, round 5).
// The round-4 pilot found the page 850 high in an 844 viewport when a
// "Smoke on the horizon" card landed on the same arrival as a held place's
// two choices. This pilot rebuilds that scene on purpose, the same world at
// every viewport, and taps one held choice per run with trusted touch
// (CDP Input.dispatchTouchEvent at the control's centre; refused when the
// control is out of view, never auto-scrolled).
// PREPARED SCENE (labelled; Game API, before any screen):
//   - Math.random seeded (SEED, default 11) before the game loads, so every
//     run builds the same world;
//   - a new village, the map known (routes exist);
//   - a held place chosen whose way from Haven passes no other village's
//     smoke, and that has another village, not yet seen, exactly 2 tiles
//     from it: arriving there sights it ("You see smoke on the horizon",
//     the game's own checkVillageProximity);
//   - that place scouted from its neighbouring ground (heldScout, the Scout
//     button's call), the bearer back at Haven, saved.
// Everything after is taps: Continue, the dawn (the kind whose first way is
// the held one), Set out, the walk, the held place screen (measured: page
// height, each held choice's height and line count, what is in view, and
// whether the threat bar overlaps the pills), then
// CHOICE (creep or fight) tapped and the screen it opens read.
// Usage: node browser-fit.js <outDir>   (env SEED, PLAYWRIGHT, CHROME)
const path = require('path');
const fs = require('fs');
const http = require('http');
const ROOT = path.join(__dirname, '..', '..', '..');
const { chromium } = require(process.env.PLAYWRIGHT || 'playwright');
const OUT = process.argv[2] || path.join(__dirname, 'browser-fit');
const SEED = Number(process.env.SEED || 11);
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

async function run(browser, base, w, h, choice) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, serviceWorkers: 'block' });
  await ctx.addInitScript((seed) => {
    let a = seed >>> 0;
    Math.random = function () { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }, SEED);
  const page = await ctx.newPage();
  const log = [];
  const errors = [];
  page.on('pageerror', e => errors.push(String(e && e.message || e)));
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  const cdp = await ctx.newCDPSession(page);
  const shot = async (name) => { const f = path.join(OUT, `${name}-${choice}-${h}.png`); await page.screenshot({ path: f }); log.push({ shot: path.basename(f) }); };
  const tap = async (sel, text) => {
    const box = await page.evaluate(([sel, text]) => {
      const el = [...document.querySelectorAll(sel)].find(e => e.offsetParent && (!text || e.innerText.includes(text)));
      if (!el) return null;
      const r = el.getBoundingClientRect();
      return { x: r.x + r.width / 2, y: r.y + r.height / 2, inView: r.top >= 0 && r.bottom <= innerHeight, label: el.innerText.replace(/\s+/g, ' ').slice(0, 60) };
    }, [sel, text || null]);
    if (!box) { log.push({ tap: sel + ' ' + (text || ''), missing: true }); return false; }
    if (!box.inView) { log.push({ tap: box.label, outOfView: true }); return false; }
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: box.x, y: box.y }] });
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await page.waitForTimeout(500);
    log.push({ tap: box.label });
    return true;
  };
  const screen = () => page.evaluate(() => {
    const G = Scattering.Game;
    const lines = (el) => { if (!el) return 0; const lh = parseFloat(getComputedStyle(el).lineHeight) || 1.2 * parseFloat(getComputedStyle(el).fontSize); return Math.round(el.getBoundingClientRect().height / lh); };
    const btn = [...document.querySelectorAll('button')].filter(b => b.offsetParent).map(b => {
      const r = b.getBoundingClientRect();
      const o = { t: b.innerText.replace(/\s+/g, ' ').trim().slice(0, 90), held: b.dataset.heldId || null, inView: r.top >= 0 && r.bottom <= innerHeight, top: Math.round(r.top), h: Math.round(r.height) };
      if (o.held) { o.labelLines = lines(b.querySelector('span')); o.whyLines = lines(b.querySelector('small')); }
      return o;
    });
    const title = document.querySelector('.pl-title');
    const news = document.querySelector('.pl-news');
    // Does anything in the scene overlap: the threat bar against each pill.
    const rect = el => { const r = el.getBoundingClientRect(); return { top: Math.round(r.top), bottom: Math.round(r.bottom), left: Math.round(r.left), right: Math.round(r.right) }; };
    const th = document.querySelector('.pl-threat');
    const pills = [...document.querySelectorAll('.pl-pills span')].map(rect);
    const threat = th ? Object.assign(rect(th), { text: th.innerText.replace(/\s+/g, ' ') }) : null;
    const overlaps = threat ? pills.filter(p => p.left < threat.right && threat.left < p.right && p.top < threat.bottom && threat.top < p.bottom).length : 0;
    return { threat, pills, overlaps, at: [G.map.px, G.map.py], title: title ? title.innerText.replace(/\s+/g, ' ') : null, news: news ? news.innerText.replace(/\s+/g, ' ') : null, line: (document.querySelector('.pl-line') || {}).innerText || null, buttons: btn, scrollH: document.documentElement.scrollHeight, innerH: innerHeight, combat: !!(G.inCombat && G.inCombat()) };
  });

  await page.goto(base + '/index.html');
  await page.waitForFunction(() => globalThis.Scattering && Scattering.Game && Scattering.Game.data && Scattering.Game.data.monsters && Scattering.Game.data.earlyVariety, null, { timeout: 60000 });
  // ---- PREPARED SCENE (Game API) ----
  const prep = await page.evaluate(() => {
    const G = Scattering.Game;
    localStorage.setItem('oversight.playloop', 'on');
    const d = (a, b) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
    for (let tries = 0; tries < 40; tries++) {
      G.genRoster('Columbus, Ohio');
      G.newGame('Columbus, Ohio', null, G.generatedRoster[0].id);
      G.depart();
      const home = { x: G.map.px, y: G.map.py };
      for (let y = 0; y < G.map.tiles.length; y++) for (let x = 0; x < G.map.tiles[0].length; x++) G.markSeen(x, y, 'shared', 'prepared');
      const vs = (G.state.otherVillages || []).filter(v => !v.generated);
      for (const p of G.heldEnsure()) {
        const pl = G.journeyPlanTo('explore', { x: p.x, y: p.y });
        if (!pl) continue;
        const smoke = vs.find(v => d(v, p) === 2);
        if (!smoke) continue;
        // No smoke before the held place: Haven and every earlier step stay
        // more than 2 from every village.
        const before = [home].concat(pl.path.filter(s => s.x !== p.x || s.y !== p.y));
        if (before.some(s => (G.state.otherVillages || []).some(v => d(v, s) <= 2))) continue;
        let from = null;
        for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
          const nx = p.x + dx, ny = p.y + dy;
          if (!G.tileAt(nx, ny) || G.heldPlaceAt(nx, ny) || G.isSafeTile(nx, ny)) continue;
          if ((G.state.otherVillages || []).some(v => v.x === nx && v.y === ny)) continue;
          from = { x: nx, y: ny }; break;
        }
        if (!from) continue;
        G.map.px = from.x; G.map.py = from.y;
        const sc = G.heldScout(p.x, p.y);
        G.map.px = home.x; G.map.py = home.y;
        G.state.journey = null;
        if (G.tbfight) G.tbfight = null;
        G.save();
        return { tries, home, target: { id: p.id, x: p.x, y: p.y, holder: p.holder.id }, smoke: { name: smoke.name, x: smoke.x, y: smoke.y }, steps: pl.path.length, scouted: sc, known: G.heldKnown(p.x, p.y) };
      }
    }
    return null;
  });
  log.push({ prepared: prep });
  if (!prep) { await ctx.close(); return { viewport: `${w}x${h}`, choice, log, errors }; }
  await page.reload();
  await page.waitForFunction(() => document.querySelector('[data-load]'), null, { timeout: 60000 });
  await tap('[data-load]');
  await page.waitForTimeout(1500);
  for (let i = 0; i < 4; i++) {
    const open = await page.evaluate(() => [...document.querySelectorAll('.sheet-btns button')].some(b => b.offsetParent));
    if (!open) break;
    await tap('.sheet-btns button');
    await page.waitForTimeout(500);
  }
  // The kind whose way ends on the held place, and which of its ways.
  const way = await page.evaluate((t) => {
    for (const k of (Scattering.Game.journeyKinds() || [])) {
      const i = (k.plans || []).findIndex(q => q.target && q.target.x === t.x && q.target.y === t.y);
      if (i >= 0) return { kind: k.id, i, n: k.plans.length };
    }
    return null;
  }, prep.target);
  log.push({ way });
  if (!way) { await ctx.close(); return { viewport: `${w}x${h}`, choice, log, errors }; }
  await tap(`[data-pl-kind="${way.kind}"]`);
  for (let i = 0; i < way.i; i++) await tap('[data-pl="other"]');
  await tap('[data-pl="setout"]');
  for (let i = 0; i < 12; i++) {
    const s = await screen();
    log.push({ walk: s.at, title: s.title, combat: s.combat, news: s.news });
    if (s.at[0] === prep.target.x && s.at[1] === prep.target.y) break;
    if (s.combat) break;
    if (!(await tap('.pl-go'))) break;
  }
  const place = await screen();
  log.push({ place });
  const held = place.buttons.filter(b => b.held);
  log.push({ fit: { scrollH: place.scrollH, innerH: place.innerH, fits: place.scrollH <= place.innerH, overlaps: place.overlaps, threat: place.threat, pills: place.pills, news: !!place.news, heldChoices: held.map(b => ({ id: b.held, h: b.h, labelLines: b.labelLines, whyLines: b.whyLines, inView: b.inView })), offscreen: place.buttons.filter(b => !b.inView).map(b => b.t) } });
  await shot('held-smoke');
  const b = held.find(x => x.held === choice);
  if (b && b.inView) {
    await tap(`[data-held-id="${choice}"]`);
    await page.waitForTimeout(1200);
    const after = await screen();
    log.push({ after: { at: after.at, title: after.title, line: after.line, combat: after.combat, scrollH: after.scrollH, innerH: after.innerH, offscreen: after.buttons.filter(x => !x.inView).map(x => x.t) } });
    await shot('after');
  } else log.push({ choice: b || 'not offered' });
  await ctx.close();
  return { viewport: `${w}x${h}`, choice, log, errors };
}

(async () => {
  const srv = await serve();
  const base = `http://127.0.0.1:${srv.address().port}`;
  const browser = await chromium.launch(Object.assign({ headless: true }, process.env.CHROME ? { executablePath: process.env.CHROME } : {}));
  const out = [];
  try {
    for (const h of [736, 844]) for (const c of ['creep', 'fight']) out.push(await run(browser, base, 390, h, c));
  } finally {
    await browser.close();
    srv.close();
  }
  fs.writeFileSync(path.join(OUT, 'receipt.json'), JSON.stringify({ seed: SEED, runs: out }, null, 1));
  console.log(JSON.stringify(out.map(r => { const f = (r.log.find(s => s.fit) || {}).fit || {}; return { v: r.viewport, choice: r.choice, errors: r.errors.length, scrollH: f.scrollH, innerH: f.innerH, news: f.news, overlaps: f.overlaps, threat: f.threat && [f.threat.top, f.threat.bottom], pillBottom: f.pills && Math.max(...f.pills.map(p => p.bottom)), held: (f.heldChoices || []).map(b => b.id + ':' + b.h) }; }), null, 1));
})().catch(e => { console.error(e); process.exit(1); });
