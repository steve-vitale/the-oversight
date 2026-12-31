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

  T.section('the fire scene');
  const fs = G.fireScene();
  T.ok('the fire scene names who is at the fire and who is out', Array.isArray(fs.atFire) && Array.isArray(fs.out) && fs.atFire.every(p => p.name), JSON.stringify({ at: fs.atFire.length, out: fs.out.length }));
  T.ok('where someone is out shows only on ground you have seen', fs.out.every(o => o.where === null || typeof o.where.d === 'number'));
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
