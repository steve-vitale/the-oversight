#!/usr/bin/env node
// test-playloop-early-call.js: the play-loop bot calls the next wave early
// (w7's exam calendar, the 'wave:call' row) only when Haven can stand it,
// read from state and the row's own price line: the pantry holds
// EARLY_CALL_DAYS, the bearer is fit, Haven has its people and none of them
// is hurt, no muster is on, and at most one kind the price names is unknown.
// The row is the real one (havenGatherings), pressed through the real
// havenGatherDo; the offer is set open here (mastery is not this test's
// claim: waveLedger's own tests prove it). PL_EARLY_CALL=0 never calls.
// Usage: node scripts/test-playloop-early-call.js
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
  const Game = await K.load({ seed: 61905 });
  K.newRun(Game);
  const v = Game.state.village, s = Game.state.scholar;
  Game.map.px = v.px ?? 4; Game.map.py = v.py ?? 4;
  const P = PL.field.surface(Game);
  let price = { kinds: 2, known: ['Black Bear', 'Hushwolf'] };
  Game.waveEarlyCallOffer = () => ({ wave: 1, next: 2, dueDay: 30, inDays: 20, ok: true, why: '', price });
  const fed = () => { v.pantry = [{ name: 'Smoked fish', kcalEach: 1000, units: (v.roster || []).length * 2.4 * 14, foodState: 'preserved', spoilDay: 9999 }]; };
  const reset = () => { fed(); s.health = 100; v.health = {}; v.shelterMustered = false; const c = Game.waveCalendarState(); c.called = {}; };
  const run = (fn, env) => withEnv('PL_EARLY_CALL', env, () => {
    reset(); if (fn) fn();
    const ctx = {};
    const days = P.status().pantryDays;
    const row = (P.havenGatherings() || []).find(x => x.id === 'wave:call');
    PL.early.earlyCall(P, ctx, P.havenGatherings() || [], days, (x) => P.havenGatherDo(x.id));
    return { row: row && row.sub, called: Game.waveCalendarState().called[2] != null, ctx };
  });
  const a = run();
  ok('the row is on the card with its price', a.row && /Price: 2 new kinds/.test(a.row), JSON.stringify(a));
  ok('Haven fed, fit and whole, the kinds known: the bot calls it', a.called && a.ctx.plEarlyCall === 1, JSON.stringify(a));
  const off = run(null, '0');
  ok('PL_EARLY_CALL=0: never called (the control)', !off.called && off.ctx['plEarlyCallPassed_arm-off'] === 1 && !off.ctx.plEarlyCall, JSON.stringify(off));
  const thin = run(() => { v.pantry = []; });
  ok('the stores short: not called', !thin.called && thin.ctx['plEarlyCallPassed_stores'] === 1, JSON.stringify(thin));
  const hurt = run(() => { s.health = 40; });
  ok('the bearer hurt: not called', !hurt.called && hurt.ctx['plEarlyCallPassed_bearer'] === 1, JSON.stringify(hurt));
  const sick = run(() => { const id = (v.roster || []).find(x => x !== Game.villagerId); v.health[id] = 30; });
  ok('a resident hurt: not called', !sick.called && sick.ctx['plEarlyCallPassed_hurt'] === 1, JSON.stringify(sick));
  const must = run(() => { v.shelterMustered = true; });
  ok('a muster on: not called', !must.called && must.ctx['plEarlyCallPassed_muster'] === 1, JSON.stringify(must));
  price = { kinds: 3, known: [] };
  const unk = run();
  ok('three kinds Haven does not know: not called', !unk.called && unk.ctx['plEarlyCallPassed_unknown-kinds'] === 1, JSON.stringify(unk));
  price = { kinds: 1, known: [] };
  const one = run();
  ok('one unknown kind: called', one.called, JSON.stringify(one));

  // Through the evening's gatherings, as the bot plays it.
  price = { kinds: 2, known: ['Black Bear', 'Hushwolf'] };
  reset();
  const ctxG = {};
  PL.sense.gatherings(P, ctxG, P.status().pantryDays);
  ok('the evening gatherings read the row and call it', ctxG.plEarlyCall === 1 && Game.waveCalendarState().called[2] != null, JSON.stringify(ctxG));

  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
