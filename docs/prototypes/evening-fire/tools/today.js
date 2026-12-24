// node today.js <root> <outDir> <h> <save...>: the real game at the evening, by trusted touch. Extracts the evening's content and the scene art; screenshots today's evening.
'use strict';
const path = require('path'), fs = require('fs'), http = require('http');
const ROOT = path.resolve(process.argv[2] || '.'), OUT = path.resolve(process.argv[3] || '.'), HEIGHT = Number(process.argv[4]), SAVES = process.argv.slice(5);
const { chromium } = require(process.env.PLAYWRIGHT);
const EXTRACT = fs.readFileSync(path.join(__dirname, 'extract-fn.js'), 'utf8').replace(/if \(typeof module[\s\S]*$/, '');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.svg': 'image/svg+xml', '.webmanifest': 'application/manifest+json' };
function serve() {
  const srv = http.createServer((req, res) => {
    let u = decodeURIComponent(req.url.split('?')[0]); if (u === '/') u = '/index.html';
    const f = path.join(ROOT, u);
    if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); res.end(); return; }
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-store' }); fs.createReadStream(f).pipe(res);
  });
  return new Promise(r => srv.listen(0, '127.0.0.1', () => r(srv)));
}
module.exports.driver = async function driver(browser, url, height, shotsDir, tag) {
  const ctx = await browser.newContext({ viewport: { width: 390, height }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, serviceWorkers: 'block' });
  const page = await ctx.newPage(); const errors = [];
  page.on('pageerror', e => errors.push(String(e && e.message || e)));
  const c = await ctx.newCDPSession(page);
  await c.send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
  await page.addInitScript(() => {
    let a = 4242; Math.random = function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
    window.fieldTouches = []; document.addEventListener('pointerdown', e => { if (e.pointerType === 'touch') window.fieldTouches.push({ trusted: e.isTrusted }); }, true);
  });
  const H = { page, height, taps: 0, swipes: 0, log: [], errors,
    async tap(sel, why) {
      const el = page.locator(sel).first(); const r = await el.boundingBox();
      if (!r || r.y < 0 || r.y + r.height > height + 0.5 || r.x < 0 || r.x + r.width > 390.5) throw Error('Offscreen or missing ' + sel + ' ' + JSON.stringify(r));
      const hit = await el.evaluate(e => { const r = e.getBoundingClientRect(), at = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return at === e || e.contains(at); });
      if (!hit) throw Error('Covered ' + sel);
      const label = (await el.innerText()).replace(/\s+/g, ' ').slice(0, 70);
      await c.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: r.x + r.width / 2, y: r.y + r.height / 2 }] });
      await c.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
      H.taps++; H.log.push({ tap: label, why: why || '' }); await page.waitForTimeout(450);
    },
    async has(sel) { return page.evaluate(s => [...document.querySelectorAll(s)].some(b => b.offsetParent && !b.disabled), sel); },
    // A System sheet that opened over the fire (a level-up, a bond offer) is
    // answered as a player would before going on: its first choice, reached
    // by touch. Logged as an answered sheet.
    async answerSheet(sel) {
      for (let n = 0; n < 3; n++) {
        const open = await page.evaluate((s) => { const b = [...document.querySelectorAll('[data-sheetbtn]')].find(x => x.offsetParent); if (!b) return false; const t = document.querySelector(s); return !(t && t.closest('#inlineslot')); }, sel);
        if (!open) return;
        H.log.push({ sheet: 'answered before ' + sel });
        await H.swipeTo('[data-sheetbtn]', true); await H.tap('[data-sheetbtn]', 'answer a System sheet');
      }
    },
    async swipeTo(sel, inSheet) {
      if (!inSheet) await H.answerSheet(sel);
      for (let i = 0; i < Number(process.env.SWIPE_CAP || 40); i++) {
        const st = await page.evaluate((s) => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(), at = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2);
          let p = e.parentElement; while (p && p !== document.body) { const cs = getComputedStyle(p); if (/(auto|scroll)/.test(cs.overflowY) && p.scrollHeight > p.clientHeight) break; p = p.parentElement; }
          const b = (p && p !== document.body ? p : document.documentElement).getBoundingClientRect();
          return { ok: r.top >= b.top - 1 && r.bottom <= b.bottom + 1 && r.top >= 0 && r.bottom <= innerHeight && (at === e || e.contains(at)), y: r.top, top: Math.max(0, b.top), bottom: Math.min(innerHeight, b.bottom) }; }, sel);
        if (!st) throw Error('missing ' + sel); if (st.ok) return;
        const x = 195, down = st.y > (st.top + st.bottom) / 2; const a = down ? st.top + (st.bottom - st.top) * 0.75 : st.top + (st.bottom - st.top) * 0.25; const b = down ? st.top + (st.bottom - st.top) * 0.3 : st.top + (st.bottom - st.top) * 0.7;
        await c.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y: a }] });
        for (let k = 1; k <= 10; k++) { await c.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x, y: a + (b - a) * k / 10 }] }); await page.waitForTimeout(25); }
        await page.waitForTimeout(250); await c.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); H.swipes++; H.log.push({ swipe: sel }); await page.waitForTimeout(450);
      }
      throw Error('not reachable ' + sel);
    },
    async shot(label) {
      const file = path.join(shotsDir, `${tag}-${label}-${height}.png`);
      const m = await page.evaluate(() => ({ scrollH: document.documentElement.scrollHeight, inner: innerHeight, touches: (window.fieldTouches || []).length, trusted: (window.fieldTouches || []).every(x => x.trusted) }));
      await page.screenshot({ path: file }); H.log.push(Object.assign({ shot: path.basename(file) }, m)); return m;
    },
    close: () => ctx.close(),
  };
  await page.goto(url);
  return H;
};
async function loadSave(H, file) {
  const blob = fs.readFileSync(file, 'utf8');
  await H.page.waitForFunction(() => globalThis.Scattering && Scattering.Game && Scattering.Game.data && Scattering.Game.data.monsters, null, { timeout: 60000 });
  const key = await H.page.evaluate((json) => {
    localStorage.setItem('oversight.playloop', 'on');
    const st = JSON.parse(json);
    if (st.scholar && !st.scholar.knackChosen) { st.scholar.knackChosen = true; st.scholar.knackChoices = null; }
    const ok = Scattering.state.save(st); if (ok !== true) throw Error('save refused ' + ok); return st.runKey;
  }, blob);
  H.prepared = ['save loaded through Scattering.state.save; never-answered first-knack sheet marked chosen (w11 recipe)'];
  await H.page.reload(); await H.page.waitForFunction(() => document.querySelector('[data-load]'), null, { timeout: 60000 });
  await H.tap('button[data-load="' + key + '"]', 'Continue'); await H.page.waitForTimeout(1200);
  for (let i = 0; i < 4 && await H.has('[data-sheetbtn]'); i++) await H.tap('[data-sheetbtn]', 'sheet');
}
async function toEvening(H) {
  for (let i = 0; i < 6; i++) {
    if (await H.has('.pl-evening')) return;
    // Since lead/next c077c726ae the bearer's death card stands at first light, until Carry on.
    if (await H.has('[data-pl="fallen"]')) { H.prepared.push('the save holds an unacknowledged bearer death card: Carry on tapped by touch at first light'); await H.tap('[data-pl="fallen"]', 'Carry on (bearer death card)'); continue; }
    if (await H.has('[data-pl="stay"]')) { await H.tap('[data-pl="stay"]', 'stay home'); for (let k = 0; k < 4 && await H.has('[data-sheetbtn]'); k++) await H.tap('[data-sheetbtn]', 'sheet'); continue; }
    if (await H.has('[data-pl="home"]')) { await H.tap('[data-pl="home"]', 'head home'); continue; }
    await H.page.waitForTimeout(600);
  }
  if (!(await H.has('.pl-evening'))) throw Error('no evening');
}
module.exports.loadSave = loadSave; module.exports.toEvening = toEvening; module.exports.serve = serve;

async function carryOn(H) { if (await H.has('[data-pl="fallen"]')) { H.prepared.push('the save holds an unacknowledged bearer death card (the bot never presses it): Carry on tapped by touch'); await H.tap('[data-pl="fallen"]', 'Carry on (bearer death card)'); } }
async function prepCourting(H) {
  H.prepared.push('PREPARED (w11 recipe): an ally of Haven with regard 12, a second neighbour on the cooperation road allied to it, then the rivals\' daily courting check (_rivalCourts) run');
  return H.page.evaluate(() => {
    const G = Scattering.Game, ovs = (G.state.otherVillages || []).filter(v => v.id !== 'haven' && G.knowsVillage(v)), ms = G.mshipState();
    let o = ovs.find(v => (ms.allies || []).includes(v.id)); if (!o) { o = ovs.find(v => v.name === 'Stonebridge') || ovs[0]; ms.allies = (ms.allies || []).concat(o.id); o.allies = (o.allies || []).concat('haven'); }
    const by = ovs.find(v => v !== o && v.name === 'Emberhold') || ovs.find(v => v !== o);
    o.opinion = 12; by.allies = by.allies || []; if (!by.allies.includes(o.id)) by.allies.push(o.id);
    G._rivalOf(by).road = 'cooperation';
    const R = G.rivalsState(); if (R.courts) delete R.courts[o.id]; const n0 = R.log.length;
    G._rivalCourts(G.state.otherVillages, G.state.scholar.day);
    (Scattering.ui && Scattering.ui.rerender && Scattering.ui.rerender());
    return { log: R.log.slice(n0), o: o.name, by: by.name };
  });
}
module.exports.carryOn = carryOn; module.exports.prepCourting = prepCourting;
if (require.main === module) (async () => {
  const MODE = process.env.MODE || 'extract';
  const srv = await serve(); const base = 'http://127.0.0.1:' + srv.address().port + '/';
  const browser = await chromium.launch({ headless: true, executablePath: process.env.CHROMIUM });
  fs.mkdirSync(path.join(OUT, 'shots'), { recursive: true });
  const report = [];
  for (const sv of SAVES) {
    const variants = MODE === 'extract' && /d88/.test(sv) ? ['plain', 'courting'] : ['plain'];
    for (const variant of variants) {
      const tag = 'today-' + path.basename(sv, '.json').replace(/^save-/, '') + (variant === 'plain' ? '' : '-' + variant);
      const H = await module.exports.driver(browser, base, HEIGHT, path.join(OUT, 'shots'), tag);
      const row = { tag, height: HEIGHT, mode: MODE };
      try {
        await loadSave(H, sv); await toEvening(H); await carryOn(H);
        if (variant === 'courting') row.courting = await prepCourting(H);
        await H.page.waitForTimeout(400);
        row.evening = await H.shot('evening');
        if (MODE === 'extract') {
          const content = await H.page.evaluate(EXTRACT + '; extractEvening(Scattering.Game)');
          content.art = await H.page.evaluate(() => { const s = document.querySelector('.pl-evening .pl-art svg'); return s ? s.outerHTML : ''; });
          content.todayLine = await H.page.evaluate(() => { const l = document.querySelector('.pl-evening .pl-line'); return l ? l.innerText : ''; });
          content.source = { save: path.basename(sv), variant, read: 'in the browser, at the evening screen reached by touch (Continue, Stay and tend Haven)', prepared: H.prepared.slice(), court: row.courting || null };
          // Today's night: go to the fire by touch; is a courting warning there?
          await H.tap('[data-pl="fire"]', 'Go to the fire'); await H.page.waitForTimeout(800);
          for (let k = 0; k < 4 && await H.has('[data-sheetbtn]'); k++) await H.tap('[data-sheetbtn]', 'sheet');
          row.night = await H.shot('night');
          row.nightHasCourting = await H.page.evaluate(() => /courting/i.test(document.body.innerText));
          content.nightArt = await H.page.evaluate(() => { const s = document.querySelector('.pl-night .pl-art svg'); return s ? s.outerHTML : ''; });
          content.night = await H.page.evaluate(() => [...document.querySelectorAll('.pl-night .pl-feel, .pl-night .pl-learn, .pl-night .pl-cast-line')].map(e => ({ cls: e.className, text: e.innerText.replace(/\s+/g, ' ') })));
          fs.writeFileSync(path.join(OUT, 'content-' + path.basename(sv, '.json').replace(/^save-/, '') + (variant === 'plain' ? '' : '-' + variant) + '.json'), JSON.stringify(content));
          row.counts = { asks: content.asks.length, people: content.people.length, gather: content.gatherings.length, villages: content.villages.length, counter: !!content.counter, prep: content.prepCount };
        } else {
          row.tasks = await require(process.env.TASKS_FILE ? require('path').resolve(process.env.TASKS_FILE) : './tasks-today.js').run(H);
        }
      } catch (e) { row.failed = e.message; try { await H.shot('FAILED'); } catch (e2) { console.warn(e2.message); } }
      row.taps = H.taps; row.swipes = H.swipes; row.log = H.log; row.prepared = H.prepared; row.errors = H.errors.slice(0, 5);
      report.push(row); console.log(tag, HEIGHT, MODE, row.failed || '', JSON.stringify(row.counts || ''), 'nightCourting', row.nightHasCourting, 'taps', H.taps, 'errors', H.errors.length);
      await H.close();
    }
  }
  fs.writeFileSync(path.join(OUT, `report-${MODE}-${HEIGHT}.json`), JSON.stringify(report, null, 1));
  await browser.close(); srv.close();
})();
