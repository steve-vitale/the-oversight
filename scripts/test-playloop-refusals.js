#!/usr/bin/env node
// test-playloop-refusals.js: the play-loop bot reads a refusal instead of
// pressing it again (w13's busy-work audit, 2026-12-18: 272 asks the card
// refused for trust, 120 Stash presses of bone the stash refused).
// - An Ask row closed for trust ("I don't take orders from strangers.") is
//   not pressed (plAskRowClosed).
// - A person who said no to a task is not asked it again until their trust
//   has moved (plAskRefusedSkip).
// - A material the Stash refused once is not offered again (plStashSkip).
// - A held ask (w11 r7: the card shows the choice blocked, with why, under a
//   muster with the monster in the yard's reach) is not pressed while the
//   card holds it (plAskHeld), and is not remembered as a no: once the hold
//   lifts it is asked. A press answered held:true is not a no either.
// PL_ASK_REPRESS=1 and PL_STASH_REPRESS=1 are the old bot.
// Usage: node scripts/test-playloop-refusals.js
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
  const Game = await K.load({ seed: 61904 });
  K.newRun(Game);
  const v = Game.state.village;
  Game.map.px = v.px ?? 4; Game.map.py = v.py ?? 4;
  const P = PL.field.surface(Game);
  const ids = (v.roster || []).filter(id => id !== Game.villagerId);
  const [stranger, sayer] = ids;
  v.trust = v.trust || {};
  for (const id of ids) v.trust[id] = 60;
  v.trust[stranger] = 10;
  // Presses counted on the card itself; the sayer says no to the creek.
  const pressed = [];
  const P2 = Object.assign(Object.create(P), {
    havenPersonDo: (vid, act, arg) => {
      pressed.push(vid + ':' + arg);
      if (vid === sayer && arg === 'fish') return { ok: false, why: 'no' };
      return P.havenPersonDo(vid, act, arg);
    },
  });
  const run = (repress, fn) => withEnv('PL_ASK_REPRESS', repress, () => { pressed.length = 0; v.assignments = {}; const ctx = {}; fn(ctx); return ctx; });

  const c1 = run(null, (ctx) => {
    for (let i = 0; i < 3; i++) PL.staff.askThroughCard(Game, P2, ctx).assignTask(stranger, 'fish');
  });
  ok('a row closed for trust is not pressed', pressed.length === 0 && c1.plAskRowClosed === 3, JSON.stringify({ pressed, c1 }));
  const c1o = run('1', (ctx) => {
    for (let i = 0; i < 3; i++) PL.staff.askThroughCard(Game, P2, ctx).assignTask(stranger, 'fish');
  });
  ok('PL_ASK_REPRESS=1: pressed every time (the old bot)', pressed.length === 3, JSON.stringify(pressed));

  const c2 = run(null, (ctx) => {
    for (let i = 0; i < 3; i++) PL.staff.askThroughCard(Game, P2, ctx).assignTask(sayer, 'fish');
  });
  ok('a no is not asked again while trust stands', pressed.length === 1 && c2.plAskRefusedSkip === 2, JSON.stringify({ pressed, c2 }));
  const c3 = run(null, (ctx) => {
    PL.staff.askThroughCard(Game, P2, ctx).assignTask(sayer, 'fish');
    v.trust[sayer] = 65;
    PL.staff.askThroughCard(Game, P2, ctx).assignTask(sayer, 'fish');
    PL.staff.askThroughCard(Game, P2, ctx).assignTask(sayer, 'cook');
  });
  ok('trust moved: asked again; another task is its own ask', pressed.length === 3 && !c3.plAskRefusedSkip, JSON.stringify({ pressed, c3 }));
  const c4 = run(null, (ctx) => { PL.staff.askThroughCard(Game, P2, ctx).assignTask(ids[2], 'fish'); });
  ok('a willing person is asked and takes it', pressed.length === 1 && c4.plStaffAskOk === 1 && ((v.assignments || {})[ids[2]] || {}).task === 'fish', JSON.stringify({ pressed, c4 }));

  // Held asks: the card holds the creek for ids[3] while holdOn; ids[4]
  // answers the press held:true.
  let holdOn = true;
  const [heldOne, heldAns] = [ids[3], ids[4]];
  const P4 = Object.assign(Object.create(P2), {
    havenPeople: () => (P.havenPeople() || []).map(pp => pp.vid !== heldOne || !holdOn ? pp : Object.assign({}, pp, { acts: (pp.acts || []).map(a => a.id !== 'ask' ? a : Object.assign({}, a, { opts: (a.opts || []).map(o => o.id === 'fish' ? Object.assign({}, o, { ok: false, why: 'It is within reach of the yard.' }) : o) })) })),
    havenPersonDo: (vid, act, arg) => { if (vid === heldAns) { pressed.push(vid + ':' + arg); return { ok: false, held: true, why: 'held' }; } return P2.havenPersonDo(vid, act, arg); },
  });
  ok('the roster has the people this test asks', heldOne && heldAns, JSON.stringify(ids));
  const h1 = run(null, (ctx) => { for (let i = 0; i < 3; i++) PL.staff.askThroughCard(Game, P4, ctx).assignTask(heldOne, 'fish'); });
  ok('a held ask is not pressed while the card holds it', pressed.length === 0 && h1.plAskHeld === 3 && !((heldOne + ':fish') in (h1.plAskNo || {})), JSON.stringify({ pressed, h1 }));
  const h1o = run('1', (ctx) => { for (let i = 0; i < 3; i++) PL.staff.askThroughCard(Game, P4, ctx).assignTask(heldOne, 'fish'); });
  ok('PL_ASK_REPRESS=1: the held ask is pressed every time (the old bot)', pressed.length === 3, JSON.stringify(pressed));
  const h2 = run(null, (ctx) => {
    holdOn = true; PL.staff.askThroughCard(Game, P4, ctx).assignTask(heldOne, 'fish');
    holdOn = false; PL.staff.askThroughCard(Game, P4, ctx).assignTask(heldOne, 'fish');
  });
  ok('the hold lifted: asked, and taken', pressed.length === 1 && h2.plAskHeld === 1 && h2.plStaffAskOk === 1, JSON.stringify({ pressed, h2 }));
  const h3 = run(null, (ctx) => { for (let i = 0; i < 2; i++) PL.staff.askThroughCard(Game, P4, ctx).assignTask(heldAns, 'fish'); });
  ok('a press answered held is not remembered as a no', pressed.length === 2 && h3.plAskHeldPressed === 2 && !h3.plAskRefusedSkip, JSON.stringify({ pressed, h3 }));

  // The Stash: bone has no place in it; it is refused once and not offered
  // again. Sticks go in.
  const s = Game.state.scholar;
  const stashRun = (repress) => withEnv('PL_STASH_REPRESS', repress, () => {
    const ctx = {};
    const out = [];
    for (let i = 0; i < 2; i++) {
      s.inventory = [{ name: 'Bone', material: 'bone', units: 30, kg: 1 }, { name: 'Stick', material: 'stick', units: 4, kg: 0.5 }];
      const cap = (P.status() || {}).packCap || 0;
      if (cap) s.inventory[0].units = Math.ceil(cap);
      const presses = [];
      const P3 = Object.assign(Object.create(P), { donateMaterial: (m, n) => { presses.push(m); return P.donateMaterial(m, n); } });
      PL.staff.stashHome(P3, ctx);
      out.push(presses);
    }
    return { out, ctx };
  });
  const st = stashRun(null), so = stashRun('1');
  ok('bone: refused once', st.out[0].includes('bone') && st.ctx.plStashRefused >= 1, JSON.stringify(st));
  ok('bone: not offered again', !st.out[1].includes('bone') && st.ctx.plStashSkip >= 1, JSON.stringify(st));
  ok('PL_STASH_REPRESS=1: offered again (the old bot)', so.out[1].includes('bone'), JSON.stringify(so));

  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
