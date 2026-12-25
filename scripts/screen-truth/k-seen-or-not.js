// An animal is not said to have seen you above "Hasn't seen you" (w15
// 2026-12-24). PREPARED: open grass and a tiger you know, two paces off.
'use strict';
const { SCENES } = require('../screen-truth-check.js');
const put = (G, aware) => {
  const s = G.state.scholar;
  if (!G._seenAt) {
    const h = G.gardenHome ? G.gardenHome() : { x: 4, y: 4 };
    G._seenAt = [[1, 0], [0, 1], [-1, 0], [0, -1]].map(([x, y]) => ({ x: h.x + x, y: h.y + y })).find(t => G.tileAt(t.x, t.y) && !G.isSafeTile(t.x, t.y));
    const at = G._seenAt, real = G.genDetail;
    G.genDetail = function (x, y) { return x === at.x && y === at.y ? Array.from({ length: 9 }, () => Array(9).fill('grass')) : real.apply(this, arguments); };
    s.insideHaven = false; G.pendingEncounter = null; G.state.worldMonsters = []; G.syncMonsterAlias(); G.map.px = at.x; G.map.py = at.y; s.mx = 4; s.my = 6;
    G.encIdentifyAnimal('bengal_tiger');
  }
  s.animal = { id: 'bengal_tiger', mx: 4, my: 4, aware, hunger: 20, stamina: 3, pstate: 'graze', edgeTurns: 0, wild: true, lastPX: 4, lastPY: 6, apprDist: 2 };
};
SCENES['seen-or-not'] = async (P, ok) => {
  const text = () => P.page.evaluate(() => document.body.innerText.replace(/\s+/g, ' '));
  await P.prep(put, 0.2); const calm = await text(); await P.shot('seen-or-not-calm');
  ok('it has not seen you, and nothing says it has', /a tiger/.test(calm) && /Hasn't seen you/.test(calm) && !/seen you first/.test(calm), calm.slice(0, 400));
  await P.prep(put, 0.7); const seen = await text(); await P.shot('seen-or-not-seen');
  ok('it has, and both lines say so', /seen you first/.test(seen) && /Watching you/.test(seen), seen.slice(0, 400));
};
