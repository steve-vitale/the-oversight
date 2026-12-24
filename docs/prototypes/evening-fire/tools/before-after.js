// node before-after.js <root> <outDir> <h> <prefix> <save...>: the evening as a root serves it, reached by touch, one shot each:
// a new run's first evening (PREPARED: genRoster/newGame/depart, saved, Continued by touch) and each save's evening.
'use strict';
const path = require('path'), fs = require('fs');
process.argv[2] = path.resolve(process.argv[2]);
const T = require('./today.js');
const OUT = path.resolve(process.argv[3]), HEIGHT = Number(process.argv[4]), PRE = process.argv[5], SAVES = process.argv.slice(6);
const { chromium } = require(process.env.PLAYWRIGHT);
(async () => {
  const srv = await T.serve(); const base = 'http://127.0.0.1:' + srv.address().port + '/';
  const browser = await chromium.launch({ headless: true, executablePath: process.env.CHROMIUM });
  fs.mkdirSync(OUT, { recursive: true });
  for (const sv of [null].concat(SAVES)) {
    const tag = sv ? path.basename(sv, '.json').replace(/^save-\d+-/, '') : 'd1';
    const H = await T.driver(browser, base, HEIGHT, OUT, PRE + '-' + tag);
    try {
      if (sv) await T.loadSave(H, path.resolve(sv));
      else {
        await H.page.waitForFunction(() => globalThis.Scattering && Scattering.Game && Scattering.Game.data && Scattering.Game.data.monsters, null, { timeout: 60000 });
        const key = await H.page.evaluate(() => { const G = Scattering.Game; localStorage.setItem('oversight.playloop', 'on'); G.genRoster('Columbus, Ohio'); G.newGame('Columbus, Ohio', null, G.generatedRoster[0].id); G.depart(); if (Scattering.state.save(G.state) !== true) throw Error('save'); return G.state.runKey; });
        await H.page.reload(); await H.page.waitForFunction(() => document.querySelector('[data-load]'), null, { timeout: 60000 });
        await H.tap('button[data-load="' + key + '"]', 'Continue'); await H.page.waitForTimeout(1500);
        for (let i = 0; i < 4 && await H.has('[data-sheetbtn]'); i++) await H.tap('[data-sheetbtn]', 'sheet');
      }
      await T.toEvening(H); await T.carryOn(H); await H.page.waitForTimeout(400);
      await H.shot('evening');
      console.log(PRE, tag, HEIGHT, 'ok errors', H.errors.length);
    } catch (e) { console.log(PRE, tag, HEIGHT, 'FAILED', e.message); try { await H.shot('FAILED'); } catch (e2) { console.warn(e2.message); } }
    await H.close();
  }
  await browser.close(); srv.close();
})();
