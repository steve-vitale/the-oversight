#!/usr/bin/env node
// fight-more-browser.js: "More choices" on the fight card, by touch, at 390x736
// and 390x844. PREPARED fights on the road: the Algorithm and the Eater met by
// somebody who knows their answer (six rows folded), and the fullest one we can
// make: the Eater, four more beasts, three of yours beside you, nine gifts and a
// pack with something to feed it. With the list open: the page is one screen and
// doesn't move, the scene, the coming blow and the pinned sign are on it, so are
// the way to end the turn, to run and to close the list, every row can be read
// whole, a list longer than its frame says so, a finger reaches its end, and the
// last row, tapped, is the one that happens.
//   PLAYWRIGHT=<package> [CHROME=<exe>] node scripts/fight-more-browser.js [--out <dir>] [--root <checkout>] [--control]
// --control: the list takes all the room it wants, as it did before: must fail.
'use strict';
const http = require('http'), fs = require('fs'), os = require('os'), path = require('path');
const arg = (n, d) => { const i = process.argv.indexOf('--' + n); return i >= 0 ? process.argv[i + 1] : d; };
const ROOT = path.resolve(arg('root', path.join(__dirname, '..')));
const OUT = path.resolve(arg('out', path.join(os.tmpdir(), 'fight-more-browser')));
const CONTROL = process.argv.includes('--control');
const pw = require(process.env.PLAYWRIGHT || 'playwright');
const { runDice } = require('./screen-truth-check.js');
fs.mkdirSync(OUT, { recursive: true });
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png' };
const GIFTS = ['game_sense', 'bird_strike', 'static_toss', 'pack_hunt', 'come_get_some', 'pocket_sand', 'war_cry', 'haymaker', 'intimidating_presence'];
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
  const on0 = (b, v) => !!b && b.t >= 0 && b.b <= v.inner && !b.cut;
  const ok = (c, l, x) => { if (c) pass++; else fail++; console.log(`${c ? 'ok  ' : 'FAIL'} ${l}${c || !x ? '' : ' ' + JSON.stringify(x)}`); };
  try {
    // A fresh page for each fight: running from one ends it a moment later.
    for (const h of [736, 844]) for (const kind of ['algorithm', 'eater', 'full']) {
      const ctx = await browser.newContext({ viewport: { width: 390, height: h }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, serviceWorkers: 'block' });
      const p = await ctx.newPage(), errs = [], cdp = await ctx.newCDPSession(p);
      await p.addInitScript(runDice, 4242);
      p.on('pageerror', e => errs.push(e.message));
      await p.goto('http://127.0.0.1:' + srv.address().port + '/');
      await p.waitForFunction(() => globalThis.Scattering && Scattering.Game && Scattering.Game.data && Scattering.Game.data.monsters, null, { timeout: 90000 });
      await p.waitForTimeout(1500);
      if (CONTROL) await p.addStyleTag({ content: '.pl-fc .pl-fc-more{max-height:none!important}' });
      await p.evaluate((gifts) => {
        const G = Scattering.Game; localStorage.setItem('oversight.playloop', 'on');
        G.genRoster('Columbus, Ohio'); G.newGame('Columbus, Ohio', null, G.generatedRoster[0].id); G.depart();
        const s = G.state.scholar; s.day = 40; G.checkSystemArrival(); G.state.systemAnimationShown = true; s.knackChosen = true; s.knackChoices = null; s.abilityChoices = null; s.integration = 100;
        G.map.px = G.map.px > 4 ? 2 : 6; s.insideHaven = false;
        const road = { x: G.map.px, y: G.map.py };
        Scattering.Drama.shake = () => {}; // a blow's shake moves the page while it is measured
        window.scene = (kind) => {
          const id = kind === 'full' ? 'eater' : kind;
          G.tbfight = null; G.over = false; G.state.worldMonsters = []; G.map.px = road.x; G.map.py = road.y; s.insideHaven = false; s.health = 60; s.kcal = 2300; s.day = 40;
          G.state.villagerTricks = { [id]: true }; G.state.village.party = [];
          s.abilities = kind === 'full' ? gifts.filter(g => G.data.abilities.some(a => a.id === g)).map(g => ({ id: g, level: 1 })) : [];
          s.inventory = [{ id: 'venison', itemId: 'venison', name: 'Old venison', units: 2, kcalEach: 400, kg: 0.3, spoilDay: 39 }];
          G.startCombat(id); window.__full = kind === 'full'; // there, every beast has a blow coming: the longest warning
          const f = G.tbfight, me = G.tbFighter('p'), m = f.fighters.find(x => x.kind === 'monster');
          if (kind === 'algorithm') m.sigAlgo = Object.assign(m.sigAlgo || {}, { shown: 'IT EXPECTS YOU STRIKING AGAIN' }); // as after your first strike
          if (kind === 'full') {
            for (const x of f.fighters) if (x !== m && x !== me) x.alive = false;
            me.mx = 4; me.my = 6; m.mx = 4; m.my = 4;
            [[2, 4], [6, 5], [5, 3], [1, 6]].forEach(([mx, my], i) => { const c = Object.assign({}, m, { key: 'x' + i, mx, my, hp: Math.round(m.maxHp * [1, 0.8, 0.5, 0.2][i]) }); f.fighters.push(c); f.order.push(c.key); });
            G.state.village.roster.filter(x => x !== G.villagerId).slice(0, 3).forEach((v, i) => { f.fighters.push({ key: 'v' + i, kind: 'villager', villagerId: v, name: G.villagerName ? G.villagerName(v) : 'Friend', hp: 60, maxHp: 100, alive: true, mx: 3 + i, my: 7 }); f.order.push('v' + i); });
          }
          window.yours();
          return !!document.querySelector('.pl-fc');
        };
        // Your turn, whole: whatever the others were still playing out is stopped.
        window.yours = () => { for (let i = setTimeout(() => 0, 0); i > 0; i--) clearTimeout(i); const f = G.tbfight, me = G.tbFighter('p'); f.turnIdx = f.order.indexOf('p'); me.acted = false; me.moveLeft = 3; if (window.__full) for (const m of f.fighters.filter(x => x.kind === 'monster' && x.alive)) m.telegraph = { kind: 'direct', targetKey: 'p', dmg: 20, attackName: 'the long swallow', turnsLeft: 1 }; Scattering.ui.rerender(); window.scrollTo(0, 0); };
        window.look = () => {
          const box = (q) => { const e = document.querySelector(q); if (!e || !e.getClientRects().length) return null; const b = e.getBoundingClientRect(); return { t: Math.round(b.top), b: Math.round(b.bottom), cut: e.scrollHeight > e.clientHeight + 1 }; };
          const l = document.querySelector('.pl-fc-list'), se = document.scrollingElement;
          return { page: se.scrollHeight, inner: innerHeight, y: Math.round(scrollY), art: box('.pl-fc-art'), threat: box('.pl-threat'), tell: box('[data-pl="tell"]'), sign: (() => { const e = document.querySelector('[data-pl="signs"]'), b = e && box('.pl-fc-log'); return b && Object.assign(b, { cut: Math.round(e.getBoundingClientRect().bottom) > b.b + 1 }); })(), row: box('.pl-fc-row'), more: box('[data-pl-fcmore]'),
            first: (() => { const b = l.querySelector('[data-pl-fc]'), q = b.getBoundingClientRect(), f = l.getBoundingClientRect(); return { name: b.querySelector('span').textContent, whole: q.top >= f.top - 1 && q.bottom <= f.bottom - (l.classList.contains('pl-fc-longer') ? 28 : 0) }; })(),
            list: { h: l.clientHeight, all: l.scrollHeight, n: l.querySelectorAll('[data-pl-fc]').length, left: Math.round(l.scrollHeight - l.clientHeight - l.scrollTop) },
            cut: [...l.querySelectorAll('[data-pl-fc]')].filter(b => [b, ...b.querySelectorAll('small')].some(e => e.scrollHeight > e.clientHeight + 1 || e.scrollWidth > e.clientWidth + 1)).map(b => b.innerText),
            said: ((document.querySelector('[data-pl="below"]') || {}).textContent || '') };
        };
      }, GIFTS);
      const swipe = async (x, y0, y1) => {
        const at = (y) => [{ x: Math.round(x), y: Math.round(y) }];
        await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: at(y0) });
        for (let i = 1; i <= 8; i++) { await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: at(y0 + (y1 - y0) * i / 8) }); await p.waitForTimeout(16); }
        await p.waitForTimeout(300); // rest first: see fight-aim-browser.js
        await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await p.waitForTimeout(100);
      };
      const T = `${h} ${kind}`;
      {
        const drawn = await p.evaluate(k => scene(k), kind); ok(drawn, `${T}: drawn as the place`); 
        await p.waitForTimeout(3500);
        const front = await p.evaluate(() => { yours(); return Object.assign(look(), { mine: Scattering.Game.tbIsPlayerTurn(), warned: document.querySelector('[data-pl="tell"]').textContent }); });
        ok(front.mine, `${T}: your turn (${front.warned})`);
        ok(front.page <= front.inner && on0(front.tell, front), `${T}: the front fits the screen, the coming blow whole on it`, front);
        await p.screenshot({ path: path.join(OUT, `${kind}-${h}-front.png`) });
        await p.locator('[data-pl-fcmore]').tap(); await p.waitForTimeout(200);
        let v = await p.evaluate(() => look());
        await p.screenshot({ path: path.join(OUT, `${kind}-${h}.png`) });
        const on = b => b && b.t >= 0 && b.b <= v.inner;
        ok(v.page <= v.inner && v.y === 0, `${T}: ${v.list.n} rows open, and the page is still one screen (${v.page} on ${v.inner}; ${v.list.h} of ${v.list.all} of the list shows)`, v);
        ok(on(v.art) && on(v.threat) && on(v.tell) && !v.tell.cut, `${T}: the scene, who it is and the coming blow stay in view, whole`, v);
        ok((!front.sign && kind !== 'algorithm') || (on(v.sign) && !v.sign.cut), `${T}: what is pinned stays in view, whole`, v);
        ok(on(v.row) && on(v.more), `${T}: ending the turn, running and closing the list are whole on the screen`, v);
        ok(v.first.whole, `${T}: the first row is whole in view before any scrolling (${v.first.name})`, v);
        ok(v.list.h >= 84 && !v.cut.length, `${T}: every row is read whole`, v);
        ok((v.list.left > 8) === /further down/.test(v.said), `${T}: ${v.list.left > 8 ? 'more than fits, and it says so' : 'all of it in view'}`, v);
        const bx = await p.locator('.pl-fc-list').boundingBox();
        for (let k = 0; k < 14 && await p.evaluate(() => look().list.left > 2); k++) await swipe(bx.x + bx.width / 2, bx.y + bx.height * 0.85, bx.y + bx.height * 0.1);
        v = await p.evaluate(() => look());
        ok(v.list.left <= 2 && v.y === 0 && !v.said, `${T}: a finger reaches the end, and only the list moved`, v);
        await p.screenshot({ path: path.join(OUT, `${kind}-${h}-end.png`) });
        const last = p.locator('.pl-fc-list [data-pl-fc]').last(), id = await last.getAttribute('data-pl-fc');
        await p.evaluate(() => { const G = Scattering.Game; window.__did = null; if (!G.fightChoose.__w) { const r = G.fightChoose; G.fightChoose = function (x) { window.__did = x; return r.apply(this, arguments); }; G.fightChoose.__w = 1; } });
        const at = await last.boundingBox(); await p.touchscreen.tap(at.x + at.width / 2, at.y + at.height / 2); await p.waitForTimeout(300);
        ok(await p.evaluate(x => window.__did === x || (/^fold:|sig/.test(x) && !!document.querySelector('.pl-fc-pick')), id), `${T}: the last row, tapped, is the one that happens (${id})`, await p.evaluate(() => window.__did));
      }
      ok(!errs.length, `${T}: no page errors`, errs);
      await ctx.close();
    }
  } finally { await browser.close(); srv.close(); }
  console.log(`\nfight-more-browser: ${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
