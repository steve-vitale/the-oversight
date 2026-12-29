// test-foodpower-20261014.js — Steve 2026-10-14: "Abilities should be stronger,
// and they were always meant to be powered by food."
// Proves (RED→GREEN):
// (a) every activatable ability has a kcal cost — data-declared wins, tier table fills gaps
// (b) useAbility deducts kcal and narrates the burn (no silent drains)
// (c) hunger gate: kcal < 500 refuses, deducts nothing, says "eat first"
// (d) overcharge: kcal >= 75% cap → abilityPowerMult 1.25; feasted takes max, never stacks
// (e) village tiers gate villager casts: starving=none, tight=only outmatched, abundant=bonus cast
// (f) ability buttons show kcal cost + overcharge before use
// Set EXCLUDE_FOOTPOWER=1 to simulate the pre-foodpower base (RED).
'use strict';
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');
function mulberry32(a) {
  return function () {
    a |= 0; a = a + 0x6D2B79F5 | 0;
    let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
const { execSync } = require('child_process');

let pass = 0, fail = 0;
function ok(cond, name, extra) {
  if (cond) { pass++; }
  else { fail++; console.log('  FAIL:', name, extra === undefined ? '' : extra); }
}

async function main() {
  Math.random = mulberry32(20261014);
  global.fetch = (f) => Promise.resolve({
    json: () => Promise.resolve(JSON.parse(fs.readFileSync(path.join(ROOT, f), 'utf8')))
  });
  let order = ([...require('fs').readFileSync(require('path').join(ROOT, 'index.html'), 'utf8').matchAll(/src\/js\/[^"']*?\.js/g)].map(m => m[0]).slice(0, 80).join('\n'))
    .toString().split('\n')
    .filter(s => s && !/app\.js|sprites\.js|tile-scenes\.js|move-anim\.js|drama\.js/.test(s));
  if (process.env.EXCLUDE_FOOTPOWER === '1') order = order.filter(s => !/foodPower/.test(s));
  global.window = global;
  for (const f of order) { try { eval(fs.readFileSync(path.join(ROOT, f), 'utf8')); } catch (e) { console.log('LOAD FAIL', f, e.message); process.exit(1); } }
  delete global.window;
  const Game = globalThis.Scattering.Game;
  const lines = [];
  Game.say = function (t) { lines.push(t); };
  Game.sysSay = function (t) { lines.push('[SYS]' + t); };
  Game.audioEvent = function () {};
  if (Game.drama === undefined) Game.drama = function () {};
  await Game.init();
  Game.genRoster('Columbus, Ohio');
  Game.newGame('Columbus, Ohio', null, Game.generatedRoster[0].id);
  const s = Game.state.scholar;
  const grant = (id) => { s.abilities.push({ id, name: id, desc: id, level: 1, xp: 0 }); };

  const FP = process.env.EXCLUDE_FOOTPOWER === '1';
  console.log(FP ? '(RED mode: foodPower.js excluded)' : '(GREEN mode)');

  // ---------- (a) costs ----------
  console.log('(a) ability kcal costs');
  ok(typeof Game.abilityKcalCost === 'function', 'abilityKcalCost exists');
  if (!FP) {
    ok(Game.abilityKcalCost('scream_cheese', 'scream') === 20, 'data-declared cost wins', Game.abilityKcalCost('scream_cheese', 'scream'));
    // Changed on purpose (Steve 2026-12-28, "Free for everyone. Only abilities
    // eat."): a human skill (game_sense) has no price; the tier default is
    // shown on an ability with no tier in the table (trophy_room).
    ok(Game.abilityKcalCost('game_sense', 'read_sign') === 0, 'a human skill is free (game_sense)', Game.abilityKcalCost('game_sense', 'read_sign'));
    ok(Game.abilityKcalCost('trophy_room', 'mark') === 40, 'tier default fills gap (no tier price → 40)', Game.abilityKcalCost('trophy_room', 'mark'));
    ok(Game.abilityKcalCost('pocket_sand', 'throw_sand') === 40, 'wacky tier → 40', Game.abilityKcalCost('pocket_sand', 'throw_sand'));
    ok(Game.abilityKcalCost('fear_aura', 'loom') === 120, 'vile tier → 120', Game.abilityKcalCost('fear_aura', 'loom'));
  }

  // ---------- (b) burn + narration ----------
  console.log('(b) useAbility burns kcal, narrates');
  grant('game_sense');
  grant('fear_aura');
  // Sense review 2026-12-17 #14 ("If you don't know, it doesn't show."):
  // Read Sign is only offered with an animal to read, so one stands
  // two squares off (a fresh one for each read: a read sign is read).
  const animalHere = () => { s.animal = { id: (Game.data.animals || [])[0].id, mx: (s.mx | 0) + 2, my: s.my | 0, aware: 0, stamina: 3, pstate: 'graze', wild: true }; };
  animalHere();
  s.kcal = 2000;
  lines.length = 0;
  const before = s.kcal;
  // An ability burns (fear_aura's menace, vile tier 120); a skill does not.
  const r = Game.useAbility('fear_aura', 'menace');
  if (!FP) {
    ok(r !== false, 'menace fired');
    ok(s.kcal === before - 120, 'kcal deducted (2000 → 1880)', s.kcal);
    ok(lines.some(l => /−120 kcal/.test(l)), 'burn narrated', lines.slice(-2).join(' | '));
    const b2 = s.kcal;
    const rs = Game.useAbility('game_sense', 'read_sign');
    ok(rs !== false && s.kcal === b2, 'a human skill (read_sign) burns nothing', s.kcal);
  }

  // ---------- (c) hunger gate ----------
  console.log('(c) hunger gate');
  s.kcal = 400;
  animalHere();
  lines.length = 0;
  const r2 = Game.useAbility('fear_aura', 'menace');
  if (!FP) {
    ok(r2 === false, 'refused below 500 kcal');
    ok(s.kcal === 400, 'nothing deducted on refusal', s.kcal);
    ok(lines.some(l => /Eat first/i.test(l)), 'says eat first', lines.join(' | ').slice(0, 120));
    const av = Game._actionAvailable('fear_aura', { id: 'menace', cost: {} });
    ok(!av.ok && /eat first/i.test(av.why), 'button shows eat-first', av.why);
    const avs = Game._actionAvailable('game_sense', { id: 'read_sign', cost: {} });
    ok(avs.ok !== false, 'a human skill is not refused hungry', avs.why);
  }

  // ---------- (d) overcharge ----------
  console.log('(d) overcharge');
  if (!FP) {
    const cap = Game.kcalCap();
    s.kcal = Math.ceil(cap * 0.8);
    ok(Game.overcharged() === true, 'topped up → overcharged', s.kcal + '/' + cap);
    ok(Game.abilityPowerMult() === 1.25, 'mult 1.25', Game.abilityPowerMult());
    ok(/OVERCHARGED/.test(Game.overchargeLine()), 'overcharge label', Game.overchargeLine().slice(0, 40));
    s.kcal = Math.floor(cap * 0.5);
    ok(Game.overcharged() === false, 'half bank → not overcharged');
    ok(Game.abilityPowerMult() === 1, 'mult 1 when not topped up');
    ok(Game.overchargeLine() === '', 'no label when not topped up');
    // feasted takes max, never stacks
    s.kcal = Math.ceil(cap * 0.8);
    s.feastBuff = { mult: 1.5, untilDay: (s.day || 0) + 2, untilPart: 0 };
    Game.dayPart = 0;
    ok(Game.abilityPowerMult() === 1.5, 'feasted 1.5 beats overcharge 1.25 (max, no stack)', Game.abilityPowerMult());
    delete s.feastBuff;
  }

  // ---------- (e) village tiers ----------
  console.log('(e) village food tiers gate villager casts');
  if (!FP) {
    const v = Game.state.village;
    v.burnHistory = [];
    // abundant: 10 days of food
    const need = Game.villageDailyNeed();
    v.pantry = [{ kcalEach: need * 10, units: 1 }];
    ok(Game.villageFoodTier() === 'abundant', 'abundant tier', Game.villageFoodDays().toFixed(1) + 'd');
    // starving: bare pantry
    v.pantry = [];
    ok(Game.villageFoodTier() === 'starving', 'starving tier', Game.villageFoodDays().toFixed(1) + 'd');
    // tight: 2 days
    v.pantry = [{ kcalEach: need * 2, units: 1 }];
    ok(Game.villageFoodTier() === 'tight', 'tight tier');
    // secure: 5 days
    v.pantry = [{ kcalEach: need * 5, units: 1 }];
    ok(Game.villageFoodTier() === 'secure', 'secure tier');

    // villager cast gating: mock a fight with one monster, villager with pocket_sand
    v.pantry = [];
    const vid = (v.roster || [])[1] || (v.roster || [])[0];
    Game.tbfight = { id: 'testfight', round: 1, fighters: [
      { kind: 'monster', alive: true, fled: false, mx: 4, my: 4, hp: 50 },
    ]};
    const mockV = { villagerId: vid, name: 'TestVillager', mx: 4, my: 5, maxHp: 100, alive: true };
    Game.npcHasAbility = () => true;
    const castStarving = Game.tbVillagerAbility(mockV);
    ok(castStarving === false, 'starving village: no casts');
    // abundant: first cast allowed, then bonus cast (mock grants ALL abilities).
    // Base five in this fixture: scream 1/day + sand 1/fight + rage 1/fight
    // = 3 normal (loom's trigger fails w/ 1 monster, shove needs a
    // controlled foe). NPC SKILL TWINS (ability-use game-code 2026-11-03)
    // add 10 more once-per-fight casts here: war_cry (mock HP unset reads
    // as losing), tripwire, stare_down, walk_in (losing), ambush,
    // haymaker, dead_aim, take_aim, open_trade, read_fight (monster
    // 50 HP clears the nontrivial gate; goad needs a blinded foe,
    // hogtie a controlled one, settle needs damage taken — all absent).
    // Then the abundant bonus retry re-fires sand = 1. Total 14.
    // The tier gate itself is unchanged (starving still 0 above); only
    // the cast surface grew, on purpose, so the count grows with it.
    // COMBAT BRAIN (minds.js 2026-11-14): the cascade is now a scored pick
    // and stops at the cast line (an exposing aim at 0% HP in melee, say,
    // is not worth a turn), so the 14-cast count is the old cascade's: it
    // is pinned with the brain's failing-control seam on (combatBrainOff),
    // which is exactly the tier gate + bonus mechanics this block proves.
    // With the brain on the same fixture must still cast, only fewer.
    v.pantry = [{ kcalEach: need * 10, units: 1 }];
    Game.combatBrainOff = true;
    const mv2 = { villagerId: vid, name: 'TestVillager', mx: 4, my: 5, maxHp: 100, alive: true };
    let casts = 0;
    for (let i = 0; i < 20; i++) { if (Game.tbVillagerAbility(mv2)) casts++; else break; }
    ok(casts === 14, 'abundant: 3 base + 10 twin casts + 1 bonus cast per fight', casts + ' casts');
    Game.combatBrainOff = false;
    Game.tbfight = { id: 'testfight2', round: 1, fighters: [
      { kind: 'monster', alive: true, fled: false, mx: 4, my: 4, hp: 50 },
    ]};
    const mv3 = { villagerId: vid, name: 'TestVillager', mx: 4, my: 5, hp: 100, maxHp: 100, alive: true }; // a body the brain can read (the cascade fixture leaves hp unset)
    let brainCasts = 0;
    for (let i = 0; i < 20; i++) { if (Game.tbVillagerAbility(mv3)) brainCasts++; else break; }
    ok(brainCasts >= 3 && brainCasts <= casts, 'abundant, brain on: still casts, never more than the cascade', brainCasts + ' casts');
    Game.tbfight = null;
    delete Game.npcHasAbility;
  }

  // ---------- (f) buttons show costs ----------
  console.log('(f) ability buttons show costs + overcharge');
  if (!FP) {
    const cap = Game.kcalCap();
    s.kcal = Math.ceil(cap * 0.8);
    animalHere();
    const acts = Game.activatableAbilities().filter(a => a.abilityId === 'game_sense');
    ok(acts.length > 0, 'game_sense listed');
    ok(acts.every(a => !/kcal/.test(a.desc || '')), 'a human skill\'s button names no food', (acts[0] && acts[0].desc || '').slice(0, 80));
    const actsF = Game.activatableAbilities().filter(a => a.abilityId === 'fear_aura');
    ok(actsF.length > 0 && actsF.every(a => /kcal/.test(a.desc || '')), 'kcal cost visible on an ability\'s button', (actsF[0] && actsF[0].desc || '').slice(0, 80));
    ok(acts.every(a => a.combat ? /OVERCHARGED/.test(a.desc || '') : !/OVERCHARGED/.test(a.desc || '')), 'damage overcharge appears only on combat actions');
    s.kcal = Math.floor(cap * 0.5);
    const acts2 = Game.activatableAbilities().filter(a => a.abilityId === 'game_sense');
    ok(acts2.every(a => !/OVERCHARGED/.test(a.desc || '')), 'no overcharge label when not topped up');
  }

  // ---------- (g) ontology ----------
  console.log('(g) ontology validator');
  if (!FP) {
    try {
      execSync('node scripts/validate-ontology.js', { cwd: ROOT, stdio: 'pipe' });
      ok(true, 'ontology green');
    } catch (e) {
      ok(false, 'ontology green', (e.stdout || '').toString().slice(0, 300));
    }
  }

  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
}
main().catch(e => { console.error('HARNESS FAIL', e); process.exit(1); });
