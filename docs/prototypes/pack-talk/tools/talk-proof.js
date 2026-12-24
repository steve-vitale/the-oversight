// node talk-proof.js <root> <outDir> <h> <save...>: the talk card at the evening fire by trusted touch on real saves.
// Haven's people, a person, Talk; their name opens their card with Back to talking; What was said shows the whole talk
// in its own scroll and Now returns; a reply goes through the engine; the page fits throughout; End it. Shots and
// report-talk-<h>.json to outDir only.
'use strict';
const path = require('path'), fs = require('fs');
process.argv[2] = path.resolve(process.argv[2]);
const T = require('../../evening-fire/tools/today.js');
const OUT = path.resolve(process.argv[3]), HEIGHT = Number(process.argv[4]), SAVES = process.argv.slice(5);
const { chromium } = require(process.env.PLAYWRIGHT);
const checks = [];
const check = (scene, name, ok, info) => { checks.push({ height: HEIGHT, scene, name, ok: !!ok, info: ok ? undefined : info }); console.log(`${ok ? 'ok  ' : 'FAIL'} ${HEIGHT} ${scene}: ${name}${ok ? '' : ' ' + JSON.stringify(info).slice(0, 400)}`); };
const fits = H => H.page.evaluate(() => document.documentElement.scrollHeight <= innerHeight);
(async () => {
  const srv = await T.serve(); const base = 'http://127.0.0.1:' + srv.address().port + '/';
  const browser = await chromium.launch({ headless: true, executablePath: process.env.CHROMIUM });
  fs.mkdirSync(OUT, { recursive: true });
  for (const sv of SAVES) {
    const scene = 'talk-' + path.basename(sv, '.json').replace(/^save-/, '');
    const H = await T.driver(browser, base, HEIGHT, OUT, scene);
    try {
      await T.loadSave(H, path.resolve(sv)); await T.toEvening(H); await T.carryOn(H);
      await H.swipeTo('[data-pl-line="people"]'); await H.tap('[data-pl-line="people"]', "Haven's people");
      const vid = await H.page.evaluate(() => { const b = document.querySelector('[data-plh-person]'); return b && b.dataset.plhPerson; });
      await H.swipeTo(`[data-plh-person="${vid}"]`); await H.tap(`[data-plh-person="${vid}"]`, 'a person');
      await H.swipeTo('[data-plh-do="talk"]'); await H.tap('[data-plh-do="talk"]', 'Talk');
      check(scene, 'the talk card opens at the fire', await H.has('.pl-talk'), null);
      await H.shot('card');
      await H.swipeTo('[data-plh="talk-person"]'); await H.tap('[data-plh="talk-person"]', 'their name');
      check(scene, 'their name opens their card, with Back to talking', await H.has('.pl-person') && await H.has('[data-plh="talk-back"]'), null);
      check(scene, 'their card: the page fits', await fits(H), null);
      await H.shot('person');
      await H.swipeTo('[data-plh="talk-back"]'); await H.tap('[data-plh="talk-back"]', 'Back to talking');
      check(scene, 'Back to talking returns to the same talk', await H.has('.pl-talk'), null);
      const n0 = await H.page.evaluate((v) => (Scattering.Game.havenTalkState(v).said || []).length, vid);
      if (await H.has('[data-plh-reply]')) { await H.swipeTo('[data-plh-reply]'); await H.tap('[data-plh-reply]', 'a reply'); }
      if (await H.has('.pl-talk')) {
        await H.swipeTo('[data-plh="talk-hist"]'); await H.tap('[data-plh="talk-hist"]', 'What was said');
        const h = await H.page.evaluate((v) => { const b = document.querySelector('.pl-talk-said'); const said = (Scattering.Game.havenTalkState(v).said || []).length; return b ? { lines: b.querySelectorAll('p').length, said, scrolls: getComputedStyle(b).overflowY } : null; }, vid);
        check(scene, 'What was said shows every line said so far, in its own scroll', h && h.lines === h.said && h.said >= n0 && /auto|scroll/.test(h.scrolls), h);
        check(scene, 'What was said: the page fits', await fits(H), null);
        await H.shot('said');
        await H.swipeTo('[data-plh="talk-hist"]'); await H.tap('[data-plh="talk-hist"]', 'Now');
        await H.swipeTo('[data-plh="talk-end"]'); await H.tap('[data-plh="talk-end"]', 'End it');
      }
      check(scene, 'End it: the talk is over (engine)', await H.page.evaluate((v) => !Scattering.Game.havenTalkState(v).active, vid), null);
    } catch (e) { check(scene, 'ran to its end', false, e.message); try { await H.shot('FAILED'); } catch (e2) { console.warn(e2.message); } }
    const t = await H.page.evaluate(() => ({ n: (window.fieldTouches || []).length, trusted: (window.fieldTouches || []).every(x => x.trusted) })).catch(() => ({ n: 0, trusted: false }));
    check(scene, 'every press was a trusted touch', t.trusted && t.n > 0, t);
    check(scene, 'no page errors', H.errors.length === 0, H.errors.slice(0, 3));
    await H.close();
  }
  const fails = checks.filter(c => !c.ok).length;
  fs.writeFileSync(path.join(OUT, `report-talk-${HEIGHT}.json`), JSON.stringify({ checks }, null, 1));
  console.log(`talk-proof ${HEIGHT}: ${checks.length - fails} passed, ${fails} failed`);
  await browser.close(); srv.close();
})();
