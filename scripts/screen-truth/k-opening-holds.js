// A fight begun from across the ground is a fight (w15 2026-12-24). PREPARED:
// open grass, a turtle seven squares off that has seen you, one friend with you.
'use strict';
const { SCENES } = require('../screen-truth-check.js');
const setUp = (G) => {
  const s = G.state.scholar, v = G.state.village;
  const h = G.gardenHome ? G.gardenHome() : { x: 4, y: 4 };
  const at = [[1, 0], [0, 1], [-1, 0], [0, -1]].map(([x, y]) => ({ x: h.x + x, y: h.y + y })).find(t => G.tileAt(t.x, t.y) && !G.isSafeTile(t.x, t.y));
  s.day = 40; s.health = 100; s.insideHaven = false; G.state.systemArrived = true; G.state.systemAnimationShown = true;
  G.pendingEncounter = null; G.state.strangerNear = null; G.tbfight = null;
  G.map.px = at.x; G.map.py = at.y; s.mx = 0; s.my = 4;
  const real = G.genDetail;
  G.genDetail = function (x, y) { return x === at.x && y === at.y ? Array.from({ length: 9 }, () => Array(9).fill('grass')) : real.apply(this, arguments); };
  const friend = v.roster.find(x => x !== G.villagerId);
  v.party = [friend]; v.positions = Object.assign(v.positions || {}, { [friend]: { mx: 0, my: 3 } });
  const k = G.data.monsters.find(m => m.id === 'speedbump_turtle');
  G.state.worldMonsters = [{ id: k.id, tx: at.x, ty: at.y, wave: k.wave, mx: 7, my: 4, size: k.size, hp: k.hp[0], maxHp: k.hp[0], stance: 'territorial', warned: true, noticed: true, fearTurns: 0, veteran: false, variant: null, lostSight: 0 }];
  G.syncMonsterAlias();
};
SCENES['opening-holds'] = async (P, ok) => {
  await P.prep(setUp);
  await P.shot('opening-holds');
  await P.tap('[data-pl-sd="strike"]');
  await P.page.waitForTimeout(1500);
  await P.shot('opening-holds-fight');
  const w = await P.page.evaluate(() => { const f = Scattering.Game.tbfight; return { on: !!(f && !f.over), us: f ? f.fighters.filter(x => x.kind !== 'monster').length : 0, text: document.body.innerText }; });
  ok('touching Fight from seven squares off starts one', w.on, w.on);
  ok('your friend is in it', w.us === 2, w.us);
  ok('the screen does not say it came apart', !/It comes apart/i.test(w.text));
  // The way nearer is drawn as squares on the board: some of them are nearer it.
  const near = await P.page.evaluate(() => { const G = Scattering.Game, f = G.tbfight, p = f.fighters.find(x => x.kind === 'player'), m = f.fighters.find(x => x.kind === 'monster'); return { mine: G.tbIsPlayerTurn(), move: p.moveLeft, gap: G.fighterDistTo(m, p.mx, p.my) }; });
  ok('it is your turn, with steps to take toward it', near.mine && near.move > 0 && near.gap === 7 && /Your turn/.test(w.text), near);
};
