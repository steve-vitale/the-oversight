#!/usr/bin/env node
// test-hunt-close-size.js (w9 2026-12-27, the lead's decision): an animal's
// close danger comes from its body size, not from how hard it is to catch.
// game.js huntDutyWoundWhy: threat = closeDefense weight x the cube root of
// its calories over one person's carry load (characterGen workFood.carry kg
// x kcalPerKg), then the moment's causes. Proves:
//   - difficulty (a catching word) no longer moves the threat;
//   - size does, by the cube root, against the carry load from the data;
//   - an ordinary hunter alone takes a rhesus macaque (3,500 kcal, bite,
//     'medium' to catch) unhurt through the real trip home, where the old
//     difficulty scale wounded them; a lion still wounds them.
// Prepared scenes on non-goal seed 64067. Usage: node scripts/test-hunt-close-size.js
'use strict';
const path = require('path');
const K = require(path.join(__dirname, 'godpath', 'lib.js'));

let pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; process.stdout.write('ok - ' + name + '\n'); }
  else { fail++; process.stdout.write('FAIL - ' + name + (extra ? ' :: ' + extra : '') + '\n'); }
}
const J = (o) => JSON.stringify(o);
const near = (a, b) => Math.abs(a - b) < 1e-9;

(async () => {
  const Game = await K.load({ seed: 64067 });
  K.newRun(Game);
  const v = Game.state.village, s = Game.state.scholar;
  const animals = Game.data.animals;
  const def = id => animals.find(a => a.id === id);
  const plain = { kcal: 1, gear: 0, alone: false, tired: false, hurt: false, season: 'summer' };
  const threat = (id) => Game.huntDutyWoundWhy(Object.assign({ faced: id }, plain), 1, 'steady').threat;

  // difficulty no longer moves it
  const mac = def('rhesus_macaque'), d0 = mac.difficulty, t0 = threat('rhesus_macaque');
  mac.difficulty = 'deadly'; const tD = threat('rhesus_macaque');
  mac.difficulty = 'easy'; const tE = threat('rhesus_macaque');
  mac.difficulty = d0;
  ok('a macaque called deadly or easy to catch is the same danger up close', near(t0, tD) && near(t0, tE), J([t0, tD, tE]));

  // size does, by the cube root, against the carry load in the data
  const c0 = mac.calories;
  mac.calories = c0 * 8; const t8 = threat('rhesus_macaque');
  mac.calories = c0;
  ok('eight times the body is twice the reach (cube root)', near(t8, 2 * t0), J([t0, t8]));
  const carry = Game.data.characterGen.workFood.carry, kg0 = carry.kg;
  carry.kg = kg0 * 8; const tL = threat('rhesus_macaque');
  carry.kg = kg0;
  ok('measured against one person\'s carry load (workFood.carry): a load eight times heavier halves it', near(tL, t0 / 2), J([t0, tL]));
  const cfg = Game.data.characterGen.workFood.huntWound;
  const want = cfg.defense.bite * Math.cbrt(c0 / (kg0 * carry.kcalPerKg)) * cfg.threatBy.cornered;
  ok('the macaque\'s threat is its bite x its size x cornered, nothing else', near(t0, want), J([t0, want]));
  ok('size orders the apex: buffalo over lion over bengal tiger over wolf', threat('african_buffalo') > threat('lion') && threat('lion') > threat('bengal_tiger') && threat('bengal_tiger') > threat('gray_wolf'), J(['african_buffalo', 'lion', 'bengal_tiger', 'gray_wolf'].map(threat)));
  ok('a small venomless biter is less than a big one: honey badger under jaguar', threat('honey_badger') < threat('jaguar'), J([threat('honey_badger'), threat('jaguar')]));

  // venom, not size: a snake too small to carry home still bites as a whole one
  for (const id of ['cottonmouth', 'gila_monster', 'timber_rattlesnake']) {
    const an = def(id), w = cfg.defense[Game.closeDefenseOf(id)] * cfg.threatBy.cornered;
    ok(id + ' (venom: ' + an.venom + ') carries its venom up close: bite x cornered, whatever its size', near(threat(id), w), J([threat(id), w]));
  }
  const cm = def('cottonmouth'), cm0 = cm.calories;
  cm.calories = 400000; const cmBig = threat('cottonmouth'); cm.calories = cm0;
  ok('a venomous body does not scale its danger', near(cmBig, threat('cottonmouth')), J([cmBig, threat('cottonmouth')]));
  const vn0 = cm.venom; delete cm.venom; const cmDry = threat('cottonmouth'); cm.venom = vn0;
  ok('the same 0-kcal snake without venom in its data brings nothing up close', cmDry === 0, J(cmDry));

  // the real trip home: a medium hunter alone, a macaque kill, then a lion
  const hav = Game.havenNodeXY(); Game.map.px = hav.x; Game.map.py = hav.y;
  v.health = v.health || {}; v.needs = v.needs || {};
  const H = (v.roster || []).filter(id => id !== Game.villagerId)[0];
  const hurts = []; const hv0 = Game.hurtVillager; Game.hurtVillager = function (vid, dmg, cause) { if (cause === 'hunting') hurts.push([vid, dmg]); return hv0.apply(this, arguments); };
  const vc0 = Game.villagerCompetence; Game.villagerCompetence = (id, t) => (id === H && t === 'hunt') ? 1 : vc0.call(Game, id, t);
  const p = Game.vpOf(H); if (p) p.personality = Object.assign({}, p.personality, { temperament: 'steady' });
  let scene = null;
  Game.takeGameNear = function (vid, x, y, role) { return { kcal: 400, what: scene, at: { x, y }, takes: 1, ids: [scene], faced: [scene], gear: 0, fit: 1, unfit: [], role, mate: null }; };
  const spot = { x: hav.x + 2, y: hav.y };
  const hunt = id => {
    scene = id; hurts.length = 0; v.health[H] = 100; v.needs[H] = { hunger: 20, fear: 10, social: 40, energy: 90 };
    Game.npcSetNode(H, spot.x, spot.y);
    v.away = v.away || {};
    v.away[H] = { purpose: 'forage', role: 'hunt', nx: spot.x, ny: spot.y, sinceDay: s.day, sincePart: Game.dayPart - 4, duration: 4 };
    Game.npcNodeTravel();
    return { home: !v.away[H], wound: hurts.filter(h => h[0] === H).reduce((t, h) => t + h[1], 0) };
  };
  const rm = hunt('rhesus_macaque');
  ok('an ordinary hunter (competence 1, unarmed) alone brings a macaque home unhurt', rm.home && rm.wound === 0, J(rm));
  const rc = hunt('cottonmouth');
  ok('the same hunter alone at a cottonmouth kill is bitten', rc.home && rc.wound > 0, J(rc));
  const rl = hunt('lion');
  ok('the same hunter alone at a lion kill is wounded', rl.home && rl.wound > 0, J(rl));
  Game.villagerCompetence = vc0;

  process.stdout.write('\n' + pass + ' passed, ' + fail + ' failed\n');
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
