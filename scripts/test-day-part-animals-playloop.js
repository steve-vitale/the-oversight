#!/usr/bin/env node
// Animals follow their hours (ledger C4, done-when 1: "Animal presence and
// hunt odds follow their activity by day part"). Steve 2026-12-15: "Time of
// day definitely matters, for animals and monsters."
// The play loop walks a journey's legs through the engine's own travelTo
// (journeys.js), and every tile entry meets the local wildlife through
// checkAnimals, which picks by activity (pickByActivity over creatureWeight:
// nocturnal things own the night, diurnal ones the middle of the day,
// crepuscular ones dawn and dusk). This proves the presence on a real tile
// entry at each day part, the hunt's night knowledge applying only after
// dark, and that the play loop's legs are those engine moves.
// Usage: node scripts/test-day-part-animals-playloop.js
'use strict';
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');
const { loadGame, setupGame, quietLog } = require(path.join(ROOT, 'scripts', 'sim-harness.js'));

let pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; console.log('ok - ' + name); }
  else { fail++; console.log('FAIL - ' + name + (extra ? ' :: ' + extra : '')); }
}

(async () => {
  const { Game } = await loadGame({ seed: 64121 });
  await quietLog(() => setupGame(Game, 'Columbus, Ohio'));
  const T = Game.map.tiles;
  let at = null;
  for (let y = 0; y < T.length && !at; y++) for (let x = 0; x < T[y].length && !at; x++) if (T[y][x] && T[y][x].type === 'thicket') at = { x, y };
  ok('scene: a thicket on the map', !!at);
  const t = T[at.y][at.x];
  // One of each hour's animal lives here (all thicket animals in the data).
  t.wildlife = { opossum: 5, groundhog: 5, cottontail_rabbit: 5 };
  const act = id => (Game.data.animals.find(a => a.id === id) || {}).activity;
  ok('the data gives them their hours', act('opossum') === 'nocturnal' && act('groundhog') === 'diurnal' && act('cottontail_rabbit') === 'crepuscular');
  Game.map.px = at.x; Game.map.py = at.y;
  const s = Game.state.scholar;
  const met = part => {
    Game.dayPart = part;
    const n = { opossum: 0, groundhog: 0, cottontail_rabbit: 0 };
    for (let i = 0; i < 1500; i++) { s.animal = null; t.wildlife = { opossum: 5, groundhog: 5, cottontail_rabbit: 5 }; Game.checkAnimals(); if (s.animal && n[s.animal.id] != null) n[s.animal.id]++; }
    s.animal = null;
    const tot = n.opossum + n.groundhog + n.cottontail_rabbit;
    return { n, tot, share: id => tot ? n[id] / tot : 0 };
  };
  const mid = met(1), dusk = met(2), night = met(3);
  ok('tile entries meet animals at every hour', mid.tot > 200 && dusk.tot > 200 && night.tot > 200, JSON.stringify([mid.n, dusk.n, night.n]));
  ok('the night belongs to the nocturnal: the opossum leads after dark, rare at midday', night.share('opossum') > 0.5 && mid.share('opossum') < 0.1, `night ${night.share('opossum').toFixed(2)} midday ${mid.share('opossum').toFixed(2)}`);
  ok('the middle of the day belongs to the diurnal: the groundhog leads at midday, rare at night', mid.share('groundhog') > 0.5 && night.share('groundhog') < 0.15, `midday ${mid.share('groundhog').toFixed(2)} night ${night.share('groundhog').toFixed(2)}`);
  ok('dusk belongs to the crepuscular: the rabbit leads at dusk', dusk.share('cottontail_rabbit') > dusk.share('opossum') && dusk.share('cottontail_rabbit') > dusk.share('groundhog') && dusk.share('cottontail_rabbit') > mid.share('cottontail_rabbit'), JSON.stringify(dusk.n));

  // Hunt odds: night hunting knowledge applies only after dark (huntAnimal's
  // nightHuntBonus reads isNight; night_hunt grants hunt.night_bonus).
  Game.dayPart = 3; const nightIs = Game.isNight();
  Game.dayPart = 2; const duskIs = Game.isNight();
  Game.dayPart = 1; const midIs = Game.isNight();
  ok('the hunt reads the night only at night', nightIs === true && duskIs === false && midIs === false);
  const game = fs.readFileSync(path.join(ROOT, 'src', 'js', 'game.js'), 'utf8');
  const hunt = game.slice(game.indexOf('    huntAnimal() {'), game.indexOf('    huntAnimal() {') + 6000);
  ok("the hunt's odds carry the night bonus after dark (hunt.night_bonus, night_eyes)", /if \(this\.isNight\(\)\) \{[\s\S]*?nightHuntBonus = this\.modTarget\('hunt\.night_bonus', 0\)/.test(hunt) && /\+ nightHuntBonus\)/.test(hunt));

  // The play loop's legs are the engine's moves: travelTo, which calls checkAnimals on entry.
  const J = fs.readFileSync(path.join(ROOT, 'src', 'js', 'journeys.js'), 'utf8');
  const travel = game.slice(game.indexOf('    travelTo(x, y, force, combatExit) {'), game.indexOf('    travelTo(x, y, force, combatExit) {') + 30000);
  ok("the play loop's journey legs walk through travelTo, whose tile entry meets the animals", /G\.travelTo\(next\.x, next\.y\)/.test(J) && /this\.checkAnimals\(\);/.test(travel));

  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
