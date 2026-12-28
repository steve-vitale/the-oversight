'use strict';
// What the roads did to a village, said at its fire on the phone (world lane
// 2026-12-28): standing at a neighbour's fire at feud with another, the place
// screen says it under the place name, beside the village card's own
// choices; a touch on Sit & talk keeps it said; the screen fits.
// PREPARED: day 12, first light, two neighbours; the bearer at the first one's
// fire (its tile seen, catch-up through the engine's checkVillageProximity);
// a feud between them as roads.js sowFeud records it.
const { SCENES } = require('../screen-truth-check');
SCENES['world-village-roads'] = async (P, ok) => {
  const names = await P.prep(G => {
    const s = G.state.scholar;
    if (G.state.journey) G.journeyEnd();
    s.day = 12; G.dayPart = 0; s.insideHaven = false;
    for (const k of ['pendingBeg', 'pendingFold', 'pendingRaidDefense', 'pendingPetition', 'pendingAidOffer']) G.state[k] = null;
    const [ov, o2] = G.state.otherVillages, tiles = G.map.tiles;
    let at = null;
    for (let y = 1; y < tiles.length && !at; y++) for (let x = 3; x < tiles[y].length && !at; x++) if (G.isWildTile(x, y) && Math.abs(x - G.map.px) + Math.abs(y - G.map.py) > 2) at = { x, y };
    ov.x = at.x; ov.y = at.y; G.map.px = at.x; G.map.py = at.y;
    const t = tiles[at.y][at.x]; t.known = t.seen = t.explored = true;
    G.checkVillageProximity();
    G.roadsState().feuds.push({ a: o2.id, b: ov.id, day: 10, until: 40, byHaven: true, raids: 0 });
    return { here: ov.name, other: o2.name };
  });
  await P.page.waitForTimeout(500);
  for (let i = 0; i < 6 && await P.has('.pl-ask'); i++) await P.tap('button', 'Not now');
  const read = () => P.page.evaluate(() => { const e = document.querySelector('[data-pl-roadwhy]'); const h = document.querySelector('.pl-title h1'); return { line: e ? e.textContent : '', h1: h ? h.textContent : '', fits: document.documentElement.scrollHeight <= innerHeight, talk: !!document.querySelector('[data-pl-vc="talk"]') }; });
  const r = await read();
  await P.shot('world-village-roads');
  ok('at their fire: the feud is said under the place name, naming the other village', r.h1 === names.here && r.line === `At feud with ${names.other}: they raid each other`, { r, names });
  ok('the village card\'s own choices are beside it, and nothing scrolls', r.talk && r.fits, r);
  await P.tap('[data-pl-vc="talk"]');
  await P.page.waitForTimeout(400);
  const r2 = await read();
  await P.shot('world-village-roads-talked');
  ok('after a touch on Sit & talk the feud is still said, and the screen fits', r2.line === r.line && r2.fits, r2);
};
