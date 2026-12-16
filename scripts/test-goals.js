#!/usr/bin/env node
// test-goals.js: the goals eval is honest and has teeth (docs/EVALUATION.md,
// Goals; Steve 2026-12-15: "Do not game evals. Tests mean nothing without
// mutation proof.").
// 1. Each goal is Steve's own words, verbatim in its source.
// 2. Each goal has a measure, numeric thresholds, who set them, a ledger item.
// 3. Each goal is proven by a mutant (scripts/mutants.json) whose check runs
//    goals-eval on that goal; a currently unmet goal needs a positive control.
// 4. Game source never looks at the eval (no way to behave differently when
//    measured).
// 5. Each measure flips on made-up runs: a world where the goal holds is met,
//    the same world with the goal broken is not.
'use strict';
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');
const SPEC = JSON.parse(fs.readFileSync(path.join(__dirname, 'goals.json'), 'utf8'));
const { MEASURE, spearman } = require('./goals-eval.js');
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) { pass++; console.log('ok - ' + m); } else { fail++; console.log('FAIL - ' + m); } };
const norm = s => s.replace(/^\s*>\s?/gm, '').replace(/^\s*(\/\/|\*)\s?/gm, '').replace(/\s+/g, ' ');

// 1-2
const ledger = JSON.parse(fs.readFileSync(path.join(ROOT, 'docs/conversion/ledger.json'), 'utf8'));
const ledgerIds = new Set((ledger.work || ledger.queue || []).map(w => w.id));
for (const g of SPEC.goals) {
  const src = path.join(ROOT, g.source);
  ok(fs.existsSync(src) && norm(fs.readFileSync(src, 'utf8')).includes(norm(g.steve)), `${g.id}: quote is verbatim in ${g.source}`);
  ok(typeof MEASURE[g.id] === 'function', `${g.id}: has a measure`);
  ok(g.threshold && Object.values(g.threshold).length && Object.values(g.threshold).every(v => typeof v === 'number' && isFinite(v)), `${g.id}: thresholds are numbers`);
  ok(g.thresholdBy === 'steve' || g.thresholdBy === 'proposed', `${g.id}: says who set the threshold`);
  ok(!g.ledger || ledgerIds.has(g.ledger), `${g.id}: ledger item ${g.ledger} exists`);
  ok(Array.isArray(g.arms) && g.arms.length && g.arms.every(a => ['none', 'skills', 'abilities', 'fed', 'nogarden'].includes(a)), `${g.id}: arms are real probe arms`);
}

// 3
const mutants = JSON.parse(fs.readFileSync(path.join(__dirname, 'mutants.json'), 'utf8'));
const mlist = Array.isArray(mutants) ? mutants : mutants.mutants;
let base = null;
try { base = JSON.parse(fs.readFileSync(path.join(__dirname, 'goals-baseline.json'), 'utf8')); } catch (e) { console.warn('no goals baseline: ' + e.message); }
for (const g of SPEC.goals) {
  const checks = mlist.flatMap(m => (m.checks || []).filter(c => new RegExp('goals-eval\\.js\\b.*--goal\\s+(\\S*,)?' + g.id.replace(/-/g, '\\-') + '(,|\\s|$)').test(c.cmd)).map(c => ({ m, c })));
  ok(checks.length > 0, `${g.id}: a mutant proves its measure`);
  const met = base && (base.goals || []).find(x => x.id === g.id);
  // Not met in the baseline: a positive control, or a breaking mutant if
  // the game has since come to meet it (scripts/mutation.js runs every check
  // without its mutant first, so a breaking mutant counts as killed only if
  // the goal is met today).
  if (met && !met.met) ok(checks.some(x => x.c.expect === 'pass' || (x.c.expect || 'fail') === 'fail'), `${g.id}: not met in the baseline, so it has a positive control, or a breaking mutant for when it is met now`);
  if (met && met.met) ok(checks.some(x => (x.c.expect || 'fail') === 'fail'), `${g.id}: met, so it has a breaking mutant that must flip it to not met`);
}

// 4
const forbidden = /goals-eval|goals-probe|goals\.json|SIM_MUTANT|mutants\.json/;
const hits = [];
for (const f of fs.readdirSync(path.join(ROOT, 'src/js'))) if (f.endsWith('.js') && forbidden.test(fs.readFileSync(path.join(ROOT, 'src/js', f), 'utf8'))) hits.push(f);
ok(!hits.length, 'game source never refers to the goals eval or mutants' + (hits.length ? ': ' + hits.join(', ') : ''));

// 5: measures on made-up runs
const G = id => SPEC.goals.find(g => g.id === id);
const run = (o) => Object.assign({ alive: 10, hungry: 0, residentDays: 600, stock: {}, villagers: [], heldDays: {}, playerUse: {}, npcHeldDays: {}, npcUse: {}, abilityDefs: {}, garden: { playerKcal: 0, villagerKcal: 0, keeperDays: 0, playerTicks: 0, harvestEvents: 0, bedDeaths: {}, casts: {} }, forage: { kcal: 0, days: 0 }, told: 0, heard: 0, days: 60, over: false, day: 60 }, o);
const seeds = n => Array.from({ length: n }, (_, i) => i);
{
  const none = seeds(8).map(() => run({ hungry: 60 }));
  ok(MEASURE['food-limits']({ none, fed: seeds(8).map(() => run({ residentDays: 720 })) }, G('food-limits')).met, 'food-limits: hungry, and feeding everyone keeps 20% more resident-days -> met');
  ok(!MEASURE['food-limits']({ none, fed: seeds(8).map(() => run({ residentDays: 600 })) }, G('food-limits')).met, 'food-limits: feeding everyone changes nothing -> not met');
  ok(!MEASURE['food-limits']({ none: seeds(8).map(() => run({ hungry: 0 })), fed: seeds(8).map(() => run({ residentDays: 720 })) }, G('food-limits')).met, 'food-limits: nobody ever hungry -> not met');
  ok(MEASURE['food-limits']({ none: seeds(8).map(i => run({ hungry: 60, alive: i < 3 ? 0 : 10, communityLost: i < 3 })), fed: seeds(8).map(() => run({})) }, G('food-limits')).met, 'food-limits: three Havens scatter unfed and none fed -> met');
}
{
  ok(MEASURE['skills-make-or-break']({ none: seeds(8).map(() => run({})), skills: seeds(8).map(() => run({ residentDays: 480 })) }, G('skills-make-or-break')).met, 'skills: removing them costs a fifth of the resident-days -> met');
  ok(!MEASURE['skills-make-or-break']({ none: seeds(8).map(() => run({})), skills: seeds(8).map(() => run({ residentDays: 590 })) }, G('skills-make-or-break')).met, 'skills: removing them costs almost nothing -> not met');
  ok(MEASURE['abilities-make-or-break']({ none: seeds(8).map(() => run({})), abilities: seeds(8).map((i) => run({ alive: i < 3 ? 0 : 10 })) }, G('abilities-make-or-break')).met, 'abilities: three more villages lost without them -> met');
  ok(MEASURE['abilities-make-or-break']({ none: seeds(8).map(() => run({})), abilities: seeds(8).map((i) => run({ alive: 10, communityLost: i < 3 })) }, G('abilities-make-or-break')).met, 'abilities: three Havens scatter without them, their people still breathing -> met (scattered is lost)');
}
{
  const defs = { a: { path: 'hunter', actions: 1 }, b: { path: 'forager', actions: 1 }, c: { path: 'forager', actions: 0 } };
  const r1 = run({ abilityDefs: defs, heldDays: { a: 9, b: 9, c: 9 }, playerUse: { 'a.x': 1, 'b.y': 2 }, npcHeldDays: { a: 9 }, npcUse: { a: 1 } });
  ok(MEASURE['abilities-used']({ none: [r1] }, G('abilities-used')).met, 'abilities-used: every held action ability used -> met (a passive one does not count)');
  const r2 = run({ abilityDefs: defs, heldDays: { a: 9, b: 9 }, playerUse: { 'a.x': 1 }, npcHeldDays: { a: 9 }, npcUse: { a: 1 } });
  ok(!MEASURE['abilities-used']({ none: [r2] }, G('abilities-used')).met, 'abilities-used: one held for days and never used -> not met');
  ok(MEASURE['builds-gained']({ none: [r1] }, G('builds-gained')).met && !MEASURE['builds-gained']({ none: [run({ abilityDefs: defs, heldDays: { a: 9 } })] }, G('builds-gained')).met, 'builds-gained: every path held -> met; a path nobody holds -> not met');
}
{
  const v = (o) => Object.assign({ days: 40, levelsGained: 1, abilitiesGained: 0, goal: 'x', sharing: 'fair', work: 400 }, o);
  const goalsSpread = ['a', 'b', 'c', 'd'];
  ok(MEASURE['villagers-own-paths']({ none: [run({ villagers: seeds(8).map(i => v({ goal: goalsSpread[i % 4] })) })] }, G('villagers-own-paths')).met, 'own paths: all grow, goals spread -> met');
  ok(!MEASURE['villagers-own-paths']({ none: [run({ villagers: seeds(8).map(i => v({ goal: goalsSpread[i % 4], levelsGained: i < 4 ? 0 : 1 })) })] }, G('villagers-own-paths')).met, 'own paths: half never grow -> not met');
  ok(!MEASURE['villagers-own-paths']({ none: [run({ villagers: seeds(8).map(() => v({ goal: 'party_up' })) })] }, G('villagers-own-paths')).met, 'own paths: everyone wants the same thing -> not met');
  const gen = seeds(6).map(() => v({ sharing: 'generous', work: 600 })), sel = seeds(6).map(() => v({ sharing: 'hoarder', work: 400 }));
  ok(MEASURE['selfishness-by-personality']({ none: [run({ villagers: gen.concat(sel) })] }, G('selfishness-by-personality')).met, 'selfishness: generous give 1.5x the selfish -> met');
  ok(!MEASURE['selfishness-by-personality']({ none: [run({ villagers: gen.map(x => Object.assign({}, x, { work: 400 })).concat(sel) })] }, G('selfishness-by-personality')).met, 'selfishness: no difference by personality -> not met');
}
{
  const gr = (gk, kd) => run({ garden: { playerKcal: 0, villagerKcal: gk, keeperDays: kd, playerTicks: 0, harvestEvents: 1, bedDeaths: {}, casts: {} }, forage: { kcal: 6000, days: 10 } });
  ok(MEASURE['gardens-worth-it']({ none: [gr(14000, 20)] }, G('gardens-worth-it')).met, 'gardens: 700 kcal a work-day against 600 foraging -> met');
  ok(!MEASURE['gardens-worth-it']({ none: [gr(6000, 20)] }, G('gardens-worth-it')).met, 'gardens: 300 kcal a work-day against 600 foraging -> not met');
  ok(!MEASURE['gardens-worth-it']({ none: [gr(1400, 2)] }, G('gardens-worth-it')).met, 'gardens: too little garden work to judge -> not met');
  ok(MEASURE['gardens-worth-it']({ none: [run({ garden: { playerKcal: 7000, villagerKcal: 0, keeperDays: 0, playerTicks: 384 * 10, harvestEvents: 1, bedDeaths: {}, casts: {} }, forage: { kcal: 6000, days: 10 } }), gr(7000, 10)] }, G('gardens-worth-it')).met, 'gardens: the player\'s garden time counts as work-days at 384 ticks');
}
{
  ok(Math.abs(spearman([1, 2, 3, 4], [10, 20, 30, 40]) - 1) < 1e-9 && Math.abs(spearman([1, 2, 3, 4], [4, 3, 2, 1]) + 1) < 1e-9, 'spearman: perfect and reversed ranks');
  const fp = (k, p) => run({ stock: { a: k }, villagers: [{ days: 60, levelsGained: p, abilitiesGained: 0 }] });
  ok(MEASURE['food-solution-power']({ none: [fp(1000, 1), fp(2000, 2), fp(3000, 3), fp(4000, 4)] }, G('food-solution-power')).met, 'food-solution-power: more food, more power -> met');
  ok(!MEASURE['food-solution-power']({ none: [fp(1000, 4), fp(2000, 3), fp(3000, 2), fp(4000, 1)] }, G('food-solution-power')).met, 'food-solution-power: more food, less power -> not met');
  ok(!MEASURE['food-solution-power']({ none: [run({ stock: { 'fed-arm': 9e9, a: 1 }, villagers: [{ levelsGained: 9, abilitiesGained: 0 }] }), fp(2000, 2), fp(3000, 3), fp(4000, 4)] }, G('food-solution-power')).met, 'food-solution-power: the fed arm\'s food is never counted as a food solution');
}
{
  ok(MEASURE['info-both-ways']({ none: seeds(4).map(() => run({ heard: 12, told: 9 })) }, G('info-both-ways')).met && !MEASURE['info-both-ways']({ none: seeds(4).map(() => run({ heard: 12, told: 0 })) }, G('info-both-ways')).met, 'info-both-ways: both directions needed');
  ok(MEASURE['run-length']({ none: [run({ over: true, day: 90, days: 200 }), run({ over: true, day: 110, days: 200 })] }, G('run-length')).met, 'run-length: runs ending on day 90 and 110 -> met');
  ok(!MEASURE['run-length']({ none: [run({ over: true, day: 90, days: 200 }), run({ over: false, day: 200, days: 200 })] }, G('run-length')).met, 'run-length: a run still going at the cap counts as the cap -> not met');
}
{
  // Villagers' casts are read from what the game writes when one is made:
  // the combat brain's pick and a subclass verb cast by a villager
  // (godpath.js villagerCast, godpath_verb with who). The player's own
  // verb (no who) is not a villager's.
  require('./sim-harness.js'); // installs the mutation hook before the probe loads
  const { npcUses } = require('./goals-probe.js');
  const u = npcUses([
    { type: 'combat_brain_cast', who: 'v1', ability: 'fear_aura' },
    { type: 'godpath_verb', who: 'v2', ability: 'pack_hunt', verb: 'pack' },
    { type: 'godpath_verb', ability: 'the_crowd_moves', verb: 'command' },
    { type: 'villager_ability_use', who: 'v1' },
    { type: 'villager_ability_effect', who: 'v3', ability: 'unbreakable' },
  ]);
  ok(u.fear_aura === 1, 'npc uses: a combat-brain cast counts');
  ok(u.pack_hunt === 1, 'npc uses: a villager\'s subclass verb counts');
  ok(!u.the_crowd_moves, 'npc uses: the player\'s verb is not a villager\'s');
  ok(u.unbreakable === 1, 'npc uses: a held ability that changed a hit counts');
  ok(!u['?'] && Object.keys(u).length === 3, 'npc uses: an event naming no ability is not counted');
}
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
