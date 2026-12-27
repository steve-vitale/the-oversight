#!/usr/bin/env node
// test-playloop-day-creek.js: thirsty at Haven by day, the play-loop bearer
// drinks the cistern's unboiled creek water from the stores' row (Water under
// 30, no bottles left: the bedtime rule's own mark), not only at bedtime
// (w12 2026-12-26, the lead's check before the water 16: on 84101 the bot sat
// at Water 0 through a day while the row was offered). Real presses:
// PL.staff.water -> havenGatherings/havenGatherDo('creekdrink'). Controls:
// PL_NODAYCREEK=1 (bedtime only, the old bot) and Water 40 (not that thirsty).
// Usage: node scripts/test-playloop-day-creek.js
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
  const HX = v.px ?? 4, HY = v.py ?? 4;
  const run = (hyd, env) => withEnv('PL_NODAYCREEK', env, () => {
    Game.map.px = HX; Game.map.py = HY; s.insideHaven = true; Game.dayPart = 1;
    v.water = { clean: 0, dirty: 20 }; s.water = []; s.hydration = hyd; s.creekCup = null;
    const ctx = {};
    PL.staff.water(P, ctx);
    return { hyd: s.hydration, dirty: v.water.dirty, drinks: ctx.plDayCreekDrinks || 0 };
  });
  const row = (() => { Game.map.px = HX; Game.map.py = HY; s.insideHaven = true; v.water = { clean: 0, dirty: 20 }; s.water = []; s.hydration = 20; return (P.havenGatherings() || []).find(x => x.id === 'creekdrink'); })();
  ok('setup: at Haven, the stores offer "Drink unboiled creek water"', !!row && row.ok !== false, JSON.stringify(row));
  const day = run(20, null), old = run(20, '1'), mild = run(40, null);
  ok('Water 20 by day: they drink the creek water from the row', day.drinks === 1 && day.hyd > 20 && day.dirty < 20, JSON.stringify(day));
  ok('PL_NODAYCREEK=1: by day they wait (the old bot)', old.drinks === 0 && old.hyd === 20 && old.dirty === 20, JSON.stringify(old));
  ok('Water 40: not that thirsty, no risky drink', mild.drinks === 0 && mild.hyd === 40, JSON.stringify(mild));

  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
