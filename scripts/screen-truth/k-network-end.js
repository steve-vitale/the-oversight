// Sending a begun march on the Network home, from the evening at Haven (w14
// 2026-12-24). PREPARED: the march and its people; the row, both taps and what
// is said are the game's own. Changed on purpose 2026-12-28 (C28): the march
// goes home, its people mend, and the call can be sounded again; what is down
// stays down. Before, the key was lost and no other call was promised.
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
  ok('before any tap the row says it sends the march home, what is down stays down, and the call can be sounded again', /Send the march home/.test(r.row || '') && /what is down stays down, and the call can be sounded again/.test(r.row || ''), r.row);
  ok('it is read in full on the one screen', r.over <= 0 && !r.cut, { over: r.over, cut: r.cut });
  await P.tap(ROW); await P.sheets();
  r = await read();
  await P.shot('network-end-asked');
  ok('one tap asks: same place, nothing ended', /tap again/.test(r.row || '') && !r.lost && r.muster, r);
  await P.tap(ROW); await P.sheets();
  r = await read();
  await P.shot('network-end-over');
  ok('the second sends it home, and the screen says so', !r.lost && !r.muster && r.row === null && /The march goes home/.test(r.text), { lost: r.lost, row: r.row, text: r.text.slice(0, 600) });
  ok('and that the call can be sounded again, with 20 blades', /sound the call again: it will need 20 blades/.test(r.text) && !/key is lost/i.test(r.text), r.text.slice(0, 600));
  ok('and it still fits', r.over <= 0, r.over);
};
// The same march down to four: the morning says it can't go on, a day before it
// goes home. The night is the game's own.
SCENES['network-end-warned'] = async (P, ok) => {
  await P.prep(setUp);
  await P.prep((G) => { const m = G.state.titans.musters.the_network; m.allies = m.allies.slice(0, 4); m.allies.forEach(a => { a.packKcal = 40000; }); });
  await P.tap('[data-pl="stay"]'); await P.sheets();
  await P.tap('[data-pl="fire"]'); await P.sheets();
  await P.tap('[data-pl="sleep"]');
  const seen = [];
  const read = () => P.page.evaluate(() => ({ text: document.body.innerText.replace(/\s+/g, ' '), lost: !!Scattering.Game.networkCampaign().lost, over: document.scrollingElement.scrollHeight - innerHeight }));
  let r = await read(); seen.push(r.text);
  await P.shot('network-end-warned');
  await P.sheets(); r = await read(); seen.push(r.text);
  // Something of the day's own may be up first: answer it as a player would.
  const card = await P.page.evaluate(() => { const b = [...document.querySelectorAll('button')].filter(x => x.offsetParent && /back|leave|walk|not /i.test(x.innerText))[0]; if (b) b.setAttribute('data-ne', '1'); return b && b.innerText; });
  if (card) { await P.tap('[data-ne]'); for (let i = 0; i < 3; i++) { r = await read(); seen.push(r.text); await P.shot('network-end-warned-' + i); await P.sheets(); } r = await read(); seen.push(r.text); }
  ok('it fits', r.over <= 0, r.over);
  await P.tap('[data-pl="dawn-cast"]');
  const lines = await P.page.evaluate(() => [...document.querySelectorAll('.pl-dawn p.pl-cast-line, .pl-dawn .pl-word, .pl-dawn .pl-pad p')].map(p => p.textContent));
  const at = lines.findIndex(t => /can't go on with this few: 4 left/.test(t) && /Tomorrow they go home; what is down stays down/.test(t));
  // First, or right after what the player's own answer to a card just did.
  ok('first light says the march can\'t go on with this few, before anything else the night brought', at === 0 || at === 1, lines.map(t => t.slice(0, 120)));
  ok('and says it once', lines.filter(t => /can't go on with this few/.test(t)).length === 1, lines.length);
  r = await read();
  await P.shot('network-end-warned-read');
  ok('and it has not gone home yet', !r.lost && (await P.page.evaluate(() => !!Scattering.Game.networkCampaign().started)));
};
