#!/usr/bin/env node
// Time of day in the play loop (ledger C4). Steve 2026-12-15: "Time of day
// definitely matters, for animals and monsters."
// Proves on the real engine:
// - a journey can start at dusk, and its plans say when they are back
//   honestly: "after dark" when the walk there and back reaches night,
//   "not tonight" past the day's end, and otherwise the walk's length (the
//   work at the far end no longer counts toward it: "Back by midday",
//   Steve's call 2026-12-23, the wording changed to what is true);
// - a place's accounts keep the hour: a body found at dusk is an account of
//   the place after dark, and the walk counts as a visit after dark;
// - risk is learned per half of the day: what happened at night weighs less
//   by day and in full at night, and a place never walked after dark is
//   unknown at night (darkUnknown), whatever the day says;
// - what a place gives is learned the same way (placeYield's when), and a
//   forage at dusk records its hour.
// Usage: node scripts/test-time-of-day.js [seed]
'use strict';
const path = require('path');
const ROOT = path.join(__dirname, '..');
const { loadGame, setupGame, quietLog } = require(path.join(ROOT, 'scripts', 'sim-harness.js'));

let pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; console.log('ok - ' + name); }
  else { fail++; console.log('FAIL - ' + name + (extra ? ' :: ' + extra : '')); }
}

(async () => {
  const seed = Number(process.argv[2]) || 7;
  const { Game } = await loadGame({ seed });
  await quietLog(() => setupGame(Game, 'Columbus, Ohio'));

  // A place known by day only: walked once at first light.
  const kinds0 = Game.journeyKinds();
  const k0 = kinds0.find(k => k.plans && k.plans.some(p => p.path.length >= 1));
  const p0 = k0.plans.find(p => p.path.length >= 1);
  const day0 = p0.path[0];
  await quietLog(() => { Game.journeyStart(p0); Game.journeyLeg(); });
  const r0 = Game.placeRecord(day0.x, day0.y);
  ok('a walk by day is not a visit after dark', r0.visits >= 1 && !r0.darkVisits, JSON.stringify(r0));
  const rl = Game.placeRisk(day0.x, day0.y, 'light'), rd = Game.placeRisk(day0.x, day0.y, 'dark');
  ok('a place walked only by day is unknown after dark', rd.darkUnknown === true && rl.level !== 'none', JSON.stringify({ rl, rd }));
  await quietLog(() => Game.journeyWalk(true));
  if (Game.state.journey) Game.journeyEnd();

  // Dusk at Haven.
  await quietLog(() => { for (let i = 0; i < 4 && (Game.dayPart || 0) < 2; i++) Game.endDayPart(); });
  ok('it is dusk at Haven', Game.dayPart === 2 && Game.journeyAtHome(), `part ${Game.dayPart}`);
  const kinds = Game.journeyKinds();
  const plans = kinds.flatMap(k => k.plans || []);
  ok('journeys can be planned at dusk', plans.length > 0);
  const walkBack = p => (Game.state.scholar.dayTicks || 0) + p.legs * 2 * 8 + (p.crossings || []).reduce((a, c) => a + (c.ticks || 0), 0);
  const honest = p => p.backBy === 'at home' ? p.kind === 'tend'
    : walkBack(p) >= 512 ? p.backBy === 'not tonight'
    : walkBack(p) >= 384 ? p.backBy === 'after dark'
    : ['a short walk', 'a long walk', 'a good part of the day on foot'].includes(p.backBy);
  ok('their plans say when they are back, honestly', plans.every(honest), [...new Set(plans.map(p => p.backBy + '@' + walkBack(p)))].join(', '));

  // A body lies on the first leg; walk there at dusk.
  const plan = plans.find(p => p.path.length >= 1 && !(p.path[0].x === day0.x && p.path[0].y === day0.y)) || plans.find(p => p.path.length >= 1);
  const at = plan.path[0];
  Game.corpses().push({ id: 'tod_test_body', kind: 'person', name: 'A stranger', node: { x: at.x, y: at.y }, day: Game.state.scholar.day });
  await quietLog(() => { Game.journeyStart(plan); Game.journeyLeg(); });
  const here = Game.map.px === at.x && Game.map.py === at.y;
  ok('the first leg is walked at dusk', here && (Game.dayPart || 0) >= 2, `${Game.map.px},${Game.map.py} part ${Game.dayPart}`);
  const acc = Game.placeAccounts(at.x, at.y).find(a => a.kind === 'body' && a.id === 'tod_test_body');
  ok('the body found at dusk is an account with its hour', acc && acc.part >= 2, JSON.stringify(acc));
  ok('the walk is a visit after dark', (Game.placeRecord(at.x, at.y).darkVisits || 0) >= 1);
  const nightRisk = Game.placeRisk(at.x, at.y, 'dark'), dayRisk = Game.placeRisk(at.x, at.y, 'light');
  ok('what happened at night is the night\'s risk in full', nightRisk.level === 'high' && !nightRisk.darkUnknown, JSON.stringify(nightRisk));
  ok('and weighs less by day', dayRisk.level === 'some', JSON.stringify(dayRisk));
  ok('with no hour asked, the old reading is unchanged', Game.placeRisk(at.x, at.y).level === 'high');

  // A forage at dusk records its hour (placeLore).
  const a = (Game.areaActions() || []).find(x => x.label === 'Forage');
  if (a && Game.areaPrepare(a.cx, a.cy)) {
    await quietLog(() => Game.areaDo(a.cx, a.cy, a.raw || a.label));
    const g = Game.placeGains(at.x, at.y).find(x => x.act === 'forage' && x.who === 'you');
    ok('a forage at dusk records its hour', g && g.part >= 2, JSON.stringify(g));
  } else ok('a forage at dusk records its hour (skipped: nothing to forage on this leg)', true);

  // Yield per half of the day: a full haul at night, empty hands by day.
  const key = at.x + ',' + at.y;
  const day = Game.state.scholar.day;
  Game.state.placeGains[key] = [
    { act: 'hunt', day, who: 'you', told: false, heard: true, kcal: 3000, items: { 'Deer carcass': 1 }, empty: false, kg: 40, part: 3 },
    { act: 'hunt', day: day - 1, who: 'you', told: false, heard: true, kcal: 0, items: {}, empty: true, part: 1 },
  ];
  const yd = Game.placeYield(at.x, at.y, 'dark').acts.hunt, yl = Game.placeYield(at.x, at.y, 'light').acts.hunt;
  ok('what a place gives at night is learned apart from the day', yd && yl && yd.level > yl.level, JSON.stringify({ dark: yd && yd.level, light: yl && yl.level }));

  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
