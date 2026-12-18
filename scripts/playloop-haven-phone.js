#!/usr/bin/env node
// playloop-haven-phone.js: the browser proof of the play loop's Haven, the
// Table and the wild's snares and stashes (ledger C8, C12, C13), on a phone
// screen with trusted touch (Playwright touchscreen / CDP touch events).
//
// Usage: node scripts/playloop-haven-phone.js PORT OUT_DIR [WIDTHxHEIGHT]
//   PORT     a disposable static server serving this checkout (no cache)
//   OUT_DIR  where screenshots and receipt.json go
// Needs `playwright` resolvable (NODE_PATH may point at an install).
//
// Prepared scenes (labelled in the receipt): a new expedition through the
// real start screens; then, set by script, the evening at Haven (dayPart 2),
// a beg at the gate, a resident's trust, a grave, the Table set (its seat
// read pinned full: the seat rules are test-table-seat-rules.js's), a snare
// in the pack and the bearer on wild ground. Everything after a scene is
// tapped. A step that fails is kept in the receipt with its screenshot.
'use strict';
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const PORT = +process.argv[2];
const OUT = path.resolve(process.argv[3] || '.');
const [W, H] = String(process.argv[4] || '390x844').split('x').map(Number);
fs.mkdirSync(OUT, { recursive: true });

const steps = [];
let shotN = 0;
(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: W, height: H }, hasTouch: true, isMobile: true, deviceScaleFactor: 1, serviceWorkers: 'block' });
  const page = await ctx.newPage();
  const cdp = await ctx.newCDPSession(page);
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  const warns = [];
  page.on('console', m => { if (m.type() === 'warning' || m.type() === 'error') warns.push(m.text().slice(0, 200)); });
  const tag = `${W}x${H}`;
  const shot = async (name) => { const f = `${String(++shotN).padStart(2, '0')}-${name}-${tag}.png`; await page.screenshot({ path: path.join(OUT, f) }); return f; };
  const step = async (name, fn) => {
    try { if (steps.length) await clearSheets(); } catch (e) { console.warn('sheets', e.message); }
    try { const r = await fn(); steps.push(Object.assign({ step: name, ok: true }, r || {})); console.log('ok - ' + name); }
    catch (e) { const f = await shot('FAIL-' + name.replace(/\W+/g, '-').slice(0, 40)); steps.push({ step: name, ok: false, error: e.message, shot: f }); console.log('FAIL - ' + name + ' :: ' + e.message); }
  };
  const G = (fn, arg) => page.evaluate(fn, arg);
  const rerender = () => G(() => globalThis.Scattering.ui.rerender());
  // A visible control by its text, inside the phone screen; scrolled to by a
  // touch swipe inside its own list (never a page scroll).
  async function control(text, sel) {
    const loc = page.locator(sel || 'button', { hasText: text }).filter({ visible: true }).first();
    await loc.waitFor({ state: 'visible', timeout: 5000 });
    // The list that scrolls it (overflow auto/scroll), if any: the control
    // must sit inside that list's window as well as inside the screen.
    const frame = () => loc.evaluate(el => {
      let s = el.parentElement;
      while (s && s !== document.body) { const o = getComputedStyle(s).overflowY; if ((o === 'auto' || o === 'scroll') && s.scrollHeight > s.clientHeight + 2) break; s = s.parentElement; }
      if (!s || s === document.body) return null;
      const r = s.getBoundingClientRect();
      return { top: r.top, bottom: r.bottom, x: r.x + r.width / 2 };
    });
    for (let i = 0; i < 10; i++) {
      const box = await loc.boundingBox();
      const f = await frame();
      const top = Math.max(0, f ? f.top : 0), bottom = Math.min(H, f ? f.bottom : H);
      if (box && box.y >= top - 1 && box.y + box.height <= bottom + 1) {
        // Let a swiped list come to rest before the tap.
        await page.waitForTimeout(250);
        const again = await loc.boundingBox();
        if (again && Math.abs(again.y - box.y) < 1) return { loc, box: again };
        continue;
      }
      if (!f) throw Error(`"${text}" is off the screen and in no scrolling list (y ${box && Math.round(box.y)})`);
      // Swipe inside that list, toward the control.
      const down = box.y + box.height > bottom;
      const a = f.top + (f.bottom - f.top) * 0.75, b = f.top + (f.bottom - f.top) * 0.25;
      await swipe(f.x, down ? a : b, down ? b : a);
    }
    throw Error(`"${text}" never came onto the screen`);
  }
  // A finger down and up: trusted CDP touch events, held as a finger is.
  async function touchTap(x, y) {
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
    await page.waitForTimeout(70);
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await page.waitForTimeout(500);
  }
  async function swipe(x, y1, y2) {
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y: y1 }] });
    for (let k = 1; k <= 6; k++) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x, y: y1 + (y2 - y1) * k / 6 }] });
    // Drag and hold before lifting, so the list does not fling: a tap on a
    // list still flinging (even too slowly to see) only stops it, and the
    // control under the finger gets no click (trace kept in the README).
    await page.waitForTimeout(300);
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await page.waitForTimeout(600);
  }
  async function tap(text, sel) {
    let { loc, box } = await control(text, sel);
    // The control must be at rest under the finger.
    for (let i = 0; i < 6; i++) { await page.waitForTimeout(300); const b = await loc.boundingBox(); if (b && Math.abs(b.y - box.y) < 1) break; box = b; }
    await loc.evaluate(el => { el.dataset.tapped = '1'; });
    await touchTap(box.x + box.width / 2, box.y + Math.min(box.height / 2, 20));
    // The press is done when the screen has redrawn (the tapped control is
    // gone) or, for a control that stays, after a short settle.
    await page.waitForFunction(() => !document.querySelector('[data-tapped="1"]'), null, { timeout: 2500 }).catch(() => null);
    await page.evaluate(() => { const e = document.querySelector('[data-tapped="1"]'); if (e) delete e.dataset.tapped; });
    await page.waitForTimeout(200);
    return box;
  }
  // A sheet the game draws over every screen (the System's offer, "Something
  // changed in you"): answered as a player would, its first choice tapped.
  async function clearSheets() {
    const seen = [];
    for (let i = 0; i < 4; i++) {
      await page.waitForTimeout(400);
      const open = await G(() => { const r = document.getElementById('sheet-root'); return !!(r && r.offsetHeight > 50 && r.innerText.trim()); });
      if (!open) break;
      const title = await G(() => document.getElementById('sheet-root').innerText.split('\n')[0].slice(0, 60));
      const b = page.locator('#sheet-root button, #sheet-root [role="button"]').filter({ visible: true }).first();
      const box = await b.boundingBox();
      if (!box) break;
      await touchTap(box.x + box.width / 2, Math.min(box.y + box.height / 2, H - 4));
      seen.push(title);
    }
    return seen;
  }
  const docFits = () => G(() => ({ scrollH: document.documentElement.scrollHeight, innerH: window.innerHeight }));

  await page.goto(`http://127.0.0.1:${PORT}/index.html`);
  await page.waitForSelector('#b-new', { timeout: 90000 });

  await step('a new expedition through the start screens', async () => {
    await page.tap('#b-new'); await page.waitForTimeout(600);
    for (let i = 0; i < 14; i++) {
      if (await G(() => document.body.classList.contains('playloop'))) break;
      const picks = await page.$$('.itempick[aria-pressed="false"]');
      const go = await page.$('#b-go');
      if (picks.length && go && await go.isDisabled()) {
        // Each pick redraws the screen: find the next one afresh.
        for (let k = 0; k < 5; k++) { const c = page.locator('.itempick[aria-pressed="false"]').first(); await c.tap(); await page.waitForTimeout(200); if (!await page.$('#b-go') || !await page.locator('#b-go').isDisabled()) break; }
        continue;
      }
      const b = page.locator('button').filter({ visible: true }).first();
      await b.tap(); await page.waitForTimeout(700);
    }
    if (!await G(() => document.body.classList.contains('playloop'))) throw Error('never reached the play loop');
    await page.waitForTimeout(1500);
    const sheets = await clearSheets();
    return { sheetsAnswered: sheets, shot: await shot('start') };
  });

  if (!steps[0].ok) { fs.writeFileSync(path.join(OUT, `receipt-${tag}.json`), JSON.stringify({ viewport: tag, steps, pageErrors: errors }, null, 1)); await browser.close(); process.exit(1); }

  // ---- the evening: an ask ----
  await step('prepared: the evening at Haven, a beg at the gate', async () => {
    await G(() => { const g = globalThis.Scattering.Game; if (g.state.journey) g.journeyEnd(); g.dayPart = 2; const ov = g.state.otherVillages[0]; g.state.pendingBeg = { speaker: 'Mara', villageId: ov.id, amount: 1500, day: g.state.scholar.day }; });
    await rerender();
    await control('Refuse');
    const txt = await G(() => (document.querySelector('.pl-ask') || {}).innerText || '');
    if (!/begs food/.test(txt)) throw Error('no beg card: ' + txt.slice(0, 120));
    // One phone screen: the ask card and its controls fit without scrolling.
    const fits = await docFits();
    if (fits.scrollH > fits.innerH + 1) throw Error('the ask card runs ' + (fits.scrollH - fits.innerH) + 'px past the screen');
    return { shot: await shot('ask-beg'), fits };
  });
  await step('tap Refuse: answerBeg ran, the beg is gone', async () => {
    await tap('Refuse');
    const left = await G(() => !!globalThis.Scattering.Game.state.pendingBeg);
    if (left) throw Error('pendingBeg still set');
    return { shot: await shot('ask-answered') };
  });

  // ---- the people and a conversation ----
  await step("tap Haven's people: the list", async () => {
    // What the refusal brought on (raiders at the treeline) can wait: put
    // off any ask still open, as a player would with "Not now".
    const putOff = [];
    for (let i = 0; i < 6 && await page.locator('.pl-ask').count(); i++) { putOff.push(await G(() => document.querySelector('.pl-ask .pl-eyebrow').innerText)); await tap('Not now'); }
    await tap("Haven's people");
    const n = await G(() => document.querySelectorAll('[data-plh-person]').length);
    if (!n) throw Error('no people listed');
    return { people: n, putOff, shot: await shot('people-list'), fits: await docFits() };
  });
  await step('tap a person: their card', async () => {
    const name = await G(() => document.querySelector('[data-plh-person]').innerText.split('\n')[0]);
    await tap(name);
    await control('Talk');
    return { person: name, shot: await shot('person-card') };
  });
  await step('tap Talk, then a reply: the conversation takes a turn', async () => {
    const vid = await G(() => globalThis.Scattering.PlayLoopHaven.ui.vid);
    await tap('Talk');
    const before = await G(v => (globalThis.Scattering.Game.convoUI(v).transcript || []).length, vid);
    await shot('talk-open');
    const reply = await G(() => { const b = [...document.querySelectorAll('[data-plh-reply]')].find(x => x.dataset.plhReply !== 'leave'); return b ? b.innerText.split('\n')[0] : null; });
    if (!reply) throw Error('no reply offered');
    await tap(reply.slice(0, 25));
    const after = await G(v => (globalThis.Scattering.Game.convoUI(v).transcript || []).length, vid);
    if (!(after > before)) throw Error(`transcript ${before} -> ${after}`);
    const f = await shot('talk-reply');
    await tap('End it');
    const active = await G(v => !!globalThis.Scattering.Game.convoUI(v).active, vid);
    if (active) throw Error('conversation still open after End it');
    return { transcript: [before, after], shot: f };
  });

  // ---- naming ----
  await step('prepared: an adult who trusts you; tap "Can I call you something?", type, Bestow', async () => {
    const vid = await G(() => { const g = globalThis.Scattering.Game; const p = g.havenPeople().find(x => g.npcAge(x.vid) >= 18 && !(g.getPerson(x.vid) || {}).calledName); g.state.village.trust[p.vid] = 95; g.state.systemArrived = true; const PLH = globalThis.Scattering.PlayLoopHaven; PLH.ui.open = 'person'; PLH.ui.vid = p.vid; PLH.ui.result = null; return p.vid; });
    await rerender();
    await tap('Can I call you something?');
    await page.locator('#plh-usename').waitFor({ state: 'visible', timeout: 4000 });
    const f1 = await shot('name-card');
    await page.locator('#plh-usename').tap();
    await page.keyboard.type('Wren');
    await tap('Bestow it');
    const called = await G(v => (globalThis.Scattering.Game.getPerson(v) || {}).calledName, vid);
    if (called !== 'Wren') throw Error('calledName ' + called);
    return { shot: f1, shot2: await shot('named') };
  });

  // ---- the fire: a grave ----
  await step('prepared: a grave; tap "Say a few words" in the list', async () => {
    const gid = await G(() => { const g = globalThis.Scattering.Game; const p = g.havenPeople().slice(-1)[0]; const gr = g.createGrave({ kind: 'villager', villagerId: p.vid, cause: 'the cold' }); const PLH = globalThis.Scattering.PlayLoopHaven; PLH.ui.open = 'list'; PLH.ui.result = null; return gr && gr.id; });
    await rerender();
    await tap('Say a few words');
    const paid = await G(id => !!(globalThis.Scattering.Game.graves().find(x => x.id === id) || {}).respectsPaid, gid);
    if (!paid) throw Error('respects not paid');
    return { shot: await shot('grave-words') };
  });

  // ---- the wild: a snare and a stash ----
  await step('prepared: a snare in the pack, the bearer on wild ground; "Set a snare" is on top; tap it', async () => {
    const at = await G(() => {
      const g = globalThis.Scattering.Game, s = g.state.scholar;
      s.tableChoices = null; g.over = false;
      s.tools = [{ recipeId: 'snare', uses: 10, name: 'Snare' }];
      s.inventory.push({ name: 'Hazelnuts', kcalEach: 100, units: 4, kg: 0.1, spoilDay: 9999 });
      const tiles = g.map.tiles; let w = null;
      for (let y = 0; y < tiles.length && !w; y++) for (let x = 0; x < tiles[y].length && !w; x++) if (g.isWildTile(x, y) && Math.abs(x - 4) + Math.abs(y - 4) === 1) w = { x, y };
      g.map.px = w.x; g.map.py = w.y; g.dayPart = 1;
      g.state.journey = { kind: 'forage', path: [w], at: 1, startDay: s.day };
      try { g.markSeen(w.x, w.y, 'walked'); } catch (e) { /* known anyway */ }
      return w;
    });
    await rerender();
    const mode = await G(() => document.querySelector('.pl') ? 'pl' : 'none');
    // The place's own actions come first; the field's are under "More here".
    // A snare in the pack is a decision here and now: its row is on top,
    // not under "More here".
    if (!await page.locator('button', { hasText: 'Set a snare' }).filter({ visible: true }).count()) throw Error('"Set a snare" is not on the place screen (under "More here"?)');
    const f = await shot('place-snare');
    await tap('Set a snare');
    const set = await G(w => (globalThis.Scattering.Game.tileAt(w.x, w.y).traps || []).some(t => t.recipeId === 'snare' && !t.owner), at);
    if (!set) throw Error('no snare on the tile after the tap; log: ' + JSON.stringify(await G(() => (globalThis.Scattering.Game.log || []).slice(-3).map(l => String(l.text || l).slice(0, 90)))));
    return { at, mode, shot: f, shot2: await shot('place-snare-set') };
  });
  await step('tap "Bury a stash here", then the hazelnuts; "Dig up your stash" is on top', async () => {
    if (!await page.locator('button', { hasText: 'Bury a stash here' }).filter({ visible: true }).count()) await tap('More here');
    await tap('Bury a stash here');
    await tap('Bury 4× Hazelnuts');
    const n = await G(() => (globalThis.Scattering.Game.playerCaches() || []).length);
    if (!n) throw Error('no stash');
    // Standing on your own stash is a decision here and now: digging it up
    // is on top, not under "More here".
    // Among the place's choices, before the "More here" fold (the first three).
    const at = await G(() => [...document.querySelectorAll('.pl-place .pl-choice, .pl .pl-choice')].findIndex(b => /Dig up your stash/.test(b.innerText)));
    if (at < 0 || at > 2) throw Error('"Dig up your stash" is choice ' + at + ', not among the first three');
    return { shot: await shot('place-stash'), digOnTop: true };
  });
  await step('the map marks your snare and your stash', async () => {
    const marks = await G(() => ({ snare: document.querySelectorAll('.pl-mark-snare.mine').length, stash: document.querySelectorAll('.pl-mark-stash').length }));
    if (!marks.snare || !marks.stash) {
      // The dawn map: home, the next morning.
      await G(() => { const g = globalThis.Scattering.Game; g.state.journey = null; g.map.px = g.state.village.px ?? 4; g.map.py = g.state.village.py ?? 4; g.dayPart = 0; });
      await rerender();
    }
    const m2 = await G(() => ({ snare: document.querySelectorAll('.pl-mark-snare.mine').length, stash: document.querySelectorAll('.pl-mark-stash').length }));
    if (!m2.snare || !m2.stash) throw Error('marks ' + JSON.stringify(m2));
    return { marks: m2, shot: await shot('map-marks') };
  });

  // ---- the Table ----
  // The seat is a standing row in Haven's people once the Table is set, never
  // an evening ask (Steve 2026-12-17).
  await step('prepared: the Table set; Haven\'s people, tap "Take your seat at the Table"', async () => {
    await G(() => {
      const g = globalThis.Scattering.Game, s = g.state.scholar, pg = g.progState();
      g.state.journey = null; g.map.px = g.state.village.px ?? 4; g.map.py = g.state.village.py ?? 4; g.dayPart = 2;
      g.tableSeat = () => ({ seat: 'full', detail: {} });
      s.day = Math.max(s.day, 100); s.health = 100; s.insideHaven = true;
      g.state.systemArrived = true; g.state.networkLive = true; g.state.nationalLive = true;
      pg.arc = 4; pg.tableWaiting = true; pg.tableDone = false; pg.table = {};
      const PLH = globalThis.Scattering.PlayLoopHaven; PLH.ui.open = null; PLH.ui.result = null;
      g.state.pendingBeg = null;
    });
    await rerender();
    // The evening's asks first; put them off.
    for (let i = 0; i < 6; i++) {
      const eb = await G(() => (document.querySelector('.pl-ask .pl-eyebrow') || {}).innerText || '');
      if (!eb) break;
      await tap('Not now');
    }
    await tap("Haven's people");
    await control('Take your seat at the Table');
    const f = await shot('table-row');
    await tap('Take your seat at the Table');
    const tc = await G(() => (globalThis.Scattering.Game.state.scholar.tableChoices || {}).options || []);
    if (!tc.some(o => /^seat:/.test(o.id))) throw Error('no seat-taker choice: ' + JSON.stringify(tc));
    const drawn = await G(() => !!document.querySelector('.pl-table') && !document.querySelector('.sheet:not(.hidden) [data-table-opt]'));
    if (!drawn) throw Error('the Table is not drawn as the play loop screen');
    return { shot: f, shot2: await shot('table-seat'), fits: await docFits() };
  });
  await step('tap "Sit yourself", then a door: the sitting goes on in the play loop', async () => {
    await tap('Sit yourself');
    const done = await G(() => !!globalThis.Scattering.Game.progState().tableDone);
    if (!done) throw Error('the seat was not taken');
    const doors = await G(() => ((globalThis.Scattering.Game.state.scholar.tableChoices || {}).options || []).map(o => o.label));
    const f = await shot('table-doors');
    if (!doors.length) throw Error('no doors');
    await tap(doors[0].slice(0, 22));
    const after = await G(() => { const tc = globalThis.Scattering.Game.state.scholar.tableChoices; return { phase: globalThis.Scattering.Game.tableState().phase, n: tc && tc.options ? tc.options.length : 0 }; });
    return { doors, after, shot: f, shot2: await shot('table-beat') };
  });

  fs.writeFileSync(path.join(OUT, `receipt-${tag}.json`), JSON.stringify({ viewport: tag, port: PORT, steps, pageErrors: errors }, null, 1));
  await browser.close();
  const bad = steps.filter(s => !s.ok).length;
  console.log(`\n${steps.length - bad} passed, ${bad} failed; page errors ${errors.length}`);
  process.exit(bad ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
