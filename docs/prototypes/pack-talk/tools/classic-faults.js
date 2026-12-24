// node classic-faults.js <root> <outDir> <h> <save>: blind study 1, VERDICTS row C, by trusted touch on a real save.
// C1: "Back to the day" while a classic talk is open (it used to hide and leave the classic view up).
// C2: "All replies…" then ✕ (it used to leave an empty Actions box over the room).
// Run it on the fix and on the base as the failing control. Writes shots and report-faults-<h>.json to outDir only.
'use strict';
const path = require('path'), fs = require('fs');
process.argv[2] = path.resolve(process.argv[2]);
const T = require('../../evening-fire/tools/today.js');
const OUT = path.resolve(process.argv[3]), HEIGHT = Number(process.argv[4]), SAVE = path.resolve(process.argv[5]);
const { chromium } = require(process.env.PLAYWRIGHT);
const checks = [];
const check = (name, ok, info) => { checks.push({ name, ok: !!ok, info: ok ? undefined : info }); console.log(`${ok ? 'ok  ' : 'FAIL'} ${HEIGHT} ${name}${ok ? '' : ' ' + JSON.stringify(info)}`); };
async function openTalk(H) {
  // A classic card over the map (the wake card "Who you are now") is closed by its own ✕, as a player would.
  for (let i = 0; i < 3 && await H.has('.inlinecard [data-x]') && !(await H.has('[data-act="talk"]')); i++) { await H.swipeTo('.inlinecard [data-x]'); await H.tap('.inlinecard [data-x]', 'close the classic card'); await H.page.waitForTimeout(400); }
  for (let i = 0; i < 4 && !(await H.has('[data-act="talk"]')); i++) {
    const cell = await H.page.evaluate(() => { const G = Scattering.Game, S = G.state.scholar, P = G.state.village.positions || {}, px = S.mx ?? 4, py = S.my ?? 4;
      let best = null; for (const id of Object.keys(P)) { if (id === G.villagerId) continue; const p = P[id]; if (!document.querySelector(`[data-cx="${p.mx}"][data-cy="${p.my}"]`)) continue; const d = Math.max(Math.abs(p.mx - px), Math.abs(p.my - py)); if (!best || d < best.d) best = { id, x: p.mx, y: p.my, d }; } return best; });
    if (!cell) throw Error('no villager on the classic map');
    const sel = `[data-cx="${cell.x}"][data-cy="${cell.y}"]`;
    await H.swipeTo(sel); await H.tap(sel, 'a villager on the map (' + cell.d + ' away)'); await H.page.waitForTimeout(500);
    for (let k = 0; k < 3 && await H.has('[data-sheetbtn]') && !(await H.has('[data-act="talk"]')); k++) await H.tap('[data-sheetbtn]', 'sheet');
  }
  await H.swipeTo('[data-act="talk"]'); await H.tap('[data-act="talk"]', 'Talk'); await H.page.waitForTimeout(1500);
  return H.has('#dlg-end');
}
(async () => {
  const srv = await T.serve(); const base = 'http://127.0.0.1:' + srv.address().port + '/';
  const browser = await chromium.launch({ headless: true, executablePath: process.env.CHROMIUM });
  fs.mkdirSync(OUT, { recursive: true });
  const H = await T.driver(browser, base, HEIGHT, OUT, 'faults');
  try {
    await T.loadSave(H, SAVE); await T.toEvening(H); await T.carryOn(H);
    await H.tap('[data-pl="menu"]', 'menu'); await H.tap('[data-pl-menu="classic"]', 'Classic view'); await H.page.waitForTimeout(800);
    check('the classic view is up, the pill shows', await H.page.evaluate(() => { const p = document.getElementById('pl-return'); return !!p && !p.classList.contains('hidden') && !document.body.classList.contains('playloop'); }), null);
    // C2
    check('a classic talk opens', await openTalk(H), null);
    await H.shot('talk-open');
    const hasAll = await H.page.evaluate(() => { const b = [...document.querySelectorAll('button')].find(x => /All replies/.test(x.textContent)); if (b) b.setAttribute('data-pf-all', '1'); return !!b; });
    if (hasAll) {
      await H.swipeTo('[data-pf-all]'); await H.tap('[data-pf-all]', 'All replies…');
      const open = await H.page.evaluate(() => { const t = document.querySelector('.field-tool-title'); return !!t && t.getClientRects().length > 0 && /Choose a reply/.test(t.textContent); });
      check('C2: All replies opens the Actions panel', open, null);
      await H.shot('all-replies');
    } else check('C2: All replies not offered on this talk (one page): skipped', true);
    await H.swipeTo('#dlg-end'); await H.tap('#dlg-end', '✕ end the talk'); await H.page.waitForTimeout(600);
    const left = await H.page.evaluate(() => { const t = document.querySelector('.field-tool-title'); const shown = !!t && t.getClientRects().length > 0; const box = shown ? t.parentElement.parentElement : null;
      return { expanded: [...document.querySelectorAll('[data-field-panel][aria-expanded="true"]')].map(b => b.dataset.fieldPanel), workspace: shown ? t.textContent : null, buttons: box ? box.querySelectorAll('button:not([data-field-close])').length : 0, chat: !!document.querySelector('#dlg-end') }; });
    check('C2: after ✕ the talk is gone and no Actions panel (empty or not) is left over the room', !left.chat && left.expanded.length === 0 && !left.workspace, left);
    await H.shot('after-x');
    // C1
    check('a classic talk opens again', await openTalk(H), null);
    const pillShown = await H.page.evaluate(() => { const p = document.getElementById('pl-return'); return !!p && !p.classList.contains('hidden'); });
    check('C1: with the talk open, Back to the day is on screen', pillShown, null);
    await H.shot('talk-pill');
    if (pillShown) { await H.tap('#pl-return', 'Back to the day'); await H.page.waitForTimeout(800); }
    const back = await H.page.evaluate(() => ({ playloop: document.body.classList.contains('playloop'), fire: !!document.querySelector('.pl-fire, .pl'), chat: !!document.querySelector('#dlg-end'), page: document.documentElement.scrollHeight, inner: innerHeight }));
    check('C1: Back to the day closes the talk and the play loop is back', back.playloop && back.fire && !back.chat, back);
    await H.shot('back-to-day');
  } catch (e) { check('ran to its end', false, e.message); try { await H.shot('FAILED'); } catch (e2) { console.warn(e2.message); } }
  const t = await H.page.evaluate(() => ({ n: (window.fieldTouches || []).length, trusted: (window.fieldTouches || []).every(x => x.trusted) })).catch(() => ({ n: 0, trusted: false }));
  check('every press was a trusted touch', t.trusted && t.n > 0, t);
  check('no page errors', H.errors.length === 0, H.errors.slice(0, 3));
  fs.writeFileSync(path.join(OUT, `report-faults-${HEIGHT}.json`), JSON.stringify({ checks, log: H.log, prepared: H.prepared }, null, 1));
  const fails = checks.filter(c => !c.ok).length; console.log(`classic-faults ${HEIGHT}: ${checks.length - fails} passed, ${fails} failed`);
  await H.close(); await browser.close(); srv.close();
})();
