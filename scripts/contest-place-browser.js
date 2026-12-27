#!/usr/bin/env node
// contest-place-browser.js: one contest of each kind, a show, a summons and
// watched ones played in the place screen (ledger C2) in a real browser at
// 390x736 and 390x844 with trusted CDP touch (docs/BROWSER-PLAYTESTING.md).
//
// PREPARED (labelled in the trace): a new run through newGame/depart, day 20,
// the System arrived; the contest is started by the engine's own grab
// (contestInterruption, fireShow, fireRatingsSummons) with its offer on, or,
// for the scene 'dawn', only its countdown is set and Sleep is touched. Every
// press after that is a touch at the control's centre, refused when it is off
// screen or covered. In the arena scenes the bearer holds a prepared weapon.
//
// Per scene: every phase is one phone screen with every choice on it; no
// classic screen ever draws; the page is reloaded and Continued in the middle
// and the same phase (or the same fight) is there; the ending is read and
// "Go on" returns to the day. The same choices are then pressed in the
// classic view from the same start with the same seed before every press, and
// every number the contest moved must be equal at every step. In the scene
// 'grave' somebody dies on air and the first grave's card follows "Go on":
// nothing held back for the ending may come up over its choices.
//
//   PLAYWRIGHT=<package> [CHROME=<exe>] node scripts/contest-place-browser.js
//     [--out <dir>] [--heights 736,844] [--only pit,maw]
'use strict';
const http = require('http'), fs = require('fs'), os = require('os'), path = require('path');
const ROOT = path.join(__dirname, '..');
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i >= 0 ? process.argv[i + 1] : d; };
const OUT = path.resolve(arg('out', path.join(os.tmpdir(), 'contest-place-browser')));
const HEIGHTS = String(arg('heights', '736,844')).split(',').map(Number);
const ONLY = arg('only', '') ? arg('only', '').split(',') : null;
const pw = require(process.env.PLAYWRIGHT || 'playwright');
const { runDice } = require('./screen-truth-check.js');
fs.mkdirSync(path.join(OUT, 'shots'), { recursive: true });
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.svg': 'image/svg+xml', '.webmanifest': 'application/manifest+json' };

// One of each kind (docs/CONTESTS.md categories), then television.
const SCENES = [
  { id: 'pit', kind: 'blood (arena)', arena: true }, { id: 'gauntlet', kind: 'blood (arena, three gates)', arena: true },
  { id: 'duel', kind: 'blood (played)' }, { id: 'maw', kind: 'endurance' }, { id: 'lies', kind: 'moot' }, { id: 'cookfight', kind: 'weird' },
  { id: 'lockpick', kind: 'puzzle' }, { id: 'alibi', kind: 'detective' }, { id: 'cache', kind: 'forage' }, { id: 'longodds', kind: 'chance' },
  { id: 'watch', kind: 'watched contest', contest: 'oath' }, { id: 'grave', kind: 'watched contest, then the first grave', contest: 'oath' }, { id: 'show', kind: 'show, you' }, { id: 'showwatch', kind: 'show, a villager' }, { id: 'summons', kind: 'ratings summons' },
  { id: 'tent', kind: 'grabbed out of a tent', contest: 'lies' }, { id: 'dawn', kind: 'grabbed at dawn by the countdown', contest: 'riddle' },
];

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
  await page.addInitScript(runDice, 4242);
  await page.addInitScript(() => {
    window.__touches = [];
    window.__own = [];
    setInterval(() => { // worded cards over an ending being read, and whether they are on its words
      const go = document.querySelector('[data-pl="contest-done"]'); if (!go) return;
      const r = go.getBoundingClientRect(), t = document.querySelector('.pl-cx .pl-title').getBoundingClientRect();
      for (const n of document.querySelectorAll('.drama-overlay > *')) {
        const words = n.textContent.replace(/\s+/g, ' ').trim(), a = n.getBoundingClientRect();
        if (/[A-Za-z]{2}/.test(words) && a.width) window.__own.push({ words: words.slice(0, 40), top: Math.round(a.top), bottom: Math.round(a.bottom), on: a.bottom > t.top + 1 || a.top < 0 || r.top < a.bottom });
      }
    }, 80);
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
    // what the contest can move, and where it stands
    state() {
      return page.evaluate(() => {
        const G = Scattering.Game, s = G.state.scholar, ac = G.state.activeContest, v = G.state.village || {};
        return { day: s.day, health: Math.round(s.health * 100) / 100, kcal: Math.round(s.kcal), trauma: s.trauma || 0, inv: (s.inventory || []).map(i => i.itemId || i.id || i.name).join(','),
          notability: G.notability ? JSON.stringify(G.notability('player')) : null, lead: JSON.stringify(G.state.leadership || (G.state.ledger || {}).vector || null), pantry: Math.round(v.pantryKcal || 0), view: v.viewership || null, knows: JSON.stringify((G.state.codex || {}).contests || null),
          ac: ac ? { id: ac.contestId || ac.showId || ac.kind, idx: ac.phaseIdx, meter: ac.meter ? ac.meter.score : null, standing: ac.standing == null ? null : ac.standing, lead: ac.mawDist == null ? null : ac.mawDist, wounds: ac.wounds || 0 } : null };
      });
    },
    screen() {
      return page.evaluate(() => {
        const q = s => [...document.querySelectorAll(s)].filter(b => b.offsetParent);
        const box = document.querySelector('.pl-cx-body');
        const rows = q('[data-pl-contest]').map(b => { const r = b.getBoundingClientRect(); return { label: b.querySelector('span').textContent, top: r.top, bottom: r.bottom }; });
        return { place: !!document.querySelector('.pl-cx'), fight: !!document.querySelector('.pl-fc:not(.pl-cx)'), classic: !!document.querySelector('.field-layout,.contest-box'), title: (document.querySelector('.pl-title h1') || {}).textContent, text: box ? box.textContent : '', boxScrolls: box ? box.scrollHeight > box.clientHeight + 1 : false, boxH: box ? box.clientHeight : 0,
          rows, page: document.documentElement.scrollHeight, inner: innerHeight };
      });
    },
  };
  let out = null;
  try {
    await page.goto(base + '/');
    await page.waitForFunction(() => globalThis.Scattering && Scattering.Game && Scattering.Game.data && Scattering.Game.data.monsters, null, { timeout: 60000 });
    const key = await page.evaluate((o) => {
      const G = Scattering.Game;
      localStorage.setItem('oversight.playloop', o.view === 'place' ? 'on' : 'off');
      window.__seed(4242); // the page's own start draws a varying number: both views must start the same run
      G.genRoster('Columbus, Ohio'); G.newGame('Columbus, Ohio', null, G.generatedRoster[0].id); G.depart();
      G.state.worldMonsters = []; const s = G.state.scholar;
      s.day = 20; G.checkSystemArrival(); G.state.systemAnimationShown = true;
      s.knackChosen = true; s.knackChoices = null; s.abilityChoices = null;
      const c = G.progState(); if (o.id !== 'grave') c.crises = Object.assign(c.crises || {}, { 'first-grave': true, breach: true, 'blood-on-air': true }); // a run's first death, first breach and first death on air each open a card of their own over where you were
      if (o.arena) { s.inventory.push({ itemId: 'hunting_spear', name: 'Hunting spear', units: 1, unit: 'piece', kg: 1 }); s.equipped = s.equipped || {}; s.equipped.melee = { itemId: 'hunting_spear', name: 'Hunting spear' }; }
      if (o.id === 'dawn') G.state.pendingContest = { contestId: o.contest, participant: 'player', participants: ['player'], firesDay: 20 };
      if (Scattering.state.save(G.state) !== true) throw Error('save refused');
      return G.state.runKey;
    }, Object.assign({ view }, sc));
    trace.push({ height, scene: sc.id, view, prepared: 'new run, day 20, System arrived, the first grave, breach and death on air behind it' + (sc.arena ? ', hunting spear in hand' : '') });
    H.reload = async () => {
      await page.reload();
      await page.waitForFunction(() => document.querySelector('[data-load]'), null, { timeout: 60000 });
      await H.tap('button[data-load="' + key + '"]', true);
      await page.waitForTimeout(900);
    };
    await H.reload();
    await H.sheets();
    if (sc.id !== 'dawn') await page.evaluate((o) => {
      const G = Scattering.Game;
      window.__seed(77);
      const other = (G.state.village.roster || []).map(x => x.id || x).find(x => x !== G.villagerId && x !== 'player');
      if (o.id === 'tent') G.state.scholar.insideTent = { tx: G.map.px, ty: G.map.py, cx: 1, cy: 1 };
      if (o.id === 'show' || o.id === 'showwatch') { const was = G.showCastPull; G.showCastPull = () => ({ who: o.id === 'show' ? 'player' : other, why: 'debut' }); G.fireShow(G.showPool()[0]); G.showCastPull = was; }
      else if (o.id === 'summons') G.fireRatingsSummons();
      else G.contestInterruption(Object.assign({}, G.contestPool().find(x => x.id === (o.contest || o.id)), { givesChoice: true }), [o.id === 'watch' || o.id === 'grave' ? other : 'player']);
      Scattering.ui.rerender();
    }, sc);
    await page.waitForTimeout(500);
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

// Which choice a scene presses: the first at phase 0 (step in), then the
// last open one that is not a refusal: the same rule in both views.
function pick(labels, k) {
  if (k === 0) return 0;
  const open = labels.map((l, i) => ({ l, i })).filter(x => !/needs /.test(x.l));
  return (k % 2 ? open[0] : open[open.length - 1]).i;
}

async function playPlace(H, sc) {
  const { page, height: h } = H, steps = [];
  if (sc.id === 'dawn') {
    await H.tap('[data-pl="stay"]'); await H.sheets();
    for (let i = 0; i < 8 && await H.has('[data-plh-later]'); i++) await H.tap('[data-plh-later]');
    await H.tap('[data-pl="fire"]'); await H.tap('[data-pl="sleep"]'); await page.waitForTimeout(1200); await H.sheets();
  }
  let k = 0, reloaded = false;
  for (; k < 14; k++) {
    let v = await H.screen();
    if (v.fight || !v.rows.length) break;
    check(h, sc.id, `phase ${k}: drawn in the place screen, no classic screen`, v.place && !v.classic, v);
    check(h, sc.id, `phase ${k}: one phone screen`, v.page <= v.inner, { page: v.page, inner: v.inner });
    check(h, sc.id, `phase ${k}: every choice on it`, v.rows.every(r => r.top >= 0 && r.bottom <= v.inner + 0.5), v.rows);
    check(h, sc.id, `phase ${k}: its words keep room`, v.boxH >= 66 && v.text.length > 20, { boxH: v.boxH });
    if (k < 3) await H.shot('phase' + k);
    if (v.boxScrolls) {
      for (let i = 0; i < 12; i++) { if (await page.evaluate(() => { const b = document.querySelector('.pl-cx-body'); return b.scrollTop + b.clientHeight >= b.scrollHeight - 2; })) break; await H.swipeUp('.pl-cx-body'); }
      check(h, sc.id, `phase ${k}: swipes read the words to the end, the page stays`, await page.evaluate(() => { const b = document.querySelector('.pl-cx-body'); return b.scrollTop + b.clientHeight >= b.scrollHeight - 2 && scrollY === 0; }));
    }
    if (k === 1 || (k === 0 && /show|summons/.test(sc.id))) {
      const was = await H.state(), rows = v.rows.map(r => r.label).join('|');
      await H.reload(); reloaded = true;
      const now = await H.state(); v = await H.screen();
      check(h, sc.id, 'Continue in the middle: the same phase, choices and numbers', v.place && v.rows.map(r => r.label).join('|') === rows && JSON.stringify(now) === JSON.stringify(was), { was, now, rows, got: v.rows.map(r => r.label) });
      if (k === 1) await H.shot('continued');
    }
    const i = pick(v.rows.map(r => r.label), k);
    await page.evaluate(n => window.__seed(1000 + n), k);
    await H.tap(`[data-pl-contest="${i}"]`);
    steps.push({ i, label: v.rows[i].label, after: await H.state() });
  }
  if (sc.arena) {
    // The arena: the fight screen's own choices, by touch, to its end.
    let turns = 0, seen = false, pressed = 0, last = '', contd = false, gates = new Set();
    for (; turns < 600; turns++) {
      const f = await page.evaluate(() => {
        const G = Scattering.Game, live = !!(G.tbfight && !G.tbfight.over);
        const ids = [...document.querySelectorAll('[data-pl-fc]')].filter(b => b.offsetParent && !b.disabled).map(b => b.dataset.plFc);
        return { live, ids, fc: !!document.querySelector('.pl-fc:not(.pl-cx)'), classic: !!document.querySelector('.field-layout'), title: (document.querySelector('.pl-title h1') || {}).textContent, sign: (document.querySelector('[data-pl="signs"]') || {}).textContent || '', page: document.documentElement.scrollHeight, inner: innerHeight, over: G.over };
      });
      if (!f.live) break;
      if (!f.ids.length) { await page.waitForTimeout(250); continue; }
      const mm = /Gate \d of \d/.exec(f.sign); if (mm) gates.add(mm[0]);
      if (!f.fc || f.classic || f.page > f.inner || /escape/.test(f.ids.join())) { check(h, sc.id, 'arena turn drawn in the place screen, sealed, on one screen', false, f); break; }
      if (!seen) { seen = true; await page.waitForTimeout(3000); check(h, sc.id, 'the arena is drawn in the place screen under the contest\'s name', f.fc && !f.classic && f.title === v0name(sc), f); await H.shot('arena'); }
      if (pressed === (sc.id === 'pit' ? 0 : 1) && !contd) { // the pit can end on one blow
        contd = true;
        const snap = () => page.evaluate(() => { const G = Scattering.Game; return { arena: JSON.stringify(G.state.arenaContest), hp: G.tbFighter && G.tbFighter('p') ? G.tbFighter('p').hp : null, foes: ((G.tbfight || {}).fighters || []).filter(x => x.kind === 'monster').map(x => [x.key, x.hp, x.mx, x.my].join(':')).join(' '), fc: !!document.querySelector('.pl-fc:not(.pl-cx)'), classic: !!document.querySelector('.field-layout') }; });
        const was = await snap(); await H.reload(); const now = await snap();
        check(h, sc.id, 'Continue inside the arena: the same fight, still in the place screen', now.fc && !now.classic && now.arena === was.arena && now.hp === was.hp && now.foes === was.foes, { was, now });
        await H.shot('arena-continued'); continue;
      }
      const id = f.ids.find(x => /^act:strike/.test(x)) || f.ids.find(x => /^move:close/.test(x)) || f.ids.find(x => /^end/.test(x)) || f.ids[0];
      await H.tap(`[data-pl-fc="${id}"]`); pressed++; last = f.ids.join(' ') + ' -> ' + id;
    }
    check(h, sc.id, 'the arena was fought to its end by touch', seen && contd && pressed > 0 && turns < 600, { turns, pressed, contd, last, gates: [...gates] });
    trace.push({ height: h, scene: sc.id, arenaTouches: pressed, gates: [...gates] });
    await page.waitForTimeout(500);
  }
  const e = await page.evaluate(() => ({ done: !!document.querySelector('[data-pl="contest-done"]'), fallen: !!document.querySelector('.pl-fallen'), over: !!Scattering.Game.over, text: (document.querySelector('.pl-cx-body') || document.querySelector('.pl-fallen') || {}).textContent || '', page: document.documentElement.scrollHeight, inner: innerHeight, classic: !!document.querySelector('.field-layout') }));
  await page.waitForTimeout(2300); await H.shot('ending');
  check(h, sc.id, 'the ending is read on one screen (or the death is told by the fallen card)', (e.done && e.text.length > 20 && e.page <= e.inner) || e.fallen || e.over, e);
  check(h, sc.id, 'Continue was taken in the middle', reloaded);
  if (e.done) {
    await H.sheets(); await H.shot('ending-read');
    const own = await page.evaluate(() => window.__own);
    trace.push({ height: h, scene: sc.id, onEnding: [...new Set(own.map(x => x.words))] });
    check(h, sc.id, 'the ending\'s own cards come up on its picture, off its words and "Go on"', !own.some(x => x.on), own.filter(x => x.on).slice(0, 2));
    if (sc.id === 'pit') check(h, sc.id, 'control: the winner\'s card did come up', own.some(x => /You WIN\b/.test(x.words)), own.length);
    // What waited for the ending comes up over the next screen: watch where.
    await page.evaluate(() => {
      window.__late = [];
      const t0 = performance.now();
      const id = setInterval(() => {
        if (performance.now() - t0 > 4500) return clearInterval(id);
        for (const n of document.querySelectorAll('.drama-overlay > *')) {
          const words = n.textContent.replace(/\s+/g, ' ').trim(), a = n.getBoundingClientRect();
          if (!/[A-Za-z]{2}/.test(words) || !a.width) continue;
          const over = [...document.querySelectorAll('.pl button')].filter(b => { const q = b.getBoundingClientRect(); return b.offsetParent && q.left < a.right && q.right > a.left && q.top < a.bottom && q.bottom > a.top; }).map(b => b.textContent.trim().slice(0, 24));
          window.__late.push({ words: words.slice(0, 40), top: Math.round(a.top), over });
        }
      }, 60);
    });
    await H.tap('[data-pl="contest-done"]'); await H.sheets();
    const a = await page.evaluate(() => ({ cx: !!document.querySelector('.pl-cx'), pl: !!document.querySelector('.pl'), tent: !!Scattering.Game.state.scholar.insideTent, ac: Scattering.Game.state.activeContest }));
    if (sc.id === 'grave') check(h, sc.id, 'control: Go on opens the first grave, with its choices', !a.cx && a.pl && !!a.ac && a.ac.beatId === 'first-grave', a);
    else check(h, sc.id, 'Go on returns to where you were', !a.cx && (a.pl || a.tent) && !a.ac, a);
    await page.waitForTimeout(700); await H.shot('after');
    await page.waitForTimeout(3600);
    const late = await page.evaluate(() => window.__late), on = late.filter(x => x.over.length || x.top < 0), again = late.filter(x => /Broadcast over/.test(x.words));
    trace.push({ height: h, scene: sc.id, after: [...new Set(late.map(x => x.words + ' @' + x.top))] });
    check(h, sc.id, 'nothing that waited for the ending covers the next choices or leaves the screen', !on.length, on.slice(0, 2));
    check(h, sc.id, 'and it doesn\'t say again that the broadcast is over', !again.length, again.slice(0, 1));
  }
  trace.push({ height: h, scene: sc.id, kind: sc.kind, steps, ending: e });
  return { steps, ending: e };
}
const NAMES = {};
function v0name(sc) { return NAMES[sc.contest || sc.id]; }

async function playClassic(H, sc, steps) {
  const out = [];
  for (let k = 0; k < steps.length; k++) {
    if (!(await H.has('[data-contest-choice]'))) throw Error('classic: no choices at ' + k);
    // The place pass reloads in the middle; so does this one, at the same step.
    if (k === 1 || (k === 0 && /show|summons/.test(sc.id))) await H.reload();
    await H.page.evaluate(n => window.__seed(1000 + n), k);
    const sel = `[data-contest-choice="${steps[k].i}"]`;
    await H.page.locator(sel).first().evaluate(b => b.click()); // the old box pages its buttons; its handler is what is compared
    await H.page.waitForTimeout(350);
    out.push(await H.state());
  }
  return out;
}

(async () => {
  for (const c of JSON.parse(fs.readFileSync(path.join(ROOT, 'src/data/contests.json'), 'utf8'))) NAMES[c.id] = c.name;
  const srv = await serve(), base = 'http://127.0.0.1:' + srv.address().port;
  const browser = await pw.chromium.launch(Object.assign({ headless: true }, process.env.CHROME ? { executablePath: process.env.CHROME } : {}));
  try {
    for (const h of HEIGHTS) for (const sc of SCENES) {
      if (ONLY && !ONLY.includes(sc.id)) continue;
      const f0 = fail;
      const r = await session(browser, base, h, sc, 'place', H => playPlace(H, sc));
      if (r && sc.id !== 'dawn' && sc.id !== 'tent' && sc.id !== 'grave') {
        // The classic view, same start, same seeds, same choices.
        const old = await session(browser, base, h, sc, 'classic', H => playClassic(H, sc, r.steps));
        const diff = (old || []).findIndex((o, i) => JSON.stringify(o) !== JSON.stringify(r.steps[i].after));
        check(h, sc.id, 'the same choices give the same numbers as the classic screen, step by step', old && old.length === r.steps.length && r.steps.length > 0 && diff < 0, diff >= 0 ? { step: diff, classic: old[diff], place: r.steps[diff].after } : { steps: r.steps.length });
      }
      console.log(`${fail === f0 ? 'ok  ' : 'FAIL'} ${h} ${sc.id} (${sc.kind}): ${r ? r.steps.map(s => s.label.slice(0, 18)).join(' > ') : 'did not finish'}`);
    }
  } finally {
    await browser.close(); srv.close();
    fs.writeFileSync(path.join(OUT, 'trace.json'), JSON.stringify({ heights: HEIGHTS, pass, fail, trace }, null, 1));
  }
  console.log(`\ncontest-place-browser: ${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
