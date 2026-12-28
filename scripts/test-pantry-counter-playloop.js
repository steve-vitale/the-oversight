#!/usr/bin/env node
// test-pantry-counter-playloop.js (field lane, C14, 2026-12-28): what the
// classic pack, counter and pantry offered that the play loop lacked.
//   1. The pantry into your pack (the classic "Pantry: pack for the day",
//      app.js renderPantryInline): journeys pantryTakeRead lists what Haven
//      holds that you know, how many fit, the clean water and the heft of
//      what you do not know; pantryTakeWords says what a take leaves Haven
//      before the press; pantryTakeDo takes through takeFromPantryBulk,
//      walking into the hall first. Away from Haven it is not offered; an
//      exile is refused; a row that moved is refused, never another taken.
//   2. The whole counter (the classic counter listed every haul with its own
//      choices; the play loop's card showed only the most urgent): journeys
//      counterOptions(pick) works any haul chosen from its items, and a
//      finished batch chosen there is packed, that batch and no other.
// Non-goal seed 777.
// Usage: node scripts/test-pantry-counter-playloop.js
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
  const Game = await K.load({ seed: 777 });
  K.newRun(Game);
  const s = Game.state.scholar, v = Game.state.village;
  Game.state.activeContest = null; Game.pendingEncounter = false;
  const home = () => { Game.map.px = v.px ?? 4; Game.map.py = v.py ?? 4; };
  home();
  if (s.insideHaven && Game.exitBuilding) Game.exitBuilding();
  s.inventory = s.inventory.filter(i => !(i.kcalEach > 0));
  const unknown = Game.data.plants.find(p => p.id && p.name && !Game.plantKnown(p.id));
  v.pantry = [
    { name: 'Trail mix', units: 6, kcalEach: 300, kg: 0.15, safe: true, edible: true, unit: 'bag', spoilDay: s.day + 60 },
    { name: unknown.name, plantId: unknown.id, units: 4, kcalEach: 50, kg: 0.2, safe: true, edible: true, spoilDay: s.day + 10 },
  ];
  v.water = { clean: 5, dirty: 0 };
  const r = Game.pantryTakeRead();
  ok('at Haven the pantry is offered', r && r.ok, J(r));
  ok('what you know is listed, by name, with its kcal', r.rows.length === 1 && r.rows[0].name === 'Trail mix' && r.rows[0].kcalEach === 300 && r.rows[0].units === 6, J(r.rows));
  ok('what you do not know is only its heft', r.unknownKg === 0.8 && !r.rows.some(x => x.name === unknown.name), J([r.unknownKg, r.rows.map(x => x.name)]));
  ok('the clean water is offered', r.water && r.water.units === 5, J(r.water));
  ok('each row says how many fit your pack', r.rows[0].fit === 6 && r.water.fit >= 1, J([r.rows[0].fit, r.water.fit, r.carry, r.cap]));
  const tw = Game.pantryTakeWords('0', 2);
  ok('a take is priced in what it leaves Haven before the press', tw && typeof tw.words === 'string' && tw.words.length > 0, J(tw));
  // A richer row, for a take past the day's allowance (a day's food plus the stores' plenty).
  v.pantry[0].kcalEach = 1000;
  const big = Game.pantryTakeWords('0', 6), small = Game.pantryTakeWords('0', 1);
  v.pantry[0].kcalEach = 300;
  ok('more than the day\'s share is marked before the press', small && !small.past && big && big.past && !!big.mark && big.allow < 6000, J([small, big]));

  const kcal0 = s.inventory.filter(i => i.name === 'Trail mix').reduce((t, i) => t + i.units, 0);
  const t1 = Game.pantryTakeDo('0', 2, 'Trail mix');
  const kcal1 = s.inventory.filter(i => i.name === 'Trail mix').reduce((t, i) => t + i.units, 0);
  ok('Take 2: two bags into your pack, four left in the pantry', t1.ok && kcal1 - kcal0 === 2 && v.pantry[0].units === 4, J([t1, kcal1, v.pantry[0].units]));
  ok('the take walked into the hall through its door', !!s.insideHaven, J(s.insideHaven));
  // The stepper was opened on Trail mix; by the press, Jerky sits at that index.
  v.pantry.push({ name: 'Jerky', units: 3, kcalEach: 250, kg: 0.1, safe: true, edible: true, unit: 'strip', spoilDay: s.day + 60 });
  const stale = Game.pantryTakeDo(String(v.pantry.length - 1), 1, 'Trail mix');
  ok('control: a row that is not the one named is refused, nothing taken', !stale.ok && v.pantry[v.pantry.length - 1].units === 3 && !s.inventory.some(i => i.name === 'Jerky'), J([stale, v.pantry.map(p => p.name + ' ' + p.units)]));
  v.pantry.pop();
  const w1 = Game.pantryTakeDo('water', 2);
  ok('Take 2 L of water: into your bottles, out of the cistern', w1.ok && v.water.clean === 3, J([w1, v.water]));

  // A full pack: nothing fits.
  s.inventory.push({ name: 'Stone pile', units: 1, kg: 200, kcalEach: 0, spoilDay: 9999 });
  const rFull = Game.pantryTakeRead();
  ok('a full pack: nothing fits, and the row says so', rFull.rows[0].fit === 0, J(rFull.rows[0]));
  const tFull = Game.pantryTakeDo('0', 1, 'Trail mix');
  ok('a take into a full pack takes nothing', !tFull.ok && v.pantry[0].units === 4, J([tFull, v.pantry[0].units]));
  s.inventory = s.inventory.filter(i => i.name !== 'Stone pile');

  // Away from Haven: not offered.
  if (s.insideHaven && Game.exitBuilding) Game.exitBuilding();
  K.standWild(Game);
  ok('control: away from Haven the pantry is not offered', Game.pantryTakeRead() === null, J(Game.pantryTakeRead()));
  home();
  s.exiled = true;
  const rx = Game.pantryTakeRead();
  ok('control: an exile is refused', rx && rx.ok === false && rx.rows.length === 0, J(rx));
  s.exiled = false;

  // ---------- the whole counter ----------
  if (s.insideHaven && Game.exitBuilding) Game.exitBuilding();
  Game.counterDo('hands', 'off');
  s.prepStash = [
    { name: 'Rabbit carcass', foodKind: 'meat', foodState: 'carcass', units: 1, kg: 1.5, kcalEach: 0, hiddenKcal: 1500, spoilDay: s.day + 1, safe: true },
    { name: 'Acorns', foodKind: 'plant', foodState: 'in_shell', units: 3, kg: 0.3, kcalEach: 100, spoilDay: s.day + 20, safe: true, edible: true },
    { name: 'Cooked nettle', plantId: 'stinging_nettle', foodKind: 'plant', foodState: 'cooked', edible: true, safe: true, units: 4, kcalEach: 17, kg: 0.05, spoilDay: s.day + 5 },
    { name: 'Cooked dock', foodKind: 'plant', foodState: 'cooked', edible: true, safe: true, units: 2, kcalEach: 20, kg: 0.05, spoilDay: s.day + 5 },
  ];
  const c0 = Game.counterOptions();
  ok('scene: the counter leads with its most urgent haul', c0 && c0.item && c0.item.name === 'Rabbit carcass', J(c0 && c0.item && c0.item.name));
  ok('the counter lists everything on it to choose instead', c0.items.length === 4 && c0.items.filter(x => x.ready).length === 2 && c0.more === 3, J(c0.items));
  const acornIdx = s.prepStash.findIndex(i => i.name === 'Acorns');
  const c1 = Game.counterOptions(acornIdx);
  ok('a haul chosen from the list is the one worked, with its own choices', c1.item.name === 'Acorns' && c1.options.some(o => o.verb === 'shell' && o.idx === acornIdx), J(c1.options));
  const dockIdx = s.prepStash.findIndex(i => i.name === 'Cooked dock');
  const c2 = Game.counterOptions(dockIdx);
  ok('a finished batch chosen from the list offers Pack it for the road', c2.ready && c2.options.length === 1 && c2.options[0].verb === 'packfood' && c2.options[0].idx === dockIdx, J(c2.options));
  Game.counterDo('packfood', dockIdx);
  ok('packing it takes that batch, not the first finished one', s.inventory.some(i => i.name === 'Cooked dock') && !s.inventory.some(i => i.name === 'Cooked nettle') && s.prepStash.some(i => i.name === 'Cooked nettle'), J(s.inventory.map(i => i.name)));
  const c3 = Game.counterOptions(99);
  ok('control: a pick that is not on the counter falls back to the most urgent', c3.item.name === 'Rabbit carcass', J(c3.item && c3.item.name));

  process.stdout.write(`\n${pass} passed, ${fail} failed\n`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
