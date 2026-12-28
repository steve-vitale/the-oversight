#!/usr/bin/env node
// test-trouble-playloop.js (field lane, C4/C14, 2026-12-28): trouble that
// will not go around, met as the classic panel met it. The classic panel
// (app.js renderPanel/wirePanel) had three: a thing in the tent with you
// (faceTentIntruder: out through the flap, it right behind you), a scavenger
// drawn by the feast's smoke (faceFeastDraw, or "Let the watch drive it
// off", the feast's devotion unspent: driveOffFeastDraw), and one out of the
// thicket (startCombat). The play loop's trouble card had only Face it, which
// started a plain fight from across the clearing for all three, and no way to
// let the watch drive the feast's scavenger off. journeys troubleRead /
// troubleDo give the card the three.
//   - nothing pending: nothing;
//   - in the tent: Face it bursts out through the flap; the fight starts at
//     arm's length, the bearer out of the tent;
//   - the feast's draw: Face it and Let the watch drive it off; driving it off
//     ends the encounter with no fight and the feast still in you;
//   - facing the draw: a fight, the draw spent;
//   - out of the thicket: a plain fight.
// Non-goal seed 777.
// Usage: node scripts/test-trouble-playloop.js
'use strict';
const path = require('path');
const K = require(path.join(__dirname, 'godpath', 'lib.js'));

let pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; process.stdout.write('ok - ' + name + '\n'); }
  else { fail++; process.stdout.write('FAIL - ' + name + (extra ? ' :: ' + extra : '') + '\n'); }
}
const J = (o) => JSON.stringify(o);
const end = (G) => { if (G.tbfight && !G.tbfight.over) { try { G.tbEnd('fled'); } catch (e) { G.tbfight = null; } } G.tbfight = null; G.pendingEncounter = false; G.pendingInTent = false; };

(async () => {
  const Game = await K.load({ seed: 777 });
  K.newRun(Game);
  const s = Game.state.scholar;
  ok('nothing pending: nothing', Game.troubleRead() === null);

  // In the tent with you.
  K.standWild(Game);
  s.mx = 4; s.my = 4; s.insideTent = true;
  Game.pendingEncounter = true; Game.pendingMonsterId = 'hushwolf'; Game.pendingInTent = true;
  const t1 = Game.troubleRead();
  ok('in the tent: read as the tent', t1 && t1.kind === 'tent' && t1.choices.map(c => c.id).join() === 'face' && /inside the tent/.test(t1.why), J(t1));
  ok('named as the bearer knows it, not its true name', t1 && t1.name === Game.monsterDisplayName('hushwolf'), J(t1 && t1.name));
  const r1 = Game.troubleDo('face');
  const mf = Game.tbfight && Game.tbfight.fighters.find(f => f.kind === 'monster');
  ok('Face it: faceTentIntruder, out through the flap', r1.ok && r1.ran === 'faceTentIntruder' && !s.insideTent && !Game.pendingInTent, J([r1, s.insideTent]));
  ok('the fight starts at arm\'s length', !!mf && Math.max(Math.abs(mf.mx - s.mx), Math.abs(mf.my - s.my)) <= 1, J(mf && [mf.mx, mf.my, s.mx, s.my]));
  end(Game);

  // The feast's smoke draws a scavenger.
  s.prog = s.prog || {}; s.prog.feastSurge = 1.5;
  const v = Game.state.village; Game.map.px = v.px ?? 4; Game.map.py = v.py ?? 4;
  const g1 = Game.grantFeastBuff({ quality: 1 });
  const draw = Game.feastDrawPending();
  ok('scene: an armed feast draws a scavenger', g1 && g1.granted !== false && !!draw && Game.pendingEncounter, J([g1, draw]));
  const t2 = Game.troubleRead();
  ok('the draw: read as the feast\'s, with both choices', t2 && t2.kind === 'feast' && t2.choices.map(c => c.id).join() === 'face,driveoff', J(t2));
  const before = Game.feastedActive();
  const r2 = Game.troubleDo('driveoff');
  ok('Let the watch drive it off: driveOffFeastDraw, no fight', r2.ok && r2.ran === 'driveOffFeastDraw' && !(Game.tbfight && !Game.tbfight.over) && !Game.pendingEncounter, J([r2, !!Game.tbfight]));
  ok('the feast still in you', before && Game.feastedActive());
  ok('nothing left pending', Game.troubleRead() === null);
  ok('control: drive off refused with nothing there', Game.troubleDo('driveoff').ok === false);

  // Facing a fresh draw.
  Game.clearFeastBuff();
  delete s.feastDraw;
  s.prog.feastSurge = 1.5;
  Game.grantFeastBuff({ quality: 1 });
  ok('scene: a second draw', !!Game.feastDrawPending());
  const r3 = Game.troubleDo('face');
  ok('Face it: faceFeastDraw, the fight on, the draw spent', r3.ok && r3.ran === 'faceFeastDraw' && Game.tbfight && !Game.tbfight.over && !s.feastDraw, J([r3, !!s.feastDraw]));
  end(Game);

  // Out of the thicket.
  Game.pendingEncounter = true; Game.pendingMonsterId = 'hushwolf'; Game.pendingInTent = false;
  const t4 = Game.troubleRead();
  ok('the thicket: a plain Face it', t4 && t4.kind === 'thicket' && t4.choices.map(c => c.id).join() === 'face', J(t4));
  ok('control: no drive-off for the thicket', Game.troubleDo('driveoff').ok === false && !!Game.pendingEncounter);
  const r4 = Game.troubleDo('face');
  ok('Face it: startCombat', r4.ok && r4.ran === 'startCombat' && Game.tbfight && !Game.tbfight.over, J(r4));
  end(Game);

  process.stdout.write(`\n${pass} passed, ${fail} failed\n`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
