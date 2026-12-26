'use strict';
// The petition card's food line (the lead 2026-12-24): what taking them in
// means for the stores, in the evening header's own nights, as advice; every
// choice the card had stays there and pressable.
const { SCENES } = require('../screen-truth-check');
SCENES['k-petition-card'] = async (P, ok) => {
  await P.tap('[data-pl="stay"]'); await P.sheets();
  await P.page.waitForSelector('.pl-evening', { timeout: 8000 }).catch(() => {});
  ok('the evening at Haven is up', await P.has('.pl-evening'));
  // PREPARED: a measured draw of 9,000 kcal a day beyond what Haven's people
  // bring in, 90,000 kcal in the stores, beds for everyone, and five
  // petitioners fleeing a famine at the fire, the only ask tonight.
  const st = await P.prep((G) => {
    const v = G.state.village;
    v.burnHistory = [9000, 9000, 9000];
    v.pantry = [{ id: 'grain', name: 'Grain', kcalEach: 90000, units: 1, foodState: 'preserved' }];
    G.havenRoom = () => 10;
    const ov = (G.state.otherVillages || []).find(o => o && o.id !== 'haven');
    G.state.pendingPetition = null;
    G.openPetition({ petitioners: ['Ana Bell', 'Cy Dunn', 'Edda Fox', 'Gil Hart', 'Ivo Jun'].map((name, i) => ({ name, age: 30 + i, temperament: 'steady', occupation: 'survivor' })), cause: 'famine-flight', originVillage: ov && ov.id, originName: (ov && ov.name) || 'the hills' });
    G.havenAsks = ((orig) => () => (orig.call(G) || []).filter(a => a.kind === 'pet'))(G.havenAsks);
    const burn = G.pantryNetBurn();
    return { header: G.pantryDaysEstimate(), now: Math.floor(90000 / burn), with5: G.havenNightsWithOneMore(5) };
  });
  // The petition waits as a line at the fire; the player opens it.
  await P.page.waitForSelector('[data-pl-line="ask:pet"]', { timeout: 6000 }).catch(() => {});
  ok('the petition waits as a line at the fire', await P.has('[data-pl-line="ask:pet"]'));
  await P.tap('[data-pl-line="ask:pet"]');
  await P.page.waitForSelector('[data-ask="pet"]', { timeout: 6000 }).catch(() => {});
  const card = await P.page.evaluate(() => {
    const c = document.querySelector('[data-ask="pet"]');
    if (!c) return null;
    const r = c.getBoundingClientRect();
    const bs = [...c.querySelectorAll('button')].filter(b => b.getClientRects().length && !b.disabled);
    return { text: c.textContent, top: r.top, bottom: r.bottom, vh: innerHeight, buttons: bs.map(b => b.textContent.trim()), inView: bs.map(b => { const q = b.getBoundingClientRect(); return q.top >= 0 && q.bottom <= innerHeight; }) };
  });
  ok('the petition is on the evening card', !!card, st);
  const t = (card && card.text) || '';
  ok('the card says the nights now and with all five in, a full day\'s food each', t.indexOf('The stores hold ' + st.now + ' nights as things stand, ' + st.with5 + ' nights with all 5 of them in, each eating a full day\'s food.') >= 0, { t, st });
  ok('the nights now are the evening header\'s (' + st.header + ')', st.header === st.now && st.with5 === Math.floor(90000 / 19000), st);
  ok('advice only: the moot and turning them away are both there, pressable', !!card && card.buttons.includes('Call a moot') && card.buttons.some(b => /Turn them away/.test(b)), card && card.buttons);
  ok('the card and its choices fit the screen without scrolling', !!card && card.top >= 0 && card.bottom <= card.vh && card.inView.every(Boolean), card && { top: card.top, bottom: card.bottom, vh: card.vh, inView: card.inView });
  await P.shot('k-petition-card');
};
