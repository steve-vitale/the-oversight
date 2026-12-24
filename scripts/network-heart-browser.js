#!/usr/bin/env node
// network-heart-browser.js: the last boss, the Heart of the Network, fought in
// the place screen in a real browser at 390x736 and 390x844 with trusted CDP
// touch (docs/BROWSER-PLAYTESTING.md).
//
// PREPARED (labelled in the trace): a new run through newGame/depart, day 150,
// the three titans marked slain, the Network summoned by the game's own
// networkSummon, its first eight pieces marked taken, 24 prepared blades in
// the muster and a bow, arrows and a spear with the bearer. startCombat opens
// the fight. Every press after that is a touch at the control's centre,
// refused when it is off screen or covered.
//
// It proves the fight is drawn in the place screen (the heart stands one step
// from Haven, where every fight used to go to the old grid), that the title
// card's countdown is on the card, that Continue in the middle of it returns
// the same fight, and that feeding it makes it pass.
//
//   PLAYWRIGHT=<package> [CHROME=<exe>] node scripts/network-heart-browser.js
//     [--out <dir>] [--heights 736,844]
'use strict';
const http = require('http'), fs = require('fs'), os = require('os'), path = require('path');
const ROOT = path.join(__dirname, '..');
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i >= 0 ? process.argv[i + 1] : d; };
const OUT = path.resolve(arg('out', path.join(os.tmpdir(), 'network-heart-browser')));
const HEIGHTS = String(arg('heights', '736,844')).split(',').map(Number);
const pw = require(process.env.PLAYWRIGHT || 'playwright');
fs.mkdirSync(path.join(OUT, 'shots'), { recursive: true });
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.svg': 'image/svg+xml', '.webmanifest': 'application/manifest+json' };

const sc = { id: 'heart' };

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
function check(h, scene, name, ok, info) {
  if (ok) pass++; else fail++;
  trace.push({ height: h, scene, check: name, ok: !!ok, info: info === undefined ? null : info });
  if (!ok) console.log(`FAIL ${h} ${scene}: ${name} ${info === undefined ? '' : JSON.stringify(info).slice(0, 500)}`);
}

async function session(browser, base, height, sc, view, script) {
  const ctx = await browser.newContext({ viewport: { width: 390, height }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, serviceWorkers: 'block' });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(String(e && e.message || e)));
  const c = await ctx.newCDPSession(page);
  await c.send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
  await page.addInitScript(() => {
    window.__seed = (seed) => { let a = seed >>> 0; Math.random = function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
    window.__seed(4242);
    window.__touches = [];
    document.addEventListener('pointerdown', e => { if (e.pointerType === 'touch') window.__touches.push(e.isTrusted); }, true);
  });
  const H = {
    page, height,
    async tap(sel, scroll) {
      const el = page.locator(sel).first();
      if (scroll) await el.scrollIntoViewIfNeeded();
      const r = await el.boundingBox();
      if (!r || r.y < 0 || r.y + r.height > height + 0.5 || r.x < 0 || r.x + r.width > 390) throw Error('offscreen or missing ' + sel + ' ' + JSON.stringify(r));
      const hit = await el.evaluate(e => { const b = e.getBoundingClientRect(), at = document.elementFromPoint(b.x + b.width / 2, b.y + b.height / 2); return at === e || e.contains(at); });
      if (!hit) throw Error('covered ' + sel);
      await c.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: r.x + r.width / 2, y: r.y + r.height / 2 }] });
      await c.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
      await page.waitForTimeout(350);
    },
    async swipeUp(sel) {
      const r = await page.locator(sel).first().boundingBox();
      const x = r.x + r.width / 2, a = r.y + r.height * 0.85, b = r.y + r.height * 0.15;
      await c.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y: a }] });
      for (let k = 1; k <= 8; k++) { await c.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x, y: a + (b - a) * k / 8 }] }); await page.waitForTimeout(20); }
      await page.waitForTimeout(120);
      await c.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
      await page.waitForTimeout(250);
    },
    has(sel) { return page.evaluate(s => [...document.querySelectorAll(s)].some(b => b.offsetParent), sel); },
    async sheets() { for (let i = 0; i < 6 && await H.has('[data-sheetbtn]'); i++) await H.tap('[data-sheetbtn]', true); },
    shot(label) { return page.screenshot({ path: path.join(OUT, 'shots', `${sc.id}-${label}-${height}.png`) }); },
    read() {
      return page.evaluate(() => {
        const G = Scattering.Game, f = G.tbfight, h = f && f.fighters.find(x => (x.mdef || {}).id === 'network_heart'), p = f && G.tbFighter('p');
        const q = s => [...document.querySelectorAll(s)].filter(b => b.offsetParent && !b.disabled);
        return { live: !!(f && !f.over), round: f && f.round, heart: h && h.hp, count: h ? (h.fiCountdown || 0) : 0, hp: p && p.hp, acted: p && p.acted, foes: f ? f.fighters.filter(x => x.kind === 'monster').map(x => [x.key, x.hp, x.mx, x.my].join(':')).join(' ') : '',
          blades: f ? f.fighters.filter(x => x.kind === 'ally' && x.alive && !x.fled).length : 0, place: !!document.querySelector('.pl-fc'), classic: !!document.querySelector('.field-layout'),
          sign: (document.querySelector('[data-pl="signs"]') || {}).textContent || '', ids: q('[data-pl-fc]').map(b => b.dataset.plFc), labels: q('[data-pl-fc]').map(b => (b.textContent || '').trim().slice(0, 160)), page: document.documentElement.scrollHeight, inner: innerHeight, over: !!G.over };
      });
    },
  };
  let out = null;
  try {
    await page.goto(base + '/');
    await page.waitForFunction(() => globalThis.Scattering && Scattering.Game && Scattering.Game.data && Scattering.Game.data.monsters, null, { timeout: 60000 });
    const key = await page.evaluate(() => {
      const G = Scattering.Game;
      localStorage.setItem('oversight.playloop', 'on');
      window.__seed(4242);
      G.genRoster('Columbus, Ohio'); G.newGame('Columbus, Ohio', null, G.generatedRoster[0].id); G.depart();
      G.state.worldMonsters = []; const s = G.state.scholar, pg = G.progState();
      s.day = 150; G.checkSystemArrival(); G.state.systemAnimationShown = true;
      s.knackChosen = true; s.knackChoices = null; s.abilityChoices = null; s.kcal = 2400;
      const inv = (id, units) => { const d = G.data.items.find(i => i.id === id); return { itemId: id, material: d.class === 'ammo' ? id : undefined, name: d.name, units, unit: 'piece', kg: d.kg || 0.5, kcalEach: 0 }; };
      s.inventory.push(inv('hunting_spear', 1), inv('bow', 1), inv('arrow', 20), inv('worldroot_plate', 1));
      s.equipped = Object.assign({}, s.equipped, { melee: { itemId: 'hunting_spear', name: 'Hunting spear' }, ranged: { itemId: 'bow', name: 'Bow' }, torso: { itemId: 'worldroot_plate', name: 'Worldroot plate' } });
      pg.overtime = 3; pg.overtimeStarted = true;
      const st = G.state.titans = G.state.titans || {}; st.omens = st.omens || {}; st.musters = st.musters || {}; st.slain = { herald: true, nielsen: true, finale: true };
      G.networkSummon();
      const c = G.networkCampaign(); c.idx = 8; c.started = true; c.cleared = G.networkNodes().slice(0, 8).map(n => n.id);
      G.worldMonsters().filter(w => w.networkNode && w.networkNode !== 'heart').forEach(w => G.removeWorldMonster(w));
      st.musters.the_network = { allies: Array.from({ length: 24 }, (_, i) => ({ villageId: 'prep' + (i % 6), vid: 'prep_blade_' + i, name: 'Blade ' + (i + 1), hp: 100, outfitted: [], gearValue: 0, wbonus: 4, varmor: 10 })), haven: [], day: 150, outfitted: {} };
      const t = c.tiles.heart; G.map.px = t.x; G.map.py = t.y; s.mx = 1; s.my = 4;
      if (Scattering.state.save(G.state) !== true) throw Error('save refused');
      return G.state.runKey;
    });
    trace.push({ height, scene: sc.id, prepared: 'new run, day 150, three titans marked slain, eight pieces marked taken, 24 blades, bow and spear' });
    H.reload = async () => {
      await page.reload();
      await page.waitForFunction(() => document.querySelector('[data-load]'), null, { timeout: 60000 });
      await H.tap('button[data-load="' + key + '"]', true);
      await page.waitForTimeout(900);
    };
    await H.reload();
    await H.sheets();
    await page.evaluate(() => { window.__seed(77); Scattering.Game.startCombat('network_heart'); Scattering.ui.rerender(); });
    await page.waitForTimeout(3000);
    out = await script(H);
  } catch (e) {
    check(height, sc.id, view + ': ran to its end', false, e.message);
    try { await H.shot('FAILED-' + view); } catch (e2) { console.warn('shot', e2.message); }
  } finally {
    check(height, sc.id, view + ': every press was a trusted touch', await page.evaluate(() => (window.__touches || []).every(Boolean)).catch(() => false));
    check(height, sc.id, view + ': no page errors', errors.length === 0, errors.slice(0, 3));
    await ctx.close();
  }
  return out;
}

async function playHeart(H) {
  const { page, height: h } = H;
  let v = await H.read(), fed = false, ended = false, after = 0, contd = false, turns = 0, minRoom = true, seen = [], lastRound = null, rounds = [];
  check(h, sc.id, 'the heart is fought in the place screen, one step from Haven', v.live && v.place && !v.classic, v);
  await H.shot('opening');
  for (; turns < 700; turns++) {
    v = await H.read();
    if (v.live && v.round !== lastRound) { lastRound = v.round; rounds.push([v.round, v.heart, v.count, v.hp, v.blades]); }
    if (!v.live) break;
    if (!v.ids.length) { await page.waitForTimeout(250); continue; }
    if (!v.place || v.classic || v.page > v.inner) { minRoom = false; check(h, sc.id, 'every turn is one place screen', false, v); break; }
    if (v.count > 0 && !contd) {
      contd = true;
      check(h, sc.id, 'the title card and its count are on the card', /TITLE CARD/.test(v.sign) && (v.count === 1 ? /next round/ : new RegExp('in ' + v.count + ' round')).test(v.sign), { sign: v.sign, count: v.count });
      await page.waitForTimeout(2500); await H.shot('countdown');
      const was = await H.read(); await H.reload(); const now = await H.read();
      check(h, sc.id, 'Continue in the middle of the countdown: the same fight', now.place && now.count === was.count && now.heart === was.heart && now.hp === was.hp && now.foes === was.foes, { was, now });
      await H.shot('continued'); continue;
    }
    const feed = v.ids.find((id, i) => /^act:sig:/.test(id) && /feed/i.test(v.labels[i]));
    if (v.count > 0 && !fed && !v.acted) {
      let sel = feed;
      if (!sel && await H.has('[data-pl-fcmore]')) { await H.tap('[data-pl-fcmore]'); const w = await H.read(); sel = w.ids.find((id, i) => /^act:sig:/.test(id) && /feed/i.test(w.labels[i])); }
      check(h, sc.id, 'feeding it is a choice you can touch', !!sel, { ids: v.ids, labels: v.labels });
      if (!sel) break;
      await H.shot('feed');
      const bag = () => page.evaluate(() => { const G = Scattering.Game, p = G.tbFighter('p'); return JSON.stringify([(G.state.scholar.inventory || []).map(i => [i.name, i.units]), p.acted, p.moveLeft, G.tbfight.round, G.state.scholar.kcal]); });
      const b0 = await bag(); await H.tap(`[data-pl-fc="${sel}"]`);
      let o = await H.read();
      check(h, sc.id, 'one press opens what can be fed, each with its cost, and the memory', o.ids.length > 2 && o.ids.every(x => /^act:sig:tbFiSacrifice:/.test(x)) && o.labels.every(x => /gone for good|Costs /i.test(x)) && o.ids.includes('act:sig:tbFiSacrifice:memory'), o.labels);
      const heads = await page.evaluate(() => [...document.querySelectorAll('.pl-fc-head')].map(e => { const l = []; for (let n = e.nextElementSibling; n && !n.matches('.pl-fc-head'); n = n.nextElementSibling) l.push(n.dataset.plFc); return [e.textContent, l]; }));
      check(h, sc.id, 'and says what it would do with each', heads.length === 2 && /satisfied/.test(heads[0][0]) && heads[0][1].every(x => /[*]$|worn:|memories/.test(x)) && /chew/.test(heads[1][0]) && heads[1][1].some(x => /Arrow/.test(x)) && heads[1][1].includes('act:sig:tbFiSacrifice:memory'), heads);
      await H.shot('feed-choose');
      const fit = await page.evaluate(() => { const se = document.scrollingElement; return [se.scrollHeight, innerHeight]; });
      check(h, sc.id, 'and it fits the one screen', fit[0] <= fit[1], fit);
      const full = await page.evaluate(() => { const s = Scattering.Game.state.scholar, all = s.inventory; s.inventory = all.concat(Array.from({ length: 12 }, (_, i) => ({ itemId: 'prep' + i, name: 'Prepared thing ' + i, units: 1 }))); Scattering.ui.rerender(); const se = document.scrollingElement, l = document.querySelector('.pl-fc-pick'), k = document.querySelector('[data-pl-fcback]').getBoundingClientRect(); const r = { page: se.scrollHeight <= innerHeight, list: l.scrollHeight > l.clientHeight, back: k.bottom <= innerHeight, said: /further down/.test(document.querySelector('[data-pl="pick"]').textContent) }; s.inventory = all; Scattering.ui.rerender(); return r; });
      check(h, sc.id, 'a full pack scrolls in its own list, with the way back in sight', full.page && full.list && full.back && full.said, full);
      await H.tap('[data-pl-fcback]'); const bk = await H.read();
      check(h, sc.id, 'backing out costs nothing', await bag() === b0 && bk.count === v.count && bk.ids.includes(sel), { was: b0, now: await bag() });
      const one = await page.evaluate(() => { const s = Scattering.Game.state.scholar, all = s.inventory, eq = s.equipped; s.equipped = {}; s.inventory = [all.find(i => i.name && i.units >= 1)]; Scattering.ui.rerender(); const t = [...document.querySelectorAll('[data-pl-fc^="act:sig:tbFiSacrifice"]')].map(b => b.textContent); const n = s.inventory[0].name; s.inventory = all; s.equipped = eq; Scattering.ui.rerender(); return { t, n }; });
      check(h, sc.id, 'control: with one thing in the pack its name is on the button', one.t.some(t => t.includes('Feed it: ' + one.n)), one);
      if (!(await H.has(`[data-pl-fc="${sel}"]`))) await H.tap('[data-pl-fcmore]');
      await H.tap(`[data-pl-fc="${sel}"]`);
      o = await H.read(); const i = o.labels.findIndex(x => /arrow/i.test(x)), arrows = () => page.evaluate(() => (Scattering.Game.state.scholar.inventory || []).filter(x => /arrow/i.test(x.name)).reduce((n, x) => n + x.units, 0));
      const a0 = await arrows(); await H.tap(`[data-pl-fc="${o.ids[i]}"]`, true); fed = true; await page.waitForTimeout(400);
      check(h, sc.id, 'the thing you chose is the thing it takes', a0 - await arrows() === 1, { a0, now: await arrows() });
      const w = await H.read(); check(h, sc.id, 'an arrow is a trifle: it chews, and the count starts again', w.count >= v.count && w.count >= 2 && /TITLE CARD/.test(w.sign), { was: v.count, count: w.count, sign: w.sign });
      await H.shot('chewed'); continue;
    }
    if (v.count > 0 && fed && !ended && !v.acted) {
      let sel = feed;
      if (!sel && await H.has('[data-pl-fcmore]')) { await H.tap('[data-pl-fcmore]'); const w = await H.read(); sel = w.ids.find((id, i) => /^act:sig:/.test(id) && /feed/i.test(w.labels[i])); }
      if (!sel) { check(h, sc.id, 'it can be fed again', false, v.labels); break; }
      await H.tap(`[data-pl-fc="${sel}"]`); const o = await H.read(), k = o.ids.findIndex(x => /[*]$/.test(x));
      await H.tap(`[data-pl-fc="${o.ids[k]}"]`); ended = true; await page.waitForTimeout(400);
      const w = await H.read(); check(h, sc.id, 'what is yours satisfies it: the title card passes', w.count === 0 && !/TITLE CARD/.test(w.sign), { gave: o.labels[k], count: w.count, sign: w.sign });
      await H.shot('fed'); continue;
    }
    if (ended || (fed && ++after > 40)) break;
    // Stay behind the blades until it declares: this proof is of what the screen shows, not of a win.
    const id = v.ids.find(x => /^move:cover/.test(x)) || v.ids.find(x => /^end/.test(x)) || v.ids[0];
    seen.push(id); await H.tap(`[data-pl-fc="${id}"]`);
  }
  check(h, sc.id, 'the count, Continue and the feeding all happened', contd && fed && ended, { contd, fed, ended, turns, seen: seen.slice(-6), last: v });
  trace.push({ height: h, turns, rounds: { about: 'round, heart hp, count, you, blades', rows: rounds }, end: await H.read() });
  await H.shot('last');
  return true;
}

(async () => {
  const srv = await serve(), base = 'http://127.0.0.1:' + srv.address().port;
  const browser = await pw.chromium.launch(Object.assign({ headless: true }, process.env.CHROME ? { executablePath: process.env.CHROME } : {}));
  try {
    for (const h of HEIGHTS) { const f0 = fail; await session(browser, base, h, sc, 'place', H => playHeart(H)); console.log(`${fail === f0 ? 'ok  ' : 'FAIL'} ${h}`); }
  } finally {
    await browser.close(); srv.close();
    fs.writeFileSync(path.join(OUT, 'trace.json'), JSON.stringify({ heights: HEIGHTS, pass, fail, trace }, null, 1));
  }
  console.log(`\nnetwork-heart-browser: ${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
