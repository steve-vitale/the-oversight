#!/usr/bin/env node
// test-landmarks-late-data.js (field lane, 2026-12-28): a run begun before
// early-variety.json is in still gets its landmarks. The browser loads that
// file on its own, last of the data; a browser script that started a run as
// soon as monsters.json was in found no landmarks. The game:
//   - init marks Game.dataReady only when every file is in (the browser
//     scripts wait on it, as the title does);
//   - ensureLandmarks places nothing and caches nothing while the file is
//     missing, then places this world's landmarks once it is in: the same
//     ones a run that had the file from the start gets.
// Non-goal seed 777.
// Usage: node scripts/test-landmarks-late-data.js
'use strict';
const path = require('path');
const K = require(path.join(__dirname, 'godpath', 'lib.js'));

let pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; process.stdout.write('ok - ' + name + '\n'); }
  else { fail++; process.stdout.write('FAIL - ' + name + (extra ? ' :: ' + extra : '') + '\n'); }
}
const J = (o) => JSON.stringify(o);
const shape = (ps) => ps.map(p => [p.kind, p.x, p.y, p.guardian || ''].join(':')).join(' ');

(async () => {
  const Game = await K.load({ seed: 777 });
  ok('init marks the data ready once every file is in', Game.dataReady === true && !!Game.data.earlyVariety, J(Game.dataReady));

  // The reference: this world's landmarks with the file in from the start.
  K.newRun(Game);
  const seed = Game.map.worldSeed;
  const ref = shape(Game.ensureLandmarks());
  ok('scene: the world has landmarks with the file in', ref.length > 0, ref);

  // The same world, begun while the file is not yet in.
  const ev = Game.data.earlyVariety;
  Game.state.pois = undefined; Game.state.poisSeed = undefined;
  Game.data.earlyVariety = null;
  const early = Game.ensureLandmarks();
  ok('the file not in: no landmarks yet', Array.isArray(early) && early.length === 0, J(early));
  ok('the file not in: nothing cached that would keep them away', Game.state.pois === undefined && Game.state.poisSeed === undefined, J([Game.state.pois, Game.state.poisSeed]));
  ok('the file not in: a landmark tile reads nothing, without an error', Game.landmarkAt(4, 4) === null && Game.landmarkHereLine() === '');

  Game.data.earlyVariety = ev;
  const late = Game.ensureLandmarks();
  ok('the file in: the landmarks are placed', late.length > 0, J(late));
  ok('the file in: the same landmarks the world always had', shape(late) === ref && Game.map.worldSeed === seed, J([shape(late), ref]));
  const lair = late.find(p => p.kind === 'lair');
  Game.map.px = lair.x; Game.map.py = lair.y;
  Game.landmarkArrive(lair.x, lair.y);
  ok('the file in: the den is found and named on arrival', Game.landmarkHereLine() === 'A den. Something big sleeps there.', J(Game.landmarkHereLine()));

  process.stdout.write(`\n${pass} passed, ${fail} failed\n`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
