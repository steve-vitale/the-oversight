#!/usr/bin/env node
// test-night-out.js (field lane, C4, 2026-12-28): a night out in the play
// loop. The engine always let the bearer sleep rough anywhere (game.js sleep,
// sleepPreview: the cold ground, the fireside, a tent), and the classic view
// had a Sleep button wherever you stood; the play loop's place screen had
// none, so a bearer out after dark could only walk home through the night.
// journeys nightOutRead / nightOutDo give the place screen the engine's own
// night: the bed read before the press, then sleep.
//   - before dusk, at Haven, in a fight: nothing to offer;
//   - out at dusk: the ground (or the fireside), said with its heal, then
//     sleep: the day turns and the bearer wakes where they lay;
//   - a tent standing here is the bed: read as a tent from wherever the
//     bearer stands, and the bearer steps to it before sleeping;
//   - a camp made here is said;
//   - too late for real sleep: refused with the engine's reason.
// Never forced: nothing here moves or holds the bearer unasked.
// Non-goal seed 777.
// Usage: node scripts/test-night-out.js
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
  const s = Game.state.scholar;
  ok('at Haven: nothing offered (Haven has its own night)', Game.nightOutRead() === null);
  K.standWild(Game);
  const tx = Game.map.px, ty = Game.map.py;
  s.mx = 1; s.my = 1;
  ok('first light out: nothing offered yet', Game.nightOutRead() === null, J(Game.nightOutRead()));
  while ((Game.dayPart || 0) < 2) Game.endDayPart();
  const r0 = Game.nightOutRead();
  ok('out at dusk: the night is offered', r0 && r0.ok === true, J(r0));
  ok('with no tent, the bed is the ground or a fireside, as sleepPreview says', r0 && !r0.bed && (r0.quality === 'ground' || r0.quality === 'fireside') && r0.heal === Game.sleepPreview().heal, J(r0));

  // A tent pitched across the clearing: the bed, read from where it stands.
  s.inventory.push({ kind: 'tent', name: 'Packed tent', units: 1, kg: 2.5, kcalEach: 0, spoilDay: 9999, unit: 'tent' });
  const d = Game.genDetail(tx, ty);
  let spot = null;
  for (let y = 0; y < 9 && !spot; y++) for (let x = 0; x < 9 && !spot; x++) if (['dirt', 'grass', 'clearing', 'path'].indexOf(d[y][x]) >= 0 && Math.max(Math.abs(x - 1), Math.abs(y - 1)) >= 4) spot = { x, y };
  ok('scene: clear ground for a tent, away from the bearer', !!spot);
  const px = s.mx, py = s.my;
  s.mx = spot.x + (spot.x > 0 ? -1 : 1); s.my = spot.y;
  Game.pitchTent(spot.x, spot.y);
  s.mx = px; s.my = py;
  ok('scene: the tent stands', Game.genDetail(tx, ty)[spot.y][spot.x] === 'tent');
  ok('scene: the bearer is not beside it', Math.max(Math.abs(s.mx - spot.x), Math.abs(s.my - spot.y)) > 1 && Game.sleepQuality() !== 'tent', J([s.mx, s.my, spot]));
  const r1 = Game.nightOutRead();
  ok('the tent is the bed, read as a tent from across the clearing', r1 && r1.ok && r1.bed && r1.bed.cx === spot.x && r1.bed.cy === spot.y && r1.bed.mine && r1.quality === 'tent' && r1.heal === 33, J(r1));
  ok('reading moves nobody', s.mx === px && s.my === py);
  ok('no camp made yet', r1 && r1.camp === false);
  s.kcal = 0;
  const r2 = Game.nightOutRead();
  ok('a warning said in a few words for the row, the whole line kept', r2 && /running on empty/.test(r2.warnShort) && /Running on empty/.test(r2.warn), J(r2));
  s.kcal = 2400;

  const day = s.day;
  const says = K.captureSays(Game);
  const done = Game.nightOutDo();
  says.restore();
  ok('Sleep in the tent: the engine\'s sleep, the day turns', done.ok && done.ran === 'sleep' && done.slept && s.day === day + 1, J([done, s.day, day]));
  ok('slept in the tent, as promised', says.some(l => /settle into a tent/.test(l)), J(says.slice(0, 4)));
  ok('woke where they lay: still out on this ground', Game.map.px === tx && Game.map.py === ty && !Game.journeyAtHome());

  // Pitching by the place's own row (areaActions / areaDo), from a fresh pack.
  s.inventory.push({ kind: 'tent', name: 'Packed tent', units: 1, kg: 2.5, kcalEach: 0, spoilDay: 9999, unit: 'tent' });
  const pt = Game.areaActions().find(a => a.label === 'Pitch tent');
  ok('Pitch tent is offered on ground beside the bearer, never on their own square', pt && !(pt.cx === s.mx && pt.cy === s.my), J([pt, s.mx, s.my]));
  const tents0 = Game.genDetail(tx, ty).reduce((n, r) => n + r.filter(c => c === 'tent').length, 0);
  if (pt) Game.areaDo(pt.cx, pt.cy, pt.raw);
  const tents1 = Game.genDetail(tx, ty).reduce((n, r) => n + r.filter(c => c === 'tent').length, 0);
  ok('pressing it pitches the tent', tents1 === tents0 + 1, J([tents0, tents1]));

  // Too late for real sleep, and in a fight.
  while ((Game.dayPart || 0) < 3) Game.endDayPart();
  s.dayTicks = (Game.TIME.TICKS_PER_DAY) - 40;
  const late = Game.nightOutRead();
  ok('too late for real sleep: refused, with the reason', late && late.ok === false && /too late/.test(late.why), J(late));
  const lateDo = Game.nightOutDo();
  ok('and nothing is slept', lateDo.ok === false && s.day === day + 1, J(lateDo));
  s.dayTicks = 3 * 128 + 4;
  K.fight(Game, 'hushwolf', { mx: 6, my: 4 });
  ok('in a fight: nothing offered', Game.nightOutRead() === null);
  Game.tbEnd('fled');

  process.stdout.write(`\n${pass} passed, ${fail} failed\n`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
