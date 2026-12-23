#!/usr/bin/env node
// New and changed screens at 390x736 and 390x844 (w11, 2026-12-23, phone-final).
// Trusted CDP touch for every press; PREPARED SCENES are labelled in the
// report (Game API calls before or between presses, then S.ui.rerender()).
// Usage: PLAYWRIGHT=<pkg> CHROME=<exe> node screens.js <root> <outDir> <midrun.json>
'use strict';
const path = require('path'), fs = require('fs'), http = require('http');
const ROOT = path.resolve(process.argv[2]), OUT = path.resolve(process.argv[3]), MID = process.argv[4], EARLY = process.argv[5];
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
const report = [];

async function session(browser, base, height, name, body) {
  const ctx = await browser.newContext({ viewport: { width: 390, height }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, serviceWorkers: 'block' });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(String(e && e.message || e)));
  const c = await ctx.newCDPSession(page);
  await c.send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
  await page.addInitScript((seed) => {
    let a = seed >>> 0;
    Math.random = function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
    window.fieldTouches = [];
    document.addEventListener('pointerdown', e => { if (e.pointerType === 'touch') window.fieldTouches.push({ trusted: e.isTrusted }); }, true);
  }, SEED);
  fs.mkdirSync(path.join(OUT, 'shots'), { recursive: true });
  const H = {
    page, height, prepared: [],
    async tap(selector) {
      const el = page.locator(selector).first();
      const r = await el.boundingBox();
      if (!r || r.y < 0 || r.y + r.height > height || r.x < 0 || r.x + r.width > 390) throw Error('Offscreen or missing control ' + selector + ' ' + JSON.stringify(r));
      const hit = await el.evaluate(e => { const r = e.getBoundingClientRect(), at = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return at === e || e.contains(at); });
      if (!hit) throw Error('Covered control ' + selector);
      await c.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: r.x + r.width / 2, y: r.y + r.height / 2 }] });
      await c.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
      await page.waitForTimeout(500);
    },
    async has(selector) { return page.evaluate(s => [...document.querySelectorAll(s)].some(b => b.offsetParent), selector); },
    // Bring an element into view inside its own scrolling list by slow touch swipes.
    async swipeTo(selector) {
      for (let i = 0; i < 45; i++) {
        const st = await page.evaluate((sel) => {
          const e = document.querySelector(sel); if (!e) return null;
          const r = e.getBoundingClientRect(), at = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2);
          let s = e.parentElement; while (s && s !== document.body) { const cs = getComputedStyle(s); if (/(auto|scroll)/.test(cs.overflowY) && s.scrollHeight > s.clientHeight) break; s = s.parentElement; }
          const b = (s && s !== document.body ? s : document.documentElement).getBoundingClientRect();
          return { ok: r.top >= b.top - 1 && r.bottom <= b.bottom + 1 && r.top >= 0 && r.bottom <= innerHeight && (at === e || e.contains(at)), y: r.top, top: Math.max(0, b.top), bottom: Math.min(innerHeight, b.bottom) };
        }, selector);
        if (!st) throw Error('missing ' + selector);
        if (st.ok) return;
        const x = 195, down = st.y > (st.top + st.bottom) / 2;
        const a = down ? st.top + (st.bottom - st.top) * 0.75 : st.top + (st.bottom - st.top) * 0.25;
        const b = down ? st.top + (st.bottom - st.top) * 0.3 : st.top + (st.bottom - st.top) * 0.7;
        await c.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y: a }] });
        for (let k = 1; k <= 10; k++) { await c.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x, y: a + (b - a) * k / 10 }] }); await page.waitForTimeout(25); }
        await page.waitForTimeout(250);
        await c.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
        await page.waitForTimeout(500);
      }
      throw Error('not reachable ' + selector);
    },
    async answerSheets() {
      for (let i = 0; i < 4; i++) { if (!(await H.has('[data-sheetbtn]'))) return; await H.tap('[data-sheetbtn]'); }
    },
    async prep(label, fn, arg) { H.prepared.push(label); return page.evaluate(fn, arg); },
    // Screenshot and the phone checks: no page scroll, the target on screen,
    // uncovered, and its text not clipped (scroll size larger than its box).
    async shot(label, target) {
      const file = path.join(OUT, 'shots', `${name}-${label.replace(/\W+/g, '-')}-${height}.png`);
      const r = await page.evaluate((target) => {
        const d = document;
        const clipped = (el) => [el, ...el.querySelectorAll('*')].filter(x => x.offsetParent && (x.scrollHeight > x.clientHeight + 2 || x.scrollWidth > x.clientWidth + 2) && !/(auto|scroll)/.test(getComputedStyle(x).overflowY) && getComputedStyle(x).overflow !== 'visible').map(x => ({ tag: x.tagName, cls: x.className, text: x.innerText.slice(0, 90), sh: x.scrollHeight, ch: x.clientHeight, sw: x.scrollWidth, cw: x.clientWidth }));
        let t = null;
        if (target) {
          const e = typeof target === 'string' ? d.querySelector(target) : null;
          const el = e || [...d.querySelectorAll('button,p,div,small,span')].filter(x => x.offsetParent && x.innerText && x.innerText.includes(target.text)).sort((a, b) => a.innerText.length - b.innerText.length)[0];
          if (el) {
            const b = el.getBoundingClientRect(), at = d.elementFromPoint(b.x + b.width / 2, Math.min(innerHeight - 1, b.y + b.height / 2));
            t = { text: el.innerText.replace(/\s+/g, ' ').slice(0, 300), top: Math.round(b.top), bottom: Math.round(b.bottom), onScreen: b.top >= 0 && b.bottom <= innerHeight, uncovered: !!at && (at === el || el.contains(at) || at.contains(el)), disabled: !!el.disabled, cls: el.className, clipped: clipped(el) };
          } else t = { missing: true };
        }
        return { scrollH: d.documentElement.scrollHeight, inner: innerHeight, scrolled: scrollY, target: t, touches: (window.fieldTouches || []).length, trusted: (window.fieldTouches || []).every(x => x.trusted) };
      }, target || null);
      await page.screenshot({ path: file });
      const row = Object.assign({ scene: name, label, height, shot: path.basename(file), prepared: H.prepared.slice() }, r);
      report.push(row);
      console.log(`${height} ${name} / ${label}: page ${r.scrollH}/${r.inner}${r.target ? ' target ' + JSON.stringify({ on: r.target.onScreen, unc: r.target.uncovered, dis: r.target.disabled, clip: (r.target.clipped || []).length, missing: r.target.missing }) : ''}`);
      return row;
    },
  };
  try {
    await page.goto(base + '/');
    await page.waitForFunction(() => globalThis.Scattering && Scattering.Game && Scattering.Game.data && Scattering.Game.data.monsters, null, { timeout: 60000 });
    await body(H);
  } catch (e) {
    console.log(`${height} ${name}: FAILED ${e.message}`);
    report.push({ scene: name, height, failed: e.message, prepared: H.prepared });
    try { await page.screenshot({ path: path.join(OUT, 'shots', `${name}-FAILED-${height}.png`) }); } catch (e2) { console.warn(e2.message); }
  } finally {
    if (errors.length) report.push({ scene: name, height, pageErrors: errors.slice(0, 5) });
    await ctx.close();
  }
}

// Load a mid-run save blob through the game's own save (index and all), then Continue.
async function loadMid(H, blob) {
  const key = await H.prep('mid-run save (real playloop sim, seed in the file name) written through Scattering.state.save; its never-answered first-knack sheet marked chosen', (json) => {
    localStorage.setItem('oversight.playloop', 'on');
    const st = JSON.parse(json);
    // The playloop bot never answers the first-knack sheet and its slots fill from other grants;
    // the modal sheet then reopens on every refresh and every pick fails (reported). Settled here.
    if (st.scholar && !st.scholar.knackChosen) { st.scholar.knackChosen = true; st.scholar.knackChoices = null; }
    const ok = Scattering.state.save(st);
    if (ok !== true) throw Error('save refused ' + ok);
    return st.runKey;
  }, blob);
  await H.page.reload();
  await H.page.waitForFunction(() => document.querySelector('[data-load]'), null, { timeout: 60000 });
  await H.tap('button[data-load="' + key + '"]');
  await H.page.waitForTimeout(1500);
  await H.answerSheets();
}

// PREPARED: both mid-run saves have every neighbour linked to Haven, so one
// neighbour's links are ended (status 'ended') and it is dropped from allies.
async function unlinkOne(H) {
  return H.prep('one neighbour unlinked (its Haven links set to status ended, dropped from allies): every neighbour in the sim saves was linked', () => {
    const G = Scattering.Game, ovs = (G.state.otherVillages || []).filter(v => v.id !== 'haven' && (!G.knowsVillage || G.knowsVillage(v)));
    const o = ovs[ovs.length - 1]; if (!o) throw Error('no known neighbour');
    for (const l of G.hierarchyState()) if ([l.primary, l.subordinate, l.a, l.b].includes(o.id)) l.status = 'ended';
    const ms = G.mshipState(); ms.allies = (ms.allies || []).filter(x => x !== o.id);
    return { id: o.id, name: o.name, linked: !!G.linkWith(o.id), allied: !!(G.isAllied && G.isAllied('haven', o.id)) };
  });
}

// PREPARED: the sim's counter holds a 37-item haul, and Haven's people shows
// only once the counter card is gone; the counter is emptied (labelled).
async function clearCounter(H) {
  for (let i = 0; i < 4; i++) {
    if (await H.has('.pl-counter')) {
      await H.prep('the counter haul cleared (prepStash emptied) so the evening shows Haven\'s people', () => { const G = Scattering.Game; G.prepStash().length = 0; (Scattering.ui && Scattering.ui.rerender && Scattering.ui.rerender()); return true; });
      await H.page.waitForTimeout(500); continue;
    }
    if (await H.has('[data-pl="garden-x"]')) { H.prepared.push('garden card put off with Not now (touch)'); await H.tap('[data-pl="garden-x"]'); continue; }
    if (await H.has('[data-pl-feed="close"]')) { H.prepared.push('feed card put off with Not now (touch)'); await H.tap('[data-pl-feed="close"]'); continue; }
    return;
  }
}
async function toEvening(H) {
  for (let i = 0; i < 3; i++) {
    if (await H.has('.pl-evening')) break;
    if (await H.has('[data-pl="stay"]')) { await H.tap('[data-pl="stay"]'); await H.answerSheets(); continue; }
    if (await H.has('[data-pl="home"]')) { await H.tap('[data-pl="home"]'); await H.answerSheets(); continue; }
    await H.page.waitForTimeout(500);
  }
  if (!(await H.has('.pl-evening'))) throw Error('no evening screen');
  // Pending evening asks come before Haven's people; answer each 'Not now' by touch.
  for (let i = 0; i < 8 && await H.has('[data-plh-later]'); i++) { H.prepared.push('evening ask put off with Not now (touch)'); await H.tap('[data-plh-later]'); await H.answerSheets(); }
}

async function scenesMid(browser, base, height, blob, early) {
  // ---- the fire with many rows (mid-run, untouched) ----
  await session(browser, base, height, 'fire-list', async (H) => {
    await loadMid(H, blob);
    await toEvening(H); await clearCounter(H);
    await H.tap('[data-plh="list"]');
    const r = await H.shot('list top', '.pl-people');
    r.rows = await H.page.evaluate(() => [...document.querySelectorAll('.pl-people .pl-choices button')].length);
    r.groups = await H.page.evaluate(() => [...document.querySelectorAll('.pl-people .pl-group')].map(g => g.innerText));
    const last = await H.page.evaluate(() => { const b = [...document.querySelectorAll('.pl-people .pl-choices button')].pop(); if (b) b.setAttribute('data-proof', 'last'); return !!b; });
    if (last) { await H.swipeTo('[data-proof="last"]'); await H.shot('list end', '[data-proof="last"]'); }
  });
  // ---- a closed understanding row (early run: no links yet) ----
  await session(browser, base, height, 'understanding', async (H) => {
    await loadMid(H, early);
    await toEvening(H); await clearCounter(H);
    await unlinkOne(H);
    await H.prep('one neighbour\'s regard set to 5 (so its understanding row is closed by the regard rule)', () => {
      const G = Scattering.Game, ovs = G.state.otherVillages || [];
      const o = ovs.find(v => !(G.isAllied && G.isAllied('haven', v.id)) && !(G.linkWith && G.linkWith(v.id)));
      if (!o) throw Error('no unallied neighbour');
      o.opinion = 5; window.__closed = o.id;
      return { id: o.id, name: o.name, block: G.allianceBlock ? G.allianceBlock(o.id) : null };
    });
    await H.tap('[data-plh="list"]');
    const rows = 0;
    await H.page.evaluate((id) => { const b = document.querySelector('[data-plh-gather="understanding:' + id + '"]'); if (b) b.setAttribute('data-proof', 'closed'); }, await H.page.evaluate(() => window.__closed));
    if (!(await H.page.$('[data-proof="closed"]'))) throw Error('no understanding row for the closed neighbour');
    await H.swipeTo('[data-proof="closed"]');
    const r = await H.shot('closed understanding', '[data-proof="closed"]');
    r.rows = rows;
  });
  // ---- the courting warning ----
  await session(browser, base, height, 'courting', async (H) => {
    await loadMid(H, blob);
    await toEvening(H);
    const said = await H.prep('an ally\'s regard set to 12, a second neighbour on the cooperation road allied to it; then the rivals\' daily courting check (_rivalCourts) is run', () => {
      const G = Scattering.Game, ovs = G.state.otherVillages || [], ms = G.mshipState();
      let o = ovs.find(v => (ms.allies || []).includes(v.id));
      if (!o) { o = ovs[0]; ms.allies = (ms.allies || []).concat(o.id); }
      const by = ovs.find(v => v !== o && v.id !== 'haven');
      o.opinion = 12;
      by.allies = by.allies || []; if (!by.allies.includes(o.id)) by.allies.push(o.id);
      G._rivalOf(by).road = 'cooperation';
      const R = G.rivalsState(); if (R.courts) delete R.courts[o.id];
      const n0 = R.log.length;
      G._rivalCourts(ovs, G.state.scholar.day);
      (Scattering.ui && Scattering.ui.rerender && Scattering.ui.rerender());
      return { log: R.log.slice(n0), atHaven: G.scholarAtHaven(), o: o.name, by: by.name };
    });
    await H.page.waitForTimeout(500); await H.answerSheets();
    const r = await H.shot('evening line', { text: 'is courting' });
    r.said = said;
    await H.tap('.pl-line'); await H.shot('line opened', { text: 'is courting' });
    await H.tap('[data-pl="fire"]'); await H.page.waitForTimeout(900); await H.answerSheets();
    await H.shot('at the fire', { text: 'is courting' });
  });
  // ---- the villager's link suggestion, in the play loop's talk ----
  await session(browser, base, height, 'link-raise', async (H) => {
    await loadMid(H, early);
    await toEvening(H); await clearCounter(H);
    await unlinkOne(H);
    const who = await H.prep('every resident at the fire given a pending link raise toward a neighbour Haven is not linked or allied with (linkRaises + talkRequests, line from linkRaiseLine)', () => {
      const G = Scattering.Game, v = G.state.village, ovs = G.state.otherVillages || [];
      const o = ovs.find(x => !(G.isAllied && G.isAllied('haven', x.id)) && !(G.linkWith && G.linkWith(x.id)));
      if (!o) throw Error('no neighbour to raise');
      const ppl = G.havenPeople() || [];
      v.linkRaises = v.linkRaises || {}; v.talkRequests = v.talkRequests || {};
      for (const p of ppl) {
        const pend = { vid: p.vid, villageId: o.id, day: G.state.scholar.day, kind: 'link' };
        v.linkRaises[p.vid] = pend;
        pend.line = G.linkRaiseLine(p.vid);
        v.talkRequests[p.vid] = { line: '__NAME__: ' + pend.line, day: G.state.scholar.day, linkRaise: true };
      }
      (Scattering.ui && Scattering.ui.rerender && Scattering.ui.rerender());
      return { village: o.name, people: ppl.length, line: v.linkRaises[ppl[0].vid].line };
    });
    await H.tap('[data-plh="list"]');
    const vid = await H.page.evaluate(() => { const b = document.querySelector('[data-plh-person]'); return b && b.dataset.plhPerson; });
    await H.swipeTo('[data-plh-person="' + vid + '"]');
    await H.tap('[data-plh-person="' + vid + '"]');
    await H.shot('person card', '.pl-person');
    const talk = await H.page.evaluate(() => { const b = [...document.querySelectorAll('[data-plh-do]')].find(x => /talk/i.test(x.dataset.plhDo) || /^Talk/.test(x.innerText.trim())); if (b) b.setAttribute('data-proof', 'talk'); return !!b; });
    if (!talk) throw Error('no Talk on the person card');
    await H.swipeTo('[data-proof="talk"]');
    await H.tap('[data-proof="talk"]');
    await H.page.waitForTimeout(800);
    const r = await H.shot('talk', { text: "bound to us" });
    r.who = who;
  });
  // ---- a place in the day with two titans located (self bar on the place screen) ----
  await session(browser, base, height, 'place-titans', async (H) => {
    await loadMid(H, blob);
    for (let i = 0; i < 6 && !(await H.has('[data-pl-kind]')); i++) {
      if (await H.has('[data-pl="stay"]')) { await H.tap('[data-pl="stay"]'); await H.answerSheets(); continue; }
      if (await H.has('[data-pl="rest"]')) { await H.tap('[data-pl="rest"]'); await H.answerSheets(); continue; }
      for (const b of ['fire', 'sleep']) if (await H.has('[data-pl="' + b + '"]')) { await H.tap('[data-pl="' + b + '"]'); await H.page.waitForTimeout(900); await H.answerSheets(); }
      await H.page.waitForTimeout(500);
    }
    await H.shot('dawn', '[data-pl="setout"]');
    const k = await H.page.evaluate(() => { const b = document.querySelector('[data-pl-kind]'); return b && b.dataset.plKind; });
    if (!k) throw Error('no dawn kinds');
    await H.tap('[data-pl-kind="' + k + '"]'); await H.answerSheets();
    await H.tap('[data-pl="setout"]'); await H.page.waitForTimeout(900); await H.answerSheets();
    await H.shot('place', '.pl-foot-row');
  });
  // ---- the hearth when cold ----
  await session(browser, base, height, 'hearth-cold', async (H) => {
    await loadMid(H, blob);
    await H.prep('the hearth set cold (v.hearth.cold, no logs in the pile or the stash) and the counter holding only a cleaned deer haunch (the sim haul set aside)', () => {
      const G = Scattering.Game, s = G.state.scholar, v = G.state.village;
      v.wood = 0; const m = G.stashState().materials; m.wood = 0; m.branch = 0;
      v.hearth = { cold: true, owed: 0, since: s.day, cause: 'no-hands' };
      G.prepStash().length = 0; G.prepStash().push({ id: 'meat_deer', itemId: 'meat_deer', plantId: 'meat_deer', name: 'Deer meat', foodKind: 'meat', foodState: 'cleaned', kcalEach: 900, units: 1, rawKcal: 900, spoilDay: s.day + 5 });
      v.counterHands = { mode: 'off' };
      (Scattering.ui && Scattering.ui.rerender && Scattering.ui.rerender());
      return { lit: G.havenHearthLit(), opts: (G.prepCounter ? null : null) };
    });
    await H.answerSheets(); await toEvening(H);
    await H.shot('evening, cold hearth', { text: 'hearth is cold' });
    if (await H.has('[data-pl="counter-more"]')) { await H.tap('[data-pl="counter-more"]'); await H.page.waitForTimeout(400);
      const has = await H.page.evaluate(() => { const b = [...document.querySelectorAll('.pl-counter button')].find(x => /hearth is cold/i.test(x.innerText)); if (b) b.setAttribute('data-proof', 'cold'); return !!b; });
      if (has) await H.swipeTo('[data-proof="cold"]');
      await H.shot('counter opened', has ? '[data-proof="cold"]' : { text: 'hearth is cold' }); }
  });
}

async function scenesFinal2(browser, base, height, blob) {
  // ---- the pantry list after a league granary draw (prepared) ----
  if (!/board/.test(process.env.ONLY||"")) await session(browser, base, height, 'pantry', async (H) => {
    await loadMid(H, blob);
    await toEvening(H); await clearCounter(H);
    const drew = await H.prep('league granary pool set to 8,000 kcal and Haven draws 4,250 through the real drawLeaguePool; you set inside the hall (insideHaven)', () => {
      const G = Scattering.Game; G.state.leaguePoolKcal = 8000;
      const before = (G.state.village.pantry || []).length;
      const took = G.drawLeaguePool(4250);
      G.state.scholar.insideHaven = true;
      (Scattering.ui && Scattering.ui.rerender && Scattering.ui.rerender());
      return { took, rows: (G.state.village.pantry || []).filter(p => /League granary/.test(p.name)).map(p => ({ name: p.name, units: p.units, kcalEach: p.kcalEach, kg: p.kg, unit: p.unit })), before };
    });
    if (await H.has('[data-pl="classic"]')) await H.tap('[data-pl="classic"]');
    else { await H.tap('[data-pl="menu"]'); await H.tap('[data-pl-menu="classic"]'); }
    await H.page.waitForTimeout(800); await H.answerSheets();
    let cine = 0;
    for (let i = 0; i < 12 && await H.has('.system-arrival-overlay button'); i++) { await H.page.waitForTimeout(3500); const cs = await H.shot('arrival cinematic beat ' + (i + 1), '.system-arrival-overlay button'); cs.ov = await H.page.evaluate(() => { const o = document.querySelector('.system-arrival-overlay'); return o && { sh: o.scrollHeight, ch: o.clientHeight, oy: getComputedStyle(o).overflowY, st: o.scrollTop }; }); await H.page.evaluate(() => document.querySelector('.system-arrival-overlay button').setAttribute('data-proof', 'cine')); await H.swipeTo('[data-proof="cine"]'); await H.tap('[data-proof="cine"]'); await H.page.waitForTimeout(1500); cine++; }
    if (cine) H.prepared.push('classic view\'s System arrival cinematic tapped through (touch, ' + cine + ' taps): the playloop save never set systemAnimationShown');
    await H.answerSheets();
    const r0 = await H.shot('classic hall', null); r0.drew = drew;
    await H.tap('[data-field-panel="place"]'); await H.page.waitForTimeout(700);
    await H.shot('Place opened', '#x-pantry');
    r0.where = await H.page.evaluate(() => { const b = document.querySelector('#x-pantry'); if (!b) return null; let e = b, out = []; while (e && e !== document.body) { out.push(e.className || e.tagName); e = e.parentElement; } return out.slice(0, 8); });
    await H.swipeTo('#x-pantry');
    await H.tap('#x-pantry'); await H.page.waitForTimeout(800);
    await H.page.evaluate(() => { const c = [...document.querySelectorAll('#packlist .card')].find(x => /League granary/.test(x.innerText)); if (c) c.setAttribute('data-proof', 'granary'); });
    await H.swipeTo('[data-proof="granary"]');
    const r = await H.shot('granary pieces in the pantry list', '[data-proof="granary"]');
    r.rows = await H.page.evaluate(() => [...document.querySelectorAll('#packlist .card')].filter(x => /League granary/.test(x.innerText)).map(x => x.innerText.replace(/\s+/g, ' ')));
    const plus = await H.page.evaluate(() => { const c = document.querySelector('[data-proof="granary"]'); const b = c && c.querySelector('[data-quantity="more"]'); if (b) b.setAttribute('data-proof', 'gplus'); return !!b; });
    if (plus) { await H.tap('[data-proof="gplus"]'); const r2 = await H.shot('one granary piece packed', '[data-proof="granary"]'); r2.summary = await H.page.evaluate(() => (document.querySelector('#packsummary') || {}).innerText); }
  });
  // ---- the uncleared-board lines (prepared: the real beats called at the evening) ----
  if (/pantry/.test(process.env.ONLY||"")) return;
  for (const which of ["w4", "system"]) {
    await session(browser, base, height, 'board-' + which, async (H) => {
      await loadMid(H, blob);
      await toEvening(H); await clearCounter(H);
      const said = await H.prep(which === 'w4' ? 'the producers\' wave beat (scalePointerW4) called at the evening; acts before the current one checked for mastery' : 'the System\'s next-act beat (_sdNextAct) called at the evening with its once-flags (nextAct, _scalePtrW4) cleared', (which) => {
        const G = Scattering.Game, n0 = (G.log || []).length;
        const uw = G.unlockedWave() | 0, mastered = []; for (let w = 1; w < uw; w++) mastered.push(!!(G.waveMastered && G.waveMastered(w).ok));
        if (which === 'w4') G.scalePointerW4();
        else { const d = G._sd(); d.nextAct = false; G.state._scalePtrW4 = false; window.__gates = { day: G._sdDay(), up: G._sdSystemUp(), refused: !!G.state.scaleRefused, wave: G._sdWave(), regional: (() => { try { return G.scaleAtLeast(G._sdRank(), 'regional'); } catch (e) { return 'err ' + e.message; } })() }; G._sdNextAct(); }
        (Scattering.ui && Scattering.ui.rerender && Scattering.ui.rerender());
        return { gates: window.__gates, uw, mastered, lines: (G.log || []).slice(n0).map(l => typeof l === 'string' ? l : (l.text || JSON.stringify(l))) };
      }, which);
      await H.page.waitForTimeout(500);
      const r = await H.shot('evening with the board line', '.pl-evening .pl-pad'); r.said = said;
      r.line = await H.page.evaluate(() => { const l = document.querySelector('.pl-line'); return l ? l.innerText : null; });
      if (await H.has('[data-pl="line"]')) {
        await H.tap('[data-pl="line"]');
        const r2 = await H.shot('board line opened', '[data-pl="line"]');
        r2.foot = await H.page.evaluate(() => { const f = document.querySelector('.pl-foot'), l = document.querySelector('.pl-line'); const a = f && f.getBoundingClientRect(), b = l && l.getBoundingClientRect(); return { lineTop: b && b.top, lineBottom: b && b.bottom, footTop: a && a.top, footBottom: a && a.bottom }; });
      }
      if (which === 'w4') {
        if (await H.has('[data-pl="line"].open')) await H.tap('[data-pl="line"]');
        await H.tap('[data-pl="fire"]'); await H.page.waitForTimeout(900); await H.answerSheets();
        for (let i = 0; i < 4 && !(await H.has('.pl-night')); i++) { if (await H.has('[data-plh-later]')) { H.prepared.push('fire ask put off with Not now (touch)'); await H.tap('[data-plh-later]'); } else if (await H.has('[data-pl="fire"]')) await H.tap('[data-pl="fire"]'); else break; await H.page.waitForTimeout(700); }
        const n = await H.shot('night broadcast', '.pl-cast');
        n.cast = await H.page.evaluate(() => [...document.querySelectorAll('.pl-cast-line')].map(x => x.innerText));
        n.screen = await H.page.evaluate(() => { const p = document.querySelector('.pl'); return p && p.className; });
        if (await H.has('[data-pl="cast-more"]')) { await H.tap('[data-pl="cast-more"]'); const n2 = await H.shot('night broadcast opened', '.pl-cast'); n2.cast = await H.page.evaluate(() => [...document.querySelectorAll('.pl-cast-line')].map(x => x.innerText)); }
      }
    });
  }
}

async function scenesField(browser, base, height) {
  await session(browser, base, height, 'field', async (H) => {
    const prep = await H.prep('the phone recipe\'s prepared day (new village, two-stop plan, gallowdeer kept on the second stop), saved and Continued', () => {
      const G = Scattering.Game;
      localStorage.setItem('oversight.playloop', 'on');
      const BLOCK = ['wall', 'tree', 'bigtree', 'tent'];
      const spot = (a, b) => {
        const dx = b.x - a.x, dy = b.y - a.y, vert = Math.abs(dy) >= Math.abs(dx);
        const m = vert ? { mx: 4, my: dy < 0 ? 5 : 3 } : { mx: dx > 0 ? 3 : 5, my: 4 };
        const d = G.genDetail(b.x, b.y), cells = [];
        for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) { const inBand = vert ? (dy < 0 ? y >= m.my : y <= m.my) : (dx > 0 ? x <= m.mx : x >= m.mx); if (inBand) cells.push(d[y] && d[y][x]); }
        return cells.some(c => BLOCK.includes(c)) ? null : m;
      };
      let pick = null, tries = 0;
      while (!pick && tries++ < 20) {
        G.genRoster('Columbus, Ohio'); G.newGame('Columbus, Ohio', null, G.generatedRoster[0].id); G.depart();
        for (let y = 0; y < G.map.tiles.length; y++) for (let x = 0; x < G.map.tiles[0].length; x++) G.markSeen(x, y, 'shared', 'prepared');
        for (const k of G.journeyKinds()) k.plans.forEach((p, i) => { if (!pick && k.id !== 'visit' && p.path.length >= 2 && spot(p.path[0], p.path[1])) pick = { kind: k.id, plan: i, path: p.path.map(q => ({ x: q.x, y: q.y })) }; });
      }
      if (!pick) throw Error('no plan');
      const [a, b] = pick.path;
      G.state.worldMonsters = G.worldMonsters().filter(m => !((m.tx === a.x && m.ty === a.y) || (m.tx === b.x && m.ty === b.y)));
      const at = spot(a, b);
      G.spawnWorldMonster({ id: 'gallowdeer' }, b.x, b.y, { mx: at.mx, my: at.my, lairOf: 'phone-proof-prepared' });
      const again = (G.journeyKinds().find(k => k.id === pick.kind) || { plans: [] }).plans.findIndex(p => p.path.length >= 2 && p.path[0].x === a.x && p.path[0].y === a.y && p.path[1].x === b.x && p.path[1].y === b.y);
      pick.plan = again;
      G.save();
      return { pick, key: G.state.runKey };
    });
    await H.page.reload();
    await H.page.waitForFunction(() => document.querySelector('[data-load]'), null, { timeout: 60000 });
    await H.tap('button[data-load="' + prep.key + '"]');
    await H.page.waitForTimeout(1200); await H.answerSheets();
    await H.tap('[data-pl-kind="' + prep.pick.kind + '"]');
    for (let i = 0; i < prep.pick.plan; i++) await H.tap('[data-pl="other"]');
    await H.tap('[data-pl="setout"]'); await H.page.waitForTimeout(700);
    if (await H.has('[data-pl="next"]')) { await H.tap('[data-pl="next"]'); await H.page.waitForTimeout(700); }
    // the fight, drawn in the place
    for (let i = 0; i < 3; i++) {
      if (!(await H.has('.pl-choices [data-pl-sd="strike"]'))) break;
      await H.tap('.pl-choices [data-pl-sd="strike"]'); await H.page.waitForTimeout(900);
      if (await H.page.evaluate(() => { const f = Scattering.Game.tbfight; return !!(f && !f.over); })) break;
    }
    for (let t = 0; t < 60; t++) { const mine = await H.page.evaluate(() => { const G = Scattering.Game, f = G.tbfight; if (!f || f.over) return 'over'; const p = G.tbFighter('p'); return G.tbIsPlayerTurn() && p && p.moveLeft > 0 ? 'mine' : ''; }); if (mine) break; await H.page.waitForTimeout(250); }
    const way = await H.prep('water drawn down one column of this place\'s ground to a ford on the bottom row, you and it put on either side (genDetail cells set to water, fighter squares set)', () => {
      const G = Scattering.Game, f = G.tbfight; if (!f || f.over) throw Error('no fight');
      const d = G.genDetail(G.map.px, G.map.py);
      for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) d[y][x] = (x === 4 && y < 8) ? 'water' : 'grass';
      const p = G.tbFighter('p'), m = f.fighters.find(x => x.kind === 'monster' || x.kind === 'hostile');
      p.mx = 7; p.my = 1; m.mx = 1; m.my = 1;
      (Scattering.ui && Scattering.ui.rerender && Scattering.ui.rerender());
      const v = G.fightChoices();
      return (v.choices || []).filter(c => c.group === 'move').map(c => c.label + ' | ' + c.promise);
    });
    await H.page.waitForTimeout(500);
    let r = await H.shot('the way round', { text: 'The way round' });
    r.moves = way;
    r.sideways = await H.page.evaluate(() => [...document.querySelectorAll('[data-pl-fc]')].filter(b => b.offsetParent && /Sideways|way round/.test(b.innerText)).map(b => { const sm = b.querySelector('small'), cs = getComputedStyle(b), cm = sm && getComputedStyle(sm); const chain = []; let e = sm; while (e && e !== document.body) { const c = getComputedStyle(e); if (c.overflow !== 'visible' || c.maxHeight !== 'none' || c.height !== 'auto') chain.push(e.tagName + '.' + e.className + ' ov=' + c.overflow + ' h=' + c.height + ' mh=' + c.maxHeight + ' sh=' + e.scrollHeight + ' ch=' + e.clientHeight); e = e.parentElement; } return { text: b.innerText, bh: b.getBoundingClientRect().height, sm: sm && sm.getBoundingClientRect().height, smsh: sm && sm.scrollHeight, chain: chain.slice(0, 6) }; }));
    if (r.target && r.target.missing && await H.has('[data-pl-fcmore]')) { await H.tap('[data-pl-fcmore]'); r = await H.shot('the way round, more', { text: 'The way round' }); r.moves = way; }
    // run, then a deer on this place and a sling with no stones in the pack
    const run = await H.page.evaluate(() => { const b = [...document.querySelectorAll('[data-pl-fc^="escape:"]')].find(x => x.offsetParent); return b ? b.dataset.plFc : null; });
    if (run) { await H.tap('[data-pl-fc="' + run + '"]'); await H.page.waitForTimeout(900); }
    await H.prep('a white-tailed deer set 4 paces off on this place, a sling (no stones) put in the pack', () => {
      const G = Scattering.Game, s = G.state.scholar;
      if (G.tbfight && !G.tbfight.over) G.tbEnd('fled');
      s.inventory = (s.inventory || []).filter(i => (i.material || i.itemId || i.id) !== 'stone');
      const sl = G.data.items.find(i => i.id === 'sling');
      s.inventory.push({ itemId: 'sling', name: sl.name, units: 1, kg: 0.2, kcalEach: 0, spoilDay: 9999 });
      s.equipped = Object.assign({}, s.equipped || {}); delete s.equipped.ranged;
      s.mx = 4; s.my = 4;
      const cfg = G.encPreyCfg('white_tailed_deer');
      s.animal = { id: 'white_tailed_deer', mx: 8, my: 4, aware: 0, hunger: 20, stamina: cfg.stamina, pstate: 'graze', edgeTurns: 0, wild: true, lastPX: 4, lastPY: 4, apprDist: 4 };
      (Scattering.ui && Scattering.ui.rerender && Scattering.ui.rerender());
      return (G.fieldChoices() || []).filter(c => c.group === 'hunt').map(c => [c.label, c.promise, c.ok]);
    });
    await H.page.waitForTimeout(500);
    let s1 = await H.shot('hunt rows', { text: 'Ready the sling' });
    if (s1.target && s1.target.missing && await H.has('[data-pl="more"]')) { await H.tap('[data-pl="more"]'); s1 = await H.shot('hunt rows, more here', { text: 'Ready the sling' }); }
    if (s1.target && !s1.target.missing && !(s1.target.onScreen && s1.target.uncovered)) { await H.page.evaluate(() => { const b = [...document.querySelectorAll('.pl-choices button')].find(x => x.offsetParent && /Ready the sling/.test(x.innerText)); if (b) b.setAttribute('data-proof', 'sling'); }); await H.swipeTo('[data-proof="sling"]'); await H.shot('sling row in view', '[data-proof="sling"]'); }
    // home from the deer place by touch: the evening that follows it
    for (let i = 0; i < 6 && !(await H.page.evaluate(() => Scattering.Game.journeyAtHome())); i++) {
      if (await H.has('[data-pl="home"]')) { await H.tap('[data-pl="home"]'); await H.page.waitForTimeout(700); await H.answerSheets(); continue; }
      if (await H.has('[data-pl="next"]')) { await H.tap('[data-pl="next"]'); await H.page.waitForTimeout(700); await H.answerSheets(); continue; }
      break;
    }
    const ev = await H.shot('evening after the deer place', '.pl-evening .pl-pad');
    ev.line = await H.page.evaluate(() => { const l = document.querySelector('.pl-line'); return l ? l.innerText : null; });
    ev.recent = await H.page.evaluate(() => (Scattering.Game.log || []).slice(-6));
    if (await H.has('[data-pl="line"]')) { await H.tap('[data-pl="line"]'); const e2 = await H.shot('evening line opened', '[data-pl="line"]'); e2.foot = await H.page.evaluate(() => { const f = document.querySelector('.pl-foot'); if (!f) return null; const r = f.getBoundingClientRect(); return { top: r.top, bottom: r.bottom }; }); }
  });
}

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const srv = await serve();
  const base = 'http://127.0.0.1:' + srv.address().port;
  const browser = await chromium.launch(Object.assign({ headless: true }, process.env.CHROME ? { executablePath: process.env.CHROME } : {}));
  const blob = fs.readFileSync(MID, 'utf8'), early = fs.readFileSync(EARLY, 'utf8');
  const only = process.env.ONLY || '';
  try {
    for (const h of [736, 844]) {
      if (!only || /field/.test(only)) await scenesField(browser, base, h);
      if (!only || /\bmid\b/.test(only)) await scenesMid(browser, base, h, blob, early);
      if (/final2/.test(only)) await scenesFinal2(browser, base, h, blob);
    }
  } finally {
    await browser.close(); srv.close();
    fs.writeFileSync(path.join(OUT, 'screens-report.json'), JSON.stringify({ root: ROOT, seed: SEED, mid: path.basename(MID), early: path.basename(EARLY), rows: report }, null, 1));
  }
})().catch(e => { console.error(e); process.exit(1); });
