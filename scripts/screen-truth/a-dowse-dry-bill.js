// A press that does not take says only what it cost (w10 2026-12-27).
// Dowsing on dry ground spends its food (as designed) and finds nothing;
// its bill line used to read "food becomes dowsing", told as a success.
// PREPARED: the bearer out in the wild on day 20 with dowsing in a slot,
// and no water anywhere on the map.
'use strict';
const { SCENES } = require('../screen-truth-check.js');
SCENES['a-dowse-dry-bill'] = async (P, ok) => {
  await P.tap('[data-pl="setout"]'); await P.sheets();
  const r = await P.prep((G) => {
    const s = G.state.scholar, h = G.gardenHome ? G.gardenHome() : { x: 4, y: 4 };
    s.day = 20; s.health = 100; s.kcal = 2500; s.insideHaven = false; G.state.systemArrived = true; G.state.systemAnimationShown = true;
    G.pendingEncounter = null; G.state.strangerNear = null; G.tbfight = null; G.state.worldMonsters = [];
    for (const row of G.map.tiles) for (const t of row) if (t.type !== 'haven' && /creek|river|pond|lake|wetland|spring|water/.test(t.type)) t.type = 'grove';
    const at = [[1, 0], [0, 1], [-1, 0], [0, -1]].map(([x, y]) => ({ x: h.x + x, y: h.y + y })).find(t => G.tileAt(t.x, t.y) && !G.isSafeTile(t.x, t.y));
    G.map.px = at.x; G.map.py = at.y;
    s.abilities = (s.abilities || []).filter(a => (a.id || a) !== 'dowsing').concat([{ id: 'dowsing', name: 'Dowsing', level: 1, xp: 0 }]);
    const a = (G.activatableAbilities() || []).find(x => x.id === 'dowsing');
    return { available: a && a.available, why: a && a.why, kcal: s.kcal };
  });
  ok('dowsing is offered and pressable', r && r.available === true, r);
  await P.page.waitForTimeout(800);
  if (!(await P.has('[data-pl-sk="dowsing"]'))) await P.tap('*', 'More here');
  await P.tap('[data-pl-sk="dowsing"]');
  await P.page.waitForTimeout(800);
  // What the screen shows, read from the page as drawn (not the log).
  const d = await P.page.evaluate(() => ({ kcal: Scattering.Game.state.scholar.kcal, screen: document.body.innerText.replace(/\s+/g, ' ') }));
  await P.shot('a-dowse-dry-bill');
  const spent = Math.round(r.kcal - d.kcal);
  ok('play loop: the stick hangs still and the place line says so', spent > 0 && /The stick hangs still/.test(d.screen), { spent, screen: d.screen.slice(0, 400) });
  ok('play loop: nothing on screen says the food became dowsing', !/food becomes dowsing/.test(d.screen));
  // Classic view: the ability bar's press shows its notices in the message box.
  await P.prep((G) => { G.state.scholar.kcal = 2500; });
  await P.tap('[data-pl="menu"]'); await P.tap('[data-pl-menu="classic"]'); await P.sheets();
  await P.page.waitForTimeout(800);
  if (!(await P.has('[data-ab="dowsing"]'))) await P.tap('button', 'Actions');
  await P.tap('[data-ab="dowsing"]');
  await P.page.waitForTimeout(800);
  const c = await P.page.evaluate(() => ({ kcal: Scattering.Game.state.scholar.kcal, screen: document.body.innerText.replace(/\s+/g, ' ') }));
  await P.shot('a-dowse-dry-bill-classic');
  const spent2 = Math.round(2500 - c.kcal);
  ok('classic: the bill on screen states the food it took', spent2 > 0 && c.screen.includes(`(\u2212${spent2} kcal spent.)`), { spent2, screen: c.screen.slice(0, 900) });
  ok('classic: nothing on screen says the food became dowsing', !/food becomes dowsing/.test(c.screen));
};
