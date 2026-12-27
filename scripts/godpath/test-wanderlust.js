#!/usr/bin/env node
// Wanderlust (2026-12-25). Resting in one place for more than two parts of
// the day's light costs five rest, once a day; ground never stood on gives
// five, once a day. Said once for each spell of staying. A night's sleep,
// work, a watch, and lying up hurt or sick are not resting. A villager who
// has it goes by the same rule.
// Usage: node scripts/godpath/test-wanderlust.js [seed]
'use strict';
const K = require('./lib'), T = K.reporter('wanderlust');
const seed = Number(process.argv.slice(2).find(a => /^\d+$/.test(a))) || 12;

(async () => {
  const G = await K.load({ seed });
  const rnd = Math.random, said = K.captureSays(G);
  let s, v, id;
  const ITCHY = /feet won't lie still/, GLAD = /never stood here before/;
  function fresh(held) {
    G.over = false; G.won = false; G.tbfight = null;
    let z = seed; Math.random = () => (z = (z * 16807) % 2147483647) / 2147483647;
    try { K.newRun(G); } finally { Math.random = rnd; }
    s = G.state.scholar; v = G.state.village; s.day = 20; s.health = 100; s.energy = 80; s.kcal = 2000; s.hydration = 100; s.diseases = [];
    G.state.codex.skills = {}; s.abilities = []; delete G.state.wander;
    for (const x of v.roster) if (x !== G.villagerId) { const p = G.vpOf(x); if (p) p.skills = []; }
    if (held !== false) K.giveAbility(G, 'wanderer');
    id = v.roster.find(x => x !== G.villagerId); v.npcAbilities = {}; v.away = {}; v.sick = {}; v.assignments = {}; v.followers = []; v.party = [];
    said.length = 0;
  }
  const count = re => said.filter(l => re.test(l)).length;

  T.section('the bearer, resting');
  // The rest button's own clock is stubbed: this is about what rest counts as.
  const rest = n => { const tick = G.tickAction, turn = G.villagerTurn; G.tickAction = () => null; G.villagerTurn = () => {}; try { for (let i = 0; i < n; i++) G.doAction('rest'); } finally { G.tickAction = tick; G.villagerTurn = turn; } };
  const three = (held, o) => { fresh(held); G.dayPart = 1; Object.assign(s, o || {}); rest(3); return s.energy; };
  fresh(); G.dayPart = 1; s.energy = 0; rest(2);
  T.ok('two rests are no more than two parts of the day: nothing', !count(ITCHY) && s.energy === 60, s.energy);
  rest(1); const with3 = s.energy;
  T.ok('the third, on the same ground, is taken with an itch', count(ITCHY) === 1);
  s.energy = 0; rest(1);
  T.ok('once a day, no more', s.energy === 30 && count(ITCHY) === 1, s.energy);
  T.ok('it costs five of the rest they got', with3 === 85, with3);
  s.day++; s.energy = 0; rest(3);
  T.ok('the next day it costs again, but is not said again', s.energy === 85 && count(ITCHY) === 1, s.energy + ' ' + count(ITCHY));
  G.leftGround(); s.day++; s.energy = 0; rest(3);
  T.ok('a new stay is said once more', s.energy === 85 && count(ITCHY) === 2);
  T.ok('control: without it, three rests are three rests', three(false, { energy: 0 }) === 90 && !count(ITCHY), s.energy);
  T.ok('control: too hurt to walk is not idling', (three(true, { energy: 0, health: 20 }), !count(ITCHY)));
  fresh(); G.dayPart = 1; const sick = G.sickDiseases; G.sickDiseases = () => [{ id: 'x' }]; rest(3); G.sickDiseases = sick;
  T.ok('control: nor is lying sick', !count(ITCHY));
  fresh(); G.dayPart = 3; rest(3);
  T.ok('control: nor is the night', !count(ITCHY));
  fresh(); G.dayPart = 1; rest(2); G.map.px += 1; rest(1);
  T.ok('control: nor is resting somewhere else in between', !count(ITCHY));
  fresh(); const lay = G.restedHere(300, true), was = s.energy;
  T.ok('to bed long before dark counts, and is taken on waking', lay === true && was === 80 && !G.restedHere(400, true));

  const night = held => { fresh(held); G.dayPart = 0; s.dayTicks = 40; s.trauma = 0; s.day = 6; G.map.px = (v.px == null ? 4 : v.px); G.map.py = (v.py == null ? 4 : v.py); let z = 99; Math.random = () => (z = (z * 16807) % 2147483647) / 2147483647; try { G.sleep(); } finally { Math.random = rnd; } return { e: s.energy, day: s.day, said: said.some(l => /lay down in daylight/.test(l)) }; };
  const n1 = night(true), n0 = night(false);
  T.ok('a real night slept from morning: they wake five short, and are told', n1.day === 7 && n0.e - n1.e === 5 && n1.said && !n0.said, JSON.stringify([n1, n0]));

  T.section('new ground');
  const walk = (held) => { fresh(held); s.energy = 50; const t = G.tileAt(G.map.px + 1, G.map.py); t.visited = false; const tick = G.checkEncounter; G.checkEncounter = () => {}; const e0 = s.energy; try { G.travelTo(G.map.px + 1, G.map.py); } finally { G.checkEncounter = tick; } return { d: s.energy - e0, v: t.visited }; };
  const a = walk(true), b = walk(false);
  T.ok('ground never stood on wakes them: five more than without it', a.v && b.v && a.d - b.d === 5, JSON.stringify([a, b]));
  fresh(); s.energy = 50; G.newGround('player'); G.newGround('player');
  T.ok('once a day', s.energy === 55 && count(GLAD) === 1, s.energy);
  s.day++; G.newGround('player');
  T.ok('the next day it lifts again without saying so', s.energy === 60 && count(GLAD) === 1);

  T.section('a villager');
  const sit = (o) => { fresh(false); v.npcAbilities = { [id]: o.none ? [] : ['wanderer'] }; const n = G.npcNeeds(id); n.energy = 50; if (o.sick) v.sick[id] = { name: 'x', daysLeft: 3 }; if (o.task) v.assignments[id] = { task: o.task };
    if (o.away) v.away[id] = { purpose: 'guard', sinceDay: 20, sincePart: 0, duration: 4 };
    const ob = G.objOf; G.objOf = x => x === id ? { kind: o.kind || 'REST' } : ob.call(G, x); const home = G.playerAtHaven; G.playerAtHaven = () => true;
    try { for (let p = 0; p < 4; p++) { G.dayPart = p; G.itchParts(); if (o.moreDay && p === 3) { s.day++; for (let q = 0; q < 3; q++) { G.dayPart = q; G.itchParts(); } } } } finally { G.objOf = ob; G.playerAtHaven = home; } return n.energy; };
  T.ok('a whole day of rest costs them five', sit({}) === 45 && count(/resting all day/) === 1);
  T.ok('a second such day costs again and is not said again', sit({ moreDay: true }) === 40 && count(/resting all day/) === 1);
  T.ok('control: somebody who does not have it', sit({ none: true }) === 50);
  T.ok('control: work is not rest', sit({ kind: 'HAVEN_CHORE' }) === 50 && sit({ task: 'craft' }) === 50);
  T.ok('control: a watch is not rest', sit({ task: 'watch' }) === 50 && sit({ away: true }) === 50);
  T.ok('control: lying sick is not rest', sit({ sick: true }) === 50);
  fresh(false); v.npcAbilities = { [id]: ['wanderer'] }; G.npcNeeds(id).energy = 50; G.newGround(id);
  T.ok('new ground wakes them too', G.npcNeeds(id).energy === 55);
  T.done();
})();
