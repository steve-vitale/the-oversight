// test-foreign-hunt.js — (c) step 2: a foreign fire's hunting is food, by
// Haven's own hunt (foodWorkPick's role, foodTripCatch, takeGameNear).
//
// Proves, on the shared kit:
//   1. a person whose food work leans to the hunt goes hunting: the trip
//      carries the role foodWorkPick weighed; CONTROL: a gatherer gathers
//   2. the hunt takes game on their own ground, as a Haven hunter's does
//      (takeGameNear on the tile their take landed on)
//   3. a foreign hunter's trails are kept at their own fire, never in
//      Haven's books (hunterHome); Haven's hunters keep Haven's
//
// Run: node scripts/godpath/test-foreign-hunt.js
'use strict';
const K = require('./lib');
const T = K.reporter('test-foreign-hunt');

(async () => {
  const G = await K.load({ seed: 64464 });
  K.newRun(G);
  const S = G.state;
  const ovs = (S.otherVillages || []).filter(o => o && !o.extinct);
  for (const o of ovs) G._villageEnsure(o);
  const A = ovs[0];
  const living = o => o.roster.filter(p => p.alive !== false);

  const day = (o, role) => {
    const d0 = o.day, wood0 = o.wood;
    o.pantryKcal = 0; o.commons = null; o.wood = 500; o.water = { clean: o.waterCapL || 40, dirty: 0 };
    const trips = [], games = [];
    const fw = G.foodWorkPick, ftc = G.foodTripCatch, tg = G.takeGameNear;
    G.foodWorkPick = function (vid, pk, opts) { if (opts && opts.village === o) return [{ kind: 'FORAGE', w: 1, foodRole: role }]; return fw.apply(this, arguments); };
    G.foodTripCatch = function (vid, away) { trips.push({ vid, role: away.role, purpose: away.purpose, x: away.nx, y: away.ny }); return ftc.apply(this, arguments); };
    G.takeGameNear = function (vid, x, y, r) { games.push({ vid, x, y, role: r }); return tg.apply(this, arguments); };
    try { G._villageSeeded(o, 'test:hunt:' + role, () => G.simVillageDay(o)); }
    finally { G.foodWorkPick = fw; G.foodTripCatch = ftc; G.takeGameNear = tg; o.day = d0; o.wood = wood0; }
    return { trips, games };
  };

  T.section('1. the role they weighed');
  const h = day(A, 'hunt');
  T.ok('a hunter\'s trip is a hunt', h.trips.length > 0 && h.trips.every(t => t.role === 'hunt' && t.purpose === 'hunt'), JSON.stringify(h.trips.slice(0, 3)));
  const g = day(A, 'gather');
  T.ok('CONTROL: a gatherer\'s trip gathers', g.trips.length > 0 && g.trips.every(t => t.role === 'gather' && t.purpose === 'forage'), JSON.stringify(g.trips.slice(0, 3)));

  T.section('2. game on their ground');
  T.ok('each hunt looks for game where their take landed', h.games.length === h.trips.length && h.games.every((q, i) => q.x === h.trips[i].x && q.y === h.trips[i].y && q.role === 'hunt'), JSON.stringify({ g: h.games.length, t: h.trips.length }));
  T.ok('CONTROL: a gatherer takes no game', g.games.length === 0);

  T.section('3. their trails are their own');
  const fid = living(A)[0].id, hid = G.npcIds()[0];
  T.ok('a foreign hunter\'s books are their own fire\'s', G.hunterHome(fid) === A);
  T.ok('CONTROL: Haven\'s hunter keeps Haven\'s', G.hunterHome(hid) === S.village);
  const ids = new Set(living(A).map(p => p.id));
  T.ok('after their hunt, Haven\'s trail book holds none of them', !Object.keys(S.village.huntStalk || {}).some(k => ids.has(k)), JSON.stringify(Object.keys(S.village.huntStalk || {})));
  T.done();
})().catch(e => { console.error(e && e.stack || e); process.exit(1); });
