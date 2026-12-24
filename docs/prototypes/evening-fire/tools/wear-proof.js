// node wear-proof.js <root> <outDir> <h> <save>: Wear on an accessory in the
// play loop's pack, by trusted touch, is saved: the committed save bytes hold
// it worn before any unload, and after a reload and Continue it is still worn.
// PREPARED (labelled): a Phase Shawl (an accessory) put in the pack, and every
// accessory place emptied, after the save is loaded and before the pack opens;
// that preparation is in memory only, so the bytes can only hold it worn if
// the Wear press saved them.
'use strict';
const path = require('path'), fs = require('fs');
process.argv[2] = path.resolve(process.argv[2]);
const T = require('./today.js');
const OUT = path.resolve(process.argv[3]), HEIGHT = Number(process.argv[4]), SAVE = process.argv[5];
const { chromium } = require(process.env.PLAYWRIGHT);
const checks = [];
const check = (name, ok, info) => { checks.push({ height: HEIGHT, name, ok: !!ok, info: ok ? undefined : info }); console.log(`${ok ? 'ok  ' : 'FAIL'} ${HEIGHT} ${name}${ok ? '' : ' ' + JSON.stringify(info).slice(0, 400)}`); };
const ACC = ['acc1', 'acc2', 'acc3', 'acc4'];
(async () => {
  const srv = await T.serve(); const base = 'http://127.0.0.1:' + srv.address().port + '/';
  const browser = await chromium.launch({ headless: true, executablePath: process.env.CHROMIUM });
  fs.mkdirSync(OUT, { recursive: true });
  const H = await T.driver(browser, base, HEIGHT, OUT, 'wear-acc');
  try {
    await T.loadSave(H, path.resolve(SAVE)); await T.toEvening(H);
    const key = await H.page.evaluate((acc) => {
      const G = Scattering.Game, s = G.state.scholar;
      s.equipped = s.equipped || {}; for (const k of acc) delete s.equipped[k];
      s.inventory.push({ id: 'phase_shawl', itemId: 'phase_shawl', name: 'Phase Shawl', units: 1, kg: 0.2 });
      return G.state.runKey || Scattering.state.saveKey(G.state);
    }, ACC);
    H.prepared.push('PREPARED in memory: a Phase Shawl put in the pack and the four accessory places emptied');
    const worn = (raw) => { try { const st = JSON.parse(raw); return ACC.some(k => ((st.scholar.equipped || {})[k] || {}).itemId === 'phase_shawl'); } catch (e) { return null; } };
    const bytes0 = await H.page.evaluate(k => localStorage.getItem(k), key);
    check('before the press, the committed save does not hold the shawl worn', worn(bytes0) === false, { key, len: bytes0 && bytes0.length });
    await H.tap('[data-pl="menu"]', 'open the menu');
    await H.tap('[data-pl-menu="pack"]', 'Pack');
    await H.swipeTo('[data-pk-line="gear"]'); await H.tap('[data-pk-line="gear"]', 'Gear');
    const idx = await H.page.evaluate(() => Scattering.Game.state.scholar.inventory.findIndex(i => i.id === 'phase_shawl'));
    await H.swipeTo(`[data-pk-item="${idx}"]`); await H.tap(`[data-pk-item="${idx}"]`, 'Phase Shawl');
    await H.swipeTo('[data-pk-v="wearacc"]'); await H.tap('[data-pk-v="wearacc"]', 'Wear');
    await H.shot('after-wear');
    const said = await H.page.evaluate(() => (document.querySelector('.pf-said') || {}).innerText || '');
    check('the press says it is worn, where pressed', /wear|put on|worn/i.test(said), said);
    const bytes1 = await H.page.evaluate(k => localStorage.getItem(k), key);
    check('the committed save bytes hold it worn before any unload', worn(bytes1) === true, { len: bytes1 && bytes1.length });
    await H.page.reload(); await H.page.waitForFunction(() => document.querySelector('[data-load]'), null, { timeout: 60000 });
    await H.tap('button[data-load="' + key + '"]', 'Continue'); await H.page.waitForTimeout(1500);
    const after = await H.page.evaluate((acc) => { const e = Scattering.Game.state.scholar.equipped || {}; return acc.map(k => (e[k] || {}).itemId || null); }, ACC);
    check('after a reload and Continue, the shawl is still worn', after.indexOf('phase_shawl') >= 0, after);
    check('no page errors', H.errors.length === 0, H.errors);
  } catch (e) { check('the flow completed', false, String(e && e.message || e)); }
  fs.writeFileSync(path.join(OUT, `wear-${HEIGHT}.json`), JSON.stringify({ checks, log: H.log, prepared: H.prepared, taps: H.taps, swipes: H.swipes }, null, 1));
  await H.close(); await browser.close(); srv.close();
  const bad = checks.filter(c => !c.ok).length;
  console.log(`wear-proof ${HEIGHT}: ${checks.length - bad}/${checks.length}`);
  process.exit(bad ? 1 : 0);
})();
