// Held places in the real phone UI (ledger C10), at 390x844 and 390x736.
// A disposable loopback static server (no cache) serves this checkout; a
// headless Chromium with touch plays through the actual play-loop screens
// with trusted touch (CDP Input.dispatchTouchEvent at the element's centre,
// refused when the control is out of view: no auto-scroll).
// PREPARED SCENE (labelled, through the Game API, before any screen): a new
// village, the map known (so routes exist), and one held place scouted from
// its neighbouring ground (heldScout, the same call the Scout button makes),
// then the bearer back at Haven and saved. Everything after that is taps:
// Continue, the dawn (map ring, the held plan, its route note), Set out, the
// walk, the held place screen (its priced choices), Creep in.
// Each run is a fresh random world, so which outcome a run shows (crept
// unheard, heard and fought, or watched and refused) varies; runs are kept.
// FIGHT=1: on the held place, tap "Fight it" instead of Creep in, and show
// the fight that opens (after the w5 merge, a fight whose family has passed
// parity is played as stated choices in the place scene, playloop-fight.js).
// Usage: node evidence/2026-12-16/held-places/browser.js [outDir]
// Needs a local playwright (PLAYWRIGHT env = path to the package; CHROME env
// = a local Chromium/headless-shell binary when the package's own is absent).
const path = require('path');
const fs = require('fs');
const http = require('http');
const ROOT = path.join(__dirname, '..', '..', '..');
const PW = process.env.PLAYWRIGHT || 'playwright';
const { chromium } = require(PW);
const OUT = process.argv[2] || path.join(__dirname, 'browser');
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
  const page = await ctx.newPage();
  const log = [];
  const errors = [];
  page.on('pageerror', e => errors.push(String(e && e.message || e)));
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  const cdp = await ctx.newCDPSession(page);
  const shot = async (name) => { const f = path.join(OUT, `${name}-${h}.png`); await page.screenshot({ path: f }); log.push({ shot: path.relative(ROOT, f).replace(/\\/g, '/') }); };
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
    const btn = [...document.querySelectorAll('button')].filter(b => b.offsetParent).map(b => {
      const r = b.getBoundingClientRect();
      return { t: b.innerText.replace(/\s+/g, ' ').trim().slice(0, 70), held: b.dataset.heldId || null, inView: r.top >= 0 && r.bottom <= innerHeight };
    });
    const title = document.querySelector('.pl-title');
    return { at: [G.map.px, G.map.py], title: title ? title.innerText.replace(/\s+/g, ' ') : null, line: (document.querySelector('.pl-line') || {}).innerText || null, buttons: btn, scrollH: document.documentElement.scrollHeight, innerH: innerHeight, combat: !!(G.inCombat && G.inCombat()) };
  });

  await page.goto(base + '/index.html');
  await page.waitForFunction(() => globalThis.Scattering && Scattering.Game && Scattering.Game.data && Scattering.Game.data.monsters && Scattering.Game.data.earlyVariety, null, { timeout: 60000 });
  // ---- PREPARED SCENE (Game API) ----
  const prep = await page.evaluate(() => {
    const G = Scattering.Game;
    localStorage.setItem('oversight.playloop', 'on');
    G.genRoster('Columbus, Ohio');
    G.newGame('Columbus, Ohio', null, G.generatedRoster[0].id);
    G.depart();
    const home = { x: G.map.px, y: G.map.py };
    for (let y = 0; y < G.map.tiles.length; y++) for (let x = 0; x < G.map.tiles[0].length; x++) G.markSeen(x, y, 'shared', 'prepared');
    const places = G.heldEnsure();
    let target = null, from = null;
    for (const p of places) {
      if (!G.journeyPlanTo('explore', { x: p.x, y: p.y })) continue; // a way there from Haven (no blocked crossing)
      for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
        const nx = p.x + dx, ny = p.y + dy;
        if (!G.tileAt(nx, ny) || G.heldPlaceAt(nx, ny) || G.isSafeTile(nx, ny)) continue;
        if ((G.state.otherVillages || []).some(v => v.x === nx && v.y === ny)) continue;
        target = p; from = { x: nx, y: ny }; break;
      }
      if (target) break;
    }
    G.map.px = from.x; G.map.py = from.y;
    const sc = G.heldScout(target.x, target.y);
    G.map.px = home.x; G.map.py = home.y;
    G.state.journey = null;
    if (G.tbfight) G.tbfight = null;
    G.save();
    return { home, target: { id: target.id, x: target.x, y: target.y, holder: target.holder.id }, scouted: sc, known: G.heldKnown(target.x, target.y) };
  });
  log.push({ prepared: prep });
  // Reload: the saved village, entered by its Continue button.
  await page.reload();
  await page.waitForFunction(() => document.querySelector('[data-load]'), null, { timeout: 60000 });
  await tap('[data-load]');
  await page.waitForTimeout(1500);
  log.push({ dawn: await screen() });
  log.push({ dawnPlans: await page.evaluate((t) => { const G = Scattering.Game; const ex = (G.journeyKinds() || []).find(k => k.id === 'explore'); return { known: G.heldKnown(t.x, t.y), planTo: !!G.journeyPlanTo('explore', { x: t.x, y: t.y }), at: [G.map.px, G.map.py], explore: ex && ex.plans.map(q => q.target), ui: Scattering.PlayLoop.ui && { kind: Scattering.PlayLoop.ui.kind, plan: Scattering.PlayLoop.ui.plan } }; }, prep.target) });
  // A sheet waiting at dawn (the first intuition pick): answer it as a
  // player would, by touch, choosing its first offer.
  for (let i = 0; i < 4; i++) {
    const open = await page.evaluate(() => [...document.querySelectorAll('.sheet-btns button')].some(b => b.offsetParent));
    if (!open) break;
    await tap('.sheet-btns button');
    await page.waitForTimeout(500);
  }
  // The dawn: the held plan sits first in "explore" (held, not yet open).
  await tap('[data-pl-kind="explore"]');
  const dawn = await page.evaluate(() => ({ text: document.body.innerText.replace(/\s+/g, ' ').slice(0, 1200), ring: !!document.querySelector('circle[stroke="#E5484D"]'), on: [...document.querySelectorAll('[data-pl-kind]')].filter(b => b.classList.contains('on')).map(b => b.dataset.plKind), pick: Scattering.PlayLoop.ui.pick, kinds: (Scattering.Game.journeyKinds() || []).map(k => k.id + ':' + k.plans.length) }));
  log.push({ dawnExplore: dawn });
  await shot('dawn-held');
  await tap('[data-pl="setout"]');
  // Walk until the held place (the route's end) or something stops us.
  for (let i = 0; i < 10; i++) {
    const s = await screen();
    log.push({ walk: s.at, title: s.title, combat: s.combat, held: s.buttons.filter(b => b.held).map(b => b.t) });
    if (s.at[0] === prep.target.x && s.at[1] === prep.target.y) break;
    if (s.combat) break;
    if (!(await tap('.pl-go'))) break;
  }
  const place = await screen();
  log.push({ place });
  log.push({ placeEngine: await page.evaluate((t) => { const G = Scattering.Game; const p = G.heldPlaceAt(t.x, t.y); const sd = G.standoffRead(); return { cleared: p && p.cleared, holder: p && p.holder, onMap: G.worldMonsters().filter(m => m.tx === t.x && m.ty === t.y).map(m => m.id + (m.holds ? ':holds' : '')), aware: sd && sd.aware, combat: G.inCombat() }; }, prep.target) });
  await shot('held-place');
  // One phone screen: everything the place offers sits in view, no page scroll.
  log.push({ fit: { scrollH: place.scrollH, innerH: place.innerH, offscreen: place.buttons.filter(b => !b.inView).map(b => b.t) } });
  const fightB = place.buttons.find(b => b.held === 'fight');
  if (process.env.FIGHT === '1') {
    if (fightB && fightB.inView) {
      await tap('[data-held-id="fight"]');
      await page.waitForTimeout(1200);
      const f = await screen();
      const fx = await page.evaluate(() => {
        const G = Scattering.Game, t = G.tbfight;
        const vis = [...document.querySelectorAll('button')].filter(b => b.offsetParent).map(b => { const r = b.getBoundingClientRect(); return { t: b.innerText.replace(/\s+/g, ' ').trim().slice(0, 60), inView: r.top >= 0 && r.bottom <= innerHeight }; });
        return { inPlace: document.body.classList.contains('pl-fight'), bodyClass: document.body.className, fighters: t ? t.fighters.map(o => ({ key: o.key, kind: o.kind, at: [o.mx, o.my], hp: o.hp })) : null, buttons: vis, scrollH: document.documentElement.scrollHeight, innerH: innerHeight };
      });
      log.push({ afterFight: f, fight: fx });
      await shot('held-fight');
    } else log.push({ fight: fightB || 'not offered' });
    await ctx.close();
    return { viewport: `${w}x${h}`, log, errors };
  }
  const creep = place.buttons.find(b => b.held === 'creep');
  if (creep && creep.inView) {
    await tap('[data-held-id="creep"]');
    await page.waitForTimeout(800);
    const after = await screen();
    log.push({ afterCreep: after, lines: await page.evaluate(() => (Scattering.Game.log || []).slice(-4).map(l => l.text || String(l))) });
    await shot('after-creep');
  } else log.push({ creep: creep || 'not offered (watched: fight or leave)' });
  await ctx.close();
  return { viewport: `${w}x${h}`, log, errors };
}

(async () => {
  const srv = await serve();
  const base = `http://127.0.0.1:${srv.address().port}`;
  const browser = await chromium.launch(Object.assign({ headless: true }, process.env.CHROME ? { executablePath: process.env.CHROME } : {}));
  const out = [];
  try {
    for (const h of [844, 736]) out.push(await run(browser, base, 390, h));
  } finally {
    await browser.close();
    srv.close();
  }
  fs.writeFileSync(path.join(OUT, 'receipt.json'), JSON.stringify(out, null, 1));
  console.log(JSON.stringify(out.map(r => ({ v: r.viewport, errors: r.errors.length, steps: r.log.length })), null, 1));
})().catch(e => { console.error(e); process.exit(1); });
