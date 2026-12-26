'use strict';
// X (w9 2026-12-25, from seed 77223's grove: a badger on the place and the
// patch's near side behind trees, so every visit read "Something cuts the
// work short" on lush ground and the dawn sent the bearer back). The stay
// now says there is no way through from this side, and the dawn row says
// so of that ground on a way in by the same side.
const { SCENES } = require('../screen-truth-check');
const seen = (sel) => (P) => P.page.evaluate((s) => { const e = [...document.querySelectorAll(s)].find(x => x.getClientRects().length); if (!e) return null; const r = e.getBoundingClientRect(); return { text: e.textContent.replace(/\s+/g, ' ').trim(), sw: e.scrollWidth, cw: e.clientWidth, top: r.top, bottom: r.bottom, right: r.right, page: document.documentElement.scrollHeight, inner: innerHeight }; }, sel);
SCENES['x-patch-reach'] = async (P, ok) => {
  ok('first light is up', await P.has('[data-pl="setout"]'));
  if (await P.has('[data-pl-kind="forage"]')) await P.tap('[data-pl-kind="forage"]');
  // PREPARED: the day's first forage ground was found with no way to its
  // green on the last visit, side not known (so any way in reads it), and
  // someone told the fire of a rich haul there, so it stays on the list.
  const at = await P.prep((G) => {
    const ks = G.journeyKinds().find(x => x.id === 'forage'); const A = ks.plans[0].target;
    const teller = (G.state.village.roster || []).find(id => id !== G.villagerId);
    const told = G.placeTellYield('forage', A.x, A.y, { who: teller, kcal: 9000, items: {}, empty: false, trip: true, day: G.state.scholar.day });
    if (told) told.heard = true;
    G.state.places = G.state.places || {};
    const k = A.x + ',' + A.y; G.state.places[k] = G.state.places[k] || { visits: 1, firstDay: null, lastDay: null, met: [] };
    G.state.places[k].noWay = { day: G.state.scholar.day - 1, from: null, cx: 2, cy: 5 };
    return { x: A.x, y: A.y };
  });
  let row = null;
  for (let i = 0; i < 3; i++) {
    row = await seen('.pl-route .pl-why')(P);
    if (row && /No way to the green from this side last time/.test(row.text)) break;
    if (await P.has('[data-pl="other"]')) await P.tap('[data-pl="other"]'); else break;
  }
  ok('the dawn row says there was no way to the green from this side last time', !!row && /^No way to the green from this side last time$/.test(row.text), { row, at });
  ok('on its own line, nothing cut, Set out still on screen', !!row && row.sw <= row.cw + 1 && row.bottom - row.top <= 20 && row.right <= 390 && row.page <= row.inner + 1, row);
  const meta = await seen('.pl-route > span')(P);
  ok('the route line itself is not lengthened by it', !!meta && !/No way/.test(meta.text), meta);
  await P.shot('x-patch-reach-dawn');
  // Out to whichever ground the row shows, and there:
  await P.tap('[data-pl="setout"]'); await P.sheets();
  await P.page.waitForSelector('.pl-place', { timeout: 10000 }).catch(() => {});
  ok('out at a place', await P.has('.pl-place'));
  // PREPARED: the place's green is two patches whose every side is shut
  // behind trees from where the bearer stands, and a badger is there (so
  // the steps are real).
  await P.prep((G) => {
    const t = G.playerTile(), d = G.genDetail(G.map.px, G.map.py), s = G.state.scholar;
    for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) d[y][x] = 'grass';
    t.detailRegrow = {}; t.plantSpecies = {}; t.bushSpecies = {}; t.secrets = {};
    for (const [cx, cy] of [[2, 2], [2, 6]]) { d[cy][cx] = 'plant'; for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) { const x = cx + dx, y = cy + dy; if ((Math.abs(dx) === 2 || Math.abs(dy) === 2) && x >= 0 && y >= 0 && x <= 8 && y <= 8) d[y][x] = 'tree'; } }
    s.mx = 7; s.my = 4; G.pendingEncounter = null;
    const cfg = G.encPreyCfg('eurasian_badger');
    s.animal = { id: 'eurasian_badger', mx: 8, my: 8, aware: 0, hunger: 20, stamina: cfg.stamina, pstate: 'graze', edgeTurns: 0, wild: true, lastPX: 7, lastPY: 4, apprDist: 4 };
    const per = G.TIME.TICKS_PER_PART; s.dayTicks = (G.dayPart || 0) * per + 2;
  });
  if (!(await P.has('[data-pl-fc="work:1"]')) && await P.has('button', 'More here')) await P.tap('button', 'More here');
  ok('the stay is offered', await P.has('[data-pl-fc="work:1"]'));
  // (the opened "More here" list scrolls; the stay is brought into view)
  await P.page.evaluate(() => { const b = document.querySelector('[data-pl-fc="work:1"]'); if (b) b.scrollIntoView({ block: 'center' }); });
  await P.tap('[data-pl-fc="work:1"]'); await P.sheets();
  // The place's own lines (its arrival, a creature seen) are paged first.
  let line = await seen('[data-pl="line"]')(P);
  for (let i = 0; i < 5 && line && !/No way through|You look the ground over|You work/.test(line.text); i++) {
    await P.tap('[data-pl="line"]');
    line = await seen('[data-pl="line"]')(P);
  }
  ok('the stay says there is no way through from this side', !!line && /No way through to the green from this side\./.test(line.text) && !/cuts the work short/.test(line.text), line);
  ok('the line is on screen and fits', !!line && line.bottom <= line.inner && line.sw <= line.cw + 1 && line.right <= 390, line);
  await P.shot('x-patch-reach-stay');
};
