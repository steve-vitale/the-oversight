#!/usr/bin/env node
// test-playloop-held-card.js: the play loop's asks against w11's real person
// card (havenLife.js havenPeople, havenWork.js havenYardHold; w6 r6, a
// recheck of 49b8d8afc8, which was written before w11 r7 merged).
// - Under a muster with the monster within the yard's reach, "Could you
//   fetch water?" is drawn blocked with its reason: not pressed, not
//   remembered as a no (it lifts when the monster moves off).
// - The task a person already does reads "Doing it each day" (now: true):
//   a state, not a press. The ask is met: not pressed, not counted held.
// The card is the real game's (seed 64031, non-goal); only the monster's
// reach and who is inside are set, by stubbing havenWoodlotOpen and
// isSheltered (the muster's own reads).
// Controls: PL_ASK_REPRESS=1 presses through the card;
// PL_ASK_STANDING_HELD=1 is 49b8d8afc8's answer to a standing task.
// Usage: node scripts/test-playloop-held-card.js
'use strict';
const path = require('path');
const ROOT = path.resolve(__dirname, '..');
const K = require(path.join(ROOT, 'scripts', 'godpath', 'lib.js'));
const PL = require(path.join(ROOT, 'scripts', 'policies', 'playloop.js'));

let pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; process.stdout.write('ok - ' + name + '\n'); }
  else { fail++; process.stdout.write('FAIL - ' + name + (extra ? ' :: ' + extra : '') + '\n'); }
}
function withEnv(k, v, fn) { const was = process.env[k]; if (v == null) delete process.env[k]; else process.env[k] = v; try { return fn(); } finally { if (was == null) delete process.env[k]; else process.env[k] = was; } }

(async () => {
  const Game = await K.load({ seed: 64031 });
  K.newRun(Game);
  const P = PL.field.surface(Game);
  // Home, face to face with the people.
  const v = Game.state.village;
  const vid = (P.havenPeople() || []).map(p => p.vid).find(id => ((v.trust || {})[id] || 0) >= 20) || (P.havenPeople() || [])[0].vid;
  v.trust = v.trust || {}; v.trust[vid] = Math.max(60, v.trust[vid] || 0);
  const presses = [];
  const realDo = Game.havenPersonDo.bind(Game);
  Game.havenPersonDo = function (id, act, arg) { presses.push(act + ':' + arg); return realDo(id, act, arg); };
  const ask = (task, env) => withEnv(env && env[0], env && env[1], () => { const ctx = {}; presses.length = 0; const r = PL.staff.askThroughCard(Game, P, ctx).assignTask(vid, task); return { r, ctx, presses: presses.slice() }; });

  // A muster, the monster within the yard's reach.
  v.shelterMustered = true;
  const woodlot = Game.havenWoodlotOpen, sheltered = Game.isSheltered;
  Game.havenWoodlotOpen = () => false;
  Game.isSheltered = () => true;
  const row = ((P.havenPeople() || []).find(p => p.vid === vid) || { acts: [] }).acts.find(a => a.id === 'ask') || {};
  const water = (row.opts || []).find(o => o.id === 'water') || {};
  ok('the real card draws "fetch water" blocked under the muster, with its reason', water.ok === false && /within reach of the yard/.test(water.why || ''), JSON.stringify(water));
  const h = ask('water');
  ok('the held ask is not pressed and is not remembered as a no', h.r && h.r.held && h.presses.length === 0 && h.ctx.plAskHeld === 1 && !Object.keys(h.ctx.plAskNo || {}).length, JSON.stringify(h));
  const h0 = ask('water', ['PL_ASK_REPRESS', '1']);
  ok('control PL_ASK_REPRESS=1: it is pressed, and the engine answers held', h0.presses.length === 1 && h0.r && !h0.r.ok, JSON.stringify(h0));
  Game.havenWoodlotOpen = woodlot; Game.isSheltered = sheltered;
  v.shelterMustered = false;

  // A standing task: they already forage each day.
  v.assignments = v.assignments || {};
  v.assignments[vid] = { task: 'forage', day: (Game.state.scholar || {}).day || 0 };
  const row2 = ((P.havenPeople() || []).find(p => p.vid === vid) || { acts: [] }).acts.find(a => a.id === 'ask') || {};
  const fo = (row2.opts || []).find(o => o.id === 'forage') || {};
  ok('the real card draws the standing task as a state ("Doing it each day")', fo.now === true && fo.ok === false && /Doing it each day/.test(fo.sub || ''), JSON.stringify(fo));
  const st = ask('forage');
  ok('the standing ask is met: not pressed, not counted held', st.r && st.r.ok && st.r.standing && st.presses.length === 0 && st.ctx.plAskStanding === 1 && !st.ctx.plAskHeld, JSON.stringify(st));
  const st0 = ask('forage', ['PL_ASK_STANDING_HELD', '1']);
  ok('control PL_ASK_STANDING_HELD=1: it reads as held, and the staffing tries someone else', st0.r && st0.r.held && !st0.r.ok && st0.ctx.plAskHeld === 1, JSON.stringify(st0));
  console.log(`${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
