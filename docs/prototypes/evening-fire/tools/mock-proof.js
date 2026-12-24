// node mock-proof.js <html> <outDir> <h>: the mock-up by trusted touch at one phone size. Screenshots + checks.
'use strict';
const path = require('path'), fs = require('fs'); const { chromium } = require(process.env.PLAYWRIGHT); const T = require('./today.js');
const [HTML, OUT, HS] = process.argv.slice(2); const height = Number(HS);
const url = 'file:///' + path.resolve(HTML).replace(/\\/g, '/');
(async () => {
  const browser = await chromium.launch({ headless: true, executablePath: process.env.CHROMIUM });
  fs.mkdirSync(OUT, { recursive: true });
  const rep = [];
  const state = (H) => H.page.evaluate(() => { const l = document.getElementById('fx-lines'); const lb = l ? l.getBoundingClientRect() : null;
    return { pageScroll: document.documentElement.scrollHeight > innerHeight + 1, scrollH: document.documentElement.scrollHeight, inner: innerHeight,
      listOverflow: l ? l.scrollHeight > l.clientHeight + 1 : null, panels: document.querySelectorAll('.fx-panel').length, open: [...document.querySelectorAll('.fx-line.on')].map(b => b.querySelector('b').innerText),
      foot: (() => { const f = document.querySelector('.fx-foot, .pl-foot'); if (!f) return null; const r = f.getBoundingClientRect(); return r.bottom <= innerHeight + 0.5; })(),
      linesCut: l ? [...l.querySelectorAll('.fx-line')].filter(b => { const r = b.getBoundingClientRect(); return r.bottom > lb.bottom + 1; }).length : 0,
      touches: (window.fieldTouches || []).length, trusted: (window.fieldTouches || []).every(x => x.trusted) }; });
  const check = async (H, ev, label, expect) => { const s = await state(H); const f = `${ev}-${label}-${height}.png`; await H.page.screenshot({ path: path.join(OUT, f) }); const row = Object.assign({ ev, label, height, shot: f }, s, expect || {}); rep.push(row); return row; };
  for (const ev of ['early', 'mid', 'late', 'courting']) {
    const H = await T.driver(browser, url + '#' + ev, height, OUT, 'proof'); await H.page.waitForTimeout(400);
    try {
      const rest = await check(H, ev, 'rest', { resting: true });
      const lines = await H.page.evaluate(() => [...document.querySelectorAll('[data-fx-line]')].map(b => b.dataset.fxLine));
      for (const id of lines) {
        const sel = `[data-fx-line="${id}"]`;
        await H.swipeTo(sel); await H.tap(sel, 'open ' + id);
        const isFold = id === 'quiet' || id === 'more-v';
        const s = await state(H);
        const ok = isFold ? s.panels === 0 : s.panels === 1 && s.open.length === 1;
        // The opened panel's last control is reachable by touch inside the list.
        const shoot = /^(stores|people|ask:aid|ask:aqoffer|v:village_1|quiet|more-v)$/.test(id);
        const row = shoot ? await check(H, ev, 'open-' + id.replace(/\W+/g, '-'), { onlyOne: ok }) : Object.assign({ ev, label: 'open-' + id, height, onlyOne: ok }, s);
        if (!shoot) rep.push(row);
        if (!isFold) { const has = await H.page.evaluate(() => { const b = [...document.querySelectorAll('.fx-panel button')].pop(); if (b) b.setAttribute('data-proof', 'last'); return !!b; }); if (has) { await H.swipeTo('[data-proof="last"]'); row.lastReachable = true; } }
        if (id === 'people' && await H.page.$('[data-fx-person]')) { await H.swipeTo('[data-fx-person]'); await H.tap('[data-fx-person]', 'a person'); await check(H, ev, 'open-person', {}); await H.swipeTo('[data-fx="people-list"]'); await H.tap('[data-fx="people-list"]', 'everyone here'); }
        // close it again (a second tap on the same line)
        if (!isFold) { await H.swipeTo(sel); await H.tap(sel, 'close ' + id); }
        else { await H.swipeTo(sel); await H.tap(sel, 'fold shut ' + id); }
      }
      // Opening one line closes the other: open the first two lines in turn.
      if (lines.length > 2) { await H.swipeTo(`[data-fx-line="${lines[0]}"]`); await H.tap(`[data-fx-line="${lines[0]}"]`); await H.swipeTo(`[data-fx-line="${lines[1]}"]`); await H.tap(`[data-fx-line="${lines[1]}"]`);
        const s = await state(H); rep.push(Object.assign({ ev, label: 'switch', height, onlyOne: s.panels === 1 && s.open.length === 1 && s.open[0] }, s)); await H.tap(`[data-fx-line="${lines[1]}"]`); }
      await H.tap('[data-fx="menu"]'); await check(H, ev, 'menu', {}); await H.tap('.pl-sheet [data-fx="menu-x"]');
      await H.tap('[data-fx="fire"]'); const n = await check(H, ev, 'night', {}); n.courtingAtNight = await H.page.evaluate(() => /decides in/.test(document.body.innerText));
      await H.tap('[data-fx="night-x"]');
      const back = await state(H); rep.push(Object.assign({ ev, label: 'back-from-night', height }, back));
    } catch (e) { rep.push({ ev, height, failed: e.message }); await H.page.screenshot({ path: path.join(OUT, `${ev}-FAILED-${height}.png`) }); }
    rep.push({ ev, height, errors: H.errors, taps: H.taps, swipes: H.swipes });
    await H.close();
  }
  fs.writeFileSync(path.join(OUT, `proof-${height}.json`), JSON.stringify(rep, null, 1));
  const bad = rep.filter(r => r.failed || (r.errors && r.errors.length) || r.pageScroll || r.foot === false || (r.resting && (r.listOverflow || r.linesCut)) || r.onlyOne === false || r.trusted === false);
  console.log(height, 'rows', rep.length, 'bad', bad.length, JSON.stringify(bad).slice(0, 1500));
  console.log(height, 'courting at night', JSON.stringify(rep.filter(r => r.label === 'night').map(r => [r.ev, r.courtingAtNight])));
  await browser.close();
})();
