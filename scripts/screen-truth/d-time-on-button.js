'use strict';
// D2 and D3 (blind study 1, three of four players: one tap ended the day
// with no warning). The counter's test names its time, as Nibble does; the
// feast row opens a card (who comes, the cost, the time), and only "Host
// it" hosts.
const { SCENES } = require('../screen-truth-check');
SCENES['d-time-on-button'] = async (P, ok) => {
  await P.tap('[data-pl="stay"]'); await P.sheets();
  await P.page.waitForSelector('.pl-evening', { timeout: 8000 }).catch(() => {});
  ok('the evening at Haven is up', await P.has('.pl-evening'));
  // PREPARED: a bag of unknown greens on the counter; nobody free to take
  // the counter's work; the pantry stocked for a feast.
  await P.prep((G) => {
    const s = G.state.scholar, v = G.state.village;
    s.prepStash = s.prepStash || [];
    s.prepStash.unshift({ lump: { stinging_nettle: { units: 3, day: s.day } }, lumpForm: 'leafy', units: 3, kg: 0.1, spoilDay: s.day + 3, name: 'Bag of unfamiliar greens', foodKind: 'plant', foodState: 'unknown', edible: false, kcalEach: 0 });
    for (const id of v.roster || []) if (id !== G.villagerId) Object.assign(G.objOf(id), { kind: 'REST', purpose: 'rest', state: 'indoor', indoor: true, partsLeft: 9 });
    v.pantry = v.pantry || [];
    v.pantry.push({ name: 'Smoked venison', plantId: 'meat_white_tailed_deer', foodKind: 'meat', foodState: 'preserved', edible: true, safe: true, units: 40, kcalEach: 400, kg: 0.2, spoilDay: s.day + 60 });
  });
  await P.tap('[data-pl-line="stores"]');
  const test = await P.page.evaluate(() => [...document.querySelectorAll('button')].map(b => b.textContent.replace(/\s+/g, ' ').trim()).filter(t => /^Test cautiously|^Rush it|^Nibble/.test(t)));
  ok('"Test cautiously" says its time on the counter, as Nibble does', test.some(t => /^Test cautiously.*up to (a few minutes|half an hour|about an hour|a couple of hours|a few hours|a day-part)$/.test(t)) && test.some(t => /^Nibble.*half an hour$/.test(t)) && !test.some(t => /tick/.test(t)), test);
  await P.shot('d2-test-time');
  const feastRow = await P.has('[data-plh-gather="feast"]');
  ok('the feast row is in the stores', feastRow);
  const pantry0 = await P.page.evaluate(() => Scattering.Game.pantryKcal());
  await P.tap('[data-plh-gather="feast"]');
  const card = await P.page.evaluate(() => { const c = document.querySelector('.pl-feast'); return c && { text: c.textContent.replace(/\s+/g, ' '), host: !!c.querySelector('[data-plh="feast-host"]') }; });
  ok('the row opens the feast card, hosting nothing yet', card && card.host && (await P.page.evaluate(() => Scattering.Game.pantryKcal())) === pantry0, card);
  ok('the card names who comes, the cost and the time', card && /Coming: /.test(card.text) && /kcal from the pantry/.test(card.text) && /(ends the day|It takes (a few minutes|half an hour|about an hour|a couple of hours|a few hours))/.test(card.text) && !/tick/.test(card.text) && !/Coming: [^.]*, (A|An) [a-z]/.test(card.text), card);
  const fit = await P.page.evaluate(() => { const b = document.querySelector('[data-plh="feast-host"]'); const r = b && b.getBoundingClientRect(); return r && { bottom: r.bottom, inner: innerHeight }; });
  ok('"Host it" is on screen', fit && fit.bottom <= fit.inner, fit);
  await P.shot('d3-feast-card');
  await P.tap('[data-plh="feast-back"]');
  ok('Back closes the card and hosts nothing', !(await P.has('.pl-feast')) && (await P.page.evaluate(() => Scattering.Game.pantryKcal())) === pantry0);
  await P.tap('[data-plh-gather="feast"]');
  await P.tap('[data-plh="feast-host"]'); await P.sheets();
  const after = await P.page.evaluate(() => ({ pantry: Scattering.Game.pantryKcal(), said: [...document.querySelectorAll('.pl-result')].map(p => p.textContent) }));
  ok('"Host it" hosts it and says what it did', after.pantry < pantry0 && after.said.some(t => /The feast is held: \d+ came/.test(t)), after);
  await P.shot('d3-feast-held');
};
