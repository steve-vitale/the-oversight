// field lane: a place with a gift's sense line fits one phone screen, by
// trusted CDP touch at 390x736 and 390x844 (lead's call 2026-12-28: "Core
// play must fit one phone viewport"). At 736 a creek with a mink in view and
// the sense line under a four-line message ran 50px past the screen: More
// here and Head home were off it. Prepared (labelled): a new run at dawn, the
// squares to this world's ruin lit, so Explore's first way walks a creek and
// a grove with an animal in view. By touch, at every stop: the screen fits;
// at the first stop More here opens the place's rows and Fewer folds them.
// PLAYWRIGHT=<playwright package> [CHROME=<chromium>] node evidence/2026-12-28/field-fit/touch-recipe.js [outDir]
'use strict';
const path = require('path'), os = require('os');
const P = require(path.join(__dirname, '..', '..', '..', 'scripts', 'lib', 'phone-touch.js'));
const OUT = process.argv[2] || path.join(os.tmpdir(), 'field-fit-touch');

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


(async () => {
  const run = await P.open({ out: OUT, seed: Number(process.env.SEED) || 71001 });
  for (const h of [736, 844]) {
    await run.session(h, 'sense-fit', async H => {
      const { page } = H;
      await H.newRun(() => {
        const G = Scattering.Game, s = G.state.scholar;
        let r = null;
        G.map.tiles.forEach((row, y) => row.forEach((t, x) => { if (t.type === 'ruin') r = { x, y }; }));
        if (!r) throw Error('no ruin');
        let x = G.map.px, y = G.map.py;
        while (x !== r.x) { x += Math.sign(r.x - x); G.tileAt(x, y).revealed = true; }
        while (y !== r.y) { y += Math.sign(r.y - y); G.tileAt(x, y).revealed = true; }
        s.kcal = 2200; s.hydration = 90;
        // Prepared: a holder on the ruin (the sealed cellar, held ground) is
        // set aside, so the scavenge is under test; held ground has its own
        // proof (test-held-places).
        const hp = G.heldPlaceAt && G.heldPlaceAt(r.x, r.y);
        if (hp) hp.cleared = { day: 1, by: 'prepared', how: 'prepared', who: null };
        return r;
      });
      H.check('the dawn at Haven', await H.has('[data-pl-kind="explore"]'));
      await H.tap('[data-pl-kind="explore"]');
      const route = await H.text('.pl-route') || '';
      const want = await page.evaluate(() => { const G = Scattering.Game; let r = null; G.map.tiles.forEach((row, y) => row.forEach((t, x) => { if (t.type === 'ruin') r = { x, y }; })); return { name: G.journeyPlaceName(r.x, r.y), loot: (G.tileAt(r.x, r.y).loot || []).length }; });
      H.check('Explore: the first way is the ruin, not yet worked', /not yet worked/.test(route) && route.toLowerCase().includes(String(want.name).toLowerCase()), { route, want });
      await H.fits('the dawn with the ruin offered');
      await H.shot('dawn');
      await H.tap('[data-pl="setout"]');
      await page.waitForTimeout(1500);
      await H.sheets();
      for (let i = 0; i < 12; i++) {
        const at = await page.evaluate(() => { const G = Scattering.Game; const t = G.tileAt(G.map.px, G.map.py); return t && t.type; });
        if (await H.has('.pl-place')) {
          const s = await page.evaluate(() => ({ sense: !!document.querySelector('.pl-place .pl-sense'), line: !!document.querySelector('.pl-place .pl-line') }));
          await H.fits('stop ' + i + ' (' + at + (s.sense ? ', sense line' : '') + ')');
          await H.shot('stop' + i);
          if (i === 0) {
            H.check('scene: the first stop has a sense line under its message', s.sense && s.line, s);
            await H.tap('[data-pl="more"]');
            H.check('More here, touched where it shows, opens the place\'s rows', /Fewer/.test(await H.text('[data-pl="more"]') || ''));
            await H.fits('stop 0 with More here open');
            await H.tap('[data-pl="more"]');
            H.check('Fewer folds them again', /More here/.test(await H.text('[data-pl="more"]') || ''));
          }
        }
        if (at === 'ruin' && await H.has('.pl-place')) break;
        // Go on to the next leg (with an animal in view, the standoff's own Go on).
        if (!(await page.evaluate(() => !!document.querySelector('[data-pl="next"], [data-pl-sd="go"]')))) await more(H);
        const sel = (await page.evaluate(() => !!document.querySelector('[data-pl="next"]'))) ? '[data-pl="next"]' : '[data-pl-sd="go"]';
        if (!(await page.evaluate(s => !!document.querySelector(s), sel))) break;
        const inView = await page.evaluate(s => { const e = document.querySelector(s); if (!e) return false; const b = e.getBoundingClientRect(), x = document.elementFromPoint(b.x + b.width / 2, b.y + b.height / 2); return x === e || e.contains(x); }, sel);
        if (inView) await H.tap(sel);
        else {
          // The last row of the list sits under the list's "more below"
          // fade at the scroll's end: touch the row where it shows.
          await swipeTo(H, sel).catch(() => null);
          const b = await page.locator(sel).first().boundingBox();
          const c = await page.context().newCDPSession(page);
          await c.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: b.x + 60, y: b.y + 14 }] });
          await c.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
        }
        await page.waitForTimeout(800); await H.sheets();
      }
      H.check('walked the whole way by touch, to the old place', await page.evaluate(() => { const G = Scattering.Game; const t = G.tileAt(G.map.px, G.map.py); return t && t.type === 'ruin'; }));
    });
  }
  await run.close('field-fit');
})();
