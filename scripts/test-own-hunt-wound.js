#!/usr/bin/env node
// test-own-hunt-wound.js (w9 2026-12-26, the lead's order from w15's fault
// list): a hunt someone chose for themselves never wounded them, whatever they
// met; only a hunt you asked for could (game.js askedHuntHome). Now a hunt of
// their own that goes wrong hurts through the real path (huntWoundHome ->
// hurtVillager -> wornDamage), on the trip home (npcNodeTravel):
//   1. a chosen hunt that closed with an animal that turns on its hunter:
//      the hunter comes home hurt, by the huntDutyWound rule, and Haven hears it;
//   2. the same hunt of small game: unhurt;
//   3. a worn Phase Shawl turns the wound: no health lost, and no words of a
//      wound that never landed;
//   4. an asked hunt still hurts as it did.
// The catch itself (foodStore.js takeGameNear) is set for the scene, so the
// hunter met exactly the animal named; everything after it is the game's own.
// Prepared scenes on non-goal seed 64065. Usage: node scripts/test-own-hunt-wound.js
'use strict';
const path = require('path');
const K = require(path.join(__dirname, 'godpath', 'lib.js'));

let pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; process.stdout.write('ok - ' + name + '\n'); }
  else { fail++; process.stdout.write('FAIL - ' + name + (extra ? ' :: ' + extra : '') + '\n'); }
}
const J = (o) => JSON.stringify(o);

(async () => {
  const Game = await K.load({ seed: 64065 });
  K.newRun(Game);
  const v = Game.state.village, s = Game.state.scholar;
  const hav = Game.havenNodeXY();
  Game.map.px = hav.x; Game.map.py = hav.y;
  const animals = Game.data.animals || [];
  const fierce = animals.find(a => Game.turnsOnHunter(a));
  const small = animals.find(a => !Game.turnsOnHunter(a) && (a.calories || 0) > 0 && (a.calories || 0) < 2000);
  ok('scene: an animal that turns on its hunter, and small game', !!fierce && !!small, J([fierce && fierce.id, small && small.id]));
  const ids = (v.roster || []).filter(id => id !== Game.villagerId);
  let said = []; const say0 = Game.say; Game.say = function (t) { said.push(String(t)); return say0.apply(this, arguments); };
  const hurts = []; const hv0 = Game.hurtVillager; Game.hurtVillager = function (vid, dmg, cause) { hurts.push([vid, dmg, cause]); return hv0.apply(this, arguments); };
  let catchFor = null;
  Game.takeGameNear = function (vid, x, y, role) {
    const a = catchFor;
    return { kcal: 400, what: a.name, at: { x, y }, takes: 1, ids: [a.id], faced: [a.id], gear: 0, fit: 1, unfit: [], role };
  };
  const spot = { x: hav.x + 2, y: hav.y };
  const hunt = (vid, animal, asked) => {
    catchFor = animal; said = []; hurts.length = 0;
    v.health[vid] = 100;
    Game.npcSetNode(vid, spot.x, spot.y);
    v.away = v.away || {};
    v.away[vid] = { purpose: 'forage', role: 'hunt', nx: spot.x, ny: spot.y, sinceDay: s.day, sincePart: Game.dayPart - 4, duration: 4 };
    if (asked) v.away[vid].askedHunt = true;
    Game.npcNodeTravel();
    return { home: !v.away[vid], hp: v.health[vid], hurts: hurts.filter(h => h[0] === vid), said: said.slice() };
  };
  v.health = v.health || {};
  const temp = (id) => ((((Game.vpOf(id) || {}).personality) || {}).temperament) || 'steady';
  const expect = (id, a) => { const h = v.health[id]; v.health[id] = 100; try { return Game.huntDutyWound({ faced: a.id, kcal: 1, gear: 0, vid: id, trailed: false }, Game.villagerCompetence(id, 'hunt'), temp(id)); } finally { if (h === undefined) delete v.health[id]; else v.health[id] = h; } }; // the moment as the trip meets it (alone, tired), at full health
  // the least able hunters: the ones the rule would hurt most
  const byRisk = ids.slice().sort((a, b) => expect(b, fierce) - expect(a, fierce));
  const H = byRisk[0], H3 = byRisk[1], H2 = byRisk[2];

  // 1. A chosen hunt of a fierce animal.
  const want = expect(H, fierce);
  ok('scene: the rule would wound this hunter', want > 0, J(want));
  const r1 = hunt(H, fierce, false);
  ok('a hunt of their own: home', r1.home, J(r1));
  ok('a hunt of their own that went wrong hurts them, through hurtVillager', r1.hurts.some(h => h[2] === 'hunting' && h[1] === want), J(r1.hurts));
  ok('a hunt of their own: health lost by the rule', r1.hp === 100 - want, J([r1.hp, want]));
  ok('a hunt of their own: Haven hears it', r1.said.some(t => t.includes('got hurt on the hunt (-' + want + ' health)')), J(r1.said));

  // 2. Small game: unhurt.
  const r2 = hunt(H2, small, false);
  ok('small game: unhurt', r2.hp === 100 && !r2.hurts.some(h => h[2] === 'hunting'), J(r2));

  // 3. A worn Phase Shawl turns it.
  const shawl = (Game.data.items || []).find(i => i.id === 'phase_shawl');
  const p3 = Game.vpOf(H3);
  ok('scene: the shawl exists, and the rule would wound this hunter without it', !!shawl && !!p3 && expect(H3, fierce) > 0, J(expect(H3, fierce)));
  p3.equipped = Object.assign({}, p3.equipped || {}, { acc1: 'phase_shawl' });
  const rnd0 = Math.random; Math.random = () => 0;
  const r3 = hunt(H3, fierce, false);
  Math.random = rnd0;
  ok('the shawl worn: the wound is offered to it', r3.hurts.some(h => h[2] === 'hunting'), J(r3.hurts));
  ok('the shawl worn: no health lost', r3.hp === 100, J(r3.hp));
  ok('the shawl worn: no words of a wound', !r3.said.some(t => t.includes('got hurt on the hunt')), J(r3.said));
  delete p3.equipped.acc1;

  // 4. An asked hunt still hurts.
  const r4 = hunt(H, fierce, true);
  ok('an asked hunt still hurts', r4.hurts.some(h => h[2] === 'hunting') && r4.hp === 100 - want, J(r4));

  process.stdout.write('\n' + pass + ' passed, ' + fail + ' failed\n');
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
