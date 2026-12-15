#!/usr/bin/env node
// What a place teaches (ledger C3). Steve 2026-12-15: "A place should teach
// other stuff, again see the original built game."
// Proves on the real engine:
// - knowledge gained while at a place (the codex's own stores: plants,
//   animals, monsters, recipes, techniques, trees, people) is credited to
//   that place, and nothing is credited to Haven or to a place not visited;
// - a lesson is named only as well as the codex knows it: an unknown
//   monster by its descriptor, never its true name before the System;
// - a level-0 codex entry (bookkeeping) is never a lesson;
// - the bot's real days out earn lessons that land on places.
// Usage: node scripts/test-place-teaches.js [seed]
'use strict';
const path = require('path');
const ROOT = path.join(__dirname, '..');
const { loadGame, setupGame, quietLog, runDays } = require(path.join(ROOT, 'scripts', 'sim-harness.js'));

let pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; console.log('ok - ' + name); }
  else { fail++; console.log('FAIL - ' + name + (extra ? ' :: ' + extra : '')); }
}

(async () => {
  const seed = Number(process.argv[2]) || 7;
  const { Game } = await loadGame({ seed });
  await quietLog(() => setupGame(Game, 'Columbus, Ohio'));
  ok('the lessons API is loaded', typeof Game.placeTaught === 'function' && typeof Game.placeLessonsSettle === 'function');

  // Walk out one leg to a real place.
  const kind = Game.journeyKinds().find(k => k.plans && k.plans.some(p => p.path.length >= 1));
  const plan = kind.plans.find(p => p.path.length >= 1);
  await quietLog(() => { Game.journeyStart(plan); Game.journeyWalk(false); });
  const x = Game.map.px, y = Game.map.py;
  ok('the bearer stands at a place, not Haven', !Game.journeyAtHome(), `${x},${y}`);

  // A plant, a monster and a recipe are learned here.
  const plant = (Game.data.plants || []).find(p => !(Game.state.codex.plants || {})[p.id]);
  const mdef = (Game.data.monsters || []).find(m => m.unknown && !(Game.state.codex.monsters || {})[m.id]);
  const recipe = (Game.data.recipes || []).find(r => !(Game.state.codex.recipes || {})[r.id]);
  // A level-0 tasting entry is bookkeeping, not knowledge.
  const k0 = (Game.data.plants || []).find(p => p !== plant && !(Game.state.codex.plants || {})[p.id]);
  await quietLog(() => {
    Game.grantKnowledge('plant', plant.id, 1, { type: 'discovery' });
    Game.ensureMonsterEntry(mdef.id);
    Game.grantKnowledge('recipe', recipe.id, 1, { type: 'discovery' });
    Game.state.codex.plants[k0.id] = { level: 0, tasted: 1 };
  });
  // The place screen sees it before the bearer moves on.
  const here = Game.placeTaught(x, y);
  ok('the place screen sees what was learned here before moving on', here.length >= 3, JSON.stringify(here));
  const txt = here.map(l => l.text).join(' | ');
  ok('the plant is named as the codex calls it', txt.includes(Game.plantCalledName(plant.id)), txt);
  ok('the monster is its descriptor, never its true name before the System', !Game.state.systemArrived && txt.includes(String(Game.monsterNoun(mdef.id))) && !txt.includes(mdef.name), txt);
  ok('a level-0 entry is not a lesson', !here.some(l => l.d === 'plant' && l.id === k0.id), txt);

  // Walking on credits the place left, not the next one.
  await quietLog(() => Game.journeyWalk(true));
  const rec = Game.placeRecord(x, y);
  ok('walking on credits the place left', (rec.learned || []).some(l => l.d === 'plant' && l.id === plant.id) && (rec.learned || []).some(l => l.d === 'recipe' && l.id === recipe.id), JSON.stringify(rec.learned));
  const others = Object.entries(Game.state.places || {}).filter(([k, r]) => k !== x + ',' + y && (r.learned || []).some(l => l.id === plant.id));
  ok('no other place is credited with it', others.length === 0, others.map(o => o[0]).join(' '));

  // Learned at Haven: not a place's lesson.
  if (Game.journeyAtHome()) {
    const p2 = (Game.data.plants || []).find(p => p !== plant && p !== k0 && !(Game.state.codex.plants || {})[p.id]);
    await quietLog(() => { Game.placeLessonsSettle(); Game.grantKnowledge('plant', p2.id, 1, { type: 'taught' }); Game.placeLessonsSettle(); });
    const credited = Object.values(Game.state.places || {}).some(r => (r.learned || []).some(l => l.id === p2.id));
    ok('what is learned at Haven is not credited to a place', !credited);
  } else ok('back at Haven for the Haven case', false, `${Game.map.px},${Game.map.py}`);

  // The bot's real days, on the same game (one harness per process): the
  // lessons it earns land on places.
  const G2 = Game;
  const before = Object.values(G2.state.places || {}).reduce((n, r) => n + (r.learned || []).length, 0);
  const { playloop } = require(path.join(ROOT, 'scripts', 'policies', 'playloop.js'));
  await runDays(G2, playloop, { days: 20 });
  const lessons = Object.values(G2.state.places || {}).reduce((n, r) => n + (r.learned || []).length, 0) - before;
  ok('the bot\'s 20 days out earn lessons credited to places', lessons > 0, `lessons ${lessons}`);
  const named = Object.entries(G2.state.places || {}).flatMap(([k, r]) => { const [px, py] = k.split(',').map(Number); return G2.placeTaught(px, py); });
  ok('every credited lesson has words', named.length > 0 && named.every(l => l.text && !/undefined|null/.test(l.text)), named.slice(0, 6).map(l => l.text).join(' | '));

  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
