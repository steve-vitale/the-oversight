#!/usr/bin/env node
// test-cold-death-name.js (w9 2026-12-27, the lead's decision): a death that
// cold brought to the 1 HP floor is not named 'the night'. When the night
// finds the bearer's body at 0, or a trivial deficit finishes it, the death
// is named by the bearer's own last hit of this day or the day before:
// cold's floor save names it 'cold'; an illness's last cramp names it
// 'sickness' (capable 92415 in evidence/2026-12-27/cold-16: cold took the
// bearer 9 -> 1, gut rot's last cramp 1 -> 0, the night said 'the night').
// The floor stays (Steve's question). Prepared scenes, non-goal seed 64102.
// Usage: node scripts/test-cold-death-name.js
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
  const G = await K.load({ seed: 64102 });
  K.newRun(G);
  const s = G.state.scholar, v = G.state.village;
  const C = globalThis.Scattering.calories;
  const bearer = G.villagerId;
  // the night's own accounting, on a copy of the bearer's body: kcal a
  // little short of the night's burn (a trivial deficit, not starvation),
  // or a body the day already left at 0
  const night = (body, o) => {
    const b = Object.assign({}, s, body);
    const need = C.dailyNeed(b);
    b.kcal = need - 20; b.hydration = 100;
    return C.resolveDay(b, v, Object.assign({ weather: 'clear', dayTicks: 0, bearer }, o || {}));
  };

  // 1. cold's floor save through the real route
  s.health = 9; delete s.lastHurt;
  G.addHealth(-15, { scene: 'cold', minHealth: 1 });
  ok('cold stops at the floor', s.health === 1, J(s.health));
  ok('the floor save is the bearer\'s last hit, named cold', s.lastHurt && s.lastHurt.cause === 'cold' && s.lastHurt.vid === bearer && s.lastHurt.day === s.day, J(s.lastHurt));
  const r1 = night({ health: 1, lastHurt: s.lastHurt });
  ok('a trivial deficit finishing a cold-floored body is a death by cold', !r1.ok && r1.killedBy === 'cold', J(r1));
  const r1b = night({ health: 0, lastHurt: s.lastHurt, wounds: [], diseases: {} });
  ok('a body at 0 after cold\'s floor save, nothing since, is a death by cold', !r1b.ok && r1b.killedBy === 'cold', J(r1b));
  const r1c = night({ health: 1, lastHurt: s.lastHurt, day: s.day + 1 });
  ok('the floor save of the night before still names it', r1c.killedBy === 'cold', J(r1c));

  // 2. controls: what does not name it cold
  const r2 = night({ health: 1, lastHurt: s.lastHurt, day: s.day + 2 });
  ok('an older floor save does not name it', r2.killedBy === 'the night', J(r2));
  const r3 = night({ health: 1, lastHurt: s.lastHurt }, { bearer: 'someone_else' });
  ok('a successor never inherits the dead bearer\'s hit', r3.killedBy === 'the night', J(r3));
  s.health = 40; delete s.lastHurt;
  G.addHealth(-15, { scene: 'cold', minHealth: 1 });
  ok('a cold hit that did not reach the floor names nothing', s.health === 25 && s.lastHurt && s.lastHurt.cause === null, J(s.lastHurt));
  s.health = 9; G.addHealth(-15, { scene: 'cold', minHealth: 1 }); G.addHealth(-5, { scene: 'world' });
  ok('any later hit through the route replaces it (no name)', s.lastHurt.cause === null, J(s.lastHurt));
  const b5 = Object.assign({}, s, { health: 1, lastHurt: { cause: 'cold', day: s.day, vid: bearer }, hydration: 100 });
  b5.kcal = C.dailyNeed(b5) - 2000;
  const r5 = C.resolveDay(b5, v, { weather: 'clear', dayTicks: 0, bearer });
  ok('a real deficit is starvation, whatever the last hit', !r5.ok && r5.killedBy === 'starvation', J(r5));

  // 3. an illness's cramp after the floor save is the last hit, named sickness
  // (seed 92415's death). Since the status-tick death fix (w9 2026-12-27) a
  // cramp that takes the last HP ends the bearer at once, by sickness
  // (test-status-tick-death.js); here the cramp does not kill, and a body
  // the night then finds is named by it.
  s.health = 9; G.addHealth(-15, { scene: 'cold', minHealth: 1 });
  s.health = 5;
  G.applyStatus('scholar', 'gutrot', { source: 'creek water' });
  G.tickStatuses('scholar', 'dayPart');
  ok('the cramp takes its 2 HP', s.health === 3, J(s.health));
  ok('the cramp is the last hit, named sickness', s.lastHurt && s.lastHurt.cause === 'sickness', J(s.lastHurt));
  (G.seList('scholar') || []).slice().forEach(st => G.seRemove('scholar', st));
  s.diseases = {};
  const r6 = night({ health: 0, lastHurt: s.lastHurt, wounds: [], diseases: {} });
  ok('the illness over, its last cramp still names the death', !r6.ok && r6.killedBy === 'sickness', J(r6));

  // 4. the game's own night: endDay names the bearer's death
  const bearer4 = G.villagerId;
  s.health = 9; delete s.lastHurt;
  G.addHealth(-15, { scene: 'cold', minHealth: 1 });
  s.wounds = []; s.diseases = {};
  const causes = []; const bd0 = G.bearerDies;
  G.bearerDies = function (c) { causes.push(c); return bd0.apply(this, arguments); };
  G.maybeCheatDeath = () => false;
  s.kcal = C.dailyNeed(s) - 20; s.hydration = 100;
  const rd0 = C.resolveDay; let seen = null;
  C.resolveDay = function (b, vv, o) { const r = rd0.apply(this, arguments); seen = { r, bearer: o && o.bearer }; return r; };
  try { G.endDay(); } finally { C.resolveDay = rd0; G.bearerDies = bd0; }
  ok('endDay passes the bearer to the night', seen && seen.bearer === bearer4, J(seen && seen.bearer));
  ok('the game names the cold-floored bearer\'s death cold', seen && !seen.r.ok && causes[0] === 'cold', J({ causes, r: seen && seen.r }));

  process.stdout.write(`\n${pass} passed, ${fail} failed\n`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
