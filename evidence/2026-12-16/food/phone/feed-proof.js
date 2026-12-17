// Browser proof: the play loop's Feed it row and card, trusted touch, one phone screen.
// Usage: node feed-proof.js <port> <width> <height> <outdir>
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const onboard = require('./onboard.js');
(async () => {
  const [port, W, H, out] = process.argv.slice(2);
  const width = Number(W), height = Number(H);
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width, height }, hasTouch: true, isMobile: true, deviceScaleFactor: 2, serviceWorkers: 'block' });
  const page = await ctx.newPage();
  const errs = []; page.on('pageerror', e => errs.push(String(e)));
  const c = await ctx.newCDPSession(page);
  const trace = [];
  const base = 'http://127.0.0.1:' + port;
  await page.goto(base + '/'); await page.waitForTimeout(2000);
  async function tap(sel) {
    const el = page.locator(sel).first(); const r = await el.boundingBox();
    if (!r || r.y < 0 || r.y + r.height > height || r.x < 0 || r.x + r.width > width) throw Error('Offscreen control ' + sel + ' ' + JSON.stringify(r));
    const hit = await el.evaluate(e => { const r = e.getBoundingClientRect(), at = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return at === e || e.contains(at); });
    if (!hit) throw Error('Covered control ' + sel);
    await c.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: r.x + r.width / 2, y: r.y + r.height / 2 }] });
    await c.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await page.waitForTimeout(700);
  }
  async function frame(label, shot) {
    const r = await page.evaluate(() => {
      const G = Scattering.Game, s = G.state.scholar, v = G.state.village;
      const pk = (v.pantry || []).reduce((t, i) => t + (i.kcalEach || 0) * (i.units || 1), 0);
      return {
        scroll: [scrollX, scrollY, document.documentElement.scrollHeight],
        buttons: [...document.querySelectorAll('button')].filter(x => x.offsetParent).map(x => {
          const r = x.getBoundingClientRect();
          return { text: x.textContent.trim().replace(/\s+/g, ' ').slice(0, 60), feed: x.dataset.plFeed || null, disabled: x.disabled, top: Math.round(r.top), bottom: Math.round(r.bottom) };
        }),
        abilities: (s.abilities || []).map(a => [a.id, a.level || 1]),
        skills: Object.fromEntries(Object.entries((G.state.codex || {}).skills || {}).map(([k, x]) => [k, x && x.level])),
        pantry: Math.round(pk), kcal: Math.round(s.kcal), day: s.day, fedDay: (v.fedDay || {}).player ?? null,
        gate: G.feedGate('player'),
      };
    });
    r.label = label;
    if (r.scroll[1] > 0 || r.scroll[2] > height + 1) r.pageScrolls = true;
    trace.push(r);
    if (shot) await page.screenshot({ path: path.join(out, shot + '-' + width + 'x' + height + '.png') });
    return r;
  }
  const click = async (sel) => { await page.evaluate(s => { const e = document.querySelector(s); if (!e) throw Error('missing ' + s); e.click(); }, sel); await page.waitForTimeout(700); };
  let failure = null;
  try {
    // PREPARED (labelled): onboarding by DOM clicks, an ability taken, and
    // Haven's pantry stocked with 40,000 kcal of fresh food at 3,000 a day.
    await onboard(page);
    await click('#b-wake'); await click('#b-qnext'); await click('[data-sheetbtn="0"]');
    if (!process.env.NOFEED) await page.evaluate(() => { const G = Scattering.Game, v = G.state.village; G.stockPantry(40000, 'Stored food'); v.eatHistory = [3000, 3000, 3000]; });
    await tap('[data-pl="stay"]');
    if (process.env.NOFEED) { const f0 = await frame('control: no plenty, no row', '0-control'); console.log(JSON.stringify({ control: f0.scroll, rows: f0.buttons.map(x => x.text) })); await b.close(); process.exit(0); }
    const f1 = await frame('evening at Haven, plenty', '1-row');
    if (!f1.buttons.some(x => x.feed === 'open')) throw Error('no Feed it row');
    // Not now: open, then close, nothing spent.
    await tap('[data-pl-feed="open"]');
    const f2 = await frame('Feed card open', '2-card');
    await tap('[data-pl-feed="close"]');
    const f3 = await frame('closed without feeding');
    if (f3.pantry !== f2.pantry || JSON.stringify(f3.abilities) !== JSON.stringify(f2.abilities)) throw Error('closing spent something');
    // Feed: deepen the first held ability.
    await tap('[data-pl-feed="open"]');
    await tap('[data-pl-feed="do"]:not([disabled])');
    const f4 = await frame('fed', '3-fed');
    // Saved state: reload and Continue.
    await page.evaluate(() => Scattering.Game.save());
    const key = await page.evaluate(() => Scattering.Game.state.runKey);
    await page.goto(base + '/'); await page.waitForTimeout(2000);
    await tap('button[data-load="' + key + '"]'); await page.waitForTimeout(1200);
    const f5 = await frame('after reload + Continue', '4-reloaded');
    const res = {
      rowShown: f1.buttons.some(x => x.feed === 'open'),
      cardButtons: f2.buttons.filter(x => x.feed).map(x => x.text + (x.disabled ? ' [disabled]' : '')),
      levelBefore: f2.abilities, levelAfter: f4.abilities, skillsBefore: f2.skills, skillsAfter: f4.skills, pantryBefore: f2.pantry, pantryAfter: f4.pantry, kcalBefore: f2.kcal, kcalAfter: f4.kcal,
      rowAfterFeed: f4.buttons.some(x => x.feed === 'open'), reloaded: { abilities: f5.abilities, skills: f5.skills, pantry: f5.pantry, fedDay: f5.fedDay, rowShown: f5.buttons.some(x => x.feed === 'open') },
      anyPageScroll: trace.some(t => t.pageScrolls),
    };
    fs.writeFileSync(path.join(out, 'result-' + width + 'x' + height + '.json'), JSON.stringify({ res, trace, errs }, null, 1));
    console.log(JSON.stringify(res, null, 1));
  } catch (e) {
    failure = String(e && e.stack || e);
    await page.screenshot({ path: path.join(out, 'FAILED-' + width + 'x' + height + '.png') });
    fs.writeFileSync(path.join(out, 'FAILED-' + width + 'x' + height + '.json'), JSON.stringify({ failure, trace, errs }, null, 1));
    console.log('FAILED', failure);
  }
  console.log('errs', errs.slice(0, 5));
  await b.close();
  process.exit(failure ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
