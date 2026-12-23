#!/usr/bin/env node
// test-playloop-dry-well.js: with Haven's well dry (the cistern's clean side
// under a day's 2 L a mouth: the header's days of water), the play-loop
// bearer fills more bottles at the creek, since the bottles are its water at
// home too (the play loop has no Boil; w7's depth audit). With the well
// holding, three as before. PL_NODRYFILL=1 is the old bot. Runs the real
// play-loop presses (areaActions/areaPrepare/areaDo "Fill water (1L)") on a
// creek place, not a stub.
// Usage: node scripts/test-playloop-dry-well.js
'use strict';
const path = require('path');
const ROOT = path.resolve(__dirname, '..');
const K = require(path.join(ROOT, 'scripts', 'godpath', 'lib.js'));
const PL = require(path.join(ROOT, 'scripts', 'policies', 'playloop.js'));

let pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; process.stdout.write('ok - ' + name + '\n'); }
  else { fail++; process.stdout.write('FAIL - ' + name + (extra ? ' :: ' + extra : '') + '\n'); }
}
function withEnv(k, v, fn) { const was = process.env[k]; if (v == null) delete process.env[k]; else process.env[k] = v; try { return fn(); } finally { if (was == null) delete process.env[k]; else process.env[k] = was; } }

(async () => {
  const Game = await K.load({ seed: 61903 });
  K.newRun(Game);
  const v = Game.state.village, s = Game.state.scholar;
  const P = PL.field.surface(Game);
  // Stand on a creek with a water cell (Fill water (1L) on its board).
  let spot = null;
  for (let y = 0; y < Game.map.tiles.length && !spot; y++) for (let x = 0; x < Game.map.tiles[y].length && !spot; x++) {
    const t = Game.tileAt(x, y);
    if (!t || t.type !== 'creek') continue;
    Game.map.px = x; Game.map.py = y; s.mx = 4; s.my = 4;
    if ((P.areaActions() || []).some(a => a.label === 'Fill water (1L)')) spot = { x, y };
  }
  ok('setup: a creek whose board offers Fill water', !!spot);
  const mouths = (v.roster || []).length;
  const run = (clean, env) => withEnv('PL_NODRYFILL', env, () => {
    Game.map.px = spot.x; Game.map.py = spot.y; s.mx = 4; s.my = 4;
    v.water = { clean, dirty: 50 }; s.water = []; s.hydration = 100;
    const ctx = {};
    PL.staff.water(P, ctx);
    return { n: (s.water || []).length, fills: ctx.plWater || 0 };
  });
  const dry = run(0, null), wet = run(mouths * 4, null), old = run(0, '1');
  ok('well dry: the bearer fills ' + PL.staff.DRY_WELL_BOTTLES + ' bottles', dry.n === PL.staff.DRY_WELL_BOTTLES && dry.fills === PL.staff.DRY_WELL_BOTTLES, JSON.stringify(dry));
  ok('well holding: three, as before', wet.n === 3, JSON.stringify(wet));
  ok('PL_NODRYFILL=1: three with the well dry (the old bot)', old.n === 3, JSON.stringify(old));

  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
