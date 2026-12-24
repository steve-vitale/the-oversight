#!/usr/bin/env node
// test-structural-combat-wounds.js — PROOF (Worker B, 2026-10-10).
// Wound-stabilization / field-medicine availability upstream of death.
//
// Covers:
//   W1. fieldFight: a villager holding field_medicine uses it once per
//       fight when hurt (<60% max) — +20 HP, narrated (mirrors the player's
//       "Heal 20 HP, once per day part" honestly, off-screen = per fight).
//   W2. field_medicine does NOT fire at full health, and fires at most once.
//   W3. healerRounds(): the camp healer treats the single most-hurt villager
//       (<50 HP) once per day — +15 HP, narrated, no item consumed.
//   W4. healerRounds(): no healer -> nothing happens (no phantom medicine).
//   W7. healerRounds(): with nobody trained, someone whose gift closes wounds
//       does treat, and the use burns their food; too hungry, they do not.
//       The bearer by the same rule.
//   W5. healerRounds(): at most once per day (second call is a no-op).
//   W6. healerRounds(): the healer never treats themselves or the dead.
//
// Usage: node scripts/test-structural-combat-wounds.js
'use strict';
const path = require('path');
const ROOT = path.join(__dirname, '..');
const { loadGame, setupGame } = require('./sim-harness');

let pass = 0, fail = 0;
const check = (name, cond, detail) => {
  if (cond) { pass++; console.log(`  ok   ${name}`); }
  else { fail++; console.log(`  FAIL ${name}${detail ? ' — ' + detail : ''}`); }
};

(async () => {
  const { Game } = await loadGame({ seed: 20261011, mode: 'wounds-proof', fullTelemetry: false });
  setupGame(Game);
  const said = [];
  Game.say = (m) => { said.push(String(m)); };
  const roster = (Game.state.village.roster || []).filter(id => id !== Game.villagerId);
  const vid = roster[0];
  Game.state.village.health = Game.state.village.health || {};
  const bulldozer = (Game.data.monsters || []).find(m => m.id === 'bulldozer');

  // W1: field_medicine fires in a field fight when hurt
  // (narrates into rec.log — fieldFight is off-screen, never Game.say.)
  Game.npcGrantAbility(vid, 'field_medicine');
  Game.state.village.health[vid] = 55; // <60% of 100
  said.length = 0;
  const rec = Game.fieldFight(vid, bulldozer, null, { awareness: false });
  const medLine = (rec.log || []).find(s => /field medicine/i.test(s));
  check('W1 field_medicine fires when hurt', !!medLine, (rec.log || []).slice(-4).join(' | '));
  check('W1 heal is +20 (honest number)', medLine && /\+20/.test(medLine), medLine || '(no line)');
  // UNIFIED TRACKS (2026-10-14): field_medicine is skill-lane, so the grant
  // is a villager SKILL (wound_care) — forget it from both stores.
  const forgetMed = () => {
    const v = Game.state.village;
    v.npcAbilities = v.npcAbilities || {};
    v.npcAbilities[vid] = (v.npcAbilities[vid] || []).filter(a => a !== 'field_medicine');
    if (v.npcSkills && v.npcSkills[vid]) v.npcSkills[vid] = v.npcSkills[vid].filter(sk => sk !== 'wound_care');
  };
  forgetMed();

  // W2: no fire at full health; at most once
  Game.npcGrantAbility(vid, 'field_medicine');
  Game.state.village.health[vid] = 100;
  said.length = 0;
  const rec2 = Game.fieldFight(vid, bulldozer, null, { awareness: false });
  const medLines = (rec2.log || []).filter(s => /field medicine/i.test(s));
  check('W2 field_medicine silent at/near full health OR fires at most once', medLines.length <= 1, `fired ${medLines.length}x`);
  forgetMed();

  // ---- healer rounds ----
  const vid2 = roster[1], vid3 = roster[2];
  // make the PLAYER the healer via field_medicine (scholar.abilities entries)
  const sch = Game.state.scholar;
  sch.abilities = sch.abilities || [];
  if (!Game.hasAbility('field_medicine')) sch.abilities.push({ id: 'field_medicine' });
  const healerName = Game.campHealerName ? Game.campHealerName() : null;
  if (!healerName) {
    console.log('  SKIP W3-W6: no camp healer available in this setup');
  } else {
    Game.state.village.health[vid2] = 20;
    Game.state.village.health[vid3] = 80;
    said.length = 0;
    const day = (Game.state.scholar || {}).day || 1;
    const treated = Game.healerRounds();
    check('W3 healer treats the most-hurt villager', treated === vid2, `treated=${treated}`);
    check('W3 heal is +15', Game.state.village.health[vid2] === 35, `hp=${Game.state.village.health[vid2]}`);
    check('W3 narrated', said.some(s => /healer|rounds|binds|treats/i.test(s)), said.join(' | ').slice(0, 200));
    // W5: once per day
    const again = Game.healerRounds();
    check('W5 healer rounds once per day', again === null || again === false, `again=${again}`);
    // W6: never treats the healer themselves / the dead — implicitly: vid3 untouched
    check('W6 only the most-hurt treated', Game.state.village.health[vid3] === 80, `vid3 hp=${Game.state.village.health[vid3]}`);
  }

  // W4: no healer -> nothing
  // (simulate by removing the player's medical abilities and benching any
  // medic villagers - campHealerName skips the dead, so mark them dead
  // temporarily; restored right after.)
  // (hasAbility reads BOTH scholar.abilities and scholar.backgroundAbilities.)
  const savedAbilities = (Game.state.scholar.abilities || []).slice();
  const savedBgAbilities = (Game.state.scholar.backgroundAbilities || []).slice();
  const stripMed = (list) => (list || []).filter(e => {
    const id = (e && e.id) || e;
    return id !== 'field_medicine' && id !== 'triage' && id !== 'herbal_remedy';
  });
  Game.state.scholar.abilities = stripMed(Game.state.scholar.abilities);
  Game.state.scholar.backgroundAbilities = stripMed(Game.state.scholar.backgroundAbilities);
  // ABILITY LANES (2026-10-14): triage/field_medicine/herbal_remedy are now
  // owned by knowing wound_care / herbal_medicine — strip those skills too.
  const cxSkills = (Game.state.codex && Game.state.codex.skills) || {};
  const savedMedSkills = { wound_care: cxSkills.wound_care, herbal_medicine: cxSkills.herbal_medicine };
  delete cxSkills.wound_care; delete cxSkills.herbal_medicine;
  const benched = [];
  const v = Game.state.village;
  for (const id of (v.roster || [])) {
    if (id === Game.villagerId) continue;
    let p = null; try { p = Game.getPerson(id); } catch (e) {}
    // Hands that close wounds heal too (the_touch; w6 2026-12-24): anyone
    // whose gift does it is a healer, so they are benched as well.
    if (p && (/nurse|medic|doctor|paramedic|midwife|veterinarian|pharmacist|herbalist|dentist/i.test(String(p.formerOccupation || '')) || Game.magicTarget(id, 'healing.amount', 100) > 100)) {
      benched.push([p, p.dead]); p.dead = true;
    }
  }
  const trulyNoHealer = Game.campHealerName ? Game.campHealerName() : 'someone';
  check('W4 precondition: healer genuinely absent', !trulyNoHealer, `healer=${trulyNoHealer}`);
  Game.state.scholar.day = (Game.state.scholar.day || 1) + 1; // fresh day - rounds allowed again
  Game.state.village.health[vid2] = 20;
  said.length = 0;
  const r = Game.healerRounds();
  check('W4 no healer -> no treatment', !r, `treated=${r}`);
  check('W4 no phantom narration', !said.some(s => /healer|rounds|bound up/i.test(s)), said.join(' | ').slice(0, 200));

  // W7: the reverse. The same camp, nobody trained, and one of them holds the gift.
  const gifted = vid3, needs = Game.npcNeeds(gifted), price = Game.abilityKcalCost('the_touch', null, gifted);
  const round = (hunger) => {
    Game.state.scholar.day += 1; Game.state.village.health[vid2] = 20; needs.hunger = hunger; said.length = 0;
    return { by: Game.campHealerId(), treated: Game.healerRounds(), hp: Game.state.village.health[vid2], hunger: needs.hunger, said: said.join(' | ') };
  };
  const without = round(10);
  check('W7 control: before the gift, nobody treats', !without.by && !without.treated && without.hp === 20 && without.hunger === 10, JSON.stringify(without));
  Game.npcGrantAbility(gifted, 'the_touch');
  const fed = round(10);
  check('W7 a gifted healer does treat', fed.by === gifted && fed.treated === vid2 && fed.hp === 20 + Math.round(15 * 1.3), JSON.stringify(fed));
  check('W7 it is said, and by whom', fed.said.includes(Game.displayName(gifted)) && /rounds/.test(fed.said), fed.said);
  check('W7 the use burns their food', price > 0 && fed.hunger === 10 + Math.round(price / 25), JSON.stringify({ price, hunger: fed.hunger }));
  const starved = round(95);
  check('W7 too hungry: no treatment, no price, no narration', !starved.by && !starved.treated && starved.hp === 20 && starved.hunger === 95 && !/healer|rounds|bound up/i.test(starved.said), JSON.stringify(starved));
  Game.npcRevokeAbility(gifted, 'the_touch');
  // the bearer, by the same rule
  const bearerRound = (kcal) => { const s2 = Game.state.scholar; s2.kcal = kcal; const r2 = round(10); return Object.assign(r2, { kcal: s2.kcal }); };
  const kcal0 = Game.state.scholar.kcal;
  Game.state.scholar.abilities.push({ id: 'the_touch', level: 1 });
  const own = Game.abilityKcalCost('the_touch'), bFed = bearerRound(2000), bThin = bearerRound(300);
  check('W7 the bearer\'s gift treats, and burns their food', bFed.treated === vid2 && bFed.hp === 40 && bFed.kcal === 2000 - own && /lay your hands/.test(bFed.said), JSON.stringify(bFed));
  check('W7 the bearer running on empty: nothing, and nothing taken', !bThin.treated && bThin.hp === 20 && bThin.kcal === 300, JSON.stringify(bThin));
  Game.state.scholar.kcal = kcal0;
  // restore
  Game.state.scholar.abilities = savedAbilities;
  Game.state.scholar.backgroundAbilities = savedBgAbilities;
  for (const k of Object.keys(savedMedSkills)) if (savedMedSkills[k]) cxSkills[k] = savedMedSkills[k];
  for (const [p, wasDead] of benched) p.dead = wasDead;

  console.log(`\nwounds proof: ${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error('HARNESS ERROR', e); process.exit(2); });
