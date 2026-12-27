// A friend who is no use from where they stand says so, and a word keeps them
// (w14 2026-12-24). PREPARED: a Network mast that has no square to step to, one
// friend with you too hurt to go in, and it is your turn after they have spoken.
'use strict';
const { SCENES } = require('../screen-truth-check.js');
const setUp = (G) => {
  const s = G.state.scholar, v = G.state.village;
  const h = G.gardenHome ? G.gardenHome() : { x: 4, y: 4 };
  const at = [[1, 0], [0, 1], [-1, 0], [0, -1]].map(([x, y]) => ({ x: h.x + x, y: h.y + y })).find(t => G.tileAt(t.x, t.y) && !G.isSafeTile(t.x, t.y));
  s.day = 40; s.health = 91; s.insideHaven = false; G.state.systemArrived = true; G.state.systemAnimationShown = true;
  G.pendingEncounter = null; G.state.strangerNear = null; G.tbfight = null;
  G.map.px = at.x; G.map.py = at.y; s.mx = 0; s.my = 0;
  const real = G.genDetail, ground = Array.from({ length: 9 }, () => Array(9).fill('grass'));
  ground[7][5] = ground[6][5] = 'bigtree'; ground[7][6] = ground[6][6] = ground[7][7] = ground[6][7] = ground[7][8] = ground[6][8] = ground[8][5] = 'bigtree';
  ground[7][7] = ground[8][8] = ground[7][8] = ground[8][7] = 'grass';
  G.genDetail = function (x, y) { return x === at.x && y === at.y ? ground : real.apply(this, arguments); };
  // Someone neither bold nor careful: the bold would walk in, hurt or not.
  const steady = x => G.fighterState(x, { hp: 52, maxHp: 100, foeId: 'network_tower' }).curve.aiTag === 'helpful';
  const friend = v.roster.find(x => x !== G.villagerId && steady(x));
  v.party = [friend]; v.health = Object.assign(v.health || {}, { [friend]: 52 }); v.positions = Object.assign(v.positions || {}, { [friend]: { mx: 1, my: 1 } });
  s.monster = { id: 'network_tower', mx: 7, my: 7 };
  G.startCombat('network_tower');
  const f = G.tbfight, m = f.fighters.find(x => x.kind === 'monster'), a = f.fighters.find(x => x.villagerId === friend);
  Object.assign(m, { mx: 7, my: 7, telegraph: null }); Object.assign(a, { mx: 1, my: 1, hp: 52 });
  f.round = 6; G._ofUseFriend = friend;
};
SCENES['of-use'] = async (P, ok) => {
  await P.prep(setUp);
  const read = () => P.page.evaluate(() => { const G = Scattering.Game, f = G.tbfight, a = f && f.fighters.find(x => x.villagerId === G._ofUseFriend); return { on: !!(f && !f.over), mine: !!f && G.tbIsPlayerTurn(), leaving: !!(a && a.leaving), fled: !!(a && a.fled), bid: !!(a && a.bid), move: f ? G.tbFighter('p').moveLeft : null, acted: f ? G.tbFighter('p').acted : null, row: !!document.querySelector('[data-pl-fc="free:stay"]'), text: document.body.innerText, over: document.scrollingElement.scrollHeight - innerHeight }; });
  // Whoever is quicker goes first: from your first turn on, and nothing said yet.
  await P.page.waitForFunction(() => Scattering.Game.tbIsPlayerTurn() && Scattering.Game.tbFighter('p').moveLeft > 0, null, { timeout: 60000 });
  await P.prep(G => { G.tbfight.fighters.find(x => x.villagerId === G._ofUseFriend).leaving = null; });
  await P.sheets(); let r = await read();
  ok('nobody has said anything yet, so nothing is asked', r.on && r.mine && !r.leaving && !r.row, { on: r.on, mine: r.mine, leaving: r.leaving, row: r.row });
  // One whole round at a time: your turn, theirs, and yours again.
  for (let i = 0; i < 4 && !r.leaving && !r.fled; i++) {
    const was = await P.page.evaluate(() => Scattering.Game.tbfight.round);
    await P.tap('[data-pl-fc="end:hold"]');
    await P.page.waitForFunction(n => { const G = Scattering.Game, f = G.tbfight; return f && f.round > n && G.tbIsPlayerTurn() && G.tbFighter('p').moveLeft > 0 && document.querySelector('[data-pl-fc="end:hold"]'); }, was, { timeout: 60000 });
    await P.sheets(); await P.page.waitForTimeout(400); r = await read();
  }
  await P.shot('of-use-going');
  ok('they have said they are going, and are still here', r.leaving && !r.fled, { leaving: r.leaving, fled: r.fled });
  ok('the screen says why', /too hurt to go in close/.test(r.text));
  ok('asking them to stay is up front', r.row);
  ok('everything fits the one screen', r.over <= 0, r.over);
  // The classic grid asks the same thing.
  const grid = on => P.page.evaluate(v => { if (v) localStorage.setItem('oversight.fightgrid', 'on'); else localStorage.removeItem('oversight.fightgrid'); Scattering.ui.rerender(); const b = document.getElementById('c-stay'); return b && b.innerText; }, on);
  const asks = await grid(true);
  ok('the classic grid asks it too', /Ask .+ to stay/.test(asks || ''), asks);
  await grid(false);
  const was = { move: r.move, acted: r.acted };
  await P.tap('[data-pl-fc="free:stay"]');
  await P.page.waitForTimeout(600);
  r = await read();
  await P.shot('of-use-stays');
  ok('a touch keeps them, and costs no step and no act', r.bid && !r.leaving && !r.fled && r.move === was.move && r.acted === was.acted, { bid: r.bid, move: r.move, was });
};
