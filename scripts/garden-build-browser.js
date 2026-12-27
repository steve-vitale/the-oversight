#!/usr/bin/env node
// garden-build-browser.js: the garden's build step on a phone (w11
// 2026-12-23). The light ("glaze") is built from the build step, not a row
// of its own in the garden list. In a real browser at 390x736 and 390x844
// with trusted CDP touch: the play loop's Garden action opens the garden
// card; with garden magic the player has seen at Haven, a bed and the
// makings of a light, the card has one build row and no light row; a touch
// on the build row opens a new bed and the light; a touch on the light is
// the player's day on it (the keeper finishes it), and the card then offers
// no light. Control: the same scene with the magic never seen shows the
// plain New bed row and no light anywhere.
//
// PREPARED scenes are labelled in the trace: a new play-loop run through
// newGame/depart; one bed, Haven's wood and two rawhides in the stash, a
// resident holding Green Thumb and seen casting it, that resident's
// neighbour keeping the garden, set on the state and the screen redrawn.
// Every press after that is a trusted touch.
//
//   PLAYWRIGHT=<playwright package> [CHROME=<chromium exe>] \
//     node scripts/garden-build-browser.js [--out <dir>] [--heights 736,844]
'use strict';
const http = require('http');
const fs = require('fs');
const os = require('os');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i >= 0 ? process.argv[i + 1] : d; };
const OUT = path.resolve(arg('out', path.join(os.tmpdir(), 'garden-build-browser')));
const HEIGHTS = String(arg('heights', '736,844')).split(',').map(Number);
const SEED = Number(arg('seed', '4242'));
const pw = require(process.env.PLAYWRIGHT || 'playwright');
const { runDice } = require('./screen-truth-check.js');
fs.mkdirSync(path.join(OUT, 'shots'), { recursive: true });

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.svg': 'image/svg+xml', '.webmanifest': 'application/manifest+json', '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg', '.wav': 'audio/wav', '.woff2': 'font/woff2' };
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
const check = (h, scene, name, ok, info) => {
  if (ok) pass++; else fail++;
  trace.push({ height: h, scene, check: name, ok: !!ok, info: info === undefined ? null : info });
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${h} ${scene}: ${name}${ok || info === undefined ? '' : ' — ' + JSON.stringify(info)}`);
};

async function session(browser, base, height, scene, body) {
  const ctx = await browser.newContext({ viewport: { width: 390, height }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, serviceWorkers: 'block' });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(String(e && e.message || e)));
  const c = await ctx.newCDPSession(page);
  await c.send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
  await page.addInitScript(runDice, SEED);
  await page.addInitScript(() => {
    window.__touches = [];
    document.addEventListener('pointerdown', e => { if (e.pointerType === 'touch') window.__touches.push(e.isTrusted); }, true);
  });
  const H = {
    page, height,
    async tap(sel) {
      const el = page.locator(sel).first();
      const r = await el.boundingBox();
      if (!r || r.y < 0 || r.y + r.height > height || r.x < 0 || r.x + r.width > 390) throw Error('offscreen or missing ' + sel + ' ' + JSON.stringify(r));
      const hit = await el.evaluate(e => { const b = e.getBoundingClientRect(), at = document.elementFromPoint(b.x + b.width / 2, b.y + b.height / 2); return at === e || e.contains(at); });
      if (!hit) throw Error('covered ' + sel);
      await c.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: r.x + r.width / 2, y: r.y + r.height / 2 }] });
      await c.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
      await page.waitForTimeout(450);
    },
    // a slow upward touch swipe inside an element (reads further down it)
    async swipeUp(sel) {
      const r = await page.locator(sel).first().boundingBox();
      const x = r.x + r.width / 2, a = r.y + r.height * 0.8, b = r.y + r.height * 0.2;
      await c.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y: a }] });
      for (let k = 1; k <= 10; k++) { await c.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x, y: a + (b - a) * k / 10 }] }); await page.waitForTimeout(25); }
      await page.waitForTimeout(200);
      await c.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
      await page.waitForTimeout(400);
    },
    async has(sel) { return page.evaluate(s => [...document.querySelectorAll(s)].some(b => b.offsetParent), sel); },
    async sheets() { for (let i = 0; i < 4 && await H.has('[data-sheetbtn]'); i++) await H.tap('[data-sheetbtn]'); },
    async shot(label) { await page.screenshot({ path: path.join(OUT, 'shots', `${scene}-${label.replace(/\W+/g, '-')}-${height}.png`) }); },
    prepared(label) { trace.push({ height, scene, prepared: label }); },
    // a new play-loop (or classic) run written through the game's own save, then Continued by touch
    async newRun(opts) {
      H.prepared('new run through newGame/depart' + (opts.arrived ? ', day 7 and checkSystemArrival' : '') + (opts.unmark ? ', the arrival left unmarked as a save from before the fix' : '') + (opts.noMonsters ? ', world monsters cleared' : '') + ', play loop ' + (opts.playloop ? 'on' : 'off'));
      const key = await page.evaluate((o) => {
        const G = Scattering.Game;
        localStorage.setItem('oversight.playloop', o.playloop ? 'on' : 'off');
        G.genRoster('Columbus, Ohio'); G.newGame('Columbus, Ohio', null, G.generatedRoster[0].id); G.depart();
        if (o.noMonsters) G.state.worldMonsters = [];
        if (o.arrived) {
          G.state.scholar.day = 7; G.checkSystemArrival();
          const s = G.state.scholar; s.knackChosen = true; s.knackChoices = null; s.abilityChoices = null;
        }
        if (o.unmark) delete G.state.systemAnimationShown;
        const ok = Scattering.state.save(G.state);
        if (ok !== true) throw Error('save refused ' + ok);
        return G.state.runKey;
      }, opts);
      await page.reload();
      await page.waitForFunction(() => document.querySelector('[data-load]'), null, { timeout: 60000 });
      await H.tap('button[data-load="' + key + '"]');
      await page.waitForTimeout(1500);
      return key;
    },
    async fits() { return page.evaluate(() => ({ page: document.documentElement.scrollHeight, inner: innerHeight, ok: document.documentElement.scrollHeight <= innerHeight })); },
  };
  try {
    await page.goto(base + '/');
    await page.waitForFunction(() => globalThis.Scattering && Scattering.Game && Scattering.Game.data && Scattering.Game.data.monsters, null, { timeout: 60000 });
    await body(H);
  } catch (e) {
    check(height, scene, 'scene ran to its end', false, e.message);
    try { await H.shot('FAILED'); } catch (e2) { console.warn('screenshot', e2.message); }
  } finally {
    check(height, scene, 'every press was a trusted touch', await page.evaluate(() => (window.__touches || []).every(Boolean)).catch(() => false));
    check(height, scene, 'no page errors', errors.length === 0, errors.slice(0, 3));
    await ctx.close();
  }
}

async function gardenScene(H, seen) {
  await H.newRun({ playloop: true });
  await H.sheets();
  await H.tap('[data-pl="stay"]'); await H.sheets();
  for (let i = 0; i < 6 && await H.has('[data-plh-later]'); i++) { H.prepared('evening ask put off with Not now (touch)'); await H.tap('[data-plh-later]'); }
  H.prepared('one bed, wood and two rawhides at Haven, a resident with Green Thumb' + (seen ? ' seen casting it' : ' never seen') + ', a keeper; screen redrawn');
  await H.page.evaluate((seen) => {
    const G = Scattering.Game, v = G.state.village, R = G.data.gardening, s = G.state.scholar;
    const ids = (v.roster || []).filter(id => id !== G.villagerId && G.getPerson(id) && !G.getPerson(id).dead);
    const keeper = ids[0], caster = ids[1];
    const plots = G.gardenPlots(); plots.length = 0;
    plots.push({ pid: null, plantedDay: 0, lastTend: 0, lastHarvest: 0, weeds: 0, dead: false });
    v.greenhouse = { lights: 0, work: 0 }; v.wood = R.greenhouse.wood;
    const st = G.stashState().materials; st.hide = 2;
    v.npcAbilities = v.npcAbilities || {}; v.npcAbilities[caster] = ['green_thumb'];
    v.gardenMagicSeen = seen ? { [caster]: true } : {};
    v.gardenKeeper = keeper; v.gardenKeeperDeclined = false; v.gardenKeeperDay = s.day;
    s.kcal = Math.max(s.kcal || 0, 2000);
    Scattering.ui.rerender();
  }, seen);
  await H.page.waitForTimeout(400);
  // Step outside lies under Around Haven's line now: opened by touch, as a player does.
  if (!(await H.has('[data-pl-act="Step outside"]')) && await H.has('[data-pl-line="around"]')) await H.tap('[data-pl-line="around"]');
  if (await H.has('[data-pl-act="Step outside"]')) await H.tap('[data-pl-act="Step outside"]');
  const act = await H.page.evaluate(() => { const b = [...document.querySelectorAll('[data-pl-act]')].find(e => /^Garden/.test(e.dataset.plAct) && e.offsetParent); return b ? b.dataset.plAct : null; });
  if (!act) throw Error('no Garden action on the place: ' + JSON.stringify(await H.page.evaluate(() => ({ acts: [...document.querySelectorAll('[data-pl-act]')].map(e => e.dataset.plAct + (e.offsetParent ? '' : '(hidden)')), cards: [...document.querySelectorAll('.pl-card')].map(e => e.className), area: Scattering.Game.areaActions().map(a => a.label) }))));
  await H.tap(`[data-pl-act="${act}"]`);
  if (!(await H.has('.pl-garden'))) throw Error('no garden card');
}
const ids = (H) => H.page.evaluate(() => [...document.querySelectorAll('.pl-garden [data-pl-garden]')].filter(b => b.offsetParent).map(b => b.dataset.plGarden));

async function main() {
  const srv = await serve();
  const base = 'http://127.0.0.1:' + srv.address().port;
  const browser = await pw.chromium.launch(Object.assign({ headless: true }, process.env.CHROME ? { executablePath: process.env.CHROME } : {}));
  try {
    for (const h of HEIGHTS) {
      await session(browser, base, h, 'build-step', async (H) => {
        await gardenScene(H, true);
        let list = await ids(H);
        const all = await H.page.evaluate(() => ((Scattering.Game.gardenChoices() || {}).choices || []).map(c => c.id));
        check(h, 'build-step', 'the garden card has one build row and no light row', all.includes('build') && !all.includes('glaze') && !all.includes('make'), { all, shown: list });
        if (!list.includes('build')) { H.prepared('build row is under More in the garden: opened by touch'); await H.tap('[data-pl="garden-more"]'); list = await ids(H); }
        await H.shot('garden card');
        check(h, 'build-step', 'the build row is on screen', list.includes('build'), list);
        check(h, 'build-step', 'the card fits the phone', (await H.fits()).ok, await H.fits());
        await H.tap('.pl-garden [data-pl-garden="build"]');
        list = await ids(H);
        await H.shot('build step open');
        check(h, 'build-step', 'a touch on the build row opens a new bed and the light', list.length === 2 && list.includes('make') && list.includes('glaze'), list);
        const txt = await H.page.evaluate(() => { const b = document.querySelector('.pl-garden [data-pl-garden="glaze"]'); return b ? b.innerText : ''; });
        check(h, 'build-step', 'the light reads what it is and who finishes it', /light over bed 1/.test(txt) && /finishes it/.test(txt), txt);
        check(h, 'build-step', 'the open build step fits the phone', (await H.fits()).ok, await H.fits());
        await H.tap('.pl-garden [data-pl-garden="glaze"]');
        await H.sheets();
        const gh = await H.page.evaluate(() => Scattering.Game.state.village.greenhouse);
        check(h, 'build-step', 'the touch is the player\'s day on the light', gh && gh.work === 1, gh);
        const after = await H.page.evaluate(() => { const c = ((Scattering.Game.gardenChoices() || {}).choices || []); return c.flatMap(x => [x.id].concat((x.options || []).map(o => x.id + '/' + o.id))); });
        check(h, 'build-step', 'then nothing more to press for the light', !after.some(x => /glaze/.test(x)), after);
        await H.shot('after the light');
      });
      await session(browser, base, h, 'magic-unseen', async (H) => {
        await gardenScene(H, false);
        const all = await H.page.evaluate(() => ((Scattering.Game.gardenChoices() || {}).choices || []).flatMap(x => [x.id].concat((x.options || []).map(o => x.id + '/' + o.id))));
        await H.shot('garden card');
        check(h, 'magic-unseen', 'control: magic never seen, the plain New bed row and no light anywhere', all.includes('make') && !all.includes('build') && !all.some(x => /glaze/.test(x)), all);
      });
    }
  } finally {
    await browser.close(); srv.close();
    fs.writeFileSync(path.join(OUT, 'trace.json'), JSON.stringify({ seed: SEED, heights: HEIGHTS, pass, fail, trace }, null, 1));
  }
  console.log(`garden-build-browser: ${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
}
main().catch(e => { console.error(e); process.exit(1); });
