'use strict';
// "Waiting at Haven" a step off Haven (w12 2026-12-27). playerAtHaven() is
// true within a step of Haven, and Place told a player standing a tile off
// to "Enter the hall", where Enter is refused off the haven tile. PREPARED:
// the river trader waits at Haven today; the bearer stands a tile off Haven
// on open ground, nothing about; then, prepared again, on the haven tile.
// Reached by touch: the play loop's menu, Classic view, Place.
const { SCENES } = require('../screen-truth-check');
SCENES['k-step-off-haven'] = async (P, ok) => {
  const fits = () => P.page.evaluate(() => ({ page: document.documentElement.scrollHeight, inner: innerHeight, wide: document.documentElement.scrollWidth <= innerWidth }));
  const at = await P.prep((G) => {
    const v = G.state.village, s = G.state.scholar, hx = v.px != null ? v.px : 4, hy = v.py != null ? v.py : 4;
    let off = null;
    for (const [dx, dy] of [[0, -1], [-1, 0], [1, 0], [0, 1]]) { const t = G.tileAt(hx + dx, hy + dy); if (t && t.type !== 'haven' && t.type !== 'creek' && !t.needsBridge) { off = { x: hx + dx, y: hy + dy }; break; } }
    s.riverTrader = Object.assign({}, s.riverTrader || {}, { day: s.day });
    G.state.journey = null; G.pendingEncounter = null; G.state.worldMonsters = []; s.monster = null; s.insideHaven = false;
    G.map.px = off.x; G.map.py = off.y;
    return { off, h: { x: hx, y: hy }, waits: G.havenDecisionsWaiting().map(w => w.id), near: G.playerAtHaven(), onTile: G.nodeDetail().isHaven };
  });
  ok('prepared: a tile off Haven, counted within a step, with the trader waiting', !!at.off && at.near && !at.onTile && at.waits.includes('trader'), at);
  await P.tap('[data-pl="menu"]');
  await P.tap('[data-pl-menu="classic"]');
  await P.sheets();
  await P.tap('button', 'Place');
  await P.page.waitForSelector('.haven-waits', { timeout: 10000 }).catch(() => {});
  // In view: inside the viewport and inside every scrolling panel around it.
  const line = () => P.page.evaluate(() => {
    const e = [...document.querySelectorAll('.haven-waits')].find(x => x.getClientRects().length); if (!e) return null;
    const b = e.getBoundingClientRect(); let top = 0, bottom = innerHeight;
    for (let a = e.parentElement; a && a !== document.body; a = a.parentElement) { if (/(auto|scroll|hidden)/.test(getComputedStyle(a).overflowY)) { const r = a.getBoundingClientRect(); top = Math.max(top, r.top); bottom = Math.min(bottom, r.bottom); } }
    return { text: e.innerText.replace(/\s+/g, ' '), inView: b.top >= top - 1 && b.bottom <= bottom + 1, whole: e.scrollWidth <= e.clientWidth + 1, y: Math.round(b.top), panel: [Math.round(top), Math.round(bottom)] };
  });
  // Brought into the Place panel's view by a real touch swipe, as a player reads down to it.
  const reveal = async () => { for (let i = 0; i < 30; i++) { const l = await line(); if (!l || l.inView) return; const mid = (l.panel[0] + l.panel[1]) / 2, span = Math.max(40, (l.panel[1] - l.panel[0]) * 0.5); await P.swipe(195, mid + span / 2, 195, mid - span / 2); } };
  await reveal();
  await P.shot('so-0-step-off');
  const l0 = await line(), f0 = await fits();
  ok('a step off: the line says Haven is a step away', !!l0 && /Haven is a step away/.test(l0.text) && /river trader/.test(l0.text), l0);
  ok('a step off: it does not say to enter the hall from here', !!l0 && !/Enter the hall to answer visitors/.test(l0.text), l0);
  ok('the line is on screen and whole', !!l0 && l0.inView && l0.whole, l0);
  ok('the screen fits the phone', f0.page <= f0.inner + 1 && f0.wide, f0);
  const enter = await P.prep((G) => { const ok0 = G.enterBuilding(); const ins = !!G.state.scholar.insideHaven; G.state.scholar.insideHaven = false; return { refused: !ok0 && !ins }; });
  ok('a step off, the game does refuse Enter (what the old line asked for)', enter.refused, enter);
  // PREPARED again: the same bearer on the haven tile.
  await P.prep((G, a) => { G.map.px = a.h.x; G.map.py = a.h.y; return true; }, at);
  if (!(await P.has('.haven-waits'))) await P.tap('button', 'Place');
  await P.page.waitForSelector('.haven-waits', { timeout: 10000 }).catch(() => {});
  await reveal();
  await P.shot('so-1-on-haven');
  const l1 = await line();
  if (l1 && !l1.inView) l1.scrollers = await P.page.evaluate(() => { const e = [...document.querySelectorAll('.haven-waits')].find(x => x.getClientRects().length); const out = []; for (let a = e.parentElement; a && a !== document.body; a = a.parentElement) { const cs = getComputedStyle(a); if (/(auto|scroll|hidden)/.test(cs.overflowY)) out.push({ c: String(a.className).slice(0, 40), oy: cs.overflowY, top: a.scrollTop, h: a.clientHeight, sh: a.scrollHeight }); } return out; });
  ok('on the haven tile: the line says to enter the hall (or that choices are above), not a step away, on screen', !!l1 && l1.inView && !/step away/.test(l1.text) && /(Enter the hall|Choices are above)/.test(l1.text), l1);
};
