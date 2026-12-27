#!/usr/bin/env node
// test-rolls-to-causes.js: two leftover dice in the village's food life now
// come from causes (w9 2026-12-17; Steve: "ver few things in this should be
// 'dice3 driven'"). On the real engine:
// 1. Wildlife regrowth: a tile's young accumulate a little each day and an
//    animal shows when a whole one has grown (the old 30% coin flip for +1
//    is gone). The count no longer depends on the dice, and a lone animal
//    on a tile is not stuck at one forever.
// 2. Hunt-duty wounds: a hunter is hurt by what they closed with, never by
//    a roll. Small game never wounds; a dangerous animal wounds a hunter
//    whose guard (competence, weapon, how close their temperament takes
//    them) is short of it; an armed, careful hand takes it unhurt.
// Each claim is broken by a mutant in scripts/mutants.json (rolls-cause-*).
// Usage: node scripts/test-rolls-to-causes.js [seed]
'use strict';
const path = require('path');
const { loadGame, setupGame, quietLog } = require(path.join(__dirname, 'sim-harness.js'));
let pass = 0, fail = 0;
const ok = (name, cond, extra) => { if (cond) { pass++; console.log('ok - ' + name); } else { fail++; console.log('FAIL - ' + name + (extra ? ' :: ' + extra : '')); } };

(async () => {
  const seed = Number(process.argv[2]) || 7;
  const { Game: G } = await loadGame({ seed });
  await quietLog(() => setupGame(G, 'Columbus, Ohio'));
  const realRandom = Math.random;

  // ---- 1. regrowth from accumulated births ----
  // One land tile, one species, everything else on the map emptied so the
  // natural-death and migration draws touch nothing else.
  const land = (G.data.animals || []).find(a => a.id === 'cottontail_rabbit') ||
    (G.data.animals || []).find(a => !(a.biomes || []).some(b => b === 'creek' || b === 'wetland'));
  ok('a land animal to watch', !!land);
  const tiles = G.map.tiles;
  const snapshot = () => tiles.map(row => row.map(t => ({ w: JSON.stringify(t.wildlife || {}), g: JSON.stringify(t.wildGrow || {}) })));
  const restore = (snap) => { tiles.forEach((row, y) => row.forEach((t, x) => { t.wildlife = JSON.parse(snap[y][x].w); t.wildGrow = JSON.parse(snap[y][x].g); })); };
  for (const row of tiles) for (const t of row) { t.wildlife = {}; t.wildGrow = {}; }
  const tx = 1, ty = 1;
  tiles[ty][tx].wildlife = { [land.id]: 3 };
  const base = snapshot();
  // Math.random 0.5: no natural death (< 0.05), no migration (< 0.1), and
  // the old regrowth flip (< 0.3) never pays. Math.random 0.2: still no
  // death or migration, but the old flip always pays.
  const runDays = (r, days) => {
    restore(base);
    Math.random = () => r;
    try { for (let i = 0; i < days; i++) G.simEcology(); } finally { Math.random = realRandom; }
    return (tiles[ty][tx].wildlife || {})[land.id] || 0;
  };
  const at5 = runDays(0.5, 4), at2 = runDays(0.2, 4);
  ok('regrowth does not depend on the dice', at5 === at2, `rand 0.5 -> ${at5}, rand 0.2 -> ${at2}`);
  // a lone animal: growth 0.2 * 1 * (1 - 1/8) = 0.175 a day rounds away
  // to nothing, so only accumulated births can ever add a second.
  for (const row of tiles) for (const t of row) { t.wildlife = {}; t.wildGrow = {}; }
  tiles[ty][tx].wildlife = { [land.id]: 1 };
  const lone = snapshot();
  restore(lone);
  Math.random = () => 0.5;
  let grew = 0;
  try { for (let i = 0; i < 4; i++) { G.simEcology(); if (((tiles[ty][tx].wildlife || {})[land.id] || 0) >= 2) { grew = i + 1; break; } } } finally { Math.random = realRandom; }
  ok('a lone animal is joined by young within four days', grew > 0 && grew <= 4, `day ${grew}`);
  ok('the part-grown young are carried on the tile', typeof ((tiles[ty][tx].wildGrow || {})[land.id]) === 'number');

  // ---- 2. hunt-duty wounds from what the hunter closed with ----
  const v = G.state.village;
  const ids = (v.roster || []).filter(id => id !== G.villagerId && G.getPerson(id) && !G.getPerson(id).dead);
  ok('a resident to send hunting', ids.length >= 1);
  const vid = ids[0];
  const p = G.getPerson(vid);
  v.health = v.health || {};
  const small = (G.data.animals || []).find(a => a.fleeDifficulty !== 'dangerous' && (a.calories || 0) < 5000 && !(a.biomes || []).includes('creek'));
  const danger = (G.data.animals || []).find(a => a.id === 'wild_boar') || (G.data.animals || []).find(a => a.fleeDifficulty === 'dangerous');
  ok('a small and a dangerous animal in the data', !!small && !!danger);
  const realTrip = G.dutyFood, realComp = G.villagerCompetence, realHurt = G.hurtVillager;
  const hunt = ({ animal, kcal, comp, temperament, gear, rand, company }) => {
    for (const q of [p, (G.data.villagers || []).find(x => x.id === vid)]) if (q) q.personality = Object.assign({}, q.personality, { temperament });
    v.health[vid] = 100;
    let hurt = 0;
    // an asked hunt's day (w5 2026-12-25): what it took and what it closed with
    G.dutyFood = () => ({ first: true, kcal, got: { kcal, ids: kcal > 0 ? [animal.id] : [], faced: [animal.id], gear: gear || 0, at: { x: 1, y: 1 }, what: animal.name, mate: company ? 'a companion' : null } });
    G.villagerCompetence = () => comp;
    G.hurtVillager = (id, dmg) => { if (id === vid) hurt += dmg; };
    Math.random = () => rand;
    const log = console.log; console.log = () => {};
    try { G.resolveOneAssignment(vid, { task: 'hunt' }); } finally {
      console.log = log; Math.random = realRandom; G.dutyFood = realTrip; G.villagerCompetence = realComp; G.hurtVillager = realHurt;
    }
    return hurt;
  };
  // rand 0: the old injury roll (Math.random() < injuryRoll, at least 0.03)
  // always wounded; rand 0.999 never did.
  ok('small game never wounds, whatever the dice', hunt({ animal: small, kcal: 900, comp: 0.6, temperament: 'bold', rand: 0 }) === 0);
  const boarHurt = hunt({ animal: danger, kcal: 9000, comp: 0.7, temperament: 'bold', rand: 0.999 });
  ok('a bold, unarmed hand who closes with a dangerous animal is hurt, whatever the dice', boarHurt >= 10 && boarHurt <= 30, String(boarHurt));
  ok('the same hand is hurt the same on any dice', hunt({ animal: danger, kcal: 9000, comp: 0.7, temperament: 'bold', rand: 0 }) === boarHurt);
  // someone at their back (w9 2026-12-27: alone, a hunter's guard falls)
  ok('an armed, careful, able hunter with company takes it unhurt', hunt({ animal: danger, kcal: 9000, comp: 1.1, temperament: 'cautious', gear: 0.3, rand: 0, company: true }) === 0);
  const lessHurt = hunt({ animal: danger, kcal: 9000, comp: 0.9, temperament: 'bold', rand: 0.5 });
  ok('a better guard is hurt less', lessHurt < boarHurt, `${lessHurt} vs ${boarHurt}`);
  ok('a bold hand closes in and is hurt where a cautious one of the same skill and weapon is not',
    hunt({ animal: danger, kcal: 9000, comp: 0.9, temperament: 'bold', gear: 0.25, rand: 0.5, company: true }) > 0 &&
    hunt({ animal: danger, kcal: 9000, comp: 0.9, temperament: 'cautious', gear: 0.25, rand: 0.5, company: true }) === 0);
  const missed = hunt({ animal: danger, kcal: 0, comp: 0.7, temperament: 'bold', rand: 0.5 });
  ok('a dangerous animal missed still turns on the hunter', missed > 0, String(missed));
  const big = (G.data.animals || []).find(a => a.id === 'white_tailed_deer');
  if (big) {
    ok('a big animal that got away hurts no one', hunt({ animal: big, kcal: 0, comp: 0.3, temperament: 'bold', rand: 0 }) === 0);
    ok('a big animal brought down by a weak, bold hand can hurt them', hunt({ animal: big, kcal: 9000, comp: 0.3, temperament: 'bold', rand: 0.999 }) > 0);
  }

  console.log(`\n${pass} passed, ${fail} failed (seed ${seed})`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
