'use strict';
// A hostile person's telegraphed strike is danger, the same as a monster's.
// tbDangerCells used to skip every fighter that was not kind 'monster', so
// villager AI and anything else reading it stood in an alien's marked 3x3.
const K = require('./lib'), T = K.reporter('hostile-danger-cells');
(async () => {
  const G = await K.load({ seed: Number(process.env.SEED || 7) });
  K.newRun(G);
  const mf = K.fight(G, (G.data.monsters.find(m => m.wave === 1) || {}).id, { px: 2, py: 4, mx: 7, my: 7 });
  T.ok('a real fight is open', !!mf && !!G.tbfight);
  const cells = [{ cx: 3, cy: 3 }, { cx: 3, cy: 4 }, { cx: 4, cy: 4 }];
  const hostile = { key: 'h_probe', kind: 'hostile', alive: true, mx: 5, my: 4, hp: 50, maxHp: 50,
    telegraph: { kind: 'apHeavy', cells, dmg: 18, turnsLeft: 1 } };
  G.tbfight.fighters.push(hostile);
  const d = G.tbDangerCells();
  T.ok('every cell of a hostile heavy strike is danger', cells.every(c => d.has(c.cx + ',' + c.cy)), [...d].join(' '));
  T.ok('excluding the hostile itself removes its cells', !G.tbDangerCells('h_probe').has('3,3'));
  hostile.alive = false;
  T.ok('a dead hostile marks nothing', !G.tbDangerCells().has('3,3'));
  hostile.alive = true; hostile.kind = 'villager';
  T.ok('control: an ally with a stray telegraph is not danger', !G.tbDangerCells().has('3,3'));
  T.done();
})().catch(e => { console.error(e); process.exitCode = 1; });
