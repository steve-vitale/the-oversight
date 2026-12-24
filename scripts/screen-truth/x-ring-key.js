'use strict';
// X (blind study 1): two red dashed circles on the dawn map, explained only
// by an SVG title that never shows on touch. A one-line key names them when
// rings show. Then the told list at night (its missing comma).
const { SCENES } = require('../screen-truth-check');
SCENES['x-ring-key'] = async (P, ok) => {
  ok('first light is up', await P.has('[data-pl="setout"]'));
  ok('no rings, no key', !(await P.has('.pl-ringkey')));
  // PREPARED: Haven has heard of the two held places nearest it (heldPlaces
  // intel, as a neighbour's warning would leave it).
  const names = await P.prep((G) => {
    const v = G.state.village, hx = v.px ?? G.map.px, hy = v.py ?? G.map.py;
    const ps = G.heldEnsure().filter(p => p && p.holder && !p.cleared).sort((a, b) => (Math.abs(a.x - hx) + Math.abs(a.y - hy)) - (Math.abs(b.x - hx) + Math.abs(b.y - hy))).slice(0, 2);
    for (const p of ps) G.state.held.intel[p.id] = { state: 'held', mid: p.holder.id, how: 'neighbour', who: 'Amaltas', day: G.state.scholar.day, x: p.x, y: p.y };
    return ps.map(p => G.journeyPlaceName(p.x, p.y));
  });
  const key = await P.page.evaluate(() => { const k = document.querySelector('.pl-ringkey'); return k && k.textContent; });
  ok('the key says what a red ring means, in one line', !!key && /^Red dashed ring: a beast holds that ground/.test(key) && key.length <= 47, { key, names });
  const fit = await P.page.evaluate(() => ({ page: document.documentElement.scrollHeight, inner: innerHeight, go: document.querySelector('[data-pl="setout"]').getBoundingClientRect().bottom }));
  ok('first light still fits with Set out on screen', fit.page <= fit.inner + 1 && fit.go <= fit.inner, fit);
  await P.shot('x-ring-key');
};
