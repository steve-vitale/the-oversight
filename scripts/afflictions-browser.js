#!/usr/bin/env node
// afflictions-browser.js: the classic affliction panel's care in the play
// loop's pack, by trusted touch at 390x844 and 390x736 (lane fights
// 2026-12-28). PREPARED: a new run, the bearer sick (gutrot) with a tick
// attached, saved and Continued. Opened from the ••• menu, the pack shows an
// Unwell line; it opens the folk remedies and the tick; tapped, Remove the
// tick takes it off, and Rest up runs.
//   PLAYWRIGHT=<package> [CHROME=<exe>] node scripts/afflictions-browser.js [--out <dir>]
'use strict';
const os = require('os'), path = require('path');
const P = require('./lib/phone-touch');
const arg = (n, d) => { const i = process.argv.indexOf('--' + n); return i >= 0 ? process.argv[i + 1] : d; };
const OUT = path.resolve(arg('out', path.join(os.tmpdir(), 'afflictions-browser')));

(async () => {
  const run = await P.open({ out: OUT, seed: 4242 });
  for (const h of [844, 736]) {
    await run.session(h, 'unwell', async H => {
      await H.newRun(() => {
        const G = Scattering.Game;
        G.applyStatus('scholar', 'gutrot', { force: true, chance: 1 });
        G.applyStatus('scholar', 'tick_attached', { force: true, chance: 1 });
      });
      await H.tap('[data-pl="menu"]');
      await H.tap('[data-pl-menu="pack"]');
      H.check('the pack shows an Unwell line', await H.has('[data-pk-line="unwell"]'));
      await H.tap('[data-pk-line="unwell"]');
      H.check('it opens the folk remedies and the tick', await H.has('[data-pk-aff="folk:rest"]') && await H.has('[data-pk-aff="removetick"]'));
      await H.shot('unwell-open');
      // The pack is a management list opened on purpose: it may scroll, but
      // the way back stays on screen.
      H.check('Back to the day stays on screen', await H.page.evaluate(() => { const b = document.querySelector('[data-pk="close"]'); const r = b && b.getBoundingClientRect(); return !!r && r.bottom <= innerHeight && r.top >= 0; }));
      await H.tap('[data-pk-aff="removetick"]');
      H.check('tapped, the tick is off', await H.page.evaluate(() => !Scattering.Game.hasStatus('scholar', 'tick_attached')));
      await H.tap('[data-pk-aff="folk:rest"]');
      const said = await H.text('.pf-said');
      H.check('Rest up runs and says what it did', !!said && said.length > 3, said);
      await H.shot('rested');
    });
  }
  await run.close('afflictions-browser');
})().catch(e => { console.error(e); process.exit(1); });
