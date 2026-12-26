'use strict';
// The System's favour says how long it waits (w12 2026-12-26, silence is an answer): the
// player knows the wait before it costs them, in the words the closing rule
// uses (villageAgency.js fireWaitSays), and the card is whole on the phone.
// PREPARED: the evening at Haven with the System's favour come due today,
// not yet heard, the only ask tonight.
const { SCENES } = require('../screen-truth-check');
SCENES['k-favor-wait'] = async (P, ok) => {
  await P.tap('[data-pl="stay"]'); await P.sheets();
  await P.page.waitForSelector('.pl-evening', { timeout: 8000 }).catch(() => {});
  ok('the evening at Haven is up', await P.has('.pl-evening'));
  await P.prep((G) => {
    G.state.pendingSystemFavor = { day: (G.state.scholar || {}).day || 0, demandKcal: 1500, waitsForAnswer: true };
    G.havenAsks = ((orig) => () => (orig.call(G) || []).filter(a => a.kind === 'favor'))(G.havenAsks);
  });
  await P.page.waitForSelector('[data-pl-line="ask:favor"]', { timeout: 6000 }).catch(() => {});
  if (await P.has('[data-pl-line="ask:favor"]')) await P.tap('[data-pl-line="ask:favor"]');
  await P.page.waitForSelector('[data-ask="favor"]', { timeout: 6000 }).catch(() => {});
  const card = await P.page.evaluate(() => {
    const c = document.querySelector('[data-ask="favor"]');
    if (!c) return null;
    const r = c.getBoundingClientRect();
    const bs = [...c.querySelectorAll('button')].filter(b => b.getClientRects().length && !b.disabled);
    return { text: c.textContent, top: r.top, bottom: r.bottom, vh: innerHeight, buttons: bs.map(b => b.textContent.trim()), inView: bs.map(b => { const q = b.getBoundingClientRect(); return q.top >= 0 && q.bottom <= innerHeight; }) };
  });
  ok('the favour is on the evening card', !!card);
  const t = (card && card.text) || '';
  ok('the card says how long it will wait', t.indexOf("It'll wait two days for an answer.") >= 0, t);
  ok('pay and refuse are both there', !!card && card.buttons.includes('Pay it') && card.buttons.some(b => /Refuse/.test(b)), card && card.buttons);
  ok('the card and its choices fit the screen without scrolling', !!card && card.top >= 0 && card.bottom <= card.vh && card.inView.every(Boolean), card && { top: card.top, bottom: card.bottom, vh: card.vh });
  await P.shot('k-favor-wait');
};
