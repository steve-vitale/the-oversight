'use strict';
// Q and R (blind study 1): "losing 20,000 a day while the number goes up";
// a full cistern read "1d" for days, half rations only in the log. The
// stores panel gives both food figures and the water in litres, with the
// rations and why the cistern is not being dug.
const { SCENES } = require('../screen-truth-check');
SCENES['q-stores-figures'] = async (P, ok) => {
  await P.tap('[data-pl="stay"]'); await P.sheets();
  await P.page.waitForSelector('.pl-evening', { timeout: 8000 }).catch(() => {});
  ok('the evening at Haven is up', await P.has('.pl-evening'));
  // PREPARED: three measured days (Haven eats 20,431 a day beyond its
  // people's inflows; the pantry rose 48,400 to 72,500 with the bearer's
  // food), and the cistern low enough that the hall is on half rations.
  const st = await P.prep((G) => {
    const v = G.state.village;
    v.burnHistory = [20431]; v.pantryHist = [48400, 62300, 72500];
    v.water = { clean: 3, dirty: 0 }; v.waterRationed = true;
    return { trend: G.pantryTrendText(), water: G.havenWaterRead().text };
  });
  await P.tap('[data-pl-line="stores"]');
  const shown = await P.page.evaluate(() => [...document.querySelectorAll('.pl-trend')].map(p => p.textContent));
  ok('both food figures are on the stores panel', shown.some(t => /eats about 20,000 kcal a day more than its people bring in; with what you bring, the pantry went up about 12,000 kcal a day over 2 days/.test(t)), shown);
  ok('the water is in litres, under a day said so, with half rations', shown.some(t => /^Water: 3 of \d+ L, under a day at 2 L a head\. Half rations/.test(t)), { shown, st });
  await P.page.evaluate(() => { const p = document.querySelector('.pl-trend'); if (p) p.scrollIntoView({ block: 'center' }); });
  await P.shot('q-stores-figures');
};
