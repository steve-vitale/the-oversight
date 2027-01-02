#!/usr/bin/env node
// The tile day's rules (docs/GAME-FORMAT.md, Steve 2026-12-31: "Lock tiles,
// build for real"), held in the engine so the board, sims and tests agree:
//   - paid walks: every square walked costs walkStepKcal times the load's
//     moveMult (calories.js burdenTier); a journeys.js leg is 8 of them;
//     the far-walk plan quotes exactly what the legs charge
//   - no repeat stops: a kind left be today, or prey you know you cannot
//     take, does not stop a walk again; an unknown animal and one that comes
//     for you always do
//   - refused choices hidden: a hunt move or a stay the game would refuse is
//     never offered as a button
//   - home line inputs: the walk home's kcal carries the load; carcasses are
//     counted and are not food
//   - the haul says what it is as far as you know it
// Usage: node scripts/test-tile-day-rules.js
'use strict';
const K = require('./godpath/lib');
const T = K.reporter('tile-day-rules');

(async () => {
  const G = await K.load({ seed: Number(process.env.TEST_SEED || 7) });
  K.newRun(G);
  G.state.worldMonsters = [];
  const s = G.state.scholar, C = globalThis.Scattering.calories;
  const keepInv = s.inventory.slice();
  const cap = G.packCapacity();
  const loadTo = frac => { s.inventory = keepInv.slice(); const need = cap * frac - G.packWeight(); if (need > 0) s.inventory.push({ name: 'River stone', kg: need, units: 1 }); };

  T.section('paid walks: the load taxes every step');
  loadTo(0);
  const light = G.walkStepKcal();
  T.ok('a light pack walks at the plain price', C.burdenTier(G.packWeight(), cap).moveMult === 1 && light === 2, String(light));
  loadTo(0.6);
  T.ok('laden (x1.25) costs more per step', G.walkStepKcal() === 2.5, String(G.walkStepKcal()));
  loadTo(0.8);
  T.ok('heavy (x1.6) costs more still', G.walkStepKcal() === 3.2, String(G.walkStepKcal()));
  loadTo(0.99);
  T.ok('straining (x2) doubles it', G.walkStepKcal() === 4, String(G.walkStepKcal()));
  T.ok('a committed walk quotes the same per-step price', G.walkCost(5) === 20, String(G.walkCost(5)));

  // A journey leg out of Haven, heavy, then light: the leg charges 8 steps
  // at the loaded price.
  const v = G.state.village || {}, hx = v.px ?? 4, hy = v.py ?? 4;
  let target = null;
  for (const [dx, dy] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) { const p = G.farWalkPlan(hx + dx, hy + dy); if (p.plan) { target = { x: hx + dx, y: hy + dy, plan: p.plan }; break; } }
  T.ok('a neighbouring tile has a far-walk plan', !!target);
  if (target) {
    loadTo(0.8);
    const pl = G.farWalkPlan(target.x, target.y).plan;
    T.ok('the plan quotes its legs at the loaded price', pl.kcal === Math.round(pl.legs * G.JOURNEY_LEG_STEPS * G.walkStepKcal()), JSON.stringify({ kcal: pl.kcal, legs: pl.legs, step: G.walkStepKcal() }));
    s.kcal = 2000; s.dayTicks = 0; G.dayPart = 0; s.animal = null;
    G.journeyStart(pl);
    const k0 = s.kcal, step = G.walkStepKcal();
    const r = G.journeyLeg();
    T.ok('the leg is walked', r && r.ok, JSON.stringify(r));
    T.ok('the leg charged 8 steps at the heavy price (what the plan quoted)', Math.abs((k0 - s.kcal) - G.JOURNEY_LEG_STEPS * step) < 0.01, JSON.stringify({ paid: k0 - s.kcal, want: G.JOURNEY_LEG_STEPS * step }));
    try { G.journeyEnd && G.journeyEnd(); } catch (e) { console.warn(e); }

    T.section('home line inputs');
    loadTo(0);
    const r0 = G.homeReach();
    loadTo(0.8);
    const r1 = G.homeReach();
    T.ok('the walk home costs more under a heavy pack, by the step price', r1.needKcal > r0.needKcal && r1.needKcal === G.journeyHomePlan().kcal && r1.burden.moveMult === 1.6, JSON.stringify({ light: r0.needKcal, heavy: r1.needKcal }));
    loadTo(0);
    const turtle = { id: 'eastern_box_turtle', name: 'Eastern Box Turtle' };
    s.inventory.push(Object.assign(G.foodCarcass(turtle, 600, s.day), { kg: 1.5 }));
    const r2 = G.homeReach();
    T.ok('a carcass is counted on the home line', r2.carcasses === 1, JSON.stringify(r2));
    T.ok('a carcass is not food till cleaned', r2.foodKcal === r0.foodKcal, JSON.stringify({ with: r2.foodKcal, without: r0.foodKcal }));
    T.ok('thirst is an input: water below the walk\'s burn says thirsty', (() => { const h = s.hydration, w = s.water; s.hydration = 0; s.water = []; const r = G.homeReach(); s.hydration = h; s.water = w; return r.thirsty === true && r.verdict === 'short'; })());
    // back to Haven
    G.map.px = hx; G.map.py = hy;
  }

  T.section('the far walk home');
  {
    const here = G.farWalkPlan(G.map.px, G.map.py);
    T.ok('standing on the tile: no walk, said so', here.why && here.here, JSON.stringify(here));
  }

  T.section('no repeat stops');
  const A = (globalThis.Scattering.Game.data.animals || require('../src/data/animals.json'));
  const list = Array.isArray(A) ? A : Object.values(A)[0];
  const prong = list.find(a => a.id === 'pronghorn'), goose = list.find(a => a.id === 'canada_goose'), rabbit = list.find(a => a.id === 'cottontail_rabbit');
  T.ok('the test animals exist', prong && goose && rabbit);
  const animal = id => ({ id, mx: 1, my: 1 });
  const realKnown = G.encAnimalKnown;
  // Knowing an animal is the codex's own gate; the test sets which animals
  // the bearer knows by that gate's answer, nothing else.
  const knowSet = new Set();
  G.encAnimalKnown = id => knowSet.has(id);
  T.ok('an animal you have not left stops the walk', G.sightPass(animal('cottontail_rabbit')) === null);
  G.leaveBe('cottontail_rabbit');
  const lp = G.sightPass(animal('cottontail_rabbit'));
  T.ok('the same kind, left be today, does not stop it again', lp && lp.why === 'left' && /again/.test(lp.line), JSON.stringify(lp));
  T.ok('another kind still stops it', G.sightPass(animal('pronghorn')) === null);
  T.ok('left be is kept on the save', JSON.stringify(s.leftBe) === JSON.stringify({ day: s.day, ids: ['cottontail_rabbit'] }), JSON.stringify(s.leftBe));
  const day0 = s.day; s.day = day0 + 1;
  T.ok('on a new day it stops you again', G.sightPass(animal('cottontail_rabbit')) === null);
  s.day = day0;

  T.section('prey you have no way to take');
  s.inventory = keepInv.filter(it => !/bow|spear|trap|snare/i.test(String(it.name || '') + ' ' + String(it.itemId || '')));
  T.ok('a pronghorn wants a bow or a trap, and you have neither', !prong.method.some(m => G.encMethodToolReady(m, prong)), JSON.stringify(prong.method));
  T.ok('unknown to you, it stops the walk (you do not know what takes it)', G.sightPass(animal('pronghorn')) === null);
  knowSet.add('pronghorn');
  const cp = G.sightPass(animal('pronghorn'));
  T.ok('known, with nothing that takes it, it is passed with a line', cp && cp.why === 'cantTake', JSON.stringify(cp));
  knowSet.add('canada_goose');
  T.ok('a territorial kind that comes for you always stops the walk', G.sightPass(animal('canada_goose')) === null);
  T.ok('...even when nothing you carry takes it', !G.cantTakeKnown(animal('canada_goose')));
  knowSet.add('cottontail_rabbit');
  T.ok('prey you can take by hand (chase) is not passed for want of a tool', !G.cantTakeKnown(animal('cottontail_rabbit')));
  G.encAnimalKnown = realKnown;
  s.inventory = keepInv.slice();

  T.section('refused choices are hidden');
  const realFC = G.fieldChoices;
  G.fieldChoices = () => [
    { id: 'creep', group: 'hunt', label: 'Creep closer', promise: 'One quiet step.' },
    { id: 'strike:dry', group: 'hunt', label: 'Loose at it', promise: 'No arrows for it.', ok: false },
    { id: 'walk', group: 'hunt', label: 'Walk straight in', promise: 'A step closer.' },
    { id: 'calm', group: 'hunt', label: 'Calm it', promise: 'It will not settle.', ok: false },
    { id: 'patch:0', group: 'forage', label: 'x', info: { cells: 3, names: {}, avoid: {} } },
    { id: 'work:1', group: 'forage', label: 'Work the ground until midday', promise: 'p' },
    { id: 'work:2', group: 'forage', label: 'Work the ground until dusk', promise: 'p' },
  ];
  const sc = G.sightingChoices();
  T.ok('no refused move is offered', sc.offered.every(c => c.ok !== false) && sc.offered.length === 2, JSON.stringify(sc.offered.map(c => c.id)));
  T.ok('refused moves keep their reasons', sc.refused.length === 2 && sc.refused.every(c => c.why), JSON.stringify(sc.refused));
  T.ok('a refused strike is never the bold button', sc.bold && sc.bold.id === 'walk' && sc.quiet && sc.quiet.id === 'creep', JSON.stringify({ q: sc.quiet && sc.quiet.id, b: sc.bold && sc.bold.id }));
  loadTo(0);
  let st = G.stayChoices();
  T.ok('with room in the pack, both stays are offered', st.list.length === 2 && !st.why, JSON.stringify(st));
  // a sweep of 3 cells is 1.2 kg (game.js forage estKg); leave 1 kg of room
  s.inventory = keepInv.slice(); s.inventory.push({ name: 'River stone', kg: cap - G.packWeight() - 1, units: 1 });
  st = G.stayChoices();
  T.ok('a stay the pack cannot take is not offered, and the reason is said', st.list.length === 0 && /pack is full/i.test(st.why || ''), JSON.stringify(st));
  G.fieldChoices = realFC;
  s.inventory = keepInv.slice();
  T.ok('the real field read returns lists', Array.isArray(G.sightingChoices().offered) && Array.isArray(G.stayChoices().list));

  T.section('the haul, as far as you know it');
  const before = G.packSnapshot();
  s.inventory.push(Object.assign(G.foodCarcass({ id: 'eastern_box_turtle', name: 'Eastern Box Turtle' }, 600, s.day), { kg: 1.5 }));
  s.inventory.push({ name: 'Smoked meat', kcalEach: 250, units: 3, kg: 0.2, edible: true });
  const plant = (G.data.plants || []).find(p => !G.plantKnown || !G.plantKnown(p.id));
  if (plant) s.inventory.push({ name: plant.name, plantId: plant.id, kcalEach: 50, units: 5, kg: 0.1 });
  const haul = G.haulBetween(before, G.packSnapshot());
  const by = w => haul.find(h => h.what === w);
  T.ok('a carcass is named a carcass', by('carcass') && /carcass/.test(G.haulWords(by('carcass')).note), JSON.stringify(haul));
  T.ok('food you know shows its kcal', by('food') && by('food').kcal === 750 && /750 kcal/.test(G.haulWords(by('food')).note), JSON.stringify(by('food')));
  if (plant) {
    const u = by('unknown');
    T.ok('a green you do not know is not named, and is not called food', u && u.name !== plant.name && /not known as food/.test(G.haulWords(u).note), JSON.stringify(u));
  }
  T.ok('nothing already carried is counted as brought', haul.every(h => h.units > 0) && haul.length === (plant ? 3 : 2), JSON.stringify(haul));
  s.inventory = keepInv.slice();

  T.section('home by dark: the reach in a player\'s words');
  {
    const keep = { t: s.dayTicks, kcal: s.kcal, part: G.dayPart };
    s.inventory = keepInv.filter(it => !(it.kcalEach > 0)); s.kcal = 2200;
    const LEG = G.JOURNEY_LEG_STEPS, dark = 3 * G.TIME.TICKS_PER_PART;
    const backBy = (d, t0) => t0 + 2 * d * LEG < dark;
    s.dayTicks = 0; G.dayPart = 0;
    let tr = G.tripReach();
    T.ok('at dawn on a full belly, the reach is the farthest trip back before dark', tr.byDark > 0 && backBy(tr.byDark, 0) && !backBy(tr.byDark + 1, 0) && !tr.foodShort, JSON.stringify({ byDark: tr.byDark, tiles: tr.tiles }));
    const dawn = tr.byDark;
    s.dayTicks = 300; G.dayPart = 2;
    tr = G.tripReach();
    T.ok('late in the day it is shorter, still back before dark', tr.byDark < dawn && backBy(tr.byDark, 300) && !backBy(tr.byDark + 1, 300), JSON.stringify(tr));
    s.dayTicks = 390; G.dayPart = 3;
    tr = G.tripReach();
    T.ok('after dark there is no trip back before dark', tr.byDark === 0 && !tr.foodShort, JSON.stringify(tr));
    s.dayTicks = 0; G.dayPart = 0; s.kcal = 100;
    tr = G.tripReach();
    T.ok('on an empty belly food, not the light, sets the reach, and says so', tr.byDark < dawn && tr.foodShort, JSON.stringify(tr));
    s.dayTicks = keep.t; s.kcal = keep.kcal; G.dayPart = keep.part; s.inventory = keepInv.slice();
  }

  T.section('one truth for known ground');
  {
    const hv = { x: (G.state.village || {}).px ?? 4, y: (G.state.village || {}).py ?? 4 };
    G.map.px = hv.x; G.map.py = hv.y;
    // a tile the game revealed (the door's view, arriving maps around it) that you have not seen
    let gl = null, fog = null;
    for (let y = hv.y - 3; y <= hv.y + 3; y++) for (let x = hv.x - 3; x <= hv.x + 3; x++) {
      const t = G.tileAt(x, y); if (!t) continue;
      if (!G.mapSeen(x, y) && !t.revealed && !fog) fog = { x, y };
    }
    G.reveal(hv.x, hv.y);
    for (let y = hv.y - 2; y <= hv.y + 2 && !gl; y++) for (let x = hv.x - 2; x <= hv.x + 2; x++) { const t = G.tileAt(x, y); if (t && t.revealed && !G.mapSeen(x, y)) { gl = { x, y }; break; } }
    const cell = (w, x, y) => { for (const row of w.rows) for (const c of row) if (c.x === x && c.y === y) return c; return null; };
    const w = G.worldInset(4);
    T.ok('a revealed, unseen tile is glimpsed: not fog, and its kind not shown', gl && cell(w, gl.x, gl.y).glimpsed && !cell(w, gl.x, gl.y).seen && cell(w, gl.x, gl.y).type === null, JSON.stringify(gl && cell(w, gl.x, gl.y)));
    T.ok('ground nobody knows is still fog', !fog || (!cell(w, fog.x, fog.y).glimpsed && !cell(w, fog.x, fog.y).seen), JSON.stringify(fog));
    const fp = gl ? G.farWalkPlan(gl.x, gl.y) : null;
    const onPath = fp && fp.plan ? fp.plan.path.filter(p => p.x !== gl.x || p.y !== gl.y) : [];
    T.ok('every tile the far walk plans over is drawn as ground you know or glimpsed, never fog', fp && fp.plan && onPath.every(p => { const c = cell(w, p.x, p.y); return c && (c.seen || c.glimpsed); }), JSON.stringify({ path: fp && fp.plan && fp.plan.path, why: fp && fp.why }));
  }

  T.section('a sighting passed on the walk stays on its tile');
  {
    const a = { id: 'north_american_beaver', mx: 2, my: 3 };
    const e = G.notePassed(a, 'cantTake');
    const here = G.worldInset(2).rows[2][2];
    T.ok('the passed creature is on the tile where it was seen, by what you know it as', e && here.you && here.passed.length === 1 && here.passed[0] === e.label && /beaver/i.test(e.label), JSON.stringify({ e, passed: here.passed }));
    T.ok('...and where on the tile', G.passedOn(G.map.px, G.map.py)[0].mx === 2 && G.passedOn(G.map.px, G.map.py)[0].my === 3);
    const d0 = s.day; s.day = d0 + 1;
    T.ok('the next day it is gone from the board', G.passedOn(G.map.px, G.map.py).length === 0 && G.worldInset(2).rows[2][2].passed.length === 0);
    s.day = d0;
  }

  T.section('a stay that means walking home in the dark says so');
  {
    const realFC = G.fieldChoices, keep = { t: s.dayTicks, part: G.dayPart, px: G.map.px, py: G.map.py };
    G.fieldChoices = () => [
      { id: 'patch:0', group: 'forage', label: 'x', info: { cells: 1, names: {}, avoid: {} } },
      { id: 'work:1', group: 'forage', label: 'Work the ground until dusk', promise: 'p' },
      { id: 'work:2', group: 'forage', label: 'Work the ground until night', promise: 'p' },
    ];
    const hv = { x: (G.state.village || {}).px ?? 4, y: (G.state.village || {}).py ?? 4 };
    let away = null;
    for (const [dx, dy] of [[0, 1], [1, 0], [-1, 0], [0, -1]]) { G.map.px = hv.x + dx; G.map.py = hv.y + dy; if (G.journeyHomePlan && G.journeyHomePlan()) { away = true; break; } }
    s.dayTicks = 130; G.dayPart = 1;
    const st = G.stayChoices(), w1 = st.list.find(c => c.id === 'work:1'), w2 = st.list.find(c => c.id === 'work:2');
    const per = G.TIME.TICKS_PER_PART;
    T.ok('until night (ends at the night part), the walk home is in the dark', away && w2 && w2.homeDark === true && w2.endTick === 3 * per, JSON.stringify(w2));
    T.ok('until dusk, with a short walk home, it is not', w1 && w1.homeDark === false && w1.endTick + w1.homeTicks < 3 * per, JSON.stringify(w1));
    G.map.px = hv.x; G.map.py = hv.y;
    T.ok('at Haven there is no walk home to warn of', G.stayChoices().list.every(c => !c.homeDark));
    G.fieldChoices = realFC; s.dayTicks = keep.t; G.dayPart = keep.part; G.map.px = keep.px; G.map.py = keep.py;
  }

  T.section('a stay says who else is on this ground');
  {
    const v = G.state.village || {}, hx = v.px ?? 4, hy = v.py ?? 4, keep = { px: G.map.px, py: G.map.py, a: s.animal, mx: s.mx, my: s.my };
    for (const [dx, dy] of [[0, 1], [1, 0], [-1, 0], [0, -1]]) { G.map.px = hx + dx; G.map.py = hy + dy; if (G.journeyHomePlan && G.journeyHomePlan()) break; }
    s.mx = 4; s.my = 4; s.animal = { id: 'timber_rattlesnake', mx: 4, my: 1 };
    const st = G.stayChoices();
    T.ok('a creature on the tile is named on the stay, by what you know it as, with its paces', st.near && st.near.id === 'timber_rattlesnake' && /snake/i.test(st.near.label) && st.near.paces === 3, JSON.stringify(st.near));
    T.ok('the warning name is short enough for the stay button (no sight line)', st.near.label.length <= 24, st.near.label);
    const unk = (G.data.animals || []).find(x => x && x.id && !G.encAnimalKnown(x.id));
    if (unk) { s.animal = { id: unk.id, mx: 4, my: 1 }; const u = G.stayChoices().near; T.ok('an animal you do not know is not named', u && u.label === 'Something alive' && u.label.indexOf(unk.name) < 0, JSON.stringify(u)); }
    s.animal = null;
    T.ok('with nothing on the tile, nothing is said', G.stayChoices().near === null);
    G.map.px = hx; G.map.py = hy; s.animal = { id: 'timber_rattlesnake', mx: 4, my: 1 };
    T.ok('at Haven there is no stay to warn of', G.stayChoices().near === null);
    G.map.px = keep.px; G.map.py = keep.py; s.animal = keep.a; s.mx = keep.mx; s.my = keep.my;
  }

  T.section('Sort the haul: today\'s haul first');
  {
    s.inventory = keepInv.slice();
    const before = G.packSnapshot(), n0 = s.inventory.length;
    s.inventory.push(Object.assign(G.foodCarcass({ id: 'eastern_box_turtle', name: 'Eastern Box Turtle' }, 600, s.day), { kg: 1.5 }));
    s.inventory.push({ name: 'Smoked meat', kcalEach: 250, units: 3, kg: 0.2, edible: true });
    const haul = G.haulBetween(before, G.packSnapshot());
    const po = G.packOrder(haul);
    const all = s.inventory.map((_, i) => i);
    T.ok('the haul\'s rows come first', po.first === 2 && po.order.slice(0, 2).sort().join() === [n0, n0 + 1].join(), JSON.stringify(po));
    T.ok('every row keeps its own index, each once (the view only reorders)', po.order.slice().sort((a, b) => a - b).join() === all.join(), JSON.stringify(po.order));
    T.ok('the rest stay in pack order', po.order.slice(2).join() === all.slice(0, n0).join());
    T.ok('with no haul nothing moves', G.packOrder([]).first === 0 && G.packOrder([]).order.join() === all.join());
    s.inventory = keepInv.slice();
  }

  T.section('the screen says a step onto new ground in the tile day\'s words');
  T.ok('"Travel 1 tile to trail edge." reads "You reach the trail edge."', G.screenWords('Travel 1 tile to trail edge.') === 'You reach the trail edge.', G.screenWords('Travel 1 tile to trail edge.'));
  T.ok('Haven keeps its name', G.screenWords('Travel 2 tiles to Haven. — Home —') === 'You reach Haven. — Home —', G.screenWords('Travel 2 tiles to Haven. — Home —'));
  T.ok('other lines are unchanged', G.screenWords('You travel far.') === 'You travel far.');

  T.section('the fire scene');
  const fs = G.fireScene();
  T.ok('the fire scene names who is at the fire and who is out', Array.isArray(fs.atFire) && Array.isArray(fs.out) && fs.atFire.every(p => p.name), JSON.stringify({ at: fs.atFire.length, out: fs.out.length }));
  T.ok('where someone is out shows only on ground you have seen', fs.out.every(o => o.where === null || typeof o.where.d === 'number'));
  {
    // Where they went: the kind Haven heard at the door, the place only on ground you know.
    const v = G.state.village, hx = v.px ?? 4, hy = v.py ?? 4;
    const vid = (v.roster || []).find(id => id !== G.villagerId && !(v.away || {})[id]);
    v.away = v.away || {};
    const known = [[0, 1], [1, 0], [-1, 0], [0, -1]].map(([dx, dy]) => ({ x: hx + dx, y: hy + dy })).find(p => G.groundKnown(p.x, p.y));
    let fogT = null;
    for (let d = 4; d >= 3 && !fogT; d--) for (const [dx, dy] of [[d, 0], [-d, 0], [0, d], [0, -d]]) { const x = hx + dx, y = hy + dy; if (G.tileAt(x, y) && !G.groundKnown(x, y)) { fogT = { x, y }; break; } }
    v.away[vid] = { nx: known.x, ny: known.y, purpose: 'forage', role: 'fish', sinceDay: s.day, sincePart: G.dayPart || 0, duration: 4 };
    let o = G.fireScene().out.find(x => x.vid === vid);
    T.ok('a trip to ground you know is said by its kind and its place', o && o.doing === 'fishing' && o.went === G.journeyPlaceName(known.x, known.y), JSON.stringify(o));
    if (fogT) {
      v.away[vid] = { nx: fogT.x, ny: fogT.y, purpose: 'water', sinceDay: s.day, sincePart: G.dayPart || 0, duration: 4 };
      o = G.fireScene().out.find(x => x.vid === vid);
      T.ok('a trip into fog is said by its kind only: the place is not named', o && o.doing === 'fetching water' && o.went === null, JSON.stringify(o));
    }
    delete v.away[vid];
  }

  T.section('a far walk names only ground you have walked');
  {
    const v = G.state.village || {}, hx = v.px ?? 4, hy = v.py ?? 4;
    G.map.px = hx; G.map.py = hy;
    let gl = null, fogT = null, seenT = null;
    for (let y = hy - 3; y <= hy + 3; y++) for (let x = hx - 3; x <= hx + 3; x++) {
      if (!G.tileAt(x, y) || (x === hx && y === hy)) continue;
      const k = G.groundKnown(x, y);
      if (k === 'glimpsed' && !gl) gl = { x, y };
      if (!k && !fogT) fogT = { x, y };
      if (G.mapSeen(x, y) && !seenT) seenT = { x, y };
    }
    if (gl) {
      const fp = G.farWalkPlan(gl.x, gl.y);
      T.ok('journeys names the glimpsed tile in its plan (the old wording\'s source)', fp.plan && fp.plan.names && fp.plan.names.length > 0, JSON.stringify(fp.plan && fp.plan.names));
      T.ok('the button calls glimpsed ground new ground, not by its kind', G.walkToWords(gl.x, gl.y, fp.plan) === ' to new ground', G.walkToWords(gl.x, gl.y, fp.plan));
    } else T.ok('a glimpsed tile exists near Haven to test', false);
    if (fogT) T.ok('fog is said as fog', G.walkToWords(fogT.x, fogT.y, { names: ['Forest floor'] }) === ' into the fog', G.walkToWords(fogT.x, fogT.y, { names: ['Forest floor'] }));
    if (seenT) T.ok('walked ground keeps its name', G.walkToWords(seenT.x, seenT.y, { names: ['Creek bend'] }) === ' to Creek bend');
    T.ok('Haven is Haven', G.walkToWords(hx, hy, null) === ' to Haven');
  }

  T.section('the home line\'s reach stays on the ground you know');
  {
    const v = G.state.village || {}, hx = v.px ?? 4, hy = v.py ?? 4;
    G.map.px = hx; G.map.py = hy;
    const k0 = G.knownReach();
    let far = 0;
    for (let y = hy - 8; y <= hy + 8; y++) for (let x = hx - 8; x <= hx + 8; x++) if (G.tileAt(x, y) && G.groundKnown(x, y)) far = Math.max(far, Math.abs(x - hx) + Math.abs(y - hy));
    T.ok('known reach is no farther than the farthest known tile, and at least a step when Haven sees around it', k0 >= 1 && k0 <= far, JSON.stringify({ k0, far }));
    T.ok('tripReach carries it, and the light reaches past it at dawn (the gap the line must say)', G.tripReach().known === k0 && G.tripReach().byDark > k0, JSON.stringify(G.tripReach()));
    // walking new ground grows it
    let edge = null;
    for (let d = k0 + 1; d <= k0 + 2 && !edge; d++) for (const [dx, dy] of [[d, 0], [-d, 0], [0, d], [0, -d]]) { const x = hx + dx, y = hy + dy; if (G.tileAt(x, y) && !G.groundKnown(x, y)) { edge = { x, y, d }; break; } }
    if (edge) {
      const keepSeen = JSON.stringify(G.state.mapSeen || null);
      for (let i = 1; i <= edge.d; i++) { const x = hx + Math.sign(edge.x - hx) * Math.min(i, Math.abs(edge.x - hx)), y = hy + Math.sign(edge.y - hy) * Math.min(i, Math.abs(edge.y - hy)); G.markSeen ? G.markSeen(x, y) : G.reveal(x, y); }
      T.ok('ground walked farther out grows the known reach', G.knownReach() >= edge.d, JSON.stringify({ edge, now: G.knownReach() }));
      if (keepSeen !== 'null') G.state.mapSeen = JSON.parse(keepSeen);
    }
  }

  T.section('Sort the haul: one sensible way per thing');
  {
    const carcass = G.foodCarcass({ id: 'eastern_box_turtle', name: 'Eastern Box Turtle' }, 600, s.day);
    const food = { name: 'Smoked meat', kcalEach: 250, units: 3, kg: 0.2, edible: true };
    T.ok('known food goes to the stores at Haven', G.sortDefault(food, true) === 'donate');
    T.ok('...and is eaten away from it', G.sortDefault(food, false) === 'eatone');
    T.ok('a carcass is cleaned or taken to a butcher, never eaten', ['clean', 'ask'].includes(G.sortDefault(carcass, true)), G.sortDefault(carcass, true));
    T.ok('an unknown lump is tested', G.sortDefault({ name: 'lump', lump: true, kcalEach: 100, units: 1 }, true) === 'test');
    T.ok('meat not known safe is tested', G.sortDefault({ name: 'meat', foodKind: 'meat', edible: false, kcalEach: 300, units: 1 }, true) === 'meattest');
    T.ok('a stick goes to the stash', G.sortDefault({ name: 'Stick', material: 'stick', units: 3 }, true) === 'stashmat', G.sortDefault({ name: 'Stick', material: 'stick', units: 3 }, true));
    T.ok('nothing to say: the row\'s own first button', G.sortDefault({ name: 'odd thing' }, true) === null);
  }

  T.done();
})().catch(e => { console.error(e); process.exit(1); });
