// test-garden-home.js — the garden lies behind the hall of the village you
// live in (gardenCultivation.js gardenHome). Every bed read and gate was
// pinned to tile (4,4), the first Haven, so an adopted neighbour's fire
// (betrayal.js adoptJoinedVillage, at the far record's own x/y) could never
// break ground or bring in a bed, and its people could never keep or cast on
// one (coordinator 2026-12-16, Q2: once adopted, a neighbour's people must
// produce for real; "garden" is one of the duties named).
//
// Proves, on the shared kit (scripts/godpath/lib.js):
//   1. at home nothing moves: home is (4,4), the beds are tile (4,4)'s
//   2. adopted: home is the new fire; the old beds stay on the old ground,
//      the new fire's beds are its own
//   3. the bearer at the new fire works its garden: the gate opens, a bed is
//      broken there (the ground under it turns to dirt), sown, and a ripe bed
//      is brought in; standing on the old Haven tile opens nothing
//   4. the new fire's people can keep the garden and cast on it: a resident
//      standing at the new fire is ready, one left at (4,4) is not; their
//      day's care tends the new fire's beds
//
// Run: node scripts/godpath/test-garden-home.js
'use strict';
const K = require('./lib');
const T = K.reporter('test-garden-home');

(async () => {
  const G = await K.load({ seed: 61904 });

  T.section('1. at home nothing moves');
  K.newRun(G);
  const h0 = G.gardenHome();
  T.ok('home is the first Haven, (4,4)', h0.x === 4 && h0.y === 4, JSON.stringify(h0));
  const oldPlots = G.gardenPlots();
  T.ok('the beds are tile (4,4)\'s', oldPlots === G.tileAt(4, 4).plots && G.gardenHomeTile() === G.tileAt(4, 4));
  oldPlots.push({ pid: null, plantedDay: 0, lastTend: 0, lastHarvest: 0, weeds: 0, dead: false, oldBed: true });

  T.section('2. adopted: the garden is the new fire\'s');
  const ov = (G.state.otherVillages || []).find(o => o && o.population > 2 && (o.x !== 4 || o.y !== 4));
  G.state.scholar.day = 41;
  G.catchUpSim(ov);
  G.state.scholar.joinedVillage = ov.id; G.state.scholar.probation = null;
  const nv = G.adoptJoinedVillage({});
  const h1 = G.gardenHome();
  T.ok('adopted, at the far record\'s own ground', nv && nv.px === ov.x && nv.py === ov.y, JSON.stringify({ x: ov.x, y: ov.y }));
  T.ok('home is the new fire', h1.x === ov.x && h1.y === ov.y, JSON.stringify(h1));
  const newPlots = G.gardenPlots();
  T.ok('the new fire\'s beds are its own tile\'s', newPlots === G.tileAt(ov.x, ov.y).plots && G.gardenHomeTile() === G.tileAt(ov.x, ov.y));
  T.ok('the old beds stay on the old ground', newPlots.length === 0 && G.tileAt(4, 4).plots.some(p => p.oldBed));

  T.section('3. the bearer works the new fire\'s garden');
  G.state.scholar.insideHaven = false;
  G.state.scholar.kcal = 3000;
  G.map.px = 4; G.map.py = 4;
  T.ok('on the old Haven tile the garden is shut', !G.gardenWorkGate().ok, G.gardenWorkGate().reason);
  G.map.px = ov.x; G.map.py = ov.y;
  T.ok('at the new fire the garden gate opens', G.gardenWorkGate().ok, JSON.stringify(G.gardenWorkGate()));
  T.ok('breaking ground is allowed there', G.gardenGate('make').ok, JSON.stringify(G.gardenGate('make')));
  // The square must not be dirt already, or the check below says nothing.
  const next = G.gardenSlot(0), before = G.genDetail(ov.x, ov.y);
  if (before[next.y][next.x] === 'dirt') before[next.y][next.x] = 'grass';
  const old = G.genDetail(4, 4);
  if (old[next.y][next.x] === 'dirt') old[next.y][next.x] = 'grass';
  T.ok('the ground there is unbroken before, at both fires', G.genDetail(ov.x, ov.y)[next.y][next.x] !== 'dirt' && G.genDetail(4, 4)[next.y][next.x] !== 'dirt');
  G.makePlot();
  T.ok('a bed is broken at the new fire', G.gardenPlots().length === 1 && G.tileAt(ov.x, ov.y).plots.length === 1 && G.tileAt(4, 4).plots.length === 1);
  const slot = G.gardenSlot(0);
  T.ok('the ground under it, at the new fire, turns to dirt', G.genDetail(ov.x, ov.y)[slot.y][slot.x] === 'dirt');
  T.ok('the old Haven\'s ground is left as it was', G.genDetail(4, 4)[slot.y][slot.x] !== 'dirt');
  const plant = (G.data.plants || []).find(p => p && p.edibility === 'safe' && (p.form === 'berries' || p.form === 'shoots'));
  const bed = G.gardenPlots()[0];
  G.gardenPlant(bed, plant.id, 1);
  const d = G.state.scholar.day;
  // Sown long enough ago to have had its growing-days through the seasons
  // (real seasons, w9 2026-12-18; day 1 was enough when crops grew in winter).
  for (let k = 1; k < 800; k++) { bed.plantedDay = d - k; if (G.gardenGrowthNeed(bed) <= 0) break; }
  T.ok('the sown bed ripens at the new fire', G.plotRipe(bed, d), JSON.stringify({ plant: plant.id, day: d }));
  const packBefore = (G.state.scholar.inventory || []).length;
  const pantryBefore = G.pantryKcalLive(G.state.village);
  G.harvestGarden();
  T.ok('the ripe bed is brought in', (G.state.scholar.inventory || []).length > packBefore || G.pantryKcalLive(G.state.village) > pantryBefore,
    JSON.stringify({ packBefore, pack: (G.state.scholar.inventory || []).length }));
  T.ok('and the bed records its harvest', bed.lastHarvest === d || !bed.pid);

  T.section('4. the new fire\'s people keep and cast on it');
  const people = (nv.roster || []).filter(id => String(id).indexOf('gen_adopt_') === 0);
  const here = people[0], away = people[1];
  G.npcNode(here); G.state.village.nodePos[here] = { nx: ov.x, ny: ov.y };
  G.state.village.nodePos[away] = { nx: 4, ny: 4 };
  T.ok('a resident at the new fire can keep the garden', G.gardenKeeperReady(here) === true);
  T.ok('one standing on the old Haven ground cannot', G.gardenKeeperReady(away) === false);
  G.gardenPlant(bed, plant.id, d);
  bed.lastTend = d - 3; bed.weeds = 2;
  T.ok('their care tends the new fire\'s bed', G.gardenMaintain(here) === 1 && bed.lastTend === d && bed.weeds === 0);
  // both hold green magic for this check (the plan is the ability engine's;
  // here only where they stand is under test)
  let at = [];
  const plan0 = G.gardenMagicPlan;
  G.gardenMagicPlan = function (vid) { return (vid === here || vid === away) ? { growth: 1, yield: 1.1, source: 'green_thumb' } : null; };
  try { at = G.gardenMagicCasters().map(c => c.vid); } catch (e) { console.warn('[test-garden-home] casters', e && e.message); }
  finally { G.gardenMagicPlan = plan0; }
  T.ok('a green hand at the new fire casts on its beds', at.indexOf(here) >= 0, JSON.stringify(at));
  T.ok('a green hand left at (4,4) does not', at.indexOf(away) < 0, JSON.stringify(at));

  T.section('5. the standing keeper stays at the fire');
  // "caretaker order stays at Haven" (villager-brain): a voluntary forage
  // the keeper picked becomes work at home; anyone else walks out. The
  // danger read is held at "go" so only the order is under test.
  const H = G.gardenHome(), vv = G.state.village;
  const keeper = here, other = people[2];
  for (const id of [keeper, other]) { vv.nodePos[id] = { nx: H.x, ny: H.y }; if (vv.away) delete vv.away[id]; }
  const ready = (id) => Object.assign(G.objOf(id), { kind: 'FORAGE', purpose: 'forage', state: 'ready', indoor: false, tx: H.x, ty: Math.max(0, H.y - 1), companion: null, targetVid: null, solo: true });
  const danger0 = G.objDanger;
  G.objDanger = function () { return { verdict: 'go' }; };
  // Food in the pantry: a keeper whose beds need nothing may go for food on a
  // day the pantry reads low to them (objPostRead, w12 2026-12-24); the order
  // is under test where it holds.
  G.stockPantry(150000, 'Foraged food', { foodKind: 'plant' });
  try {
    vv.gardenKeeper = keeper;
    ready(keeper); ready(other);
    G.objMaybeDepart(keeper, G.npcNode(keeper), true, H.x, H.y);
    G.objMaybeDepart(other, G.npcNode(other), true, H.x, H.y);
    T.ok('the keeper does not walk out on a forage they picked', !(vv.away || {})[keeper] && G.objOf(keeper).kind === 'HAVEN_CHORE' && G.gardenKeeperReady(keeper),
      JSON.stringify({ away: (vv.away || {})[keeper] || null, kind: G.objOf(keeper).kind }));
    T.ok('control: someone not keeping the beds does walk out', !!(vv.away || {})[other], JSON.stringify(G.objOf(other)));
    vv.gardenKeeper = null; ready(keeper);
    G.objMaybeDepart(keeper, G.npcNode(keeper), true, H.x, H.y);
    T.ok('with the order lifted, the same person walks out', !!(vv.away || {})[keeper]);
  } finally { G.objDanger = danger0; }

  T.section('6. the rest of home is the new fire too');
  const fearOf = () => people.slice(0, 3).map(id => G.npcNeeds(id).fear || 0).reduce((a, b) => a + b, 0);
  for (const id of people) G.npcNeeds(id).fear = 0;
  G.map.px = 4; G.map.py = 4;
  G.villageEvent('monster_attack');
  T.ok('standing on the old Haven ground, an attack does not rattle the new fire', fearOf() === 0, String(fearOf()));
  G.map.px = H.x; G.map.py = H.y;
  G.villageEvent('monster_attack');
  T.ok('at the new fire, an attack rattles its people', fearOf() > 0, String(fearOf()));
  // walking out from home clears the home tile's cached grounds
  const homeTile = G.tileAt(H.x, H.y);
  homeTile.detail = [['marker']];
  G.state.scholar.insideHaven = false;
  const nb = [[H.x + 1, H.y], [H.x - 1, H.y], [H.x, H.y + 1], [H.x, H.y - 1]].find(([x, y]) => x >= 0 && x <= 8 && y >= 0 && y <= 8);
  try { G.travelTo(nb[0], nb[1], true); } catch (e) { console.warn('[test-garden-home] travel', e && e.message); }
  T.ok('leaving the new fire clears its tile\'s grounds, as leaving Haven did', homeTile.detail === null, JSON.stringify({ at: [G.map.px, G.map.py], nb }));
  T.done();
})().catch(e => { console.error(e && e.stack || e); process.exit(1); });
