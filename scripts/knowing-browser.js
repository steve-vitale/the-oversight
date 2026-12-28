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
  // C12/C5: someone you share no words with, at Haven's fire.
  async nowords(H) {
    await H.newRun(() => {
      const G = Scattering.Game, s = G.state.scholar, h = G.favorHomePoint();
      G.map.px = h.x; G.map.py = h.y; s.insideHaven = true; G.dayPart = 0; s.kcal = 1500;
    });
    const vid = await H.prepare('the first person at the fire shares no words with you (commLevel)', () => {
      const G = Scattering.Game, id = G.havenPeople()[0].vid, real = G.commLevel;
      G.commLevel = function (v) { return v === id ? { level: 'none' } : real.apply(this, arguments); };
      return id;
    });
    await H.tap('[data-pl="stay"]'); await H.sheets();
    for (let i = 0; i < 8 && await H.has('[data-plh-later]'); i++) await H.tap('[data-plh-later]');
    await H.tap('[data-pl-line="people"]');
    await H.tap(`[data-plh-person="${vid}"]`);
    const card = await H.text('.pl') || '';
    H.check('their card offers a way without words', /Without words/.test(card), card);
    await H.fits('their card'); await H.shot('card');
    await H.tap('[data-plh-do="nowords"]');
    const opts = await H.text('.pl') || '';
    H.check('behind it: read them, a gesture, a drawing', /Read them/.test(opts) && /Gesture/.test(opts) && /Draw in the dirt/.test(opts), opts);
    await H.fits('the choices'); await H.shot('choices');
    await H.tap('[data-plh-do="gesture"]');
    H.check('Gesture opens the five', /Wave hello/.test(await H.text('.pl') || ''));
    await H.fits('the gestures'); await H.shot('gestures');
    await H.tap('[data-plh-do="gesture"][data-arg="friendly"]');
    const after = await H.text('.pl') || '';
    H.check('the wave is answered on the card', /wave/i.test(after), after);
    await H.shot('waved');
  },
};

(async () => {
  const run = await P.open({ out: arg('out', path.join(os.tmpdir(), 'knowing-browser')), seed: Number(arg('seed', '4242')) });
  for (const h of HEIGHTS) for (const k of Object.keys(SCENES)) if (!only || only.split(',').includes(k)) await run.session(h, k, SCENES[k]);
  await run.close('knowing-browser');
})().catch(e => { console.error(e); process.exit(1); });
