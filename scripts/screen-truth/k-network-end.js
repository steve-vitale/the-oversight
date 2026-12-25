// Sending a begun march on the Network home, from the evening at Haven (w14
// 2026-12-24). PREPARED: the march and its people; the row, both taps and what
// is said are the game's own. At no point may the screen promise another call.
'use strict';
const { SCENES } = require('../screen-truth-check.js');
const setUp = (G) => {
  G.state.scholar.day = 120; G.state.systemArrived = true; G.state.systemAnimationShown = true;
  const A = G.state.otherVillages.filter(o => o && o.id !== 'haven')[0];
  A.pantryKcal = 400000;
  G.state.titans = { omens: {}, musters: {}, slain: { herald: true, nielsen: true, finale: true }, cast: { herald: 'herald', apocalypse: 'finale' }, campaigns: {} };
  G.networkSummon();
  G.networkCampaign().started = true;
  G.state.titans.musters.the_network = { day: 119, outfitted: {}, haven: [], allies: Array.from({ length: 12 }, (_, i) => ({ villageId: A.id, vid: 'b' + i, name: 'Bo ' + i, hp: 80, provisioned: true, packKcal: 8000 })) };
};
const ROW = '[data-plh-gather="titan:standdown:the_network"]';
SCENES['network-end'] = async (P, ok) => {
  const read = () => P.page.evaluate((sel) => { const G = Scattering.Game, b = document.querySelector(sel), c = G.networkCampaign(); return { row: b ? b.innerText.replace(/\s+/g, ' ') : null, lost: !!c.lost, muster: !!G.titanMusterState('the_network'), text: document.body.innerText.replace(/\s+/g, ' '), over: document.scrollingElement.scrollHeight - innerHeight, cut: b ? [b, ...b.children].some(e => e.scrollWidth - e.clientWidth > 1) : false }; }, ROW);
  await P.prep(setUp);
  await P.tap('[data-pl="stay"]'); await P.sheets();
  await P.page.waitForSelector('.pl-evening', { timeout: 8000 }).catch(() => {});
  if (!(await P.has(ROW))) { await P.tap('[data-pl-line="titan"]'); await P.sheets(); }
  let r = await read();
  await P.shot('network-end-row');
  ok('before any tap the row says it ends the march and there is no other', /Send the march home/.test(r.row || '') && /ends the march on the Network, and there won’t be another/.test(r.row || ''), r.row);
  ok('it is read in full on the one screen', r.over <= 0 && !r.cut, { over: r.over, cut: r.cut });
  await P.tap(ROW); await P.sheets();
  r = await read();
  await P.shot('network-end-asked');
  ok('one tap asks: same place, nothing ended', /tap again/.test(r.row || '') && !r.lost && r.muster, r);
  await P.tap(ROW); await P.sheets();
  r = await read();
  await P.shot('network-end-over');
  ok('the second ends it, and the screen says so', r.lost && !r.muster && r.row === null && /The key is lost for this run/.test(r.text), { lost: r.lost, row: r.row, text: r.text.slice(0, 600) });
  ok('nothing promises another call', !/[Ss]ound the call/.test(r.text), r.text.slice(0, 600));
  ok('and it still fits', r.over <= 0, r.over);
};
