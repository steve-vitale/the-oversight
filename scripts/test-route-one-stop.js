#!/usr/bin/env node
// One stop per place (2026-12-28, the lead: the journey strip showed "The
// old trail" twice). Two neighbouring tiles that read the same are one place
// to the player: a route's names (the dawn row and its dedupe key) and the
// route bar on the place screen (journeyRouteStops) say it once.
// Usage: node scripts/test-route-one-stop.js [seed]
const path = require('path');
const { loadGame, setupGame, quietLog } = require(path.join(__dirname, 'sim-harness.js'));

let pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; console.log('ok - ' + name); }
  else { fail++; console.log('FAIL - ' + name + (extra ? ' :: ' + extra : '')); }
}
const repeats = (names) => names.some((n, i) => i > 0 && n === names[i - 1]);

(async () => {
  const seed = Number(process.argv[2]) || 7;
  const { Game } = await loadGame({ seed });
  await quietLog(() => setupGame(Game, 'Columbus, Ohio'));
  ok('journeyRouteStops is provided', typeof Game.journeyRouteStops === 'function');

  // The longest route offered, its first two tiles made trail and the rest not.
  let plan = null;
  for (const k of Game.journeyKinds()) for (const p of k.plans) if (!plan || p.path.length > plan.path.length) plan = p;
  ok('a route of two tiles or more is offered', !!plan && plan.path.length >= 2, plan && plan.path.length);
  if (!plan || plan.path.length < 2) { console.log(`\n${pass} passed, ${fail} failed`); process.exit(1); }
  const [a, b] = plan.path;
  Game.tileAt(a.x, a.y).type = 'trail_edge';
  Game.tileAt(b.x, b.y).type = 'trail_edge';
  Game.tileAt(b.x, b.y).revealed = true; // a route may end in fog; this one's trail is known ground
  for (const p of plan.path.slice(2)) if (Game.tileAt(p.x, p.y).type === 'trail_edge') Game.tileAt(p.x, p.y).type = 'meadow';
  ok('both tiles read "The old trail"', Game.journeyPlaceName(a.x, a.y) === 'The old trail' && Game.journeyPlaceName(b.x, b.y) === 'The old trail');

  const stops = Game.journeyRouteStops(plan.path, 0);
  ok('the two trail tiles are one stop', stops[0].name === 'The old trail' && stops[0].tiles === 2 && (!stops[1] || stops[1].name !== 'The old trail'), JSON.stringify(stops.map(s => s.name)));
  ok('every tile is in some stop', stops.reduce((n, s) => n + s.tiles, 0) === plan.path.length);
  ok('no stop repeats its neighbour', !repeats(stops.map(s => s.name)));

  // On the way: one tile of the trail behind, standing on the second.
  const hx = Game.map.px, hy = Game.map.py;
  Game.map.px = b.x; Game.map.py = b.y;
  const mid = Game.journeyRouteStops(plan.path, 2);
  ok('at the end of the trail: one stop, here and done', mid[0].here && mid[0].done && (!mid[1] || !mid[1].done), JSON.stringify(mid));
  Game.map.px = a.x; Game.map.py = a.y;
  const first = Game.journeyRouteStops(plan.path, 1);
  ok('on its first tile the trail stop is here, not yet done', first[0].here && !first[0].done, JSON.stringify(first[0]));

  Game.map.px = hx; Game.map.py = hy;
  // Every route offered from home names each place once.
  const all = [];
  for (const k of Game.journeyKinds()) for (const p of k.plans) all.push(p.names);
  ok('routes are offered after the change', all.length > 0);
  ok('no offered route names the same place twice in a row', !all.some(repeats), JSON.stringify(all.filter(repeats)));
  const mine = Game.journeyKinds().flatMap(k => k.plans).find(p => p.path.length === plan.path.length && p.path.every((s, i) => s.x === plan.path[i].x && s.y === plan.path[i].y));
  if (mine) ok('the trail route reads "The old trail" once', mine.names.filter(n => n === 'The old trail').length === 1, mine.names.join(' > '));

  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
