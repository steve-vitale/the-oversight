// field lane: is there a way in the play loop to make the pantry bigger? By trusted touch at
// 390x736 and 390x844: a new run, stay in, open the evening's Stores line, find the bigger-bins
// row, touch it, and read what the engine did. Prepared (labelled): the pantry filled to 90% of
// its cap with stockPantry, so the case the counter's words are about is on screen.
'use strict';
const path = require('path'), os = require('os');
const P = require(path.join(__dirname, '..', '..', '..', 'scripts', 'lib', 'phone-touch.js'));
const OUT = process.argv[2] || path.join(os.tmpdir(), 'field-bins-touch');
(async () => {
  const run = await P.open({ out: OUT, seed: 71001 });
  for (const h of [736, 844]) {
    await run.session(h, 'bins', async H => {
      const { page } = H;
      await H.newRun();
      await H.prepare('pantry at 90% of its cap', () => { const G = Scattering.Game; const want = Math.round(G.pantryCapKcal() * 0.9) - G.pantryKcal(); if (want > 0) G.stockPantry(want, 'Stored food'); return { pantry: G.pantryKcal(), cap: G.pantryCapKcal() }; });
      await H.redraw();
      if (await H.has('[data-pl="stay"]')) { await H.tap('[data-pl="stay"]'); await H.sheets(); }
      for (let i = 0; i < 8 && await H.has('[data-plh-later]'); i++) await H.tap('[data-plh-later]');
      H.check('the evening shows the Stores line', await H.has('[data-pl-line="stores"]'));
      await H.tap('[data-pl-line="stores"]');
      await page.waitForTimeout(500);
      await H.shot('stores-open');
      // The open panel is the opened list that scrolls: a swipe in it, by touch, until the row shows.
      const c = await page.context().newCDPSession(page);
      for (let i = 0; i < 12; i++) {
        const st = await page.evaluate(() => { const e = document.querySelector('[data-plh-gather="storage"]'); if (!e) return null; const b = e.getBoundingClientRect(); let s = e.parentElement; while (s && !(s.scrollHeight > s.clientHeight + 2 && /auto|scroll/.test(getComputedStyle(s).overflowY))) s = s.parentElement; const sb = s ? s.getBoundingClientRect() : { top: 0, bottom: innerHeight }; const x = document.elementFromPoint(b.x + b.width / 2, b.y + b.height / 2); return { ok: b.top >= sb.top && b.bottom <= Math.min(sb.bottom, innerHeight) && (x === e || e.contains(x)), mid: (sb.top + Math.min(sb.bottom, innerHeight)) / 2 }; });
        if (!st || st.ok) break;
        await c.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: 195, y: st.mid + 60 }] });
        for (let k = 1; k <= 6; k++) await c.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: 195, y: st.mid + 60 - 120 * k / 6 }] });
        await c.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
        await page.waitForTimeout(700);
      }
      // A touch that ends a swipe's glide is taken by the glide (field-fit recipe): a touch on the title first, which does nothing.
      await H.tap('.pf-sec').catch(e => console.warn('neutral tap', e.message)); await page.waitForTimeout(400);
      await H.shot('stores-bins-row');
      const row = await page.evaluate(() => { const e = document.querySelector('[data-plh-gather="storage"]'); if (!e) return null; const b = e.getBoundingClientRect(), x = document.elementFromPoint(b.x + b.width / 2, b.y + b.height / 2); return { text: e.innerText, inView: b.top >= 0 && b.bottom <= innerHeight, hit: x === e || e.contains(x) }; });
      H.check('the Stores panel has the bigger-bins row, on screen and touchable', row && row.inView && row.hit, row);
      await H.check('the day\'s own buttons stay on the screen with the list open', await page.evaluate(() => [...document.querySelectorAll('[data-pl="fire"], [data-pl="setout"], [data-pl="stay"]')].filter(b => b.offsetParent).every(b => b.getBoundingClientRect().bottom <= innerHeight + 0.5)));
      const before = await page.evaluate(() => { const v = Scattering.Game.state.village; return { cap: Scattering.Game.pantryCapKcal(), tier: v.storageTier || 0, build: !!v.storageBuild }; });
      await H.tap('[data-plh-gather="storage"]');
      await page.waitForTimeout(800); await H.sheets();
      await H.shot('bins-started');
      const after = await page.evaluate(() => { const v = Scattering.Game.state.village; return { cap: Scattering.Game.pantryCapKcal(), tier: v.storageTier || 0, build: v.storageBuild || null }; });
      H.check('touching it starts the engine\'s own storage build (startStorageBuild): parts of work for Haven\'s hands', !before.build && after.build && after.build.need > 0 && after.build.done === 0, { before, after });
      await H.check('the day\'s own buttons stay on the screen with the list open', await page.evaluate(() => [...document.querySelectorAll('[data-pl="fire"], [data-pl="setout"], [data-pl="stay"]')].filter(b => b.offsetParent).every(b => b.getBoundingClientRect().bottom <= innerHeight + 0.5)));
    });
  }
  await run.close('field-bins');
})();
