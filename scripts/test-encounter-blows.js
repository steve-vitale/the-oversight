#!/usr/bin/env node
// test-encounter-blows.js (w9 2026-12-26, the lead's order from w15's fault
// list): an animal's blow in an encounter (encounters.js) wrote the bearer's
// health directly, so a worn Phase Shawl never turned it, and a fight's own
// pool was passed by. Now every such blow goes through addHealth (encHurt),
// with the seeded rng and the 'encounter' scene, and the words say what landed:
//   1. a missed strike at a territorial animal: the blow lands, through
//      addHealth, and the words name the health lost;
//   2. the same with a Phase Shawl worn: no health lost, and the words do not
//      claim a wound;
//   3. the land's predator answers a miss the same way, and its maul (a strike
//      from inside its reach, huntAnimal) is turned by a worn shawl too, its
//      words matching the health that blow took;
//   4. no direct debit of the bearer's health is left in encounters.js.
// Prepared scenes on non-goal seed 64066. Usage: node scripts/test-encounter-blows.js
'use strict';
const path = require('path'), fs = require('fs');
const K = require(path.join(__dirname, 'godpath', 'lib.js'));

let pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; process.stdout.write('ok - ' + name + '\n'); }
  else { fail++; process.stdout.write('FAIL - ' + name + (extra ? ' :: ' + extra : '') + '\n'); }
}
const J = (o) => JSON.stringify(o);

(async () => {
  const Game = await K.load({ seed: 64066 });
  K.newRun(Game);
  const s = Game.state.scholar;
  const animals = Game.data.animals || [];
  const goose = animals.find(a => a.behavior === 'territorial' && !Game.isRegionPredator(a.id) && !(Game.encWaterPrey && Game.encWaterPrey(a.id)));
  ok('scene: a territorial animal', !!goose, J(goose && goose.id));
  let fed = []; const fb0 = Game.feedback; Game.feedback = function (m) { fed.push(String(m)); return fb0.apply(this, arguments); };
  const adds = []; const ah0 = Game.addHealth; Game.addHealth = function (n, o) { adds.push([n, o && o.scene, !!(o && typeof o.rng === 'function')]); return ah0.apply(this, arguments); };
  const rnd0 = Math.random;
  const miss = (animal, r) => {
    fed = []; adds.length = 0; s.health = 100;
    const a = { id: animal.id, mx: Game.map.px, my: Game.map.py, pstate: 'alert', aware: 0.5 };
    Math.random = () => r;
    try { Game.encMissReact(a, animal); } finally { Math.random = rnd0; }
    return { hp: s.health, fed: fed.slice(), adds: adds.slice() };
  };

  // 1. Unshielded: 4 + floor(0.5 * 6) = 7.
  const r1 = miss(goose, 0.5);
  ok('a blow in an encounter goes through addHealth, with rng and scene', r1.adds.some(x => x[0] === -7 && x[1] === 'encounter' && x[2]), J(r1.adds));
  ok('it lands: 7 health lost', r1.hp === 93, J(r1.hp));
  ok('the words name it', r1.fed.some(t => t.includes('(-7 HP)')), J(r1.fed));

  // 2. A worn Phase Shawl turns it (the draw 0 is under its chance).
  s.equipped = Object.assign({}, s.equipped || {}, { acc1: 'phase_shawl' });
  const r2 = miss(goose, 0);
  ok('the shawl worn: no health lost', r2.hp === 100, J(r2));
  ok('the shawl worn: the words claim no wound', !r2.fed.some(t => /\(-\d+ HP\)/.test(t)) && r2.fed.some(t => t.includes('does not reach you')), J(r2.fed));
  delete s.equipped.acc1;

  // 3. The land's predator.
  const pred = animals.find(a => Game.isRegionPredator(a.id));
  if (pred) {
    const r3 = miss(pred, 0.5);
    ok('the predator answers a miss through addHealth: 10 health lost', r3.hp === 90 && r3.adds.some(x => x[0] === -10 && x[1] === 'encounter'), J(r3));
  } else ok('scene: a predator in this land', false);

  // 3b. The maul, end to end: a strike at the land's predator from inside
  // its reach (huntAnimal). Each blow is read as it lands (encHurt), so the
  // maul's own words are checked against the health that blow took.
  if (pred) {
    const hurtLog = []; const eh0 = Game.encHurt;
    Game.encHurt = function (n) { const was = s.health; const lost = eh0.apply(this, arguments); hurtLog.push({ n, lost, drop: was - s.health }); return lost; };
    const strike = (r, shawl) => {
      fed = []; adds.length = 0; hurtLog.length = 0; s.health = 100;
      s.equipped = Object.assign({}, s.equipped || {});
      if (shawl) s.equipped.acc1 = 'phase_shawl'; else delete s.equipped.acc1;
      s.equipped.melee = { itemId: 'hunting_spear', name: 'Hunting Spear' }; // the hunt needs a spear; it halves the maul
      const px = s.mx == null ? 4 : s.mx, py = s.my == null ? 4 : s.my;
      s.animal = { id: pred.id, mx: px, my: py, pstate: 'alert', aware: 0.5 };
      Math.random = () => r;
      try { Game.huntAnimal(); } finally { Math.random = rnd0; s.animal = null; delete s.equipped.acc1; delete s.equipped.melee; }
      const maulLine = fed.find(t => /is ON you|claws rake across your arm/.test(t)) || null;
      return { maulLine, first: hurtLog[0] || null, log: hurtLog.slice(), fed: fed.slice(), hp: s.health };
    };
    const m1 = strike(0.5, false);
    ok('the maul: a strike inside its reach is answered', !!m1.maulLine && !!m1.first, J(m1));
    ok('the maul: it goes through addHealth and takes what its words say', !!m1.first && m1.first.lost > 0 && m1.first.lost === m1.first.drop && m1.maulLine.includes('(-' + m1.first.lost + ' HP)') && adds.length >= 1, J(m1));
    // The strike's own draws stay at 0.5 (the same strike as above); the
    // shawl's one draw is set under its chance, as test-phase-shawl does.
    const wd0 = Game.wornDamage; Game.wornDamage = function (vid, dmg, o) { return wd0.call(this, vid, dmg, Object.assign({}, o, { rng: () => 0 })); };
    let m2; try { m2 = strike(0.5, true); } finally { Game.wornDamage = wd0; }
    ok('the maul, shawl worn: a turned maul takes nothing and its words claim no wound', !!m2.maulLine && !!m2.first && m2.first.lost === 0 && m2.first.drop === 0 && m2.maulLine.includes('does not reach you') && !/\(-\d+ HP\)/.test(m2.maulLine), J(m2));
    Game.encHurt = eh0;
  }

  // 4. Source: no direct debit of the bearer's health remains.
  const src = fs.readFileSync(path.join(K.ROOT, 'src', 'js', 'encounters.js'), 'utf8');
  const direct = src.split(/\r?\n/).filter(l => /\bs\.health\s*=[^=].*\s-\s/.test(l));
  ok('no direct debit of the bearer\'s health in encounters.js', direct.length === 0, J(direct));

  process.stdout.write('\n' + pass + ' passed, ' + fail + ' failed\n');
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
