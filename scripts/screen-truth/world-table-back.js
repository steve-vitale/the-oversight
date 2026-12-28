'use strict';
// Back someone for the Table, at the fire on the phone (world lane
// 2026-12-28, C13): the back rows say what sets a villager's claim apart, in
// words, and a touch on Shield turns that row into a line saying they are
// shielded, no longer pressable (the classic block's "(shielded)").
// PREPARED: the evening at Haven with nothing pending; the Table set
// (tablePreview stubbed to a lesser seat not yet ready); one resident trusted
// past 30 by the village.
const { SCENES } = require('../screen-truth-check');
SCENES['world-table-back'] = async (P, ok) => {
  const vid = await P.prep(G => {
    const s = G.state.scholar, v = G.state.village;
    if (G.state.journey) G.journeyEnd();
    G.dayPart = 2; s.insideHaven = true;
    for (const k of ['pendingBeg', 'pendingFold', 'pendingRaidDefense', 'pendingPetition', 'pendingAidOffer']) G.state[k] = null;
    G.map.px = v.px ?? 4; G.map.py = v.py ?? 4;
    G.tablePreview = () => ({ seat: 'lesser', doors: [], ready: false, why: 'Not yet' });
    v.trust = v.trust || {};
    const others = v.roster.filter(id => id !== G.villagerId);
    for (const id of others) v.trust[id] = 0;
    v.trust[others[0]] = 40;
    return others[0];
  });
  await P.page.waitForTimeout(500);
  for (let i = 0; i < 6 && await P.has('.pl-ask'); i++) await P.tap('button', 'Not now');
  await P.tap('[data-pl-line="table"]');
  await P.page.waitForTimeout(300);
  const read = () => P.page.evaluate(id => {
    const vis = s => [...document.querySelectorAll(s)].find(x => x.getClientRects().length);
    const t = vis(`[data-plh-gather="back:teach:${id}"]`), sh = vis(`[data-plh-gather="back:shield:${id}"]`);
    if (sh) sh.scrollIntoView({ block: 'center' });
    return { teach: t ? t.innerText.replace(/\s+/g, ' ') : null, shield: sh ? { t: sh.innerText.replace(/\s+/g, ' '), disabled: sh.disabled } : null, fits: document.documentElement.scrollHeight <= innerHeight };
  }, vid);
  const a = await read();
  await P.shot('world-table-back');
  ok('their back row says what sets their claim apart, in words', !!a.teach && /The village trusts them/.test(a.teach) && !/\d/.test(a.teach.replace(/maybe \d+s/, '')), a);
  ok('before a shield, Shield can be pressed', !!a.shield && !a.shield.disabled, a);
  await P.tap(`[data-plh-gather="back:shield:${vid}"]`);
  await P.page.waitForTimeout(400);
  const b = await read();
  await P.shot('world-table-back-shielded');
  ok('after the touch: they are shielded, said as a line, not offered again', !!b.shield && b.shield.disabled && /is shielded/.test(b.shield.t), b);
  ok('the screen fits', b.fits, b);
  ok('the shield is real', await P.page.evaluate(id => !!(Scattering.Game.state.village.shielded || {})[id], vid));
};
