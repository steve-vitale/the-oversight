'use strict';
// The land's apex predator mauls at close range (encounters.js huntAnimal).
// The maul line said "The bear is ON you ... four hundred pounds" in every
// region, jaguar and tiger included (ROADMAP §6 release-scope item, lane D
// 2026-11-15). The line now names the region's own predator. Control: the
// same check rejects the old bear-only line.
const K = require('./lib'), T = K.reporter('predator-maul-name');

(async () => {
  const G = await K.load({ seed: Number(process.env.SEED || 7) });
  K.newRun(G);
  const s = G.state.scholar;
  const said = [];
  const fb = G.feedback;
  G.feedback = (m) => { said.push(String(m)); };
  const MAUL = / is ON you/;

  // maulLines(region, animal): strike bare-handed at range 1 until a maul
  // line appears (the maul answers every close strike that does not kill).
  function maulLines(region, animalId) {
    G.state.region = region;
    T.ok(`${region}: ${animalId} is the land's predator`, G.isRegionPredator(animalId));
    const got = [];
    for (let i = 0; i < 40 && !got.length; i++) {
      s.mx = 4; s.my = 4; s.health = 100;
      s.equipped = s.equipped || {}; s.equipped.weapon = { itemId: 'stone_knife' };
      s.animal = { id: animalId, mx: 5, my: 4, aware: 0, stamina: 1, pstate: 'graze', edgeTurns: 0, wild: true };
      said.length = 0;
      try { G.huntAnimal(); } catch (e) { T.ok(`${region}: strike does not throw`, false, e.message); break; }
      for (const l of said) if (MAUL.test(l)) got.push(l);
      if (process.env.DEBUG && i < 2) console.log(region, JSON.stringify(said), JSON.stringify(s.animal));
    }
    return got;
  }
  // namesOnly(lines, ok, bad): every maul line avoids the other land's beast.
  const clean = (lines, bad) => lines.length > 0 && lines.every(l => !bad.test(l));

  try {
    const jag = maulLines('sa_amazon', 'jaguar');
    T.ok('Amazon: the jaguar mauls at close range', jag.length > 0, jag[0]);
    T.ok('Amazon: the maul line never says bear or four hundred pounds', clean(jag, /bear|four hundred pounds/i), jag[0]);
    const tiger = maulLines('south_asia', 'bengal_tiger');
    T.ok('South Asia: the tiger maul never says bear', clean(tiger, /bear|four hundred pounds/i), tiger[0]);
    const bear = maulLines('na_eastern_woodlands', 'black_bear');
    T.ok('Eastern woodlands: the bear keeps its four hundred pounds', bear.length > 0 && bear.every(l => /four hundred pounds/.test(l)), bear[0]);
    // CONTROL: the old hardcoded line fails the same check.
    const old = ['The bear is ON you — no reach, no plan, just claws and teeth and four hundred pounds of NO. (-9 HP)'];
    T.ok('control: the old bear-only line fails the jaguar check', !clean(old, /bear|four hundred pounds/i));
  } finally { G.feedback = fb; }
  T.done();
})().catch(e => { console.error(e); process.exitCode = 1; });
