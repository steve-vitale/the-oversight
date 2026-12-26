'use strict';
// "Turn for home" at a blocked creek gets somewhere (journeys.js journeyWalk,
// 2026-12-24): the way home planned blind through fog met a fast creek; the
// second press plans around the creek the bearer has met and walks home.
const { SCENES } = require('../screen-truth-check');
SCENES['k-home-around'] = async (P, ok) => {
  await P.tap('[data-pl="setout"]'); await P.sheets();
  await P.page.waitForSelector('.pl-place', { timeout: 10000 }).catch(() => {});
  ok('out at a place', await P.has('.pl-place'));
  // PREPARED: the bearer one step off Haven on the diagonal; east of them a
  // creek that needs a bridge, south of them open ground, both in fog; no
  // wood, no swimmer, nothing about; the day's journey done.
  const st = await P.prep((G) => {
    const v = G.state.village, h = { x: v.px != null ? v.px : 4, y: v.py != null ? v.py : 4 };
    const A = { x: h.x - 1, y: h.y - 1 }, C = { x: h.x, y: h.y - 1 }, S = { x: h.x - 1, y: h.y };
    const fog = new Set([C.x + ',' + C.y, S.x + ',' + S.y]);
    const seen0 = G.mapSeen;
    G.mapSeen = (x, y) => (fog.has(x + ',' + y) ? false : (seen0 ? seen0.call(G, x, y) : true));
    for (const q of [A, C, S]) { const t = G.tileAt(q.x, q.y); delete t.blockFrom; t.bridged = false; t.needsBridge = false; t.revealed = !fog.has(q.x + ',' + q.y); }
    const ct = G.tileAt(C.x, C.y); ct.type = 'creek'; ct.needsBridge = true;
    const sT = G.tileAt(S.x, S.y); if (sT.type === 'creek') sT.type = 'meadow';
    G.woodCount = () => 0;
    const ha = G.hasAbility; G.hasAbility = (id) => (id === 'swimmer' ? false : ha.call(G, id));
    G.state.journey = null; G.map.px = A.x; G.map.py = A.y; G.pendingEncounter = null;
    // Nothing about: a beast that hears you comes onto your ground (monsterComing).
    G.state.worldMonsters = []; G.state.scholar.monster = null; G.wanderer = null; G.state.wandererNextDay = G.state.scholar.day + 9;
    for (const q of [A, C, S]) G.tileAt(q.x, q.y).wildlife = {};
    const s = G.state.scholar; s.dayTicks = (G.TIME.TICKS_PER_PART || 128) + 2;
    return { h, A, C };
  });
  await P.page.waitForSelector('[data-pl="home"]', { timeout: 6000 }).catch(() => {});
  await P.tap('[data-pl="home"]'); await P.sheets();
  await P.page.waitForSelector('.pl-trouble', { timeout: 6000 }).catch(() => {});
  const card = await P.page.evaluate(() => {
    const c = document.querySelector('.pl-trouble'); if (!c) return null;
    const b = c.querySelector('[data-pl="home"]'); const r = b && b.getBoundingClientRect();
    return { text: c.textContent, turn: !!b, inView: !!r && r.top >= 0 && r.bottom <= innerHeight };
  });
  ok('the way home is blocked at the creek, said on the card', !!card && /blocked/i.test(card.text) && /creek/i.test(card.text), card);
  ok('Turn for home is on the card, on screen', !!card && card.turn && card.inView, card);
  await P.shot('k-home-around-1-blocked');
  await P.tap('.pl-trouble [data-pl="home"]'); await P.sheets();
  await P.page.waitForTimeout(500);
  const where = await P.prep((G) => ({ at: [G.map.px, G.map.py], home: G.journeyAtHome(), journey: !!G.state.journey }));
  ok('Turn for home planned around the creek and reached Haven', where.home && !where.journey, { where, st });
  ok('the blocked card is gone', !(await P.has('.pl-trouble')));
  await P.shot('k-home-around-2-home');
};
