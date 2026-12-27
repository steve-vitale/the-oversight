'use strict';
// A boar alive in your own pit, on the phone (w5 2026-12-27, agent decision,
// the lead's order): you sleep beside the pit, and first light says what you
// did, why it hurt and what to do next time, before the weight of the meat.
// PREPARED: the night is spent on wild ground beside a pit ready to close with
// boar on that ground, the pit known to its first level. Real Sleep.
const { SCENES } = require('../screen-truth-check');
SCENES['w5-trap-alive'] = async (P, ok) => {
  await P.tap('[data-pl="stay"]'); await P.sheets();
  await P.page.waitForSelector('.pl-evening', { timeout: 8000 }).catch(() => {});
  await P.tap('[data-pl="fire"]'); await P.sheets();
  ok('the night is up', await P.has('[data-pl="sleep"]'));
  const set = await P.prep(G => {
    const s = G.state.scholar, T = G.map.tiles;
    G.state.worldMonsters = []; G.state.otherVillages = []; G.simEcology = () => {};
    let at = null;
    for (let y = 1; y < T.length && !at; y++) for (let x = 1; x < T[y].length && !at; x++) if (/forest_floor|grove|meadow/.test(T[y][x].type) && G.isWildTile(x, y) && !G.isSafeTile(x, y)) at = { x, y };
    G.map.px = at.x; G.map.py = at.y;
    const t = T[at.y][at.x]; t.wildlife = { wild_boar: 2 }; t.trapShy = {};
    t.traps = [{ recipeId: 'pit_trap', mx: 4, my: 4, setDay: s.day, uses: 4, near: 1 }];
    G.state.codex.recipes.pit_trap = { level: 1 }; s.health = 100;
    return at;
  });
  await P.tap('[data-pl="sleep"]'); await P.page.waitForTimeout(1500); await P.sheets();
  await P.page.waitForSelector('.pl-place', { timeout: 10000 }).catch(() => {});
  const r = await P.page.evaluate(() => {
    const G = Scattering.Game, e = document.querySelector('.pl-line'), acts = [...document.querySelectorAll('.pl-place .pl-choice, .pl-place .pl-go, .pl-place .pl-foot-row button')].filter(q => q.getClientRects().length).map(q => q.getBoundingClientRect().bottom);
    let whole = false;
    if (e) { const w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode())) { const i = n.data.indexOf('next time.'); if (i < 0) continue; const g = document.createRange(); g.setStart(n, i); g.setEnd(n, i + 10); whole = g.getBoundingClientRect().bottom <= e.getBoundingClientRect().bottom + 1; break; } }
    return { whole, more: !!e && e.classList.contains('cut'), line: e && e.textContent.trim(), cut: e && e.scrollHeight > e.clientHeight + 1, health: G.state.scholar.health, low: Math.max(0, ...acts), inner: innerHeight, page: document.documentElement.scrollHeight, body: document.body.innerText.slice(0, 500) };
  });
  await P.shot('w5-trap-alive');
  ok('first light says what you did, why it hurt and what to do next time', !!r.line && /climb down into the pit/.test(r.line) && /alone/.test(r.line) && /damage/.test(r.line) && /from above next time/i.test(r.line), { set, r });
  ok('the wound is read whole; only the weight of the meat may wait behind "more"', r.whole && (!r.cut || r.more), r);
  ok('and it cost you (the night gives a little back)', r.health < 100, r.health);
  ok('what you can do stays on the one screen', r.low <= r.inner && r.page <= r.inner + 1, r);
};
