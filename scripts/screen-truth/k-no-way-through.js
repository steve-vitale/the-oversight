// A tiger two squares wide behind trees it cannot pass (w14 2026-12-26, from w5's
// saved fight): the card's run says it has no way through and gets you clear at one
// tap. PREPARED: the trees, the tiger and where both stand; the taps are real.
'use strict';
const { SCENES } = require('../screen-truth-check.js');
const setUp = (G, who) => {
  const [id, bx, by] = who || ['sweeps_week', 1, 1], s = G.state.scholar, h = G.gardenHome ? G.gardenHome() : { x: 4, y: 4 };
  // Away from Haven: beside it a fight is played on the grid, not as choices. Not the world's edge.
  let at = null;
  for (let y = 1; y < 8; y++) for (let x = 1; x < 8; x++) if (!at && Math.max(Math.abs(x - h.x), Math.abs(y - h.y)) >= 3 && !G.isSafeTile(x, y) && G.isWildTile(x, y)) at = { x, y };
  s.day = 20; s.health = 100; s.insideHaven = false; G.state.systemArrived = true; G.state.systemAnimationShown = true;
  G.pendingEncounter = null; G.state.strangerNear = null; G.tbfight = null; G.state.worldMonsters = []; G.state.village.party = [];
  G.map.px = at.x; G.map.py = at.y;
  const rows = ['........#', '#..##....', '#..#.#...', '..#..#.##', '...#.#.##', '......#..', '..####...', '.....#...', '.........'], d = G.genDetail(at.x, at.y);
  for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) d[y][x] = rows[y][x] === '#' ? 'tree' : null;
  s.mx = 4; s.my = 4; s.monster = { id, mx: bx, my: by };
  if (who) { G.ensureMonsterEntry(id).stage = 'slain'; s.inventory = [{ id: 'w14_stones', name: 'river stones', units: 1, kg: 40 }]; } // known, and you are laden
  G.startCombat(id);
  const f = G.tbfight, m = f.fighters.find(q => q.kind === 'monster'), p = G.tbFighter('p');
  f.fighters = f.fighters.filter(q => q === m || q === p); f.order = ['p', m.key]; f.turnIdx = 0;
  Object.assign(m, { mx: bx, my: by, telegraph: null, stunned: 0 }); Object.assign(p, { mx: 4, my: 4, hp: 100, acted: false, moveLeft: 3 });
};
const run = (P, id = '^="escape:"') => P.page.evaluate(id => {
  const b = document.querySelector(`[data-pl-fc${id}]`), r = b && b.getBoundingClientRect(), t = b && b.querySelector('small');
  return { text: b ? b.textContent : '', whole: !!t && t.scrollHeight <= t.clientHeight + 2, inView: !!r && r.top >= 0 && r.bottom <= innerHeight, over: document.scrollingElement.scrollHeight - innerHeight, edge: !!document.querySelector('.pl-run'), card: Scattering.Game.fightInPlace() };
}, id);
SCENES['no-way-through'] = async (P, ok) => {
  await P.prep(setUp);
  await P.page.waitForFunction(() => Scattering.Game.tbfight && Scattering.Game.tbIsPlayerTurn(), null, { timeout: 60000 });
  await P.page.waitForTimeout(3500); await P.sheets(); // the beast's entrance
  let v = await run(P);
  await P.shot('no-way-through-1-card');
  ok('the run says it has no way through, and that you get clear', v.card && /It has no way through to you\. You get clear\./.test(v.text), v);
  ok('whole, in view, on one screen', v.whole && v.inView && v.over <= 1, v);
  ok('standing inside the board, no edge "Run for it" beside the card', !v.edge, v);
  await P.page.evaluate(() => { const G = Scattering.Game, p = G.tbFighter('p'); p.mx = G.state.scholar.mx = 4; p.my = G.state.scholar.my = 0; window.dispatchEvent(new Event('resize')); });
  await P.prep(() => {}); await P.page.waitForTimeout(600); v = await run(P);
  ok('nor standing at the edge: the card\'s run is the way out', !!v.text && !v.edge, v);
  await P.tap('[data-pl-fc^="escape:"]');
  await P.page.waitForTimeout(900);
  const a = await P.page.evaluate(() => { const G = Scattering.Game; return { over: !G.tbfight || G.tbfight.over, hp: G.state.scholar.health, log: G.log.slice(0, 8).concat(G.log.slice(-8)).join(' | ') }; });
  await P.shot('no-way-through-2-clear');
  ok('one tap and you are clear, unhurt', a.over && a.hp === 100, a);
};
// The same trees, and an animal that need not walk to you: the Reunion gives you
// your own move back from wherever it stands. Laden, so it is the longest line the run has.
SCENES['shut-off-not-safe'] = async (P, ok) => {
  await P.prep(setUp, ['reunion', 1, 1]);
  await P.page.waitForFunction(() => Scattering.Game.tbfight && Scattering.Game.tbIsPlayerTurn(), null, { timeout: 60000 });
  await P.page.waitForTimeout(3500); await P.sheets();
  if (!(await run(P, '="escape:haul"')).text) await P.tap('[data-pl-fcmore]'); // dropping the pack is the one on the card
  await P.page.waitForTimeout(400);
  const v = await run(P, '="escape:haul"');
  await P.shot('shut-off-not-safe');
  ok('it cannot walk to you, it can hurt you from there, and you do not get clear', /It can't walk to you, but can still hurt you\. You don't get clear: it tires after/.test(v.text) && !/no way through|You get clear/.test(v.text), v);
  ok('whole, in view, on one screen', v.whole && v.inView && v.over <= 1, v);
};
