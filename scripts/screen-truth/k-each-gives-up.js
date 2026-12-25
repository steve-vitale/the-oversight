// Four people have come for you: one is on their knees, one is running, two
// are still in it (w15 2026-12-24). PREPARED: open grass, two beside you who
// have had enough, one of them held by the feet;
// the game then plays their turns itself.
'use strict';
const { SCENES } = require('../screen-truth-check.js');
const setUp = (G) => {
  const s = G.state.scholar, v = G.state.village;
  const h = G.gardenHome ? G.gardenHome() : { x: 4, y: 4 };
  const at = [[1, 0], [0, 1], [-1, 0], [0, -1]].map(([x, y]) => ({ x: h.x + x, y: h.y + y })).find(t => G.tileAt(t.x, t.y) && !G.isSafeTile(t.x, t.y));
  s.day = 40; s.health = 80; s.insideHaven = false; G.state.systemArrived = true; G.state.systemAnimationShown = true;
  G.pendingEncounter = null; G.state.strangerNear = null; G.tbfight = null; G.state.worldMonsters = []; v.party = [];
  G.map.px = at.x; G.map.py = at.y; s.mx = 4; s.my = 4;
  const real = G.genDetail;
  G.genDetail = function (x, y) { return x === at.x && y === at.y ? Array.from({ length: 9 }, () => Array(9).fill('grass')) : real.apply(this, arguments); };
  for (const id of v.roster) if (id !== G.villagerId) v.trust[id] = 15;
  G.startVillageUprising('the thefts');
  const f = G.tbfight, hs = f.fighters.filter(x => x.kind === 'hostile'), p = f.fighters.find(x => x.kind === 'player');
  p.mx = 4; p.my = 4;
  [[5, 4], [4, 5], [2, 2], [7, 7]].forEach(([x, y], i) => { if (hs[i]) { hs[i].mx = x; hs[i].my = y; hs[i]._begged = hs[i]._talked = true; } });
  hs[0].hp = hs[1].hp = Math.round(hs[0].maxHp * 0.1); hs[0]._bound = 3;
  G.render && G.render();
};
const mine = (P) => P.page.waitForFunction(() => Scattering.Game.tbfight && Scattering.Game.tbIsPlayerTurn(), null, { timeout: 60000 });
SCENES['each-gives-up'] = async (P, ok) => {
  await P.prep(setUp);
  await mine(P);
  const look = () => P.page.evaluate(() => { const f = Scattering.Game.tbfight, hs = f ? f.fighters.filter(x => x.villagerId && x.kind !== 'player') : []; return { on: !!(f && !f.over), kinds: hs.map(x => [x.name.split(' ')[0], x.kind, !!x._running, !!x.fled]), board: [...document.querySelectorAll('[data-ent^="kneel:"]')].map(x => x.textContent), puffs: document.querySelectorAll('.preybadge').length, text: document.body.innerText }; });
  let w = await look();
  if (!w.kinds.some(x => x[2])) { await P.tap('#c-wait'); await P.page.waitForTimeout(400); await mine(P); w = await look(); }
  await P.page.waitForTimeout(600);
  await P.shot('each-gives-up');
  const knelt = w.kinds.find(x => x[1] === 'kneeling'), runs = w.kinds.find(x => x[2]);
  ok('one kneels, one runs, and the fight is still on', w.on && knelt && runs, w.kinds);
  ok('whoever gave up is still on the board, by name', !!knelt && w.board.length === 1 && w.board[0].includes(knelt[0]), w.board);
  ok('whoever is running is seen to run', w.puffs === 1, w.puffs);
};
