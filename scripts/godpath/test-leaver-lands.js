// test-leaver-lands.js: THE WALK-OUT ENDS SOMEWHERE (sense review
// 2026-12-17 #6; membership.js leaverLands, villager-objectives.js objPick
// LEAVE, game.js npcNodeTravel). A villager whose own goal is escape walks
// away from Haven at dawn. They used to walk a 999-part trip that never
// ended: still on the roster, still drinking Haven's water, still dying as
// Haven's. Claims:
//   1. the escape goal still picks LEAVE, as a day's walk (4 parts), not an
//      endless trip; the departure line still says they walk away
//   2. a day past the watch they are off the roster and out of v.away, and
//      no longer Haven's to feed or count
//   3. home first: a leaver whose home village stands lands there (its
//      population rises by one, their name on its roster)
//   4. with no home and no village Haven knows, they take the road by name
//      (state.roads.wanderers), as scatter.js does for the scattered
//   5. an old save's 999-part walk ends the same way
//   6. contrast: an ordinary trip of the same length comes home, still on
//      the roster
// Usage: node scripts/godpath/test-leaver-lands.js [seed]
'use strict';
const K = require('./lib');
const T = K.reporter('Leavers land somewhere');

(async () => {
  const seed = Number(process.argv[2]) || 7103;
  const Game = await K.load({ seed });
  K.newRun(Game);
  const v = Game.state.village;
  const s = Game.state.scholar;
  s.day = Math.max(s.day || 1, 3); // a trip's start day must read as a day (day 0 reads as today)
  const hx = v.px != null ? v.px : 4, hy = v.py != null ? v.py : 4;
  const ids = Game.npcIds().filter(id => id !== Game.villagerId);
  const said = [];
  const say0 = Game.say;
  Game.say = function (t) { said.push(String(t)); return say0.apply(this, arguments); };
  const setGoal = (id, g) => { v.bgGoals = v.bgGoals || {}; v.bgGoals[id] = g; const p = (Game.data.villagers || []).find(x => x.id === id); if (p && p.goal) p.goal = g; };
  // Start every trip from a clean slate: nobody away, everyone at home.
  for (const id of ids) { if (v.away) delete v.away[id]; try { Game.npcSetNode(id, hx, hy); } catch (e) { /* fixture */ } }
  const ovs = Game.state.otherVillages || [];
  const homeVillage = ovs.find(o => o && !o.extinct && (o.population | 0) > 0);
  T.ok('this seed has a standing neighbour village', !!homeVillage);
  if (!homeVillage) { T.done(); return; }

  // A day passes on the road: the trip started a day ago.
  const aDayLater = (id) => { const a = v.away[id]; a.sinceDay = s.day - 1; a.sincePart = Game.dayPart; Game.npcNodeTravel(); };

  // 1. The escape goal still walks away, as a day's walk.
  const a = ids[0], b = ids[1], c = ids[2], d = ids[3];
  setGoal(a, 'escape');
  T.ok('the escape goal reads back', Game.npcGoal(a) === 'escape');
  const o = Game.objPick(a, hx, hy);
  T.ok('the escape goal picks LEAVE as a day\'s walk, not an endless trip', o.kind === 'LEAVE' && o.purpose === 'leave' && o.partsLeft === 4, JSON.stringify({ kind: o.kind, parts: o.partsLeft }));
  said.length = 0;
  Game.objDepart(a, o, hx, hy, true);
  T.ok('they walk out (away, leave), and the line says so', !!(v.away[a] && v.away[a].purpose === 'leave') && said.some(t => /walks away from Haven/.test(t)), JSON.stringify(said));

  // 2 + 3. Home first.
  v.homeOf = v.homeOf || {};
  v.homeOf[a] = homeVillage.id;
  const popBefore = homeVillage.population | 0;
  const nm = String(Game.displayName(a));
  aDayLater(a);
  T.ok('a day past the watch they are off the roster and no longer away', v.roster.indexOf(a) < 0 && !v.away[a], JSON.stringify({ onRoster: v.roster.indexOf(a) >= 0, away: v.away[a] || null }));
  T.ok('home first: their home village takes them in', (homeVillage.population | 0) === popBefore + 1 && (!Array.isArray(homeVillage.roster) || homeVillage.roster.some(p => p && p.fromHaven && p.name === nm)), JSON.stringify({ popBefore, pop: homeVillage.population }));
  T.ok('nobody counts them as Haven\'s any more', Game.npcIds().indexOf(a) < 0);

  // 4. No home, no village Haven knows: the road, by name.
  const kv0 = Game.knowsVillage;
  Game.knowsVillage = () => false;
  setGoal(b, 'escape');
  if (v.homeOf) delete v.homeOf[b];
  const ob = Game.objPick(b, hx, hy);
  Game.objDepart(b, ob, hx, hy, false);
  const real = String((Game.vpOf(b) || {}).name || Game.displayName(b));
  aDayLater(b);
  const rd = Game.state.roads || {};
  T.ok('with no home and no known village, they take the road by name', v.roster.indexOf(b) < 0 && Array.isArray(rd.wanderers) && rd.wanderers.some(w => w && w.name === real), JSON.stringify({ onRoster: v.roster.indexOf(b) >= 0, wanderers: rd.wanderers || null }));
  Game.knowsVillage = kv0;

  // 5. An old save's endless walk ends too.
  setGoal(c, 'escape');
  const oc = Game.objPick(c, hx, hy);
  Game.objDepart(c, oc, hx, hy, false);
  v.away[c].duration = 999;
  aDayLater(c);
  T.ok('an old save\'s 999-part walk ends the same way', v.roster.indexOf(c) < 0 && !v.away[c]);

  // 6. Contrast: an ordinary day's trip comes home.
  setGoal(d, null);
  Game.npcSetNode(d, hx + 1, hy);
  v.away[d] = { nx: hx + 1, ny: hy, purpose: 'explore', sinceDay: s.day - 1, sincePart: Game.dayPart, duration: 4 };
  Game.npcNodeTravel();
  T.ok('an ordinary trip of the same length comes home, still on the roster', v.roster.indexOf(d) >= 0 && !v.away[d]);
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
