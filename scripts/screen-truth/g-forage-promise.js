'use strict';
// G1 and G2 (blind study 1): "until night, about 14 patches" gave 4; a stay
// ended "Nothing more comes up" with plants still listed. The stay's card
// promises the smaller of the time and what the ground holds; a stay that
// ends on a sweep that took nothing says the engine's reason.
const { SCENES } = require('../screen-truth-check');
SCENES['g-forage-promise'] = async (P, ok) => {
  await P.tap('[data-pl="setout"]'); await P.sheets();
  await P.page.waitForSelector('.pl-place', { timeout: 10000 }).catch(() => {});
  ok('out at a place', await P.has('.pl-place'));
  // PREPARED: the place's ground is three 3x3 patches of unknown green,
  // early in the day part (time for about 7 sweeps).
  await P.prep((G) => {
    const t = G.playerTile(), d = G.genDetail(G.map.px, G.map.py), s = G.state.scholar;
    for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) d[y][x] = 'dirt';
    t.detailRegrow = {}; t.plantSpecies = {}; t.bushSpecies = {}; t.secrets = {};
    for (const [cx, cy] of [[2, 2], [6, 2], [2, 6]]) for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) d[cy + dy][cx + dx] = 'plant';
    s.mx = 4; s.my = 4; s.animal = null; G.pendingEncounter = null;
    const per = G.TIME.TICKS_PER_PART; s.dayTicks = (G.dayPart || 0) * per + 2;
  });
  if (!(await P.has('[data-pl-fc="work:1"]')) && await P.has('button', 'More here')) await P.tap('button', 'More here');
  const card = await P.page.evaluate(() => { const b = document.querySelector('[data-pl-fc="work:1"]'); return b && b.textContent.replace(/\s+/g, ' ').trim(); });
  ok('the stay promises what the ground holds, not the clock', /Ground holds about 3; unknowns to sort/.test(card || ''), card);
  // (the opened "More here" list scrolls; brought into view for the picture)
  await P.page.evaluate(() => { const b = document.querySelector('[data-pl-fc="work:1"]'); if (b) b.scrollIntoView({ block: 'center' }); });
  await P.shot('g1-work-card');
  // PREPARED: the pack has room for about one sweep more.
  await P.prep((G) => { const cap = G.packCapacity, w0 = G.packWeight(); G.packCapacity = function () { return w0 + 5; }; G._stCap = cap; });
  await P.tap('[data-pl-fc="work:1"]'); await P.sheets();
  const line = await P.page.evaluate(() => { const l = document.querySelector('[data-pl="line"]'); return l && l.textContent; });
  await P.prep((G) => { if (G._stCap) { G.packCapacity = G._stCap; delete G._stCap; } });
  ok('the stay ends in the engine\'s words, the pack full', /Your pack is full\./.test(line || '') && !/Nothing more comes up/.test(line || ''), line);
  if (await P.has('[data-pl="line"]')) await P.tap('[data-pl="line"]');
  await P.shot('g2-stay-pack-full');
};
