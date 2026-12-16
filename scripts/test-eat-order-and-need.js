#!/usr/bin/env node
// test-eat-order-and-need.js — three food rules, on the real Game:
//   1. Injuries raise the day's need: +150 kcal per injury (calories.js).
//   2. Eat never swallows food that is not edible yet ("Food must be
//      known-edible AND in edible state." — food.js header).
//   3. Eat takes the most perishable food first, so the rest keeps.
// Usage: node scripts/test-eat-order-and-need.js   Exit 0 pass, 1 fail. No repo writes.
'use strict';
const path = require('path');
const { loadGame, setupGame } = require(path.join(__dirname, 'sim-harness'));

let pass = 0, fail = 0;
function check(name, cond, extra) {
  if (cond) { pass++; console.log('  PASS ' + name); }
  else { fail++; console.log('  FAIL ' + name + (extra ? ' — ' + extra : '')); }
}

(async () => {
  const { Game } = await loadGame({ seed: 20261215 });
  await setupGame(Game);
  const S = Game.state.scholar;
  const cal = (globalThis.Scattering || {}).calories;

  console.log('== injuries raise the day\'s need ==');
  {
    const bare = cal.dailyNeed({ injuries: [] });
    const two = cal.dailyNeed({ injuries: [{ id: 'cut' }, { id: 'bruise' }] });
    check('need is positive', bare > 0, String(bare));
    check('two injuries add 300 kcal', two === bare + 300, bare + ' -> ' + two);
  }

  const day = S.day || 1;
  function stack(name, extra) {
    return Object.assign({ name, kcalEach: 400, units: 3, plantId: 'test_' + name.replace(/\W/g, '_'), edible: true, spoilDay: day + 30 }, extra);
  }
  function eatWith(items, kcal) {
    S.inventory = S.inventory.filter(i => !(i.kcalEach > 0));
    items.forEach(i => S.inventory.push(i));
    S.kcal = kcal;
    Game.eat();
    return items.map(i => i.units);
  }
  const cap = Game.kcalCap();

  console.log('== eat skips food that is not edible yet ==');
  {
    const raw = stack('unprocessed root', { edible: false, spoilDay: day + 1 });
    const ok = stack('known tuber');
    const [rawLeft, okLeft] = eatWith([raw, ok], 0);
    check('control: edible food was eaten', okLeft < 3, String(okLeft));
    check('inedible food untouched', rawLeft === 3, String(rawLeft));
  }

  console.log('== eat takes the most perishable first ==');
  {
    // Room for exactly one unit: the soon-to-spoil stack must give it.
    const fresh = stack('fresh tuber', { spoilDay: day + 20 });
    const soon = stack('soft tuber', { spoilDay: day + 2 });
    const [freshLeft, soonLeft] = eatWith([fresh, soon], cap - 400);
    check('one unit eaten in all', (3 - freshLeft) + (3 - soonLeft) === 1, freshLeft + '/' + soonLeft);
    check('the soon-spoiling stack was eaten first', soonLeft === 2 && freshLeft === 3, 'fresh=' + freshLeft + ' soon=' + soonLeft);
  }

  console.log(pass + ' passed, ' + fail + ' failed');
  process.exit(fail === 0 ? 0 : 1);
})().catch(err => { console.error(err); process.exit(1); });
