#!/usr/bin/env node
// Harness for combat break-it round 3 (2026-10-08).
// CORRECTION vs scripts/combat-break-harness.js: that harness evaluated an
// INCOMPLETE module list — index.html also loads convo-scene.js,
// contestEngine.js, fieldFights.js, villager-objectives.js (all present in
// index.html script order, absent from the old list). This harness uses the
// full list in exact index.html order, minus DOM-only
// (app.js/sprites.js/tile-scenes.js/move-anim.js/drama.js).
// Seeds Math.random BEFORE eval (modules capture const R = Math.random at load).
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');

function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const SEED = parseInt(process.env.SEED || '20261008', 10);
Math.random = mulberry32(SEED);

global.window = global; // eval-time stub for equipment.js
global.fetch = (f) => Promise.resolve({ json: () => Promise.resolve(JSON.parse(fs.readFileSync(path.join(ROOT, f), 'utf8'))) });

// Every module, in index.html order.
require('./lib/whole-game')();
const FILES = require('./lib/whole-game').modules();
delete global.window; // default: runtime takes the sync combat path

async function newCombatReadyGame() {
  const Game = globalThis.Scattering.Game;
  await Game.init();
  Game.genRoster('Breaker');
  Game.newGame('Breaker', null, Game.generatedRoster[0].id);
  Game.depart();
  return Game;
}

// Spawn a minimal synthetic fight: player + one monster at known coords.
// Returns the monster fighter key.
function synthFight(Game, monId, opts = {}) {
  const s = Game.state.scholar;
  s.mx = 4; s.my = 4;
  Game.state.systemArrived = false;
  Game.resetPerFightFlags();
  const mdef = Game.data.monsters.find(m => m.id === monId);
  if (!mdef) throw new Error('unknown monster ' + monId);
  const mk = 'm_test';
  Game.tbfight = {
    id: 'ftest',
    fighters: [
      { key: 'p', kind: 'player', name: 'You', emoji: '🧑', hp: opts.php || 100, maxHp: 100,
        speed: opts.pspeed || 6, mx: 4, my: 4, alive: true, fled: false,
        moveLeft: opts.moves != null ? opts.moves : 3, acted: false, aimed: false },
      { key: mk, kind: 'monster', monsterId: monId, mdef, name: 'TestMonster', emoji: '👹',
        hp: opts.mhp || 30, maxHp: opts.mhp || 30, speed: opts.mspeed || 3, mx: 6, my: 4,
        alive: true, fled: false, telegraph: null, hesitate: 0, blind: 0, stunned: 0,
        threatQueue: [] },
    ],
    over: false, round: 1, order: ['p', mk], turnIdx: 0,
  };
  return mk;
}

// BROWSER-PATH helpers: the real browser runs with window defined, which
// flips tbAfterPlayerAction onto the async (setTimeout) chain. These helpers
// install a synchronous-drain setTimeout so the async chain runs
// deterministically in node. Returns a restore function.
function browserPath(drainCap) {
  // The browser's window can carry events: since 17f415d8e5 the paced chain
  // shows each turn through window.dispatchEvent('tb-turn'), and a stub
  // without it made every presentation throw (tbTurnFailed). Events are kept
  // so a check can read what the phone would have been shown.
  const events = [];
  global.window = { __breakit: true, dispatchEvent(e) { events.push(e); return true; }, addEventListener() {}, removeEventListener() {} };
  const queue = [];
  const realSetTimeout = global.setTimeout;
  let drained = 0;
  global.setTimeout = (fn, ms) => { queue.push(fn); return queue.length; };
  return {
    queue,
    events,
    get drained() { return drained; },
    pump(max) {
      const n = max == null ? (drainCap || 500) : max;
      let c = 0;
      while (queue.length && c < n) { const fn = queue.shift(); c++; drained++; fn(); }
      return c;
    },
    restore() { global.setTimeout = realSetTimeout; delete global.window; },
  };
}

module.exports = { ROOT, SEED, newCombatReadyGame, synthFight, mulberry32, browserPath, FILES };
