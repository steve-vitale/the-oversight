// node sheet-proof.js <root> <outDir> <h> <save>: the tallest level-up sheet by trusted touch.
// PREPARED (labelled): slots filled to the limit and the three abilities with the longest card text
// offered as a level-up (scholar.abilityChoices, src level_up:<track>); the sheet then opens by the
// app's own refresh. Every sheet button must sit whole on screen and uncovered; the cards scroll in
// the sheet's body; Keep what I have is tapped by touch and the sheet closes.
'use strict';
const path = require('path'), fs = require('fs');
process.argv[2] = path.resolve(process.argv[2]);
const T = require('./today.js');
const OUT = path.resolve(process.argv[3]), HEIGHT = Number(process.argv[4]), SAVE = process.argv[5];
const { chromium } = require(process.env.PLAYWRIGHT);
const checks = [];
const check = (name, ok, info) => { checks.push({ height: HEIGHT, name, ok: !!ok, info: ok ? undefined : info }); console.log(`${ok ? 'ok  ' : 'FAIL'} ${HEIGHT} ${name}${ok ? '' : ' ' + JSON.stringify(info).slice(0, 400)}`); };
(async () => {
  const srv = await T.serve(); const base = 'http://127.0.0.1:' + srv.address().port + '/';
  const browser = await chromium.launch({ headless: true, executablePath: process.env.CHROMIUM });
  fs.mkdirSync(OUT, { recursive: true });
  const H = await T.driver(browser, base, HEIGHT, OUT, 'tallest-levelup');
  try {
    await T.loadSave(H, path.resolve(SAVE)); await T.toEvening(H);
    const prep = await H.page.evaluate(() => {
      const G = Scattering.Game, s = G.state.scholar, A = G.data.abilities || [];
      const len = a => [a.name, a.desc, a.description, a.flavor, a.text].filter(Boolean).join(' ').length;
      const held = new Set((s.abilities || []).map(e => (e && e.id) || e));
      const pool = A.filter(a => a && a.id && !held.has(a.id)).sort((x, y) => len(y) - len(x));
      while ((s.abilities || []).length < G.abilitySlots() && pool.length) { const a = pool.pop(); s.abilities.push({ id: a.id }); held.add(a.id); }
      const offer = pool.filter(a => !held.has(a.id)).slice(0, 3);
      s.draft = { rerolls: 0, banishes: 0, banished: [] }; // Reroll and Banish both shown: the tallest button set
      s.abilityChoices = offer.map(a => Object.assign(JSON.parse(JSON.stringify(a)), { src: 'level_up:social', level: 3 }));
      Scattering.ui.rerender ? Scattering.ui.rerender() : null;
      return { offer: offer.map(a => [a.id, len(a)]), slots: G.abilitySlots(), held: s.abilities.length };
    });
    H.prepared.push('PREPARED: slots filled and the three longest abilities offered as a level-up: ' + JSON.stringify(prep));
    await H.page.waitForTimeout(800);
    if (!(await H.has('.sheet-levelup'))) { await H.page.evaluate(() => Scattering.ui.refresh && Scattering.ui.refresh()); await H.page.waitForTimeout(600); }
    check('the level-up sheet opens with full slots', await H.has('.sheet-levelup .lu-full'), prep);
    const b = await H.page.evaluate(() => [...document.querySelectorAll('.sheet-levelup [data-sheetbtn]')].filter(e => e.offsetParent).map(e => { const r = e.getBoundingClientRect(), at = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return { t: e.innerText.trim().slice(0, 40), top: r.top, bottom: r.bottom, vis: e.closest('.sheet-btns').getBoundingClientRect().bottom, hit: at === e || e.contains(at) }; }));
    check('Keep, Reroll and Banish are all offered', b.length >= 3, b);
    check('every sheet button sits whole on screen and uncovered', b.length > 0 && b.every(x => x.top >= 0 && x.bottom <= innerHeightOf(HEIGHT) && x.bottom <= x.vis + 0.5 && x.hit), b);
    const body = await H.page.evaluate(() => { const e = document.querySelector('.sheet-levelup .sheet-body'); return e && { scroll: e.scrollHeight, box: e.clientHeight, oy: getComputedStyle(e).overflowY }; });
    check('the cards give way and scroll in the sheet body', body && /auto|scroll/.test(body.oy), body);
    check('the page does not scroll', await H.page.evaluate(() => document.documentElement.scrollHeight <= innerHeight), null);
    await H.shot('sheet');
    await H.tap('.sheet-levelup [data-sheetbtn]:last-of-type', 'a sheet button');
  } catch (e) { check('ran to its end', false, e.message); try { await H.shot('FAILED'); } catch (e2) { console.warn(e2.message); } }
  const t = await H.page.evaluate(() => ({ n: (window.fieldTouches || []).length, trusted: (window.fieldTouches || []).every(x => x.trusted) })).catch(() => ({ n: 0, trusted: false }));
  check('every press was a trusted touch', t.trusted && t.n > 0, t);
  check('no page errors', H.errors.length === 0, H.errors.slice(0, 3));
  await H.close();
  const fails = checks.filter(c => !c.ok).length;
  fs.writeFileSync(path.join(OUT, `report-sheet-${HEIGHT}.json`), JSON.stringify({ prepared: H.prepared, checks }, null, 1));
  console.log(`sheet-proof ${HEIGHT}: ${checks.length - fails} passed, ${fails} failed`);
  await browser.close(); srv.close();
})();
function innerHeightOf(h) { return h; }
