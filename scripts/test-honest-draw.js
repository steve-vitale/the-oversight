#!/usr/bin/env node
// test-honest-draw.js — food never vanishes silently at the village meal
// (was the CAPDRAW2 arm, now the default; w13 2026-12-24). The pantry draw
// takes whole pieces, so it can take more than the body can bank. What the
// body cannot bank stays in the pantry (as 'Meal leftovers' at Haven; in the
// other village's pantry at a joined fire), and the meal line says what was
// really banked. Cases run in their own process (one harness per process).
// Failing control: on lead/next 02fab9260a (arm off) haven and joined fail.
// 'age' (w13 2026-12-24): what goes back keeps the age of the food it came
// from; a meal or a ration can't reset the spoil clock. Failing control:
// lead/next cf4615110d gives leftovers and ration returns a fresh 3 days.
// 'risk' (w13 2026-12-24): leftovers are exactly as risky as the meal was to
// the person who ate it (the fire kills parasites, and disease where it
// cooked; poison, monster meat and unsafe food stay), the worst of several
// pieces; foodKind stays only when the pieces share it.
'use strict';
const fs = require('fs');
const path = require('path');
const { loadGame, setupGame, quietLog } = require('./sim-harness');

let pass = 0, fail = 0;
function ok(c, m) { if (c) { pass++; console.log('  ok  ' + m); } else { fail++; console.log('  FAIL ' + m); } }

const CASES = ['haven', 'joined', 'noarm', 'age', 'risk'];
const which = process.argv[2];
if (!which) {
  const { spawnSync } = require('child_process');
  let p = 0, f = 0;
  for (const c of CASES) {
    const env = Object.assign({}, process.env); delete env.CAPDRAW2;
    const r = spawnSync(process.execPath, [__filename, c], { encoding: 'utf8', env });
    const out = (r.stdout || '') + (r.stderr || '');
    out.split('\n').filter(l => /^  (ok|FAIL)/.test(l)).forEach(l => console.log(l));
    const m = /honest-draw: (\d+) passed, (\d+) failed/.exec(out);
    if (m) { p += +m[1]; f += +m[2]; } else { f++; console.log('  FAIL case ' + c + ' did not report\n' + out.slice(-800)); }
  }
  console.log(`\nhonest-draw: ${p} passed, ${f} failed`);
  process.exit(f ? 1 : 0);
}

const pantryKcal = v => (v.pantry || []).reduce((t, i) => t + (i.kcalEach || 0) * (i.units || 0), 0);

(async () => {
  if (which === 'noarm') {
    // No arm is left behind: the game source no longer reads CAPDRAW2.
    const dir = path.join(__dirname, '..', 'src', 'js');
    const hits = fs.readdirSync(dir).filter(f => f.endsWith('.js'))
      .filter(f => /process\.env\.CAPDRAW2/.test(fs.readFileSync(path.join(dir, f), 'utf8')));
    ok(hits.length === 0, 'no source file reads process.env.CAPDRAW2' + (hits.length ? ': ' + hits.join(', ') : ''));
  } else {
    const { Game } = await loadGame({ seed: which === 'haven' ? 4242 : which === 'age' ? 4848 : which === 'risk' ? 4949 : 4646, mode: 'honest-draw' });
    await quietLog(async () => { await setupGame(Game); });
    const v = Game.state.village, scholar = Game.state.scholar;
    const cap = Game.kcalCap();
    const said = [];
    const say0 = Game.say;
    Game.say = function (t) { said.push(String(t)); return say0.apply(this, arguments); };
    if (which === 'risk') {
      const day = scholar.day || 1;
      v.trust = v.trust || {}; v.trust[Game.villagerId] = 45;
      delete v.rationing;
      const left = () => (v.pantry || []).filter(i => i.name === 'Meal leftovers');
      // These scenes price the leftovers of one bowl, so the pot serves the
      // bowl whole (the one pot's share, early stakes 2027-01-01, is proved
      // in godpath/test-bearer-meal.js section 11).
      const meal = async (pieces, room) => {
        scholar.kcal = cap - room; scholar.health = 100;
        v.pantry = pieces;
        const pot = Game.potShare; Game.potShare = () => 1;
        try { await quietLog(async () => { Game.villageMeal(); }); } finally { Game.potShare = pot; }
        return left();
      };
      // Poisoned, unsafe food the fire doesn't make safe: it stays so.
      let L = await meal([{ name: 'Bitter stew', kcalEach: 5900, units: 1, spoilDay: day + 5, safe: false,
        poisonRisk: { p: 0.3, dmg: 10, note: 'nightshade' }, foodKind: 'plant' }], 2130);
      ok(L.length > 0 && L.every(i => i.poisonRisk && i.poisonRisk.note === 'nightshade'), 'poison stays in the leftovers');
      ok(L.every(i => i.safe === false), 'unsafe food stays unsafe (the pantry row still says UNSAFE)');
      ok(L.every(i => i.foodKind === 'plant'), 'one kind of food keeps its kind');
      // Disease the fire never reached stays, and the pantry still warns.
      L = await meal([{ name: 'Raw greens', kcalEach: 5900, units: 1, spoilDay: day + 5, safe: true,
        diseaseRisk: { p: 0.25, dmg: 8, note: 'raw' } }], 2130);
      ok(L.length > 0 && L.every(i => i.diseaseRisk && i.diseaseRisk.p === 0.25), 'disease the fire did not reach stays');
      ok(L.every(i => /Risky/.test(Game.foodMarker(i))), 'the risk warning still shows on the leftovers');
      // Meat the village cook cooked: the fire killed worms and disease, as it did for the diner.
      L = await meal([{ name: 'Cleaned venison', kcalEach: 5900, units: 1, spoilDay: day + 5, safe: true, foodKind: 'meat',
        foodState: 'cleaned', hiddenKcal: 9000, diseaseRisk: { p: 0.3, dmg: 8, note: 'raw' }, parasiteRisk: { id: 'worms', p: 0.35 } }], 2130);
      ok(L.length > 0 && L.every(i => !i.diseaseRisk && !i.parasiteRisk && i.foodState === 'cooked' && i.foodKind === 'meat'), 'cooked meat leftovers are cooked: no worms, no raw disease, still meat');
      // Several pieces: the worst of each; a mixed meal has no single kind.
      L = await meal([{ name: 'Beans', kcalEach: 500, units: 1, spoilDay: day + 1, safe: true, foodKind: 'plant', poisonRisk: { p: 0.1, dmg: 5, note: 'mild' } },
        { name: 'Smoked haunch', kcalEach: 5900, units: 1, spoilDay: day + 5, safe: true, foodKind: 'meat', poisonRisk: { p: 0.4, dmg: 10, note: 'bad' } }], 2130);
      ok(L.length > 0 && L.every(i => i.poisonRisk && i.poisonRisk.p === 0.4), 'several pieces: the worst poison rides');
      ok(L.every(i => !i.foodKind), 'a mixed meal has no single food kind');
      // Monster meat stays monster meat (its weirdness and disease survive the fire).
      const dz = ((Game.data.cooking || {}).monsterDiseases || []).find(z => (z.monsters || []).length);
      if (dz) {
        const pid = 'meat_' + dz.monsters[0];
        L = await meal([{ name: 'Monster cut', kcalEach: 5900, units: 1, spoilDay: day + 5, safe: true, foodKind: 'meat', plantId: pid }], 2130);
        ok(L.length > 0 && L.every(i => i.plantId === pid), 'monster meat leftovers are still that monster meat');
      } else ok(false, 'fixture: a monster disease exists in data');
      // Rationing: the half put back carries the meal's risk too.
      scholar.kcal = cap - 2000;
      v.pantry = [{ name: 'Bitter beans', kcalEach: 500, units: 8, spoilDay: day + 5, safe: false, foodKind: 'plant', poisonRisk: { p: 0.3, dmg: 10, note: 'nightshade' } }];
      v.rationing = { until: day + 1 }; v._rationSaidDay = -1;
      await quietLog(async () => { Game.villageMeal(); });
      const R = (v.pantry || []).filter(i => i.name === 'Ration returned');
      ok(R.length > 0 && R.every(i => i.poisonRisk && i.safe === false && i.foodKind === 'plant'), 'a ration put back keeps the poison, the unsafe mark and the kind');
    } else if (which === 'age') {
      const day = scholar.day || 1;
      const clocks = () => (v.pantry || []).filter(i => /Meal leftovers|Ration returned/.test(i.name)).map(i => i.spoilDay);
      v.trust = v.trust || {}; v.trust[Game.villagerId] = 45;
      delete v.rationing;
      // A slab that spoils tomorrow: its leftovers spoil tomorrow too.
      scholar.kcal = cap - 2130;
      v.pantry = [{ name: 'Smoked haunch', kcalEach: 5900, units: 1, spoilDay: day + 1, safe: true }];
      await quietLog(async () => { Game.villageMeal(); });
      let c = clocks();
      ok(c.length > 0 && c.every(d => d <= day + 1), 'meal leftovers keep the age of the food: spoil by day ' + (day + 1) + ', got ' + JSON.stringify(c));
      // A long-keeping slab: cooked leftovers still keep only a few days.
      scholar.kcal = cap - 2130;
      v.pantry = [{ name: 'Smoked haunch', kcalEach: 5900, units: 1, spoilDay: day + 30, safe: true }];
      await quietLog(async () => { Game.villageMeal(); });
      c = clocks();
      ok(c.length > 0 && c.every(d => d <= day + 30 && d >= day + 1), 'leftovers of long-keeping food never outlive it: ' + JSON.stringify(c));
      // Rationing: the half put back keeps the age of the meal it came from.
      scholar.kcal = cap - 2000;
      v.pantry = [{ name: 'Prepared beans', kcalEach: 500, units: 8, spoilDay: day + 1, safe: true }];
      v.rationing = { until: day + 1 };
      v._rationSaidDay = -1;
      await quietLog(async () => { Game.villageMeal(); });
      c = (v.pantry || []).filter(i => i.name === 'Ration returned').map(i => i.spoilDay);
      ok(c.length > 0 && c.every(d => d <= day + 1), 'a ration put back keeps the age of the meal: spoil by day ' + (day + 1) + ', got ' + JSON.stringify(c));
    } else if (which === 'haven') {
      // One indivisible 5900-kcal piece, room for 2130: the draw takes it whole.
      v.trust = v.trust || {}; v.trust[Game.villagerId] = 45;
      scholar.kcal = cap - 2130;
      v.pantry = [{ name: 'Smoked haunch', kcalEach: 5900, units: 1, spoilDay: (scholar.day || 1) + 30, safe: true }];
      const before = pantryKcal(v) + scholar.kcal;
      await quietLog(async () => { Game.villageMeal(); });
      const line = said.find(t => /^Village meal:/.test(t)) || '';
      ok(scholar.kcal === cap, 'the body banks what it can hold (' + scholar.kcal + ' of ' + cap + ')');
      ok(pantryKcal(v) + scholar.kcal === before, 'nothing vanished: pantry + body is ' + (pantryKcal(v) + scholar.kcal) + ', was ' + before);
      const left = (v.pantry || []).filter(i => i.name === 'Meal leftovers');
      ok(left.length > 0 && left.every(i => (i.kcalEach || 0) <= 500), 'what could not be eaten stays in the pantry as leftovers, in pieces');
      ok(/^Village meal: \+2130 kcal/.test(line), 'the line says what was banked: ' + line.slice(0, 60));
      ok(/Smoked haunch/.test(line) && /went back in the bins as leftovers/.test(line), 'the line names what went back');
      ok(v.lastPlayerMeal === 2130, 'the ledger records what was banked (' + v.lastPlayerMeal + ')');
    } else {
      // A joined fire: their pantry is abstract. Full shares at trust 20
      // (game.js); half shares at trust 5 (betrayal.js wrap). Room is 400 and
      // the share is bigger: what the body can't hold stays in their pantry.
      for (const [trust, label] of [[20, 'full share'], [5, 'half share']]) {
        Game.state.otherVillages = [{ id: 'testville', name: 'Testville', x: Game.map.px, y: Game.map.py,
          pantryKcal: 5000, trust }];
        scholar.joinedVillage = 'testville';
        scholar.kcal = cap - 400;
        said.length = 0;
        await quietLog(async () => { Game.villageMeal(); });
        const jv = Game.state.otherVillages[0];
        const line = said.find(t => /^Village meal at Testville/.test(t)) || '';
        ok(scholar.kcal === cap, label + ': the body banks what it can hold');
        ok(jv.pantryKcal === 4600, label + ': the rest stays in their pantry (' + jv.pantryKcal + ' of 5000 left)');
        ok(/^Village meal at Testville: \+400 kcal/.test(line), label + ': the line says what was banked: ' + line.slice(0, 60));
      }
    }
  }
  console.log(`\nhonest-draw: ${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e.stack); process.exit(1); });
