// Node harness for the hostile-detective playtest run (2026-10-08).
// Pattern cribbed from scripts/attack-hunter-20261008.js (proven).
// Full src/js/*.js in index.html order, minus DOM-only; seed Math.random BEFORE eval.
'use strict';
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');
const SEED = parseInt(process.env.SEED || '20261008', 10);
function mulberry32(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ a >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
Math.random = mulberry32(SEED); // seed BEFORE eval: modules capture Math.random at load
global.fetch = (f) => Promise.resolve({ json: () => Promise.resolve(JSON.parse(fs.readFileSync(path.join(ROOT, f), 'utf8'))) });
global.window = global;
// FULL LIST (2026-11-15): the hand-kept list here went stale as modules
// landed after 2026-10-08, so the header's "full list" stopped being true.
// Read it from index.html (as sim-harness.js does), minus DOM-only files and
// the generated build.js.
const DOM_ONLY = /\/(app|sprites|tile-scenes|move-anim|drama|build)\.js$/;
(fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8').match(/src\/js\/[^"'?]*\.js/g) || [])
  .filter(f => !DOM_ONLY.test(f))
  .forEach(f => eval(fs.readFileSync(path.join(ROOT, f), 'utf8')));
delete global.window;
const Game = globalThis.Scattering.Game;
const say = () => { const l = Game.log || []; const s = l.map(x => x.text || x).join(' '); l.length = 0; return s; };
function fresh() {
  Game.genDetail = () => Array.from({ length: 9 }, () => Array.from({ length: 9 }, () => 'grass'));
  Game.genRoster('Columbus, Ohio');
  Game.newGame('Columbus, Ohio', null, Game.generatedRoster[0].id);
  Game.depart();
  const s = Game.state.scholar;
  s.health = 500; s.kcal = 2400; s.hydration = 100; s.mx = 4; s.my = 4;
  say();
  return s;
}
module.exports = { Game, fresh, say, SEED, mulberry32, ROOT };
