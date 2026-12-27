#!/usr/bin/env node
// test-water-far.js: a board with no water (w12 2026-12-26, the lead's
// decision: "People don't found a Haven a day from any water. Founders who
// live there know where they drink, even when it lies off the 9x9."). Through
// the game's own paths (villager-brain.js vbrainFoundersKnowWater, game.js
// beyondTile; villager-objectives.js objWaterRun, objDepart, objAwayStep,
// objReturnEffect; havenWork.js assignWaterRun, havenWaterUnknown; game.js
// resolveOneAssignment):
//   - on a board with no water the founders know the nearest true water past
//     it, from the world map, ring by ring to the wild ring; none there:
//     Haven starts without it; a board with water gives no far knowledge;
//   - an own run to it is a long known trip: its parts there and back (2 a
//     ring), the steps stop at the board's edge and reach it from there, and
//     only true water comes home;
//   - an asked hauler sets out on the long walk, is away for its parts, and
//     the carry comes home once, when they do; the card says it is a long walk;
//   - failing control: with the world map unread (beyondTile gone), nobody
//     knows water and the asked run is a search.
'use strict';
const K = require('./lib');
const T = K.reporter('test-water-far');

(async () => {
  const G = await K.load({ seed: +(process.env.SEED || 7) });
  K.newRun(G);
  const v = G.state.village, s = G.state.scholar;
  const hx = v.px ?? 4, hy = v.py ?? 4;
  const WET = ['creek', 'pond', 'water', 'river', 'lake', 'spring', 'wetland'];
  const ppl = (v.roster || []).filter(id => id !== G.villagerId && !(G.getPerson(id) || {}).dead);
  const w = ppl[0];
  const br = () => v.vbrain;
  const place = (id, x, y) => (((v.vbrain || {}).places || {})[id] || {})[x + ',' + y] || null;
  const forgetAll = () => { v.vbrain = v.vbrain || {}; v.vbrain.places = {}; for (const id of v.roster || []) v.vbrain.places[id] = {}; };
  const dryBoard = () => { for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) { const t = G.map.tiles[y][x]; if (t && WET.includes(t.type)) t.type = 'meadow'; } };
  // PREPARED world past the board: generated as play would, then dried
  const dryBeyond = () => { for (let y = hy - 12; y <= hy + 12; y++) for (let x = hx - 12; x <= hx + 12; x++) { if (x >= 0 && x <= 8 && y >= 0 && y <= 8) continue; const t = G.beyondTile(x, y); if (t && WET.includes(t.type)) t.type = 'meadow'; } };
  const founders = () => { delete br().foundersKnewWater; delete br().foundersFarWater; s.day = 1; return G.vbrainFoundersKnowWater(); };
  const cistern = () => { const x = v.water || {}; return (x.clean || 0) + (x.dirty || 0); };
  const said = []; const say0 = G.say; G.say = function (t) { said.push(String(t)); return say0.apply(this, arguments); };
  const FX = hx + 8, FY = hy - 2; // eight rings out, past a day's walk and the board's east edge

  T.section('1. founders on a board with no water know the water past it');
  dryBoard(); dryBeyond(); forgetAll();
  G.beyondTile(FX, FY).type = 'creek';
  founders();
  T.ok('every resident knows the creek eight rings out, by their own eyes', ppl.every(id => { const p = place(id, FX, FY) || {}; return p.terrain === 'creek' && p.src === 'seen'; }), JSON.stringify(place(w, FX, FY)));
  T.ok('recorded as Haven\'s far water', (br().foundersFarWater || {}).dist === 8, JSON.stringify(br().foundersFarWater));
  T.ok('nearest first: a nearer pond five rings out wins', (() => { forgetAll(); G.beyondTile(hx - 5, hy).type = 'pond'; founders(); const ok = !!place(w, hx - 5, hy) && !place(w, FX, FY); G.beyondTile(hx - 5, hy).type = 'meadow'; return ok; })());
  forgetAll(); founders();
  T.ok('a board with water gives no far knowledge', (() => { forgetAll(); G.map.tiles[hy][hx + 3].type = 'creek'; founders(); const ok = !place(w, FX, FY) && !br().foundersFarWater; G.map.tiles[hy][hx + 3].type = 'meadow'; return ok; })());
  T.ok('no water out to the wild ring: Haven starts without it', (() => { forgetAll(); G.beyondTile(FX, FY).type = 'meadow'; const n = founders(); G.beyondTile(FX, FY).type = 'creek'; return n === 0 && ppl.every(id => !G.vbrainNearestWater(id, hx, hy, 12)); })());

  T.section('2. an own run to it is a long known trip');
  forgetAll(); founders();
  const o = Object.assign(G.objOf(w), { kind: 'WATER', purpose: 'water', state: 'ready', indoor: false, tx: hx, ty: hy, tightness: 0, partsLeft: 0, companion: null, targetVid: null, tightened: false, waterSearch: false });
  T.ok('known: the run goes to it, two parts a ring', G.objWaterRun(w, o, hx, hy, 1) === 'known' && o.tx === FX && o.ty === FY && o.partsLeft === 16, JSON.stringify(o));
  v.engaged = v.engaged || {}; for (const id of ppl) if (id !== w) v.engaged[id] = 99;
  v.water = { clean: 0, dirty: 0 }; G.map.px = hx; G.map.py = hy; said.length = 0;
  if (v.away) delete v.away[w]; G.npcSetNode(w, hx, hy);
  const ret = []; const re0 = G.objReturnEffect; G.objReturnEffect = function (vid, purpose, away) { const before = cistern(); const r = re0.apply(this, arguments); if (vid === w) ret.push({ purpose, found: away && away.waterFound, reached: away && away.waterReached, got: cistern() - before }); return r; };
  const d0 = G.objDanger; G.objDanger = () => ({ verdict: 'go' });
  G.objDepart(w, o, hx, hy, true);
  G.objDanger = d0;
  const rec = Object.assign({}, v.away[w]);
  let guard = 0, part0 = s.day * 4 + G.dayPart;
  while ((v.away || {})[w] && guard++ < 160) { s.health = 100; s.kcal = Math.max(s.kcal || 0, 3000); s.hydration = 100; s.energy = 100; (v.health = v.health || {})[w] = 100; G.tickAction(G.TIME.TICKS_PER_BATCH); }
  const partsAway = s.day * 4 + G.dayPart - part0;
  T.ok('a known run past the board', rec.waterRun === 'known' && rec.nx === FX, JSON.stringify(rec));
  G.objReturnEffect = re0;
  T.ok('home with creek water from the far creek (what the return poured in)', !(v.away || {})[w] && ret.length === 1 && ret[0].found && ret[0].found.x === FX && ret[0].got > 0, JSON.stringify([ret, said.filter(t => /💧/.test(t))]));
  T.ok('it cost its days: away four days or more (a ring a day-part, each way)', partsAway >= 16, String(partsAway));

  T.section('3. an asked hauler walks it, away for its parts');
  forgetAll(); founders();
  const c = G.havenPersonActs ? ((G.havenPersonActs(w) || []).find(a => a.id === 'ask') || {}).opts || [] : [];
  const wo = c.find(x => x.id === 'water') || {};
  T.ok('the card says it is a long walk', /Water they know is past a day's walk: runs take days\./.test(wo.sub || ''), JSON.stringify(wo));
  v.water = { clean: 0, dirty: 0 }; delete (v.waterFar || {})[w]; said.length = 0;
  const haul = () => G.resolveOneAssignment(w, { task: 'water', assignedDay: s.day, standing: true });
  haul();
  T.ok('they set out on the long walk, and say when they will be back', said.some(t => /sets out on the long walk to the creek they know/.test(t)) && cistern() === 0, JSON.stringify(said));
  said.length = 0; haul(); haul();
  T.ok('while away, no water comes in and nothing is said', cistern() === 0 && !said.some(t => /💧/.test(t)), JSON.stringify(said));
  const far = (v.waterFar || {})[w];
  T.ok('the trip is recorded with its return part', !!far && far.back >= s.day * 4 + G.dayPart + 16, JSON.stringify(far));
  if (far) { s.day = Math.floor(far.back / 4); G.dayPart = far.back % 4; }
  haul();
  T.ok('home at last: one carry of creek water', !!far && cistern() > 0 && !(v.waterFar || {})[w], JSON.stringify([cistern(), said]));

  T.section('4. failing control: the world map unread');
  forgetAll();
  const bt = G.beyondTile; G.beyondTile = undefined;
  try { founders(); } finally { G.beyondTile = bt; }
  T.ok('without it nobody knows water', ppl.every(id => !G.vbrainNearestWater(id, hx, hy, 12)));
  T.ok('and the asked run is a search', G.assignWaterRun(w).how !== 'known' && G.assignWaterRun(w).how !== 'out');

  G.say = say0;
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
