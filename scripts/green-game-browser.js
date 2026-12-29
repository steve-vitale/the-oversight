#!/usr/bin/env node
// green-game-browser.js: the green game as a new player gets it, proved in a
// real phone browser with trusted CDP touch (docs/MOBILE-PLAYTEST.md,
// docs/PHONE-FRAME.md). Steve 2026-12-29: "I want the more green look";
// "We agreed on a sketch for a reason" (docs/godpath/STEVE-ANSWERS.md).
//
// Scene "default": a fresh page with no stored choice. The title, the
// opening (story, place, who you are, what you grabbed, a name, waking) and
// the field are reached by touch alone, with swipes where a list is longer
// than the screen. The field must be the green classic field (.field-layout),
// never a play-loop screen (.pl), and the page must not scroll.
//
// Every press is a trusted touch at the control's centre, refused when the
// control is off screen or covered (scripts/lib/phone-touch.js). Screenshots
// and trace.json go to --out. Exit 0 only when every check passes.
//
//   PLAYWRIGHT=<playwright package> [CHROME=<chromium exe>] \
//     node scripts/green-game-browser.js [--out <dir>] [--heights 844,736] [--scenes default]
'use strict';
const os = require('os'), path = require('path');
const P = require('./lib/phone-touch');
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i >= 0 ? process.argv[i + 1] : d; };
const OUT = path.resolve(arg('out', path.join(os.tmpdir(), 'green-game-browser')));
const HEIGHTS = String(arg('heights', '844,736')).split(',').map(Number);
const SCENES = String(arg('scenes', 'default')).split(',');

// A trusted swipe that moves the page (or the scroller under the finger) up
// until sel is fully on screen. The finger rests before lifting (the
// headless shell otherwise drops later taps: docs/MOBILE-PLAYTEST.md).
async function swipeTo(H, sel) {
  const c = await H.page.context().newCDPSession(H.page);
  for (let i = 0; i < 30; i++) {
    const r = await H.page.locator(sel).first().boundingBox();
    if (r && r.y >= 0 && r.y + r.height <= H.height) return;
    const down = !r || r.y + r.height > H.height;
    const y0 = down ? H.height * 0.75 : H.height * 0.3, y1 = down ? H.height * 0.35 : H.height * 0.7;
    await c.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: 200, y: y0 }] });
    for (let k = 1; k <= 8; k++) await c.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: 200, y: y0 + (y1 - y0) * k / 8 }] });
    await H.page.waitForTimeout(300);
    await c.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await H.page.waitForTimeout(400);
  }
  throw Error('could not swipe to ' + sel);
}

// Through the opening by touch, from the title to the field.
async function opening(H) {
  await H.tap('#b-new');
  await H.shot('1-story');
  await swipeTo(H, '#b-c1'); await H.tap('#b-c1');
  await H.shot('2-place');
  await swipeTo(H, '.origin-pick'); await H.tap('.origin-pick');
  await swipeTo(H, '[data-v]'); await H.shot('3-who'); await H.tap('[data-v]');
  for (let i = 0; i < 5; i++) {
    const sel = '.itempick[data-i][aria-pressed="false"]';
    await swipeTo(H, sel); await H.tap(sel);
  }
  await H.shot('4-grab');
  await swipeTo(H, '#b-go'); await H.tap('#b-go');
  if (await H.has('#b-name-go')) { await swipeTo(H, '#b-name-go'); await H.tap('#b-name-go'); }
  await swipeTo(H, '#b-wake'); await H.shot('5-wake'); await H.tap('#b-wake');
  await H.page.waitForTimeout(1500);
  // The arrival's quest card and the first sheets are answered by touch.
  for (let i = 0; i < 6; i++) {
    if (await H.has("#b-qnext")) { await swipeTo(H, "#b-qnext"); await H.tap("#b-qnext"); continue; }
    if (await H.has('[data-sheetbtn]')) { await H.tap('[data-sheetbtn]'); continue; }
    break;
  }
  await H.page.waitForTimeout(800);
}

const scenes = {
  async default(H) {
    await H.page.evaluate(() => { localStorage.clear(); });
    await H.page.reload();
    await H.page.waitForFunction(() => globalThis.Scattering && Scattering.Game && Scattering.Game.dataReady && document.getElementById('b-new'), null, { timeout: 60000 });
    await H.page.waitForTimeout(500);
    const t = await H.page.evaluate(() => ({ stored: localStorage.getItem('oversight.playloop'), enabled: Scattering.PlayLoop.enabled(), title: (document.querySelector('.title') || {}).textContent, color: getComputedStyle(document.querySelector('.title')).color }));
    H.check('a new player has no stored view choice', t.stored === null, t);
    H.check('the play-loop screens are not the default', t.enabled === false, t);
    H.check('the title is the green title', /THE OVERSIGHT/.test(t.title || '') && /rgb\(\s*1[2-9]\d,\s*2[0-5]\d,/.test(t.color), t);
    await H.shot('0-title');
    await opening(H);
    const f = await H.page.evaluate(() => ({
      field: !!document.querySelector('.field-layout'), pl: !!document.querySelector('.pl'), body: document.body.className,
      page: document.documentElement.scrollHeight, inner: innerHeight,
      grid: document.querySelectorAll('.field-layout .detail .cell').length,
      menu: [...document.querySelectorAll('.field-layout .lowermenu .lm-btn')].map(b => b.innerText.trim()),
    }));
    H.check('the field is the green classic field', f.field && !f.pl && !/\bplayloop\b/.test(f.body), f);
    H.check('the field has its tile grid', f.grid >= 49, f.grid);
    H.check('the field fits one phone screen', f.page <= f.inner, f);
    await H.shot('6-field');
  },
};

(async () => {
  const run = await P.open({ out: OUT, seed: Number(arg('seed', '4242')) });
  for (const h of HEIGHTS) for (const s of SCENES) await run.session(h, s, scenes[s]);
  await run.close('green-game-browser');
})();
