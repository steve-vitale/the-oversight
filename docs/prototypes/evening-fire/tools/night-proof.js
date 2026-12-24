// node night-proof.js <root> <outDir> <h> <save>: the longest night by trusted touch.
// PREPARED (labelled): the night's read-only sources return their longest plausible tonight
// (three felt lines, four who left, Before you sleep with raw meat and two courted allies, a
// broadcast of 2 + 8, ten missed lines, six told at the fire, five of their own roads); the
// map learned is the save's own. Sleep and Not yet must sit whole on screen and uncovered, the
// page must not scroll, each folded section opens whole with Fewer, and the report says whether
// the list still had to scroll in its own box after every fold.
'use strict';
const path = require('path'), fs = require('fs');
process.argv[2] = path.resolve(process.argv[2]);
const T = require('./today.js');
const OUT = path.resolve(process.argv[3]), HEIGHT = Number(process.argv[4]), SAVE = process.argv[5];
const { chromium } = require(process.env.PLAYWRIGHT);
const checks = [];
const check = (name, ok, info) => { checks.push({ height: HEIGHT, name, ok: !!ok, info: ok ? undefined : info }); console.log(`${ok ? 'ok  ' : 'FAIL'} ${HEIGHT} ${name}${ok ? '' : ' ' + JSON.stringify(info).slice(0, 400)}`); };
const buttons = H => H.page.evaluate(() => ['[data-pl="sleep"]', '[data-pl="night-x"]'].map(s => { const e = document.querySelector(s); if (!e) return { s, missing: true }; const r = e.getBoundingClientRect(), at = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return { s, top: r.top, bottom: r.bottom, ok: r.top >= 0 && r.bottom <= innerHeight && (at === e || e.contains(at)) }; }));
const listState = H => H.page.evaluate(() => { const l = document.querySelector('.pl-night-list'); return { page: document.documentElement.scrollHeight <= innerHeight, scrolls: !!l && l.scrollHeight > l.clientHeight + 1, folded: [...document.querySelectorAll('[data-pl-nopen]')].map(b => b.dataset.plNopen), present: ['learned', 'roads', 'told', 'cast'].filter(k => document.querySelector(`[data-nk="${k}"]`)) }; });
(async () => {
  const srv = await T.serve(); const base = 'http://127.0.0.1:' + srv.address().port + '/';
  const browser = await chromium.launch({ headless: true, executablePath: process.env.CHROMIUM });
  fs.mkdirSync(OUT, { recursive: true });
  const H = await T.driver(browser, base, HEIGHT, OUT, 'longest-night');
  let scrolledAfterFolds = null;
  try {
    await T.loadSave(H, path.resolve(SAVE)); await T.toEvening(H);
    await H.page.evaluate(() => {
      const G = Scattering.Game, L = 'a long line of the kind the night really says, with a name and a place in it and a reason after it';
      G.nightIntuitions = () => [1, 2, 3].map(i => ({ kind: 'felt', text: 'Something new sits in you, still finding where it fits, and it is not small. ' + i }));
      G.departuresTake = () => ['Ana left Haven: hungry, and tired of being hungry.', 'Bo died: the wild.', 'Cy left Haven for Emberhold.', 'Di was taken.'];
      G.sleepPreview = () => ({ meatWarn: 'Raw meat in your pack will turn by morning. Cook it or lose it.' });
      const hfl = G.havenFireLines; G.havenFireLines = function (o) { const r = hfl.call(this, o); r.villages = [{ name: 'Emberhold', court: { left: 2, by: 'Saltmarsh' } }, { name: 'Neemkheda', court: { left: 3, by: 'Saltmarsh' } }]; return r; };
      G.feedTonight = () => ({ top: [L, L], rest: Array(8).fill(L) });
      G.missedTonight = () => ({ top: Array(5).fill(L), rest: Array(5).fill(L) });
      G.placeLoreHeardTonight = () => Array.from({ length: 6 }, (_, i) => ({ who: 'v' + i, x: 4, y: 4, kcal: 1200 + i }));
      G.villagerRoadsTonight = () => Array.from({ length: 5 }, (_, i) => ({ name: 'Person ' + i, text: 'Out there today it all came easier. My feet know the ground now. It is a start.' }));
    });
    H.prepared.push('PREPARED: the night\'s read-only sources stubbed in the page to their longest plausible tonight (see header)');
    await H.swipeTo('[data-pl="fire"]'); await H.tap('[data-pl="fire"]', 'Go to the fire');
    for (let i = 0; i < 3 && await H.has('[data-sheetbtn]'); i++) await H.tap('[data-sheetbtn]', 'sheet');
    check('the night opens', await H.has('.pl-night'), null);
    await H.page.waitForTimeout(400);
    const b = await buttons(H);
    check('Sleep and Not yet sit whole on screen and uncovered', b.every(x => x.ok), b);
    const st = await listState(H); scrolledAfterFolds = st.scrolls;
    check('the page does not scroll', st.page, st);
    check('the least needed sections are folded first', st.folded.length > 0 && st.present.slice(0, st.folded.length).every(k => st.folded.includes(k)), st);
    check('felt lines, who left and Before you sleep are on the screen', await H.page.evaluate(() => /Something new sits in you/.test(document.body.innerText) && /Gone from Haven/.test(document.body.innerText) && /Before you sleep/.test(document.body.innerText)), null);
    await H.shot('folded');
    for (const k of st.folded) {
      await H.swipeTo(`[data-pl-nopen="${k}"]`); await H.tap(`[data-pl-nopen="${k}"]`, 'open ' + k);
      const b2 = await buttons(H);
      check(`${k} opens whole, and the buttons stay`, b2.every(x => x.ok) && await H.has('[data-pl="nfewer"]'), b2);
      await H.shot('open-' + k);
      await H.swipeTo('[data-pl="nfewer"]'); await H.tap('[data-pl="nfewer"]', 'Fewer');
    }
    check('Not yet comes back to the fire', (await H.tap('[data-pl="night-x"]', 'Not yet'), await H.has('.pl-fire')), null);
  } catch (e) { check('ran to its end', false, e.message); try { await H.shot('FAILED'); } catch (e2) { console.warn(e2.message); } }
  const t = await H.page.evaluate(() => ({ n: (window.fieldTouches || []).length, trusted: (window.fieldTouches || []).every(x => x.trusted) })).catch(() => ({ n: 0, trusted: false }));
  check('every press was a trusted touch', t.trusted && t.n > 0, t);
  check('no page errors', H.errors.length === 0, H.errors.slice(0, 3));
  await H.close();
  const fails = checks.filter(c => !c.ok).length;
  fs.writeFileSync(path.join(OUT, `report-night-${HEIGHT}.json`), JSON.stringify({ prepared: H.prepared, scrolledAfterFolds, checks }, null, 1));
  console.log(`night-proof ${HEIGHT}: ${checks.length - fails} passed, ${fails} failed; the list still scrolled after every fold: ${scrolledAfterFolds}`);
  await browser.close(); srv.close();
})();
