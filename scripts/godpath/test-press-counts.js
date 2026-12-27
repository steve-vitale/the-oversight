#!/usr/bin/env node
// Press counts reach an observer (w10 2026-12-27, vile-need panel follow-up).
// The vile-need panel's observer passed its own ctx to runDays and read
// ctx.vileNeed and plSkill_* from it afterwards: it found none. The counters
// were written all along, into the ctx the harness makes for itself
// (sim-harness runDays ignores opts.ctx). lib.tapCtx hands an observer that
// ctx. This proves both halves: the bot counts its presses into the ctx it is
// handed, and tapCtx reads that ctx through a real runDays.
// PREPARED: a fresh run; the thief placed in a slot, hunger and pantry food
// set by hand for the capable section. Controls: the observer's own ctx stays
// empty (the trap); the flag off counts nothing.
'use strict';
const K = require('./lib'), T = K.reporter('press-counts');
const H = require('../sim-harness');
const CAP = require('../policies/capable'), capable = CAP.capable || CAP;
(async () => {
  const G = await K.load({ seed: 12 });
  K.newRun(G);

  T.section('the ctx the harness hands the policy reaches the observer');
  const probe = { id: 'press-count-probe', daily(g, ctx) { ctx.probeDays = (ctx.probeDays || 0) + 1; } };
  const own = {};
  const tap = K.tapCtx(probe);
  await H.quietLog(() => H.runDays(G, tap.policy, { days: 2, ctx: own }));
  const got = tap.ctx();
  T.ok('control: a ctx passed in to runDays stays empty (the trap the panel fell in)', own.probeDays === undefined && got !== own, JSON.stringify(own));
  T.ok('tapCtx reads the harness ctx, where the policy counted', !!got && got.probeDays >= 1, JSON.stringify(got && { probeDays: got.probeDays }));

  T.section('capable counts its vile-need presses into the ctx it is handed');
  function hungryThief() {
    K.newRun(G);
    const s = G.state.scholar, v = G.state.village; s.day = 20;
    K.giveAbility(G, 'thief', { force: true });
    const h = G.gardenHome ? G.gardenHome() : { x: v.px, y: v.py }; G.map.px = h.x; G.map.py = h.y;
    v.pantry = (v.pantry || []).concat([{ name: 'Smoked venison', plantId: 'meat_white_tailed_deer', foodKind: 'meat', foodState: 'preserved', edible: true, safe: true, units: 10, kcalEach: 400, kg: 0.2, spoilDay: s.day + 30 }]);
    s.kcal = 800;
  }
  process.env.VILENEED = '1';
  hungryThief();
  const c1 = { notes: [] };
  capable.daily(G, c1);
  T.ok('a hungry thief at a stocked pantry: one press, counted', !!c1.vileNeed && c1.vileNeed['thief.steal_pantry'] === 1, JSON.stringify(c1.vileNeed || null));
  delete process.env.VILENEED;
  hungryThief();
  const c2 = { notes: [] };
  capable.daily(G, c2);
  T.ok('control: the flag off, nothing pressed or counted', !c2.vileNeed, JSON.stringify(c2.vileNeed || null));
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
