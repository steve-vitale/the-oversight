'use strict';
// An aid offer says how long they'll wait (w12 2026-12-26, the lead): the
// player knows the wait before it costs them, in the words the closing rule
// uses (villageAgency.js fireWaitSays), and the card is whole on the phone.
// PREPARED: the evening at Haven with one aid offer at the fire, opened
// today, the only ask tonight.
const { SCENES } = require('../screen-truth-check');
SCENES['k-aid-wait'] = async (P, ok) => {
  await P.tap('[data-pl="stay"]'); await P.sheets();
  await P.page.waitForSelector('.pl-evening', { timeout: 8000 }).catch(() => {});
  ok('the evening at Haven is up', await P.has('.pl-evening'));
  await P.prep((G) => {
    const ov = (G.state.otherVillages || []).find(o => o && o.id !== 'haven');
    G.state.pendingAidOffer = { villageId: ov && ov.id, kind: 'food', amount: 2200, face: 'Mara Quill', offerDay: (G.state.scholar || {}).day || 0, waitsAtFire: true };
    G.havenAsks = ((orig) => () => (orig.call(G) || []).filter(a => a.kind === 'aidoffer'))(G.havenAsks);
  });
  await P.page.waitForSelector('[data-pl-line="ask:aidoffer"]', { timeout: 6000 }).catch(() => {});
  if (await P.has('[data-pl-line="ask:aidoffer"]')) await P.tap('[data-pl-line="ask:aidoffer"]');
  await P.page.waitForSelector('[data-ask="aidoffer"]', { timeout: 6000 }).catch(() => {});
  const card = await P.page.evaluate(() => {
    const c = document.querySelector('[data-ask="aidoffer"]');
    if (!c) return null;
    const r = c.getBoundingClientRect();
    const bs = [...c.querySelectorAll('button')].filter(b => b.getClientRects().length && !b.disabled);
    return { text: c.textContent, top: r.top, bottom: r.bottom, vh: innerHeight, buttons: bs.map(b => b.textContent.trim()), inView: bs.map(b => { const q = b.getBoundingClientRect(); return q.top >= 0 && q.bottom <= innerHeight; }) };
  });
  ok('the aid offer is on the evening card', !!card);
  const t = (card && card.text) || '';
  ok('the card says how long they will wait', t.indexOf("They'll wait two days for an answer.") >= 0, t);
  ok('accept and refuse are both there', !!card && card.buttons.includes('Accept') && card.buttons.some(b => /Refuse/.test(b)), card && card.buttons);
  ok('the card and its choices fit the screen without scrolling', !!card && card.top >= 0 && card.bottom <= card.vh && card.inView.every(Boolean), card && { top: card.top, bottom: card.bottom, vh: card.vh });
  await P.shot('k-aid-wait');
};
