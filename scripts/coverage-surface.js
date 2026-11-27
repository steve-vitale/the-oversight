#!/usr/bin/env node
'use strict';
// coverage-surface.js: which player-facing systems does a bot actually use?
//
// The regression guard for "bots use the whole game" (Steve: "Auditing for any
// dead spots in feature usage?"). For a policy over seeds it reports, per
// player-facing system, how many runs used it and how often, and prints the
// NEVER list: systems the policy did not touch in any run.
//
//   SEEDS=190391-190406 POLICIES=capable,reference DAYS=150 JOBS=8 \
//   OUT=/path/outside/the/repo/coverage.json node scripts/coverage-surface.js
//   SCORECARD=1 also prints the scorecard for the same runs (one panel, two reads).
//
// How it counts. A "use" is a call to one of a system's Game functions made
// by the policy itself: the call happens while a policy hook is running
// (the harness's ctx._verbOrigin === 'policy') and is not nested inside
// another player verb. Calls the game makes for itself (a villager's turn,
// the night, a verb's own internals) are not uses. The count is CALLS, not
// proven effects: several verbs return null on success and a structured
// refusal is truthy, so `truthy` is reported beside `calls` as a hint and
// nothing more. Read a system as "the bot reached for it", then check the
// policy's own counters for what it got.
//
// Read-only: every wrapper passes arguments, `this` and the return value
// through unchanged, draws no randomness and writes nothing into Game.state.
// The tally lives on a non-enumerable Game.__coverage (never saved).
// scripts/godpath/test-coverage-surface.js proves the neutrality on a real
// run and the arithmetic on fixtures.
//
// Adding a system: one row in SURFACE. `fns` are Game function names (dotted
// for sub-objects, e.g. 'nomadDrive.villageTap'); a row may narrow a shared
// function with `when(args, Game)` (e.g. useAbility outside a fight) and name
// a sub-key with `sub(args, Game)` (e.g. which task was assigned).
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawn } = require('child_process');

const inFight = (G) => { try { return !!(G.tbfight && !G.tbfight.over); } catch (e) { return false; } };
const arg0 = (a) => String(a[0] == null ? '?' : a[0]).slice(0, 40);
const arg1 = (a) => String(a[1] == null ? '?' : a[1]).slice(0, 40);

// group, id, label, fns[, when][, sub]
const SURFACE = [
  // ---- beats: asked of the player; unanswered ones time out against Haven
  { g: 'beats', id: 'raid_defense', label: 'answer raiders at the treeline', fns: ['answerRaidDefense'], sub: arg0 },
  { g: 'beats', id: 'beg', label: 'answer a begging village', fns: ['answerBeg'], sub: arg0 },
  { g: 'beats', id: 'succession', label: 'answer a contested succession', fns: ['answerSuccession'], sub: arg0 },
  { g: 'beats', id: 'petition', label: 'petitioners: interview, moot, vote', fns: ['answerPetition', 'petitionInterview', 'conductPetitionMoot'] },
  { g: 'beats', id: 'lingerer', label: 'lingering raiders: endure or sortie', fns: ['answerLingerer'], sub: arg0 },
  { g: 'beats', id: 'relief', label: 'crisis relief (triage, rations, hunt)', fns: ['answerRelief'], sub: arg0 },
  { g: 'beats', id: 'aid_quest', label: 'System aid quest', fns: ['answerAidQuest', 'handInAidQuest', 'abandonAidQuest'] },
  { g: 'beats', id: 'aid_neighbors', label: 'neighbor aid (offer, beg, call for help)', fns: ['answerAidOffer', 'answerAidBeg', 'callForHelp', 'requestAid', 'repayAidDebt'] },
  { g: 'beats', id: 'system_favor', label: 'the System collects its favor', fns: ['answerSystemFavor'], sub: arg0 },
  { g: 'beats', id: 'justice', label: 'justice: answer a confrontation', fns: ['justiceRespond'], sub: arg0 },
  { g: 'beats', id: 'moot', label: 'vote in a moot', fns: ['mootVote'] },
  { g: 'beats', id: 'membership', label: 'applications to join Haven', fns: ['acceptApplication', 'refuseApplication'] },
  { g: 'beats', id: 'link_calls', label: 'linked-village calls (demand, trade call, crisis, renegotiation)', fns: ['answerDemand', 'answerTradeCall', 'answerCovenantCrisis', 'answerRenegotiation', 'answerDefenseCall'] },
  { g: 'beats', id: 'scale_choices', label: 'counter / accord / national / global choices', fns: ['answerCounter', 'answerAccord', 'answerNationalChoice', 'answerGlobalChoice'] },
  { g: 'beats', id: 'pods', label: 'the pods (speak, ask, jackpot)', fns: ['podAnswer', 'podAsk', 'podJackpotChoose'] },
  // ---- food economy
  { g: 'food', id: 'forage', label: 'forage', fns: ['doAction'], when: (a) => a[0] === 'forage' },
  { g: 'food', id: 'hunt', label: 'hunt animals (stalk, strike)', fns: ['huntAnimal', 'stalkAnimal'] },
  { g: 'food', id: 'fish', label: 'fish personally', fns: ['fish'] },
  { g: 'food', id: 'trap', label: 'set traps', fns: ['setTrap'] },
  { g: 'food', id: 'cook', label: 'cook', fns: ['cookFood', 'cookAll', 'cookInTent'] },
  { g: 'food', id: 'preserve', label: 'preserve food (smoke, pemmican, render fat)', fns: ['preserveFood', 'makePemmican', 'renderFat'] },
  { g: 'food', id: 'butcher', label: 'clean a carcass', fns: ['cleanCarcass'] },
  { g: 'food', id: 'garden', label: 'garden (plot, sow, tend, harvest)', fns: ['makePlot', 'sowPlot', 'tendGarden', 'harvestGarden', 'cultivateGarden'] },
  { g: 'food', id: 'pantry', label: 'pantry (donate, take)', fns: ['donateToPantry', 'stockPantry', 'takeFromPantry', 'takeFromPantryBulk'] },
  { g: 'food', id: 'water', label: 'water (fill, boil)', fns: ['fillWater', 'boilWater'] },
  { g: 'food', id: 'filter_water', label: 'filter water', fns: ['filterWater'] },
  { g: 'food', id: 'assign', label: 'assign villagers to work', fns: ['assignTask'], sub: arg1 },
  // ---- knowledge
  { g: 'knowledge', id: 'experiment', label: 'experiment before identifying (test, try)', fns: ['testCautiously', 'experimentWith', 'testMonsterMeat'] },
  { g: 'knowledge', id: 'observe', label: 'watch fauna / examine closely', fns: ['watchFauna', 'examineCell'] },
  { g: 'knowledge', id: 'ask_specialist', label: 'ask a specialist', fns: ['askSpecialist'] },
  { g: 'knowledge', id: 'ask_about', label: 'ask a villager about something', fns: ['askAbout'] },
  { g: 'knowledge', id: 'knowledge_trade', label: 'trade / combine knowledge', fns: ['tradeKnowledge', 'combineKnowledge'] },
  { g: 'knowledge', id: 'books', label: 'read books', fns: ['readBook'] },
  { g: 'knowledge', id: 'teach', label: 'teach villagers', fns: ['teachPlant', 'teachAbilitySkill'] },
  { g: 'knowledge', id: 'village_codex', label: 'study the village codex', fns: ['studyVillageCodex'] },
  // ---- making and using things
  { g: 'craft', id: 'craft', label: 'craft', fns: ['craft'], sub: arg0 },
  { g: 'craft', id: 'consumables', label: 'use an item from the pack', fns: ['useItem'] },
  { g: 'craft', id: 'medicine', label: 'medicine and treatment', fns: ['useMedicine', 'treatDisease', 'treatVillager', 'tendVillager', 'removeTick'] },
  { g: 'craft', id: 'folk_remedy', label: 'folk remedies', fns: ['folkRemedy'], sub: arg0 },
  { g: 'craft', id: 'fire', label: 'make a fire', fns: ['makeFire', 'lightTentFire'] },
  { g: 'craft', id: 'shelter', label: 'build a shelter', fns: ['buildShelter'] },
  { g: 'craft', id: 'wear_gear', label: 'wear / wield gear', fns: ['equip', 'equipAccessory', 'unequip'] },
  { g: 'craft', id: 'packages', label: 'open a fan package', fns: ['openFanPackage'] },
  // ---- abilities and builds
  { g: 'abilities', id: 'ability_combat', label: 'ability actions in a fight', fns: ['useAbility'], when: (a, G) => inFight(G), sub: (a) => arg0(a) + '.' + arg1(a) },
  { g: 'abilities', id: 'ability_noncombat', label: 'ability actions outside a fight (explore/camp/social)', fns: ['useAbility', 'activateAbility'], when: (a, G) => !inFight(G), sub: (a) => arg0(a) + (a[1] != null && typeof a[1] === 'string' ? '.' + arg1(a) : '') },
  { g: 'abilities', id: 'draft', label: 'the draft (choose, reroll, banish, keep)', fns: ['chooseAbility', 'rerollOffers', 'banishOffer', 'keepAbilities'] },
  { g: 'abilities', id: 'relic_knack', label: 'relic enhancements and knacks', fns: ['chooseRelicEnhancement', 'chooseKnack'] },
  // ---- fights
  { g: 'fight', id: 'fight_strike', label: 'strike / move / wait', fns: ['tbPlayerStrike', 'tbPlayerMove', 'tbPlayerWait'] },
  { g: 'fight', id: 'fight_flee', label: 'leave a fight through the edge', fns: ['tbBarrierExit'] },
  { g: 'fight', id: 'fight_study', label: 'Study', fns: ['tbPlayerStudy'] },
  { g: 'fight', id: 'fight_talk', label: 'Talk', fns: ['tbPlayerTalk'] },
  { g: 'fight', id: 'fight_rally', label: 'Rally', fns: ['tbPlayerRally'] },
  { g: 'fight', id: 'fight_war_cry', label: 'War Cry', fns: ['tbPlayerWarCry'] },
  { g: 'fight', id: 'fight_shout_offer', label: 'Shout / offer food', fns: ['tbPlayerShout', 'tbPlayerOfferFood'] },
  { g: 'fight', id: 'eat_in_fight', label: 'eat rations mid-fight', fns: ['tbEatRations'] },
  // ---- people
  { g: 'social', id: 'talk', label: 'conversations', fns: ['talkTo', 'convoTurn'] },
  { g: 'social', id: 'comfort_give', label: 'comfort / give food', fns: ['comfort', 'giveFood'] },
  { g: 'social', id: 'favors', label: 'do a favor asked / keep a promised outing', fns: ['convoPerformFavor', 'performWaterFavor', 'performForageFavor', 'performCompanyFavor'] },
  { g: 'social', id: 'amends', label: 'make amends', fns: ['makeAmends'] },
  { g: 'social', id: 'intimidate', label: 'intimidate', fns: ['intimidate'] },
  { g: 'social', id: 'mediate', label: 'mediate a conflict', fns: ['mediateConflict'] },
  { g: 'social', id: 'deal_appeal', label: 'offer a deal / appeal to a goal', fns: ['offerDeal', 'appealToGoal'] },
  { g: 'social', id: 'party', label: 'formal party (invite, dismiss)', fns: ['inviteToParty', 'dismissFromParty'] },
  { g: 'social', id: 'rally_feast', label: 'rally the village / host a feast / channel sentiment', fns: ['rallyVillage', 'hostFeast', 'channelSentiment'] },
  { g: 'social', id: 'graves', label: 'the dead (bury, respects)', fns: ['buryCorpse', 'payRespects', 'payGraveRespects'] },
  // ---- the wider world
  { g: 'world', id: 'travel', label: 'travel between nodes', fns: ['travelTo', 'beginPathWalk'] },
  { g: 'world', id: 'nomad_road', label: 'the nomad road / region travel', fns: ['depart', 'nomadDrive.villageTap', 'nomadDrive.changedTap'] },
  { g: 'world', id: 'links', label: 'village links (propose, tend, tribute)', fns: ['proposeLink', 'proposeTrade', 'proposeCovenant', 'proposeAlliance', 'tendLink', 'payTribute'] },
  { g: 'world', id: 'wayfarers', label: 'wayfarers on the road (take in, feed, tend, trade, turn away)', fns: ['wayfarerChoose'], sub: arg1 },
  { g: 'world', id: 'landmarks', label: 'landmarks (search, clear, climb, hermit, den)', fns: ['landmarkAct'], sub: arg1 },
  { g: 'world', id: 'trade', label: 'trade (villages, river trader, visitors, traders)', fns: ['tradeRiverTrader', 'feedRiverTrader', 'visitorInteract', 'visitorBuyWare', 'traderSell'] },
  { g: 'world', id: 'titans', label: 'titans and the coalition', fns: ['titanSelfDo', 'titanWarCouncil', 'soundTitanCall'], sub: (a) => arg0(a).split(':').slice(0, 2).join(':') },
  { g: 'world', id: 'war', label: 'raid another village', fns: ['raidVillage', 'answerRaid'] },
  { g: 'world', id: 'relay', label: 'the relay office', fns: ['claimRelay', 'appointSwitchboard', 'relayAnswer', 'relayCommune', 'relayReroute', 'relayProbe', 'relayDeepen'] },
  { g: 'world', id: 'contests', label: 'contests and shows', fns: ['contestChoose', 'faceFeastDraw', 'yieldChallenge', 'driveOffFeastDraw'] },
  { g: 'world', id: 'table', label: 'the Table (seat, options, capstone)', fns: ['tableTakeSeat', 'chooseTableOption', 'ladderDeliverCapstone'] },
  { g: 'world', id: 'seat_taker', label: 'send a villager to the seat', fns: ['tableChooseSeatTaker', 'tableOfferSeatTaker'] },
];

// Functions wrapped only so that what they call is not mistaken for a
// deliberate use: time passing and the generic "tap this cell" dispatcher.
const CARRIERS = ['tickAction', 'sleep', 'cellInteract', 'villagerTurn'];

function resolve(Game, dotted) {
  const parts = dotted.split('.');
  let host = Game;
  for (let i = 0; i < parts.length - 1; i++) { host = host && host[parts[i]]; }
  return host ? { host, key: parts[parts.length - 1] } : null;
}

// instrument(Game, ctx): wrap the surface once. Returns the live tally.
function instrument(Game, ctx) {
  if (Game.__coverage) return Game.__coverage;
  const cov = { systems: {}, absent: [], observerErrors: 0 };
  Object.defineProperty(Game, '__coverage', { value: cov, enumerable: false, configurable: true });
  for (const row of SURFACE) cov.systems[row.id] = { calls: 0, truthy: 0, subs: {} };
  const byFn = {};
  for (const row of SURFACE) for (const fn of row.fns) (byFn[fn] = byFn[fn] || []).push(row);
  let depth = 0;
  const wrap = (dotted, rows) => {
    const at = resolve(Game, dotted);
    const orig = at && at.host[at.key];
    if (typeof orig !== 'function') { if (rows) cov.absent.push(dotted); return; }
    if (orig.__coverageWrapped) return;
    const w = function () {
      // Deliberate = a policy hook is running, this is the outermost surface
      // call, and no harness-wrapped player verb is already in progress
      // (the harness's own wrapper, when present, sits outside this one and
      // has already counted itself: allow exactly that one level).
      let deliberate = false;
      try {
        const harnessOuter = !!(at.host[at.key] && at.host[at.key]._verbWrapped);
        deliberate = !!rows && depth === 0 && ctx._verbOrigin === 'policy' && (ctx._verbDepth || 0) <= (harnessOuter ? 1 : 0);
      } catch (e) { cov.observerErrors++; }
      let hits = null;
      if (deliberate) {
        try { hits = rows.filter(r => !r.when || r.when(arguments, Game)).map(r => ({ r, sub: r.sub ? r.sub(arguments, Game) : null })); }
        catch (e) { cov.observerErrors++; hits = null; }
      }
      depth++;
      let out;
      try { out = orig.apply(this, arguments); }
      finally { depth--; }
      if (hits) {
        try {
          const truthy = !!out && !(out && out.ok === false);
          for (const h of hits) {
            const t = cov.systems[h.r.id];
            t.calls++; if (truthy) t.truthy++;
            if (h.sub != null) t.subs[h.sub] = (t.subs[h.sub] || 0) + 1;
          }
        } catch (e) { cov.observerErrors++; }
      }
      return out;
    };
    w.__coverageWrapped = true;
    at.host[at.key] = w;
  };
  for (const fn of Object.keys(byFn)) wrap(fn, byFn[fn]);
  for (const fn of CARRIERS) if (!byFn[fn]) wrap(fn, null);
  return cov;
}

// withCoverage(policy): the same policy, with the surface instrumented in
// its setup hook (before the harness's own verb wrappers go on).
function withCoverage(base) {
  const p = Object.assign({}, base);
  p.setup = function (Game, ctx) {
    try { instrument(Game, ctx); } catch (e) { (ctx.notes || (ctx.notes = [])).push('coverage instrument: ' + e.message); }
    if (base.setup) return base.setup(Game, ctx);
  };
  return p;
}

// collectCoverage(Game): the per-run tally as plain JSON (null if never instrumented).
function collectCoverage(Game) {
  const c = Game && Game.__coverage;
  if (!c) return null;
  return JSON.parse(JSON.stringify({ systems: c.systems, absent: c.absent, observerErrors: c.observerErrors }));
}

// summarize(coverages): pure. coverages is one collectCoverage() per run;
// a null entry is a run with no tally and is counted as unknown, never as
// "did not use".
function summarize(coverages) {
  const known = coverages.filter(Boolean);
  const out = { runs: coverages.length, known: known.length, unknown: coverages.length - known.length, systems: [], never: [], neverTruthy: [], absent: [], observerErrors: 0 };
  const absent = new Set();
  for (const c of known) { for (const a of (c.absent || [])) absent.add(a); out.observerErrors += c.observerErrors || 0; }
  out.absent = [...absent].sort();
  for (const row of SURFACE) {
    let runsUsed = 0, calls = 0, truthy = 0;
    const subs = {};
    for (const c of known) {
      const t = (c.systems || {})[row.id];
      if (!t) continue;
      if (t.calls > 0) runsUsed++;
      calls += t.calls || 0; truthy += t.truthy || 0;
      for (const [k, v] of Object.entries(t.subs || {})) subs[k] = (subs[k] || 0) + v;
    }
    const present = row.fns.some(f => !absent.has(f));
    const rec = { id: row.id, group: row.g, label: row.label, runsUsed, calls, truthy, perRun: known.length ? +(calls / known.length).toFixed(2) : null, subs, present };
    out.systems.push(rec);
    if (known.length && runsUsed === 0) out.never.push(row.id);
    else if (known.length && truthy === 0) out.neverTruthy.push(row.id);
  }
  return out;
}

function render(policy, sum) {
  const lines = [];
  lines.push(`\n=== coverage: ${policy}, ${sum.known} runs${sum.unknown ? ` (+${sum.unknown} with no tally: unknown)` : ''} ===`);
  lines.push(`systems used at least once: ${sum.systems.length - sum.never.length}/${sum.systems.length}`);
  let g = null;
  for (const s of sum.systems) {
    if (s.group !== g) { g = s.group; lines.push(`  [${g}]`); }
    const top = Object.entries(s.subs).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([k, v]) => `${k}:${v}`).join(' ');
    lines.push(`    ${s.runsUsed ? '    ' : 'NEVER'} ${s.id.padEnd(18)} runs ${String(s.runsUsed).padStart(2)}/${sum.known}  calls ${String(s.calls).padStart(6)}  truthy ${String(s.truthy).padStart(6)}${s.present ? '' : '  (no such function in this build)'}${top ? '  · ' + top : ''}`);
  }
  lines.push(`NEVER (${sum.never.length}): ${sum.never.join(', ') || '-'}`);
  if (sum.neverTruthy.length) lines.push(`called but never returned truthy (check the policy's own counters): ${sum.neverTruthy.join(', ')}`);
  if (sum.absent.length) lines.push(`functions not present in this build: ${sum.absent.join(', ')}`);
  if (sum.observerErrors) lines.push(`${sum.observerErrors} observer errors (the tally may undercount)`);
  return lines.join('\n');
}

function parseSeeds(text) { return require('./scorecard').parseSeeds(text); }

async function child(seeds, policies, days, outFile) {
  const sweep = require('./sweep-compare');
  const scorecard = require('./scorecard');
  for (const pid of policies) {
    if (!sweep.POLICY_REGISTRY[pid]) throw new Error('unknown policy: ' + pid);
    sweep.POLICY_REGISTRY[pid] = withCoverage(sweep.POLICY_REGISTRY[pid]);
  }
  const rep = await sweep.runComparison({ label: 'coverage', seeds, policies, days,
    extraMetrics: (Game) => Object.assign(scorecard.collect(Game), { coverage: collectCoverage(Game) }) });
  fs.writeFileSync(outFile, JSON.stringify(rep.runs));
}

async function main() {
  if (process.env.COVERAGE_CHILD) {
    return child(parseSeeds(process.env.SEEDS), process.env.POLICIES.split(','), +process.env.DAYS, process.env.COVERAGE_CHILD);
  }
  const seeds = parseSeeds(process.env.SEEDS || '190391-190406');
  const policies = (process.env.POLICIES || 'capable').split(',').map(s => s.trim()).filter(Boolean);
  const days = parseInt(process.env.DAYS || '150', 10);
  const jobs = Math.max(1, Math.min(seeds.length, parseInt(process.env.JOBS || String(Math.max(1, os.cpus().length - 2)), 10)));
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'oversight-coverage-'));
  const chunks = Array.from({ length: jobs }, () => []);
  seeds.forEach((s, i) => chunks[i % jobs].push(s));
  console.log(`coverage: ${policies.join(',')} x ${seeds.length} seeds x ${days} days, ${jobs} processes`);
  const failures = [];
  await Promise.all(chunks.map((chunk, i) => new Promise(resolveDone => {
    const outFile = path.join(tmp, `part-${i}.json`);
    const p = spawn(process.execPath, [__filename], {
      cwd: path.join(__dirname, '..'), stdio: ['ignore', 'ignore', 'pipe'],
      env: Object.assign({}, process.env, { COVERAGE_CHILD: outFile, SEEDS: chunk.join(','), POLICIES: policies.join(','), DAYS: String(days) }),
    });
    let err = '';
    p.stderr.on('data', d => { err += d; });
    p.on('close', code => { if (code !== 0 || !fs.existsSync(outFile)) failures.push({ seeds: chunk, code, err: err.slice(-400) }); resolveDone(); });
  })));
  const rows = [];
  for (const f of fs.readdirSync(tmp)) rows.push(...JSON.parse(fs.readFileSync(path.join(tmp, f), 'utf8')));
  fs.rmSync(tmp, { recursive: true, force: true });
  rows.sort((a, b) => (a.policy < b.policy ? -1 : a.policy > b.policy ? 1 : a.seed - b.seed));
  const report = { generated: new Date().toISOString(), seeds, policies, days, failures, byPolicy: {}, scorecard: {}, rows };
  const scorecard = require('./scorecard');
  for (const pid of policies) {
    const rs = rows.filter(r => r.policy === pid);
    report.byPolicy[pid] = summarize(rs.map(r => (r.extra || {}).coverage || null));
    console.log(render(pid, report.byPolicy[pid]));
    report.scorecard[pid] = scorecard.summarize(rs);
    if (process.env.SCORECARD === '1') console.log(scorecard.render(pid, report.scorecard[pid]));
  }
  if (failures.length) console.log(`\n${failures.length} chunk(s) FAILED and are missing from the table: ${JSON.stringify(failures).slice(0, 600)}`);
  if (process.env.OUT) { fs.writeFileSync(process.env.OUT, JSON.stringify(report)); console.log('\nwrote ' + process.env.OUT); }
  process.exitCode = failures.length ? 1 : 0;
}

module.exports = { SURFACE, CARRIERS, instrument, withCoverage, collectCoverage, summarize, render };
if (require.main === module) main().catch(e => { console.error(e); process.exitCode = 1; });
