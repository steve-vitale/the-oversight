'use strict';
// A pods intrusion on the phone (lead 2026-12-24: "give it a card in the play
// loop, as with the trial"). PREPARED: day 20, food on the shelf, and the
// famine intrusion fired (podIntrude, as the dawn roll does). The rest is real
// taps: the card on the screen, its cost on the button, Defend the pods.
const { SCENES } = require('../screen-truth-check');
const card = (P) => P.page.evaluate(() => [...document.querySelectorAll('[data-pl-contest]')].filter(b => b.getClientRects().length).map(b => b.textContent.replace(/\s+/g, ' ').trim()));
SCENES['pods-card'] = async (P, ok) => {
  await P.prep((G) => { G.state.scholar.day = Math.max(20, G.state.scholar.day); if (G.stockPantry) G.stockPantry(6000, 'test'); G.state.challengeQueue = []; G.podIntrude('famine'); G.challengePumpSettled ? G.challengePumpSettled('test') : G.challengePump(); });
  const btns = await card(P);
  ok('the card asks: Defend the pods (its food on the button) or Let the question hang', btns.length === 2 && /^Defend the pods.*up to 2,000 kcal from the pantry/.test(btns[0]) && /^Let the question hang.*mourners remember/.test(btns[1]), btns);
  ok('the whole card fits the phone screen', await P.page.evaluate(() => [...document.querySelectorAll('[data-pl-contest]')].every(b => { const r = b.getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight; })));
  await P.shot('pods-card');
  const k0 = await P.page.evaluate(() => Scattering.Game.pantryKcal());
  await P.tap('[data-pl-contest="0"]'); await P.sheets();
  const after = await P.page.evaluate(() => ({ k: Scattering.Game.pantryKcal(), card: !!document.querySelector('[data-pl-contest]'), pending: !!((Scattering.Game.state.village.pods || {}).pending) }));
  ok('defended: 2,000 kcal off the shelf, the card gone, the intrusion answered', Math.abs(k0 - after.k - 2000) <= 1 && !after.card && !after.pending, { k0, after });
  await P.shot('pods-defended');
};
