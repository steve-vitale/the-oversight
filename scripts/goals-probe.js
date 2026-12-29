#!/usr/bin/env node
// goals-probe.js: one seeded run for the whole-game goals eval
// (scripts/goals-eval.js, docs/EVALUATION.md "Goals"). It records what
// happened in the world, never what the code under test says about itself:
// who is alive, who went hungry, where the pantry's food came from, how many
// days of work went into the garden and into foraging, which abilities were
// held and used, how each villager grew, what was told around the fire.
//
// Env: SEED, POLICY (capable | playloop), DAYS, ARM, OUT.
// ARM is a counterfactual applied at every upkeep and daily hook:
//   none       the game as it is
//   skills     every human skill removed, the bearer's and every villager's:
//              background skills, the skill lane, the Codex skills, the
//              bearer's skill evolutions, villagers' npcSkills with their
//              levels and XP by use and what their skills turned into
//              (npcSkillEvo), trap knowledge from an old job (knowsSnare,
//              knowsPit); nobody learns one in the day and every read of a
//              skill answers no (skillsArmReads). The first version removed
//              only background skills, the lane and npcSkills: the bearer
//              kept every Codex skill (2026-12-29, long lane, Steve's
//              "remove every human skill" via change-scoring-when-justified).
//              skillDays counts the sampled days on which anyone held one.
//   abilities  every System ability removed (player and villagers)
//   fed        nobody is hungry: residents' hunger 0, player kcal topped up,
//              each villager's day covers their need, the pantry never bare
//              (it holds one night of what everyone at Haven needs:
//              FED.floor, never filled toward its cap). The first version
//              filled the pantry to its cap, which switched on the
//              full-pantry rule and drew raids (fed Havens lost people);
//              the second kept a flat 2,000 kcal, less than one night's
//              meal for 11-12 people, so fed Havens still scattered from
//              famine (w9 2026-12-23, evidence/2026-12-23/fed-arm).
//   synergies  every ability is held as in none, but no synergy is ever
//              active or found: the player's active set is emptied each time
//              it is computed (recomputeActiveSynergies), hasSynergy is false,
//              villagers find none (npcSynergyTick off, npcSynergies emptied).
//              The same abilities without what their combination adds (C15).
//   nogarden   no garden can exist (capacity 0, beds cleared)
//   ordinarygarden  nobody can cast on the beds (calibration: the garden
//              without invested gardening magic)
//   fightaverse  the policy avoids fights (docs/PRESSURE-PROPOSAL.md F,
//              part A); nofood  the policy makes no food decision (part D).
//              These two are played by the policy, not by this probe: the
//              policy object lists them in honorsArms and reads ctx.arm. A
//              policy that does not list one is refused (goals-eval never
//              asks it, and the goal reads unknown).
// The pressure goals (part F) read what the game reports through named
// functions, each absent until its part lands (readPressure, below):
//   waveArrivals()   -> {wave: first day it aired}        part A (w7)
//   earlyCalls()     -> [{wave, day, village, dueDay, by}]  part A (recorded,
//                       not judged: no bot takes the early call yet)
//   wentDark()       -> [ids of villagers who chose to kill a person while
//                       not bearing the mantle]           part C (w10)
//   runRoad()        -> 'light' | 'dark'                  part C (w10)
//   tableWalkLog()   -> [{who, road, path, outcome, day, seat, branch}],
//                       outcome 'won' | 'downgraded' | 'rockbottom' | 'died'
//   rivalFirsts()    -> [{village, what: 'rung'|'seat', day}]  part B (w8)
// A function that is not there reads null: the goal is unknown, never met.
// pressure-rises also reads the HP lost by day (addHealth and hurtVillager
// outside a fight, wrapped below, and the bearer across each fight from
// combat telemetry) and the deadliest wave fought each day.
// GARDEN_YIELD_SCALE (calibration only, scripts/garden-calibrate.js) sets
// gardening.json yieldScale in the loaded copy. NEIGHBOURS_SETTLED=1
// (calibration only) gives every neighbour a split deal so raids never stage.
// Per run, asks is the tally of every Haven ask answered (kind:choice) and
// leanOnset {day, preservedKcal, residents} is the first lean day seen.
// Arms are experiments run by this probe; they are not source mutants.
'use strict';
const fs = require('fs');
const path = require('path');
const { loadGame, setupGame, quietLog, runDays, landingOf } = require('./sim-harness.js');

// How the run ended, as the game says it (w5 2026-12-18): won is Game.won,
// which the game sets when the run ends (table.js tableSettle: won only when
// the chosen door was walked to its end; a downgraded or rock-bottom Table
// ending is not a win). Nothing in the game writes state.won: the probe read
// it until 2026-12-18, so every run it recorded read won false, Table wins
// included. buildseek-probe.js reads the same.
function runOutcome(G) {
  const runEnd = (G.state && G.state.runEnd) || null;
  return { over: !!G.over, won: !!G.won, runEnd: runEnd ? (runEnd.reason + (runEnd.why ? ':' + runEnd.why : '')) : null };
}
const POLICY_ARMS = ['fightaverse', 'nofood'];
const ARMS = ['none', 'skills', 'abilities', 'synergies', 'fed', 'nogarden', 'ordinarygarden'].concat(POLICY_ARMS);
// Does this policy play this arm? The probe's own arms always; a policy arm
// only when the policy object lists it in honorsArms.
const honorsArm = (policy, arm) => !POLICY_ARMS.includes(arm) || ((policy && policy.honorsArms) || []).includes(arm);
// What the game reports for the pressure goals (docs/PRESSURE-PROPOSAL.md F):
// each named function's answer, or null when the game has none yet. The
// waves fought come from the telemetry the game already writes (combat_start
// carries the monster's wave).
function readPressure(G, tel, hpLost) {
  const call = (fn) => {
    if (typeof G[fn] !== 'function') return null;
    try { const r = G[fn](); return r == null ? null : JSON.parse(JSON.stringify(r)); }
    catch (e) { console.warn('[goals-probe] ' + fn + ': ' + (e && e.message || e)); return null; }
  };
  // Waves fought (combat_start carries the monster's wave), in all and by
  // day (the deadliest each day); the bearer's HP across each fight, by day.
  const fought = {}, foughtByDay = {}, lostByDay = Object.assign({}, hpLost || {});
  let open = null;
  for (const e of tel || []) {
    if (e.type === 'combat_start') {
      if (e.wave != null) { fought[e.wave] = (fought[e.wave] || 0) + 1; foughtByDay[e.day] = Math.max(foughtByDay[e.day] || 0, e.wave); }
      open = e.php != null ? e : null;
    } else if (e.type === 'combat_end' && open) {
      if (e.php != null && open.php > e.php) lostByDay[open.day] = (lostByDay[open.day] || 0) + (open.php - e.php);
      open = null;
    }
  }
  const dark = call('wentDark');
  return {
    waves: { arrivals: call('waveArrivals'), earlyCalls: call('earlyCalls'), fought, foughtByDay },
    hpLostByDay: hpLost ? lostByDay : null,
    dark: { wentDark: Array.isArray(dark) ? dark.length : null, road: call('runRoad'), tableWalks: call('tableWalkLog') },
    rivals: { firsts: call('rivalFirsts') },
  };
}
// fed arm: the pantry holds at least one night of what everyone at Haven
// needs (each living resident's kcalPerDay, the bearer included, as the arm
// covers each villager's day), so the night's meal never leaves it bare and
// the famine clock never ticks. Exported so a test can put the old floor
// back as its failing control.
const FED = { floor: (G, ids) => ids.reduce((t, id) => t + (((G.getPerson && G.getPerson(id)) || {}).kcalPerDay || 2000), 0) };

// Villagers' casts, by ability, from the telemetry the game writes when one
// is made: the combat brain's pick (combat_brain_cast) and a subclass verb
// cast through godpath.js villagerCast (godpath_verb with who), and a held
// ability that changed a villager's roll or hit without a turn
// (villager_ability_effect: a brace, a hunter's eye, a gut). The player's
// own godpath_verb carries no who and is not counted here. villager_ability_use
// names no ability (it repeats combat_brain_cast), so it is not counted either.
function npcUses(tel) {
  const out = {};
  for (const e of tel || []) {
    const npc = e.type === 'combat_brain_cast' || e.type === 'villager_ability_effect' || (e.type === 'godpath_verb' && e.who != null);
    if (npc && e.ability) out[e.ability] = (out[e.ability] || 0) + 1;
  }
  return out;
}

// watchFood(G) -> { answered: {what: n}, promises }: every decision about
// Haven's food the player answers, counted where the game takes it, in any
// arm and for any policy, so the nofood arm is checked and not trusted
// (food-decisions-matter reads out.foodAnswers; the arm must report 0).
// A decision is a choice that gets, keeps or shares out Haven's food, or
// sets its people to it. Not counted: refusing or enduring (the no the arm
// gives), the player's own work, and cards with no food in them. Haven's food
// given outside (a beg, a tribute, a demand, a debt in food) and food promised
// to one person count since 2026-12-24 (lead). flow: what each kind cost and
// brought at the press itself, in pantry and pack kcal, and the ticks it took.
// lapsed: cards asking for food that closed with nobody answering.
const FOOD_TASKS = ['forage', 'garden', 'fish', 'hunt', 'cook'];
const FOOD_GATHERS = /^(feast$|storage$|pool:|arrears:|aidreq:.*:food$|tribute:|grain:|repay:|famine:|buyout$|bow:)/;
const FOOD_CARDS = ['beg', 'aidbeg', 'favor', 'tribute', 'raiddef', 'justice', 'aidoffer', 'aqoffer'];
const FOOD_COUNTER = ['askclean', 'askcook', 'asksmoke', 'sortask', 'smoke'];
function watchFood(G) {
  const F = { answered: {}, promises: 0, flow: {}, lapsed: {}, open: {} };
  const kc = l => (l || []).reduce((t, i) => t + (i.kcalEach || 0) * (i.units == null ? 1 : i.units), 0);
  const now = () => (G.state && G.pantryKcal && G._absTick ? { pantry: G.pantryKcal(), pack: kc((G.state.scholar || {}).inventory), ticks: G._absTick() } : null);
  let promise = 0;
  const watch = (fn, what) => {
    const orig = G[fn];
    if (typeof orig !== 'function') return;
    G[fn] = function (...a) { const k = what(a); if (!k) return orig.apply(this, arguments);
      F.answered[k] = (F.answered[k] || 0) + 1;
      const b = now(), r = orig.apply(this, arguments), e = b && now();
      if (e) { const f = F.flow[k] || (F.flow[k] = { n: 0, pantry: 0, pack: 0, ticks: 0 }); f.n++; for (const x of ['pantry', 'pack', 'ticks']) f[x] += Math.round(e[x] - b[x]); }
      return r;
    };
  };
  watch('answerRelief', ([opt]) => opt !== 'dismiss' && 'relief:' + opt);
  watch('answerPutBy', ([c]) => c === 'putby' && 'putby');
  watch('answerAidOffer', ([c]) => c === 'accept' && 'aidoffer');
  watch('darkAnswerMouths', ([c]) => c === 'send' && 'mouths:send');
  watch('setGardenKeeper', ([vid]) => vid && 'keeper');
  watch('havenGatherDo', ([id]) => FOOD_GATHERS.test(String(id)) && 'gather:' + String(id).split(':')[0]);
  watch('counterDo', ([verb]) => FOOD_COUNTER.includes(verb) && 'counter:' + verb);
  const answers = { answerBeg: ['give'], answerAidBeg: ['give'], answerSystemFavor: ['pay'], answerRivalDemand: ['pay'], answerRaidDefense: ['give'], justiceRespond: ['pay'], answerGlobalChoice: ['feast'], answerNationalChoice: ['feast', 'swear'], answerAccord: ['gift'], answerRenegotiation: ['gift'], answerCounter: ['sweeten'] };
  for (const [fn, yes] of Object.entries(answers)) watch(fn, a => { const c = yes.find(y => a.includes(y)); return c && fn + ':' + c; });
  watch('answerDemand', ([, yes]) => yes === true && 'answerDemand:yes');
  watch('convoFavorCommit', ([, f]) => f && ['food_share', 'forage_help'].includes(f.kind) && 'promise:' + f.kind);
  watch('answerAidQuest', ([c]) => c === 'accept' && ((((G.state || {}).pendingAidQuest || {}).need || {}).meatKcal || (((G.state || {}).pendingAidQuest || {}).need || {}).plantUnits) && 'promise:aidquest');
  // Each evening: a food card that was open and is gone, with no answer
  // logged for its kind since, lapsed.
  F.look = () => {
    const ans = ((G.state.havenLifeLog || {}).answers) || {}, asks = (G.havenAsks && G.havenAsks()) || [];
    const n = kind => Object.keys(ans).filter(k => k.split(':')[0] === kind).reduce((t, k) => t + ans[k], 0);
    const open = {};
    for (const a of asks) if (FOOD_CARDS.includes(a.kind) && !(a.kind === 'aqoffer' && !/kcal|food|meat/.test(a.text || ''))) open[a.id] = { kind: a.kind, n: a.id in F.open ? F.open[a.id].n : n(a.kind) };
    for (const [id, o] of Object.entries(F.open)) if (!(id in open) && n(o.kind) === o.n) F.lapsed[o.kind] = (F.lapsed[o.kind] || 0) + 1;
    F.open = open;
  };
  // Only the player's own asks carry `via`; the game's own orders do not.
  watch('assignTask', ([, task, o]) => o && o.via && FOOD_TASKS.includes(task) && 'ask:' + task);
  for (const fn of ['completeVillageQuest', 'convoPerformFavor']) {
    const orig = G[fn];
    if (typeof orig === 'function') G[fn] = function () { promise++; try { return orig.apply(this, arguments); } finally { promise--; } };
  }
  watch('giveFood', () => { if (promise) { F.promises++; return 'promise:kept'; } return 'give'; });
  return F;
}

async function probe({ seed, policyName, days, arm }) {
  if (!ARMS.includes(arm)) throw Error('unknown arm ' + arm);
  const pmod = require(path.join(__dirname, 'policies', policyName + '.js'));
  const policy = pmod[policyName] || pmod;
  if (!honorsArm(policy, arm)) throw Error('policy ' + policyName + ' does not play the ' + arm + ' arm (honorsArms)');
  const { Game: G, manifest: man } = await loadGame({ seed, fullTelemetry: true });
  await quietLog(() => setupGame(G, 'Columbus, Ohio'));
  // Where and when the run landed (SIM_LANDING=varied: goals-eval --landing).
  const start = landingOf(G, man);
  const warn = (where, e) => console.warn('[goals-probe] ' + where + ': ' + (e && e.message || e));

  const A = {
    stock: {}, taskDays: {}, taskKcal: {}, gardenPlayerTicks: 0, gardenPlayerKcal: 0, gardenHarvestEvents: 0,
    casts: { player: 0, keeper: 0, other: 0 }, castBy: {}, playerUse: {}, playerUseFail: {}, heldDays: {}, npcHeldDays: {},
    npcUse: {}, hungry: 0, residentDays: 0, lowPantryDays: 0, sampleDays: 0, residentsByDay: [], leanDays: 0, told: 0, bedDeaths: { weeds: 0, other: 0 },
    forageTrips: 0, forageKcal: 0, forageDays: 0, work: {}, present: {}, startLevels: {}, startAbilities: {}, startRoster: 0, maxRoster: 0, fedKcal: 0,
    books: { eaten: 0 }, pantryShareSum: 0, pantryShareMax: 0, plentyDays: 0, maxHungryDays: 0,
  };
  const food = watchFood(G);
  let curTask = null;

  // Where pantry food comes from, attributed to the assignment being worked.
  const stock = G.stockPantry;
  G.stockPantry = function (kcal, name, opts) {
    const before = this.pantryKcal ? this.pantryKcal() : 0;
    const r = stock.apply(this, arguments);
    const got = Math.max(0, (this.pantryKcal ? this.pantryKcal() : 0) - before);
    const key = (curTask ? curTask + ':' : '') + String(name || '?');
    A.stock[key] = (A.stock[key] || 0) + got;
    if (curTask) A.taskKcal[curTask] = (A.taskKcal[curTask] || 0) + got;
    return r;
  };
  // One day of duty is counted once, under the task it was finally worked as
  // (the pantry throttle can turn forage into a wood run by calling again).
  const roa = G.resolveOneAssignment, frames = [];
  G.resolveOneAssignment = function (vid, a) {
    const fr = { task: (a && a.task) || '?', delegated: false };
    if (frames.length) frames[frames.length - 1].delegated = true;
    frames.push(fr); curTask = fr.task;
    try { return roa.apply(this, arguments); }
    finally {
      frames.pop();
      if (!fr.delegated) A.taskDays[fr.task] = (A.taskDays[fr.task] || 0) + 1;
      curTask = frames.length ? frames[frames.length - 1].task : null;
    }
  };
  // A villager's own foraging trip (the villager brain): its whole haul and
  // its length in days (four parts to a day). The yardstick for the garden.
  const haul = G.placeLoreVillagerHaul;
  if (haul) G.placeLoreVillagerHaul = function (vid, away, kcal) {
    A.forageTrips++; A.forageKcal += Math.max(0, Math.round(kcal) || 0); A.forageDays += Math.max(1, (away && away.duration) || 4) / 4;
    return haul.apply(this, arguments);
  };
  const rec = G.recordWorkHist;
  if (rec) G.recordWorkHist = function (vid, kcal) { A.work[vid] = (A.work[vid] || 0) + (Math.round(kcal) || 0); return rec.apply(this, arguments); };
  // The player's own garden work, in ticks, and what it put in pack or pantry.
  const foodNow = () => {
    let t = 0;
    for (const i of (G.state.scholar.inventory || [])) t += (i.kcalEach || 0) * (i.units == null ? 1 : i.units);
    return t + (G.pantryKcal ? G.pantryKcal() : 0);
  };
  for (const fn of ['makePlot', 'sowPlot', 'tendGarden', 'harvestGarden', 'reclaimGarden', 'cultivateGarden']) {
    const orig = G[fn];
    if (typeof orig !== 'function') continue;
    G[fn] = function (vid) {
      const npc = (fn === 'cultivateGarden' || fn === 'reclaimGarden') && vid != null && vid !== this.villagerId;
      const t0 = this._absTick(), k0 = fn === 'harvestGarden' ? foodNow() : 0;
      const r = orig.apply(this, arguments);
      if (!npc) A.gardenPlayerTicks += Math.max(0, this._absTick() - t0);
      if (fn === 'harvestGarden') A.gardenPlayerKcal += Math.max(0, foodNow() - k0);
      if (fn === 'cultivateGarden' && r) {
        const who = npc ? (vid === (this.state.village || {}).gardenKeeper ? 'keeper' : 'other') : 'player';
        A.casts[who]++;
        const k = npc ? String(vid) : 'player'; A.castBy[k] = (A.castBy[k] || 0) + 1;
      }
      return r;
    };
  }
  // HP lost, by day (pressure-rises): the bearer's and residents' HP lost
  // through addHealth and hurtVillager outside a fight (the outermost call
  // only, so a route through both counts once), and the bearer's HP across
  // each fight from combat telemetry (readPressure). A direct HP write
  // elsewhere is not seen.
  const hpLost = {};
  let hpDepth = 0;
  const noteLoss = (n) => { if (n > 0) { const d = G.state.scholar.day || 0; hpLost[d] = (hpLost[d] || 0) + n; } };
  const ah = G.addHealth;
  if (ah) G.addHealth = function (n) {
    const fight = this.inCombat && this.inCombat();
    const b = this.state.scholar.health || 0;
    hpDepth++;
    try { return ah.apply(this, arguments); }
    finally { hpDepth--; if (hpDepth === 0 && !fight && n < 0) noteLoss(b - (this.state.scholar.health || 0)); }
  };
  const hv = G.hurtVillager;
  if (hv) G.hurtVillager = function (vid) {
    const id = vid === 'player' ? this.villagerId : vid, vh = (this.state.village || {}).health || {};
    const isP = id === this.villagerId, had = isP || vh[id] !== undefined;
    const b = isP ? (this.state.scholar.health || 0) : (vh[id] !== undefined ? vh[id] : 100);
    hpDepth++;
    try { return hv.apply(this, arguments); }
    finally {
      hpDepth--;
      if (hpDepth === 0) {
        const vh2 = (this.state.village || {}).health || {};
        const a = isP ? (this.state.scholar.health || 0) : (vh2[id] !== undefined ? vh2[id] : (had ? 0 : b));
        noteLoss(b - a);
      }
    }
  };
  const taken = G.gardenHarvestTaken;
  G.gardenHarvestTaken = function () { A.gardenHarvestEvents++; return taken.apply(this, arguments); };
  const ua = G.useAbility;
  G.useAbility = function (id, act) {
    const r = ua.apply(this, arguments);
    const k = id + '.' + act, box = r ? A.playerUse : A.playerUseFail;
    box[k] = (box[k] || 0) + 1;
    return r;
  };
  const note = G.vbrainNotePlace;
  if (note) G.vbrainNotePlace = function (vid, x, y, o) { if (o && o.secondhand && o.toldBy === this.villagerId) A.told++; return note.apply(this, arguments); };
  const tick = G.gardenTick;
  if (tick) G.gardenTick = function () {
    const before = this.gardenPlots().filter(p => p.dead).length;
    const r = tick.apply(this, arguments);
    A.bedDeaths.weeds += Math.max(0, this.gardenPlots().filter(p => p.dead).length - before);
    return r;
  };

  // ---- the arm ----
  const v0 = () => G.state.village || {};
  const residents = () => (v0().roster || []).filter(id => { const p = G.getPerson && G.getPerson(id); return p && !p.dead; });
  if (arm === 'nogarden') {
    G.gardenCapacity = () => 0;
  }
  if (arm === 'ordinarygarden') G.gardenMagicPlan = () => null;
  if (arm === 'synergies') {
    const rec = G.recomputeActiveSynergies;
    G.recomputeActiveSynergies = function () { const r = rec.apply(this, arguments); this.state.scholar.activeSynergies = []; return r; };
    G.hasSynergy = () => false;
    G.npcSynergyTick = () => {};
  }
  // fed: every villager's day covers their own need (their production never
  // falls short of it; any surplus is theirs as usual).
  if (arm === 'fed') {
    const vdp = G.villagerDayProduction;
    G.villagerDayProduction = function (person) { return Math.max(vdp.apply(this, arguments), (person && person.kcalPerDay) || 2000); };
  }
  if (process.env.GARDEN_YIELD_SCALE) G.data.gardening.yieldScale = Number(process.env.GARDEN_YIELD_SCALE);
  // NEIGHBOURS_SETTLED (calibration only): every neighbour holds a split
  // deal on the shared ground, as if the player had made it at their fire,
  // so commons raids never stage. Measures what a garden gives once the
  // neighbours are handled; it is not a game rule.
  if (process.env.NEIGHBOURS_SETTLED) {
    const ct = G.commonsTick;
    G.commonsTick = function () {
      for (const ov of (G.state.otherVillages || [])) {
        ov.commons = ov.commons || { strainUs: 0, strainThem: 0, tension: 0, deal: null, depleteMult: 1, strainTiles: [], rumorStage: 0 };
        if (!ov.commons.deal) ov.commons.deal = 'split';
      }
      return ct.apply(this, arguments);
    };
  }
  const applyArm = () => {
    const v = v0();
    if (arm === 'abilities') {
      G.state.scholar.abilities = [];
      for (const k of Object.keys(v.npcAbilities || {})) v.npcAbilities[k] = [];
    } else if (arm === 'synergies') {
      G.state.scholar.activeSynergies = [];
      for (const k of Object.keys(v.npcSynergies || {})) v.npcSynergies[k] = [];
    } else if (arm === 'skills') {
      G.state.scholar.backgroundAbilities = [];
      G.state.scholar.skillEvolutions = [];
      if (G.state.codex) G.state.codex.skills = {};
      G.skillLaneEntries = () => [];
      for (const k of Object.keys(v.npcSkills || {})) v.npcSkills[k] = [];
      v.npcSkillLv = {}; v.npcSkillXp = {}; v.npcSkillEvo = {};
      for (const id of residents()) { const vp = G.vpOf ? G.vpOf(id) : null; if (vp) { vp.knowsSnare = false; vp.knowsPit = false; } }
    } else if (arm === 'fed') {
      for (const id of residents()) { if (id === G.villagerId) continue; const n = G.npcNeeds(id); if (n) n.hunger = 0; }
      G.state.scholar.kcal = Math.max(G.state.scholar.kcal || 0, 2000);
      // The pantry never stands bare (the famine clock counts bare-pantry
      // days), but it is never filled toward its cap either: a full pantry
      // switches on the full-pantry rule and draws raids, which would
      // measure fullness, not hunger.
      try {
        const short = FED.floor(G, residents()) - G.pantryKcal();
        if (short > 0) { stock.call(G, short, 'fed-arm', {}); A.fedKcal += short; }
      } catch (e) { warn('fed pantry', e); }
    } else if (arm === 'nogarden') {
      const plots = G.gardenPlots(); if (plots.length) plots.length = 0;
      v.gardenKeeper = null;
    }
  };
  // In the skills arm no skill is learned in the day and every read says no.
  if (arm === 'skills') skillsArmReads(G);
  const anySkill = () => {
    const v = v0(), s = G.state.scholar || {};
    if ((s.backgroundAbilities || []).length || (s.skillEvolutions || []).length || Object.keys(((G.state.codex || {}).skills) || {}).length) return true;
    if (Object.values(v.npcSkills || {}).some(l => (l || []).length) || Object.values(v.npcSkillEvo || {}).some(m => Object.keys(m || {}).length)) return true;
    return residents().some(id => { const vp = G.vpOf ? G.vpOf(id) : null; return !!(vp && (vp.knowsSnare || vp.knowsPit)); });
  };
  const levelsOf = (vid) => { const g = ((v0().npcXp || {})[vid] || {}).granted || {}; let n = 0; for (const x of Object.values(g)) n += typeof x === 'number' ? x : (Array.isArray(x) ? x.length : 1); return n; };
  const ablOf = (vid) => ((v0().npcAbilities || {})[vid] || []).map(a => a && (a.id || a));
  const sample = () => {
    const v = v0();
    A.sampleDays++;
    try { if (anySkill()) A.skillDays = (A.skillDays || 0) + 1; } catch (e) { warn('skill sample', e); }
    // Synergies in force on the day (the synergies arm must read 0): the
    // bearer's active ones and every villager's found ones.
    try { const n = (G.state.scholar.activeSynergies || []).length + Object.values(v.npcSynergies || {}).reduce((t, l) => t + (l || []).length, 0); if (n) A.synergyDays = (A.synergyDays || 0) + 1; A.synergyMax = Math.max(A.synergyMax || 0, n); } catch (e) { warn('synergy sample', e); }
    // What the day's meals drew from Haven's food.
    try { A.books.eaten += (v.eatHistory || []).slice(-1)[0] || 0; } catch (e) { warn('food books', e); }
    // The pantry against its cap, the days over the throttle's plenty line
    // (pantryFreshDays > 4: the full-pantry rule), and the famine clock.
    try {
      const cap = G.pantryCapKcal ? G.pantryCapKcal() : 0, share = cap > 0 ? (G.pantryKcal() / cap) : 0;
      A.pantryShareSum += share; A.pantryShareMax = Math.max(A.pantryShareMax, share);
      if (G.pantryFreshDays && G.pantryFreshDays() > 4) A.plentyDays++;
      A.maxHungryDays = Math.max(A.maxHungryDays, (v.hungryDays || 0));
    } catch (e) { warn('pantry sample', e); }
    const ids = residents();
    // Residents (not the player) on each sampled day: goals-eval compares a
    // pair of runs over the days both can be read (residentsByDay, pairRd).
    A.residentsByDay.push(ids.filter(id => id !== G.villagerId).length);
    A.maxRoster = Math.max(A.maxRoster, ids.length);
    if ((G.pantryKcal ? G.pantryKcal() : 0) < 500) A.lowPantryDays++;
    try { if (G.isLeanSeason && G.isLeanSeason()) { A.leanDays++; if (!A.leanOnset) A.leanOnset = { day: G.state.scholar.day, preservedKcal: Math.round(G.pantryPreservedKcal ? G.pantryPreservedKcal() : 0), residents: ids.length }; } } catch (e) { warn('lean', e); }
    for (const id of ids) {
      if (id === G.villagerId) continue;
      A.residentDays++;
      A.present[id] = (A.present[id] || 0) + 1;
      if (!(id in A.startLevels)) { A.startLevels[id] = levelsOf(id); A.startAbilities[id] = ablOf(id); }
      const n = G.npcNeeds(id);
      if (n && (n.hunger || 0) >= 80) A.hungry++;
      for (const a of ablOf(id)) A.npcHeldDays[a] = (A.npcHeldDays[a] || 0) + 1;
    }
    for (const a of (G.state.scholar.abilities || [])) { const id = a && (a.id || a); A.heldDays[id] = (A.heldDays[id] || 0) + 1; }
  };
  // The policy hears which arm it is in on every call (ctx.arm): the
  // harness gives the policy its own ctx (sim-harness runDays).
  const tellArm = c => { if (c) c.arm = arm; };
  const wrapped = Object.assign({}, policy, {
    upkeep(Gm, ctx) { tellArm(ctx); applyArm(); const r = policy.upkeep ? policy.upkeep.call(policy, Gm, ctx) : undefined; applyArm(); return r; },
    daily(Gm, ctx) {
      tellArm(ctx);
      applyArm();
      const r = policy.daily ? policy.daily.call(policy, Gm, ctx) : undefined;
      applyArm();
      try { food.look(); } catch (e) { warn('food cards', e); }
      try { sample(); } catch (e) { warn('sample', e); }
      return r;
    },
  });
  if (policy.setup) wrapped.setup = function (Gm, c) { tellArm(c); return policy.setup.call(policy, Gm, c); };
  const ctx = {};
  A.startRoster = residents().length;
  try { if (wrapped.setup) wrapped.setup(G, ctx); } catch (e) { warn('setup', e); }
  await quietLog(() => runDays(G, wrapped, { days, ctx }));

  // ---- read the world ----
  const v = v0(), tel = G.state.telemetry || [];
  const count = (pred, key) => { const c = {}; for (const e of tel) if (pred(e)) { const k = key(e); c[k] = (c[k] || 0) + 1; } return c; };
  for (const [id, n] of Object.entries(npcUses(tel))) A.npcUse[id] = (A.npcUse[id] || 0) + n;
  for (const [k, n] of Object.entries(A.castBy)) if (k !== 'player') { const held = ablOf(k).find(a => a === 'green_thumb' || a === 'green_whisper') || 'green_thumb'; A.npcUse[held] = (A.npcUse[held] || 0) + n; }
  const deaths = tel.filter(e => e.type === 'death');
  const human = deaths.filter(e => e.player || e.kind === 'villager' || e.kind === 'person' || e.kind === 'player');
  // A Haven that scattered or died out is lost: the people who walked away
  // are nobody's residents (the first version counted them alive, so a run
  // that scattered on day 7 looked like a full Haven).
  const runEnd = G.state.runEnd || null;
  // A raid that broke Haven scattered it too (scatter.js, 2026-12-16): the
  // run goes on as a party on the road, but Haven is lost.
  const villageLost = !!G.villageLost || !!(runEnd && runEnd.reason === 'village-lost') || !!(G.state.scatter && G.state.scatter.day != null);
  const aliveRaw = residents().length;
  const alive = villageLost ? 0 : aliveRaw;
  const abilityDefs = {};
  for (const a of (G.data.abilities || [])) abilityDefs[a.id] = { path: a.path || null, lane: a.lane || null, actions: (a.actions || []).length };
  const heard = (() => { let n = 0; for (const list of Object.values(G.state.placeGains || {})) for (const r of (list || [])) if (r && r.who && r.who !== G.villagerId && r.heard) n++; return n; })();
  const out = {
    seed, policy: policyName, arm, days, sitRule: process.env.TABLE_SIT_RULE || require('./policies/table-judgment.js').DEFAULT_RULE,
    day: G.state.scholar.day, over: runOutcome(G).over, won: runOutcome(G).won,
    alive, startRoster: A.startRoster, maxRoster: A.maxRoster, communityLost: alive === 0 || villageLost, aliveRaw, runEnd: runEnd ? (runEnd.reason + (runEnd.why ? ':' + runEnd.why : '')) : null,
    // A Haven lost to famine: its people scattered after the shared stores
    // stood empty (game.js endDay famine clock, runEnd why 'scattered').
    famineLost: villageLost && !!(runEnd && runEnd.why === 'scattered'),
    asks: Object.assign({}, ((G.state.havenLifeLog || {}).answers) || {}),
    leanOnset: A.leanOnset || null,
    putBy: (() => { const a = ((G.state.havenLifeLog || {}).answers) || {}; return { told: a['putby:putby'] || 0, later: a['putby:later'] || 0, called: !!((G.state.village || {}).putByCall) }; })(),
    foodAnswers: Object.values(food.answered).reduce((a, b) => a + b, 0), foodAnswered: food.answered, foodPromises: food.promises, foodFlow: food.flow, foodLapsed: food.lapsed, foodBooks: Object.assign({ redirects: v.throttleRedirects || 0 }, A.books),
    humanDeaths: human.length, deathCauses: count(e => e.type === 'death' && (e.player || e.kind === 'villager' || e.kind === 'person' || e.kind === 'player'), e => String(e.cause || '?')),
    hungry: A.hungry, residentDays: A.residentDays, lowPantryDays: A.lowPantryDays, sampleDays: A.sampleDays, synergyDays: A.synergyDays || 0, skillDays: A.skillDays || 0, synergyMax: A.synergyMax || 0, residentsByDay: A.residentsByDay,
    start, leanDays: A.leanDays,
    pantryEnd: Math.round(G.pantryKcal ? G.pantryKcal() : 0), fedKcal: A.fedKcal,
    pantryShare: { mean: A.sampleDays ? +(A.pantryShareSum / A.sampleDays).toFixed(4) : 0, max: +A.pantryShareMax.toFixed(4) }, plentyDays: A.plentyDays, maxHungryDays: A.maxHungryDays,
    raids: Object.assign({}, ((G.state.village || {}).raidStats) || {}),
    stock: A.stock, taskDays: A.taskDays, taskKcal: A.taskKcal,
    forage: { trips: A.forageTrips, kcal: A.forageKcal, days: A.forageDays },
    garden: {
      playerTicks: A.gardenPlayerTicks, playerKcal: A.gardenPlayerKcal, harvestEvents: A.gardenHarvestEvents,
      villagerKcal: Object.entries(A.stock).filter(([k]) => /Garden harvest/.test(k)).reduce((t, [, n]) => t + n, 0),
      keeperDays: A.taskDays.garden || 0, casts: A.casts, bedDeaths: A.bedDeaths,
      beds: (() => { try { return G.gardenPlots().map(p => ({ pid: p.pid, planted: p.plantedDay, dead: !!p.dead, last: p.lastHarvest || 0 })); } catch (e) { return null; } })(),
    },
    combat: count(e => e.type === 'combat_end', e => String(e.result)),
    playerUse: A.playerUse, playerUseFail: A.playerUseFail, heldDays: A.heldDays, npcHeldDays: A.npcHeldDays, npcUse: A.npcUse,
    told: A.told, heard, abilityDefs,
    pressure: readPressure(G, tel, hpLost),
    villagers: Object.keys(A.present).map(vid => {
      const p = G.getPerson ? G.getPerson(vid) : null, pers = (p && p.personality) || {};
      const end = ablOf(vid);
      let goal = null; try { goal = G.npcGoal ? G.npcGoal(vid) : null; } catch (e) { warn('goal', e); }
      let calling = null; try { const c = G.villagerCalling ? G.villagerCalling(vid) : null; calling = c && c.path || null; } catch (e) { warn('calling', e); }
      return { vid, alive: !!(p && !p.dead), days: A.present[vid], sharing: pers.sharing || null, temper: pers.temperament || null,
        levelsGained: Math.max(0, levelsOf(vid) - (A.startLevels[vid] || 0)), abilitiesGained: end.filter(a => !(A.startAbilities[vid] || []).includes(a)).length,
        abilities: end, work: A.work[vid] || 0, goal: goal && (goal.id || goal.kind || goal) || null, calling };
    }),
  };
  return out;
}

if (require.main === module) {
  const seed = Number(process.env.SEED || 7), days = Number(process.env.DAYS || 60);
  probe({ seed, policyName: process.env.POLICY || 'capable', days, arm: process.env.ARM || 'none' })
    .then(out => { const s = JSON.stringify(out); if (process.env.OUT) fs.writeFileSync(process.env.OUT, s); else process.stdout.write(s + '\n'); })
    .catch(e => { console.error(e && e.stack || e); process.exit(1); });
}
// skillsArmReads(G): the skills arm's reads. Nobody learns a human skill
// (learnSkill, npcLearnSkill),
// and whatever asks whether someone knows one hears no, the bearer or a
// villager (knowledgeSkillsOf, npcKnowsSkill, villagerKnowsSnare).
function skillsArmReads(G) {
  G.learnSkill = () => false;
  G.npcLearnSkill = () => false;
  G.knowledgeSkillsOf = () => ({});
  G.npcKnowsSkill = () => false;
  if (G.villagerKnowsSnare) G.villagerKnowsSnare = () => false;
}

module.exports = { skillsArmReads, probe, runOutcome, ARMS, POLICY_ARMS, honorsArm, readPressure, npcUses, watchFood, FED };
