#!/usr/bin/env node
'use strict';
// test-early-variety.js — random people, random places, a varied calendar
// (Steve 2026-11-15: "keep the early game from feeling boring and
// repetitive. Random people and random locations should help this.").
//
// Proves, through the real runtime (wayfarers.js, landmarks.js, game.js
// scheduleSystemEvents), with a failing control beside each new hook:
//   1. calendar: windowed events land on seeded days inside their window and
//      differ between worlds; fixed beats keep their day. Control: without
//      dayWindow every world plays the same day.
//   2. landmarks: 4-5 per world, exactly one den at distance 3+, none on
//      Haven or the ruin, placement differs by world; unknown until found;
//      found by arriving; rewards paid once; the den's guardian appears only
//      when roused, keeps to its den (control: without lairOf it wanders),
//      and the hoard opens only once it is gone.
//   3. wayfarers: real unclaimed people; take-in refuses without roof and
//      joins through membership's arrival path when there is roof (control:
//      with arrivalTick stubbed nobody joins); the day's stranger event is a
//      real wayfarer; a fireside thief's theft takes real pantry food; the
//      tell shows only to a bearer who reads lies.
const K = require('./lib');

(async () => {
  const T = K.reporter('test-early-variety');
  const Game = await K.load({ seed: 7 });
  K.newRun(Game);
  const s = Game.state.scholar, v = Game.state.village;
  const EV = Game.data.earlyVariety;
  T.ok('early-variety.json loaded', !!(EV && EV.wayfarers && EV.landmarks));

  // ---------- 1. calendar ----------
  T.section('calendar');
  const defs = (Game.data.events.events || []);
  const hunt = defs.find(d => d.id === 'first_hunt');
  const lateBeat = defs.find(d => d.id === 'fever_tent');
  const realSeed = Game.map.worldSeed;
  const days = new Set(), skipped = { fan_package: 0 };
  let inWindow = true;
  s.day = 7;
  for (let w = 1; w <= 40; w++) {
    Game.map.worldSeed = 1000 + w * 7919;
    const d = Game.eventDayFor(hunt);
    days.add(d);
    if (d < hunt.dayWindow[0] || d > hunt.dayWindow[1]) inWindow = false;
    if (Game.eventDayFor(defs.find(x => x.id === 'fan_package')) == null) skipped.fan_package++;
  }
  T.ok('first hunt lands inside its window in every world', inWindow);
  T.ok('first hunt lands on several different days across 40 worlds', days.size >= 3, [...days].join(','));
  T.ok('a chance event is missing from some worlds, not all', skipped.fan_package > 0 && skipped.fan_package < 40, String(skipped.fan_package));
  T.ok('a fixed late beat keeps its scheduled day', Game.eventDayFor(lateBeat) === lateBeat.scheduledDay);
  Game.map.worldSeed = 4242;
  T.ok('same world, same day (seeded, no Math.random)', Game.eventDayFor(hunt) === Game.eventDayFor(hunt));
  // through the real scheduler
  s.timedEvents = [];
  Game.scheduleSystemEvents();
  const sched = (s.timedEvents || []).find(e => e.id === 'first_hunt');
  T.ok('scheduleSystemEvents uses the seeded day', sched && sched.day === Game.eventDayFor(hunt), JSON.stringify(sched));
  // control: no window, no variety
  const saved = hunt.dayWindow; delete hunt.dayWindow;
  const ctl = new Set();
  for (let w = 1; w <= 40; w++) { Game.map.worldSeed = 1000 + w * 7919; ctl.add(Game.eventDayFor(hunt)); }
  hunt.dayWindow = saved;
  T.ok('control: without dayWindow every world plays the same day', ctl.size === 1);
  Game.map.worldSeed = realSeed;

  // ---------- 2. landmarks ----------
  T.section('landmarks');
  Game.state.pois = null;
  const pois = Game.ensureLandmarks();
  const dist = p => Math.abs(p.x - 4) + Math.abs(p.y - 4);
  T.ok('4-5 landmarks placed', pois.length >= 4 && pois.length <= 5, String(pois.length));
  T.ok('exactly one den, 3+ tiles out', pois.filter(p => p.kind === 'lair').length === 1 && dist(pois.find(p => p.kind === 'lair')) >= 3);
  T.ok('none on Haven or the ruin', pois.every(p => !/haven|ruin/.test(Game.map.tiles[p.y][p.x].type)));
  T.ok('kinds do not repeat', new Set(pois.map(p => p.kind)).size === pois.length);
  T.ok('unknown until found or told: no map badge', pois.every(p => !p.known && Game.landmarkBadgeHTML(p.x, p.y) === ''));
  const layout = JSON.stringify(pois.map(p => [p.kind, p.x, p.y]));
  const layouts = new Set([layout]);
  for (let w = 1; w <= 6; w++) { Game.map.worldSeed = realSeed + w * 104729; Game.state.pois = null; layouts.add(JSON.stringify(Game.ensureLandmarks().map(p => [p.kind, p.x, p.y]))); }
  T.ok('placement differs between worlds', layouts.size >= 5, String(layouts.size));
  Game.map.worldSeed = realSeed; Game.state.pois = null;
  const P = Game.ensureLandmarks();
  T.ok('placement is stable for one world', JSON.stringify(P.map(p => [p.kind, p.x, p.y])) === layout);

  // Tell: a reveal marks the map.
  const told = Game.landmarkReveal(1, 'Tester', 'lair');
  const den = P.find(p => p.kind === 'lair');
  T.ok('a told landmark shows on the map as heard-of', told === 1 && den.known && /\?/.test(Game.landmarkBadgeHTML(den.x, den.y)));
  T.ok('the den names no guardian before it is roused', !new RegExp(den.guardian).test(Game.landmarkCardText(den.x, den.y)));

  // Find by arriving (the real travelTo wrapper).
  const other = P.find(p => p.kind !== 'lair' && p.kind !== 'hermit') || P.find(p => p.kind !== 'lair');
  Game.map.px = other.x; Game.map.py = other.y;
  Game.landmarkArrive(other.x, other.y);
  T.ok('arriving discovers the landmark underfoot', !!other.discoveredDay && Game.landmarkHereActions().length >= 1);
  const act = Game.landmarkHereActions()[0];
  const invBefore = (s.inventory || []).length;
  const r1 = Game.landmarkAct(act.poi, act.id);
  T.ok(`the ${other.kind} pays its reward once`, r1 && r1.ok && other.done && Game.landmarkHereActions().length === 0, JSON.stringify(r1));
  if (other.kind === 'wreck' || other.kind === 'cache') T.ok('reward reached the pack', (s.inventory || []).length > invBefore);

  // Den: guardian only when roused, stays home, hoard after.
  Game.map.px = den.x; Game.map.py = den.y;
  for (const m of Game.worldMonsters().filter(m => m.tx === den.x && m.ty === den.y)) Game.removeWorldMonster(m);
  Game.landmarkArrive(den.x, den.y);
  T.ok('no guardian before the choice', !Game.worldMonsters().some(m => m.lairOf === den.id));
  const ids = Game.landmarkHereActions().map(a => a.id);
  T.ok('the den offers Rouse, not the hoard', ids.indexOf('rouse') >= 0 && ids.indexOf('claim') < 0, ids.join(','));
  Game.landmarkAct(den.id, 'rouse');
  const guard = Game.worldMonsters().find(m => m.lairOf === den.id);
  T.ok('rousing spawns the guardian on the den tile', !!guard && guard.tx === den.x && guard.ty === den.y);
  const def = (Game.data.monsters || []).find(m => m.id === den.guardian) || {};
  T.ok('guardian is from waves 1-2', [1, 2].indexOf(def.wave) >= 0, den.guardian + ' w' + def.wave);
  T.ok('no hoard while the guardian lives', Game.landmarkHereActions().every(a => a.id !== 'claim'));
  Game.map.px = 4; Game.map.py = 4;
  for (let i = 0; i < 60; i++) Game.wanderWorldMonsters();
  T.ok('a roused guardian keeps to its den', guard.tx === den.x && guard.ty === den.y);
  delete guard.lairOf;
  for (let i = 0; i < 60; i++) Game.wanderWorldMonsters();
  T.ok('control: without lairOf the same monster wanders', guard.tx !== den.x || guard.ty !== den.y);
  guard.lairOf = den.id;
  Game.removeWorldMonster(guard);
  Game.map.px = den.x; Game.map.py = den.y;
  T.ok('guardian gone: the hoard opens', Game.landmarkHereActions().some(a => a.id === 'claim'));
  const r2 = Game.landmarkAct(den.id, 'claim');
  T.ok('the hoard pays once', r2 && r2.ok && den.done && Game.landmarkHereActions().length === 0);
  Game.map.px = 4; Game.map.py = 4;

  // ---------- 3. wayfarers ----------
  T.section('wayfarers');
  const ws = Game.wayfarerState();
  ws.active = [];
  const wf = Game.spawnWayfarer('hungry_stranger');
  const p0 = wf && wf.people[0];
  T.ok('a wayfarer is a named background survivor', !!p0 && (Game.data.background_survivors || []).some(c => c.id === p0.id && c.name === p0.name));
  T.ok('not already on the roster', (v.roster || []).indexOf(p0.id) < 0);
  const m = Game.mshipState();
  const housing0 = m.housing;
  m.housing = (v.roster || []).length - 10; // no roof
  const rosterN = v.roster.length;
  const refused = Game.wayfarerChoose(wf.id, 'takein');
  T.ok('no roof: take-in refused aloud, nobody joins', refused && refused.ok === false && v.roster.length === rosterN);
  m.housing = Math.max(housing0 || 12, v.roster.length + 3);
  // control first: the canonical arrival path is what makes them a villager
  const origArrival = Game.arrivalTick;
  Game.arrivalTick = function () {};
  const ctlJoin = Game.wayfarerJoin([{ id: 'ctl_nobody', name: 'Nobody', occ: 'test' }]);
  Game.arrivalTick = origArrival;
  m.arrivals = (m.arrivals || []).filter(a => a.id !== 'ctl_nobody');
  T.ok('control: with arrivalTick stubbed the join does not happen', ctlJoin === 0 && v.roster.indexOf('ctl_nobody') < 0);
  const joined = Game.wayfarerChoose(wf.id, 'takein');
  T.ok('with roof: they walk in through membership', joined && joined.joined === 1 && v.roster.indexOf(p0.id) >= 0);
  T.ok('and are a real person record (talkable)', (Game.data.villagers || []).some(x => x && x.id === p0.id));
  m.housing = housing0;

  // The day's stranger event is a real wayfarer.
  ws.active = [];
  Game.evStranger({ id: 'stranger' });
  T.ok('the stranger event leaves a real person waiting', ws.active.length === 1 && ws.active[0].arch === 'hungry_stranger');
  ws.active = [];

  // Thief: theft takes real pantry food.
  const th = Game.spawnWayfarer('smooth_talker');
  th.thief = true; th.stealKcal = 500;
  T.ok('no lie-reading: the tell does not show', Game._wfTell(th) === '');
  const hadAb = (s.abilities || []).slice();
  K.giveAbility(Game, 'lie_detector');
  T.ok('a bearer who reads lies sees the tell', /lying/.test(Game._wfTell(th)), Game._wfTell(th));
  s.abilities = hadAb;
  Game.stockPantry(3000, 'Test stores');
  const kcal = () => (v.pantry || []).reduce((t, i) => t + (i.kcalEach || 0) * (i.units || 1), 0);
  const before = kcal();
  Game.wayfarerChoose(th.id, 'stay');
  s.day = th.leavesDay;
  Game.wayfarerDaily();
  T.ok('a fireside thief takes real food in the night', before - kcal() >= 400 && th.outcome === 'stole', `${before} -> ${kcal()}`);

  // The road brings people on its own.
  ws.active = []; ws.next = null; ws.met = [];
  let spawned = 0;
  for (let d = 1; d <= 30; d++) { s.day = d; const n0 = ws.seq; Game.wayfarerDaily(); if (ws.seq > n0) spawned++; for (const w of ws.active.slice()) Game.wayfarerChoose(w.id, 'away'); }
  T.ok('the road brings 5+ people in the first 30 days', spawned >= 5, String(spawned));
  T.ok('more than one kind of wayfarer', new Set(ws.met.map(x => x.arch)).size >= 3, JSON.stringify(ws.met.map(x => x.arch)));

  T.done();
})().catch(e => { console.error(e); process.exitCode = 1; });
