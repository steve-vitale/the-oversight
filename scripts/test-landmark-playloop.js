#!/usr/bin/env node
// test-landmark-playloop.js (field lane, C10/C9 leftovers, 2026-12-28): a
// landmark is named on the play loop's place screen as the classic cell named
// it (landmarks.js landmarkCardText). The play loop offered only a
// landmark's choices (landmarkHereActions), so a den whose guardian was out,
// a worked place or a hut already visited stood unnamed: "Why are monster
// dens a thing if they can't be entered" (Steve). journeys landmarkHereLine
// gives the place screen the classic words.
//   - a den found: "A den. Something big sleeps there." and Rouse offered;
//   - roused: its guardian named as the bearer knows it, never its true name
//     unlearned;
//   - the guardian gone from the world: the hoard is there for the taking,
//     and Take the hoard is offered;
//   - taken: the den is done, and says so;
//   - a wreck searched says it is done;
//   - controls: a landmark only heard of says nothing when you stand there
//     before finding it; one nobody knows says nothing; other ground says
//     nothing.
// Non-goal seed 777.
// Usage: node scripts/test-landmark-playloop.js
'use strict';
const path = require('path');
const K = require(path.join(__dirname, 'godpath', 'lib.js'));

let pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; process.stdout.write('ok - ' + name + '\n'); }
  else { fail++; process.stdout.write('FAIL - ' + name + (extra ? ' :: ' + extra : '') + '\n'); }
}
const J = (o) => JSON.stringify(o);

(async () => {
  const Game = await K.load({ seed: 777 });
  K.newRun(Game);
  const pois = Game.ensureLandmarks();
  const lair = pois.find(p => p.kind === 'lair');
  const wreck = pois.find(p => p.kind === 'wreck');
  ok('scene: this world has a den and a wreck', !!lair && !!wreck, J(pois.map(p => p.kind)));
  if (!lair || !wreck) { process.stdout.write(`\n${pass} passed, ${fail} failed\n`); process.exit(1); }
  Game.state.worldMonsters = (Game.state.worldMonsters || []).filter(m => !(m.x === lair.x && m.y === lair.y));
  const stand = (p) => { Game.map.px = p.x; Game.map.py = p.y; Game.tileAt(p.x, p.y).revealed = true; };

  // Control: nobody knows of it yet.
  stand(lair);
  ok('control: a landmark nobody knows of says nothing', Game.landmarkHereLine() === '', J(Game.landmarkHereLine()));
  const mark = (p) => (Game.landmarkMapMarks() || []).find(m => m.x === p.x && m.y === p.y);
  ok('dawn map: a landmark nobody knows of has no mark', !(Game.landmarkMapMarks() || []).length, J(Game.landmarkMapMarks()));
  // Heard of, not found: says nothing where you stand (the arrival finds it).
  lair.known = true; lair.rumorDay = 1; lair.rumorBy = 'Ada';
  ok('control: heard of but not found says nothing here', Game.landmarkHereLine() === '', J(Game.landmarkHereLine()));
  ok('dawn map: heard of, it is marked hollow (heard)', !!mark(lair) && mark(lair).heard === true, J(Game.landmarkMapMarks()));

  Game.landmarkArrive(lair.x, lair.y);
  ok('found: the den is named as the classic cell named it', Game.landmarkHereLine() === 'A den. Something big sleeps there.', J(Game.landmarkHereLine()));
  ok('found: Rouse is offered beside it', Game.landmarkHereActions().some(a => a.id === 'rouse'), J(Game.landmarkHereActions()));
  ok('dawn map: found, its mark is no longer hollow', !!mark(lair) && mark(lair).heard === false, J(Game.landmarkMapMarks()));

  // Other ground says nothing.
  const off = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([dx, dy]) => ({ x: lair.x + dx, y: lair.y + dy }))
    .find(q => Game.tileAt(q.x, q.y) && !Game.landmarkAt(q.x, q.y));
  Game.map.px = off.x; Game.map.py = off.y;
  ok('control: other ground says nothing of the den', Game.landmarkHereLine() === '', J([off, Game.landmarkHereLine()]));
  stand(lair);

  const heard = []; const say0 = Game.say;
  Game.say = function (t) { heard.push(String(t)); return say0.apply(this, arguments); };
  const r = Game.landmarkAct(lair.id, 'rouse');
  Game.say = say0;
  ok('scene: rousing it wakes its guardian', r && r.ok && !r.empty, J(r));
  const def = (Game.data.monsters || []).find(m => m.id === lair.guardian);
  // As the bearer knows it, as a noun in the sentence (monsterNoun +
  // articlePhrase): "A den. The toad like a war drum guards it.", never the
  // raw descriptor's clause or a sentence of its own.
  const n0 = Game.monsterNoun(lair.guardian);
  const seen = /^something\b/i.test(n0) ? n0 : Game.articlePhrase(n0);
  const line1 = Game.landmarkHereLine();
  ok('roused: its guardian is named as the bearer knows it', line1 === `A den. ${seen.charAt(0).toUpperCase() + seen.slice(1)} guards it.`, J([line1, seen]));
  ok('roused: never its true name unlearned', !!def && !line1.includes(def.name), J([line1, def && def.name]));
  ok('roused: the descriptor\'s clause is not in the line', !line1.includes(Game.monsterDisplayName(lair.guardian)), J([line1, Game.monsterDisplayName(lair.guardian)]));
  const said = heard.join(' ');
  ok('the rouse line composes: it comes out as a noun, never a sentence of its own', new RegExp('Then ' + seen.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ' comes out of the den').test(said), said.slice(-300));

  // The guardian gone from the world (killed, or gone for good).
  Game.state.worldMonsters = (Game.state.worldMonsters || []).filter(m => m.lairOf !== lair.id);
  ok('guardian gone: the hoard is there for the taking', Game.landmarkHereLine() === 'A den. Its guardian is gone; the hoard is there for the taking.', J(Game.landmarkHereLine()));
  ok('guardian gone: Take the hoard is offered', Game.landmarkHereActions().some(a => a.id === 'claim'), J(Game.landmarkHereActions()));
  const c = Game.landmarkAct(lair.id, 'claim');
  ok('scene: the hoard taken', c && c.ok, J(c));
  ok('taken: the den says it is done, and offers nothing more', Game.landmarkHereLine() === 'A den: done.' && Game.landmarkHereActions().length === 0, J([Game.landmarkHereLine(), Game.landmarkHereActions()]));
  ok('dawn map: a finished den leaves the map', !mark(lair), J(Game.landmarkMapMarks()));

  stand(wreck);
  Game.landmarkArrive(wreck.x, wreck.y);
  ok('a wreck found is named', Game.landmarkHereLine() === 'A wreck.', J(Game.landmarkHereLine()));
  const w = Game.landmarkAct(wreck.id, 'search');
  ok('a wreck searched says it is done', w && w.ok && Game.landmarkHereLine() === 'A wreck: done.', J([w, Game.landmarkHereLine()]));

  process.stdout.write(`\n${pass} passed, ${fail} failed\n`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
