// w9 scratch: the classic pack sheet's take words, the share mark, and a take
// that crosses the share, all by trusted CDP touch at 390x736 and 390x844.
// PLAYWRIGHT=<playwright package> [CHROME=<chromium exe>] node evidence/2026-12-24/pantry-take/touch-recipe.js [outDir]
// Writes shots and trace.json to outDir (default a temp folder), never into the repo.
'use strict';
const path = require('path'), os = require('os');
const P = require(path.join(__dirname, '..', '..', '..', 'scripts', 'lib', 'phone-touch.js'));
const OUT = process.argv[2] || path.join(os.tmpdir(), 'pantry-take-touch');

async function swipeUntil(H, sel, at) {
  const { page } = H; const c = await page.context().newCDPSession(page);
  for (let i = 0; i < 25; i++) {
    const r = await page.locator(sel).first().boundingBox().catch(() => null);
    if (r && r.y >= 60 && r.y + r.height <= H.height - 10) {
      const hit = await page.locator(sel).first().evaluate(e => { const b = e.getBoundingClientRect(), x = document.elementFromPoint(b.x + b.width / 2, b.y + b.height / 2); return x === e || e.contains(x); });
      if (hit) return true;
    }
    const down = !r || r.y + r.height > H.height - 10 || (r && r.y >= 60);
    const y0 = at.y, y1 = down ? at.y - 120 : at.y + 120;
    await c.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: at.x, y: y0 }] });
    for (let k = 1; k <= 6; k++) await c.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: at.x, y: y0 + (y1 - y0) * k / 6 }] });
    await c.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await page.waitForTimeout(400);
  }
  throw Error('could not swipe to ' + sel);
}

(async () => {
  const run = await P.open({ out: OUT, seed: 4242 });
  for (const h of [736, 844]) {
    await run.session(h, 'take', async H => {
      const { page } = H;
      // A new run in the classic view (the play loop off), saved and Continued by touch.
      H.check('prepared', true, 'new run through newGame/depart, Columbus, play loop off; saved and Continued by touch');
      const key = await page.evaluate(() => {
        const G = Scattering.Game; localStorage.setItem('oversight.playloop', 'off');
        G.genRoster('Columbus, Ohio'); G.newGame('Columbus, Ohio', null, G.generatedRoster[0].id); G.depart();
        G.state.worldMonsters = [];
        if (Scattering.state.save(G.state) !== true) throw Error('save refused'); return G.state.runKey;
      });
      await page.reload();
      await page.waitForFunction(() => document.querySelector('[data-load]'), null, { timeout: 60000 });
      await H.tap('button[data-load="' + key + '"]');
      await page.waitForTimeout(1500); await H.sheets();
      for (let i = 0; i < 4 && await H.has('[data-sheetbtn]'); i++) await H.sheets();
      await H.tap('[data-field-panel="place"]');
      await swipeUntil(H, '#x-pantry', { x: 195, y: Math.round(h * 0.35) });
      await H.tap('#x-pantry');
      await page.waitForSelector('button[data-pack-quantity][data-quantity="more"]', { timeout: 15000 });
      // the item to take: the known pantry row with the most food per unit
      const pick = await page.evaluate(() => {
        const G = Scattering.Game, v = G.state.village, rows = [...document.querySelectorAll('button[data-pack-quantity][data-quantity="more"]')].map(b => b.dataset.packQuantity).filter(k => k !== 'water');
        let best = null; for (const k of rows) { const p = v.pantry[+k]; if (p && (p.kcalEach || 0) * (p.units || 0) >= 6000 && (!best || p.kcalEach > best.kcal)) best = { idx: k, kcal: p.kcalEach, units: p.units, name: p.name }; }
        return { best, note: G.pantryTakeNote(0), rows: rows.map(k => { const p = v.pantry[+k]; return [k, p.name, p.kcalEach, p.units]; }) };
      });
      H.check('a pantry row holds enough to cross the share', !!pick.best, pick); console.log(JSON.stringify(pick));
      const more = `button[data-pack-quantity="${pick.best.idx}"][data-quantity="more"]`;
      const less = `button[data-pack-quantity="${pick.best.idx}"][data-quantity="less"]`;
      await swipeUntil(H, more, { x: 195, y: Math.round(h * 0.3) });
      const allow = pick.note.allow, k = pick.best.kcal;
      const count = async () => +(await H.text('#packq-' + pick.best.idx));
      const tapTo = async n => { for (let i = 0; i < 40 && (await count()) !== n; i++) { if (!(await swipeUntil(H, (await count()) < n ? more : less, { x: 195, y: Math.round(h * 0.3) }))) break; await H.tap((await count()) < n ? more : less); } H.check('quantity reached ' + n + ' by touch', (await count()) === n, await count()); };
      const under = Math.max(1, Math.floor(0.6 * allow / k));
      await tapTo(under);
      const t1 = await H.text('#ps-leaves');
      H.check('under the share: what it leaves, no mark', /Haven has food for/.test(t1) && !/share for today/.test(t1), t1);
      await H.shot('under-share');
      const past = Math.floor(allow / k) + 1;
      await tapTo(past);
      const t2 = await H.text('#ps-leaves');
      const red = await page.evaluate(() => getComputedStyle(document.querySelector('#ps-leaves')).color);
      H.check('past the share: marked before Pack it', /More than your share for today/.test(t2), { t2, red });
      await H.shot('past-share-marked');
      // first take under the single-take bar, then a second that crosses the share
      const first = Math.min(past - 1, Math.floor(3900 / k));
      await tapTo(first);
      await H.tap('#pack-btn');
      const td1 = await page.evaluate(() => Scattering.Game.state.village.takeDay);
      H.check('first take is under the share', td1 && td1.taken === first * k && !td1.past, td1);
      await swipeUntil(H, more, { x: 195, y: Math.round(h * 0.3) });
      const second = Math.floor((allow - td1.taken) / k) + 1;
      await tapTo(second);
      const t3 = await H.text('#ps-leaves');
      H.check('a second take that crosses the share is marked', /More than your share for today/.test(t3), { t3, second, k });
      await H.shot('second-take-marked');
      const says0 = await page.evaluate(() => (Scattering.Game.state.log || []).length);
      await H.tap('#pack-btn');
      const after = await page.evaluate(() => { const v = Scattering.Game.state.village; return { td: v.takeDay, tj: v.takeJudge || null, card: (document.querySelector('.msg, .field-msg, #msg, .current-msg') || {}).innerText || null }; });
      H.check('the day is past the share and judged once', after.td && after.td.past && after.tj && after.tj.past === 1, after);
      await H.shot('after-second-take');
    });
  }
  await run.close('pantry-take-touch');
})().catch(e => { console.error(e); process.exit(1); });
