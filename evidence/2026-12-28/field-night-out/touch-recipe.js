// field lane (C4): a night out in the play loop, by trusted CDP touch at
// 390x736 and 390x844. Prepared (labelled): a new run, the bearer on the
// nearest wild ground at dusk, a packed tent, four branches and a lighter in
// the pack. By touch: the place offers Sleep here; Pitch tent; the row turns
// to Sleep in the tent; Start a fire; Set up camp asks on the screen, Not now
// cancels, Make camp makes it; Sleep in the tent: the day turns, the bearer
// wakes out on the same ground.
// PLAYWRIGHT=<playwright package> [CHROME=<chromium>] node evidence/2026-12-28/field-night-out/touch-recipe.js [outDir]
'use strict';
const path = require('path'), os = require('os');
const P = require(path.join(__dirname, '..', '..', '..', 'scripts', 'lib', 'phone-touch.js'));
const OUT = process.argv[2] || path.join(os.tmpdir(), 'field-night-out-touch');

// The list keeps gliding after a swipe: wait until it has stopped before
// reading where a row is, so the tap lands on the row it was aimed at.
async function settle(page) {
  let last = null;
  for (let i = 0; i < 20; i++) {
    const t = await page.evaluate(() => { const e = document.querySelector('.pl-choices.scroll'); return e ? e.scrollTop : -1; });
    if (t === last) return;
    last = t; await page.waitForTimeout(250);
  }
}
async function swipeTo(H, sel) {
  const { page } = H; const c = await page.context().newCDPSession(page);
  for (let i = 0; i < 30; i++) {
    await settle(page);
    const r = await page.locator(sel).first().boundingBox({ timeout: 3000 }).catch(() => null);
    const box = await page.locator('.pl-choices.scroll').first().boundingBox({ timeout: 1000 }).catch(() => null);
    const top = box ? box.y : 60, bot = box ? box.y + box.height - 44 : H.height - 10;
    if (!r) throw Error('not on the screen at all: ' + sel);
    if (r.y >= top && r.y + r.height <= bot) {
      const hit = await page.locator(sel).first().evaluate(e => { const b = e.getBoundingClientRect(), x = document.elementFromPoint(b.x + b.width / 2, b.y + b.height / 2); return x === e || e.contains(x); });
      // A touch that ends a swipe's glide is taken by the glide, not the row
      // (seen here: no click reached the row after a swipe). A touch on the
      // place's title first, which does nothing, then the row.
      if (hit) { if (i > 0) await H.tap('.pl-title h1'); await page.waitForTimeout(300); return true; }
    }
    const at = box ? { x: box.x + box.width / 2, y: box.y + box.height / 2 } : { x: 195, y: H.height / 2 };
    const down = r.y + r.height > bot;
    const y0 = at.y, y1 = down ? at.y - 60 : at.y + 60;
    await c.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: at.x, y: y0 }] });
    for (let k = 1; k <= 6; k++) await c.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: at.x, y: y0 + (y1 - y0) * k / 6 }] });
    await c.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  }
  throw Error('could not swipe to ' + sel);
}
async function more(H) { if (await H.has('[data-pl="more"]') && /More here/.test(await H.text('[data-pl="more"]') || '')) await H.tap('[data-pl="more"]'); }
async function actTap(H, label) { await more(H); const sel = `[data-pl-act="${label}"]`; await swipeTo(H, sel); await H.tap(sel); }

(async () => {
  const run = await P.open({ out: OUT, seed: 4242 });
  for (const h of [736, 844]) {
    await run.session(h, 'nightout', async H => {
      const { page } = H;
      await H.newRun(() => {
        const G = Scattering.Game, v = G.state.village, s = G.state.scholar;
        const hx = v.px ?? 4, hy = v.py ?? 4; let best = null, bd = 1e9;
        for (let y = 0; y < G.map.tiles.length; y++) for (let x = 0; x < G.map.tiles[y].length; x++) {
          if (!G.isWildTile(x, y)) continue; const d = Math.abs(x - hx) + Math.abs(y - hy); if (d && d < bd) { bd = d; best = { x, y }; }
        }
        G.map.px = best.x; G.map.py = best.y; G.tileAt(best.x, best.y).revealed = true; s.animal = null; s.monster = null;
        s.mx = 4; s.my = 4;
        while ((G.dayPart || 0) < 2) G.endDayPart();
        G.state.worldMonsters = []; s.animal = null;
        s.inventory.push({ kind: 'tent', name: 'Packed tent', units: 1, kg: 2.5, kcalEach: 0, spoilDay: 9999, unit: 'tent' });
        s.inventory.push({ material: 'branch', name: 'Branch', units: 4, kg: 0.5, kcalEach: 0, spoilDay: 9999 });
        s.inventory.push({ itemId: 'lighter', id: 'lighter', name: 'Lighter', units: 1, kg: 0.05, kcalEach: 0, spoilDay: 9999 });
        s.kcal = 2200; s.hydration = 90;
      });
      await page.evaluate(() => { window.__clicks = []; document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('button'); window.__clicks.push(b ? b.innerText.split('\n')[0].slice(0, 30) : String(e.target.tagName)); }, true); });
      const clicks = () => page.evaluate(() => window.__clicks.slice(-3));
      H.check('place screen at dusk', await H.has('.pl-place'));
      const sleepTxt = async () => (await H.text('[data-pl="sleep-out"]')) || '';
      await more(H);
      H.check('the night is offered: Sleep here, the bed said', /Sleep (here|by the fire)/.test(await sleepTxt()) && /heals about/.test(await sleepTxt()), await sleepTxt());
      await H.shot('dusk-offer');
      await actTap(H, 'Pitch tent');
      const tent = await page.evaluate(() => { const G = Scattering.Game, d = G.genDetail(G.map.px, G.map.py); return d.some(r => r.includes('tent')); });
      H.check('Pitch tent: the tent stands', tent, await clicks());
      await more(H);
      H.check('the row is now Sleep in the tent, a tent\'s rest', /Sleep in the tent/.test(await sleepTxt()) && /a tent, heals about 33/i.test(await sleepTxt()), await sleepTxt());
      await actTap(H, 'Start a fire (big job)');
      const fire = await page.evaluate(() => Scattering.Game.nearFire());
      H.check('Start a fire: it burns', fire);
      await actTap(H, 'Set up camp');
      H.check('Set up camp asks on the screen', /Make camp here\?/.test(await H.text('.pl-place') || ''));
      await H.fits('the camp question');
      await H.shot('camp-ask');
      await H.tap('[data-pl="camp-no"]');
      H.check('Not now: no camp, the question gone', !(await H.has('[data-pl="camp-yes"]')) && await page.evaluate(() => !Scattering.Game.state.camp));
      await actTap(H, 'Set up camp');
      await H.tap('[data-pl="camp-yes"]');
      const camp = await page.evaluate(() => { const G = Scattering.Game, c = G.state.camp; return !!(c && c.px === G.map.px && c.py === G.map.py); });
      H.check('Make camp: the camp is made here', camp);
      await H.shot('camped');
      const before = await page.evaluate(() => { const G = Scattering.Game; return { day: G.state.scholar.day, x: G.map.px, y: G.map.py }; });
      await more(H);
      await swipeTo(H, '[data-pl="sleep-out"]');
      await H.tap('[data-pl="sleep-out"]');
      console.log('after sleep:', JSON.stringify(await page.evaluate(() => (Scattering.Game.log || []).slice(-3).map(l => String(l.text || l).slice(0, 80)))));
      await page.waitForTimeout(1500);
      await H.sheets();
      const after = await page.evaluate(() => { const G = Scattering.Game; return { day: G.state.scholar.day, x: G.map.px, y: G.map.py, home: G.journeyAtHome(), part: G.dayPart, camp: !!G.state.camp }; });
      H.check('Sleep in the tent: the day turns, woken out on the same ground', after.day === before.day + 1 && after.x === before.x && after.y === before.y && !after.home, [before, after, await clicks()]);
      H.check('the place screen again in the morning', await H.has('.pl-place'));
      await H.fits('the morning out');
      await H.shot('morning');
      const saved = await page.evaluate(() => { const r = Scattering.state.load ? null : null; return localStorage.length > 0; });
      H.check('a save exists after the night', saved);
    });
  }
  await run.close('field-night-out');
})();
