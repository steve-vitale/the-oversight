#!/usr/bin/env node
// knowing-browser.js: the knowing lane's play-loop gaps pressed on a phone
// page with trusted touch (goal lane "knowing", 2026-12-28). One scene per
// gap; what is set up by script is labelled "prepared" in the trace, every
// press is real.
//
//   PLAYWRIGHT=<pkg> [CHROME=<exe>] node scripts/knowing-browser.js [--out dir] [--scene name] [--heights 736,844] [--seed n]
'use strict';
const os = require('os'), path = require('path');
const P = require('./lib/phone-touch');
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i >= 0 ? process.argv[i + 1] : d; };
const HEIGHTS = String(arg('heights', '736,844')).split(',').map(Number);
const only = arg('scene', '');

const SCENES = {
  // C3: what you notice at a place (perceive.js), in the lesson's line.
  async noticed(H) {
    await H.newRun();
    await H.tap('[data-pl="setout"]');
    await H.sheets();
    H.check('out at a place', await H.has('.pl-place'));
    await H.prepare('a tree beside the bearer, nobody else near', () => {
      const G = Scattering.Game, s = G.state.scholar;
      const grid = Array.from({ length: 9 }, () => Array(9).fill('grass'));
      grid[3][3] = 'bigtree';
      G.genDetail = () => grid;
      s.mx = 4; s.my = 4; s.animal = null; G.state.village.positions = {};
    });
    await H.redraw();
    const q = await H.text('.pl-taught') || '';
    H.check('the place says what you notice', /A mature /.test(q), q);
    await H.fits('the place'); await H.shot('place');
  },
  // C12: who you are now, after a death (villager-roster.js wake card).
  async wake(H) {
    await H.newRun();
    await H.prepare('the bearer dies (playerDeath)', () => { Scattering.Game.playerDeath('a test fall'); });
    await H.redraw();
    H.check('the death is told first', await H.has('[data-pl="fallen"]'));
    await H.shot('fallen');
    await H.tap('[data-pl="fallen"]');
    const t = await H.text('.pl-wake') || '';
    H.check('carrying on shows who you are now', /Who you are now/.test(t) && /Gone with/.test(t), t);
    const clip = await H.page.evaluate(() => { const b = document.querySelector('.pl-wake .pl-body'); return b ? { scroll: b.scrollHeight, client: b.clientHeight } : null; });
    H.check('the whole card is read without scrolling it', clip && clip.scroll <= clip.client + 1, clip);
    await H.fits('who you are now'); await H.page.waitForTimeout(2500); await H.shot('wake');
    await H.tap('[data-pl="wake"]');
    H.check('"I am ... now" closes it for good', !(await H.has('.pl-wake')) && await H.page.evaluate(() => !Scattering.Game.pendingWakeCard()));
    await H.shot('after');
  },
};

(async () => {
  const run = await P.open({ out: arg('out', path.join(os.tmpdir(), 'knowing-browser')), seed: Number(arg('seed', '4242')) });
  for (const h of HEIGHTS) for (const k of Object.keys(SCENES)) if (!only || only.split(',').includes(k)) await run.session(h, k, SCENES[k]);
  await run.close('knowing-browser');
})().catch(e => { console.error(e); process.exit(1); });
