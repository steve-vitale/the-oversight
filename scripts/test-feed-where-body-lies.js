#!/usr/bin/env node
// test-feed-where-body-lies.js (w9 2026-12-25, the lead's call): in a
// starving village a corrupted villager may feed on the dead
// (corruption.js npcCannibalTick), but only on a body lying where they are.
// It used to take any unburied body at any distance.
//   1. the only body lies away from Haven, the corrupted one is at Haven:
//      no feeding, however many hungry dawns;
//   2. the same body, the corrupted one standing on its node: they feed;
//   3. a body at Haven, the corrupted one at Haven: they feed (control:
//      the tick still runs);
//   4. a body where they stand and two far off: only the near one, ever.
// Prepared scenes on non-goal seed 64063 (starving village stubbed, one
// corrupted resident, every other resident clean).
// Usage: node scripts/test-feed-where-body-lies.js
'use strict';
const path = require('path');
const K = require(path.join(__dirname, 'godpath', 'lib.js'));

let pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; process.stdout.write('ok - ' + name + '\n'); }
  else { fail++; process.stdout.write('FAIL - ' + name + (extra ? ' :: ' + extra : '') + '\n'); }
}
const J = (o) => JSON.stringify(o);

(async () => {
  const Game = await K.load({ seed: 64063 });
  K.newRun(Game);
  const v = Game.state.village;
  const roster = (v.roster || []).filter(id => id !== Game.villagerId);
  ok('scene: residents', roster.length >= 6, J(roster));
  const hav = Game.havenNodeXY();
  const eater = roster[0];
  v.corruption = {}; for (const id of roster) v.corruption[id] = 0; v.corruption[eater] = 60;
  Game.starvingVillage = () => true;
  Game.dayPart = 0;
  const dawns = (n) => { for (let i = 0; i < n; i++) { Game.dayPart = 0; Game.npcCannibalTick(); } };
  const far = { x: hav.x + 2, y: hav.y + 1 };

  // 1. The only body lies away; the eater is at Haven.
  Game.npcSetNode(eater, hav.x, hav.y);
  const c1 = Game.registerDeath({ kind: 'villager', villagerId: roster[1], name: Game.displayName(roster[1]), cause: 'a Black Bear', node: far, mx: 4, my: 4 });
  ok('scene: the body lies away', !!c1 && c1.node.x === far.x && c1.node.y === far.y, c1 && J(c1.node));
  dawns(200);
  ok('away body, eater at Haven: nobody feeds on it', !c1.npcFed && !c1.butchered, J([c1.npcFed, c1.butchered]));

  // 2. The eater stands where the body lies.
  Game.npcSetNode(eater, far.x, far.y);
  dawns(200);
  ok('eater on the body\'s node: they feed', c1.npcFed === eater, J(c1.npcFed));

  // 3. Control: a body at Haven, the eater at Haven.
  Game.npcSetNode(eater, hav.x, hav.y);
  const c3 = Game.registerDeath({ kind: 'villager', villagerId: roster[2], name: Game.displayName(roster[2]), cause: 'hunger', node: { x: hav.x, y: hav.y }, mx: 4, my: 4 });
  dawns(200);
  ok('control: body and eater at Haven, they feed', c3.npcFed === eater, J(c3.npcFed));

  // 4. A body where they stand and two far away: only the near one, ever.
  Game.npcSetNode(eater, hav.x, hav.y);
  const nearB = Game.registerDeath({ kind: 'villager', villagerId: roster[3] || 'nobody_a', name: 'Near', cause: 'hunger', node: { x: hav.x, y: hav.y }, mx: 4, my: 4 });
  const farB = [roster[4] || 'nobody_b', roster[5] || 'nobody_c'].map((id, i) => Game.registerDeath({ kind: 'villager', villagerId: id, name: 'Far ' + i, cause: 'a Black Bear', node: { x: far.x, y: far.y + i }, mx: 4, my: 4 }));
  let nearFed = 0;
  for (let i = 0; i < 300; i++) { Game.dayPart = 0; Game.npcCannibalTick(); if (nearB.npcFed) { nearFed++; nearB.npcFed = null; nearB.butchered = false; } }
  ok('near and far bodies: the near one is fed on', nearFed > 0, J(nearFed));
  ok('near and far bodies: the far ones never', farB.every(c => !c.npcFed && !c.butchered), J(farB.map(c => [c.node, c.npcFed])));

  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
