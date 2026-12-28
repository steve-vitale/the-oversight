#!/usr/bin/env node
// relay-lean-browser.js: the relay's leaning on Haven's relay row, read on
// the phone by trusted touch at 390x736 and 390x844 (lead 2026-12-28: no
// counts; relay-dialogue.js relayLeanLabel says the band by name, and
// scripts/test-table-no-counts.js proves it in node).
// PREPARED, labelled: day 40, the regional game live, the bearer holds the
// relay office, the leaning pinned a little tender, at Haven's fire at dusk.
// The press after that is a touch: the fire's relay line.
//   PLAYWRIGHT=<package> [CHROME=<exe>] node scripts/relay-lean-browser.js [--out <dir>]
'use strict';
const os = require('os'), path = require('path');
const P = require('./lib/phone-touch');
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i >= 0 ? process.argv[i + 1] : d; };

(async () => {
  const run = await P.open({ out: path.resolve(arg('out', path.join(os.tmpdir(), 'relay-lean-browser'))), seed: 7 });
  for (const h of [844, 736]) {
    await run.session(h, 'relay', async H => {
      await H.newRun(() => {
        const G = Scattering.Game, s = G.state.scholar, h0 = G.favorHomePoint();
        G.map.px = h0.x; G.map.py = h0.y; s.insideHaven = true; G.dayPart = 0; s.kcal = 1500;
      });
      H.check('the relay office is the bearer\'s, leaning a little tender', await H.prepare('day 40, regional game live, the bearer holds the relay office, the leaning pinned at +15', () => {
        const G = Scattering.Game, s = G.state.scholar;
        s.day = 40; G.state.systemArrived = true; G.state.networkLive = true;
        G.state.switchboard = { holderId: G.villagerId, bearerHeld: true, routed: 0, delayed: 0, edited: 0 };
        G.relayLean = () => 15;
        return /drifting tender/.test(G.relayLeanLabel());
      }));
      await H.prepare('dusk at the fire', () => { Scattering.Game.dayPart = 2; Scattering.ui.rerender(); window.scrollTo(0, 0); });
      await H.redraw();
      await H.tap('[data-pl-line="relay"]');
      H.check('the fire\'s relay line opens on the probe row', await H.has('[data-plh-gather="relay:probe"]'));
      const row = await H.text('[data-plh-gather="relay:probe"]') || '';
      H.check('the relay row reads the leaning in words, no number', /Leaning: between, drifting tender/.test(row) && !/\d/.test(row), row);
      await H.page.evaluate(() => { const e = document.querySelector('[data-plh-gather="relay:probe"]'); if (e) e.scrollIntoView({ block: 'center' }); });
      await H.page.waitForFunction(() => !document.querySelector('[data-anim]'), null, { timeout: 15000 }).catch(() => H.check('the overlays cleared before the shot', false));
      await H.page.waitForTimeout(400); await H.shot('row');
    });
  }
  await run.close('relay-lean-browser');
})().catch(e => { console.error(e); process.exit(1); });
