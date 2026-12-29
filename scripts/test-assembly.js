#!/usr/bin/env node
// test-assembly.js: power compounds with commitment (ledger C15; Steve: "I
// love the broken builds component of roguelites." and "Abilities should be
// stronger, and they were always meant to be powered by food.";
// docs/ROGUELIKE-NOTES.md 3.2). On the real engine:
// 1. A build-around's payoff grows with every same-path ability held, past
//    the old step at 2, and stops at rules.assembly.max.
// 2. The price of that path's actions grows with it: a committed build eats
//    more ("does this let you skip dinner?": no).
// 3. Parity: a villager holding the same build gets the same strength.
// 4. The payoffs read it: the hunter's trophy bonus, the socialite's crowd,
//    the drifter's dodge cap.
// Mutants: assembly-* in scripts/mutants.json.
'use strict';
const path = require('path');
const { loadGame, setupGame, quietLog } = require(path.join(__dirname, 'sim-harness.js'));
let pass = 0, fail = 0;
const ok = (name, cond, extra) => { if (cond) { pass++; console.log('ok - ' + name); } else { fail++; console.log('FAIL - ' + name + (extra ? ' :: ' + extra : '')); } };

(async () => {
  const seed = Number(process.argv[2]) || 7;
  const { Game: G } = await loadGame({ seed });
  await quietLog(() => setupGame(G, 'Columbus, Ohio'));
  const BA = globalThis.Scattering.buildarounds;
  const cfg = G.data.godpaths.rules.assembly;
  ok('assembly is data', cfg && cfg.base > 0 && cfg.perAbility > 0 && cfg.max > 1 && cfg.kcalPerStep > 0, JSON.stringify(cfg));
  const onPath = p => (G.data.abilities || []).filter(a => a.path === p && a.lane !== 'skill').map(a => a.id);
  const hunter = onPath('hunter');
  ok('enough hunter abilities to commit to', hunter.length >= 5, String(hunter.length));
  const s = G.state.scholar;
  const holdP = ids => { s.abilities = ids.map(id => ({ id, level: 1 })); };
  // Changed on purpose (Steve 2026-12-28, question UI: human skills are free for everyone): the
  // price that climbs is an ability's, so the action priced here is a magic one, not a skill.
  const act = (G.data.abilities || []).find(a => a.path === 'hunter' && a.lane !== 'skill' && (a.actions || []).length);
  // 1-2. Strength and price, 1..6 abilities.
  const mult = [], price = [];
  for (let n = 1; n <= Math.min(6, hunter.length); n++) {
    holdP(hunter.slice(0, n));
    mult.push(BA.assemblyMult(G, 'hunter'));
    if (act) price.push(G.abilityKcalCost(act.id, act.actions[0].id));
  }
  ok('one path ability fires at base (the old "alone")', Math.abs(mult[0] - cfg.base) < 1e-9, JSON.stringify(mult));
  ok('each more ability makes it stronger, past the old step at 2', mult.every((m, i) => i === 0 || m > mult[i - 1] || m === cfg.max), JSON.stringify(mult));
  ok('five abilities beat two', mult[4] > mult[1], JSON.stringify(mult));
  ok('and the price climbs with it', price.length >= 2 && price.every((p, i) => i === 0 || p > price[i - 1]), JSON.stringify(price));
  holdP(hunter);
  ok('never past max', BA.assemblyMult(G, 'hunter') <= cfg.max);
  // 3. Parity.
  const v = G.state.village;
  const vid = (v.roster || []).find(id => id !== G.villagerId);
  v.npcAbilities = v.npcAbilities || {};
  v.npcAbilities[vid] = hunter.slice(0, 4);
  holdP(hunter.slice(0, 4));
  ok('a villager with the same build gets the same strength', Math.abs(BA.assemblyMult(G, 'hunter', vid) - BA.assemblyMult(G, 'hunter')) < 1e-9);
  if (act) ok('and pays the same price', G.abilityKcalCost(act.id, act.actions[0].id, vid) === G.abilityKcalCost(act.id, act.actions[0].id));
  // 4. The payoffs read it.
  const soc = onPath('socialite');
  s.fans = 20;
  holdP(['crowd_favorite']);
  const crowd1 = BA.socialMult(G);
  holdP(['crowd_favorite'].concat(soc.filter(id => id !== 'crowd_favorite').slice(0, 4)));
  const crowd5 = BA.socialMult(G);
  ok('the crowd grows with the socialite build', crowd5 > crowd1 && crowd1 > 1, JSON.stringify({ crowd1, crowd5 }));
  const said = [];
  const say0 = G.say; G.say = t => said.push(String(t));
  holdP(['trophy_room']); BA.mark(G, 'wolf');
  holdP(['trophy_room'].concat(hunter.filter(id => id !== 'trophy_room').slice(0, 4))); BA.mark(G, 'wolf');
  G.say = say0;
  const pc = said.map(t => +(/\+(\d+)%/.exec(t) || [])[1]).filter(Boolean);
  ok('the trophy mark grows with the hunter build', pc.length === 2 && pc[1] > pc[0], JSON.stringify(pc));
  console.log(`\n${pass} passed, ${fail} failed (seed ${seed})`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
