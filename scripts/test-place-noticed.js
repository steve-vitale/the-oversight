#!/usr/bin/env node
// What you notice at a place (ledger C3, perceive). Steve 2026-12-15: "A
// place should teach other stuff, again see the original built game." The
// classic view drew perceive.js's line under the grid (app.js surroundHTML):
// a tree and what your tools make of it, the water's look, something of
// yours buried, ground worth a closer look, someone out there. The play
// loop's place screen now draws the same line in the lesson's room, less
// what the screen already says itself (playloop.js placeScreen: the threat,
// the hunt row's animal, the forage rows' patches, whoever walks with you).
// Proves on the real engine:
//   - no opts is the classic line, unchanged;
//   - each skipped kind is gone and nothing else is: danger, the animal, a
//     party member (withYou), the forage patch;
//   - a person out there who is not with you is still said;
//   - buried goods of yours are said on their ground, and only there;
//   - the bot's real days out give notes the screen says nowhere else
//     (seeds 7, 42: at least one tree, water, cache or curiosity note);
//   - the place screen draws it (scripts/lib/playloop-html.js renders the
//     real screen): the note is in the quiet line, whoever walks with you
//     is not, and a lesson learned here shares the line with one note.
// Usage: node scripts/test-place-noticed.js
'use strict';
const path = require('path');
const fs = require('fs');
const ROOT = path.join(__dirname, '..');
const { loadGame, setupGame, quietLog, runDays } = require(path.join(ROOT, 'scripts', 'sim-harness.js'));

let pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; console.log('ok - ' + name); }
  else { fail++; console.log('FAIL - ' + name + (extra ? ' :: ' + extra : '')); }
}
const J = o => JSON.stringify(o);
const SAYS_ELSEWHERE = /^(A mature |The water here looks |Something of yours is buried|Disturbed earth nearby|The ground here looks disturbed|Something about this spot feels|The ground here is wrong|That rubble|That tree has a dark hollow|The mud at the bank)/;

async function scene() {
  const { Game } = await loadGame({ seed: 64071 });
  await quietLog(() => setupGame(Game, 'Columbus, Ohio'));
  const kind = Game.journeyKinds().find(k => k.plans && k.plans.some(p => p.path.length >= 1));
  const plan = kind.plans.find(p => p.path.length >= 1);
  await quietLog(() => { Game.journeyStart(plan); Game.journeyWalk(false); });
  const s = Game.state.scholar, v = Game.state.village;
  ok('scene: the bearer stands at a place', !Game.journeyAtHome());
  // Prepared: a 9x9 of known cells around the bearer at (4,4).
  const grid = Array.from({ length: 9 }, () => Array(9).fill('grass'));
  grid[3][3] = 'bigtree'; grid[3][5] = 'water'; grid[5][3] = 'plant';
  Game.genDetail = () => grid;
  const tile = Game.playerTile();
  tile.modifiers = Object.assign({}, tile.modifiers, { '5,3': { clarity: 'murky' } });
  s.mx = 4; s.my = 4;
  const ids = v.roster.filter(id => id !== Game.villagerId);
  const mate = ids[0], other = ids[1];
  v.positions = { [mate]: { mx: 4, my: 5 } };
  v.followers = [mate];
  const classic = Game.perceptionHints();
  const all = Game.perceptionHints({ skip: [] });
  ok('no opts is the classic line', J(classic) === J(all), J([classic, all]));
  ok('the classic line names whoever stands by you', classic.some(t => t.startsWith(Game.displayName(mate))), J(classic));
  const noMate = Game.perceptionHints({ skip: ['withYou'] });
  ok('withYou: someone walking with you is not said again', !noMate.some(t => t.startsWith(Game.displayName(mate))), J(noMate));
  ok('withYou: the next note takes the room', noMate.length === classic.length && noMate.some(t => !classic.includes(t)), J([classic, noMate]));
  v.positions = { [other]: { mx: 5, my: 5 } };
  const stranger = Game.perceptionHints({ skip: ['withYou'] });
  ok('someone out here who is not with you is still said', stranger.some(t => t.startsWith(Game.displayName(other))), J(stranger));
  v.positions = {};
  const many = Game.perceptionHints({ skip: [] });
  ok('the tree and its tools are said', many.some(t => /^A mature /.test(t)), J(many));
  const noTree = Game.perceptionHints({ skip: ['tree'] });
  ok('skip tree: the water is said in its room', !noTree.some(t => /^A mature /.test(t)) && noTree.some(t => /water here looks murky/.test(t)), J(noTree));
  const noForage = Game.perceptionHints({ skip: ['tree', 'water'] });
  ok('the forage patch is said when not skipped', noForage.some(t => /low-growing/.test(t)), J(noForage));
  ok('skip forage: the patch is not said', !Game.perceptionHints({ skip: ['tree', 'water', 'forage'] }).some(t => /low-growing/.test(t)));
  // Danger: a monster beside you.
  const realMon = Game.playerMonster;
  const mdef = (Game.data.monsters || [])[0];
  Game.playerMonster = () => ({ id: mdef.id, mx: 4, my: 3 });
  const withMon = Game.perceptionHints({ skip: ['withYou'] });
  ok('danger: a monster beside you leads the line', /nearby|is close/.test(withMon[0] || ''), J(withMon));
  const noDanger = Game.perceptionHints({ skip: ['withYou', 'danger'] });
  ok('skip danger: the threat the screen shows is not said again', !noDanger.some(t => withMon[0] === t), J(noDanger));
  Game.playerMonster = realMon;
  // The animal.
  const adef = (Game.data.animals || [])[0];
  s.animal = { id: adef.id, mx: 4, my: 3 };
  const withAni = Game.perceptionHints({ skip: ['tree', 'water'] });
  ok('the animal beside you is said', withAni.some(t => /watching you/.test(t)), J(withAni));
  ok('skip animal: not said again', !Game.perceptionHints({ skip: ['tree', 'water', 'animal'] }).some(t => /watching you/.test(t)));
  s.animal = null;
  // Something of yours buried here.
  const realCaches = Game.playerCaches;
  Game.playerCaches = () => [{ node: { x: Game.map.px, y: Game.map.py }, found: false }];
  ok('something of yours buried here is said', Game.perceptionHints({ skip: [] })[0] === 'Something of yours is buried on this ground.', J(Game.perceptionHints({ skip: [] })));
  Game.playerCaches = () => [{ node: { x: Game.map.px + 1, y: Game.map.py }, found: false }];
  ok('buried elsewhere: not said here', !Game.perceptionHints({ skip: [] }).some(t => /buried/.test(t)));
  Game.playerCaches = realCaches;
}

async function botDays(seed) {
  const policy = require(path.join(ROOT, 'scripts', 'policies', 'playloop.js'));
  const { Game } = await loadGame({ seed });
  await quietLog(() => setupGame(Game, 'Columbus, Ohio'));
  let at = 0, notes = 0, own = 0;
  const walk = Game.journeyWalk;
  Game.journeyWalk = function () {
    const r = walk.apply(this, arguments);
    if (!this.journeyAtHome()) {
      at++;
      const h = this.perceptionHints({ skip: ['withYou'] });
      notes += h.length;
      own += h.filter(t => SAYS_ELSEWHERE.test(t)).length;
    }
    return r;
  };
  await quietLog(() => runDays(Game, policy.playloop, { days: 12 }));
  ok(`seed ${seed}: the bot's real days out notice things`, at > 0 && notes > 0, J({ at, notes }));
  ok(`seed ${seed}: some notes say what the place screen says nowhere else`, own > 0, J({ at, notes, own }));
}

// The place screen as the play loop draws it (scripts/lib/playloop-html.js).
async function drawn() {
  const PH = require(path.join(ROOT, 'scripts', 'lib', 'playloop-html.js'));
  const { Game } = await loadGame({ seed: 64071 });
  await quietLog(() => setupGame(Game, 'Columbus, Ohio'));
  const kind = Game.journeyKinds().find(k => k.plans && k.plans.some(p => p.path.length >= 1));
  await quietLog(() => { Game.journeyStart(kind.plans.find(p => p.path.length >= 1)); Game.journeyWalk(false); });
  const s = Game.state.scholar, v = Game.state.village;
  const grid = Array.from({ length: 9 }, () => Array(9).fill('grass'));
  grid[3][3] = 'bigtree';
  Game.genDetail = () => grid;
  s.mx = 4; s.my = 4; s.animal = null;
  const mate = v.roster.find(id => id !== Game.villagerId);
  v.positions = { [mate]: { mx: 4, my: 5 } };
  v.followers = [mate];
  const quiet = html => { const m = html.match(/<p class="pl-taught">([^<]*)<\/p>/); return m ? PH.text(m[1]) : ''; };
  const html = PH.render(Game);
  ok('the place screen is drawn', /class="pl pl-place"/.test(html));
  const q = quiet(html);
  ok('the place screen says what you notice in the quiet line', /A mature /.test(q), q);
  ok('the place screen does not say again who walks with you', !q.includes(Game.displayName(mate)), q);
  // A lesson learned here shares the line: one note, one lesson.
  const plant = (Game.data.plants || []).find(p => !(Game.state.codex.plants || {})[p.id]);
  await quietLog(() => Game.grantKnowledge('plant', plant.id, 1, { type: 'discovery' }));
  const q2 = quiet(PH.render(Game));
  ok('a lesson here shares the line with one note', /A mature /.test(q2) && q2.includes(Game.plantCalledName(plant.id)) && q2.split(' · ').length === 2, q2);
}

(async () => {
  await scene();
  for (const seed of [7, 42]) await botDays(seed);
  await drawn();
  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
