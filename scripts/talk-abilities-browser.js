#!/usr/bin/env node
// talk-abilities-browser.js: a character's social abilities in the play
// loop's talk, by trusted touch at 390x844 and 390x736 (lane fights, C15).
// PREPARED, labelled: a new run at Haven's fire at first light; the bearer
// holds Fear Aura and Intimidating Presence (their social actions: Menace,
// End It Before It Starts) and the first person at the fire trusts them.
// Checked: Stay, the fire's people, their card, Talk, then the replies (paged
// as the talk pages them) hold Menace; tapped, the game says it and the
// food is paid; the card fits one phone screen.
//   PLAYWRIGHT=<package> [CHROME=<exe>] node scripts/talk-abilities-browser.js [--out <dir>]
'use strict';
const os = require('os'), path = require('path');
const P = require('./lib/phone-touch');
const arg = (n, d) => { const i = process.argv.indexOf('--' + n); return i >= 0 ? process.argv[i + 1] : d; };
const OUT = path.resolve(arg('out', path.join(os.tmpdir(), 'talk-abilities-browser')));

(async () => {
  const run = await P.open({ out: OUT, seed: 4242 });
  for (const h of [844, 736]) {
    await run.session(h, 'talk', async H => {
      await H.newRun(() => {
        const G = Scattering.Game, s = G.state.scholar, hp = G.favorHomePoint();
        G.map.px = hp.x; G.map.py = hp.y; s.insideHaven = true; G.dayPart = 0; s.kcal = 2500;
      });
      const vid = await H.prepare('the bearer holds Fear Aura and Intimidating Presence; the first at the fire trusts them', () => {
        const G = Scattering.Game, s = G.state.scholar, v = G.state.village, id = G.havenPeople()[0].vid;
        s.abilities = (s.abilities || []).concat(['fear_aura', 'intimidating_presence']);
        v.trust = v.trust || {}; v.trust[id] = 60;
        return id;
      });
      await H.tap('[data-pl="stay"]'); await H.sheets();
      for (let i = 0; i < 8 && await H.has('[data-plh-later]'); i++) await H.tap('[data-plh-later]');
      await H.tap('[data-pl-line="people"]');
      await H.tap(`[data-plh-person="${vid}"]`);
      await H.tap('[data-plh-do="talk"]');
      const want = '[data-plh-reply="ability:fear_aura.menace"]';
      for (let i = 0; i < 6 && !(await H.has(want)) && await H.has('[data-plh="reply-page"]'); i++) await H.tap('[data-plh="reply-page"]');
      H.check('the talk offers Menace among the replies', await H.has(want), await H.text('.pl'));
      await H.fits('the talk with the ability');
      await H.shot('offered');
      const kc0 = await H.page.evaluate(() => Scattering.Game.state.scholar.kcal);
      await H.tap(want);
      const after = await H.page.evaluate(() => ({ kcal: Scattering.Game.state.scholar.kcal, said: (Scattering.Game.log || []).slice(-6).map(e => String((e && e.text) || e)) }));
      H.check('tapped, the game says it and the food is paid', after.kcal < kc0 && after.said.some(t => /Menace/.test(t)), { kc0, after });
      await H.shot('pressed');
    });
  }
  await run.close('talk-abilities-browser');
})().catch(e => { console.error(e); process.exit(1); });
