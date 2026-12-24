'use strict';
// Evening's Stores row says the food count once (lead 2026-12-24, after
// "Food 1 night" beside "Food: 1 night"). When food runs shortest, the want
// says it (in the warning's colour, the part a narrow screen keeps) and the
// words drop it. PREPARED: the cistern and the woodpile set to last nine
// nights (havenStoresDays), and the shelf emptied or stocked. Real tap:
// Stay at Haven, where the row is.
const { SCENES } = require('../screen-truth-check');
const row = (P) => P.page.evaluate(() => { const b = document.querySelector('[data-pl-line="stores"]'); if (!b) return null; const r = b.getBoundingClientRect();
  return { words: (b.querySelector('i') || {}).textContent || '', want: (b.querySelector('em') || {}).textContent || '', text: b.textContent, inView: r.top >= 0 && r.bottom <= innerHeight }; });
SCENES['stores-food-once'] = async (P, ok) => {
  await P.tap('[data-pl="stay"]'); await P.sheets();
  await P.prep((G) => { G.havenStoresDays = () => ({ water: 9, wood: 9 }); G.state.village.pantry = []; G.state.village.pantryKcal = 0; });
  const short = await row(P);
  ok('food shortest: the want says it and the words do not repeat it', !!short && /^Food: /.test(short.want) && !/Food/.test(short.words) && (short.text.match(/Food/g) || []).length === 1 && short.inView, short);
  await P.shot('stores-food-short');
  await P.prep((G) => { if (G.stockPantry) G.stockPantry(400000, 'test'); G.havenStoresDays = () => ({ water: 0.5, wood: 9 }); });
  const plenty = await row(P);
  ok('control: water shortest, the words keep the food count', !!plenty && /^Food \d+ nights?/.test(plenty.words) && /^Water: /.test(plenty.want) && (plenty.text.match(/Food/g) || []).length === 1, plenty);
  await P.shot('stores-water-short');
};
