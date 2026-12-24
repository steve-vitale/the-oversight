#!/usr/bin/env node
// test-village-fire.js — one fire (w13 2026-12-24, agent decision). The
// village meal's fire cooks what needs cooking, as your own fire would: a
// needsCooking piece eaten at the village meal loses its raw-food disease,
// for villagers and the bearer alike (fireCooked, the one reader used by
// pantryDraw, trackMealExposure, playerMealConsequences, drawReturnRisk).
// Unchanged: food that needs no cooking keeps its disease (raw greens stay
// risky), poison stays, and an uncooked draw (a ration eaten cold) still
// carries the disease. And a leftover of a piece the fire never reached
// still needs cooking, so a fire can clean it later.
// Failing control: lead/next before this change exposes the diner to the
// needsCooking piece's disease, and that leftover offers no cooking.
'use strict';
const { loadGame, setupGame, quietLog } = require('./sim-harness');

let pass = 0, fail = 0;
function ok(c, m) { if (c) { pass++; console.log('  ok  ' + m); } else { fail++; console.log('  FAIL ' + m); } }

(async () => {
  const { Game } = await loadGame({ seed: 5151, mode: 'village-fire' });
  await quietLog(async () => { await setupGame(Game); });
  const v = Game.state.village, scholar = Game.state.scholar;
  const day = scholar.day || 1;
  const RISK = { p: 0.25, dmg: 8, note: 'raw (it needed cooking)' };
  const mustCook = (units) => ({ name: 'Wild roots', kcalEach: 400, units, spoilDay: day + 5, safe: true, edible: true,
    foodKind: 'plant', needsCooking: true, diseaseRisk: { ...RISK } });
  const greens = (units) => ({ name: 'Raw greens', kcalEach: 400, units, spoilDay: day + 5, safe: true, edible: true,
    foodKind: 'plant', diseaseRisk: { p: 0.2, dmg: 5, note: 'raw' } });
  const draw = (pieces, want, opts) => {
    v.pantry = pieces; const exposure = Game.freshExposure();
    const d = Game.pantryDraw(v, want, Object.assign({ exposure }, opts));
    return { d, exposure };
  };

  // The villagers' day meal: the same cooked draw (cook:true, floor1).
  let r = draw([mustCook(4)], 800, { cook: true, round: 'floor1' });
  ok(r.d.taken === 800 && r.d.items.every(i => i.cooked), 'villager meal: the pot cooks what needs cooking');
  ok(r.exposure.raw.length === 0, 'villager meal: no raw-food disease from food the pot cooked');
  r = draw([greens(4)], 800, { cook: true, round: 'floor1' });
  ok(r.exposure.raw.length === 1, 'CONTROL villager meal: raw greens (no cooking wanted) keep their disease');
  r = draw([mustCook(4)], 800, { cook: false });
  ok(r.exposure.raw.length === 1, 'CONTROL a cold draw (no fire) still carries the disease');
  v.pantry = [{ ...mustCook(2), poisonRisk: { p: 0.3, dmg: 10, note: 'nightshade' } }];
  { const exposure = Game.freshExposure(); Game.pantryDraw(v, 400, { cook: true, exposure });
    ok(exposure.raw.length === 0 && exposure.poison.length === 1, 'CONTROL poison survives the fire that killed the disease'); }

  // The bearer's plate at the village meal: the same answer.
  const exps = [];
  const fe0 = Game.freshExposure;
  Game.freshExposure = function () { const e = fe0.apply(this, arguments); exps.push(e); return e; };
  v.trust = v.trust || {}; v.trust[Game.villagerId] = 45; delete v.rationing;
  scholar.kcal = Game.kcalCap() - 800;
  v.pantry = [mustCook(4)];
  await quietLog(async () => { Game.villageMeal(); });
  Game.freshExposure = fe0;
  const e = exps[exps.length - 1];
  ok(!!e && e.raw.length === 0, 'bearer at the village meal: no raw-food disease from food the pot cooked');

  // Leftovers of a needsCooking piece the pot cooked come back cooked and clean.
  scholar.kcal = Game.kcalCap() - 300;
  v.pantry = [{ ...mustCook(1), kcalEach: 2000 }];
  await quietLog(async () => { Game.villageMeal(); });
  let L = (v.pantry || []).filter(i => i.name === 'Meal leftovers');
  ok(L.length > 0 && L.every(i => !i.diseaseRisk && i.foodState === 'cooked'), 'leftovers of what the pot cooked come back cooked and clean');

  // A piece the fire never reached: its leftover still needs cooking, so a
  // fire can clean it later (the player's menu offers Cook it).
  const risk = Game.drawReturnRisk({ items: [{ item: mustCook(1), units: 1, effectiveKcal: 400, cooked: false }] });
  v.pantry = [];
  Game.stockPantry(300, 'Meal leftovers', { risk });
  L = (v.pantry || []).filter(i => i.name === 'Meal leftovers');
  ok(L.length > 0 && L.every(i => i.diseaseRisk && i.needsCooking), 'an uncooked piece\'s leftover keeps its disease and still needs cooking');
  const opts = Game.howFarOptions ? Game.howFarOptions(L[0]) : [];
  ok(opts.some(o => o.id === 'cook'), 'the leftover can be cooked clean at a fire (Cook it is offered)');

  console.log(`\nvillage-fire: ${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e.stack); process.exit(1); });
