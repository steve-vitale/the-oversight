// field lane (C10/C9 leftovers): a den named on the play loop's place screen,
// by trusted CDP touch at 390x736 and 390x844. Prepared (labelled): a new run,
// the bearer standing on this world's den, found (landmarkArrive), nothing
// else about. By touch: the place says "A den. Something big sleeps there."
// beside Rouse; Rouse wakes its guardian; prepared: the guardian gone from
// the world; the place says the hoard is there for the taking beside Take
// the hoard; Take the hoard; the place says the den is done.
// PLAYWRIGHT=<playwright package> [CHROME=<chromium>] node evidence/2026-12-28/field-landmark/touch-recipe.js [outDir]
'use strict';
const path = require('path'), os = require('os');
const P = require(path.join(__dirname, '..', '..', '..', 'scripts', 'lib', 'phone-touch.js'));
const OUT = process.argv[2] || path.join(os.tmpdir(), 'field-landmark-touch');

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

async function lmTap(H, id) { await more(H); const sel = `[data-pl-lm][data-lm="${id}"]`; await swipeTo(H, sel); await H.tap(sel); }
const line = H => H.text('.pl-taught');

(async () => {
  const run = await P.open({ out: OUT, seed: 4242 });
  for (const h of [736, 844]) {
    await run.session(h, 'den', async H => {
      const { page } = H;
      // The run starts once Game.dataReady says every file is in
      // (phone-touch.js waits on it): early-variety.json places the den.
      await H.newRun(() => {
        const G = Scattering.Game, s = G.state.scholar;
        const all = G.ensureLandmarks(), p = all.find(q => q.kind === 'lair');
        if (!p) throw Error('no den: ' + JSON.stringify({ n: all.length, d: !!G._lmData(), pois: G.state.pois }));
        G.map.px = p.x; G.map.py = p.y; G.tileAt(p.x, p.y).revealed = true; s.animal = null; s.monster = null;
        G.state.worldMonsters = [];
        G.landmarkArrive(p.x, p.y);
        s.kcal = 2200; s.hydration = 90;
      });
      H.check('place screen on the den', await H.has('.pl-place'));
      H.check('the den is named: something big sleeps there', /A den\. Something big sleeps there\./.test(await line(H) || ''), await line(H));
      H.check('Rouse is offered', await H.has('[data-pl-lm][data-lm="rouse"]'));
      await H.fits('the den, found');
      await H.shot('den-found');
      await lmTap(H, 'rouse');
      await page.waitForTimeout(600);
      const woke = await page.evaluate(() => { const G = Scattering.Game, p = G.ensureLandmarks().find(q => q.kind === 'lair'); return { roused: !!p.roused, guard: G.worldMonsters().some(m => m.lairOf === p.id) }; });
      H.check('Rouse: its guardian is awake', woke.roused && woke.guard, woke);
      H.check('facing its guardian, the den line gives way to the standoff', !/A den/.test(await line(H) || ''), await line(H));
      const said = await H.text('.pl-line') || '';
      H.check('the rouse line names it as a noun, never a sentence of its own', /comes out of the den/.test(said) && !/\. comes out/.test(said), said);
      await H.shot('den-roused');
      await H.prepare('the guardian gone from the world (as if killed)', () => {
        const G = Scattering.Game, p = G.ensureLandmarks().find(q => q.kind === 'lair');
        if (G.tbfight && !G.tbfight.over) { G.tbfight.over = true; G.tbfight = null; }
        G.pendingEncounter = false; G.state.scholar.monster = null;
        G.state.worldMonsters = (G.state.worldMonsters || []).filter(m => m.lairOf !== p.id);
        return true;
      });
      await H.redraw();
      H.check('the place says the hoard is there for the taking', /hoard is there for the taking/.test(await line(H) || ''), await line(H));
      H.check('Take the hoard is offered', await H.has('[data-pl-lm][data-lm="claim"]'));
      await H.fits('the den, its guardian gone');
      await H.shot('den-hoard');
      await lmTap(H, 'claim');
      await page.waitForTimeout(500);
      H.check('taken: the place says the den is done', /A den: done\./.test(await line(H) || ''), await line(H));
      const inv = await page.evaluate(() => Scattering.Game.state.scholar.inventory.some(i => i.fromLandmark));
      H.check('the hoard is in the pack', inv);
      await H.shot('den-done');
    });
  }
  await run.close('field-landmark');
})();
