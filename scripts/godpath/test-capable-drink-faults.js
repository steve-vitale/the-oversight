#!/usr/bin/env node
// test-capable-drink-faults.js: two ways the capable bearer sat at Water 0
// beside a full cistern (w12 2026-12-27, traced on the water re-measure):
//  1. one step off Haven, Game.playerAtHaven() (the narration gate, true
//     within a step) read as home: Enter and Fill Water refused there, so
//     the warned drink never came. Now home is the haven tile; next to it,
//     the bearer steps on first. Control CAP_HOMENEAR=1 (the old bot).
//  2. a full pack: Fill Water refuses ("Drink some or drop weight before
//     filling"). Now the bearer makes room as the line says: drink what is
//     carried, stash materials, then leave the heaviest thing that is not
//     food or gear. Control CAP_NOROOM=1 (the old bot), and a pack with room
//     (nothing is stashed or left).
// Real calls: capable heedWarnings -> travelTo / enterBuilding / fillWater /
// donateMaterial / dropItem / drink. Usage: node scripts/godpath/test-capable-drink-faults.js
'use strict';
const path = require('path');
const ROOT = path.resolve(__dirname, '..', '..');
const K = require(path.join(ROOT, 'scripts', 'godpath', 'lib.js'));
const CAP = require(path.join(ROOT, 'scripts', 'policies', 'capable.js'));
const T = K.reporter('capable drink faults');
function withEnv(k, v, fn) { const was = process.env[k]; if (v == null) delete process.env[k]; else process.env[k] = v; try { return fn(); } finally { if (was == null) delete process.env[k]; else process.env[k] = was; } }

(async () => {
  const Game = await K.load({ seed: 61907 });
  K.newRun(Game);
  const v = Game.state.village, s = Game.state.scholar;
  const HX = v.px != null ? v.px : 4, HY = v.py != null ? v.py : 4;
  const base = JSON.parse(JSON.stringify(s.inventory || []));
  const reset = (hyd) => {
    Game.over = false; Game.tbfight = null; Game.dayPart = 1;
    s.inventory = JSON.parse(JSON.stringify(base)); s.water = []; s.hydration = hyd; s.kcal = Game.kcalCap();
    v.water = { clean: 60, dirty: 0 };
  };
  // A walkable tile a step from Haven, from which the way home is open.
  let off = null;
  for (const [dx, dy] of [[0, -1], [-1, 0], [1, 0], [0, 1]]) {
    const t = Game.tileAt(HX + dx, HY + dy);
    if (t && t.type !== 'haven' && !t.blocked && !t.needsBridge && t.type !== 'creek') { off = [HX + dx, HY + dy]; break; }
  }
  T.ok('setup: a tile a step from Haven, which playerAtHaven counts as at Haven', !!off && (() => { Game.map.px = off[0]; Game.map.py = off[1]; s.insideHaven = false; return Game.playerAtHaven() && !CAP.onHavenTile(Game); })(), JSON.stringify(off));
  const stepRun = (env) => withEnv('CAP_HOMENEAR', env, () => {
    reset(10); Game.map.px = off[0]; Game.map.py = off[1]; s.insideHaven = false;
    const ctx = {}; CAP.heedWarnings(Game, ctx);
    return { at: [Game.map.px, Game.map.py], hyd: Math.round(s.hydration), stepped: ctx.capStepOnHaven || 0 };
  });
  const st = stepRun(null), stOld = stepRun('1');
  T.ok('a step off Haven at Water 10: the bearer steps onto Haven and drinks', st.at[0] === HX && st.at[1] === HY && st.stepped === 1 && st.hyd > 10, JSON.stringify(st));
  T.ok('CAP_HOMENEAR=1 (old bot): stays a step off, still at Water 10', stOld.at[0] === off[0] && stOld.at[1] === off[1] && stOld.hyd === 10, JSON.stringify(stOld));

  // A full pack at Haven, inside the hall.
  const load = (fill) => {
    reset(10); Game.map.px = HX; Game.map.py = HY; s.insideHaven = true;
    if (fill) {
      for (let i = 0; i < 12 && Game.canCarry(0.2); i++) s.inventory.push({ id: 'beast_trophy_' + i, name: 'Stripped hide', units: 1, kg: 1.5, kcalEach: 0 });
      if (fill !== 'hides') Game.addMaterial('branch', 2);
      while (Game.canCarry(0.2)) s.inventory.push({ id: 'beast_teeth', name: 'Teeth', units: 1, kg: 0.1, kcalEach: 0 });
    }
  };
  const roomRun = (env, fill) => withEnv('CAP_NOROOM', env, () => {
    load(fill);
    const hides0 = s.inventory.filter(i => i.name === 'Stripped hide').length, br0 = Game.materialCount('branch'), full0 = !Game.canCarry(1);
    const ctx = {}; CAP.heedWarnings(Game, ctx);
    return { full0, hyd: Math.round(s.hydration), hidesLeft: hides0 - s.inventory.filter(i => i.name === 'Stripped hide').length, branchStashed: br0 - Game.materialCount('branch'), stashed: ctx.capRoomStashed || 0, dropped: ctx.capRoomDropped || 0, need: ctx.capRoomNeed || 0 };
  });
  const rm = roomRun(null, true), rmOld = roomRun('1', true), roomy = roomRun(null, false);
  T.ok('setup: the loaded pack cannot take a litre', rm.full0 && rmOld.full0, JSON.stringify([rm.full0, rmOld.full0]));
  T.ok('full pack at Water 10: room is made (materials stashed first) and the bearer drinks', rm.need === 1 && rm.stashed >= 1 && rm.branchStashed === 2 && rm.hyd > 10, JSON.stringify(rm));
  T.ok('CAP_NOROOM=1 (old bot): Fill Water refuses, still at Water 10, nothing stashed or left', rmOld.hyd === 10 && rmOld.branchStashed === 0 && rmOld.hidesLeft === 0, JSON.stringify(rmOld));
  const hd = roomRun(null, 'hides');
  T.ok('a full pack with no materials: the heaviest non-gear thing (a stripped hide) is left, and the bearer drinks', hd.full0 && hd.stashed === 0 && hd.dropped >= 1 && hd.hidesLeft >= 1 && hd.hyd > 10, JSON.stringify(hd));
  T.ok('a pack with room: nothing is stashed or left for a drink', roomy.need === 0 && roomy.stashed === 0 && roomy.dropped === 0 && roomy.hyd > 10, JSON.stringify(roomy));
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
