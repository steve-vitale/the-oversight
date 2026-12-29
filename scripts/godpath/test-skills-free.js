#!/usr/bin/env node
// test-skills-free.js — a human skill is free for everyone (Steve 2026-12-28,
// question UI, "What does a human skill cost?": "Free for everyone. Only
// abilities eat."). On the real engine (foodPower.js, abilityActions.js,
// game.js activateAbility / metabolicDaily, abilities.json):
//   the bearer's haymaker and Dead Aim shot in a fight take no food, and a
//   bearer under 500 kcal is not refused them; Field Medicine heals hungry and
//   costs nothing; a held skill adds nothing to the day's price
//   (metabolicDaily); no skill-lane entry carries a kcal in its data;
//   an ability still eats (rage's 60 kcal) and is still refused under 500;
//   a villager's skill is free too (useKcalFor), their ability is not.
//   node scripts/godpath/test-skills-free.js
//   node scripts/godpath/test-skills-free.js --control   # skills priced as abilities again: must fail
'use strict';
const K = require('./lib');
const CONTROL = process.argv.includes('--control');

(async () => {
  const T = K.reporter('skills-free' + (CONTROL ? ' (control)' : ''));
  const abilities = K.readJSON('src/data/abilities.json');
  const Game = await K.load({ seed: 2812, narration: true });
  K.newRun(Game);
  if (CONTROL) {
    // The old rule: a skill is priced like any gift (tier table) and refused hungry.
    Game.isSkillLane = () => false;
    const k0 = Game.abilityKcalCost;
    Game.abilityKcalCost = function (id, act, who) { const ab = (this.data.abilities || []).find(a => a.id === id); return ab && ab.lane === 'skill' ? 40 : k0.call(this, id, act, who); };
  }
  const s = Game.state.scholar;

  const carry = abilities.filter(a => a.lane === 'skill' && (((a.metabolic || {}).daily) || ((a.legacyCost || {}).kcal) || a.useKcal || (a.actions || []).some(x => x.cost && x.cost.kcal)));
  T.ok('no human skill carries a food price in its data', carry.length === 0, carry.map(a => a.id).join(','));

  for (const id of ['haymaker', 'dead_aim', 'field_medicine']) K.giveAbility(Game, id, { level: 1 });
  K.openSlots(Game, 2);
  K.giveAbility(Game, 'rage');
  T.ok('a held skill adds nothing to the day\'s price', Game.metabolicDaily() === ((abilities.find(a => a.id === 'rage').metabolic || {}).daily || 0), Game.metabolicDaily());

  // ---- in a fight, hungry ----
  K.fight(Game, 'hushwolf', { hp: 200, mx: 3, my: 4 });
  s.kcal = 300;
  const p = Game.tbFighter('p'); if (p) p.acted = false;
  T.ok('the card offers it hungry (no "eat first")', (Game._actionAvailable('haymaker', (Game.abilityDef('haymaker').actions || [])[0]) || {}).ok !== false);
  let k0 = s.kcal;
  const r1 = Game.useAbility('haymaker', 'throw_haymaker');
  T.ok('a hungry bearer (300 kcal) throws a haymaker', r1 !== false);
  T.ok('the haymaker took no food', s.kcal === k0, { before: k0, after: s.kcal });
  for (let g = 0; g < 20 && Game.tbfight && !Game.tbfight.over && !Game.tbIsPlayerTurn(); g++) Game.tbAdvance();
  if (p) p.acted = false;
  k0 = s.kcal;
  const r2 = Game.useAbility('dead_aim', 'dead_aim_shot');
  T.ok('Dead Aim\'s shot is taken hungry and takes no food', r2 !== false && s.kcal === k0, { r: r2, before: k0, after: s.kcal });
  if (p) p.acted = false;
  const said = K.captureSays(Game);
  const r3 = Game.useAbility('rage', 'unleash_rage');
  said.restore();
  T.ok('an ability is still refused under 500 kcal', r3 === false && said.some(l => /eat first|Running on empty/i.test(l)), said.slice(-2).join(' | '));
  s.kcal = 2000; if (p) p.acted = false;
  k0 = s.kcal;
  const r4 = Game.useAbility('rage', 'unleash_rage');
  T.ok('an ability still eats (rage)', r4 !== false && s.kcal < k0, { before: k0, after: s.kcal });
  try { Game.tbEnd('fled'); } catch (e) { console.warn('[test] end fight', e.message); }

  // ---- Field Medicine, hungry ----
  s.kcal = 300; s.health = 50;
  Game.dayPart = 1; s.fieldMedDayPart = null;
  k0 = s.kcal;
  const h0 = s.health;
  const r5 = Game.activateAbility('field_medicine');
  T.ok('Field Medicine heals a hungry bearer', r5 !== false && s.health > h0, { r: r5, before: h0, after: s.health });
  T.ok('Field Medicine took no food', s.kcal === k0, { before: k0, after: s.kcal });

  // ---- a villager ----
  const v = (Game.state.village.roster || [])[0] || Object.keys(Game.state.village.npcNeeds || {})[0];
  const vid = (v && (v.id || v)) || 'v0';
  T.ok('a villager\'s skill is free (useKcalFor)', Game.useKcalFor(vid, 'haymaker', 'throw_haymaker') === 0);
  T.ok('the bearer\'s skill is the same price (useKcalFor)', Game.useKcalFor('p', 'haymaker', 'throw_haymaker') === 0);
  T.ok('an ability is priced for both', Game.useKcalFor('p', 'rage', 'unleash_rage') > 0);
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
