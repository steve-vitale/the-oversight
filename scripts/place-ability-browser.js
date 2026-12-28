#!/usr/bin/env node
// place-ability-browser.js: a System ability used from the place screen, by
// trusted touch at 390x844 and 390x736 (lane fights, C15: "abilities and
// skills ... make or break"; Steve: abilities "were always meant to be
// powered by food").
// PREPARED, labelled: day 30, the System arrived; the bearer holds Stalk and
// Iron Stomach (abilities.json), 3000 kcal. Set out by touch.
// Checked: on the place screen each held ability with a place action is a
// choice (opening More here if it waits there, swiping the opened list by
// finger when it runs past the fold); tapped, the engine runs it
// (its own line is said), it costs food, and the card stays one screen.
//   PLAYWRIGHT=<package> [CHROME=<exe>] node scripts/place-ability-browser.js [--out <dir>]
'use strict';
const os = require('os'), path = require('path');
const P = require('./lib/phone-touch');
const arg = (n, d) => { const i = process.argv.indexOf('--' + n); return i >= 0 ? process.argv[i + 1] : d; };
const OUT = path.resolve(arg('out', path.join(os.tmpdir(), 'place-ability-browser')));

function day() {
  const G = Scattering.Game, s = G.state.scholar;
  s.day = 30; G.checkSystemArrival(); G.state.systemAnimationShown = true; s.knackChosen = true; s.knackChoices = null; s.abilityChoices = null;
  s.abilities = [{ id: 'stalk', level: 1 }, { id: 'iron_stomach', level: 1 }];
  s.kcal = 3000; s.health = 100;
  Scattering.Drama.shake = () => {};
  Scattering.ui.rerender();
  return s.abilities.length === 2;
}
// Clear of the fold: inside the screen and not covered (the 'more below' fade).
const clear = (H, sel) => H.page.evaluate(q => { const e = document.querySelector(q); if (!e) return false; const b = e.getBoundingClientRect(); if (b.top < 0 || b.bottom > innerHeight) return false; const at = document.elementFromPoint(b.x + b.width / 2, b.y + b.height / 2); return at === e || e.contains(at); }, sel);
async function swipeUp(H, sel) {
  const cdp = H._cdp || (H._cdp = await H.page.context().newCDPSession(H.page));
  const b = await H.page.evaluate(q => { const e = document.querySelector(q); let l = e && e.parentElement; while (l && !(l.scrollHeight > l.clientHeight + 2 && /auto|scroll/.test(getComputedStyle(l).overflowY))) l = l.parentElement; const r = (l || document.body).getBoundingClientRect(); return { x: r.x + r.width / 2, y0: r.top + r.height * 0.8, y1: r.top + r.height * 0.3 }; }, sel);
  const at = (y) => [{ x: Math.round(b.x), y: Math.round(y) }];
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: at(b.y0) });
  for (let i = 1; i <= 8; i++) { await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: at(b.y0 + (b.y1 - b.y0) * i / 8) }); await H.page.waitForTimeout(16); }
  await H.page.waitForTimeout(300);
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await H.page.waitForTimeout(150);
}
const kcal = () => Math.round(Scattering.Game.state.scholar.kcal);

(async () => {
  const run = await P.open({ out: OUT, seed: 4242 });
  for (const h of [844, 736]) {
    await run.session(h, 'ability', async H => {
      await H.newRun();
      H.check('the bearer holds Stalk and Iron Stomach', await H.prepare('day 30, two abilities held, 3000 kcal', day));
      await H.redraw();
      await H.tap('[data-pl="setout"]'); await H.page.waitForTimeout(700); await H.sheets();
      H.check('out on the road, on the place screen', await H.has('.pl-place'));
      for (const [id, said] of [['iron_stomach.push_through', /push through/i], ['stalk.stalk_prey', /uninteresting|shadow/i]]) {
        const sel = `[data-pl-sk="${id}"]:not([disabled])`;
        if (!(await H.has(sel)) && (await H.has('[data-pl="more"]'))) await H.tap('[data-pl="more"]');
        // An opened list scrolls inside its card: a finger swipes it up until
        // the choice is clear of the fold.
        for (let i = 0; i < 8 && await H.has(sel) && !(await clear(H, sel)); i++) await swipeUp(H, sel);
        H.check(`${id}: a choice on the place screen`, await H.has(sel) && await clear(H, sel));
        await H.fits(`${id} offered`);
        await H.shot(id.split('.')[0]);
        const k0 = await H.page.evaluate(kcal);
        const n0 = await H.page.evaluate(() => (Scattering.Game.log || []).length);
        await H.tap(sel);
        await H.page.waitForTimeout(600); await H.sheets();
        const k1 = await H.page.evaluate(kcal);
        const lines = await H.page.evaluate((n) => (Scattering.Game.log || []).slice(n).map(e => String((e && e.text) || e)).join(' '), n0);
        H.check(`${id}: tapped, the engine runs it`, said.test(lines), lines.slice(0, 200));
        H.check(`${id}: it costs food`, k1 < k0, { k0, k1 });
        await H.shot(id.split('.')[0] + '-used');
      }
    });
  }
  await run.close('place-ability-browser');
})().catch(e => { console.error(e); process.exit(1); });
