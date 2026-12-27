'use strict';
// A letter asking to join says how long it waits (w12 2026-12-26, join
// letters wait): in the words the closing rule uses (villageAgency.js
// fireWaitSays, membership.js lettersWaitOut), and the card is whole on the
// phone. PREPARED: the evening at Haven with one letter come today, made by
// the game's own genApplicant, not yet heard, the only ask tonight.
const { SCENES } = require('../screen-truth-check');
SCENES['k-letter-wait'] = async (P, ok) => {
  await P.tap('[data-pl="stay"]'); await P.sheets();
  await P.page.waitForSelector('.pl-evening', { timeout: 8000 }).catch(() => {});
  ok('the evening at Haven is up', await P.has('.pl-evening'));
  const made = await P.prep((G) => {
    const m = G.mshipState();
    const ov = (G.state.otherVillages || []).find(o => o && !o.extinct && o.id !== 'haven');
    if (!Array.isArray(ov.roster)) G.genVillageRoster(ov);
    const face = ov.roster.filter(p => p && p.alive !== false && (p.age | 0) >= 18).sort((a, b) => String(b.name).length - String(a.name).length)[0];
    const app = G.genApplicant({ ov, face, cause: 'hunger' });
    m.applications = [app];
    G.havenAsks = ((orig) => () => (orig.call(G) || []).filter(a => a.kind === 'app'))(G.havenAsks);
    return !!app;
  });
  ok('a letter is in the inbox', made);
  await P.page.waitForSelector('[data-pl-line^="ask:app"]', { timeout: 6000 }).catch(() => {});
  if (await P.has('[data-pl-line^="ask:app"]')) await P.tap('[data-pl-line^="ask:app"]');
  await P.page.waitForSelector('[data-ask^="app"]', { timeout: 6000 }).catch(() => {});
  const card = await P.page.evaluate(() => {
    const c = document.querySelector('[data-ask^="app"]');
    if (!c) return null;
    const r = c.getBoundingClientRect();
    const bs = [...c.querySelectorAll('button')].filter(b => b.getClientRects().length && !b.disabled);
    return { text: c.textContent, top: r.top, bottom: r.bottom, vh: innerHeight, buttons: bs.map(b => b.textContent.trim()), inView: bs.map(b => { const q = b.getBoundingClientRect(); return q.top >= 0 && q.bottom <= innerHeight; }) };
  });
  ok('the letter is on the evening card', !!card);
  const t = (card && card.text) || '';
  ok('the card says how long they will wait', t.indexOf("They'll wait two days for an answer.") >= 0, t);
  ok('accept and turn away are both there', !!card && card.buttons.includes('Accept') && card.buttons.some(b => /Turn away/.test(b)), card && card.buttons);
  ok('the card and its choices fit the screen without scrolling', !!card && card.top >= 0 && card.bottom <= card.vh && card.inView.every(Boolean), card && { top: card.top, bottom: card.bottom, vh: card.vh });
  await P.shot('k-letter-wait');
};
