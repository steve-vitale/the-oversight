#!/usr/bin/env node
// Browser proof: the garden card as a decision, and the shelter row (w13
// round 3, 2026-12-18), at a phone viewport by trusted touch (CDP touch
// events at the centre of each control, refused when the control is off
// screen or covered; no desktop clicks, no scrolling to a control; an opened
// list scrolls inside itself by a slow touch swipe).
//
// What it shows, each by touch, on the landing's own calendar (Tucson opens
// in the cold):
//   1. the cold, no garden magic: the card does not raise itself for a sow;
//      opened, it says nothing grows without magic under glass, and Glaze says
//      nothing grows under it without magic;
//   2. with the player's Green Thumb: glaze a light first;
//   3. a light glazed by taps (a day's work at a time): only the bed under
//      glass grows; Sow names the best seed with the magic; the seed note gives
//      the ripe day under glass; sown and cultivated;
//   4. the shelter row: every bed taken, refused with the woodpile it has
//      (the light took 6 of its 10 logs); with ten more logs, raised by a
//      tap, and the row goes (beds to spare, nobody waiting);
//   5. a growing day without magic: a plain bed gives little, the seed note
//      sets a harvest against a day's foraging.
//
// PREPARED SCENE (labelled, Game API, marked PREPARED below): onboarding by
// DOM clicks; an empty counter; two empty beds, no magic, dandelion known
// with seed in the pack; Green Thumb learned; two hides in the stash; the
// clock run on a part between days of glazing; ten logs on the woodpile;
// the calendar moved on to a growing day. Everything else is a tap.
//
// Usage: PLAYWRIGHT=<playwright package> [CHROME=<chromium binary>] node garden-proof.js <height> [outDir]
'use strict';
const path = require('path');
const fs = require('fs');
const http = require('http');
const ROOT = path.resolve(__dirname, '..', '..', '..', '..');
const H = Number(process.argv[2] || 736), W = 390;
const OUT = path.resolve(process.argv[3] || __dirname);
const SEED = 20261218;
const { chromium } = require(process.env.PLAYWRIGHT || 'playwright');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.svg': 'image/svg+xml', '.webmanifest': 'application/manifest+json' };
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

(async () => {
  const srv = await serve();
  const base = 'http://127.0.0.1:' + srv.address().port;
  const browser = await chromium.launch(Object.assign({ headless: true }, process.env.CHROME ? { executablePath: process.env.CHROME } : {}));
  const ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, serviceWorkers: 'block' });
  const page = await ctx.newPage();
  const errors = []; page.on('pageerror', e => errors.push(String(e && e.message || e)));
  const c = await ctx.newCDPSession(page);
  await c.send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
  await page.addInitScript((seed) => {
    let a = seed >>> 0;
    Math.random = function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
    window.fieldTouches = [];
    document.addEventListener('pointerdown', e => { if (e.pointerType === 'touch') window.fieldTouches.push({ trusted: e.isTrusted, control: (e.target.closest('button') || {}).outerHTML?.slice(0, 90) || null }); }, true);
  }, SEED);
  const trace = [], taps = [];
  const shots = path.join(OUT, 'shots'); fs.mkdirSync(shots, { recursive: true });
  async function tap(sel) {
    const el = page.locator(sel).first(); const r = await el.boundingBox();
    if (!r || r.y < 0 || r.y + r.height > H || r.x < 0 || r.x + r.width > W) throw Error('Offscreen or missing control ' + sel + ' ' + JSON.stringify(r));
    const hit = await el.evaluate(e => { const r = e.getBoundingClientRect(), at = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return at === e || e.contains(at); });
    if (!hit) throw Error('Covered control ' + sel);
    await c.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: r.x + r.width / 2, y: r.y + r.height / 2 }] });
    await c.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    taps.push(sel); await page.waitForTimeout(600);
  }
  // The opened list scrolls inside itself: a slow touch swipe, held before
  // release so it does not fling, until the row is in view.
  async function swipe(sel, dy) {
    const r = await page.locator(sel).first().boundingBox();
    if (!r) throw Error('Missing list ' + sel);
    const x = r.x + r.width / 2, y0 = Math.min(r.y + r.height - 20, H - 20);
    await c.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y: y0 }] });
    for (let i = 1; i <= 8; i++) { await c.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x, y: y0 - dy * i / 8 }] }); await page.waitForTimeout(16); }
    await page.waitForTimeout(350);
    await c.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    taps.push('swipe ' + sel); await page.waitForTimeout(500);
  }
  async function tapInList(sel) {
    const inView = () => page.locator(sel).first().evaluate(e => { const r = e.getBoundingClientRect(), at = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return r.y >= 0 && r.bottom <= innerHeight && (at === e || e.contains(at)); }).catch(() => false);
    for (let i = 0; i < 8 && !(await inView()); i++) await swipe('.pl-choices.scroll', 120);
    await tap(sel);
  }
  // Haven's people sheet (its list, a person, their asks) is opened by the
  // player. On this base it
  // makes the page taller than the phone at 390x736 (found here, not caused
  // here: this proof's change is the person card's ask row). It is recorded
  // (pageTallWithList), not failed; every other frame must fit.
  const tall = [];
  async function frame(label, listOpen) {
    const r = await page.evaluate((label) => {
      const G = Scattering.Game, s = G.state.scholar, v = G.state.village, d = document;
      return {
        label, day: s.day, part: G.dayPart, ticks: s.dayTicks,
        asks: JSON.parse(JSON.stringify(v.assignments || {})),
        scroll: [scrollX, scrollY, d.documentElement.scrollHeight],
        buttons: [...d.querySelectorAll('.pl button')].filter(b => b.offsetParent).map(b => ({ data: Object.entries(b.dataset).map(([k, x]) => k + '=' + x).join(','), text: b.innerText.replace(/\s+/g, ' ').trim().slice(0, 240), disabled: b.disabled })),
        garden: { lights: G.gardenLights(), work: (v.greenhouse || {}).work || 0, wood: v.wood || 0, hide: (G.stashState().materials || {}).hide || 0, beds: G.gardenPlots().length },
        say: (d.querySelector('.pl-garden-say') || {}).innerText || '', beds: (d.querySelector('.pl-garden-beds') || {}).innerText || '',
        log: (G.log || []).slice(-10).map(e => String((e && e.text) || e).slice(0, 160)),
        touches: (window.fieldTouches || []).length, untrusted: (window.fieldTouches || []).filter(t => !t.trusted).length,
      };
    }, label);
    trace.push(r);
    await page.screenshot({ path: path.join(shots, String(trace.length).padStart(2, '0') + '-' + label.replace(/\W+/g, '-') + '-' + H + '.png') });
    if (listOpen && !r.scroll[1] && r.scroll[2] > H + 1) tall.push({ label, scrollHeight: r.scroll[2] });
    else if (r.scroll[1] || r.scroll[2] > H + 1) throw Error('Page scrolls at ' + label + ' ' + JSON.stringify(r.scroll));
    return r;
  }
  const want = (cond, msg) => { if (!cond) throw Error(msg); };
  const row = (f, re) => f.buttons.find(b => re.test(b.data));
  let failure = null, prep = null;
  try {
    await page.goto(base + '/'); await page.waitForTimeout(2000);
    const clickSel = async (sel) => { await page.evaluate(s => { const e = document.querySelector(s); if (!e) throw Error('missing ' + s); e.click(); }, sel); await page.waitForTimeout(500); };
    await clickSel('#b-new'); await clickSel('#b-c1');
    await clickSel('button[data-origin="Tucson, Arizona"]');
    await clickSel('button[data-v]');
    for (let i = 0; i < 5; i++) await page.evaluate(k => { [...document.querySelectorAll('.itempick')][k].click(); }, i).then(() => page.waitForTimeout(200));
    await clickSel('#b-go'); await clickSel('#b-name-go'); await page.waitForTimeout(1500);
    await clickSel('#b-wake'); await clickSel('#b-qnext'); await clickSel('[data-sheetbtn="0"]');
    await page.evaluate(() => { Scattering.Game.state.scholar.prepStash = []; }); // PREPARED: an empty counter
    await tap('[data-pl="stay"]'); await page.waitForTimeout(600);
    // PREPARED (Game API, labelled): two empty beds; no garden magic anywhere;
    // dandelion known, six in the pack (seed stock); no keeper; the fire at a
    // growing season's day (the landing's own calendar, read not set).
    prep = await page.evaluate(() => {
      const G = Scattering.Game, s = G.state.scholar, v = G.state.village;
      const plots = G.gardenPlots(); plots.length = 0;
      for (let i = 0; i < 2; i++) plots.push({ pid: null, plantedDay: 0, lastTend: 0, lastHarvest: 0, weeds: 0, dead: false });
      v.greenhouse = { lights: 0, work: 0 }; v.gardenKeeper = null; v.gardenKeeperDeclined = true;
      v.npcAbilities = v.npcAbilities || {}; for (const id of v.roster || []) v.npcAbilities[id] = [];
      s.abilities = (s.abilities || []).filter(a => !['green_thumb', 'green_whisper'].includes(a && (a.id || a)));
      const cx = G.state.codex = G.state.codex || {}; cx.plants = cx.plants || {}; cx.plants.dandelion = { level: 2 };
      const pl = G.data.plants.find(p => p.id === 'dandelion');
      s.inventory = (s.inventory || []).filter(i => i.plantId !== 'dandelion').concat([{ id: 'dandelion_greens', plantId: 'dandelion', name: pl.name, units: 6, kcalEach: pl.caloriesPerUnit }]);
      let cold = null; for (let d = s.day; d < s.day + 400; d++) if (G.gardenColdDay(d)) { cold = d; break; }
      return { day: s.day, temp: G.season(s.day).temp, coldDay: cold, key: G.state.runKey };
    });
    await tap('[data-pl="menu"]'); await tap('[data-pl="menu-x"]'); // a touch redraws
    let f = await frame('haven, beds prepared');
    await tap('[data-pl-act="Step outside"]');
    f = await frame('outside at the beds');
    want(!row(f, /^plGarden=/), 'the garden card raised itself for a plain sow in the cold: ' + JSON.stringify(f.buttons));
    // ---- 1. the cold, no garden magic ----
    await tap('[data-pl-act="Garden"]');
    f = await frame('garden: cold, no magic');
    want(/nothing grows now without garden magic, and that only under glass/.test(f.say), 'the cold line: ' + f.say);
    await tap('[data-pl-garden="sow"]');
    f = await frame('the seeds: cold, no magic', true);
    const s1 = row(f, /plGarden=seed/);
    want(s1 && /ripe on day \d+|the cold kills it/.test(s1.text) && !/with your magic/.test(s1.text), 'seed note without magic: ' + JSON.stringify(s1));
    await tap('[data-pl="garden-x"]');
    await tap('[data-pl="garden-more"]');
    f = await frame('more in the garden: no magic', true);
    const g1 = row(f, /plGarden=glaze/);
    want(g1 && /Nothing grows under it without garden magic/.test(g1.text), 'Glaze without magic: ' + JSON.stringify(g1));
    await tap('[data-pl="garden-more"]');
    // ---- 2. the player's own Green Thumb, still no glass ----
    await page.evaluate(() => { const G = Scattering.Game, s = G.state.scholar; s.abilities = (s.abilities || []).concat([{ id: 'green_thumb', level: 1 }]); G.stashState().materials.hide = (G.stashState().materials.hide || 0) + 2; }); // PREPARED: Green Thumb learned; two scraped hides in Haven's stash
    await tap('[data-pl="menu"]'); await tap('[data-pl="menu-x"]');
    f = await frame('garden: cold, magic, no glass');
    want(/your garden magic grows a bed only under glass\. Glaze a light first\./.test(f.say), 'the glaze-first line: ' + f.say);
    // ---- 3. glaze a light over the first bed, a day's work at a time ----
    if (!(await page.locator('[data-pl-garden="glaze"]').count())) await tap('[data-pl="garden-more"]');
    f = await frame('glaze offered', true);
    const g2 = row(f, /plGarden=glaze/);
    want(g2 && /Under it your garden magic grows in the cold/.test(g2.text), 'Glaze with magic: ' + JSON.stringify(g2));
    // Opens the garden's full list from wherever the evening stands.
    const toGlaze = async () => {
      if (await page.locator('[data-pl="stay"]').count()) await tap('[data-pl="stay"]');
      if (await page.locator('[data-pl-act="Step outside"]').count()) await tap('[data-pl-act="Step outside"]');
      if (!(await page.locator('[data-pl-garden]').count()) && await page.locator('[data-pl-act="Garden"]').count()) await tap('[data-pl-act="Garden"]');
      if (!(await page.locator('[data-pl-garden="glaze"]').count()) && await page.locator('[data-pl="garden-more"]').count()) await tap('[data-pl="garden-more"]');
    };
    for (let i = 0; i < 3 && !(await page.evaluate(() => Scattering.Game.gardenLights() >= 1)); i++) {
      await toGlaze();
      await tap('[data-pl-garden="glaze"]');
      f = await frame('a day on the light ' + (i + 1), true);
      if (await page.evaluate(() => Scattering.Game.gardenLights() >= 1)) break;
      // PREPARED: the clock runs on to the next morning (Game.tickAction), the
      // light's second day of work; the night's fire burned logs, and the
      // woodpile is set back to ten (the haulers' day, not played here); a
      // hide went from the stash in the night, and two are put back.
      await page.evaluate(() => { const G = Scattering.Game, s = G.state.scholar, d0 = s.day; for (let k = 0; k < 400 && !G.over && !(s.day > d0 && G.dayPart === 0); k++) G.tickAction(16); G.state.village.wood = Math.max(G.state.village.wood || 0, 10); const st = G.stashState().materials; st.hide = Math.max(st.hide || 0, 2); });
      await tap('[data-pl="menu"]'); await tap('[data-pl="menu-x"]');
      f = await frame('the next morning');
    }
    want(await page.evaluate(() => Scattering.Game.gardenLights() === 1), 'no light glazed');
    if (await page.locator('[data-pl-act="Garden"]').count()) await tap('[data-pl-act="Garden"]');
    if (await page.locator('[data-pl="garden-more"]').count() && /Fewer/.test(await page.locator('[data-pl="garden-more"]').innerText())) await tap('[data-pl="garden-more"]');
    f = await frame('garden: a light over bed 1');
    want(/only the bed under glass grows, by your garden magic/.test(f.say), 'the under-glass line: ' + f.say);
    const sow2 = row(f, /plGarden=sow/);
    want(sow2 && /^Sow seeds Best: .+ with your magic$/.test(sow2.text), 'Sow names the best seed with your magic: ' + JSON.stringify(sow2));
    await tap('[data-pl-garden="sow"]');
    f = await frame('the seeds: magic under glass', true);
    const s2 = row(f, /plGarden=seed/);
    want(s2 && /with your magic under glass: ripe on day \d+, /.test(s2.text), 'seed note under glass: ' + JSON.stringify(s2));
    await tap('[data-pl-garden="seed"]');
    f = await frame('sown under glass');
    want(/under glass/.test(f.beds || ''), 'the bed is not under glass: ' + f.beds);
    if (await page.locator('[data-pl-garden="cultivate"]:not([disabled])').count()) { await tap('[data-pl-garden="cultivate"]'); f = await frame('cultivated under glass'); }
    // ---- 4. the shelter row: the glazing took 6 of the woodpile's logs ----
    await tap('[data-pl="garden-x"]');
    if (await page.locator('[data-pl="garden-x"]').count()) await tap('[data-pl="garden-x"]');
    f = await frame('back from the garden');
    await tap('[data-plh="list"]');
    f = await frame('haven people: the shelter row', true);
    const sh = row(f, /plhGather=shelter/);
    const pile = await page.evaluate(() => Scattering.Game.state.village.wood || 0);
    want(pile < 10 && sh && /\d+\/\d+ housed · every bed taken/.test(sh.text) && new RegExp('woodpile has ' + pile + '\\b').test(sh.text) && sh.disabled, 'the shelter row short of wood: ' + JSON.stringify({ sh, pile }));
    await page.evaluate(() => { Scattering.Game.state.village.wood += 10; }); // PREPARED: ten logs hauled to the woodpile
    await tap('[data-plh="close"]'); await tap('[data-plh="list"]');
    f = await frame('haven people: wood on the pile', true);
    want(row(f, /plhGather=shelter/) && !row(f, /plhGather=shelter/).disabled, 'the shelter row is not open with the wood');
    const cap0 = await page.evaluate(() => Scattering.Game.housingCap());
    await tapInList('[data-plh-gather="shelter"]');
    f = await frame('shelter raised', true);
    const cap1 = await page.evaluate(() => Scattering.Game.housingCap());
    want(cap1 === cap0 + 2 && !row(f, /plhGather=shelter/), 'the shelter was not raised, or its row stays with beds to spare: ' + JSON.stringify({ cap0, cap1 }));
    await tap('[data-plh="close"]');
    // ---- 5. a growing season without magic ----
    await page.evaluate(() => { const G = Scattering.Game, s = G.state.scholar; s.abilities = s.abilities.filter(a => (a && (a.id || a)) !== 'green_thumb'); for (let d = s.day; d < s.day + 400; d++) if (!G.gardenColdDay(d) && ['mild', 'warm', 'hot'].includes(G.season(d).temp)) { s.day = d; break; } }); // PREPARED: Green Thumb gone; the calendar on to a growing day
    await tap('[data-pl="menu"]'); await tap('[data-pl="menu-x"]');
    if (await page.locator('[data-pl-act="Step outside"]').count()) await tap('[data-pl-act="Step outside"]');
    f = await frame('a growing day, no magic');
    want(!row(f, /^plGarden=(sow|make)/), 'the garden card raised itself for a plain sow: ' + JSON.stringify(f.buttons));
    await tap('[data-pl-act="Garden"]');
    f = await frame('garden: growing day, no magic');
    want(/Without garden magic a bed gives little/.test(f.say), 'the plain line: ' + f.say);
    await tap('[data-pl-garden="sow"]');
    f = await frame('the seeds: growing day, no magic', true);
    const s3 = row(f, /plGarden=seed/);
    want(s3 && /kcal a harvest, (next to nothing beside|about a tenth of|about a quarter of|about half) a day's foraging/.test(s3.text), 'plain seed note: ' + JSON.stringify(s3));
    want(f.untrusted === 0, 'an untrusted touch');
  } catch (e) {
    failure = String(e && e.stack || e);
    await page.screenshot({ path: path.join(OUT, 'FAILED-garden-' + W + 'x' + H + '.png') }).catch(() => {});
  }
  const result = { viewport: [W, H], seed: SEED, prep, taps, failure, errors, pageTallWithList: tall, trace };
  fs.writeFileSync(path.join(OUT, (failure ? 'FAILED-garden-' : 'garden-') + W + 'x' + H + '.json'), JSON.stringify(result, null, 1));
  console.log(failure ? 'FAILED ' + failure : 'ok ' + W + 'x' + H + ' ' + taps.length + ' taps', errors.slice(0, 3));
  await browser.close(); srv.close();
  process.exit(failure ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
