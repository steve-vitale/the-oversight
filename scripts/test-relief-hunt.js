#!/usr/bin/env node
'use strict';
// The emergency hunt is a real hunt (src/js/safetynets.js reliefHuntPlan,
// reliefHuntGo, reliefHuntReturn; game.js npcNodeTravel; havenLife.js relief
// ask). The review (evidence/2026-12-17/sense-review, finding 11) found it
// was roster x 4,000 kcal x0.75-1.25 from nowhere: no place, no prey, no time,
// 86k a hunt; the card said two hunters, the code sent the three healthiest,
// away people included; and the rally the speech offers was missing from the
// play-loop card. Steve 2026-12-17: food is tied to real work, and "very few
// things in this should be dice driven". Claims, on the real game through the
// shared harness:
//   1. the card offers the hunt with how many go, where and how long, and
//      the rally;
//   2. the party is the best hunters at Haven by skill (trade, tracking,
//      health), never the away or the hurt, and goes to the nearest ground
//      with land game;
//   3. answering sends them away to that ground; no food arrives at once;
//   4. when the clock brings them home, the meat is what they took of the
//      animals that were there: kills come off the tile, the pantry gains
//      exactly that, capped by what they carry;
//   5. no roll: the same hunters on the same ground bring home the same;
//   6. a party that does not know how to take the game comes home empty; a
//      dangerous animal the best hunter is not master of hurts the weakest.
const { loadGame, setupGame, quietLog } = require('./sim-harness.js');

let pass = 0, fail = 0;
function ok(cond, msg) { if (cond) { pass++; console.log('  ok   ' + msg); } else { fail++; console.log('  FAIL ' + msg); } }

async function main() {
  const seed = Number(process.env.SEED || 7);
  const { Game: G } = await loadGame({ seed, mode: 'test-relief-hunt' });
  await quietLog(() => setupGame(G));
  console.log(`The emergency hunt is a real hunt (seed ${seed})`);
  const v = G.state.village;
  const hx = v.px ?? 4, hy = v.py ?? 4;
  const said = [];
  const say = G.say;
  G.say = function (t) { said.push(String(t)); return say.apply(this, arguments); };
  const want = 7;
  for (const c of (G.data.background_survivors || [])) {
    if (v.roster.filter(id => id !== G.villagerId).length >= want) break;
    if (v.roster.includes(c.id)) continue;
    v.roster.push(c.id);
    try { G.ensureRosterPerson(c.id, { id: c.id, name: c.name, formerOccupation: c.formerOccupation, charId: c.id }); } catch (e) { console.warn('hire', e && e.message); }
    try { G.npcSetNode(c.id, hx, hy); } catch (e) { console.warn('node', e && e.message); }
  }
  const people = v.roster.filter(id => id !== G.villagerId);
  ok(people.length >= want, `${people.length} people at Haven`);
  v.health = v.health || {};
  for (const id of people) v.health[id] = 100;
  v.away = {};
  // Who is who: one away, one hurt, one a trained hunter.
  const [away, hurt, pro, ...rest] = people;
  v.away[away] = { nx: hx, ny: hy, purpose: 'visit', sinceDay: G.state.scholar.day, sincePart: 0, duration: 99 };
  v.health[hurt] = 30;
  const tier0 = G.occHuntTier;
  G.occHuntTier = function (vp) { return vp && vp.id === pro ? 1.4 : tier0.call(this, vp); };
  v.health[rest[0]] = 60; // fit enough, but weaker

  // ---- 1. the card ----
  G.state.relief = null;
  G.raiseRelief('hunger');
  const card = () => (G.havenAsks() || []).find(a => a.kind === 'relief');
  let k = card();
  const hunt = k && k.choices.find(c => c.id === 'hunt');
  const rally = k && k.choices.find(c => c.id === 'rally');
  ok(hunt && hunt.ok && /\(3 go\)/.test(hunt.label) && /To the .+, \d+ off; ~\d+h/.test(hunt.sub), `the hunt says who goes, where and how long (${hunt && hunt.label} / ${hunt && hunt.sub})`);
  ok(rally && rally.ok, 'the rally the speech offers is on the card');

  // ---- 2. the party and the ground ----
  const plan = G.reliefHuntPlan();
  const sk = id => G._reliefHuntSkill(id);
  ok(plan.ok && plan.hunters.length === 3, `three go (${plan.hunters && plan.hunters.length})`);
  ok(plan.hunters[0] === pro, 'the trained hunter leads');
  ok(!plan.hunters.includes(away) && !plan.hunters.includes(hurt), 'never the away or the hurt');
  const others = people.filter(id => id !== away && id !== hurt && !plan.hunters.includes(id));
  ok(others.every(id => sk(id) <= Math.min(...plan.hunters.map(sk))), 'the rest are no better hunters than the three');
  ok(sk(rest[0]) < sk(rest[1]), `skill counts health (${sk(rest[0])} at 60 HP < ${sk(rest[1])} at 100)`);
  const landPrey = (x, y) => { const t = G.tileAt(x, y); const wl = (t && (t.wildlife || G.backfillWildlife(t, x, y))) || {}; return Object.keys(wl).filter(id => wl[id] > 0 && !/chub|bluegill|minnow|crayfish|frog|turtle|perch|tilapia|rohu|catla|hilsa|pike|trout|tambaqui|catfish|pirarucu|piranha|carp|eel/i.test(id)); };
  ok(landPrey(plan.x, plan.y).length > 0, `the ground has land game (${plan.where}, ${plan.dist} off)`);
  let closer = false;
  for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) {
    if (x === hx && y === hy) continue;
    if (Math.max(Math.abs(x - hx), Math.abs(y - hy)) < plan.dist && G.tileAt(x, y).type !== 'haven' && !G.monsterAt(x, y) && landPrey(x, y).length) closer = true;
  }
  ok(!closer, 'it is the nearest ground with game');

  // ---- 3. they go ----
  const k0 = G.pantryKcal();
  const t = G.tileAt(plan.x, plan.y);
  // A known ground for the haul: two deer and four rabbits.
  t.wildlife = { white_tailed_deer: 2, cottontail_rabbit: 4 };
  const r = G.havenAnswer('relief', 'hunt');
  ok(r.ok && r.result === 'hunt', 'the card\'s answer sends the hunt');
  ok(plan.hunters.every(id => v.away[id] && v.away[id].purpose === 'relief-hunt' && v.away[id].nx === plan.x && v.away[id].ny === plan.y), 'the hunters are away at the ground');
  ok(G.pantryKcal() === k0, 'no food arrives at once');
  k = card();
  ok(k && !k.choices.some(c => c.id === 'hunt') && k.choices.some(c => c.id === 'rally'), 'the hunt is spent; the rally stays');

  // ---- 4. they come home ----
  G.say('(tick)');
  for (const id of plan.hunters) v.away[id].sinceDay -= 2; // the clock has run
  const deerSkill = Object.fromEntries(plan.hunters.map(id => [id, sk(id)]));
  G.npcNodeTravel();
  const res = G.state.reliefHunt && G.state.reliefHunt.result;
  ok(!!res && plan.hunters.every(id => !v.away[id]), 'the clock brings them home and the hunt settles');
  const animals = G.data.animals;
  const cal = id => animals.find(a => a.id === id).calories;
  const took = Object.entries(res.kills).reduce((n, [id, c]) => n + c * cal(id), 0);
  ok(res.kcal > 0 && res.kcal === Math.min(took, 3 * 20000), `the meat is what they took: ${JSON.stringify(res.kills)} = ${res.kcal} kcal`);
  ok(G.pantryKcal() === k0 + res.kcal, `the pantry gains exactly that (+${G.pantryKcal() - k0})`);
  ok((t.wildlife.white_tailed_deer || 0) === 2 - (res.kills.white_tailed_deer || 0) && (t.wildlife.cottontail_rabbit || 0) === 4 - (res.kills.cottontail_rabbit || 0), 'the kills come off the ground');
  const top = Math.max(...Object.values(deerSkill));
  ok(top >= 1.2 ? (res.kills.white_tailed_deer || 0) > 0 : !res.kills.white_tailed_deer, `deer only if someone can take one (best ${top})`);
  ok(said.some(x => /come back from the/.test(x)), 'the fire hears what they brought');

  // ---- 5. no roll ----
  const again = () => {
    t.wildlife = { white_tailed_deer: 2, cottontail_rabbit: 4, wild_boar: 1 };
    for (const id of plan.hunters) v.away[id] = { nx: plan.x, ny: plan.y, purpose: 'relief-hunt', sinceDay: 0, sincePart: 0, duration: 4 };
    G.state.reliefHunt = { hunters: plan.hunters.slice(), x: plan.x, y: plan.y, where: plan.where, day: 0, done: false };
    for (const id of plan.hunters) v.health[id] = 100;
    const out = G.reliefHuntReturn(plan.hunters[0]);
    for (const id of plan.hunters) delete v.away[id];
    return JSON.stringify(out);
  };
  const a1 = again(), a2 = again(), a3 = again();
  ok(a1 === a2 && a2 === a3, 'the same hunters on the same ground bring home the same');

  // ---- 6. skill and danger ----
  const sk0 = G._reliefHuntSkill;
  G._reliefHuntSkill = () => 0.4;
  const weak = JSON.parse(again());
  ok(weak.kcal === 0 || !weak.kills.white_tailed_deer, 'novices cannot take deer');
  G._reliefHuntSkill = () => 0.2;
  t.wildlife = { white_tailed_deer: 2 };
  for (const id of plan.hunters) v.away[id] = { nx: plan.x, ny: plan.y, purpose: 'relief-hunt', sinceDay: 0, sincePart: 0, duration: 4 };
  G.state.reliefHunt = { hunters: plan.hunters.slice(), x: plan.x, y: plan.y, where: plan.where, day: 0, done: false };
  const empty = G.reliefHuntReturn(plan.hunters[0]);
  for (const id of plan.hunters) delete v.away[id];
  ok(empty.kcal === 0 && said.some(x => /empty-handed/.test(x)), 'game nobody can take: home empty-handed');
  const skills = { [plan.hunters[0]]: 1.5, [plan.hunters[1]]: 1.3, [plan.hunters[2]]: 0.9 };
  G._reliefHuntSkill = id => skills[id] || 0.3;
  const boar = JSON.parse((() => {
    t.wildlife = { wild_boar: 1 };
    for (const id of plan.hunters) { v.away[id] = { nx: plan.x, ny: plan.y, purpose: 'relief-hunt', sinceDay: 0, sincePart: 0, duration: 4 }; v.health[id] = 100; }
    G.state.reliefHunt = { hunters: plan.hunters.slice(), x: plan.x, y: plan.y, where: plan.where, day: 0, done: false };
    const o = G.reliefHuntReturn(plan.hunters[0]);
    for (const id of plan.hunters) delete v.away[id];
    return JSON.stringify(o);
  })());
  const boarHurt = 8 + Math.floor(21000 / 2500);
  ok(boar.kills.wild_boar === 1 && boar.hurt[plan.hunters[2]] === boarHurt && Object.keys(boar.hurt).length === 1, `a boar the best is not master of hurts the weakest (${JSON.stringify(boar.hurt)})`);
  ok(v.health[plan.hunters[2]] < 100, 'the wound is real');
  skills[plan.hunters[0]] = 2;
  const boar2 = JSON.parse((() => {
    t.wildlife = { wild_boar: 1 };
    for (const id of plan.hunters) { v.away[id] = { nx: plan.x, ny: plan.y, purpose: 'relief-hunt', sinceDay: 0, sincePart: 0, duration: 4 }; v.health[id] = 100; }
    G.state.reliefHunt = { hunters: plan.hunters.slice(), x: plan.x, y: plan.y, where: plan.where, day: 0, done: false };
    const o = G.reliefHuntReturn(plan.hunters[0]);
    for (const id of plan.hunters) delete v.away[id];
    return JSON.stringify(o);
  })());
  ok(boar2.kills.wild_boar === 1 && !Object.keys(boar2.hurt).length, 'a master boar hunter brings it home with nobody hurt');
  G._reliefHuntSkill = sk0;

  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
}
main().catch(e => { console.error(e); process.exit(1); });
