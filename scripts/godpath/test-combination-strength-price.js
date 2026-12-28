#!/usr/bin/env node
'use strict';
// Combinations pay off strongly and eat (C37, 2026-12-28). Steve's pick:
// "Yes, all at once: every combination family pays off strongly and has a
// food price like abilities." The lead's calls: a combination eats only when
// one of its legs is an ability; one of human skills only stays free and
// still gets the stronger payoff. godpaths.json rules.combinations holds a
// strength and a price per family (synergies.json family).
// Scenes, all through the real runtime:
//   1. the bearer's Sun Garden (two abilities): forage yield at strength,
//      its price in the day's metabolic bill, both gone on a hungry day
//      for a combination that finds no food (Crimson Circuit);
//   2. Tells (two human skills): trust gain at strength, no price;
//   3. a villager's Sun Garden: the same number and the same price;
//   4. Trade of Blows in a fight: the blow back at strength and 60 kcal from
//      the bearer each time it fires; a body under the "eat first" line does
//      not fire it and pays nothing.
// The failing control is the game before C37: every number at its card's
// value, and nothing eaten.
// Usage: node scripts/godpath/test-combination-strength-price.js [seed]
const K = require('./lib'), T = K.reporter('combination-strength-price');
const seed = Number(process.argv.slice(2).find(a => /^\d+$/.test(a))) || 20261228;
const near = (a, b) => Math.abs(a - b) < 1e-6;

(async () => {
  const G = await K.load({ seed });
  K.newRun(G);
  const s = G.state.scholar, v = G.state.village, me = G.villagerId;
  const fam = G.data.godpaths.rules.combinations.families;
  const give = (sid, on) => {
    s.synergies = (s.synergies || []).filter(x => x !== sid);
    s.activeSynergies = (s.activeSynergies || []).filter(x => x !== sid);
    if (on) { s.synergies.push(sid); s.activeSynergies.push(sid); }
  };
  const syn = id => G.data.synergies.find(x => x.id === id);
  s.giftRest = false;

  T.section('1. the bearer: Sun Garden, two abilities');
  const kF = fam.forage.strength;
  give('sun_garden', false);
  const y0 = G.modTarget('forage.yield', 1), m0 = G.metabolicDaily();
  give('sun_garden', true);
  const y1 = G.modTarget('forage.yield', 1), m1 = G.metabolicDaily();
  T.ok(`forage yield moves by the card's x1.25 to the power ${kF}`, near(y1 / y0, Math.pow(1.25, kF)), `${y1 / y0}`);
  T.ok(`the strength is not the card's own (x1.25)`, kF !== 1 && !near(y1 / y0, 1.25), `${y1 / y0}`);
  T.ok(`it eats ${fam.forage.kcal} kcal a day`, m1 - m0 === fam.forage.kcal, `${m0} -> ${m1}`);
  T.ok('it brings food in, so a hungry day does not still it', (() => { s.giftRest = true; const y = G.modTarget('forage.yield', 1); s.giftRest = false; return near(y / y0, Math.pow(1.25, kF)) || y > y0; })());
  give('sun_garden', false);
  give('crimson_circuit', false);
  const h0 = G.modTarget('healing.amount', 10), c0 = G.metabolicDaily();
  give('crimson_circuit', true);
  const h1 = G.modTarget('healing.amount', 10), c1 = G.metabolicDaily();
  T.ok(`Crimson Circuit heals x1.3 to the power ${fam.healing.strength}, and eats ${fam.healing.kcal} a day`, near(h1 / h0, Math.pow(1.3, fam.healing.strength)) && c1 - c0 === fam.healing.kcal, `${h1 / h0} ${c1 - c0}`);
  s.giftRest = true;
  const h2 = G.modTarget('healing.amount', 10), c2 = G.metabolicDaily();
  s.giftRest = false;
  T.ok('on a hungry day it lies still: no healing from it, nothing eaten', near(h2, h0) && c2 === c0, `${h2} ${c2}`);
  give('crimson_circuit', false);

  T.section('2. the bearer: Tells, two human skills');
  give('tells', false);
  const t0 = G.modTarget('trust.gain_mult', 1), n0 = G.metabolicDaily();
  give('tells', true);
  const t1 = G.modTarget('trust.gain_mult', 1), n1 = G.metabolicDaily();
  T.ok(`trust gain moves by x1.25 to the power ${fam.words.strength}`, near(t1 / t0, Math.pow(1.25, fam.words.strength)), `${t1 / t0}`);
  T.ok('a pairing of human skills eats nothing', n1 === n0, `${n0} -> ${n1}`);
  T.ok('the price reader agrees: Tells is free, Sun Garden is not', (MP => !!MP && !MP(syn('tells')) && !!MP(syn('sun_garden')))(globalThis.Scattering.modifiers.combinationPrice));
  give('tells', false);

  T.section('3. a villager: Sun Garden');
  const vid = v.roster.find(x => x !== me && G.npcAge(x) >= 18);
  v.npcSynergies = v.npcSynergies || {};
  v.npcSynergies[vid] = [];
  const vy0 = G.magicTarget(vid, 'forage.yield', 1), vp0 = G.magicPrice(vid);
  v.npcSynergies[vid] = ['sun_garden'];
  const vy1 = G.magicTarget(vid, 'forage.yield', 1), vp1 = G.magicPrice(vid);
  T.ok('the same number in a villager\'s hands', near(vy1 / vy0, Math.pow(1.25, kF)), `${vy1 / vy0}`);
  T.ok('the same price from their body', vp1 - vp0 === fam.forage.kcal, `${vp0} -> ${vp1}`);
  v.npcSynergies[vid] = [];

  T.section('4. a fight: Trade of Blows fires and eats');
  const kX = fam.fight.strength, P = fam.fight.kcal;
  give('trade_of_blows', true);
  globalThis.Scattering.triggers.reindex();
  const scene = () => {
    const p = { key: 'p', kind: 'player', name: 'You', hp: 100, maxHp: 100, speed: 4, mx: 4, my: 4, alive: true, fled: false, moveLeft: 4 };
    const m = { key: 'm_0', kind: 'monster', name: 'a hushwolf', hp: 200, maxHp: 200, speed: 3, mx: 5, my: 4, alive: true, fled: false, mdef: {} };
    G.tbfight = { id: 'c37-' + Math.random(), fighters: [p, m], order: ['p', 'm_0'], turnIdx: 0, round: 1, over: false, result: null, terraform: {} };
    G.genDetail = G.genDetail || (() => Array.from({ length: 9 }, () => Array(9).fill('grass')));
    return { p, m };
  };
  s.kcal = 1000; // under the overcharge line, so the blow back is the trigger's own
  let x = scene();
  globalThis.Scattering.triggers.emit(G, 'onHit', { actor: 'm_0', target: 'p', amount: 10, strike: true });
  T.ok(`the blow goes back at strength: ${0.5 * kX * 10} of a 10`, x.m.hp === 200 - 0.5 * kX * 10, `${x.m.hp}`);
  T.ok(`it ate ${P} kcal`, s.kcal === 1000 - P, `${s.kcal}`);
  s.kcal = 400;
  x = scene();
  globalThis.Scattering.triggers.emit(G, 'onHit', { actor: 'm_0', target: 'p', amount: 10, strike: true });
  T.ok('under the "eat first" line it does not fire', x.m.hp === 200, `${x.m.hp}`);
  T.ok('and nothing is taken', s.kcal === 400, `${s.kcal}`);
  give('trade_of_blows', false);
  G.tbfight = null;
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
