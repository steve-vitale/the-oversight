#!/usr/bin/env node
// fight-label-browser.js: the fight's labels never cover the creature.
// The place-screen fight is opened at 390x736 and 390x844 (PREPARED: a new
// run, one monster put on the bearer's ground, its square set) with a small,
// a big and a titan-sized monster, near and far, left, middle and right. The
// drawn creature's box and every label's box are measured in the page; no
// label may overlap it from above. Screenshots to --out.
//   PLAYWRIGHT=<package> [CHROME=<exe>] node scripts/fight-label-browser.js [--out <dir>]
'use strict';
const http = require('http'), fs = require('fs'), os = require('os'), path = require('path');
const ROOT = path.join(__dirname, '..');
const i = process.argv.indexOf('--out');
const OUT = path.resolve(i >= 0 ? process.argv[i + 1] : path.join(os.tmpdir(), 'fight-label-browser'));
const pw = require(process.env.PLAYWRIGHT || 'playwright');
fs.mkdirSync(OUT, { recursive: true });
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png' };
(async () => {
  const srv = http.createServer((q, r) => {
    let u = decodeURIComponent(q.url.split('?')[0]); if (u === '/') u = '/index.html';
    const f = path.join(ROOT, u);
    if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
    r.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-store' }); r.end(fs.readFileSync(f));
  });
  await new Promise(r => srv.listen(0, '127.0.0.1', r));
  const browser = await pw.chromium.launch(Object.assign({ headless: true }, process.env.CHROME ? { executablePath: process.env.CHROME } : {}));
  let pass = 0, fail = 0;
  try {
    for (const h of [736, 844]) {
      const ctx = await browser.newContext({ viewport: { width: 390, height: h }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, serviceWorkers: 'block' });
      const p = await ctx.newPage();
      await p.addInitScript(() => { let a = 4242; Math.random = function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; });
      await p.goto('http://127.0.0.1:' + srv.address().port + '/');
      await p.waitForFunction(() => globalThis.Scattering && Scattering.Game && Scattering.Game.data && Scattering.Game.data.monsters);
      await p.evaluate(() => {
        const G = Scattering.Game; localStorage.setItem('oversight.playloop', 'on');
        G.genRoster('Columbus, Ohio'); G.newGame('Columbus, Ohio', null, G.generatedRoster[0].id); G.depart();
        const s = G.state.scholar; s.day = 20; G.checkSystemArrival(); G.state.systemAnimationShown = true; s.knackChosen = true; s.knackChoices = null; s.abilityChoices = null;
        G.state.worldMonsters = []; G.map.px = G.map.px > 4 ? 2 : 6; s.insideHaven = false;
      });
      for (const size of [1, 2, 3]) for (const [dx, dy] of [[-4, 0], [0, -4], [3, 0], [-1, 0], [0, 1], [1, 0], [-4, -5]]) {
        const r = await p.evaluate(([size, dx, dy]) => {
          const G = Scattering.Game;
          G.tbfight = null; G.startCombat('gallowdeer'); 
          const m = G.tbfight.fighters.find(f => f.kind === 'monster'), me = G.tbFighter('p');
          for (const f of G.tbfight.fighters) if (f !== m && f !== me) f.alive = false;
          me.mx = 5; me.my = 6; m.mx = 5 + dx; m.my = 6 + dy; me.moveLeft = 3; me.acted = false;
          G.tbfight.turnIdx = G.tbfight.order ? G.tbfight.order.indexOf('p') : 0;
          const size0 = G.fighterSize; G.fighterSize = f => (f === m ? size : size0.call(G, f)); // the art's size only
          Scattering.ui.rerender();
          G.fighterSize = size0;
          const box = e => { const b = e.getBoundingClientRect(); return { l: b.left, r: b.right, t: b.top, b: b.bottom }; };
          const c = document.querySelector('.pl-fc .pl-creature'), art = document.querySelector('.pl-fc-art');
          if (!c) return { none: document.body.className + ' ' + (document.querySelector('.pl') || {}).className };
          return { c: box(c), art: box(art), pills: [...document.querySelectorAll('.pl-fc .pl-pills span')].map(e => Object.assign(box(e), { text: e.textContent })) };
        }, [size, dx, dy]);
        const hit = r.none ? null : r.pills.filter(q => q.l < r.c.r && q.r > r.c.l && q.t < r.c.b && q.b > r.c.t + 1);
        const ok = !r.none && !hit.length && r.c.t >= r.art.t;
        if (ok) pass++; else fail++;
        console.log(`${ok ? 'ok  ' : 'FAIL'} ${h} size ${size} at ${dx},${dy}${ok ? '' : ' ' + JSON.stringify(r)}`);
        if ((dx === -4 || dx === -1) && !dy) { await p.waitForTimeout(3200); await p.screenshot({ path: path.join(OUT, `label-size${size}-${dx === -4 ? 'left' : 'close'}-${h}.png`) }); }
      }
      await ctx.close();
    }
  } finally { await browser.close(); srv.close(); }
  console.log(`\nfight-label-browser: ${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
