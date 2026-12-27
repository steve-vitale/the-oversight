#!/usr/bin/env node
// test-fallen-in-fight.js (w9 2026-12-26, the lead's call; ours under Steve's
// "If you don't know, it doesn't show"): one of Haven's who falls in a field
// fight beside the bearer, out on the land, leaves the roster a moment before
// the death is registered (game.js tbVillagerFalls). The death's own record
// must still be opened for them:
//   1. a real fight three squares out: the companion falls to a real blow
//      (tbDamage), off the roster, the body where they fell;
//   2. the bearer saw it: the bearer knows; Haven does not, at once;
//   3. those close to them are named to bury them (burial.js);
//   4. the bearer comes home with word: Haven hears, grieves once, and the
//      one close to them may now go and bury them;
//   5. the same fight at Haven itself: Haven knows at once (no walk).
// Prepared scenes on non-goal seed 64064. Usage: node scripts/test-fallen-in-fight.js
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
  const Game = await K.load({ seed: 64064 });
  K.newRun(Game);
  const v = Game.state.village;
  Game.state.systemArrived = true;
  const hav = Game.havenNodeXY();
  let grief = 0; const ve0 = Game.villageEvent; Game.villageEvent = function (k) { if (k === 'death') grief++; return ve0.apply(this, arguments); };
  const hk = (id) => Game.havenKnowsDeath ? Game.havenKnowsDeath(id) : true;
  const bk = (id) => Game.bearerKnowsDeath ? Game.bearerKnowsDeath(id) : true;
  const rec = (id) => (v.deathNews || {})[id] || null;
  const plan = (id) => ((v.burials || {})[id]) || null;
  const ids = (v.roster || []).filter(id => id !== Game.villagerId);
  v.groups = []; v.conflicts = []; v.bonds = {};
  for (const id of ids) { v.health = v.health || {}; v.health[id] = 100; Game.npcNeeds(id).hunger = 0; }
  // One companion who falls; the one close to them waits at Haven.
  const fightAt = (x, y, D, M) => {
    v.groups.push({ id: 'g_fight_' + D, members: [D, M] }, { id: 'g_fight2_' + D, members: [D, M] });
    Game.map.px = x; Game.map.py = y;
    Game.npcSetNode(D, x, y); Game.npcSetNode(M, hav.x, hav.y);
    const P = Game.partyState(); P.followers = [D]; P.party = [];
    Game.state.scholar.health = 100;
    // PREPARED: only the companion stands near the bearer (fighters join by
    // where they stand: within four cells).
    v.positions = v.positions || {};
    for (const id of v.roster || []) v.positions[id] = { mx: 8, my: 8 };
    v.positions[D] = { mx: 2, my: 5 };
    K.fight(Game, 'hummice', { party: true, hp: 400 });
    const f = Game.tbfight && Game.tbfight.fighters.find(o => o.kind === 'villager' && o.villagerId === D);
    return f;
  };
  const endFight = () => { try { for (const m of Game.tbfight.fighters.filter(x => x.kind === 'monster' && x.alive)) Game.tbDamage(m.key, 99999, 'debug', null, { quiet: true }); } catch (e) { console.log('end ' + e.message); } try { if (Game.tbfight && !Game.tbfight.over) Game.tbEnd('won'); } catch (e) { Game.tbfight = null; } };

  // 1. A real fight three squares out.
  // The one who mourns can reach three squares out (their own range).
  const M1 = ids.find(id => Game.npcMaxDist(id) >= 3);
  const [D1, D2, M2] = ids.filter(id => id !== M1);
  const out = { x: hav.x + 3, y: hav.y };
  const f1 = fightAt(out.x, out.y, D1, M1);
  ok('scene: the companion is in the fight', !!f1, J(Game.tbfight && Game.tbfight.fighters.map(o => [o.kind, o.villagerId])));
  const g0 = grief;
  if (f1) { f1.hp = 1; Game.tbDamage(f1.key, 99999, 'a blow', null, {}); }
  ok('they fall: off the roster', !(v.roster || []).includes(D1), J(v.roster));
  const c1 = (Game.corpses() || []).find(c => c.villagerId === D1);
  ok('the body lies where they fell', !!c1 && c1.node.x === out.x && c1.node.y === out.y, J(c1 && c1.node));
  endFight();

  // 2. Who knows.
  ok('the death is on record (death news)', !!rec(D1), J(rec(D1)));
  ok('the bearer saw it: the bearer knows', bk(D1), J(rec(D1)));
  ok('Haven does not know it at once', !hk(D1), J(rec(D1)));
  ok('no grief at Haven yet', grief === g0, J([g0, grief]));

  // 3. Who mourns.
  ok('the one close to them is named to bury them', !!plan(D1) && !!plan(D1).m[M1], J(plan(D1)));

  // 4. Home with word.
  Game.map.px = hav.x; Game.map.py = hav.y;
  Game.deathNewsTick();
  ok('home: Haven hears', hk(D1), J(rec(D1)));
  ok('home: grief, once', grief === g0 + 1, J([g0, grief]));
  const ready = (Game.burialReady ? Game.burialReady() : []).map(r => r.mid + '>' + r.plan.dead);
  ok('home: the one close to them may go and bury them', ready.indexOf(M1 + '>' + D1) >= 0, J(ready));

  // 5. The same fight at Haven: known at once, no walk.
  const f2 = fightAt(hav.x, hav.y, D2, M2);
  const g1 = grief;
  if (f2) { f2.hp = 1; Game.tbDamage(f2.key, 99999, 'a blow', null, {}); }
  endFight();
  ok('at Haven: they fall', !!f2 && !(v.roster || []).includes(D2), J(v.roster));
  ok('at Haven: Haven knows at once', hk(D2) && grief === g1 + 1, J([rec(D2), g1, grief]));
  ok('at Haven: no walk to bury them (buried at Haven the next morning)', !!plan(D2) && plan(D2).atHaven === true && (Game.burialReady ? Game.burialReady() : []).every(r => r.plan.dead !== D2), J(plan(D2)));

  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
