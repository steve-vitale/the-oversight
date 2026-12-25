'use strict';
// With no way
// home around the blocks the bearer has met, Turn for home does not bring
// the same card back for ever: it meets the other way, then says there is no
// way home (w13 journeyNoWayHome), and the place's own presses remain.
const { SCENES } = require('../screen-truth-check');
SCENES['k-home-noway'] = async (P, ok) => {
  await P.tap('[data-pl="setout"]'); await P.sheets();
  await P.page.waitForSelector('.pl-place', { timeout: 10000 }).catch(() => {});
  ok('out at a place', await P.has('.pl-place'));
  // PREPARED: the bearer in the board's corner; both steps out of it fast
  // creeks (no bridge, no wood, no swimmer), in fog; nothing about.
  await P.prep((G) => {
    const A = { x: 0, y: 0 }, E = { x: 1, y: 0 }, S = { x: 0, y: 1 };
    const fog = new Set([E.x + ',' + E.y, S.x + ',' + S.y]);
    const seen0 = G.mapSeen;
    G.mapSeen = (x, y) => (fog.has(x + ',' + y) ? false : (seen0 ? seen0.call(G, x, y) : true));
    for (const q of [E, S]) { const t = G.tileAt(q.x, q.y); delete t.blockFrom; t.type = 'creek'; t.needsBridge = true; t.bridged = false; t.revealed = false; }
    const a = G.tileAt(A.x, A.y); a.revealed = true; delete a.blockFrom;
    G.woodCount = () => 0;
    const ha = G.hasAbility; G.hasAbility = (id) => (id === 'swimmer' ? false : ha.call(G, id));
    G.state.journey = null; G.state.metBlocks = null; G.map.px = A.x; G.map.py = A.y; G.pendingEncounter = null;
    const s = G.state.scholar; s.dayTicks = (G.TIME.TICKS_PER_PART || 128) + 2;
  });
  const cards = [];
  await P.tap('[data-pl="home"]'); await P.sheets();
  for (let i = 0; i < 4; i++) {
    const c = await P.page.evaluate(() => { const t = document.querySelector('.pl-trouble'); const m = document.querySelector('[data-pl="line"]'); return { block: t ? t.textContent.replace(/\s+/g, ' ').trim() : null, line: m ? m.textContent.replace(/\s+/g, ' ').trim() : null }; });
    const st = await P.prep((G) => ({ at: [G.map.px, G.map.py], met: Object.keys(G.state.metBlocks || {}), journey: G.state.journey && G.state.journey.kind }));
    cards.push(Object.assign(c, st));
    if (!c.block) break;
    await P.shot('k-home-noway-' + i);
    await P.tap('.pl-trouble [data-pl="home"]'); await P.sheets();
  }
  const last = cards[cards.length - 1];
  ok('each Turn for home changed something (a new block met, then no way home said)', cards.length >= 2 && cards.every((c, i) => i === 0 || c.met.length > cards[i - 1].met.length || !c.block), cards);
  ok('no way home is said, naming the creek, and the block card is gone', !last.block && /No way home from here that you know of/.test(last.line || '') && /creek/i.test(last.line || ''), last);
  await P.shot('k-home-noway-final');
  const acts = await P.page.evaluate(() => [...document.querySelectorAll('[data-pl-act],[data-pl-fc],[data-pl="more"]')].filter(b => b.getClientRects().length && !b.disabled).map(b => b.textContent.replace(/\s+/g, ' ').trim()));
  ok('the place still offers presses of its own', acts.length > 0, acts);
  const t0 = await P.prep((G) => G.state.scholar.dayTicks);
  const sel = (await P.has('[data-pl-act]')) ? '[data-pl-act]' : '[data-pl-fc]';
  await P.tap(sel); await P.sheets();
  const t1 = await P.prep((G) => G.state.scholar.dayTicks);
  ok('pressing one changes something (time passes)', t1 !== t0, { t0, t1, acts });
};
