#!/usr/bin/env node
// test-water-assigned.js: an ASKED water run is decided by what is true, not
// a roll, the same rule as a person's own water run (w12 2026-12-26, the
// lead: "An assigned hauler also needs water they know within reach.
// Knowing none, the assignment card says so plainly, and the duty becomes a
// search the way objWaterRun does it."). Through the game's own paths
// (game.js assignTask, resolveOneAssignment water; havenWork.js
// assignWaterRun, havenYardHold, havenWaterUnknown; havenLife.js
// havenPersonActs, the person card's ask row):
//   - knowing water within a duty's reach, the asked run carries as before;
//   - knowing none, the card's water choice, the standing row and the reply
//     to the ask all say each run is a search; a search that finds water
//     brings it and they know it after; one that finds none brings none;
//   - water they were told of on dry ground brings none, and is known dry;
//   - no Math.random draw decides the run;
//   - an old save's ask (no place memory, no new fields) is taken and
//     resolved without error;
//   - failing control: with the ground check made blind, the dry asked run
//     brings water home, so the dry result above is the ground check's doing.
'use strict';
const K = require('./lib');
const T = K.reporter('test-water-assigned');

(async () => {
  const G = await K.load({ seed: +(process.env.SEED || 7) });
  K.newRun(G);
  const v = G.state.village;
  const hx = v.px ?? 4, hy = v.py ?? 4;
  const WET = ['creek', 'pond', 'water', 'river', 'lake', 'spring', 'wetland'];
  const people = (v.roster || []).filter(id => id !== G.villagerId && !(G.getPerson(id) || {}).dead);
  const w = people[0];
  T.ok('a resident to ask', !!w);
  v.trust = v.trust || {}; v.trust[w] = 80;
  const dry = () => { for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) { const t = G.map.tiles[y][x]; if (t && WET.includes(t.type)) t.type = 'meadow'; } };
  const wet = (x, y, type) => { G.map.tiles[y][x].type = type || 'creek'; };
  const forget = () => { v.vbrain = v.vbrain || {}; v.vbrain.places = v.vbrain.places || {}; v.vbrain.places[w] = {}; };
  const saw = (x, y) => G.vbrainNotePlace(w, x, y);
  const told = (x, y, terrain) => G.vbrainNotePlace(w, x, y, { secondhand: true, toldBy: people[1], terrain });
  const place = (x, y) => (((v.vbrain || {}).places || {})[w] || {})[x + ',' + y] || null;
  const said = []; const say0 = G.say; G.say = function (t) { said.push(String(t)); return say0.apply(this, arguments); };
  const cistern = () => { const x = v.water || {}; return (x.clean || 0) + (x.dirty || 0); };
  // one asked water run, resolved by the game's own assignment path
  const haul = () => { v.water = { clean: 0, dirty: 0 }; said.length = 0; G.resolveOneAssignment(w, { task: 'water', assignedDay: G.state.scholar.day, standing: true }); return { water: cistern(), said: said.filter(t => /💧/.test(t)) }; };
  const card = () => { const acts = G.havenPersonActs(w) || []; const ask = acts.find(a => a.id === 'ask') || {}; return { ask, water: (ask.opts || []).find(o => o.id === 'water') || {} }; };
  const reach = G.waterDutyReach(w);
  T.ok('a water run\'s reach is a day\'s walk', reach === G.vbrainWaterReach(w) && reach === 2, String(reach));

  T.section('1. water they know: the ask and the run are as before');
  dry(); forget(); wet(hx + 1, hy); saw(hx + 1, hy);
  T.ok('no note on the card: they know water in reach', !card().water.sub || !/search/.test(card().water.sub), JSON.stringify(card().water));
  const h1 = haul();
  T.ok('the run brings creek water', h1.water > 0 && h1.said.some(t => /returns with \d+L of creek water/.test(t)), JSON.stringify(h1));

  T.section('2. none known: the card says so plainly, and the run is a search');
  dry(); forget();
  const c2 = card();
  T.ok('the water choice says each run is a search', c2.water.ok === true && /know no water in reach: each run is a search/.test(c2.water.sub || ''), JSON.stringify(c2.water));
  delete (v.assignments || {})[w];
  said.length = 0;
  const r2 = G.assignTask(w, 'water');
  T.ok('the ask is taken, and the reply says it', r2 && r2.ok && said.some(t => /Fetch water\..*know no water in reach/.test(t)), JSON.stringify([r2, said]));
  const c2b = card();
  T.ok('the standing row names the search', /Each day: fetch water \(a search\)/.test(c2b.ask.sub || ''), c2b.ask.sub);
  // the search goes where their sense of the ground points (the spatial
  // sense's pick among the ground they know least); PREPARED: every place
  // within reach is a pond, so wherever it points, it stands on water
  const spot = G.vbrainSpatialTarget(w, 'water', hx, hy, reach);
  T.ok('a place to search within reach', !!spot && spot.dist <= reach, JSON.stringify(spot));
  const ring = []; for (let y = hy - reach; y <= hy + reach; y++) for (let x = hx - reach; x <= hx + reach; x++) if ((x !== hx || y !== hy) && x >= 0 && y >= 0 && x < 9 && y < 9) { wet(x, y, 'pond'); ring.push([x, y]); }
  const runs0 = (v.waterRunsDry || 0);
  const h2 = haul();
  T.ok('a search that stands on water brings it, and says they found it', h2.water > 0 && h2.said.some(t => /water they found looking/.test(t)), JSON.stringify(h2));
  const found = ring.filter(([x, y]) => (place(x, y) || {}).terrain === 'pond');
  T.ok('and now they know it', found.length >= 1 && !!G.vbrainNearestWater(w, hx, hy, reach) && (v.waterRunsDry || 0) === runs0, JSON.stringify(found));
  T.ok('the card note is gone once they know water', !/search/.test(card().water.sub || '') && !/a search/.test(card().ask.sub || ''), JSON.stringify(card().ask.sub));
  dry(); forget();
  const h2b = haul();
  T.ok('a search that finds none brings none, and says so', h2b.water === 0 && h2b.said.some(t => /back with no water\. They looked, and found none in reach/.test(t)), JSON.stringify(h2b));
  // No roll: the run draws nothing from Math.random (the spatial sense's
  // pick among near-equal places is its own seeded spread, item 5 later).
  const rnd0 = Math.random; let drew = 0; Math.random = function () { drew++; return rnd0(); };
  try { for (let i = 0; i < 4; i++) { forget(); G.assignWaterRun(w); } forget(); saw(hx + 1, hy); G.assignWaterRun(w); } finally { Math.random = rnd0; }
  T.ok('no roll: a search and a known run draw nothing', drew === 0, String(drew));

  T.section('3. told of water on dry ground');
  dry(); forget(); told(hx + 1, hy, 'creek');
  T.ok('a told creek counts as known: no search note', !/search/.test(card().water.sub || ''));
  const h3 = haul();
  T.ok('dry ground brings none, and the line says why', h3.water === 0 && h3.said.some(t => /Where they knew of water there was only dry ground/.test(t)), JSON.stringify(h3));
  T.ok('now they know it dry: their own eyes', (place(hx + 1, hy) || {}).src === 'seen' && !WET.includes((place(hx + 1, hy) || {}).terrain), JSON.stringify(place(hx + 1, hy)));
  T.ok('and the card says the next run is a search', /search/.test(card().water.sub || '') || /a search/.test(card().ask.sub || ''), JSON.stringify(card()));

  T.section('4. an old save: no place memory at all');
  dry(); wet(hx + 1, hy);
  if (v.vbrain && v.vbrain.places) delete v.vbrain.places[w];
  delete v.waterRunsDry;
  let threw = null, h4 = null;
  try { h4 = haul(); } catch (e) { threw = e; }
  T.ok('resolves without error', !threw, threw && threw.stack);
  T.ok('their walk finds the water beside Haven (a search of known-least ground) or says it found none', h4 && (h4.water > 0 || h4.said.some(t => /found none in reach/.test(t))), JSON.stringify(h4));

  T.section('5. failing control: the ground check made blind');
  dry(); forget(); told(hx + 1, hy, 'creek');
  const isWet0 = G.vbrainIsWaterGround; G.vbrainIsWaterGround = () => true;
  const h5 = haul();
  G.vbrainIsWaterGround = isWet0;
  T.ok('blind, the dry run brings water home: the dry result is the ground check', h5.water > 0, JSON.stringify(h5));

  T.done();
})().catch(e => { console.error(e); process.exit(1); });
