'use strict';
// A queued beat opens when the player's next press has settled (lead
// 2026-12-24, after a trial card sat queued through a whole day in two traced
// runs). The engine pumped the queue only after doAction and sleep; most
// play-loop presses call neither. Drawing the screen must not open it: render
// runs on resize, on a menu, on reload. PREPARED: the System's trial offer is
// queued in the middle of a day (evTrialOffer, deferred: no pump). Then real
// taps: the menu opened and closed (two draws, no press), then Stay at Haven.
const { SCENES } = require('../screen-truth-check');
// app.js saves every 30 seconds, and a save writes the lines said so far into the
// state and counts itself. On a slow run one fell between two looks and read as the
// drawing's doing (w15 2026-12-25). So each look saves first and leaves out the save's
// own count: a line said by a redraw is now in what is compared, too.
const look = (P) => P.page.evaluate(() => {
  const G = Scattering.Game; G.save(); const s = JSON.stringify(Object.assign({}, G.state, { saveSeq: 0 }));
  let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return { hash: h, q: (G.state.challengeQueue || []).length, beat: (G.state.activeContest || {}).beatId || null,
    card: [...document.querySelectorAll('[data-pl-contest]')].filter(b => b.getClientRects().length).length };
});
SCENES['beat-queued-opens'] = async (P, ok) => {
  await P.prep((G) => { G.state.challengeQueue = []; G.evTrialOffer({}); });
  const queued = await look(P);
  ok('prepared: the trial is queued, not open', queued.q === 1 && !queued.beat, queued);
  await P.tap('[data-pl="menu"]'); await P.tap('[data-pl="menu-x"]');
  await P.page.evaluate(() => { Scattering.ui.rerender(); Scattering.ui.rerender(); });
  await P.sheets();
  const drawn = await look(P);
  ok('drawing the screen again changes nothing: the card stays queued, the game state is the same', drawn.hash === queued.hash && drawn.q === 1 && !drawn.beat && drawn.card === 0, { queued, drawn });
  await P.tap('[data-pl="stay"]'); await P.sheets();
  const after = await look(P);
  ok('the next press opens the queued card once it has settled', after.q === 0 && after.beat === 'trial_offer' && after.card === 4, after);
  await P.shot('beat-queued-opens');
};
