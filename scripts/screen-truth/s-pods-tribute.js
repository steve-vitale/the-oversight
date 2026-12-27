'use strict';
// The Table's food price for opening the pods says, before the press, what
// it takes and what it leaves Haven (lead 2026-12-24; foodStore.js
// havenTakeWords: the evening header's own nights). PREPARED: a championed
// run at the Table's finals on a light path, the shelf stocked; the demand
// is named through the engine. Then the play loop's Table screen is read.
const { SCENES } = require('../screen-truth-check');
SCENES['pods-tribute-row'] = async (P, ok) => {
  const want = await P.prep((G) => {
    G.state.village.pantry = []; G.stockPantry(30000, 'scene');
    G.podChampioned = () => true;
    Object.assign(G.tableState(), { path: 'beloved', branch: 'light', phase: 'finals' });
    G.tableFinals(); G.tableResolveFinal('final:poddemand');
    return { words: G.havenTakeWords(12000) };
  });
  await P.page.evaluate(() => Scattering.ui.rerender());
  await P.page.waitForSelector('.pl-table', { timeout: 8000 }).catch(() => {});
  const row = await P.page.evaluate(() => { const b = document.querySelector('[data-plh-table="demandprice:tribute"]'); if (!b) return null; const r = b.getBoundingClientRect(); return { text: b.textContent, bottom: r.bottom, inner: innerHeight }; });
  ok('the Table asks its price, and the food row is there', !!row, row);
  ok("the food row says the price: 12,000 kcal off Haven's shelf", !!row && /Pay in food: 12,000 kcal off Haven's shelf\./.test(row.text), row);
  ok('and what it leaves Haven, in the evening header\'s nights, before the press', !!row && row.text.indexOf(want.words) >= 0 && /this leaves|less than a night/.test(want.words), { row, want });
  ok('the row is on screen without scrolling', !!row && row.bottom <= row.inner, row);
  await P.shot('pods-tribute-row');
};
