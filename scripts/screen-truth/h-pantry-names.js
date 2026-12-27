'use strict';
// H (blind study 1): "Into the pantry" read "2 finished" and put away the
// bitter manioc kept back. The button names what it puts away; bitter
// manioc stays on the counter until it is detoxed, a step at a time.
const { SCENES } = require('../screen-truth-check');
SCENES['h-pantry-names'] = async (P, ok) => {
  await P.tap('[data-pl="stay"]'); await P.sheets();
  await P.page.waitForSelector('.pl-evening', { timeout: 8000 }).catch(() => {});
  ok('the evening at Haven is up', await P.has('.pl-evening'));
  // PREPARED: known bitter manioc and cooked nettle on the counter; nobody
  // free to take the counter's work.
  await P.prep((G) => {
    const s = G.state.scholar, v = G.state.village;
    for (const id of v.roster || []) if (id !== G.villagerId) Object.assign(G.objOf(id), { kind: 'REST', purpose: 'rest', state: 'indoor', indoor: true, partsLeft: 9 });
    G.identifyPlant('bitter_cassava', 'taught'); G.identifyPlant('stinging_nettle', 'taught');
    G.state.codex.plants.bitter_cassava.level = 2; // the detox shows to a bearer who knows how it is prepared (the lead's call (b))
    s.prepStash = [
      { name: 'Bitter Manioc', plantId: 'bitter_cassava', foodKind: 'plant', foodState: 'raw', edible: true, safe: false, units: 4, kcalEach: 350, kg: 0.4, spoilDay: s.day + 3 },
      { name: 'Stinging Nettle', plantId: 'stinging_nettle', foodKind: 'plant', foodState: 'cooked', edible: true, safe: true, units: 4, kcalEach: 17, kg: 0.05, spoilDay: s.day + 5 },
    ];
  });
  await P.tap('[data-pl-line="stores"]');
  const btns = () => P.page.evaluate(() => [...document.querySelectorAll('button')].map(b => b.textContent.replace(/\s+/g, ' ').trim()));
  let b = await btns();
  const put = b.find(t => /^Into the pantry/.test(t));
  ok('"Into the pantry" names what it puts away, not the manioc', !!put && /Nettle/i.test(put) && !/Manioc/i.test(put), put);
  ok('the manioc offers the first step of its detox', b.some(t => /^Grate and ferment it.*ferments 2 days/.test(t)), b.filter(t => /Grate|Press|Cook/.test(t)));
  await P.shot('h-counter-names');
  await P.tap('button', 'Grate and ferment it'); await P.sheets();
  b = await btns();
  ok('after grating, pressing waits on the ferment, with its day', b.some(t => /^Press and roast it.*fermenting until day \d+/i.test(t)), b.filter(t => /Press/.test(t)));
  await P.shot('h-manioc-fermenting');
};
