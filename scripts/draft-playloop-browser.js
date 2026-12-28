#!/usr/bin/env node
// draft-playloop-browser.js: the level-up draft (tracks.js levelUpOffers,
// rerollOffers, banishOffer, keepAbilities; godpath.js abilityPaths on its
// cards) is played over the play loop, by trusted touch at 390x736 and
// 390x844 (docs/BROWSER-PLAYTESTING.md). The sheet is the shared one the
// play loop's own pending-sheet pump opens (app.js processPendingSheets after
// PlayLoop.render), the same the classic view opens.
//
// PREPARED (labelled in the trace): a new run through newGame/depart; track
// XP earned to the next level by the engine's gainTrackXP and the queued
// level-up pumped; food full. Then: the sheet is over a play-loop screen with
// its cards, Keep, Reroll and Banish; Reroll pressed by touch pays its food
// and deals three new cards; a card pressed by touch closes it to the day.
//
//   PLAYWRIGHT=<package> [CHROME=<exe>] node scripts/draft-playloop-browser.js [--out <dir>]
'use strict';
const os = require('os'), path = require('path');
const P = require('./lib/phone-touch.js');
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i >= 0 ? process.argv[i + 1] : d; };
(async () => {
  const run = await P.open({ out: path.resolve(arg('out', path.join(os.tmpdir(), 'draft-playloop-browser'))), seed: 4242 });
  for (const h of [736, 844]) await run.session(h, 'draft', async H => {
    await H.newRun();
    const pre = await H.prepare('track XP earned to the next level (gainTrackXP field), food full; the engine queues the level-up', () => {
      const G = Scattering.Game, s = G.state.scholar; s.kcal = 2400; G.state.systemArrived = true;
      const th = G.trackThresholds('player'); const t = G.playerTracks().field || { xp: 0 };
      G.gainTrackXP('player', 'field', (th[(t.level || 0)] || 100) - (t.xp || 0) + 1, 'test');
      if (G.pumpLevelUps) G.pumpLevelUps();
      return { level: G.isLevelUpSheet && G.isLevelUpSheet(), choices: (s.abilityChoices || []).map(c => c.id) };
    });
    H.check('setup: a level-up sheet is pending', pre.level === true && pre.choices.length > 0, pre);
    await H.redraw();
    const pl = await H.has('.pl');
    const btns = await H.page.evaluate(() => [...document.querySelectorAll('[data-sheetbtn]')].filter(b => b.offsetParent).map(b => b.innerText.trim()));
    H.check('the draft opens over the play loop: the cards, Keep, Reroll and Banish', pl && btns.some(t => /Keep what I have/.test(t)) && btns.some(t => /Reroll/.test(t)) && btns.some(t => /Banish/.test(t)), { pl, btns });
    await H.shot('draft');
    const kcal0 = await H.page.evaluate(() => Scattering.Game.state.scholar.kcal);
    const idx = btns.findIndex(t => /Reroll all three/.test(t));
    if (idx >= 0) {
      await H.page.evaluate(i => { const b = [...document.querySelectorAll('[data-sheetbtn]')].filter(x => x.offsetParent)[i]; b.setAttribute('data-test-reroll', '1'); }, idx);
      await H.tap('[data-test-reroll]');
      const after = await H.page.evaluate(() => ({ kcal: Scattering.Game.state.scholar.kcal, choices: (Scattering.Game.state.scholar.abilityChoices || []).map(c => c.id) }));
      H.check('Reroll by touch pays its food and deals a fresh three', after.kcal < kcal0 && after.choices.length > 0 && after.choices.every(id => !pre.choices.includes(id)), { kcal0, after, before: pre.choices });
      await H.shot('rerolled');
    } else H.check('Reroll all three is offered', false, btns);
    await H.tap('[data-sheetbtn]');
    const done = await H.page.evaluate(() => ({ pending: !!(Scattering.Game.state.scholar.abilityChoices || []).length, pl: !!document.querySelector('.pl') }));
    H.check('a card picked by touch closes the draft back to the day', !done.pending && done.pl, done);
  });
  await run.close('draft-browser');
})();
