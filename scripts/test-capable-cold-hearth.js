#!/usr/bin/env node
// test-capable-cold-hearth.js: the classic bots against Haven's hearth (w11
// 2026-12-21: a cold hearth boils nothing; nearFire skips it). competent's
// drinkSafe and capable's heed pressed Boil whatever the fire, and a Boil
// with no fire is refused ("Need a fire to boil water."): a press that
// changes nothing. Now Boil is pressed only with a fire to boil on (Haven's
// hearth while it burns, a tent fire, beard moss); the drink follows either
// way, as before.
// Real game (seed 64041, non-goal), the bearer home at Haven with creek
// water in the pack. The control is COMPETENT_BOIL_BLIND=1.
// Usage: node scripts/test-capable-cold-hearth.js
'use strict';
const path = require('path');
const ROOT = path.resolve(__dirname, '..');
const K = require(path.join(ROOT, 'scripts', 'godpath', 'lib.js'));
const C = require(path.join(ROOT, 'scripts', 'policies', 'competent.js'));

let pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; process.stdout.write('ok - ' + name + '\n'); }
  else { fail++; process.stdout.write('FAIL - ' + name + (extra ? ' :: ' + extra : '') + '\n'); }
}
function withEnv(k, v, fn) { const was = process.env[k]; if (v == null) delete process.env[k]; else process.env[k] = v; try { return fn(); } finally { if (was == null) delete process.env[k]; else process.env[k] = was; } }

(async () => {
  const Game = await K.load({ seed: 64041 });
  K.newRun(Game);
  const s = Game.state.scholar, v = Game.state.village;
  Game.map.px = v.px != null ? v.px : 4; Game.map.py = v.py != null ? v.py : 4;
  let boils = 0;
  const realBoil = Game.boilWater.bind(Game);
  Game.boilWater = function () { boils++; return realBoil(); };
  const drink = (cold, env) => withEnv('COMPETENT_BOIL_BLIND', env, () => {
    v.hearth = { cold, owed: 0 };
    if (cold) { v.wood = 0; v.stash = {}; v.materials = {}; } else v.wood = Math.max(10, v.wood || 0);
    s.water = [{ quality: 'risky', liters: 1 }, { quality: 'risky', liters: 1 }];
    s.hydration = 40;
    const ctx = {};
    boils = 0;
    C.drinkSafe(Game, ctx);
    return { boils, ctx, lit: Game.havenHearthLit(), near: Game.nearFire() };
  });
  const c = drink(true);
  ok('at Haven, the hearth cold: the hearth reads cold and nearFire skips it', !c.lit && !c.near, JSON.stringify(c));
  ok('cold: Boil is not pressed (no fire to boil on); the drink still follows', c.boils === 0 && c.ctx.boilNoFire === 1 && c.ctx.drank === 1, JSON.stringify(c));
  const c0 = drink(true, '1');
  ok('control COMPETENT_BOIL_BLIND=1: Boil is pressed at the cold hearth', c0.boils === 1, JSON.stringify(c0));
  const l = drink(false);
  ok('lit hearth: Boil is pressed', l.lit && l.near && l.boils === 1 && !l.ctx.boilNoFire, JSON.stringify(l));
  // capable's heed (thirsty at home: fill, boil, drink), no fetch.
  const CAP = require(path.join(ROOT, 'scripts', 'policies', 'capable.js'));
  const heed = (env) => withEnv('COMPETENT_BOIL_BLIND', env, () => withEnv('CAP_NOFETCH', '1', () => {
    v.hearth = { cold: true, owed: 0 }; v.wood = 0;
    s.water = [{ quality: 'risky', liters: 1 }, { quality: 'risky', liters: 1 }, { quality: 'risky', liters: 1 }];
    s.hydration = 10; s.kcal = 1800; s.insideHaven = true;
    const ctx = {}; boils = 0;
    CAP.heedWarnings(Game, ctx);
    return { boils, ctx };
  }));
  const hc = heed(null);
  ok('capable heed, thirsty at a cold hearth: Boil is not pressed', hc.boils === 0 && hc.ctx.capHeedNoFire >= 1, JSON.stringify(hc));
  const hc0 = heed('1');
  ok('control: capable heed presses Boil at the cold hearth', hc0.boils >= 1, JSON.stringify(hc0));
  ok('canBoilHere: beard moss boils anywhere', (() => { const had = Game.hasAbility; Game.hasAbility = id => id === 'beard_moss' || had.call(Game, id); v.hearth = { cold: true }; v.wood = 0; const r = C.canBoilHere(Game); Game.hasAbility = had; return r; })());
  console.log(`${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
