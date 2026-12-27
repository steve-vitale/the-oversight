'use strict';
// Rob the Dead on a stripped body (w10 2026-12-27). The button is off and
// says why; nothing is charged. With things on the body it is on, and one
// touch robs it.
// PREPARED: the bearer out in the wild on day 20 with grave_robber in a slot,
// an animal body placed by hand on the bearer's own cell, first stripped, then
// with a hide and meat on it.
const { SCENES } = require('../screen-truth-check.js');
const SEL = '[data-pl-sk="grave_robber.rob_grave"]';
const put = (G, items) => {
  const s = G.state.scholar;
  if (!G._robAt) {
    const h = G.gardenHome ? G.gardenHome() : { x: 4, y: 4 };
    G._robAt = [[1, 0], [0, 1], [-1, 0], [0, -1]].map(([x, y]) => ({ x: h.x + x, y: h.y + y })).find(t => G.tileAt(t.x, t.y) && !G.isSafeTile(t.x, t.y));
    s.day = 20; s.health = 100; s.kcal = 2500; s.insideHaven = false; G.state.systemArrived = true; G.state.systemAnimationShown = true;
    G.pendingEncounter = null; G.state.strangerNear = null; G.tbfight = null; G.state.worldMonsters = [];
    G.map.px = G._robAt.x; G.map.py = G._robAt.y;
    s.abilities = (s.abilities || []).filter(a => (a.id || a) !== 'grave_robber').concat([{ id: 'grave_robber', name: 'Grave Robber', level: 1, xp: 0 }]);
  }
  G.state.corpses = [{ id: 'scene_body', kind: 'monster', name: 'Coyote', monsterName: 'Coyote', node: { x: G.map.px, y: G.map.py }, mx: s.mx ?? 4, my: s.my ?? 4, dayDied: s.day, items, looted: !items.some(i => i.units > 0) }];
  const a = (G.activatableAbilities() || []).find(x => x.id === 'grave_robber.rob_grave');
  return { available: a && a.available, why: a && a.why, clock: s.dayTicks, pack: s.inventory.length };
};
SCENES['a-rob-stripped'] = async (P, ok) => {
  // In view: inside the viewport and every scrolling panel around it.
  const btn = () => P.page.evaluate((sel) => {
    const e = [...document.querySelectorAll(sel)].find(x => x.getClientRects().length); if (!e) return null;
    const b = e.getBoundingClientRect(); let top = 0, bottom = innerHeight;
    for (let a = e.parentElement; a && a !== document.body; a = a.parentElement) { if (/(auto|scroll|hidden)/.test(getComputedStyle(a).overflowY)) { const r = a.getBoundingClientRect(); top = Math.max(top, r.top); bottom = Math.min(bottom, r.bottom); } }
    return { text: e.innerText.replace(/\s+/g, ' '), disabled: e.disabled, inView: b.top >= top - 1 && b.bottom <= bottom + 1, panel: [Math.round(top), Math.round(bottom)] };
  }, SEL);
  // Read down to it with real touch swipes, as a player would.
  const reveal = async () => { for (let i = 0; i < 12; i++) { const l = await btn(); if (!l || l.inView) return; const mid = (l.panel[0] + l.panel[1]) / 2, span = Math.max(40, (l.panel[1] - l.panel[0]) * 0.5); await P.swipe(195, mid + span / 2, 195, mid - span / 2); } };
  const fits = () => P.page.evaluate(() => ({ page: document.documentElement.scrollHeight, inner: innerHeight, wide: document.documentElement.scrollWidth <= innerWidth }));
  await P.tap('[data-pl="setout"]'); await P.sheets();
  const r0 = await P.prep(put, [{ name: 'Coyote hide', plantId: 'hide_coyote', kg: 0.8, units: 0 }]);
  ok('prepared: a stripped body here, Rob the Dead not offered', r0 && r0.available === false && r0.why === 'The body here is already stripped.', r0);
  await P.page.waitForTimeout(800);
  if (!(await P.has(SEL))) await P.tap('*', 'More here');
  await P.page.waitForTimeout(400);
  await reveal();
  const b0 = await btn();
  await P.shot('a-rob-stripped-0');
  ok('the button is off and says the body is already stripped', !!b0 && b0.disabled && /already stripped/.test(b0.text) && b0.inView, b0);
  const f0 = await fits(); ok('the screen fits the phone', f0.page <= f0.inner + 1 && f0.wide, f0);
  const c0 = await P.prep((G) => ({ clock: G.state.scholar.dayTicks }));
  ok('nothing charged while it sits there', c0.clock === r0.clock, { before: r0.clock, after: c0.clock });
  const r1 = await P.prep(put, [{ name: 'Coyote hide', plantId: 'hide_coyote', kg: 0.8, units: 1 }, { name: 'Coyote meat', plantId: 'meat_coyote', kg: 0.5, units: 1, kcalEach: 300 }]);
  ok('control: things on the body, Rob the Dead offered', r1 && r1.available === true, r1);
  await P.page.waitForTimeout(600);
  if (!(await P.has(SEL))) await P.tap('*', 'More here');
  await P.page.waitForTimeout(400);
  await reveal();
  const b1 = await btn();
  ok('control: the button is on', !!b1 && !b1.disabled && b1.inView, b1);
  await P.tap(SEL);
  await P.page.waitForTimeout(800);
  const d = await P.prep((G) => ({ looted: (G.state.corpses[0] || {}).looted === true, pack: G.state.scholar.inventory.length, clock: G.state.scholar.dayTicks }));
  await P.shot('a-rob-stripped-1');
  ok('control: one touch robs the body into the pack', d.looted && d.pack > r1.pack, d);
};
