#!/usr/bin/env node
// fight-aim-browser.js: choosing whom, what to say and where, by touch, at
// 390x736 and 390x844. PREPARED scenes on the road: one beast, five beasts
// with three of yours beside you, an uprising of four, and Blink. In each the
// row is found (under More when it is there), tapped, read, left, tapped
// again, the list is swiped to its end by a finger and its last aim is
// tapped. Measured in the page: the place and the message stay on screen
// while the question is open, the way back is whole on it, nothing but the
// opened list scrolls, a list longer than its frame says there is more, and
// leaving costs nothing. Screenshots to --out.
//   PLAYWRIGHT=<package> [CHROME=<exe>] node scripts/fight-aim-browser.js [--out <dir>] [--root <checkout>] [--measure]
// --measure only reports how long the More list is (it runs on older checkouts).
'use strict';
const http = require('http'), fs = require('fs'), os = require('os'), path = require('path');
const arg = (n, d) => { const i = process.argv.indexOf('--' + n); return i >= 0 ? process.argv[i + 1] : d; };
const ROOT = path.resolve(arg('root', path.join(__dirname, '..')));
const OUT = path.resolve(arg('out', path.join(os.tmpdir(), 'fight-aim-browser')));
const MEASURE = process.argv.includes('--measure');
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
  const ok = (c, l, x) => { if (c) pass++; else fail++; console.log(`${c ? 'ok  ' : 'FAIL'} ${l}${c || !x ? '' : ' ' + JSON.stringify(x)}`); };
  try {
    for (const h of [736, 844]) {
      const ctx = await browser.newContext({ viewport: { width: 390, height: h }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, serviceWorkers: 'block' });
      const p = await ctx.newPage(), errs = [], cdp = await ctx.newCDPSession(p);
      p.on('pageerror', e => errs.push(e.message));
      await p.addInitScript(runDice, 4242);
      await p.addInitScript(() => { const roll = Math.random; Math.random = () => { const n = window.__draws.run, v = roll(); if (window.__draws.run > n && window.__who) window.__who.push(new Error().stack.split('\n').slice(2, 5).join(' < ')); return v; }; }); // who rolled, for a failure's sake
      await p.goto('http://127.0.0.1:' + srv.address().port + '/');
      await p.waitForFunction(() => globalThis.Scattering && Scattering.Game && Scattering.Game.data && Scattering.Game.data.monsters, null, { timeout: 90000 });
      await p.waitForTimeout(1500);
      await p.evaluate((gifts) => {
        const G = Scattering.Game; localStorage.setItem('oversight.playloop', 'on');
        G.genRoster('Columbus, Ohio'); G.newGame('Columbus, Ohio', null, G.generatedRoster[0].id); G.depart();
        const s = G.state.scholar; s.day = 20; G.checkSystemArrival(); G.state.systemAnimationShown = true; s.knackChosen = true; s.knackChoices = null; s.abilityChoices = null; s.integration = 100;
        G.map.px = G.map.px > 4 ? 2 : 6; s.insideHaven = false; s.kcal = 2300;
        // Ground the fights can be fought on: open where the beasts are stood and
        // the ways to them, so no choice is missing because a rock is there.
        const open = (x, y) => { try { const d = G.genDetail(x, y); return [[1, 6], [2, 6], [3, 6], [4, 6], [5, 6], [6, 6], [7, 6], [4, 5], [4, 4]].every(([a, b]) => d[b] && d[b][a] !== undefined && !G.cellProps(d[b][a]).blocks); } catch (e) { return false; } };
        const road = { x: G.map.px, y: G.map.py };
        for (let n = 0, x0 = road.x, y0 = road.y; n < 12 && !open(road.x, road.y); n++) for (let dx = -n; dx <= n; dx++) for (let dy = -n; dy <= n; dy++) if (!open(road.x, road.y) && Math.max(Math.abs(dx), Math.abs(dy)) === n && open(x0 + dx, y0 + dy)) { road.x = x0 + dx; road.y = y0 + dy; }
        window.openGround = open(road.x, road.y);
        Scattering.Drama.shake = () => {}; // a blow's shake moves the page while it is measured
        window.scene = (kind) => {
          G.tbfight = null; G.over = false; G.state.worldMonsters = []; G.map.px = road.x; G.map.py = road.y; s.insideHaven = false; s.health = 80; s.kcal = 2300; s.day = 20;
          s.abilities = (kind === 'blink' ? ['blink'] : gifts).filter(id => G.data.abilities.some(a => a.id === id)).map(id => ({ id, level: kind === 'blink' ? 2 : 1 })); // Blink at its longest reach: the longest list
          if (kind === 'uprising') { G.justiceState().stage = 4; G.startVillageUprising('x'); }
          else G.startCombat('bulldozer');
          const f = G.tbfight, me = G.tbFighter('p'), m = f.fighters.find(x => x.kind === 'monster');
          if (m) {
            for (const x of f.fighters) if (x !== m && x !== me) x.alive = false;
            me.mx = 4; me.my = 6; m.mx = 4; m.my = 4; m.telegraph = null;
            if (kind === 'crowd') {
              [[2, 4], [6, 5], [5, 3], [1, 6]].forEach(([mx, my], i) => { const c = Object.assign({}, m, { key: 'x' + i, mx, my, hp: Math.round(m.maxHp * [1, 0.8, 0.5, 0.2][i]) }); f.fighters.push(c); f.order.push(c.key); });
              G.state.village.roster.filter(x => x !== G.villagerId).slice(0, 3).forEach((id, i) => { f.fighters.push({ key: 'v' + i, kind: 'villager', villagerId: id, name: G.villagerName ? G.villagerName(id) : 'Friend', hp: 60, maxHp: 100, alive: true, mx: 3 + i, my: 7, speed: 3 }); f.order.push('v' + i); });
            }
          }
          window.yours();
          return { drawn: !!document.querySelector('.pl-fc'), foes: f.fighters.filter(x => x.alive && /monster|hostile/.test(x.kind)).length };
        };
        // Your turn, whole: what the others were still playing out has ended.
        window.yours = () => { const f = G.tbfight, me = G.tbFighter('p'); f.turnIdx = f.order.indexOf('p'); me.acted = false; me.moveLeft = 3; Scattering.ui.rerender(); window.scrollTo(0, 0); };
        window.look = () => {
          const box = (q) => { const e = document.querySelector(q); if (!e) return null; const b = e.getBoundingClientRect(); return { t: Math.round(b.top), b: Math.round(b.bottom) }; };
          const l = document.querySelector('.pl-fc-list'), se = document.scrollingElement;
          return { page: se.scrollHeight, inner: innerHeight, y: Math.round(scrollY), art: box('.pl-fc-art'), tell: box('[data-pl="tell"]'), back: box('[data-pl-fcback]'), row: box('.pl-fc-row'),
            list: l && { h: l.clientHeight, all: l.scrollHeight, n: l.querySelectorAll('[data-pl-fc]').length }, said: ((document.querySelector('[data-pl="below"]') || {}).textContent || '') };
        };
        window.print = () => JSON.stringify([G.tbfight, G.state.scholar], (k, v) => (v instanceof Set ? [...v] : v));
      }, GIFTS);
      const shot = (n) => p.screenshot({ path: path.join(OUT, `${n}-${h}.png`) });
      const swipe = async (x, y0, y1) => {
        const at = (y) => [{ x: Math.round(x), y: Math.round(y) }];
        await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: at(y0) });
        for (let i = 1; i <= 8; i++) { await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: at(y0 + (y1 - y0) * i / 8) }); await p.waitForTimeout(16); }
        // The finger rests before it lifts. After a flick, Playwright's headless
        // shell loses most of the next taps, on a bare page as on ours (13 to 16
        // of 20, a second later): its glide never moves. Rested first, 0 of 80;
        // a full browser (Edge) lost 0 of 240 either way. (w6, 2026-12-25)
        await p.waitForTimeout(300);
        await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await p.waitForTimeout(100);
      };
      const tap = async (q) => { const e = p.locator(q).first(); await e.scrollIntoViewIfNeeded(); await e.tap(); await p.waitForTimeout(150); };
      ok(await p.evaluate(() => window.openGround), `${h}: the fights are laid on open ground`);
      for (const [kind, want] of [['one', 'act:ability:'], ['crowd', 'fold:act:ability:intimidating_presence'], ['uprising', 'fold:act:talk'], ['blink', 'fold:act:ability:blink.blink']]) {
        const s = await p.evaluate(k => scene(k), kind), T = `${h} ${kind}`;
        ok(s.drawn, `${T}: ${s.foes} foe${s.foes === 1 ? '' : 's'}, drawn as the place`, s);
        if (!s.drawn) continue;
        const front = await p.evaluate(() => look());
        ok(front.page <= front.inner, `${T}: the front fits the screen`, front);
        await p.waitForTimeout(3500); // the fight's title and any blow's flash pass
        await p.evaluate(() => yours()); await p.waitForTimeout(300);
        await shot(kind + '-front');
        if (await p.locator('[data-pl-fcmore]').count()) { await tap('[data-pl-fcmore]'); const m = await p.evaluate(() => look()); console.log(`     ${T}: More holds ${m.list.n} rows; the page is ${m.page} tall on a ${m.inner} screen, ${m.page > m.inner ? 'so it scrolls' : 'no scroll'}`); await shot(kind + '-more'); }
        if (MEASURE) continue;
        await p.evaluate(() => window.scrollTo(0, 0));
        const id = await p.evaluate(w => { const b = [...document.querySelectorAll('[data-pl-fc]')].find(e => e.dataset.plFc.startsWith(w)); return b && b.dataset.plFc; }, want);
        ok(!!id, `${T}: the row is there`, [want, await p.evaluate(() => [...document.querySelectorAll('[data-pl-fc]')].map(e => e.dataset.plFc))]);
        if (!id) continue;
        const q = `[data-pl-fc="${id}"]`;
        if (kind === 'one') {
          const was = await p.evaluate(() => print()); await tap(q);
          ok(await p.evaluate(w => !document.querySelector('.pl-fc-pick') && print() !== w, was), `${T}: one aim alone acts on the first press (${id})`);
          continue;
        }
        if (kind === 'blink') {
          // The words for where agree with the picture: west is drawn left, east right.
          const side = await p.evaluate(() => [-3, 3].map(d => { const G = Scattering.Game, m = G.tbfight.fighters.find(x => x.kind === 'monster' && x.alive), at = [m.mx, m.my]; m.mx = 4 + d; m.my = 6; Scattering.ui.rerender(); const b = document.querySelector('.pl-fc .pl-creature').getBoundingClientRect(), c = G.fightChoices().choices.find(x => /^move:close/.test(x.id)); m.mx = at[0]; m.my = at[1]; Scattering.ui.rerender(); return [Math.round((b.left + b.right) / 2), c && c.about]; }));
          ok(side[0][0] < 195 && /west/.test(side[0][1]) && side[1][0] > 195 && /east/.test(side[1][1]), `${T}: a beast to the west is drawn left, one to the east right`, side);
          if (!await p.locator(q).count()) await tap('[data-pl-fcmore]');
        }
        const was = await p.evaluate(() => { window.__who = []; return [print(), window.__draws.run]; });
        await tap(q);
        let v = await p.evaluate(() => look());
        await shot(kind + '-ask');
        ok(v.page <= v.inner && v.y === 0 && v.art && v.art.t >= 0 && v.tell && v.tell.t >= v.art.t && v.tell.b <= v.inner, `${T}: the place and the message stay on screen, and the page doesn't scroll`, v);
        ok(v.back && v.back.b <= v.inner, `${T}: the way back is whole on the screen`, v);
        ok((v.list.all > v.list.h + 8) === /further down/.test(v.said), `${T}: ${v.list.n} aims, ${v.list.all > v.list.h + 8 ? 'more than fit, and it says so' : 'all in view'}`, v);
        const cut = await p.evaluate(() => [...document.querySelectorAll('.pl-fc-pick [data-pl-fc]')].filter(b => [b, ...b.querySelectorAll('small')].some(e => e.scrollHeight > e.clientHeight + 1 || e.scrollWidth > e.clientWidth + 1)).map(b => b.innerText));
        ok(!cut.length, `${T}: every answer is read whole`, cut);
        if (kind === 'blink') {
          const tall = await p.evaluate(() => [...document.querySelectorAll('.pl-fc-pick [data-pl-fc]')].filter(b => /^\d/.test(b.innerText)).map(b => { const s = b.querySelector('span'), r = document.createRange(); r.selectNodeContents(s); return [s.textContent, r.getClientRects().length]; }));
          ok(tall.length > 20 && tall.every(x => x[1] === 1), `${T}: all ${tall.length} spots named by steps are read on one line`, tall.filter(x => x[1] !== 1));
        }
        await tap('[data-pl-fcback]');
        ok(await p.evaluate(w => print() === w[0] && window.__draws.run === w[1] && !document.querySelector('.pl-fc-pick'), was), `${T}: leaving it spends nothing and draws no dice`, await p.evaluate(w => ({ same: print() === w[0], who: window.__who }), was));
        if (!await p.locator(q).count()) await tap('[data-pl-fcmore]');
        await tap(q);
        const bx = await p.locator('.pl-fc-pick').boundingBox();
        for (let k = 0; k < 12 && await p.evaluate(() => { const l = document.querySelector('.pl-fc-pick'); return l.scrollHeight - l.clientHeight - l.scrollTop > 2; }); k++) { await swipe(bx.x + bx.width / 2, bx.y + bx.height * 0.85, bx.y + bx.height * 0.1); }
        v = await p.evaluate(() => Object.assign(look(), { end: (() => { const l = document.querySelector('.pl-fc-pick'); return l.scrollHeight - l.clientHeight - l.scrollTop; })() }));
        ok(v.end <= 2 && v.y === 0 && !v.said, `${T}: a finger reaches the end of the list, and only the list moved`, v);
        await shot(kind + '-end');
        const last = p.locator('.pl-fc-pick [data-pl-fc]').last(), lid = await last.getAttribute('data-pl-fc');
        await p.evaluate(() => { const G = Scattering.Game; window.__ask = []; for (const n of ['useAbility', 'tbPlayerTalk']) { const r = G[n]; if (!r.__w) { G[n] = function (...a) { window.__ask.push(a.join('|')); return r.apply(this, a); }; G[n].__w = 1; } } });
        if (kind === 'blink') {
          // The list moved while the finger was down: no answer, nothing spent.
          const at = await p.evaluate(() => { const b = [...document.querySelectorAll('.pl-fc-pick [data-pl-fc]')].slice(-5)[0].getBoundingClientRect(); return { x: Math.round(b.left + 60), y: Math.round(b.top + b.height / 2) }; });
          const press = async (dx, dy, slide) => { await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [at] }); await p.waitForTimeout(40); if (slide) await p.evaluate(d => { document.querySelector('.pl-fc-pick').scrollTop -= d; }, slide); if (dx || dy) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: at.x + dx, y: at.y + dy }] }); await p.waitForTimeout(40); await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await p.waitForTimeout(400); };
          await press(0, 0, 130);
          ok(await p.evaluate(w => !window.__ask.length && print() === w[0] && !!document.querySelector('.pl-fc-pick'), was), `${T}: the list moved under the finger: no other answer is taken and nothing is spent`, await p.evaluate(() => window.__ask));
          await p.evaluate(() => { const l = document.querySelector('.pl-fc-pick'); l.scrollTop = l.scrollHeight; });
          const under = await p.evaluate(a => document.elementFromPoint(a.x, a.y).closest('[data-pl-fc]').dataset.plFc, at);
          await press(5, 4);
          ok(await p.evaluate(u => window.__ask.length === 1 && window.__ask[0].endsWith('|' + u.split(':')[3]), under), `${T}: a finger that drifts a few pixels still takes the one it is on (${under})`, await p.evaluate(() => window.__ask));
          continue;
        }
        await last.tap(); await p.waitForTimeout(400);
        const got = await p.evaluate(() => (window.__ask.length ? window.__ask : ['nothing asked', !!document.querySelector('.pl-fc-pick'), Scattering.Game.tbIsPlayerTurn(), (Scattering.Game.log || []).slice(-1)[0]])), part = lid.split(':');
        const need = part[1] === 'talk' ? `${part[2]}|${part[3]}` : `${part[2].replace('.', '|')}|${part[3]}`;
        ok(got[0] === need, `${T}: the last aim, tapped, is the one that happens (${lid})`, got);
      }
      ok(!errs.length, `${h}: no page errors`, errs);
      await ctx.close();
    }
  } finally { await browser.close(); srv.close(); }
  console.log(`\nfight-aim-browser: ${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
