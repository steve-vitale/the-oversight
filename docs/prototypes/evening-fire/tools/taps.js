// node taps.js <root> <outDir> <h> <save> : today's typical evening (real game) and the mock's, by trusted touch, at one height
'use strict';
const path = require('path'), fs = require('fs'); const { chromium } = require(process.env.PLAYWRIGHT); const T = require('./today.js');
const [ROOT, OUT, HS, SAVE] = process.argv.slice(2); const height = Number(HS);
(async () => {
  const srv = await T.serve(path.resolve(ROOT)); const base = 'http://127.0.0.1:' + srv.address().port + '/';
  const browser = await chromium.launch({ headless: true, executablePath: process.env.CHROMIUM });
  fs.mkdirSync(path.join(OUT, 'shots'), { recursive: true });
  const rep = {};
  { const H = await T.driver(browser, base, height, path.join(OUT, 'shots'), 'today-tasks-' + (process.env.EV || 'late') + '-' + (process.env.TODAY_MODE || 'asis'));
    try { await T.loadSave(H, SAVE); await T.toEvening(H); await T.carryOn(H); const setup = H.taps; H.taps = 0; H.log.push({ setupTaps: setup }); await H.shot('evening'); rep.today = { tasks: await require('./tasks-today.js').run(H) }; }
    catch (e) { rep.today = { failed: e.message }; await H.shot('FAILED'); }
    Object.assign(rep.today, { taps: H.taps, swipes: H.swipes, log: H.log, prepared: H.prepared, errors: H.errors }); await H.close(); }
  { const H = await T.driver(browser, 'file:///' + path.join(__dirname, '..', 'index.html').replace(/\\/g, '/') + '#' + (process.env.EV || 'late'), height, path.join(OUT, 'shots'), 'mock-tasks-' + (process.env.EV || 'late'));
    try { await H.page.waitForTimeout(400); await H.shot('evening'); rep.mock = { tasks: await require('./tasks-mock.js').run(H) }; }
    catch (e) { rep.mock = { failed: e.message }; await H.shot('FAILED'); }
    Object.assign(rep.mock, { taps: H.taps, swipes: H.swipes, log: H.log, errors: H.errors }); await H.close(); }
  fs.writeFileSync(path.join(OUT, `taps-${process.env.EV || 'late'}-${process.env.TODAY_MODE || 'asis'}-${height}.json`), JSON.stringify(rep, null, 1));
  for (const k of ['today', 'mock']) console.log(height, k, rep[k].failed || '', 'taps', rep[k].taps, 'swipes', rep[k].swipes, JSON.stringify(rep[k].tasks || {}));
  await browser.close(); srv.close();
})();
