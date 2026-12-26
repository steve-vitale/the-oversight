#!/usr/bin/env node
// party-orders-browser.js: asking one of the party, on a phone, by touch.
// At 390x736 and 390x844 (PREPARED: a new run, three of Haven's people put in
// the party and on the bearer's ground, one of them badly hurt, a bulldozer
// met there; then the same with a union rep and nobody hurt) a whole fight is
// played with taps to its end: each turn, whatever
// can be asked is found on the list and tapped, then a blow or the first
// choice. Every screen must fit without a scroll and every button be whole.
//   PLAYWRIGHT=<package> [CHROME=<exe>] node scripts/party-orders-browser.js [--out <dir>]
'use strict';
const http = require('http'), fs = require('fs'), os = require('os'), path = require('path');
const ROOT = path.join(__dirname, '..');
const i = process.argv.indexOf('--out');
const OUT = path.resolve(i >= 0 ? process.argv[i + 1] : path.join(os.tmpdir(), 'party-orders-browser'));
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
  let pass = 0, fail = 0; const ok = (h, t, c, x) => { if (c) pass++; else fail++; console.log(`${c ? 'ok  ' : 'FAIL'} ${h} ${t}${c || !x ? '' : ' ' + x}`); };
  try {
    for (const vh of [736, 844]) for (const [mid, hp] of [['bulldozer', 0.3], ['union_rep', 1]]) {
      const h = vh + ' ' + mid, tag = mid + '-' + vh;
      const ctx = await browser.newContext({ viewport: { width: 390, height: vh }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, serviceWorkers: 'block' });
      const p = await ctx.newPage(), errors = []; p.on('pageerror', e => errors.push(e.message));
      await p.addInitScript(() => { let a = 4242; Math.random = function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; });
      await p.goto('http://127.0.0.1:' + srv.address().port + '/');
      await p.waitForFunction(() => globalThis.Scattering && Scattering.Game && Scattering.Game.data && Scattering.Game.data.monsters);
      await p.getByText('New Expedition').first().waitFor(); // the title is drawn after the data: before it, it would draw over the fight
      const who = await p.evaluate(([mid, hp]) => {
        const G = Scattering.Game; localStorage.setItem('oversight.playloop', 'on'); Scattering.Drama.shake = () => {}; // a blow's shake moves the page while it is measured
        G.genRoster('Columbus, Ohio'); G.newGame('Columbus, Ohio', null, G.generatedRoster[0].id); G.depart();
        const s = G.state.scholar, v = G.state.village; s.day = 20; G.checkSystemArrival(); G.state.systemAnimationShown = true; s.knackChosen = true; s.knackChoices = null; s.abilityChoices = null;
        G.state.worldMonsters = []; G.map.px = G.map.px > 4 ? 2 : 6; s.insideHaven = false; s.mx = 2; s.my = 4;
        const go = (v.roster || []).filter(id => id !== G.villagerId).slice(0, 3); v.party = go; v.positions = v.positions || {};
        go.forEach((id, k) => { G.learnName ? G.learnName(id) : 0; G.npcSetNode(id, G.map.px, G.map.py); v.positions[id] = { mx: 1 + k, my: 5 }; });
        G.ensureMonsterEntry(mid).stage = 'slain';
        G.startCombat(mid, { px: 2, py: 4, mx: 5, my: 3 });
        const f = G.tbfight, hurt = f && f.fighters.find(o => o.villagerId === go[1]); if (hurt) hurt.hp = Math.round(hurt.maxHp * hp);
        Scattering.ui.rerender();
        return f ? f.fighters.map(o => o.name + ' ' + o.mx + ',' + o.my + ' ' + o.hp) : null;
      }, [mid, hp]);
      ok(h, 'the party is in the fight', who && who.length >= 4, JSON.stringify(who));
      const view = () => p.evaluate(() => {
        const G = Scattering.Game; if (!G.tbfight || G.tbfight.over) return null;
        const q = [...document.querySelectorAll('[data-pl-fc]')].filter(e => e.offsetParent && !e.disabled);
        return { round: G.tbfight.round, acted: G.tbFighter('p').acted, moveLeft: G.tbFighter('p').moveLeft, kcal: G.state.scholar.kcal, ids: q.map(e => e.dataset.plFc), text: q.map(e => e.innerText.replace(/\n+/g, ' / ')), open: (document.querySelector('[data-pl-fcmore]') || {}).textContent === 'Fewer', more: !!document.querySelector('[data-pl-fcmore]'),
          page: document.documentElement.scrollHeight, inner: innerHeight, cut: q.filter(e => { const b = e.getBoundingClientRect(); return b.bottom > innerHeight + 1 || b.top < 0; }).length,
          clipped: q.filter(e => /^free:order/.test(e.dataset.plFc)).filter(e => { const s = e.querySelector('small'); return s && s.scrollHeight > s.clientHeight + 1; }).map(e => e.innerText) };
      });
      const tap = async id => { const b = p.locator(`[data-pl-fc="${id}"]`).first(); await b.scrollIntoViewIfNeeded(); const bb = await b.boundingBox(); await p.touchscreen.tap(bb.x + bb.width / 2, bb.y + Math.min(bb.height / 2, 24)); await p.waitForTimeout(60); };
      const more = async () => { const b = p.locator('[data-pl-fcmore]').first(); await b.scrollIntoViewIfNeeded(); const bb = await b.boundingBox(); await p.touchscreen.tap(bb.x + bb.width / 2, bb.y + bb.height / 2); await p.waitForTimeout(60); };
      const asked = [], over = [], clipped = [], charged = [], front = []; let turns = 0, most = 0, shot = 0;
      for (let n = 0; n < 260; n++) {
        let v = await view(); if (!v) break;
        if (!v.ids.length) { await p.waitForTimeout(120); continue; }
        turns++;
        // An opened More list may scroll; the turn's own screen may not.
        if (!v.open && (v.page > v.inner || v.cut)) over.push([v.round, v.page, v.inner, v.cut]);
        clipped.push(...v.clipped);
        let id = v.ids.find(x => /^free:order/.test(x));
        if (id && !v.open) { front.push(id.split(':')[2]); if (shot++ < 2) await p.screenshot({ path: path.join(OUT, `orders-front-${tag}-${shot}.png`) }); }
        else if (!id && v.more && !v.open) {
          await more(); const m = await view(); if (!m) break;
          id = m.ids.find(x => /^free:order/.test(x)); clipped.push(...m.clipped);
          if (id && shot < 5) { shot++; await p.screenshot({ path: path.join(OUT, `orders-more-${tag}-${shot}.png`) }); }
          if (!id) { await more(); }
          v = m;
        }
        const all = await p.evaluate(() => Scattering.Game.fightChoices().choices.filter(c => /^free:order/.test(c.id)).map(c => c.label + ' / ' + c.promise)); most = Math.max(most, all.length);
        if (id) {
          const was = JSON.stringify([v.round, v.acted, v.moveLeft, v.kcal]); asked.push(v.text[v.ids.indexOf(id)] || id);
          await tap(id); const a = await view(); if (!a) break;
          if (JSON.stringify([a.round, a.acted, a.moveLeft, a.kcal]) !== was) charged.push(id);
          if (asked.length === 1) await p.screenshot({ path: path.join(OUT, `orders-said-${tag}.png`) });
          v = a; if (!v.open && (v.page > v.inner || v.cut)) over.push(['after', v.round, v.page, v.inner, v.cut]);
        }
        v = await view(); if (!v || !v.ids.length) continue;
        const next = v.ids.find(x => /^act:strike/.test(x)) || v.ids.find(x => /^move:close/.test(x)) || v.ids.find(x => /^end:/.test(x)) || v.ids[0];
        await tap(next);
      }
      const end = await p.evaluate(() => { const G = Scattering.Game; return !G.tbfight || G.tbfight.over; });
      [...new Set(asked)].forEach(t => console.log(`     asked: ${t}`));
      ok(h, `the fight was played to its end by touch, ${turns} screens`, end && turns > 3);
      ok(h, `people were asked ${asked.length} times (up front: ${front.join(' ') || 'none'})`, asked.length > 0);
      ok(h, 'never more than two at once', most <= 2, String(most));
      ok(h, 'asking took no step, no action, no food', !charged.length, charged.join(' '));
      ok(h, 'every screen fits, every button whole', !over.length, JSON.stringify(over.slice(0, 5)));
      ok(h, 'no ask is cut short', !clipped.length, JSON.stringify([...new Set(clipped)].slice(0, 3)));
      ok(h, 'no page errors', !errors.length, errors.slice(0, 2).join(' | '));
      await ctx.close();
    }
  } finally { await browser.close(); srv.close(); }
  console.log(`\nparty-orders-browser: ${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
