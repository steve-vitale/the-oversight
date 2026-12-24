// node shots.js <outDir> <height>: the pack/talk mock-up by trusted touch at one phone size; screenshots plus fit checks.
'use strict';
const path = require('path'), fs = require('fs'); const { chromium } = require(process.env.PLAYWRIGHT); const T = require('../../evening-fire/tools/today.js');
const [OUT, HS] = process.argv.slice(2); const h = Number(HS);
const url = 'file:///' + path.resolve(__dirname, '..', 'index.html').replace(/\\/g, '/');
(async () => {
  const browser = await chromium.launch({ headless: true, executablePath: process.env.CHROMIUM }); fs.mkdirSync(OUT, { recursive: true });
  const H = await T.driver(browser, url, h, OUT, 'mock'); const errs = []; H.page.on('pageerror', e => errs.push(String(e)));
  await H.page.waitForTimeout(300); const rep = [];
  const shot = async (label) => { const s = await H.page.evaluate(() => { const f = document.querySelector('.pf-foot'); const r = f && f.getBoundingClientRect();
    return { pageScroll: document.documentElement.scrollHeight > innerHeight + 1, footIn: !!r && r.bottom <= innerHeight + 0.5, open: [...document.querySelectorAll('.pf-line.on')].map(b => b.querySelector('b').innerText) }; });
    const f = `${label}-${h}.png`; await H.page.screenshot({ path: path.join(OUT, f) }); rep.push(Object.assign({ label, shot: f }, s)); };
  const go = async (sel, why) => { await H.swipeTo(sel); await H.tap(sel, why); };
  await shot('pack-rest');
  await go('[data-mk-line="food"]', 'Food'); await shot('pack-food');
  const firstMulti = await H.page.evaluate(() => { const b = [...document.querySelectorAll('[data-mk^="item:"]')].find(x => /×\d/.test(x.innerText)); return b && b.dataset.mk; });
  if (firstMulti) { await go(`[data-mk="${firstMulti}"]`, 'an item'); await shot('pack-item'); await go('[data-mk="v:eat"]', 'Eat'); await go('[data-mk="plus"]', '+1'); await shot('pack-eat-steps'); await go('[data-mk="back"]', 'back'); await go('[data-mk="back"]', 'back'); }
  const unk = await H.page.evaluate(() => { const b = [...document.querySelectorAll('[data-mk^="item:"]')].find(x => /kcal not known/.test(x.innerText)); return b && b.dataset.mk; });
  if (unk) { await go(`[data-mk="${unk}"]`, 'kcal-unknown plant'); await shot('pack-unknown-plant'); await go('[data-mk="back"]', 'back'); }
  for (const id of ['gear', 'things', 'worn', 'make', 'counter']) if (await H.page.$(`[data-mk-line="${id}"]`)) { await go(`[data-mk-line="${id}"]`, id); await shot('pack-' + id); }
  await go('[data-mk="to-talk"]', 'to talk'); await shot('talk-rest');
  if (await H.page.$('[data-mk="page"]')) { await go('[data-mk="page"]', 'more replies'); await shot('talk-replies-2'); }
  await go('[data-mk="history"]', 'what was said'); await shot('talk-history'); await go('[data-mk="history"]', 'now');
  await go('[data-mk="person"]', 'the name'); await shot('talk-person'); await go('[data-mk="two:intimidate"]', 'intimidate once'); await shot('talk-two-tap');
  const res = { height: h, taps: H.taps, swipes: H.swipes, errors: errs, rows: rep, trusted: await H.page.evaluate(() => (window.fieldTouches || []).every(x => x.trusted)) };
  fs.writeFileSync(path.join(OUT, `shots-${h}.json`), JSON.stringify(res, null, 1));
  console.log(h, 'shots', rep.length, 'taps', H.taps, 'swipes', H.swipes, 'errors', errs.length, 'pageScroll', rep.filter(r => r.pageScroll).map(r => r.label).join(',') || 'none', 'footOut', rep.filter(r => !r.footIn).map(r => r.label).join(',') || 'none');
  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
