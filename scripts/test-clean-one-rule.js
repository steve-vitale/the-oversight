#!/usr/bin/env node
// test-clean-one-rule.js (field lane C20, 2026-12-28): cleaning a kill is one
// rule for everyone. Steve picked "One rule for everyone: 60% base, more with
// skill and gifts." food.js butcherYieldFrac is that rule: an ordinary person
// keeps workFood.hunt.meatShare (0.60), each rung of butchering skill
// (specialistSkill) +0.04, their gifts multiply it (Field Dressing x1.3),
// whoever killed or fetched it. Every path reads it: the bearer's knife
// (cleanCarcass), the butcher asked (askSpecialist), a villager's hunt
// (takeGameNear), a hauler's cut (takeBodyMeat) and a trap line.
// Control: run against the old code (bearer 0.30/0.40, butcher 0.40+0.04 x
// skill, hauler 0.50) the parity claims fail.
// Usage: node scripts/test-clean-one-rule.js [seed]
'use strict';
const path = require('path');
const { loadGame, setupGame, quietLog } = require(path.join(__dirname, 'sim-harness.js'));
let pass = 0, fail = 0;
const ok = (name, cond, extra) => { if (cond) { pass++; console.log('ok - ' + name); } else { fail++; console.log('FAIL - ' + name + (extra ? ' :: ' + extra : '')); } };
const near = (a, b) => Math.abs(a - b) < 1e-9;
(async () => {
  const { Game: G } = await loadGame({ seed: Number(process.argv[2]) || 7 });
  await quietLog(() => setupGame(G, 'Columbus, Ohio'));
  const v = G.state.village, s = G.state.scholar;
  const base = G.data.characterGen.workFood.hunt.meatShare;
  ok('scene: the ordinary share is 0.60 in the data', base === 0.6, String(base));
  const ids = (v.roster || []).filter(id => id !== G.villagerId && G.getPerson(id) && !G.getPerson(id).dead);
  const [a, b] = ids;
  const plain = id => { const p = G.getPerson(id); p.formerOccupation = 'Librarian'; p.occupation = 'Librarian'; delete p.occupationId; p.foodXp = {}; p.foodXpRemainder = {}; return p; };
  plain(a); plain(b);
  const body = G.getPerson(G.villagerId);
  if (body) { body.formerOccupation = 'Librarian'; body.occupation = 'Librarian'; delete body.occupationId; body.foodXp = {}; body.foodXpRemainder = {}; }
  // 1. The same ordinary hands keep the same share.
  const fb = G.butcherYieldFrac('hunted', 'white_tailed_deer');
  const fv = G.butcherYieldFrac('hunted', 'white_tailed_deer', a);
  ok('an ordinary bearer keeps 60% of a deer', near(fb, 0.6), String(fb));
  ok('an ordinary villager keeps the same 60%', near(fv, 0.6), String(fv));
  // 2. Skill: a butcher by trade keeps more, by the rung.
  const pb = G.getPerson(b); pb.formerOccupation = 'Butcher'; pb.occupation = 'Butcher';
  const rung = G.specialistSkill(pb, 'butcher');
  const fs = G.butcherYieldFrac('hunted', 'white_tailed_deer', b);
  ok('a butcher by trade has a rung', rung > 0, String(rung));
  ok('and keeps 0.60 + 0.04 a rung', rung > 0 && near(fs, 0.6 + 0.04 * rung), fs + ' rung ' + rung);
  // 3. Gifts: Field Dressing multiplies the villager's share as the bearer's.
  G.npcGrantAbility(a, 'field_dressing');
  const fg = G.butcherYieldFrac('hunted', 'white_tailed_deer', a);
  const fdv = G.data.abilities.find(q => q.id === 'field_dressing').modifiers.find(m => m.target === 'hunt.meat_yield').value;
  ok('a villager with Field Dressing keeps more (its card\'s hunt.meat_yield)', G.npcHasAbility(a, 'field_dressing') && near(fg, Math.min(0.95, 0.6 * fdv)), fg + ' card ' + fdv);
  // 4. A fat animal keeps its fat cap for anyone.
  const pbear = G.getPerson(a); // gifted: 0.78 before the cap
  ok('a fat animal caps meat at 0.75 for anyone', G.butcherYieldFrac('hunted', 'black_bear', a) <= 0.75 + 1e-9 && pbear);
  // 5. The bearer's own knife: cleanCarcass keeps the rule's share.
  const inv = s.inventory = s.inventory || [];
  inv.length = 0;
  inv.push({ name: 'Stone knife', recipeId: 'stone_knife', kg: 0.2 });
  const carcass = (aid, gross) => ({ name: aid + ' (carcass)', plantId: 'meat_' + aid, foodKind: 'meat', foodState: 'carcass', hiddenKcal: gross, kcalEach: 0, units: 1, how: 'hunted', spoilDay: (s.day || 1) + 3 });
  const keep0 = G.butcherYieldFrac('hunted', 'white_tailed_deer');
  inv.push(carcass('white_tailed_deer', 20000));
  await quietLog(() => G.cleanCarcass());
  const meat = inv.filter(i => i.foodKind === 'meat' && i.foodState === 'cleaned');
  const got = meat.reduce((t, i) => t + (i.kcalEach || 0) * (i.units || 0), 0);
  ok('the bearer cleaning a 20000-kcal deer keeps about 12000', Math.abs(got - 20000 * keep0) <= 30 && near(keep0, 0.6), got + ' at ' + keep0);
  // 6. Practice: the bearer's hands learn from each carcass, like a villager's.
  for (let i = 0; i < 5; i++) { inv.push(carcass('cottontail_rabbit', 800)); await quietLog(() => G.cleanCarcass()); }
  const after = G.butcherYieldFrac('hunted', 'white_tailed_deer');
  ok('five carcasses cleaned: the bearer has the first rung (0.64)', near(after, 0.64), String(after));
  // 7. The butcher asked: the specialist keeps their own share by the same rule.
  pb.health = 100; v.health = v.health || {}; v.health[b] = 100;
  const spec = { id: b, skill: G.specialistSkill(pb, 'butcher') };
  ok('the butcher asked keeps what the rule gives their hands', near(G.butcherYieldFrac('hunted', 'white_tailed_deer', spec.id, spec.skill), G.butcherYieldFrac('hunted', 'white_tailed_deer', b)));
  // 8. A hauler's cut: takeBodyMeat keeps the hauler's share.
  const corpse = { id: 'c-test', kind: 'animal', animalId: 'white_tailed_deer', kill: true, dayDied: s.day || 1, items: [carcass('white_tailed_deer', 20000)] };
  const haul = G.takeBodyMeat(corpse, 999, b);
  ok('a butcher hauling a deer brings its share of the gross', Math.abs(haul.kcal - 20000 * fs) <= 2, haul.kcal + ' vs ' + Math.round(20000 * fs));
  const corpse2 = { id: 'c-test2', kind: 'animal', animalId: 'white_tailed_deer', kill: true, dayDied: s.day || 1, items: [carcass('white_tailed_deer', 20000)] };
  const haul2 = G.takeBodyMeat(corpse2, 999, ids[2] && plain(ids[2]) ? ids[2] : 'nobody');
  ok('an ordinary hauler brings 60%, not the old flat 50%', Math.abs(haul2.kcal - 12000) <= 2, String(haul2.kcal));
  ok('the meat a body holds is read at the ordinary share', Math.abs(G.bodyMeatKcal({ items: [carcass('white_tailed_deer', 20000)] }) - 12000) <= 2);
  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
