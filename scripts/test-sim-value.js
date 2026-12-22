#!/usr/bin/env node
// The sim-value evals (scripts/sim-value.js; docs/EVALUATION.md, "What the
// sims can tell us"). Steve 2026-12-16 asked whether there is value in the
// sims we are not getting. Proves:
// - the catalog comes from the data files, the ontology and the source (new
//   content is covered without editing the tool);
// - coverage lists zero-reach items, policy-only reach and ids the catalog
//   lacks;
// - pick-vs-outcome compares within each policy (a policy that takes
//   everything says nothing about taking), drops runs that ended before a
//   gained item's landmark day, and flags broken-strong and traps;
// - the seed/policy decomposition puts the variance where it is;
// - run enders are grouped by phase, with the Haven's loss and its causes;
// - the probe reads fights, loot, NPC casts, builds and the lost Haven off a
//   fixture, and leaves a real run unchanged (same end with and without it);
// - pack rows count by canonical id (itemId, plantId, base id), never by
//   display name or instance id;
// - a fight's result is read as the game ends it: routed (the monsters were
//   driven off) is not a loss;
// - each fight carries what the bearer brought (allies, named build,
//   abilities), read as it starts, and the late fights split by it;
// - the first-run player reaches the game only through the play loop's
//   surface and its two cards, taps any offer (not always the first), and
//   plays real days with no errors.
// Usage: node scripts/test-sim-value.js
'use strict';
const fs = require('fs');
const path = require('path');
const cp = require('child_process');
const ROOT = path.join(__dirname, '..');
const L = require('./lib/sim-value-lib');
const { finish, observe } = require('./sim-value-probe');
const NV = require('./policies/naive');

let pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; console.log('ok - ' + name); }
  else { fail++; console.log('FAIL - ' + name + (extra ? ' :: ' + extra : '')); }
}
const near = (a, b, e = 0.01) => a != null && Math.abs(a - b) <= e;

// Real runs first (child processes: one harness per process), in parallel.
const probe = (env) => new Promise((resolve) => {
  const child = cp.spawn(process.execPath, [path.join(__dirname, 'sim-value-probe.js')], { env: Object.assign({}, process.env, env), stdio: ['ignore', 'pipe', 'pipe'] });
  let out = '', err = '';
  child.stdout.on('data', d => { out += d; });
  child.stderr.on('data', d => { err = (err + d).slice(-1500); });
  child.on('exit', (code) => { try { resolve(JSON.parse(out)); } catch (e) { resolve({ error: 'exit ' + code + ': ' + err }); } });
});
const runs = Promise.all([
  probe({ SEED: '7', POLICY: 'capable', DAYS: '6' }),
  probe({ SEED: '7', POLICY: 'capable', DAYS: '6', NO_OBSERVER: '1' }),
  probe({ SEED: '7', POLICY: 'naive', DAYS: '6' }),
  // Seed 71003 lands in the temperate European fall when the landing varies.
  probe({ SEED: '71003', POLICY: 'capable', DAYS: '4', SIM_LANDING: 'varied', SV_ARM: 'sits-off', TABLE_LATE_SIT: '0' }),
]);

(async () => {
  // 1. The catalog.
  const cat = L.catalog(ROOT);
  const D = (f) => JSON.parse(fs.readFileSync(path.join(ROOT, 'src/data', f + '.json'), 'utf8'));
  ok('monsters and abilities come from their data files', cat.groups.monsters.length === D('monsters').length && cat.groups.abilities.length === D('abilities').length);
  ok('god paths, subclasses and gods come from godpaths.json', cat.groups.paths.length === Object.keys(D('godpaths').paths).length && cat.groups.subclasses.includes('berserker') && cat.groups.gods.includes('one_person_army'));
  const sys = cat.systems.find(s => s.id === 'abilityActions');
  ok('systems come from the modules\' @ontology headers with their provided functions', !!sys && sys.fns.includes('useAbility') && cat.groups.systems.length > 100, sys && sys.fns.join(','));
  ok('signals include tele() and teleMilestone() types from the source', cat.groups.signals.includes('combat_start') && cat.groups.signals.includes('ability_used'));
  ok('conversation beats come from convo-beats.js', cat.groups.beats.includes('feeling'));

  // 2. Coverage on a fixture.
  const tiny = { groups: Object.fromEntries(Object.keys(L.GROUPS).map(g => [g, []])) };
  tiny.groups.contests = ['pit', 'duel', 'lies'];
  const reach = (fired) => ({ contests: { fired, won: {} } });
  const cov = L.coverage([
    { policy: 'a', seed: 1, reach: reach({ pit: 2, duel: 1 }) },
    { policy: 'b', seed: 1, reach: reach({ pit: 1, ghost: 1 }) },
  ], tiny);
  const C = cov.groups.contests;
  ok('an item no run reached is listed as zero-reach', C.zero.length === 1 && C.zero[0] === 'lies', JSON.stringify(C.zero));
  ok('an item one policy reached names the policies that did not', C.partial.length === 1 && C.partial[0].id === 'duel' && C.partial[0].notBy.join() === 'b', JSON.stringify(C.partial));
  ok('reach counts runs and totals', C.measures.fired.per.pit.runs === 2 && C.measures.fired.per.pit.count === 3);
  ok('an id the catalog does not list is reported', C.uncatalogued.join() === 'ghost');

  // 3. Pick against outcome.
  const row = (policy, seed, picked, kept, days, offered = true) => ({ policy, seed, outcome: { won: false, havenKept: kept, days }, picks: { offered: offered ? { x: 3 } : {}, picked: picked ? { x: 3 } : {} } });
  const strong = [];
  for (let i = 0; i < 8; i++) { strong.push(row('a', i, true, true, 150)); strong.push(row('a', 100 + i, false, false, 60)); }
  const pw = L.pickWin(strong, { seed: 1 });
  ok('picked runs that keep the Haven against passed runs that lose it: broken-strong', pw.abilities.x.flag === 'broken-strong' && near(pw.abilities.x.havenKept.diff, 1) && pw.abilities.x.pickRate === 0.5, JSON.stringify(pw.abilities.x));
  const trap = strong.map(r => Object.assign({}, r, { outcome: { won: false, havenKept: !r.outcome.havenKept, days: 210 - r.outcome.days } }));
  ok('the reverse is a trap', L.pickWin(trap, { seed: 1 }).abilities.x.flag === 'trap');
  // 6 of 10 picked runs keep the Haven against 5 of 10 passed: noise, not a power.
  const small = [];
  for (let i = 0; i < 10; i++) { small.push(row('a', i, true, i < 6, 100)); small.push(row('a', 50 + i, false, i < 5, 100)); }
  const sm = L.pickWin(small, { seed: 1 }).abilities.x;
  ok('a small difference in twenty runs is not a flag (the permutation test)', sm.flag === 'no-clear-effect' && sm.havenKept.p > 0.3, JSON.stringify(sm.havenKept));
  ok('too few runs on a side says so', L.pickWin(strong.slice(0, 6), { seed: 1 }).abilities.x.flag === 'too-few');
  // Simpson: policy a always picks and loses, policy b never picks and wins.
  const simpson = [];
  for (let i = 0; i < 8; i++) { simpson.push(row('a', i, true, false, 60)); simpson.push(row('b', i, false, true, 150)); }
  const sp = L.pickWin(simpson, { seed: 1 }).abilities.x;
  ok('the comparison stays within each policy (no Simpson\'s-paradox verdict)', sp.havenKept.diff === null && sp.flag === 'too-few', JSON.stringify(sp.havenKept));
  // Landmark: a gained synergy at day 40; runs that ended before day 40 are out.
  const g = [];
  for (let i = 0; i < 6; i++) g.push({ policy: 'a', seed: i, outcome: { havenKept: true, days: 150 }, gained: { synergy: { s: 40 } } });
  for (let i = 0; i < 6; i++) g.push({ policy: 'a', seed: 10 + i, outcome: { havenKept: true, days: 150 }, gained: { synergy: {} } });
  for (let i = 0; i < 6; i++) g.push({ policy: 'a', seed: 20 + i, outcome: { havenKept: false, days: 20 }, gained: { synergy: {} } });
  const lm = L.pickWin(g, { seed: 1 }).gained.synergy.s;
  ok('a gained item compares only runs still going at its landmark day', lm.landmark === 40 && lm.nWith === 6 && lm.nWithout === 6 && near(lm.havenKept.diff, 0), JSON.stringify([lm.landmark, lm.nWith, lm.nWithout, lm.havenKept]));
  ok('a won run survived its whole length (a win ends the run early)', L.survived({ days: 150, outcome: { won: true, days: 118 } }) === 150 && L.survived({ days: 150, outcome: { won: false, days: 60 } }) === 60);
  const w = L.wilson(5, 10);
  ok('Wilson interval', near(w[0], 0.237) && near(w[1], 0.763), JSON.stringify(w));

  // 4. Seed against choice.
  const mat = (f) => { const rows = []; for (const s of [1, 2, 3, 4]) for (const p of ['a', 'b', 'c']) rows.push({ seed: s, policy: p, landing: 'l' + (s % 2), outcome: { won: false, havenKept: true, days: f(s, p) } }); return rows; };
  const bySeed = L.seedPolicy(mat((s) => s * 10)).outcomes.days;
  const byPol = L.seedPolicy(mat((s, p) => ({ a: 10, b: 50, c: 90 })[p])).outcomes.days;
  ok('days that depend only on the seed: the seed explains all of it', near(bySeed.seed, 1) && near(bySeed.policy, 0), JSON.stringify(bySeed));
  ok('days that depend only on the policy: the policy explains all of it', near(byPol.policy, 1) && near(byPol.seed, 0), JSON.stringify(byPol));

  // 5. What ends runs.
  const en = L.runEnders([
    { policy: 'a', seed: 1, outcome: { havenKept: false, days: 40, runEnd: 'village-lost:scattered', lostWhy: 'scattered', lastDeaths: ['starvation'] }, deaths: [{ day: 10, cause: 'the wild', bearer: true }, { day: 38, cause: 'starvation', bearer: false }], fights: [{ wave: 1, result: 'won', hpLost: 10, kills: 1, lootTier: 0 }, { wave: 2, result: 'lost', hpLost: 50, deaths: 1, lootTier: 3 }] },
    { policy: 'a', seed: 2, outcome: { havenKept: true, days: 150 }, deaths: [{ day: 120, cause: 'The Redactor', bearer: true }], fights: [] },
  ]);
  ok('runs end by phase: a Haven scattered on day 40 is a mid-game loss', en.phases.mid.havenLost === 1 && en.phases.mid.havenLostWhy.scattered === 1 && en.phases.early.havenLost === 0 && en.phases.mid.topLastDeaths[0].cause === 'starvation');
  ok('deaths by phase: day 10 early, day 38 mid, day 120 late', en.phases.early.bearerDeaths === 1 && en.phases.mid.humanDeaths === 1 && en.phases.late.topBearerCauses[0].cause === 'The Redactor');
  const fb = L.fightsWithBearerDeaths({ deaths: [{ day: 7, cause: 'the wild', bearer: true }], fights: [{ day: 7, result: 'won' }, { day: 7, result: 'lost' }, { day: 8, result: 'lost' }] });
  ok('a bearer killed in a fight (recorded after combat_end) is that day\'s lost fight', fb[1].bearerDied && !fb[0].bearerDied && !fb[2].bearerDied, JSON.stringify(fb));
  const ro = L.runEnders([{ policy: 'a', seed: 3, outcome: { havenKept: true, days: 150 }, deaths: [], fights: [{ wave: 1, result: 'won', lootTier: 1 }, { wave: 3, result: 'routed' }, { wave: 3, result: 'routed' }, { wave: 3, result: 'lost' }, { wave: 3, result: 'fled' }] }]);
  ok('driving monsters off (routed) is not a loss; fleeing and losing are told apart', ro.waves[3].risk.lossRate === 0.25 && ro.waves[3].risk.fledRate === 0.25 && ro.waves[3].reward.droveOffRate === 0.5 && ro.waves[3].results.routed === 0.5, JSON.stringify(ro.waves[3]));
  const fc = L.fightContext([
    { policy: 'a', seed: 1, outcome: { won: true, havenKept: true }, deaths: [], fights: [{ wave: 3, result: 'won', allies: 2, build: 'brawler/berserker', abilities: 6 }, { wave: 3, result: 'won', allies: 1, build: 'brawler', abilities: 4 }, { wave: 1, result: 'lost', allies: 0, build: null, abilities: 0 }] },
    { policy: 'b', seed: 1, outcome: { won: false, havenKept: false }, deaths: [], fights: [{ wave: 4, result: 'lost', allies: 0, build: null, abilities: 1 }, { wave: 3, result: 'routed', allies: 0, build: null, abilities: 2 }, { wave: 3, result: 'lost' }] },
  ], 3);
  const FC = fc.cuts;
  ok('late fights split by build, allies and run outcome (wave 1 left out; old records without context counted apart)',
    fc.fights === 5 && fc.withContext === 4 && FC.build['named build'].results.won === 1 && FC.build["no build"].results.lost === 0.5 && FC.allies.alone.fights === 2 && FC.allies['2+ allies'].fights === 1
    && FC.buildAndAllies['named build, with allies'].fights === 2 && FC.runOutcome['run won'].fights === 2 && FC.path.brawler.fights === 2 && FC.abilities['6+'].fights === 1, JSON.stringify(fc));
  ok('risk and reward per wave', en.waves[2].risk.lossRate === 1 && en.waves[2].reward.lootTierPerFight === 3 && en.waves[2].verdict === 'high risk, high reward' && en.waves[1].verdict === 'the baseline', JSON.stringify(en.waves[2]));

  // 6. The probe on a fixture world.
  const tel = [
    { type: 'region_start', day: 1, region: 'r1', landing: 'l1' },
    { type: 'combat_start', day: 5, vs: 'cliffhanger', wave: 1, php: 100 },
    { type: 'death', day: 5, kind: 'monster', who: 'cliffhanger' },
    { type: 'combat_end', day: 5, result: 'won', php: 70 },
    { type: 'person_trust', day: 5 },
    { type: 'loot_dropped', day: 5, id: 'death_mask', tier: 3 },
    { type: 'combat_brain_cast', day: 6, ability: 'rage', who: 'v1' },
    { type: 'class_recognized', day: 7, who: 'player', path: 'brawler', subclass: 'berserker' },
    { type: 'contest_end', day: 8, id: 'pit', outcome: 'won' },
    { type: 'death', day: 38, kind: 'villager', cause: 'starvation', player: false },
    { type: 'death', day: 39, kind: 'villager', cause: 'The Redactor', player: true },
  ];
  const G = { over: true, won: false, villageLost: true, villagerId: 'p', state: { scholar: { day: 40, health: 0, prog: { table: {} } }, telemetry: tel, runEnd: { reason: 'village-lost', why: 'scattered', day: 40 }, codex: { monsters: {} }, village: { roster: [] } } };
  const A = { calls: {}, offered: {}, picked: {}, playerUse: {}, beats: {}, held: {}, playerHeld: {}, syn: {}, items: {}, pending: {}, gods: {}, playerGods: {}, wave: { 1: 1 } };
  const rec = finish(G, A, cat, 150, { seed: 1, policy: 'x' });
  const f0 = rec.fights[0] || {};
  ok('a fight: kills inside it, HP lost and the loot that dropped after it', f0.kills === 1 && f0.hpLost === 30 && f0.loot === 1 && f0.lootTier === 3 && f0.result === 'won', JSON.stringify(f0));
  ok('a villager\'s cast counts as an ability used', rec.reach.abilities.used.rage === 1);
  ok('the bearer\'s recognized class is its build', rec.gained.build['brawler/berserker'] === 7 && rec.reach.paths.playerRecognized.brawler === 1);
  ok('monsters killed and the monster that killed a person', rec.reach.monsters.killed.cliffhanger === 1 && rec.reach.monsters.killedPeople.redactor === 1);
  ok('a lost Haven, why, and the deaths before it', rec.outcome.havenKept === false && rec.outcome.lostWhy === 'scattered' && rec.outcome.lastDeaths.includes('starvation') && rec.deaths.filter(d => d.bearer).length === 1 && rec.outcome.days === 40);
  ok('contests won are read', rec.reach.contests.won.pit === 1 && rec.landing === 'l1');
  G.state.telemetry.push({ type: 'godpath_deed', day: 9, who: 'v1', event: 'outmatched_escape' });
  const A2 = Object.assign({}, A, { lean: { 1: 0, 2: 1, 3: 1 }, coheld: { rain_catcher: 4 }, foods: { blackberry: 3 }, fightCtx: { 1: { party: 2, build: 'brawler/berserker', abilities: 5, god: null } } });
  const rec2 = finish(G, A2, cat, 150, { seed: 1, policy: 'x' });
  ok('a fight carries the context read at its start (by telemetry index)', rec2.fights[0].allies === 2 && rec2.fights[0].build === 'brawler/berserker' && rec2.fights[0].abilities === 5 && rec2.fights[0].pack === 0 && rec2.reach.foods.held.blackberry === 3, JSON.stringify(rec2.fights[0]));
  ok('lean days counted from the days seen, with the landing and the ended run\'s game day', rec2.lean.days === 2 && rec2.lean.seen === 3 && rec2.outcome.gameDay === 40, JSON.stringify([rec2.lean, rec2.outcome.gameDay]));
  ok('days a synergy\'s legs were held together, and god deeds by the god they serve', rec2.reach.synergies.coheld.rain_catcher === 4 && rec2.reach.gods.deed.the_between === 1 && cat.godDeed.outmatched_escape === 'the_between', JSON.stringify([rec2.reach.synergies.coheld, rec2.reach.gods.deed]));

  // Pack rows by canonical id.
  const ci = (row) => { const c = L.canonicalItem(row, cat); return c && c.group + ':' + c.id; };
  ok('pack rows count by canonical id, not display name or instance id',
    ci({ plantId: 'blackberry', name: 'Blackberry', kcalEach: 5 }) === 'foods:blackberry'
    && ci({ plantId: 'meat_belltoad', foodKind: 'meat', name: 'Something (carcass)' }) === 'foods:meat_belltoad'
    && ci({ itemId: 'pemmican', name: 'Pemmican' }) === 'foods:pemmican'
    && ci({ itemId: 'audience_token', id: 'audience_token_mgpspjgr_9130', name: 'Audience token' }) === 'items:audience_token'
    && ci({ id: 'alien_boots_mgpspi31_977', name: 'Alien boots' }) === 'items:alien_boots'
    && ci({ name: 'Canned beans', kcalEach: 300 }) === 'foods:canned_beans'
    && ci({ name: 'Trail mix', kcalEach: 400 }) === 'foods:name:Trail mix'
    && ci({ material: 'bark', name: 'Bark strip', kcalEach: 0 }) === 'other:bark'
    && ci({ material: 'fiber', name: 'Plant fiber', kcalEach: 0 }) === 'items:fiber'
    && ci({ plantId: 'whispering_compass', name: 'Whispering Compass', kcalEach: 0, units: 1 }) === 'items:whispering_compass',
    [ci({ plantId: 'blackberry', name: 'Blackberry', kcalEach: 5 }), ci({ name: 'Canned beans', kcalEach: 300 }), ci({ id: 'alien_boots_mgpspi31_977' })].join(' '));
  ok('the food catalog comes from plants, animals, edible monsters and food items', cat.groups.foods.includes('blackberry') && cat.groups.foods.includes('meat_belltoad') && cat.groups.foods.includes('pemmican'));

  // The fight-context reader, on a stand-in Game.
  const FG = { state: { scholar: { day: 9, abilities: [{ id: 'a1' }, { id: 'a2' }] }, telemetry: [] }, holderGod: () => null,
    tele(type, d) { this.state.telemetry.push(Object.assign({ type }, d)); },
    tbfight: { fighters: [{ kind: 'monster', alive: true }, { kind: 'monster', alive: true }, { kind: 'villager', alive: true }, { kind: 'player', alive: true }] } };
  const keepS = globalThis.Scattering;
  globalThis.Scattering = Object.assign({}, keepS, { Godpath: { godpathClass: (w) => (w === 'player' ? { path: 'brawler', subclass: 'berserker' } : null) } });
  const ob = observe(FG, { systems: [], groups: { abilities: [] } });
  FG.tele('combat_start', { vs: 'x', pack: 2 });
  FG.tele('combat_end', { result: 'won' });
  globalThis.Scattering = keepS;
  const fx = ob.A.fightCtx[0] || {};
  // A god's final ability is held by holding the god.
  const GG = { state: { scholar: { day: 4, abilities: [] }, village: { roster: ['v1'] }, telemetry: [] }, villagerId: 'p', holderGod: (w) => (w === 'player' || w === 'v1' ? 'unkillable' : null) };
  const og = observe(GG, { systems: [], groups: { abilities: ['phoenix_clause'] }, godFinal: cat.godFinal });
  og.sample();
  ok('a god\'s final ability counts as held by whoever holds the god (phoenix_clause by unkillable)', cat.godFinal.phoenix_clause === 'unkillable' && og.A.playerHeld.phoenix_clause === 4 && og.A.held.phoenix_clause === 2, JSON.stringify([cat.godFinal, og.A.playerHeld, og.A.held]));
  ok('at a fight\'s start the probe reads the allies (not the monsters), the named build and the abilities held', fx.party === 1 && fx.build === 'brawler/berserker' && fx.abilities === 2 && FG.state.telemetry.length === 2, JSON.stringify(ob.A.fightCtx));

  // 7. The first-run player.
  const src = fs.readFileSync(path.join(ROOT, 'scripts/policies/naive.js'), 'utf8').replace(/\r\n/g, '\n');
  const s0 = src.indexOf('function naiveSurface(Game) {'), s1 = src.indexOf('\n}\n', s0);
  const outside = (src.slice(0, s0) + src.slice(s1)).replace(/\/\/.*$/gm, '');
  const reachGame = [...outside.matchAll(/\bGame\.(\w+)/g)].map(m => m[1]);
  ok('the first-run player reaches Game only through its surface', s0 > 0 && reachGame.length === 0, reachGame.join(','));
  const st = { scholar: { day: 3, abilities: [], abilityChoices: [{ id: 'a' }, { id: 'b' }, { id: 'c' }] } };
  let took = null;
  const P = { st: () => st, chooseAbility: (id) => { took = id; st.scholar.abilityChoices = null; }, keepAbilities: () => {} };
  const keep = global.__policyRandom;
  global.__policyRandom = () => 0.9;
  NV.answerOffer(P, {});
  global.__policyRandom = keep;
  ok('it taps any offer the card shows, not always the first', took === 'c', took);

  // 8. Landing, endings and run length (the arcs read) on fixtures.
  const arc = (seed, o, start, lean, arm) => ({ policy: 'reference', seed, arm: arm || null, start, lean: { days: lean, seen: 30 }, outcome: Object.assign({ won: false, over: true, havenKept: true }, o), counters: o.lastChance ? { plTableLastChance: 1 } : {} });
  const fx8 = { mode: 'fixed', region: 'na_eastern_woodlands', season: 'fall' };
  const vw = { mode: 'varied', region: 'eu_temperate', season: 'winter' }, vs = { mode: 'varied', region: 'sa_amazon', season: 'wet' };
  const AR = L.arcs([
    arc(1, { won: true, gameDay: 90, tableResult: 'won' }, fx8, 0),
    arc(2, { gameDay: 126, tableResult: 'downgraded' }, fx8, 0),
    arc(3, { gameDay: 125, tableResult: 'downgraded', lastChance: true }, fx8, 0),
    arc(4, { over: false, gameDay: 150 }, fx8, 0),
    arc(1, { gameDay: 60, havenKept: false, runEnd: 'village-lost:scattered' }, vw, 20),
    arc(2, { won: true, gameDay: 110, tableResult: 'won' }, vs, 0),
    arc(3, { gameDay: 70, havenKept: false, runEnd: 'village-lost:scattered' }, vw, 12, 'sits-off'),
  ]);
  const gF = AR.groups['reference | fixed'], gV = AR.groups['reference | varied'], gA = AR.groups['reference | varied/sits-off'];
  ok('arcs: one group per policy and variant (landing mode, arm)', !!gF && !!gV && !!gA && gF.runs === 4 && gV.runs === 2 && gA.runs === 1, Object.keys(AR.groups).join(','));
  ok('arcs: the win rate with its interval, against the 35-60% band', gF.won === 1 && gF.winRate === 0.25 && gF.winCI[0] < 0.25 && gF.winCI[1] > 0.25 && AR.band.join() === '0.35,0.6' && gF.band === 'within or unclear', JSON.stringify([gF.winRate, gF.winCI, gF.band]));
  ok('arcs: the ending mix names the Table endings and the alive', gF.ends.won === 1 && gF.ends['table:downgraded'] === 2 && gF.ends['alive at the cap'] === 1, JSON.stringify(gF.ends));
  ok('arcs: run length over ended runs only, with the 124-128 bunch and last-chance sits', gF.endedRuns === 3 && gF.endDayMedian === 125 && gF.endedDays124to128 === 2 && gF.lastChanceRuns === 1 && gF.alive === 1, JSON.stringify([gF.endedRuns, gF.endDayMedian, gF.endedDays124to128, gF.lastChanceRuns]));
  ok('arcs: lean days and the cut by start season and region', gV.leanRuns === 1 && gV.leanDaysMean === 10 && gV.bySeason.winter.havenLost === 1 && gV.bySeason.wet.won === 1 && gV.byRegion.eu_temperate.leanRuns === 1 && gF.bySeason.fall.runs === 4, JSON.stringify([gV.bySeason, gV.byRegion]));
  ok('a run with a landing or arm other than the default is its own variant', L.variantOf({ start: { mode: 'fixed' } }) === 'fixed' && L.variantOf({}) === 'fixed' && L.variantOf({ start: { mode: 'varied' }, arm: 'sits-off' }) === 'varied/sits-off');
  // loadRows reads several panels and keeps each variant apart for every read.
  const SV = require('./sim-value');
  const tdir = fs.mkdtempSync(path.join(require('os').tmpdir(), 'sv-arcs-'));
  try {
    for (const [d, r] of [['p1', arc(1, { gameDay: 80 }, fx8, 0)], ['p2', arc(1, { gameDay: 80 }, vw, 3)]]) {
      fs.mkdirSync(path.join(tdir, d, 'raw'), { recursive: true });
      fs.writeFileSync(path.join(tdir, d, 'raw', 'reference-1.json'), JSON.stringify(r));
    }
    const rows = SV.loadRows(path.join(tdir, 'p1') + ',' + path.join(tdir, 'p2'));
    ok('loadRows reads several panels; a varied run reads as reference@varied with its base policy kept', rows.length === 2 && rows.map(r => r.policy).sort().join() === 'reference,reference@varied' && rows.find(r => r.policy === 'reference@varied').basePolicy === 'reference', rows.map(r => r.policy).join());
    ok('a run file names its landing and arm', path.basename(SV.runFile('raw', 'capable', 5, 'varied', 'sits-off')) === 'capable-5@varied#sits-off.json' && path.basename(SV.runFile('raw', 'capable', 5, 'fixed', null)) === 'capable-5.json');
    // Steve 2026-12-18: "Sims should vary." A panel lands varied unless asked.
    ok('a panel lands varied by default; LANDING=fixed and both stay available', SV.landingsOf({}).join() === 'varied' && SV.landingsOf({ LANDING: 'fixed' }).join() === 'fixed' && SV.landingsOf({ LANDING: 'both' }).join() === 'fixed,varied');
  } finally { fs.rmSync(tdir, { recursive: true, force: true }); }

  const [obs, raw, nv, land] = await runs;
  ok('a fixed run reads its landing: the eastern woodland in fall, Oct 14', !obs.error && obs.start && obs.start.mode === 'fixed' && obs.start.region === 'na_eastern_woodlands' && obs.start.season === 'fall' && obs.start.startDate === '10-14' && obs.lean.seen > 0, JSON.stringify([obs.start, obs.lean]));
  ok('a varied run reads where and when its seed landed, its arm and its bot switches', !land.error && land.start.mode === 'varied' && land.start.region === 'eu_temperate' && land.start.season === 'fall' && land.start.startDate !== '10-14' && land.arm === 'sits-off' && land.knobs.TABLE_LATE_SIT === '0' && land.outcome.gameDay >= 4, land.error || JSON.stringify([land.start, land.arm, land.knobs, land.outcome]));
  ok('the probe ran a real run', !obs.error && !!obs.fingerprint && obs.reach && obs.reach.signals, obs.error);
  ok('the observer leaves the run unchanged (same end without it)', !raw.error && JSON.stringify(obs.fingerprint) === JSON.stringify(raw.fingerprint), JSON.stringify([obs.fingerprint, raw.fingerprint]));
  ok('the first-run player plays real days with no errors', !nv.error && (nv.counters.nvJourneys || 0) >= 3 && !(nv.policyErrors || []).length, nv.error || JSON.stringify([nv.counters, nv.policyErrors]));

  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e && e.stack || e); process.exit(1); });
