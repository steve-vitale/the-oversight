#!/usr/bin/env node
// test-pantry-crumbs.js: a resident eats to their need from whole pieces when
// the bins hold a piece that fits (C14, field lane 2026-12-28). The villager
// draw (pantryDraw round 'floor1') stopped at the first piece too big for
// what was left, so a resident went short by a crumb with smaller food
// further down the shelf: 9-24% of resident days in the food ledger
// (evidence/2026-12-28/field-food-ledger). Whole pieces only, as before
// (Steve 2026-10-14, no fractionating).
// Claims:
// 1. Short by less than half of the first piece, the draw goes on to a
//    smaller piece that fits, and takes it whole.
// 2. Nothing smaller in the bins: the crumb waits (no forced extra piece).
// 3. Through the real villagerMealDay: a resident at home with 500s that
//    turn soon and 200s that keep eats their need, not 200 short.
// Usage: node scripts/test-pantry-crumbs.js [seed]
'use strict';
const path = require('path');
const { loadGame, setupGame, quietLog } = require(path.join(__dirname, 'sim-harness.js'));
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log('ok - ' + n); } else { fail++; console.log('FAIL - ' + n + (x ? ' :: ' + x : '')); } };
const J = JSON.stringify;

(async () => {
  const seed = Number(process.argv[2]) || 7101;
  const { Game: G } = await loadGame({ seed });
  await quietLog(() => setupGame(G, 'Columbus, Ohio'));
  const v = G.state.village, day = G.state.scholar.day || 1;
  // Plant food, no fire needed, eaten soonest-to-turn first: 500s, then
  // 1,000-kcal pieces, then 200s that keep.
  const shelf = (big, small) => [
    { name: 'Test greens', kcalEach: 500, units: big, spoilDay: day + 3, safe: true, kg: 0.5, foodKind: 'plant' },
    { name: 'Test roots', kcalEach: 1000, units: big ? 5 : 0, spoilDay: day + 5, safe: true, kg: 1, foodKind: 'plant' },
    { name: 'Test nuts', kcalEach: 200, units: small, spoilDay: day + 30, safe: true, kg: 0.2, foodKind: 'plant' },
  ].filter(i => i.units > 0);
  const kcalIn = () => v.pantry.reduce((t, i) => t + i.kcalEach * i.units, 0);

  // 1. 1,700 wanted from three 500s and more: 200 is left, under half of
  // the 1,000 that turns next; a 200 further down fits.
  v.pantry = shelf(3, 10);
  let d = G.pantryDraw(v, 1700, { round: 'floor1' });
  ok('short by a crumb, the draw takes a smaller piece that fits', d.taken === 1700, J({ taken: d.taken, items: d.items.map(i => [i.item.name, i.units]) }));
  ok('whole pieces only', d.items.every(i => Number.isInteger(i.units)), J(d.items.map(i => i.units)));
  ok('what was taken left the bins', kcalIn() === 1500 + 5000 + 2000 - 1700, String(kcalIn()));

  // 2. Nothing smaller: the crumb waits.
  v.pantry = shelf(3, 0);
  d = G.pantryDraw(v, 1700, { round: 'floor1' });
  ok('with nothing smaller, the crumb waits (no extra piece)', d.taken === 1500 && !d.shortOfFresh, J({ taken: d.taken, short: d.shortOfFresh }));

  // 3. Through villagerMealDay: one resident at home.
  const rid = (v.roster || []).find(id => id !== G.villagerId && G.getPerson(id) && !G.getPerson(id).dead && !(v.away || {})[id]);
  const person = G.getPerson(rid);
  v.ownStores = {};
  const need = G.tableNeed(rid, { person, healthFactor: 1, away: false });
  v.pantry = shelf(20, 20);
  const before = kcalIn();
  // The plate and the burn as the game has them today; a full plate would
  // ask more than need, a burn more again: the claim is about the crumb.
  const r = await quietLog(() => G.villagerMealDay(rid, person, v, { cookId: null }));
  const drew = before - kcalIn();
  ok('scene: a resident at home who drew from the pantry', !!rid && r && r.drawn > 0, J({ rid, r: r && { drawn: r.drawn, ate: r.ate, fasting: r.fasting } }));
  if (r && !r.fasting) {
    const short = need - r.ate;
    ok('the resident eats to within half the smallest piece of their need', short < 100, J({ need, ate: r.ate, drew, short }));
  } else ok('the resident eats to within half the smallest piece of their need (scene: not fasting)', false, 'fasted');
  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
