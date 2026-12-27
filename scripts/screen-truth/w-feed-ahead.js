'use strict';
// Before a meal is spent on a gift, the card says whether the player should
// expect to feel it: a step that changes nothing still leads somewhere.
const { SCENES } = require('../screen-truth-check');
SCENES['w-feed-ahead'] = async (P, ok) => {
  // PREPARED: an evening of plenty at Haven; three gifts held, one that does more at its next step, two that do not.
  await P.prep((G) => { const s = G.state.scholar, v = G.state.village; G.state.systemArrived = true;
    s.abilities = [['photosynthesis', 1], ['rain_dancer', 2], ['green_thumb', 1]].map(([id, level]) => ({ id, name: G.data.abilities.find(a => a.id === id).name, level, xp: 0 }));
    s.kcal = 2000; v.fedDay = {}; G.feedGate = () => ({ ok: true, room: 1e6, from: 'pantry' }); return true; });
  const card = await P.page.evaluate(() => { const F = Scattering.PlayloopFeed, row = F.row(); if (!row) return null;
    const box = document.createElement('div'); box.id = 'fa'; box.style.cssText = 'position:fixed;inset:0;z-index:99999;background:#111;padding:8px'; document.body.append(box);
    const draw = () => { box.innerHTML = F.row() || F.card(); F.wire(box, () => {}, draw); }; draw(); return row; });
  ok('the evening offers Feed it', !!card, card);
  await P.tap('#fa [data-pl-feed="open"]');
  const read = () => P.page.evaluate(() => [...document.querySelectorAll('#fa [data-pl-feed="do"]')].map(b => { const r = b.getBoundingClientRect(); return { id: b.dataset.id, text: b.innerText.replace(/\s+/g, ' '), wide: b.scrollWidth > b.clientWidth + 1 || r.right > innerWidth }; }));
  const c = await read(), at = id => c.find(x => x.id === id) || { text: '' }; await P.shot('w-feed-ahead');
  ok('a far step says so before the food is spent', /kcal from the stores.*still a long way down/.test(at('photosynthesis').text), at('photosynthesis'));
  ok('the last step says something waits', /touch the bottom/.test(at('rain_dancer').text), at('rain_dancer'));
  ok('a step that will show promises nothing odd', /kcal/.test(at('green_thumb').text) && !/bottom|way down|nothing/.test(at('green_thumb').text), at('green_thumb'));
  ok('it fits, and names no level', c.length >= 3 && !c.some(x => x.wide || /level|\bL\d/i.test(x.text)), c);
};
