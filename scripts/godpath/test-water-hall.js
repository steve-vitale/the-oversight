#!/usr/bin/env node
// test-water-hall.js: Haven knows where it drinks (w12 2026-12-26, the
// lead's call (a) with its three conditions). Through the game's own paths
// (villager-brain.js vbrainHallWater, vbrainNoteWaterLook; game.js
// advancePart's night; havenWork.js assignWaterRun):
//   - water a resident at the night's hearth stood on is told to everyone at
//     the hearth, as a story (their own eyes outrank it);
//   - nobody away hears it, nor anyone out on the board; someone away hears
//     it on a later night once home (it does not leak through walls);
//   - ground looked at for water and found dry is told too: a story of a
//     creek there is corrected, and the hall does not search it again;
//   - the player's own water sightings reach the hall the same way, only on
//     a night the player is at Haven;
//   - wired: the real clock's turn into night tells it; no draw;
//   - failing control: with the hall silent, a resident who never stood on
//     water knows none, and an asked run is a search.
'use strict';
const K = require('./lib');
const T = K.reporter('test-water-hall');

(async () => {
  const G = await K.load({ seed: +(process.env.SEED || 7) });
  K.newRun(G);
  const v = G.state.village, s = G.state.scholar;
  const hx = v.px ?? 4, hy = v.py ?? 4;
  const WET = ['creek', 'pond', 'water', 'river', 'lake', 'spring', 'wetland'];
  const ppl = (v.roster || []).filter(id => id !== G.villagerId && !(G.getPerson(id) || {}).dead);
  T.ok('four residents', ppl.length >= 4);
  const [a, b, c, d] = ppl;
  const dry = () => { for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) { const t = G.map.tiles[y][x]; if (t && WET.includes(t.type)) t.type = 'meadow'; } };
  const wet = (x, y, type) => { G.map.tiles[y][x].type = type || 'creek'; };
  const forgetAll = () => { v.vbrain = v.vbrain || {}; v.vbrain.places = {}; for (const id of v.roster || []) v.vbrain.places[id] = {}; };
  const place = (id, x, y) => (((v.vbrain || {}).places || {})[id] || {})[x + ',' + y] || null;
  const home = () => { v.away = {}; for (const id of ppl) G.npcSetNode(id, hx, hy); G.map.px = hx + 3; G.map.py = hy; };
  s.seenTiles = {};

  T.section('1. what one stood on, the hearth hears');
  dry(); forgetAll(); home();
  wet(hx + 3, hy); G.vbrainNotePlace(a, hx + 3, hy);
  v.away[c] = { purpose: 'forage', nx: hx - 1, ny: hy, sinceDay: s.day };
  G.npcSetNode(d, hx - 2, hy);
  const r1 = G.vbrainHallWater();
  const pb = place(b, hx + 3, hy) || {};
  T.ok('one at the hearth now knows it, as a story from the one who stood there', pb.terrain === 'creek' && pb.src === 'told' && pb.toldBy === a, JSON.stringify(pb));
  T.ok('their nearest known water is it', (G.vbrainNearestWater(b, hx, hy, 6) || {}).x === hx + 3);
  T.ok('the one who stood there keeps their own eyes', (place(a, hx + 3, hy) || {}).src === 'seen');
  T.ok('someone away does not hear it', !place(c, hx + 3, hy), JSON.stringify(place(c, hx + 3, hy)));
  T.ok('nor someone out on the board', !place(d, hx + 3, hy), JSON.stringify(place(d, hx + 3, hy)));
  T.ok('counted', r1.told >= 1 && r1.listeners >= 1, JSON.stringify(r1));
  // home on a later night
  delete v.away[c]; G.npcSetNode(c, hx, hy); G.npcSetNode(d, hx, hy);
  G.vbrainHallWater();
  T.ok('home on a later night, they hear it then', (place(c, hx + 3, hy) || {}).terrain === 'creek' && (place(d, hx + 3, hy) || {}).terrain === 'creek');
  const r1b = G.vbrainHallWater();
  T.ok('told once: the next night tells nothing new', r1b.told === 0, JSON.stringify(r1b));

  T.section('2. ground looked at for water and found dry');
  dry(); forgetAll(); home();
  G.vbrainNotePlace(b, hx + 1, hy, { secondhand: true, toldBy: c, terrain: 'creek' });
  G.vbrainNotePlace(a, hx + 1, hy); G.vbrainNoteWaterLook(a, hx + 1, hy);
  G.vbrainNotePlace(a, hx, hy + 1); G.vbrainNoteWaterLook(a, hx, hy + 1);
  G.vbrainNotePlace(a, hx - 1, hy); // walked, not looked at for water: not told
  G.vbrainHallWater();
  T.ok('a story of a creek there is corrected to the ground they found', !WET.includes((place(b, hx + 1, hy) || {}).terrain || 'creek') && (place(b, hx + 1, hy) || {}).toldBy === a, JSON.stringify(place(b, hx + 1, hy)));
  T.ok('dry ground looked at is told to the others', !WET.includes((place(c, hx, hy + 1) || {}).terrain || 'creek') && (place(c, hx, hy + 1) || {}).src === 'told');
  T.ok('ground walked for other work is not', !place(c, hx - 1, hy), JSON.stringify(place(c, hx - 1, hy)));
  const sp = G.vbrainSpatialTarget(c, 'water', hx, hy, 1);
  T.ok('the hall does not search the dry ground again', sp && !(sp.tx === hx && sp.ty === hy + 1) && !(sp.tx === hx + 1 && sp.ty === hy), JSON.stringify(sp));

  T.section('3. the player\'s own sightings');
  dry(); forgetAll(); home();
  wet(hx - 3, hy - 2, 'pond');
  s.seenTiles = { [(hx - 3) + ',' + (hy - 2)]: { k: 'v', by: null }, [(hx + 2) + ',' + hy]: { k: 's', by: a } };
  wet(hx + 2, hy);
  G.map.px = hx + 3; G.map.py = hy;
  G.vbrainHallWater();
  T.ok('away from Haven tonight, the player tells nothing', !place(b, hx - 3, hy - 2));
  G.map.px = hx; G.map.py = hy;
  G.vbrainHallWater();
  const pp = place(b, hx - 3, hy - 2) || {};
  T.ok('at the hearth, water the player stood on is told', pp.terrain === 'pond' && pp.src === 'told' && pp.toldBy === G.villagerId, JSON.stringify(pp));
  T.ok('only ground the player walked, not ground they were shown', !place(b, hx + 2, hy), JSON.stringify(place(b, hx + 2, hy)));
  s.seenTiles = {};

  T.section('4. wired, and no draw');
  dry(); forgetAll(); home();
  wet(hx + 2, hy + 2); G.vbrainNotePlace(a, hx + 2, hy + 2);
  const rnd0 = Math.random; let drew = 0; Math.random = function () { drew++; return rnd0(); };
  try { G.vbrainHallWater(); } finally { Math.random = rnd0; }
  T.ok('no draw', drew === 0, String(drew));
  forgetAll(); G.vbrainNotePlace(a, hx + 2, hy + 2);
  const calls = []; const hw0 = G.vbrainHallWater; G.vbrainHallWater = function () { calls.push(G.dayPart); return hw0.apply(this, arguments); };
  let guard = 0; const engaged = v.engaged || (v.engaged = {});
  for (const id of ppl) engaged[id] = 99;
  while (G.dayPart !== 3 && guard++ < 40) { s.health = 100; s.hydration = 100; s.kcal = Math.max(s.kcal || 0, 3000); s.energy = 100; G.tickAction(G.TIME.TICKS_PER_BATCH); }
  G.vbrainHallWater = hw0;
  T.ok('the real clock\'s turn into night tells the hearth', calls.length >= 1 && calls.every(p => p === 3), JSON.stringify(calls));

  T.section('5. failing control: the hall silent');
  dry(); forgetAll(); home();
  wet(hx + 1, hy + 1); G.vbrainNotePlace(a, hx + 1, hy + 1);
  const hw1 = G.vbrainHallWater; G.vbrainHallWater = () => ({ listeners: 0, told: 0 });
  G.vbrainHallWater();
  G.vbrainHallWater = hw1;
  T.ok('silent, one who never stood on water knows none', !G.vbrainNearestWater(b, hx, hy, 6));
  T.ok('and an asked run is a search', G.assignWaterRun(b).how !== 'known');
  forgetAll(); G.vbrainNotePlace(a, hx + 1, hy + 1); G.vbrainHallWater();
  T.ok('with the hall telling, the same run is a known one', G.assignWaterRun(b).how === 'known');

  T.section('6. those who live at Haven know where they drink');
  dry(); forgetAll(); home();
  const br = v.vbrain;
  wet(hx + 1, hy, 'creek'); wet(hx + 4, hy - 4, 'pond');
  const range = id => Math.max(2, G.npcMaxDist(id));
  delete br.foundersKnewWater; s.day = 1;
  const n6 = G.vbrainFoundersKnowWater();
  T.ok('each resident knows the creek a ring out, by their own eyes', ppl.every(id => { const p = place(id, hx + 1, hy) || {}; return p.terrain === 'creek' && p.src === 'seen'; }), JSON.stringify(ppl.map(id => place(id, hx + 1, hy))));
  T.ok('water beyond their range stays unknown', ppl.every(id => range(id) >= 4 ? true : !place(id, hx + 4, hy - 4)), JSON.stringify(ppl.map(id => [range(id), place(id, hx + 4, hy - 4)])));
  T.ok('counted', n6 >= ppl.length, String(n6));
  T.ok('once a run: a later call (a newcomer joining) seeds nothing', (() => { v.vbrain.places[b] = {}; return G.vbrainFoundersKnowWater() === 0 && !place(b, hx + 1, hy); })());
  T.ok('the player is not given it: their map is only what they walked', !Object.keys(s.seenTiles || {}).length);
  dry(); forgetAll(); delete br.foundersKnewWater; s.day = 1;
  // no water on the board nor past it to the wild ring (the far case is test-water-far.js)
  for (let y = hy - 12; y <= hy + 12; y++) for (let x = hx - 12; x <= hx + 12; x++) { if (x >= 0 && x <= 8 && y >= 0 && y <= 8) continue; const t = G.beyondTile(x, y); if (t && WET.includes(t.type)) t.type = 'meadow'; }
  T.ok('no true water in range or past the board: Haven starts without known water', G.vbrainFoundersKnowWater() === 0 && ppl.every(id => !G.vbrainNearestWater(id, hx, hy, 12)));
  dry(); forgetAll(); wet(hx + 1, hy); delete br.foundersKnewWater; s.day = 30;
  T.ok('an old save past day 1 is marked, not seeded', G.vbrainFoundersKnowWater() === 0 && br.foundersKnewWater === true && !place(a, hx + 1, hy));
  s.day = 1;
  T.ok('wired: the run\'s start (depart) seeds it', (() => { delete br.foundersKnewWater; forgetAll(); let called = 0; const f0 = G.vbrainFoundersKnowWater; G.vbrainFoundersKnowWater = function () { called++; return f0.apply(this, arguments); }; try { G.depart(); } finally { G.vbrainFoundersKnowWater = f0; } return called === 1 && !!place(a, hx + 1, hy); })());

  T.done();
})().catch(e => { console.error(e); process.exit(1); });
