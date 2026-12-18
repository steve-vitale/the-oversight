#!/usr/bin/env node
// Loom moves the board, it does not freeze the fight (broken-build search
// 2026-12-17 #6: Fear Aura's Loom every other turn held a hushwolf for
// twelve turns at 0 HP lost, against 88-94 lost waiting; Steve: "It should
// be a fight. A hard one." and "control must change the board, not the
// numbers."). Proves on the real engine (abilityActions.js fear_aura.loom,
// game.js tbMonsterTurn):
//   a Loom makes the monster give ground (up to two squares farther from
//   you) and lose its next round; one with no ground left to give is
//   cornered: it does not hesitate, and no later Loom freezes it; looming
//   every turn is no longer free (the lab's twelve turns cost HP).
'use strict';
const K = require('./lib'), T = K.reporter('loom-board');
(async () => {
  const G = await K.load({ seed: 9501 }); K.newRun(G);
  K.giveAbility(G, 'fear_aura', { force: true });
  const mf = K.fight(G, 'hushwolf', { hp: 100, px: 3, py: 4, mx: 4, my: 4 });
  const pf = G.tbFighter('p');
  const cheb = () => Math.max(Math.abs(mf.mx - pf.mx), Math.abs(mf.my - pf.my));
  const d0 = cheb();
  while (G.tbfight && !G.tbfight.over && !G.tbIsPlayerTurn()) G.tbPlayerWait();
  const ok1 = G.useAbility('fear_aura', 'loom');
  const d1 = cheb();
  T.ok('a Loom: it gives ground, up to two squares, and loses its next round', ok1 && d1 > d0 && d1 - d0 <= 2 && mf.loomHesitate === true && !mf.loomCornered, JSON.stringify({ d0, d1, h: mf.loomHesitate }));
  // Loom has its own pace (a refused Loom every other turn): wait for a
  // turn on which it is taken.
  const loomAgain = () => {
    for (let i = 0; i < 12; i++) {
      let g = 0; while (G.tbfight && !G.tbfight.over && !G.tbIsPlayerTurn() && g++ < 20) G.tbPlayerWait();
      if (G.useAbility('fear_aura', 'loom')) return true;
      G.tbPlayerWait();
    }
    return false;
  };
  // Put it in the far corner with you beside it: no ground to give.
  const gm = G.tbGridMax();
  const corner = () => { mf.mx = gm; mf.my = gm; pf.mx = gm - 1; pf.my = gm - 1; mf.loomHesitate = false; };
  let g = 0; while (G.tbfight && !G.tbfight.over && !G.tbIsPlayerTurn() && g++ < 20) G.tbPlayerWait();
  corner();
  let took = G.useAbility('fear_aura', 'loom');
  if (!took) { G.tbPlayerWait(); g = 0; while (G.tbfight && !G.tbfight.over && !G.tbIsPlayerTurn() && g++ < 20) G.tbPlayerWait(); corner(); took = G.useAbility('fear_aura', 'loom'); }
  T.ok('cornered: it does not hesitate, and is marked cornered', took && mf.loomCornered === true && !mf.loomHesitate, JSON.stringify({ took, c: mf.loomCornered, h: mf.loomHesitate, m: [mf.mx, mf.my], p: [pf.mx, pf.my] }));
  const took2 = loomAgain();
  T.ok('cornered once, no later Loom freezes it', took2 && !mf.loomHesitate);
  // The lab's own loop: twelve turns of Looming against a fresh wolf.
  G.tbfight = null;
  const m2 = K.fight(G, 'hushwolf', { hp: 100, px: 3, py: 4, mx: 4, my: 4 });
  const p2 = G.tbFighter('p'), hp0 = p2.hp;
  let turns = 0;
  for (let i = 0; i < 60 && G.tbfight && !G.tbfight.over && turns < 12; i++) {
    if (!G.tbIsPlayerTurn()) { G.tbPlayerWait(); continue; }
    turns++;
    if (!G.useAbility('fear_aura', 'loom')) G.tbPlayerWait();
  }
  T.ok('looming every turn is no longer a free stall: it costs HP', hp0 - (G.tbFighter('p') || p2).hp > 0 && m2.loomCornered, JSON.stringify({ lost: hp0 - (G.tbFighter('p') || p2).hp }));
  T.done();
})().catch(e => { console.error(e); process.exitCode = 1; });
