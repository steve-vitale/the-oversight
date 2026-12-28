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
// 6. Screen 16, confirm 64 (Steve 2026-12-16, STEVE-ANSWERS "Evidence size
//    and goal slips"): a goal met in the baseline and missed on the 16
//    screen seeds is run again on the 64 confirmation seeds (their own
//    block); only a confirmed slip exits 1, a not-confirmed one is reported
//    with both numbers and exits 0. Run end to end on made-up saved runs.
'use strict';
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');
const SPEC = JSON.parse(fs.readFileSync(path.join(__dirname, 'goals.json'), 'utf8'));
const E0 = require('./goals-eval.js');
const { MEASURE, spearman } = E0;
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
  // A pending goal (docs/PRESSURE-PROPOSAL.md F: its part not landed) may
  // leave a threshold unset (null), each with its band reasoning: how the
  // number will be set, by sim on non-goal seeds. A calendar window is a
  // [first, last] pair of numbers.
  const num = v => typeof v === 'number' && isFinite(v);
  const thrOk = (v, k) => num(v) || (Array.isArray(v) && v.length === 2 && v.every(num) && v[0] <= v[1]) || (v === null && g.thresholdBy === 'pending' && typeof (g.band || {})[k] === 'string' && g.band[k].length > 40);
  ok(g.threshold && Object.values(g.threshold).length && Object.entries(g.threshold).every(([k, v]) => thrOk(v, k)), `${g.id}: thresholds are numbers (a pending goal's unset ones carry their band reasoning)`);
  // 'agent' (2026-12-24): the coordinator set it. It must never read as
  // Steve's number, so every threshold carries its band text and at least one
  // says "Agent decision ... not Steve's number".
  const bandText = Object.keys(g.threshold || {}).map(k => String((g.band || {})[k] || ''));
  const agentSaid = bandText.every(b => b.length > 20) && bandText.some(b => /^Agent decision \(.*not Steve's number\./.test(b));
  ok(g.thresholdBy === 'steve' || g.thresholdBy === 'proposed' || (g.thresholdBy === 'agent' && agentSaid) || (g.thresholdBy === 'pending' && /^[A-D]$/.test(g.part || '')), `${g.id}: says who set the threshold (pending: which part of PRESSURE-PROPOSAL; agent: the band says it is not Steve's)`);
  ok(!g.ledger || ledgerIds.has(g.ledger), `${g.id}: ledger item ${g.ledger} exists`);
  ok(Array.isArray(g.arms) && g.arms.length && g.arms.every(a => ['none', 'skills', 'abilities', 'synergies', 'fed', 'nogarden', 'fightaverse', 'nofood'].includes(a)), `${g.id}: arms are real probe arms`);
}

// 3
const mutants = JSON.parse(fs.readFileSync(path.join(__dirname, 'mutants.json'), 'utf8'));
const mlist = Array.isArray(mutants) ? mutants : mutants.mutants;
let base = null;
try { base = JSON.parse(fs.readFileSync(path.join(__dirname, 'goals-baseline.json'), 'utf8')); } catch (e) { console.warn('no goals baseline: ' + e.message); }
for (const g of SPEC.goals) {
  const checks = mlist.flatMap(m => (m.checks || []).filter(c => new RegExp('goals-eval\\.js\\b.*--goal\\s+(\\S*,)?' + g.id.replace(/-/g, '\\-') + '(,|\\s|$)').test(c.cmd)).map(c => ({ m, c })));
  // A pending goal reads unknown on every run today, so goals-eval cannot
  // flip it; its mutant blinds the probe to the field it reads, and
  // test-goals-pressure.js must notice (the mutant names the goal it proves).
  const blind = g.thresholdBy === 'pending' || g.thresholdBy === 'agent' ? mlist.filter(m => m.proves === g.id && (m.checks || []).some(c => /test-goals-pressure\.js/.test(c.cmd))) : [];
  ok(checks.length > 0 || blind.length > 0, `${g.id}: a mutant proves its measure`);
  // An agent's band needs a second mutant, in the band itself: a wrong band
  // must be noticed by test-goals-bands.js.
  if (g.thresholdBy === 'agent') ok(mlist.some(m => m.proves === g.id && (m.checks || []).some(c => /test-goals-bands\.js/.test(c.cmd))), `${g.id}: a mutant proves its band`);
  const met = base && (base.goals || []).find(x => x.id === g.id);
  // Not met in the baseline: a positive control, or a breaking mutant if
  // the game has since come to meet it (scripts/mutation.js runs every check
  // without its mutant first, so a breaking mutant counts as killed only if
  // the goal is met today).
  if (met && !met.met) ok(checks.some(x => x.c.expect === 'pass' || (x.c.expect || 'fail') === 'fail'), `${g.id}: not met in the baseline, so it has a positive control, or a breaking mutant for when it is met now`);
  if (met && met.met) ok(checks.some(x => (x.c.expect || 'fail') === 'fail'), `${g.id}: met, so it has a breaking mutant that must flip it to not met`);
}

// 4
const forbidden = /goals-eval|goals-probe|goals\.json|goals-baseline|goals-confirm|SIM_MUTANT|mutants\.json/;
const hits = [];
for (const f of fs.readdirSync(path.join(ROOT, 'src/js'))) if (f.endsWith('.js') && forbidden.test(fs.readFileSync(path.join(ROOT, 'src/js', f), 'utf8'))) hits.push(f);
ok(!hits.length, 'game source never refers to the goals eval, its baselines or mutants' + (hits.length ? ': ' + hits.join(', ') : ''));
// The confirmation seeds are never tuned on: no game file names one.
{
  const cs = (SPEC.confirm && SPEC.confirm.seeds) || [];
  const seedRe = cs.length ? new RegExp('(^|[^0-9.])(' + cs.join('|') + ')(?![0-9])') : null;
  const seedHits = [];
  for (const dir of ['src/js', 'src/data']) for (const f of fs.readdirSync(path.join(ROOT, dir))) {
    if (!/\.(js|json)$/.test(f)) continue;
    if (seedRe && seedRe.test(fs.readFileSync(path.join(ROOT, dir, f), 'utf8'))) seedHits.push(dir + '/' + f);
  }
  ok(cs.length === 64 && new Set(cs).size === 64 && cs.every(Number.isInteger), 'confirmation seeds: 64 distinct integers');
  ok(cs.every(x => !SPEC.seeds.includes(x)), 'confirmation seeds: a block disjoint from the 16 goal seeds (and so from the long panel, which takes its seeds from them)');
  ok(!seedHits.length, 'game source and data never name a confirmation seed' + (seedHits.length ? ': ' + seedHits.join(', ') : ''));
  ok(SPEC.confirm && SPEC.confirm.confidence === 0.9 && SPEC.confirm.bootstrapSamples >= 1000, 'confirmation: one-sided 90%, at least 1000 resamples');
}

// 5: measures on made-up runs
const G = id => SPEC.goals.find(g => g.id === id);
// residentsByDay (goals-eval pairRd): the resident-days spread over the days
// played, unless a case gives its own.
const spread = r => { if (r.residentsByDay !== undefined) return r; const n = Math.max(1, r.over ? (r.sampleDays || r.days) : r.days), q = Math.floor(r.residentDays / n), m = r.residentDays - q * n; r.residentsByDay = Array.from({ length: n }, (_, i) => q + (i < m ? 1 : 0)); return r; };
const run = (o) => spread(Object.assign({ alive: 10, hungry: 0, residentDays: 600, stock: {}, villagers: [], heldDays: {}, playerUse: {}, npcHeldDays: {}, npcUse: {}, abilityDefs: {}, garden: { playerKcal: 0, villagerKcal: 0, keeperDays: 0, playerTicks: 0, harvestEvents: 0, bedDeaths: {}, casts: {} }, forage: { kcal: 0, days: 0 }, told: 0, heard: 0, days: 60, over: false, day: 60 }, o));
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
  { // late joiners reported beside the 30-day figure (2026-12-17), the rule unchanged
    const lv = seeds(8).map(i => v({ goal: goalsSpread[i % 4], days: i < 4 ? 40 : 60, levelsGained: i < 2 ? 0 : 1 }));
    const m = MEASURE['villagers-own-paths']({ none: [run({ villagers: lv })] }, G('villagers-own-paths')).metrics;
    ok(m.grewShare === 0.75 && m.villagers30to49 === 4 && m.grewShare30to49 === 0.5 && m.villagers50plus === 4 && m.grewShare50plus === 1, 'own paths: the grew share of those present 30-49 days and 50+ is reported beside the 30-day figure');
  }
  const gen = seeds(6).map(() => v({ sharing: 'generous', work: 600 })), sel = seeds(6).map(() => v({ sharing: 'hoarder', work: 400 }));
  ok(MEASURE['selfishness-by-personality']({ none: [run({ villagers: gen.concat(sel) })] }, G('selfishness-by-personality')).met, 'selfishness: generous give 1.5x the selfish -> met');
  ok(!MEASURE['selfishness-by-personality']({ none: [run({ villagers: gen.map(x => Object.assign({}, x, { work: 400 })).concat(sel) })] }, G('selfishness-by-personality')).met, 'selfishness: no difference by personality -> not met');
}
{
  // gardens-worth-it reads the invested gardener (w9 2026-12-18, changed on
  // purpose; Steve: "Growing things without garden magic should be basically
  // pointless."): only runs where garden magic was cast are judged, at least
  // balance-metrics.json minimumPairs of them, else unknown; plain-garden runs
  // are reported beside it.
  const MIN = JSON.parse(require('fs').readFileSync(require('path').join(__dirname, 'balance-metrics.json'), 'utf8')).minimumPairs;
  const gr = (gk, kd, casts = { player: 1 }) => run({ garden: { playerKcal: 0, villagerKcal: gk, keeperDays: kd, playerTicks: 0, harvestEvents: 1, bedDeaths: {}, casts }, forage: { kcal: 6000, days: 10 } });
  const n = (k, f) => Array.from({ length: k }, f);
  ok(MEASURE['gardens-worth-it']({ none: n(MIN, () => gr(2100, 3)) }, G('gardens-worth-it')).met, 'gardens: 700 kcal a work-day against 600 foraging in the invested runs -> met');
  ok(!MEASURE['gardens-worth-it']({ none: n(MIN, () => gr(900, 3)) }, G('gardens-worth-it')).met, 'gardens: 300 kcal a work-day against 600 foraging -> not met');
  ok(!MEASURE['gardens-worth-it']({ none: n(MIN, () => gr(140, 0.2)) }, G('gardens-worth-it')).met, 'gardens: too little garden work to judge -> not met');
  ok(MEASURE['gardens-worth-it']({ none: [run({ garden: { playerKcal: 7000, villagerKcal: 0, keeperDays: 0, playerTicks: 384 * 10, harvestEvents: 1, bedDeaths: {}, casts: { keeper: 2 } }, forage: { kcal: 6000, days: 10 } })].concat(n(MIN - 1, () => gr(1400, 2))) }, G('gardens-worth-it')).met, 'gardens: the player\'s garden time counts as work-days at 384 ticks');
  const few = MEASURE['gardens-worth-it']({ none: n(MIN - 1, () => gr(14000, 20)).concat(n(4, () => gr(0, 20, {}))) }, G('gardens-worth-it'));
  ok(!few.met && few.unknown && few.metrics.investedRuns === MIN - 1, 'gardens: fewer invested runs than minimumPairs -> unknown, never met');
  const mix = MEASURE['gardens-worth-it']({ none: n(MIN, () => gr(2100, 3)).concat(n(MIN, () => gr(100, 20, { player: 0, keeper: 0, other: 0 }))) }, G('gardens-worth-it'));
  ok(mix.met && mix.metrics.investedRuns === MIN && mix.metrics.plainRuns === MIN && mix.metrics.plainRatio < 0.1, 'gardens: plain-garden runs are left out of the verdict and reported beside it (plainRatio)');
}
{
  ok(Math.abs(spearman([1, 2, 3, 4], [10, 20, 30, 40]) - 1) < 1e-9 && Math.abs(spearman([1, 2, 3, 4], [4, 3, 2, 1]) + 1) < 1e-9, 'spearman: perfect and reversed ranks');
  const fp = (k, p) => run({ stock: { a: k }, villagers: [{ days: 60, levelsGained: p, abilitiesGained: 0 }] });
  ok(MEASURE['food-solution-power']({ none: [fp(1000, 1), fp(2000, 2), fp(3000, 3), fp(4000, 4)] }, G('food-solution-power')).met, 'food-solution-power: more food, more power -> met');
  ok(!MEASURE['food-solution-power']({ none: [fp(1000, 4), fp(2000, 3), fp(3000, 2), fp(4000, 1)] }, G('food-solution-power')).met, 'food-solution-power: more food, less power -> not met');
  ok(!MEASURE['food-solution-power']({ none: [run({ stock: { 'fed-arm': 9e9, a: 1 }, villagers: [{ days: 60, levelsGained: 9, abilitiesGained: 0 }] }), fp(2000, 2), fp(3000, 3), fp(4000, 4)] }, G('food-solution-power')).met, 'food-solution-power: the fed arm\'s food is never counted as a food solution');
  // Newcomers of a few days have had no time to grow: power is read over those present 30 days or more (spearmanOld: everyone ever present).
  const fpT = (k, p, newcomers) => run({ stock: { a: k }, villagers: [{ days: 60, levelsGained: p, abilitiesGained: 0 }, { days: 60, levelsGained: p, abilitiesGained: 0 }].concat(Array.from({ length: newcomers }, () => ({ days: 5, levelsGained: 0, abilitiesGained: 0 }))) });
  { const m = MEASURE['food-solution-power']({ none: [fpT(1000, 1, 0), fpT(2000, 2, 3), fpT(3000, 3, 8), fpT(4000, 4, 20)] }, G('food-solution-power')); ok(m.met && m.metrics.spearman === 1 && m.metrics.spearmanOld < 0, 'food-solution-power: more food, more growth among those who stayed -> met, though newcomers drag the old mean the other way', JSON.stringify(m.metrics)); }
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
{
  // The pressure goals (docs/PRESSURE-PROPOSAL.md F) read unknown until the
  // game reports their fields and the band is set; with a band supplied here
  // (a copy of the goal, never goals.json) each measure flips.
  const MIN = JSON.parse(fs.readFileSync(path.join(__dirname, 'balance-metrics.json'), 'utf8')).minimumPairs;
  const n = (k, f) => Array.from({ length: k }, (_, i) => f(i));
  const pr = (p) => ({ waves: { arrivals: null, fought: {} }, dark: { wentDark: null, road: null, tableWalks: null }, rivals: { firsts: null }, ...p });
  const withBand = (id, thr) => Object.assign({}, G(id), { threshold: Object.assign({}, G(id).threshold, thr) });
  const M = (id, R, g) => MEASURE[id](R, g || G(id));
  // A copy with the band unset again: the bands were set on 2026-12-24
  // (test-goals-bands.js holds them); an unset one must still read unknown.
  const unset = (id, ...keys) => withBand(id, Object.fromEntries(keys.map(k => [k, null])));
  // waves
  const cal = { 2: 12, 3: 30, 4: 60, 5: 90 };
  const wv = (arr, o) => run(Object.assign({ pressure: pr({ waves: { arrivals: arr, fought: { 1: 3, 2: 1 } } }), days: 90, over: false, day: 90 }, o));
  const wNone = M('waves-on-calendar', { none: n(4, () => run({})) });
  ok(!wNone.met && wNone.unknown && /waveArrivals/.test(wNone.note), 'waves: the game reports no arrivals (part A not landed) -> unknown');
  const wUnset = M('waves-on-calendar', { none: n(4, () => wv(cal)) }, unset('waves-on-calendar', 'wave2', 'wave3', 'wave4', 'wave5'));
  ok(!wUnset.met && wUnset.unknown && wUnset.metrics.wave3.first === 30 && /windows are unset/.test(wUnset.note), 'waves: arrivals reported, calendar windows unset -> unknown, the arrival days reported');
  const wb = withBand('waves-on-calendar', { wave2: [10, 15], wave3: [25, 35], wave4: [55, 65], wave5: [85, 95], fightAverseReachShareMin: 0.9 });
  ok(M('waves-on-calendar', { none: n(4, () => wv(cal)), fightaverse: n(4, () => wv(cal)) }, wb).met, 'waves: every arrival in its window, the fight-averse world reaches waves 3-4 -> met');
  ok(!M('waves-on-calendar', { none: n(4, i => wv(i ? cal : { 2: 12, 3: 50 })), fightaverse: n(4, () => wv(cal)) }, wb).met, 'waves: wave 3 arrives on day 50 in one run -> not met');
  ok(!M('waves-on-calendar', { none: n(4, () => wv(cal)), fightaverse: n(4, () => wv({ 2: 12 })) }, wb).met, 'waves: the fight-averse world never sees wave 3 (the clock waits for kills) -> not met');
  const wNoArm = M('waves-on-calendar', { none: n(4, () => wv(cal)) }, wb);
  ok(!wNoArm.met && wNoArm.unknown && /fightaverse/.test(wNoArm.note), 'waves: no policy plays the fightaverse arm -> unknown');
  // pressure rises
  const pz = (D, hp, fw, arr = cal) => run({ over: true, day: D, days: 90, pressure: pr({ waves: { arrivals: arr, fought: {}, foughtByDay: fw }, hpLostByDay: hp }) });
  const rising = () => pz(60, { 5: 10, 40: 60 }, { 5: 1, 50: 3 });
  const pzNone = M('pressure-rises', { none: n(4, () => run({})) });
  ok(!pzNone.met && pzNone.unknown && /waveArrivals/.test(pzNone.note), 'pressure rises: no wave calendar (part A not landed) -> unknown');
  const pzUnset = M('pressure-rises', { none: n(4, rising) }, unset('pressure-rises', 'riseRunShareMin'));
  ok(!pzUnset.met && pzUnset.unknown && pzUnset.metrics.riseRunShare === 1 && pzUnset.metrics.hpPerDay.late > pzUnset.metrics.hpPerDay.early, 'pressure rises: reported, the band unset -> unknown, the rise reported');
  const pzb = withBand('pressure-rises', { riseRunShareMin: 0.5 });
  ok(M('pressure-rises', { none: n(4, rising) }, pzb).met, 'pressure rises: more HP lost a day and a deadlier wave in the second half -> met');
  ok(!M('pressure-rises', { none: n(4, () => pz(60, { 5: 60, 40: 10 }, { 5: 1, 50: 3 })) }, pzb).met, 'pressure rises: the HP lost falls over the run -> not met');
  ok(!M('pressure-rises', { none: n(4, () => pz(60, { 5: 10, 40: 60 }, { 5: 3, 50: 3 })) }, pzb).met, 'pressure rises: the deadliest wave is the same all run -> not met');
  const pzShort = M('pressure-rises', { none: n(4, () => pz(20, { 5: 10, 15: 60 }, { 5: 1, 15: 3 })) }, pzb);
  ok(!pzShort.met && pzShort.unknown && pzShort.metrics.short === 4, 'pressure rises: runs shorter than a season are left out and counted');
  // dark side
  const dk = (wentDark, road, won, walks) => run({ won: won && road !== 'dark', runEnd: won ? 'table-won' : 'village-lost:scattered', pressure: pr({ dark: { wentDark, road, tableWalks: walks } }) });
  const dNone = M('dark-side-tempts', { none: n(4, () => run({})) });
  ok(!dNone.met && dNone.unknown && /wentDark/.test(dNone.note), 'dark: the game reports no dark turns (part C not landed) -> unknown');
  const walksBoth = [{ road: 'light', path: 'beloved', outcome: 'downgraded' }, { road: 'dark', path: 'feared', outcome: 'downgraded' }, { road: 'dark', path: 'feared', outcome: 'won' }];
  const darkPanel = (winEvery) => n(MIN * 2, i => dk(i % 2, i % 2 ? 'dark' : 'light', i % winEvery === 1, walksBoth));
  const dUnset = M('dark-side-tempts', { none: darkPanel(2) }, unset('dark-side-tempts', 'wentDarkRunShareMin', 'wentDarkRunShareMax'));
  ok(!dUnset.met && dUnset.unknown && dUnset.metrics.wentDarkRunShare === 0.5, 'dark: reported, the went-dark band unset -> unknown, the share reported');
  const db = withBand('dark-side-tempts', { wentDarkRunShareMin: 0.2, wentDarkRunShareMax: 0.8, judgedOnRuns: MIN * 2 });
  const dHalf = n(MIN * 2, i => dk(i % 2, i % 2 ? 'dark' : 'light', i % 4 === 1, walksBoth));
  ok(M('dark-side-tempts', { none: dHalf }, db).met, 'dark: half the runs have someone gone dark, half the dark-road runs won, both walks lost once -> met');
  ok(!M('dark-side-tempts', { none: n(MIN * 2, i => dk(i % 2, i % 2 ? 'dark' : 'light', i % 2 === 1, walksBoth)) }, db).met, 'dark: every dark-road run won (outside the win band) -> not met');
  ok(!M('dark-side-tempts', { none: n(MIN * 2, i => dk(i % 2, i % 2 ? 'dark' : 'light', i % 4 === 1, walksBoth.filter(w => w.road !== 'light' || w.outcome === 'won').concat([{ road: 'light', path: 'beloved', outcome: 'won' }]))) }, db).met, 'dark: the light walk is never lost -> not met');
  const dFew = M('dark-side-tempts', { none: n(MIN * 2, i => dk(i % 2, i === 1 ? 'dark' : 'light', false, walksBoth)) }, db);
  ok(!dFew.met && dFew.unknown, 'dark: fewer dark-road runs than minimumPairs -> unknown');
  // rivals
  const rv = (firsts) => run({ pressure: pr({ rivals: { firsts } }) });
  const rNone = M('rivals-matter', { none: n(4, () => run({})) });
  ok(!rNone.met && rNone.unknown && /rivalFirsts/.test(rNone.note), 'rivals: the game reports no rival firsts (part B not landed) -> unknown');
  const rb = withBand('rivals-matter', { rivalFirstRunShareMin: 0.2, rivalFirstRunShareMax: 0.6 });
  ok(M('rivals-matter', { none: n(4, i => rv(i ? [] : [{ village: 'v1', what: 'rung', day: 40 }])) }, rb).met, 'rivals: a rival first in a quarter of the runs -> met');
  ok(!M('rivals-matter', { none: n(4, () => rv([])) }, rb).met, 'rivals: a rival never first -> not met');
  ok(M('rivals-matter', { none: n(4, i => rv(i ? [] : [{ village: 'v1', what: 'seat', day: 99 }])) }, unset('rivals-matter', 'rivalFirstRunShareMin', 'rivalFirstRunShareMax')).unknown, 'rivals: the band unset -> unknown');
  // food decisions
  const fNone = M('food-decisions-matter', { none: n(4, () => run({})) });
  ok(!fNone.met && fNone.unknown && /nofood/.test(fNone.note), 'food decisions: no policy plays the nofood arm (part D) -> unknown');
  const fb = withBand('food-decisions-matter', { lostMoreMin: 2, perRuns: 8, hungryShareGainMin: 0.1 });
  const nf = (o) => run(Object.assign({ foodAnswers: 0 }, o)); // the arm reports it answered no food decision
  ok(M('food-decisions-matter', { none: n(8, () => run({})), nofood: n(8, i => nf({ alive: i < 3 ? 0 : 10, communityLost: i < 3 })) }, fb).met, 'food decisions: three more Havens lost with no food decisions -> met');
  ok(!M('food-decisions-matter', { none: n(8, () => run({})), nofood: n(8, () => nf({})) }, fb).met, 'food decisions: no food decisions changes nothing -> not met');
  ok(M('food-decisions-matter', { none: n(8, () => run({})), nofood: n(8, () => nf({})) }, unset('food-decisions-matter', 'lostMoreMin')).unknown, 'food decisions: the band unset -> unknown');
  // an arm the policy does not play is never run
  // Part D landed (w9, 2026-12-18): the play loop plays nofood (its neglectful player, PL_NOFOODCALLS); capable plays neither policy arm yet.
  ok(!E0.armPlayed('capable', 'fightaverse') && !E0.armPlayed('capable', 'nofood') && E0.armPlayed('playloop', 'nofood') && E0.armPlayed('capable', 'fed'), 'arms: the play loop plays nofood (part D); capable plays neither policy arm; the probe\'s own arms always run');
}
// 6. Screen, then confirm
const E = require('./goals-eval.js');
{
  const base = { goals: [{ id: 'skills-make-or-break', perPolicy: { capable: { met: true }, playloop: { met: false } } }, { id: 'run-length', perPolicy: { capable: { met: true } } }] };
  const now = { goals: [{ id: 'skills-make-or-break', perPolicy: { capable: { met: false }, playloop: { met: false } } }, { id: 'run-length', perPolicy: { capable: { met: true } } }] };
  const sl = E.screenSlips(now, base);
  ok(sl.length === 1 && sl[0].id === 'skills-make-or-break' && sl[0].pol === 'capable', 'screen: a goal met in the baseline and missed now is a screen slip; one never met is not');
  const plan = E.confirmPlan(sl, SPEC, SPEC.days);
  const cs = new Set(SPEC.confirm.seeds);
  ok(plan.length === 2 * 64, `confirm plan: both arms of the slipped goal on 64 seeds (${plan.length} runs)`);
  ok(plan.every(j => cs.has(j.seed) && !SPEC.seeds.includes(j.seed) && j.policy === 'capable' && j.days === SPEC.days), 'confirm plan: only confirmation seeds, the slipped policy and the screen days');
  const lp = E.confirmPlan([{ id: 'run-length', pol: 'capable' }], SPEC, SPEC.days);
  ok(lp.length === 64 && lp.every(j => j.days === SPEC.long.days && j.policy === SPEC.long.policy && cs.has(j.seed)), 'confirm plan: a long-panel goal keeps its policy and days');
  ok(E.confirmPlan([], SPEC, SPEC.days).length === 0, 'confirm plan: no screen slip, no confirmation runs');
  const v = (verdict) => ({ verdict });
  ok(E.exitCode([v('confirmed')]) === 1 && E.exitCode([v('not confirmed'), v('confirmed')]) === 1, 'exit: a confirmed slip exits 1');
  ok(E.exitCode([v('not confirmed')]) === 0 && E.exitCode([]) === 0, 'exit: a not-confirmed slip exits 0');
}
// End to end: goals-eval.js measures made-up saved runs (--from), its own
// baselines in a temp dir. skills-make-or-break, capable: the screen is
// clearly missed (removing skills costs nothing on all 16 seeds). The made-up
// runs carry no landing (read as fixed), so these cases ask for --landing
// fixed; the varied cases below give their runs a varied start.
{
  const os = require('os');
  const { spawnSync } = require('child_process');
  const g = G('skills-make-or-break');
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'test-goals-'));
  const rec = (arm, seed, o) => run(Object.assign({ residentDays: 600, policy: 'capable', arm, seed, days: SPEC.days }, o));
  const screen = SPEC.seeds.flatMap(s => [rec('none', s), rec('skills', s)]);
  // The made-up confirmation worlds, one per seed index i of 64.
  const worlds = {
    clear: () => ({}),                                   // skills cost nothing: missed, every resample missed
    near: i => (i % 4 === 0 ? { residentDays: 384 } : {}), // 9% loss against a 10% bar, a quarter of seeds carry it: missed, but the interval reaches the bar
    met: () => ({ residentDays: 420 }),                  // 30% loss: met
  };
  const write = (name, obj) => { const f = path.join(tmp, name); fs.writeFileSync(f, typeof obj === 'string' ? obj : JSON.stringify(obj)); return f; };
  const baseFile = write('base.json', { seeds: SPEC.seeds, days: SPEC.days, goals: [{ id: g.id, perPolicy: { capable: { met: true } } }] });
  const cbFile = met => write(`cb-${met}.json`, { seeds: SPEC.confirm.seeds, days: SPEC.days, goals: [{ id: g.id, perPolicy: { capable: { met } } }] });
  const confRuns = (world, arms) => SPEC.confirm.seeds.flatMap((s, i) => (arms || ['none', 'skills']).map(a => a === 'none' ? rec('none', s) : rec(a, s, worlds[world](i))));
  const jsonl = (name, runs) => write(name, runs.map(r => JSON.stringify(r)).join('\n') + '\n');
  // o.confirmRuns: confirmation runs in a file of their own (--confirm-runs);
  // o.cb: a confirmation baseline file in place of the made-up json.
  const evalOn = (name, screenRuns, world, cbMet, o = {}) => {
    const conf = world && !o.confirmRuns ? confRuns(world) : [];
    const runs = jsonl(name + '.jsonl', screenRuns.concat(conf));
    const out = path.join(tmp, name);
    const extra = o.confirmRuns ? ['--confirm-runs', jsonl(name + '-confirm.jsonl', confRuns(world))] : [];
    const r = spawnSync(process.execPath, [path.join(__dirname, 'goals-eval.js'), '--from', runs, '--goal', g.id, '--policies', 'capable', '--baseline', baseFile, '--confirm-baseline', o.cb || cbFile(cbMet), '--out', out, '--landing', 'fixed', ...extra], { encoding: 'utf8', env: process.env, timeout: 120000 });
    let report = null;
    try { report = JSON.parse(fs.readFileSync(path.join(out, 'goals-report.json'), 'utf8')); } catch (e) { console.log('  no report for ' + name + ': ' + e.message + '\n' + (r.stdout || '').slice(-800) + (r.stderr || '').slice(-800)); }
    const vd = report && report.confirmation && report.confirmation.verdicts[0];
    let saved = 0;
    try { saved = fs.readFileSync(path.join(out, 'runs.jsonl'), 'utf8').trim().split(/\r?\n/).length; } catch (e) { saved = -1; }
    return { code: r.status, report, vd, out: r.stdout || '', saved };
  };
  const A = evalOn('confirmed', screen, 'clear', true);
  ok(A.report && A.report.screenSlips.length === 1, 'e2e: the screen slip is found');
  ok(A.vd && A.vd.verdict === 'confirmed' && A.vd.pMet <= 0.1 && !A.vd.confirmMet, 'e2e: missed on 64 seeds and in every resample -> confirmed' + (A.vd ? ` (${A.vd.why})` : ''));
  ok(A.code === 1 && A.report.slipped.length === 1, `e2e: a confirmed slip exits 1 (exit ${A.code})`);
  const B = evalOn('near', screen, 'near', true);
  ok(B.vd && !B.vd.confirmMet && B.vd.pMet > 0.1 && B.vd.verdict === 'not confirmed', 'e2e: missed on 64 seeds but the 90% interval reaches the bar -> not confirmed' + (B.vd ? ` (${B.vd.why})` : ''));
  ok(B.code === 0 && B.report.slipped.length === 0, `e2e: a not-confirmed slip exits 0 (exit ${B.code})`);
  ok(/screen \{"residentDaysLoss":0,/.test(B.out) && /confirm \{"residentDaysLoss":0\.09/.test(B.out) && /not confirmed/.test(B.out), 'e2e: a not-confirmed slip is reported with both numbers');
  const C = evalOn('confirm-met', screen, 'met', true);
  ok(C.vd && C.vd.verdict === 'not confirmed' && C.vd.confirmMet && C.code === 0, `e2e: met on the confirmation seeds -> not confirmed, exit 0 (exit ${C.code})`);
  const D = evalOn('base-unmet', screen, 'clear', false);
  ok(D.vd && D.vd.verdict === 'not confirmed' && D.code === 0, `e2e: the confirmation baseline missed it too -> not confirmed, exit 0 (exit ${D.code})`);
  const F = evalOn('no-slip', SPEC.seeds.flatMap(s => [rec('none', s), rec('skills', s, { residentDays: 420 })]), null, true);
  ok(F.report && F.report.screenSlips.length === 0 && !F.report.confirmation && F.code === 0, `e2e: no screen slip -> no confirmation, exit 0 (exit ${F.code})`);
  const H = evalOn('no-confirm-runs', screen, null, true);
  ok(H.code === 2 && H.report && H.report.confirmation && H.report.confirmation.unjudged, `e2e: confirmation runs missing -> unjudged, exit 2, never a pass (exit ${H.code})`);
  ok(A.saved === screen.length + 128, `e2e: --out keeps the screen and the confirmation runs (${A.saved} of ${screen.length + 128})`);
  ok(C.vd && /^met on the confirmation seeds/.test(C.vd.why) && /^met on the confirmation seeds \(the confirmation baseline missed it\)/.test((evalOn('met-base-missed', screen, 'met', false).vd || {}).why || ''), 'e2e: met on the confirmation seeds is said first, even when the confirmation baseline missed it');
  ok(D.vd && /as in the confirmation baseline/.test(D.vd.why), 'e2e: missed, as the confirmation baseline did -> said so');
  // Reuse: confirmation runs already made (an earlier --out, another
  // worker's 64-seed run) are read, not run again.
  const RU = evalOn('reuse', screen, 'clear', true, { confirmRuns: true });
  ok(RU.vd && RU.vd.verdict === 'confirmed' && RU.code === 1 && /128 of 128 runs reused from --confirm-runs/.test(RU.out), `e2e: confirmation runs from --confirm-runs are reused and judged (exit ${RU.code})`);
  // A change judged against its own base: the base tree's runs on the
  // confirmation seeds stand in for the reference baseline.
  const baseRunsMet = jsonl('base-met.jsonl', confRuns('met'));
  const baseRunsMissed = jsonl('base-missed.jsonl', confRuns('clear'));
  const baseRunsPart = jsonl('base-part.jsonl', confRuns('met', ['none']));
  const BM = evalOn('base-runs-met', screen, 'clear', true, { cb: baseRunsMet });
  ok(BM.vd && BM.vd.verdict === 'confirmed' && BM.vd.confirmBaselineMet && BM.code === 1, `e2e: a base tree's runs met it, the tip misses it on 64 seeds -> confirmed (exit ${BM.code})`);
  const BX = evalOn('base-runs-missed', screen, 'clear', true, { cb: baseRunsMissed });
  ok(BX.vd && BX.vd.verdict === 'not confirmed' && !BX.vd.confirmBaselineMet && BX.code === 0, `e2e: the base tree's runs missed it too -> not confirmed (exit ${BX.code})`);
  const BP = evalOn('base-runs-part', screen, 'clear', true, { cb: baseRunsPart });
  ok(BP.code === 2 && BP.vd && BP.vd.verdict === 'unjudged', `e2e: base runs without every arm -> unjudged, exit 2, never a pass (exit ${BP.code})`);
  const bfr = E.baselineFromRuns(fs.readFileSync(baseRunsMet, 'utf8').trim().split('\n').map(l => JSON.parse(l)), SPEC, SPEC.days);
  ok(bfr.goals.find(x => x.id === g.id).perPolicy.capable.met && !('playloop' in bfr.goals.find(x => x.id === g.id).perPolicy), 'baseline from runs: measured where every run is there, absent where none is');
  // Varied landing (Steve 2026-12-18: "Sims should vary."): the default,
  // judged against baselines measured under varied landing; a fixed baseline
  // is never compared with varied runs, nor the reverse.
  const vary = (r) => Object.assign({}, r, { start: { mode: 'varied', season: r.seed % 2 ? 'winter' : 'wet', region: r.seed % 2 ? 'eu_temperate' : 'sa_amazon' }, leanDays: r.seed % 2 ? 9 : 0 });
  const vRuns = jsonl('varied.jsonl', screen.map(vary));
  const vOut = path.join(tmp, 'varied');
  const V = spawnSync(process.execPath, [path.join(__dirname, 'goals-eval.js'), '--from', vRuns, '--goal', g.id, '--policies', 'capable', '--baseline', baseFile, '--confirm-baseline', cbFile(true), '--out', vOut, '--landing', 'varied'], { encoding: 'utf8', env: process.env, timeout: 120000 });
  let VR = null; try { VR = JSON.parse(fs.readFileSync(path.join(vOut, 'goals-report.json'), 'utf8')); } catch (e) { console.log('  no varied report: ' + (V.stdout || '').slice(-600) + (V.stderr || '').slice(-600)); }
  ok(V.status === 0 && VR && VR.landing === 'varied' && !(VR.screenSlips || []).length && !VR.confirmation && /baseline not comparable \(different seeds, days or landing\)/.test(V.stdout || ''), `e2e: varied runs are never screened against a fixed baseline: not comparable, no slip check, exit 0 (exit ${V.status})`);
  const BL = VR && VR.byLanding && VR.byLanding.capable;
  ok(!!BL && BL.season.winter && BL.season.wet && BL.season.winter.leanRuns === BL.season.winter.runs && BL.season.wet.leanRuns === 0 && BL.region.eu_temperate.runs === BL.season.winter.runs, 'e2e: varied landing reports the runs by start season and region, with lean days' + (BL ? ' ' + JSON.stringify(BL) : ''));
  const VF = spawnSync(process.execPath, [path.join(__dirname, 'goals-eval.js'), '--from', jsonl('fixed-for-varied.jsonl', screen), '--goal', g.id, '--policies', 'capable', '--baseline', baseFile, '--landing', 'varied'], { encoding: 'utf8', env: process.env, timeout: 120000 });
  ok(/not in /.test(VF.stdout || '') && /runs failed/.test(VF.stdout || ''), 'e2e: runs saved from a fixed landing are never read as varied ones');
  const vbFile = path.join(tmp, 'vbase.json');
  const VW = spawnSync(process.execPath, [path.join(__dirname, 'goals-eval.js'), '--from', jsonl('varied-met.jsonl', SPEC.seeds.flatMap(s => [rec('none', s), rec('skills', s, { residentDays: 420 })]).map(vary)), '--goal', g.id, '--policies', 'capable', '--landing', 'varied', '--write-baseline', '--baseline', vbFile, '--reference', 'test reference'], { encoding: 'utf8', env: process.env, timeout: 120000 });
  let VB = null; try { VB = JSON.parse(fs.readFileSync(vbFile, 'utf8')); } catch (e) { console.log('  no varied baseline: ' + (VW.stdout || '').slice(-600) + (VW.stderr || '').slice(-600)); }
  ok(VW.status === 0 && VB && VB.landing === 'varied' && VB.reference === 'test reference' && JSON.stringify(VB.seeds) === JSON.stringify(SPEC.seeds) && VB.goals[0].perPolicy.capable.met, `e2e: a varied baseline is written with its landing, seeds and reference (exit ${VW.status})`);
  // The default is varied: with no --landing (and no SIM_LANDING), varied
  // runs that miss the goal are screened against the varied baseline and
  // confirmed against the varied confirmation baseline.
  const vcbFile = write('vcb.json', { seeds: SPEC.confirm.seeds, days: SPEC.days, landing: 'varied', goals: [{ id: g.id, perPolicy: { capable: { met: true } } }] });
  const vAll = jsonl('varied-slip.jsonl', screen.map(vary).concat(confRuns('clear').map(vary)));
  const noLandEnv = Object.assign({}, process.env, { SIM_LANDING: '' });
  const VD = spawnSync(process.execPath, [path.join(__dirname, 'goals-eval.js'), '--from', vAll, '--goal', g.id, '--policies', 'capable', '--baseline', vbFile, '--confirm-baseline', vcbFile, '--out', path.join(tmp, 'vdef')], { encoding: 'utf8', env: noLandEnv, timeout: 120000 });
  let VDR = null; try { VDR = JSON.parse(fs.readFileSync(path.join(tmp, 'vdef', 'goals-report.json'), 'utf8')); } catch (e) { console.log('  no varied default report: ' + (VD.stdout || '').slice(-600) + (VD.stderr || '').slice(-600)); }
  ok(VD.status === 1 && VDR && VDR.landing === 'varied' && VDR.screenSlips.length === 1 && VDR.confirmation.verdicts[0].verdict === 'confirmed', `e2e: varied is the default, and a varied slip is screened and confirmed against the varied baselines (exit ${VD.status})`);
  const VX = spawnSync(process.execPath, [path.join(__dirname, 'goals-eval.js'), '--from', vAll, '--goal', g.id, '--policies', 'capable', '--baseline', vbFile, '--confirm-baseline', cbFile(true), '--landing', 'varied'], { encoding: 'utf8', env: process.env, timeout: 120000 });
  ok(VX.status === 2 && /no comparable confirmation baseline/.test(VX.stdout || ''), `e2e: a fixed confirmation baseline never judges a varied slip: unjudged, exit 2 (exit ${VX.status})`);
  ok(E.confirmPlan([{ id: g.id, pol: 'capable' }], SPEC, SPEC.days, 'varied').every(j => j.landing === 'varied') && E.confirmPlan([{ id: g.id, pol: 'capable' }], SPEC, SPEC.days).every(j => j.landing === 'fixed'), 'confirmation runs land as the screen did');
  fs.rmSync(tmp, { recursive: true, force: true });
}
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
