'use strict';
// The join card's food line (the lead's joining c, 2026-12-25): a no reads as
// advice, with the reserve Haven's people would want in the same nights as the
// evening header, and Accept stays plainly on the card.
const { SCENES } = require('../screen-truth-check');
SCENES['k-join-card'] = async (P, ok) => {
  await P.tap('[data-pl="stay"]'); await P.sheets();
  await P.page.waitForSelector('.pl-evening', { timeout: 8000 }).catch(() => {});
  ok('the evening at Haven is up', await P.has('.pl-evening'));
  // PREPARED: a measured draw of 9,000 kcal a day beyond what Haven's people
  // bring in, 60,000 kcal in the stores, no hard season, and one request to
  // join waiting (a farmer of 30 from a neighbour), the only ask tonight.
  const st = await P.prep((G) => {
    const v = G.state.village;
    v.burnHistory = [9000, 9000, 9000];
    v.pantry = [{ id: 'grain', name: 'Grain', kcalEach: 60000, units: 1, foodState: 'preserved' }];
    G.hardSeasonAhead = () => false;
    G.workFoodOn = () => true; G.foodLately = () => 0;
    const m = G.mshipState();
    m.applications = [{ id: 'mig_tst', faceId: null, name: 'Tamsin Reed', age: 30, formerOccupation: 'farmer', reputation: 'unknown', fromVillageName: 'Larkfield', reason: 'The stores at Larkfield are down to the last of it.', cause: 'shortage' }];
    G.havenAsks = ((orig) => () => (orig.call(G) || []).filter(a => a.kind === 'app'))(G.havenAsks);
    const fs = G.foodSupports(1, [m.applications[0]]);
    return { header: G.pantryDaysEstimate(), held: fs.nightsShown, want: fs.reserveShown, ok: fs.ok };
  });
  // The request waits as a line at the fire; the player opens it.
  await P.page.waitForSelector('[data-pl-line="ask:app:mig_tst"]', { timeout: 6000 }).catch(() => {});
  if (await P.has('[data-pl-line="ask:app:mig_tst"]')) await P.tap('[data-pl-line="ask:app:mig_tst"]');
  await P.page.waitForSelector('[data-ask="app:mig_tst"]', { timeout: 6000 }).catch(() => {});
  const card = await P.page.evaluate(() => { const c = document.querySelector('[data-ask="app:mig_tst"]'); return c ? { text: c.textContent, buttons: [...c.querySelectorAll('button')].filter(b => b.getClientRects().length && !b.disabled).map(b => b.textContent.trim()) } : null; });
  ok('the request to join is on the evening card', !!card, st);
  const t = (card && card.text) || '';
  ok('a no reads as advice with the reserve in header nights, beside what the stores hold', st.ok === false && new RegExp('would want ' + st.want + ' nights put by before taking anyone in; the stores hold ' + st.held + ' nights with them in').test(t) && !/cannot|can't/.test(t), { t, st });
  ok('the card\'s nights are the header\'s count with the newcomer added (header ' + st.header + ', card ' + st.held + ')', st.header === Math.floor(60000 / 9000) && st.held === Math.floor(60000 / 11000) && st.held <= st.header, st);
  ok('Accept is plainly there, pressable', !!card && card.buttons.includes('Accept'), card && card.buttons);
  await P.shot('k-join-card');
};
