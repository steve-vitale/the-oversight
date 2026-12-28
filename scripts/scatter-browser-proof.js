#!/usr/bin/env node
// scatter-browser-proof.js — the scattering and adoption, played in a real
// browser at phone size (docs/BROWSER-PLAYTESTING.md, MOBILE-PLAYTEST.md).
//
// A disposable static server on a free loopback port serves this checkout;
// headless Chromium (Playwright from node) opens it at 390x844 and 390x736
// with touch. The scene is PREPARED (labelled so in the trace): a new run is
// started through the engine's own newGame/depart, the neighbours are made
// known (as if visited), one is made to think well of Haven, and a raid's
// rout is stood in by Game.scatterHaven('raid') (a real rout is random). From
// there everything is played with trusted touch on the play loop's own
// buttons: the road's dawn lists the havens and what each might say; the
// warm one is chosen; the walk goes leg by leg; at its fire the haven card's
// "Ask them to take you in" is pressed; the party is adopted. Then the run is
// saved, the page reloaded and Continued from the title screen's own button,
// and the adoption must still be there.
//
// Screenshots and the trace go to --out (default: a temp dir). A failing
// step keeps its screenshot and trace (failed-*.png, trace.json).
//
//   PLAYWRIGHT=<path to the playwright package> [CHROME_EXE=<chromium>] \
//     node scripts/scatter-browser-proof.js --out <dir> [--seed 61101]
'use strict';
const http = require('http');
const fs = require('fs');
const os = require('os');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i >= 0 ? process.argv[i + 1] : d; };
const OUT = path.resolve(arg('out', path.join(os.tmpdir(), 'scatter-browser-proof')));
const SEED = arg('seed', '61101');
const pw = require(process.env.PLAYWRIGHT || 'playwright');
fs.mkdirSync(OUT, { recursive: true });

const TYPES = { '.html': 'text/html', '.js': 'application/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.webmanifest': 'application/manifest+json', '.woff2': 'font/woff2' };
function serve() {
  return new Promise(res => {
    const srv = http.createServer((q, r) => {
      let p = decodeURIComponent(q.url.split('?')[0]);
      if (p.endsWith('/')) p += 'index.html';
      const f = path.join(ROOT, p);
      if (!f.startsWith(ROOT)) { r.writeHead(403); return r.end(); }
      fs.readFile(f, (e, b) => {
        if (e) { r.writeHead(404); return r.end('not found'); }
        r.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
        r.end(b);
      });
    });
    srv.listen(0, '127.0.0.1', () => res(srv));
  });
}

async function tap(page, sel, label, trace) {
  const el = await page.$(sel);
  if (!el) throw new Error('no ' + label + ' (' + sel + ')');
  await el.scrollIntoViewIfNeeded().catch(() => {});
  const box = await el.boundingBox();
  if (!box) throw new Error(label + ' not visible');
  const vp = page.viewportSize();
  const inView = box.y >= 0 && box.y + box.height <= vp.height;
  await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2);
  trace.push({ tap: label, sel, box: { x: Math.round(box.x), y: Math.round(box.y), w: Math.round(box.width), h: Math.round(box.height) }, inView });
  await page.waitForTimeout(350);
}
const shot = (page, name) => page.screenshot({ path: path.join(OUT, name + '.png') });
const state = (page) => page.evaluate(() => {
  const G = window.Scattering.Game, sc = G.state.scatter || null;
  return {
    day: G.state.scholar.day, at: [G.map.px, G.map.py], over: !!G.over,
    scattered: !!(G.scatterActive && G.scatterActive()),
    scatter: sc ? { day: sc.day, party: sc.party, adoptedDay: sc.adoptedDay, adoptedBy: sc.adoptedBy, adoptedId: sc.adoptedId, history: sc.history } : null,
    roster: (G.state.village.roster || []).slice(), joined: G.state.scholar.joinedVillage || null,
    screen: (document.querySelector('.pl') || {}).className || null,
    fits: document.scrollingElement.scrollHeight <= window.innerHeight + 1,
    buttons: [...document.querySelectorAll('button')].filter(b => b.offsetParent).map(b => b.textContent.trim().replace(/\s+/g, ' ').slice(0, 60)),
  };
});

async function run(browser, port, w, h) {
  const tag = w + 'x' + h;
  const trace = [];
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, serviceWorkers: 'block' });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(String(e.message)));
  try {
    await page.goto('http://127.0.0.1:' + port + '/index.html');
    await page.waitForFunction(() => window.Scattering && window.Scattering.Game && window.Scattering.PlayLoopScatter, null, { timeout: 20000 });
    // ---- PREPARED SCENE (engine calls, labelled) ----
    const prep = await page.evaluate((seed) => {
      const G = window.Scattering.Game;
      try { localStorage.clear(); } catch (e) { /* fresh storage */ }
      G.genRoster('Columbus, Ohio');
      G.newGame('Columbus, Ohio', null, G.generatedRoster[0].id, null, 'Scatter proof ' + seed);
      G.depart();
      const kid = G.playerKnowerId();
      for (const ov of G.state.otherVillages || []) { G.recordVillageLore(kid, ov.id, { how: 'visit' }); G.markSeen(ov.x, ov.y, 'visited'); }
      const r = G.scatterHaven('raid', {});
      const out = G.scatterOutlook();
      // the nearest haven with a way there thinks well of Haven
      // (a haven across a fast creek has no way there: "No way you know there")
      const vk = (G.journeyKinds() || []).find(k => k.id === 'visit') || { plans: [] };
      const way = id => vk.plans.some(p => p.target && p.target.village === id);
      const warm = out.filter(o => way(o.id)).sort((a, b) => a.dist - b.dist)[0];
      const ov = G.state.otherVillages.find(o => o.id === warm.id);
      ov.opinion = 60; ov.trust = 40;
      // ...and is a giving people with food to spare (adoption goes through
      // people, coordinator decision 2026-12-16): "Will take you in".
      ov.famine = false; ov.pantryKcal = Math.max(1, ov.population | 0) * 2000 * 4; // a full store (catchUpSim keeps four days), over scatter.wellFedDays
      ov.roster = Array.from({ length: Math.max(1, ov.population | 0) }, (_, i) => ({ id: ov.id + '_w' + i, name: 'Neighbour ' + (i + 1), age: 30 + i, alive: true, temperament: 'warm' }));
      if (ov.inner) delete ov.inner.mind;
      window.Scattering.ui.rerender();
      return { scatter: r && { party: r.party.length, home: r.home.length, neighbours: r.neighbours.length, wanderers: r.wanderers.length, kcal: r.kcal }, warm: warm.id, warmName: warm.name };
    }, SEED);
    trace.push({ prepared: 'newGame + depart; neighbours known; scatterHaven(raid) stands in for a rout; nearest haven opinion 60 / trust 40, warm people, a full store (4 days of food)', prep });
    await page.waitForTimeout(500);
    // A new run opens with its own sheets (the knack: "Something changed in
    // you"): answered as a player would, the first choice, by touch.
    // (The sheet can stand over the road screen: answer it first, or a tap
    // on the road lands on the sheet; run 2 at both sizes, kept on D:.)
    for (let i = 0; i < 6; i++) {
      await page.waitForTimeout(300);
      const b = await page.$('.sheet [data-sheetbtn]');
      if (!b) break;
      await tap(page, '.sheet [data-sheetbtn]', 'opening sheet: first choice', trace);
    }
    let s = await state(page);
    trace.push({ step: 'road dawn', state: s });
    await shot(page, tag + '-1-road-dawn');
    if (!/pl-scatter/.test(s.screen || '')) throw new Error('the road dawn is not up: ' + s.screen);
    if (!s.fits) throw new Error('the road dawn does not fit one screen');
    const dawnText = await page.textContent('.pl-scatter');
    if (!/Will take you in/.test(dawnText || '')) throw new Error('the road dawn does not say the warm haven will take you in: ' + (dawnText || '').slice(0, 300));
    // ---- PLAYED: choose the warm haven, walk, ask ----
    await tap(page, `[data-sc-seek="${prep.warm}"]`, 'seek ' + prep.warmName, trace);
    let asked = false;
    for (let i = 0; i < 14 && !asked; i++) {
      s = await state(page);
      if (await page.$('[data-pl-vc="askin"]')) {
        await shot(page, tag + '-2-at-their-fire');
        trace.push({ step: 'at their fire', state: s });
        const fireText = await page.textContent('body');
        if (!/food to spare/.test(fireText || '')) throw new Error('their card does not say they have food to spare');
        await tap(page, '[data-pl-vc="askin"]', 'Ask them to take you in', trace);
        asked = true;
        break;
      }
      if (await page.$('[data-pl="next"]')) { await tap(page, '[data-pl="next"]', 'walk on', trace); continue; }
      // A monster on the way (the standoff): go on past it as a player
      // would, by the same button, only when it is offered (run 1 at
      // 390x736 met one here; that trace is kept as failed-1-standoff).
      // Stopped short (a blind way ran into a creek: run 2 at 390x736, kept
      // as failed-2-blocked): the camp's "Walk on", then choose them again;
      // the ground now seen is routed around.
      if (await page.$('.pl-scatter [data-pl="again"]')) {
        trace.push({ step: 'stopped short, at camp', state: s }); await shot(page, tag + '-1c-stopped-short');
        await tap(page, '.pl-scatter [data-pl="again"]', 'walk on from camp', trace);
        if (await page.$(`[data-sc-seek="${prep.warm}"]:not([disabled])`)) await tap(page, `[data-sc-seek="${prep.warm}"]`, 'seek ' + prep.warmName + ' again', trace);
        continue;
      }
      if (await page.$('[data-pl-sd="go"]:not([disabled])')) { trace.push({ step: 'a monster on the way', state: s }); await shot(page, tag + '-1b-on-the-way'); await tap(page, '[data-pl-sd="go"]', 'go on past it', trace); continue; }
      if (await page.$('[data-pl-trouble]')) throw new Error('trouble on the way (a pending encounter); kept as a failing trace');
      throw new Error('no way on and no ask: ' + JSON.stringify(s.buttons));
    }
    if (!asked) throw new Error('never reached their fire');
    s = await state(page);
    trace.push({ step: 'answered', state: s });
    await shot(page, tag + '-3-answered');
    if (!s.scatter || !s.scatter.adoptedDay && s.scatter.adoptedDay !== 0) throw new Error('not adopted: ' + JSON.stringify(s.scatter));
    if (s.scattered) throw new Error('still scattered after adoption');
    if (!s.scatter.party.every(id => s.roster.indexOf(id) >= 0)) throw new Error('the party did not walk in');
    // ---- SAVED: save, reload, Continue ----
    await page.evaluate(() => window.Scattering.Game.save());
    await page.reload();
    await page.waitForFunction(() => window.Scattering && window.Scattering.Game, null, { timeout: 20000 });
    await page.waitForTimeout(800);
    await shot(page, tag + '-4-title');
    await tap(page, '[data-load]', 'Continue', trace);
    await page.waitForTimeout(800);
    s = await state(page);
    trace.push({ step: 'continued', state: s });
    await shot(page, tag + '-5-continued');
    if (!s.scatter || s.scatter.adoptedId !== prep.warm) throw new Error('the adoption did not survive Continue: ' + JSON.stringify(s.scatter));
    if (/pl-scatter/.test(s.screen || '')) throw new Error('the road screen came back after adoption');
    return { tag, ok: true, errors, trace };
  } catch (e) {
    await shot(page, tag + '-failed').catch(() => {});
    return { tag, ok: false, error: String(e && e.message), errors, trace };
  } finally {
    await ctx.close();
  }
}

(async () => {
  const srv = await serve();
  const port = srv.address().port;
  const browser = await pw.chromium.launch(process.env.CHROME_EXE ? { executablePath: process.env.CHROME_EXE } : {});
  const results = [];
  try {
    for (const [w, h] of [[390, 844], [390, 736]]) results.push(await run(browser, port, w, h));
  } finally {
    await browser.close();
    srv.close();
  }
  fs.writeFileSync(path.join(OUT, 'trace.json'), JSON.stringify({ seed: SEED, results }, null, 1));
  for (const r of results) console.log(r.tag, r.ok ? 'ok' : 'FAIL ' + r.error, r.errors.length ? 'page errors: ' + r.errors.length : '');
  process.exitCode = results.every(r => r.ok) ? 0 : 1;
})().catch(e => { console.error(e); process.exit(1); });
