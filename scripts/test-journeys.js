#!/usr/bin/env node
// Journeys engine (Steve 2026-12-14: journeys replace walking).
// Proves: routes run over known ground only; a leg costs what walking the
// tile cost (LEG_STEPS ticks and LEG_STEPS x walkStepKcal kcal); arrival goes
// through travelTo (the player is on the new tile, it is visited and seen);
// the place record counts visits; heading home gets you home; area actions
// come from the real cellActions and areaPrepare puts you within reach
// without leaving the tile; a blocked leg stops honestly and charges nothing.
// Usage: node scripts/test-journeys.js [seed]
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
  const s = Game.state.scholar;
  ok('journeys module is loaded', typeof Game.journeyKinds === 'function' && typeof Game.journeyLeg === 'function');

  const kinds = Game.journeyKinds();
  ok('five kinds offered', kinds.map(k => k.id).join(',') === 'forage,hunt,explore,visit,tend', kinds.map(k => k.id).join(','));
  const forage = kinds.find(k => k.id === 'forage');
  ok('forage offers at least one route', forage.plans.length > 0);
  const known = (x, y) => { const t = Game.tileAt(x, y); return !!(t && (t.revealed || Game.mapSeen(x, y))); };
  const allKnown = kinds.every(k => k.plans.every(p => p.path.slice(0, -1).every(st => known(st.x, st.y))));
  ok('every route runs over known ground (only its end may be fog)', allKnown);
  const visitTend = kinds.filter(k => k.id === 'visit' || k.id === 'tend').every(k => k.plans.every(p => p.path.every(st => known(st.x, st.y))));
  ok('visit and tend never end in fog', visitTend);
  const sameRead = kinds.filter(k => new Set(k.plans.map(p => p.names.join('>'))).size !== k.plans.length).map(k => k.id);
  ok('no kind offers two routes that read the same', !sameRead.length, sameRead.join(','));
  const explore = kinds.find(k => k.id === 'explore');
  if (explore.plans.length) {
    const p = explore.plans[0];
    ok('explore ends in fog, reached over known ground', !known(p.target.x, p.target.y) && p.path.slice(0, -1).every(st => known(st.x, st.y)));
  }

  // Walk a forage route with at least one leg.
  const plan = forage.plans.find(p => p.legs >= 1) || null;
  ok('a forage route with a leg exists', !!plan);
  if (plan) {
    Game.journeyStart(plan);
    const k0 = s.kcal, t0 = s.dayTicks || 0, step = Game.walkStepKcal();
    const first = plan.path[0];
    const wasWalked = !!Game.tileAt(first.x, first.y).visited;
    const hadRecord = !!(Game.state.places && Game.state.places[first.x + ',' + first.y]);
    const r = await quietLog(() => Game.journeyLeg());
    if (r.ok) {
      ok('leg arrives on the next tile', Game.map.px === first.x && Game.map.py === first.y);
      const dt = (s.dayTicks || 0) - t0;
      ok('leg charges the walking ticks', dt === Game.JOURNEY_LEG_STEPS || s.day > 1, 'ticks ' + dt);
      ok('leg charges the walking kcal', k0 - s.kcal >= Game.JOURNEY_LEG_STEPS * step, 'kcal ' + (k0 - s.kcal));
      ok('the tile is visited and seen', Game.tileAt(first.x, first.y).visited && Game.mapSeen(first.x, first.y) === 'visited');
      ok('the place record counts the visit', Game.placeRecord(first.x, first.y).visits >= 1);
      // The record opens before travelTo marks the tile walked: a first
      // arrival is one visit, not two (2026-12-14 playthrough bug).
      if (!wasWalked && !hadRecord) ok('a first arrival counts one visit', Game.placeRecord(first.x, first.y).visits === 1, 'visits ' + Game.placeRecord(first.x, first.y).visits);
      const risk = Game.placeRisk(first.x, first.y);
      ok('risk is an estimate with a reason', ['low', 'some', 'high'].includes(risk.level) && !!risk.why);

      if (!Game.inCombat()) {
        const acts = Game.areaActions();
        ok('the area offers real actions', acts.length > 0, JSON.stringify(acts.map(a => a.label)));
        const far = acts.find(a => Math.max(Math.abs(a.cx - (s.mx ?? 4)), Math.abs(a.cy - (s.my ?? 4))) > 1) || acts[0];
        if (far) {
          const tx = Game.map.px, ty = Game.map.py;
          const prepared = Game.areaPrepare(far.cx, far.cy);
          ok('areaPrepare puts you within reach', prepared && Math.max(Math.abs(far.cx - s.mx), Math.abs(far.cy - s.my)) <= 1, far.label + ' at ' + far.cx + ',' + far.cy + ' you ' + s.mx + ',' + s.my);
          ok('areaPrepare never leaves the tile', Game.map.px === tx && Game.map.py === ty);
        }
      }
    } else {
      ok('first leg either arrives or stops honestly', !!(r.blocked || r.interrupted), JSON.stringify(r));
    }
  }

  // Home again.
  if (!Game.inCombat()) {
    Game.journeyHeadHome();
    let guard = 0, last = null;
    while (Game.state.journey && guard++ < 12) {
      last = await quietLog(() => Game.journeyLeg());
      if (!last.ok || last.done) break;
    }
    if (last && last.ok) ok('heading home gets you home', Game.journeyAtHome());
    else ok('heading home stops honestly when it must', !!(last && (last.blocked || last.interrupted)), JSON.stringify(last));
    Game.journeyEnd();
  }

  // A blocked first leg charges nothing.
  {
    const from = { x: Game.map.px, y: Game.map.py };
    let target = null;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const t = Game.tileAt(from.x + dx, from.y + dy);
      if (t) { target = { x: from.x + dx, y: from.y + dy }; break; }
    }
    const real = Game.travelBlockage;
    Game.travelBlockage = () => ({ blockType: 'fallen_tree', x: target.x, y: target.y });
    Game.journeyStart({ kind: 'forage', target, path: [target], legs: 1 });
    const k0 = s.kcal, t0 = s.dayTicks || 0;
    const r = await quietLog(() => Game.journeyLeg());
    Game.travelBlockage = real;
    ok('a blocked leg stops and names the block', !r.ok && r.blocked && r.blocked.blockType === 'fallen_tree');
    ok('a blocked leg charges nothing', s.kcal === k0 && (s.dayTicks || 0) === t0);
    ok('a blocked leg leaves you where you were', Game.map.px === from.x && Game.map.py === from.y);
    Game.journeyEnd();
  }

  // The bearer dies out on a journey: the route dies with them. The
  // successor wakes at Haven with no journey, and the fall is recorded.
  {
    const plan2 = Game.journeyKinds().find(k => k.id === 'forage').plans.find(p => p.legs >= 1);
    if (plan2) {
      Game.journeyStart(plan2);
      await quietLog(() => Game.journeyLeg());
      const where = { x: Game.map.px, y: Game.map.py };
      const lin0 = Game.lineage().length;
      await quietLog(() => Game.playerDeath('a test'));
      const lin1 = Game.lineage().length;
      if (lin1 > lin0 && !Game.over) {
        ok('a death ends the journey', Game.state.journey == null);
        const lf = Game.state.lastFall || {};
        ok('the fall is recorded where it happened', lf.x === where.x && lf.y === where.y && lf.n === lin1 && lf.day === s.day, JSON.stringify(lf));
        ok('the successor wakes at Haven', Game.journeyAtHome());
      } else ok('death passed the mantle (needs a successor)', false, 'lineage ' + lin0 + '->' + lin1 + ' over=' + Game.over);
    }
  }

  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
