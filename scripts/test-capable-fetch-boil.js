#!/usr/bin/env node
// test-capable-fetch-boil.js: the capable bot hauls and boils its own water
// when Haven's well is dry (w7's depth audit: the hearth boils creek water at
// 6 L a log, a muster closes the woodlot, the clean side runs dry with creek
// water held, and the capable bearer sat at Haven at 0 hydration for 20 days
// a run). Warned thirsty with an empty pack and the well dry, the bearer
// travels to the nearest water the map shows, fills bottles, walks home and
// boils them at the hearth, then drinks. CAP_NOFETCH=1 is the old bot.
// Usage: node scripts/test-capable-fetch-boil.js
'use strict';
const path = require('path');
const ROOT = path.resolve(__dirname, '..');
const K = require(path.join(ROOT, 'scripts', 'godpath', 'lib.js'));
const CAP = require(path.join(ROOT, 'scripts', 'policies', 'capable.js'));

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
  // On this seed Haven's own creek (4,5) is a hard one (needs a bridge), so
  // the north grove is made an open creek the map shows.
  const near = Game.tileAt(4, 5);
  ok('setup: the creek beside Haven needs a bridge (skipped)', near && near.type === 'creek' && near.needsBridge && !near.bridged);
  const t = Game.tileAt(4, 3);
  t.type = 'creek'; t.revealed = true; t.needsBridge = false; delete t.blockFrom;
  const setup = (clean) => {
    Game.map.px = 4; Game.map.py = 4; s.mx = 4; s.my = 4;
    v.water = { clean, dirty: 60 }; v.wood = 0;
    s.water = []; s.hydration = 20; s.kcal = 2000; s.health = 100;
  };
  const run = (env, clean) => withEnv('CAP_NOFETCH', env, () => {
    setup(clean);
    const ctx = {};
    const r = CAP.fetchAndBoil(Game, ctx);
    return { r, at: Game.map.px + ',' + Game.map.py, home: Game.playerAtHaven(), hyd: s.hydration, bottles: (s.water || []).map(b => b.quality), ctx };
  });
  const a = run(null, 0);
  ok('well dry: the bearer hauls from the creek and is home again', a.r === true && a.home && a.ctx.capFetchFilled >= 1, JSON.stringify(a));
  ok('well dry: the haul is boiled at the hearth and drunk', a.ctx.capFetchBoiled === 1 && a.hyd > 20 && a.bottles.every(q => q === 'clean'), JSON.stringify(a));
  const b = run('1', 0);
  ok('CAP_NOFETCH=1: the bearer stays dry (the old bot)', b.r === false && b.hyd === 20 && !b.bottles.length, JSON.stringify(b));
  const c = run(null, 10);
  ok('well holding clean water: no haul', c.r === false && !c.ctx.capFetchNeed, JSON.stringify(c));
  // Through the heed rule a player follows: warned thirsty at Haven.
  setup(0);
  const ctx = {};
  CAP.heedWarnings(Game, ctx);
  ok('heed: warned thirsty at a dry well, the bearer fetches and boils', ctx.capFetchBoiled === 1 && s.hydration > 20, JSON.stringify(ctx));
  // One clean bottle left: drunk at the warning, and the haul goes out too
  // (one bottle is gone by morning; the night takes about 60).
  setup(0);
  s.water = [{ quality: 'clean', source: 'test' }];
  const ctx2 = {};
  CAP.heedWarnings(Game, ctx2);
  ok('heed: one bottle left at a dry well, drunk and the haul goes out', ctx2.capFetchBoiled === 1 && (s.water || []).length >= 1 && s.hydration >= 60, JSON.stringify({ ctx2, hyd: s.hydration, n: (s.water || []).length }));
  // Two bottles left: drunk, no haul.
  setup(0);
  s.water = [{ quality: 'clean', source: 'test' }, { quality: 'clean', source: 'test' }, { quality: 'clean', source: 'test' }];
  const ctx3 = {};
  CAP.heedWarnings(Game, ctx3);
  ok('heed: bottles enough left, no haul', !ctx3.capFetchNeed && s.hydration > 20, JSON.stringify({ ctx3, hyd: s.hydration }));

  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
