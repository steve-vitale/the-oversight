#!/usr/bin/env node
// gsprobe4.js (w8 2026-12-26): gsprobe2 plus why each resident bed was sown (Game.gardenSowReasons: trade, magic, learned rows), read at the sow; nothing else changed.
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
//   skills     every human skill removed (player background skills, the
//              skill lane, villagers' npcSkills)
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
const ARMS = ['none', 'skills', 'abilities', 'fed', 'nogarden', 'ordinarygarden'].concat(POLICY_ARMS);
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
    npcUse: {}, hungry: 0, residentDays: 0, lowPantryDays: 0, sampleDays: 0, leanDays: 0, told: 0, bedDeaths: { weeds: 0, other: 0 },
    forageTrips: 0, forageKcal: 0, forageDays: 0, work: {}, present: {}, startLevels: {}, startAbilities: {}, startRoster: 0, maxRoster: 0, fedKcal: 0,
    pantryShareSum: 0, pantryShareMax: 0, plentyDays: 0, maxHungryDays: 0,
  };
  let curTask = null;
  // hunger panel: each famine ask as it is made, with whether that fire is
  // bound to Haven and whether Haven fed it before (read only).
  A.hAsks = [];
  // scattered split: what raids took from the stores, by day (read only)
  A.hPill = {};
  if (typeof G.raidPillage === 'function') {
    const rp0 = G.raidPillage;
    G.raidPillage = function () { const got = rp0.apply(this, arguments); try { const d = (this.state.scholar || {}).day || 0; A.hPill[d] = (A.hPill[d] || 0) + (Number(got) || 0); } catch (e) { warn('pill', e); } return got; };
  }
  if (typeof G._rivalHungerAsk === 'function') {
    const h0 = G._rivalHungerAsk;
    G._rivalHungerAsk = function (ov) {
      const q = h0.apply(this, arguments);
      if (q) {
        try {
          const l = this.linkWith ? this.linkWith(ov.id) : null;
          const bound = l ? (l.kind === 'covenant' || l.kind === 'trade' ? l.kind : (l.primary === 'haven' ? 'bows' : 'over')) : null;
          const log = ((this.state.rivals || {}).log) || [];
          const fed = log.some(e => e.village === ov.id && e.kind === 'tribute-paid');
          A.hAsks.push({ d: (this.state.scholar || {}).day || 0, v: ov.id, kcal: q.kcal, bound, fedBefore: fed, visited: !!ov.generated, pop: ov.population | 0 });
        } catch (e) { warn('ask tag', e); }
      }
      return q;
    };
  }
  // hunger panel: raid nights, counted from what Haven is told (den raids
  // and a village's spears at the treeline), in any version of the game.
  for (const fn of ['say', 'sayHavenNews']) {
    const f0 = G[fn];
    if (typeof f0 !== 'function') continue;
    G[fn] = function (m) {
      try { const t = String(m || ''); const k = fn === 'sayHavenNews' ? (/RAID — /.test(t) ? 'den' : null) : (/Shouts from the treeline/.test(t) ? 'village' : null); const fill = /ate its fill of the stores \(([\d,]+) kcal\)/.exec(t); if (fill) { A.hFill = (A.hFill || 0) + Number(fill[1].replace(/,/g, '')); A.hFillN = (A.hFillN || 0) + 1; } const gz = /gorges at the treeline — ([\d,]+) kcal gone/.exec(t); if (gz) A.hGorge = (A.hGorge || 0) + Number(gz[1].replace(/,/g, '')); if (k) { A.hRaid = (A.hRaid || 0) + 1; A.hRaidNews = A.hRaidNews || {}; A.hRaidNews[k] = (A.hRaidNews[k] || 0) + 1; } } catch (e) { warn('raid count', e); }
      return f0.apply(this, arguments);
    };
  }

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
    } else if (arm === 'skills') {
      G.state.scholar.backgroundAbilities = [];
      G.skillLaneEntries = () => [];
      for (const k of Object.keys(v.npcSkills || {})) v.npcSkills[k] = [];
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
  const levelsOf = (vid) => { const g = ((v0().npcXp || {})[vid] || {}).granted || {}; let n = 0; for (const x of Object.values(g)) n += typeof x === 'number' ? x : (Array.isArray(x) ? x.length : 1); return n; };
  const ablOf = (vid) => ((v0().npcAbilities || {})[vid] || []).map(a => a && (a.id || a));
  // BEARER (w8 2026-12-24): one row a day for the bearer's body and the
  // day's choices, to price the parity arm and trace starvation deaths.
  A.bear = []; A.acts = {};
  // BEARER NIGHTS (w8 2026-12-24, the lead's count): one row a bearer night at
  // bed: [day, atHaven, belly, need, stores, lastMeal, lastMealHalf, rationed,
  // trust, arrivedDay, lineage]. lastMeal is what the hall served the night
  // before (villageMeal, after resolveDay); lastMealHalf its half-ration gate.
  A.bn = []; let lastMeal = null, lastHalf = null, lastPrice = 0; // hprobe8: col 11 = the price part served at the last meal (option ii; 0 in base)
  { const vm0 = G.villageMeal; if (typeof vm0 === 'function') G.villageMeal = function () {
      const s = G.state.scholar || {}, v = G.state.village || {}; const k0 = s.kcal || 0; let half = null;
      try { const tr = (v.trust || {})[G.villagerId]; const t = tr === undefined ? 10 : tr; const neu = typeof G.bearerNewToHaven === 'function' ? G.bearerNewToHaven() : (((G.lineage && G.lineage()) || []).length === 0 || !!(G.isNewcomer && G.isNewcomer(G.villagerId))); half = t < 30 && neu; } catch (e) { warn('bn half', e); }
      const r = vm0.apply(this, arguments); lastMeal = Math.round((s.kcal || 0) - k0); lastHalf = half; lastPrice = Math.round(Number(v.lastPlayerPrice) || 0); return r; }; else console.warn('[bn] no villageMeal'); }
  { const g0 = G.settleGifts; if (typeof g0 === 'function') G.settleGifts = function (who, ate, need) {
      try { if (who === 'player') { const s = G.state.scholar || {}, v = G.state.village || {}; const d = s.day || 0; let atH = null, left = 0, lin = 0; try { atH = G.playerAtHaven ? !!G.playerAtHaven() : null; left = G.pantryKcalLive ? G.pantryKcalLive(v) : 0; lin = ((G.lineage && G.lineage()) || []).length; } catch (e2) { warn('bn where', e2); }
        A.bn.push([d, atH ? 1 : 0, Math.round(Number(ate) || 0), Math.round(Number(need) || 0), Math.round(left), lastMeal, lastHalf ? 1 : 0, (v.rationing && v.rationing.until >= d) ? 1 : 0, (v.trust || {})[G.villagerId], (v.arrivedDay || {})[G.villagerId], lin, lastPrice]); } } catch (e) { warn('bn row', e); }
      return g0.apply(this, arguments); }; }
  // NIGHT COVER (w8 2026-12-24, lead's ask; one definition with w12's
  // fill-panel R.nights): residents per villagerMealDay call, eaten r.ate,
  // need kcalPerDay (x0.5 under rationing), fasting its own band; the bearer
  // at bed (the settleGifts('player', kcal, need) call, present in both arms)
  // as scholar.kcal against dailyNeed + metabolicDaily. Bands >=95%, 60-95%,
  // <60%. Read only.
  A.cover = {};
  const away = (vid) => { try { return !!(((G.state.village || {}).away || {})[vid]); } catch (e) { warn('cover away', e); return false; } };
  const cls3 = (ate, need) => ate >= need * 0.95 ? 'full' : ate >= need * 0.6 ? 'short' : 'hungry';
  const coverNote = (who, d, ate, need, fasting, fullNeed, rationed, extra) => {
    const band = d <= 30 ? 'd1-30' : d <= 60 ? 'd31-60' : d <= 90 ? 'd61-90' : 'd91+';
    const o = (A.cover[who + ' ' + band] = A.cover[who + ' ' + band] || { full: 0, short: 0, hungry: 0, fasting: 0, fullF: 0, shortF: 0, hungryF: 0, rationed: 0, nights: 0, ate: 0, need: 0, fullNeed: 0, where: {} });
    o.nights++; o.ate += ate; o.need += need; o.fullNeed += fullNeed; if (rationed) o.rationed++;
    if (fasting) { o.fasting++; return; }
    o[cls3(ate, need)]++; o[cls3(ate, fullNeed) + 'F']++;
    if (extra && ate < need * 0.6) o.where[extra] = (o.where[extra] || 0) + 1;
  };
  { const m0 = G.villagerMealDay; if (typeof m0 === 'function') G.villagerMealDay = function (vid, person, vv) {
      const r = m0.apply(this, arguments);
      try { const d = ((G.state.scholar || {}).day) || 0; const V = vv || G.state.village || {}; const ration = !!(V.rationing && V.rationing.until >= d);
        const nb = ((person || {}).kcalPerDay || 2000) * (ration ? 0.5 : 1); const full = ((person || {}).kcalPerDay || 2000); let left = 0; try { left = G.pantryKcalLive ? G.pantryKcalLive(V) : 0; } catch (eL) { warn('cover left', eL); } coverNote('res', d, (r && r.ate) || 0, nb, !!(r && r.fasting), full, ration, (away(vid) ? 'away' : 'home') + '/' + (left >= full ? 'storeHeldANight' : 'storeShort')); } catch (e) { warn('cover res', e); }
      return r; }; else console.warn('[cover] no villagerMealDay'); }
  { const g0 = G.settleGifts; if (typeof g0 === 'function') G.settleGifts = function (who, ate, need) {
      try { if (who === 'player') { let atH = null, left = 0; try { atH = G.playerAtHaven ? !!G.playerAtHaven() : null; left = G.pantryKcalLive ? G.pantryKcalLive(G.state.village) : 0; } catch (eB) { warn('cover where', eB); } coverNote('bearer', ((G.state.scholar || {}).day) || 0, Number(ate) || 0, Number(need) || 0, false, Number(need) || 0, false, (atH ? 'atHaven' : 'away') + '/' + (left >= (Number(need) || 0) ? 'storeHeldANight' : 'storeShort')); } } catch (e) { warn('cover bearer', e); }
      return g0.apply(this, arguments); }; else console.warn('[cover] no settleGifts'); }
  A.bear = []; A.acts = {};
  // NIGHT COVER (w8 2026-12-24, lead's ask): every hungryNight call, the
  // one reader for residents and bearer: share of need covered, by day band.
  A.cover = {}; A.inRes = false;
  { const m0 = G.villagerMealDay; if (typeof m0 === 'function') G.villagerMealDay = function () { const was = A.inRes; A.inRes = true; try { return m0.apply(this, arguments); } finally { A.inRes = was; } }; else console.warn('[cover] no villagerMealDay'); }
  { const h0 = G.hungryNight; if (typeof h0 === 'function') G.hungryNight = function (ate, need) {
      const r = h0.apply(this, arguments);
      const d = ((G.state.scholar || {}).day) || 0; const band = d <= 30 ? '1-30' : d <= 60 ? '31-60' : d <= 90 ? '61-90' : '91+';
      const f = need > 0 ? (Number(ate) || 0) / need : 1; const k = f >= 0.95 ? 'ge95' : f >= 0.6 ? 'r60_95' : 'lt60';
      const key = (A.inRes ? 'res ' : 'bearer ') + band; const b = A.cover[key] = A.cover[key] || { ge95: 0, r60_95: 0, lt60: 0, fired: 0 }; b[k]++; if (r) b.fired++;
      return r; }; else console.warn('[cover] no hungryNight');
  }
  { const d0 = G.doAction; G.doAction = function (kind) { const dd = (G.state.scholar || {}).day || 0; const k = String(kind); A.acts[dd] = A.acts[dd] || {}; A.acts[dd][k] = (A.acts[dd][k] || 0) + 1; return d0.apply(this, arguments); }; }
  { for (const fn of ['eatFood', 'eatOne', 'eatBulk', 'eatFromPack', 'villageMeal', 'travelTo', 'returnToVillage', 'goHome']) { const f0 = G[fn]; if (typeof f0 !== 'function') continue; G[fn] = function () { const dd = (G.state.scholar || {}).day || 0; A.acts[dd] = A.acts[dd] || {}; A.acts[dd][fn] = (A.acts[dd][fn] || 0) + 1; return f0.apply(this, arguments); }; } }
  // FOOD TRIPS (w8 2026-12-24): every heal check under 70 on a food trip by
  // one weak with hunger: did they go, and if not, why.
  A.trip = { checks: 0, go: 0, stocked: 0, lowHp: 0, nature: 0, natureBy: {} };
  { const h0 = G.villagerHealCheck; if (typeof h0 === 'function') G.villagerHealCheck = function (vid, first, opts) {
      try { const v = G.state.village || {}; const hp = (v.health || {})[vid] ?? 100; const ceil = G.careCeiling ? G.careCeiling(vid) : 100;
        if (opts && opts.foodTrip && hp < 70 && hp >= ceil && G.weakFoodTripCfg) { A.trip.checks++; const bare = G.havenStoresBare(); const nat = G.weakFoodTripNature(vid);
          if (!bare) A.trip.stocked++; else if (!(hp >= (G.weakFoodTripCfg().minHealth || 50))) A.trip.lowHp++; else if (!nat) { A.trip.nature++; const t = String(G.npcTemper(vid) || '?'); A.trip.natureBy[t] = (A.trip.natureBy[t] || 0) + 1; } else A.trip.go++; } } catch (e) { warn('trip probe', e); }
      return h0.apply(this, arguments); }; }
  // BEARER NIGHTS: weakness each hungry night added (the bearer's size).
  A.weakGain = [];
  const bearRow = () => {
    const s = G.state.scholar || {}, v = G.state.village || {};
    let carried = 0; for (const it of (s.inventory || [])) { const k = Number(it && (it.kcal || it.kcalPerUnit)) || 0; carried += k * (Number(it.units) || 1); }
    const atH = (() => { try { return G.playerAtHaven ? !!G.playerAtHaven() : null; } catch (e) { return null; } })();
    { const last = A.bear[A.bear.length - 1]; const wNow = Math.round(((v.hungerHurt || {})[G.villagerId]) || 0); if (last && last[1] === G.villagerId && wNow > last[4]) A.weakGain.push(wNow - last[4]); }
    A.bear.push([s.day, G.villagerId, Math.round(s.health || 0), G.maxHealth ? G.maxHealth() : 100, Math.round(((v.hungerHurt || {})[G.villagerId]) || 0), s.hungerNights || 0, Math.round(s.kcal || 0), Math.round(G.pantryKcal ? G.pantryKcal() : 0), Math.round(carried), atH ? 1 : 0, v.hungryDays || 0]);
  };
  const sample = () => {
    try { bearRow(); } catch (e) { warn('bear', e); }
    const v = v0();
    A.sampleDays++;
    try { (A.hSeries = A.hSeries || []).push([(G.state.scholar || {}).day || 0, Math.round(G.pantryKcal ? G.pantryKcal() : 0), (v.roster || []).length, A.hRaid || 0]); } catch (e) { warn('series', e); }
    // The pantry against its cap, the days over the throttle's plenty line
    // (pantryFreshDays > 4: the full-pantry rule), and the famine clock.
    try {
      const cap = G.pantryCapKcal ? G.pantryCapKcal() : 0, share = cap > 0 ? (G.pantryKcal() / cap) : 0;
      A.pantryShareSum += share; A.pantryShareMax = Math.max(A.pantryShareMax, share);
      if (G.pantryFreshDays && G.pantryFreshDays() > 4) A.plentyDays++;
      A.maxHungryDays = Math.max(A.maxHungryDays, (v.hungryDays || 0));
    } catch (e) { warn('pantry sample', e); }
    const ids = residents();
    A.maxRoster = Math.max(A.maxRoster, ids.length);
    if ((G.pantryKcal ? G.pantryKcal() : 0) < 500) A.lowPantryDays++;
    try { if (G.villageRaidDrive && G.havenAsSeen) { const D = A.hDrive = A.hDrive || { days: 0, perHead: 0, vDays: 0, greedDays: 0, hungerDays: 0, grudgeDays: 0, push: 0, dens: 0, denPush: 0, denSmell: 0, cap: 0 }; D.days++; const hv = G.havenAsSeen(); D.perHead += hv.perHeadDays || 0; D.cap += (G.pantryCapKcal ? G.pantryCapKcal() : 0);
      for (const ov of (G.state.otherVillages || [])) { if (!ov || ov.extinct) continue; let k = false; try { k = G.villageKnowsVillage ? G.villageKnowsVillage(ov.id, 'haven') : false; } catch (e) { console.warn('probe knows', e); } if (!k) continue; const dr = G.villageRaidDrive(ov); if (!dr) continue; D.vDays++; D.push += dr.push || 0; if ((dr.parts||{}).greed > 0) D.greedDays++; if ((dr.parts||{}).hunger > 0) D.hungerDays++; if ((dr.parts||{}).grudge > 0) D.grudgeDays++; }
      const dens = G.raidDens ? G.raidDens() : []; D.dens += dens.length; for (const dn of dens) { const dd = G.denRaidDrive(dn) || {}; D.denPush += dd.push || 0; D.denSmell += dd.smell || 0; } } } catch (e) { console.warn('probe drive', e); }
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
  // WATER (hprobe7, w8 2026-12-24): read-only, once a day at the policy's
  // daily call. Mornings with only creek water and no wood (the night ended
  // that way), the bearer's gut-rot days and thirst, residents' gut-rot days.
  const W = { days: 0, creekNoWood: 0, creekOnly: 0, bearerGutrot: 0, bearerThirsty: 0, bearerDry: 0, resGutrot: 0, resDays: 0 };
  const waterSample = () => {
    const vv = G.state.village || {}, sc = G.state.scholar || {}, w = vv.water || {};
    if (G.over) return;
    W.days++;
    let fuel = 0; try { fuel = G.havenFuelLogs ? G.havenFuelLogs() : (vv.wood || 0); } catch (e) { warn('water fuel', e); }
    const creekOnly = (w.clean || 0) < 1 && (w.dirty || 0) >= 1;
    if (creekOnly) W.creekOnly++;
    if (creekOnly && fuel <= 0) W.creekNoWood++;
    try { if (G.hasStatus && G.hasStatus('scholar', 'gutrot')) W.bearerGutrot++; } catch (e) { warn('water gutrot', e); }
    if ((sc.hydration ?? 100) < 30) W.bearerThirsty++;
    if ((sc.hydration ?? 100) <= 0) W.bearerDry++;
    for (const [vid, sk] of Object.entries(vv.sick || {})) if (sk && /gut rot/.test(sk.name || '')) W.resGutrot++;
    W.resDays += residents().length;
  };
  // The policy hears which arm it is in on every call (ctx.arm): the
  // harness gives the policy its own ctx (sim-harness runDays).
  const tellArm = c => { if (c) c.arm = arm; };
  const wrapped = Object.assign({}, policy, {
    upkeep(Gm, ctx) { tellArm(ctx); applyArm(); const r = policy.upkeep ? policy.upkeep.call(policy, Gm, ctx) : undefined; applyArm(); return r; },
    daily(Gm, ctx) {
      polCtx = ctx || polCtx;
      tellArm(ctx);
      applyArm();
      const r = policy.daily ? policy.daily.call(policy, Gm, ctx) : undefined;
      applyArm();
      try { sample(); } catch (e) { warn('sample', e); }
      try { waterSample(); } catch (e) { warn('water sample', e); }
      try { twSample(); } catch (e) { warn('tw sample', e); }
      try { closeDay(); } catch (e) { warn('lg close', e); }
      return r;
    },
  });
  if (policy.setup) wrapped.setup = function (Gm, c) { tellArm(c); return policy.setup.call(policy, Gm, c); };
  const ctx = {};
  let polCtx = ctx; // the harness gives the policy its own ctx (hprobe9 fix: read the bot's counters from it)
  // FOOD LEDGER (hprobe9, w8 2026-12-24, the lead's replay ask): read-only.
  // Each day (closed at the policy's daily call): Haven's pantry at the
  // start and end, food in by source (stockPantry name and caller,
  // pantryTakeIn), food out by caller (pantryDraw), and heads; the rest of
  // the change (spoiled, lost, edited directly) is the residual. Callers are
  // read from the stack (no RNG). Plus the lines said, for the screen's week.
  const LG = { days: [], says: [] }; let cur = null;
  const pk = () => { try { return Math.round(G.pantryKcalLive ? G.pantryKcalLive(G.state.village) : 0); } catch (e) { warn('lg pk', e); return 0; } };
  const caller = () => { const st = String(new Error().stack || '').split('\n').slice(3); for (const l of st) { const m = l.match(/at (?:Object\.)?([A-Za-z_$][\w$.]*) /); if (m && !/pantryDraw|stockPantry|pantryTakeIn|apply|call|Array|forEach|map/.test(m[1])) return m[1].replace(/^Object\./, ''); } return '?'; };
  const openDay = () => { cur = { day: (G.state.scholar || {}).day || 0, start: pk(), in: {}, out: {}, heads: 0, end: null, mealBearer: 0, priceBearer: 0 }; };
  const addTo = (o, k, n) => { o[k] = Math.round((o[k] || 0) + n); };
  { const d0 = G.pantryDraw; if (typeof d0 === 'function') G.pantryDraw = function (v, want, opts) { const r = d0.apply(this, arguments); try { if (cur && v === G.state.village && r && r.taken > 0) addTo(cur.out, caller(), r.taken); } catch (e) { warn('lg draw', e); } return r; }; }
  { const s0 = G.stockPantry; if (typeof s0 === 'function') G.stockPantry = function (kcal, name) { const before = pk(); const r = s0.apply(this, arguments); try { if (cur) addTo(cur.in, caller() + ':' + String(name || '?').slice(0, 24), pk() - before); } catch (e) { warn('lg stock', e); } return r; }; }
  { const t0 = G.pantryTakeIn; if (typeof t0 === 'function') G.pantryTakeIn = function () { const before = pk(); const r = t0.apply(this, arguments); try { if (cur) addTo(cur.in, 'takeIn:' + caller(), pk() - before); } catch (e) { warn('lg takein', e); } return r; }; }
  { const sy = G.say; if (typeof sy === 'function') G.say = function (t) { try { if (typeof t === 'string' && LG.says.length < 6000 && /ration|famine|pantry|hungry|hunger|food|stores|starv|eat|meal|kcal|No way out|static now|cannot leave|can't leave|trapped/i.test(t)) LG.says.push([(G.state.scholar || {}).day || 0, t.slice(0, 220)]); } catch (e) { warn('lg say', e); } return sy.apply(this, arguments); }; }
  const closeDay = () => { if (!cur) return; cur.end = pk(); cur.heads = residents().length; const v = G.state.village || {}; cur.mealBearer = Math.round(Number(v.lastPlayerMeal) || 0); cur.priceBearer = Math.round(Number(v.lastPlayerPrice) || 0); try { cur.trend = G.pantryTrendText ? String(G.pantryTrendText() || '').slice(0, 200) : null; } catch (e) { warn('lg trend', e); } try { cur.hungerLevel = G.havenHungerLevel ? G.havenHungerLevel() : null; } catch (e) { warn('lg hl', e); } try { const sd = G.havenStoresDays ? G.havenStoresDays() : null; cur.storesDays = sd ? sd.water : null; } catch (e) { warn('lg sd', e); } LG.days.push(cur); openDay(); };
  // DEATH CONTEXT (hprobe8, w8 2026-12-24): read-only wraps. Each journey
  // start records the bearer's state on leaving and the bot's reason
  // (ctx.plOut kind/target); each bearer death records where it happened.
  const DX = { departs: [], deaths: [] };
  const homeXY = () => { try { const h = G.favorHomePoint ? G.favorHomePoint() : null; return h ? [h.x, h.y] : [(G.state.village || {}).px, (G.state.village || {}).py]; } catch (e) { warn('dx home', e); return [null, null]; } };
  const snap = () => { const sc = G.state.scholar || {}; const m = G.map || {}; const [hx, hy] = homeXY(); let atH = null; try { atH = G.playerAtHaven ? !!G.playerAtHaven() : null; } catch (e) { warn('dx atH', e); }
    return { day: sc.day || 0, part: G.dayPart || 0, hp: sc.health ?? sc.hp ?? null, maxHp: sc.maxHealth ?? null, kcal: Math.round(sc.kcal || 0), hyd: Math.round(sc.hydration ?? 100), px: m.px ?? null, py: m.py ?? null, dist: (hx == null || m.px == null) ? null : Math.max(Math.abs(m.px - hx), Math.abs(m.py - hy)), atHaven: atH, lin: ((G.lineage && G.lineage()) || []).length }; };
  if (typeof G.journeyStart === 'function') { const js0 = G.journeyStart; G.journeyStart = function (plan) { try { const o = snap(); o.kind = (plan && plan.kind) || (polCtx.plOut && polCtx.plOut.kind) || null; const t = (plan && plan.target) || null; o.target = t ? (t.label || t.name || t.id || t.village || (t.x != null ? t.x + ',' + t.y : null)) : null; DX.departs.push(o); } catch (e) { warn('dx depart', e); } return js0.apply(this, arguments); }; }
  if (typeof G.registerDeath === 'function') { const rd0 = G.registerDeath; G.registerDeath = function (opts) { try { if (opts && opts.player) { const o = snap(); o.cause = opts.cause || null; o.killer = opts.killerId || opts.monsterId || null; o.out = polCtx.plOut ? Object.assign({}, polCtx.plOut, { target: polCtx.plOut.target ? (polCtx.plOut.target.label || polCtx.plOut.target.name || polCtx.plOut.target.id || null) : null }) : null; DX.deaths.push(o); } } catch (e) { warn('dx death', e); } return rd0.apply(this, arguments); }; }
  // TRIBUTE LEDGER (hprobe10, w8 2026-12-25, famine tribute 16): read-only.
  // Each link payment (payTribute: day, kcal, the link's master) and, once a
  // day, every link where Haven is the subordinate: arrears, trust and the
  // master's last week answer (tributeWeek.js lastSettle, when it exists).
  // v2 (before any run): each day also the link's age and succession trust
  // (the good-standing bar reads it), every link Haven leads (TW.over: what
  // they owe Haven), and each titan call: the allied links' debts and trust
  // at the call, and the muster's allies before and after (TW.calls).
  const TW = { pays: [], days: [], settles: [], over: [], calls: [] }; const seenSettle = {};
  { const c0 = G.soundTitanCall; if (typeof c0 === 'function') G.soundTitanCall = function (tid) {
      const day = (G.state.scholar || {}).day || 0, mu = () => { try { const m = ((G.state.titans || {}).musters || {})[tid]; return m ? (m.allies || []).length : 0; } catch (e) { warn('tw mu', e); return null; } };
      let ls = []; try { ls = (G.hierarchyState ? G.hierarchyState() : []).filter(l => l && l.status === 'active').map(l => [l.primary === 'haven' ? String(l.subordinate) : String(l.primary), Math.round(l.arrears || 0), l.subordinate === 'haven' ? 1 : 0, Math.round(l.trust || 0), (() => { try { const ov = G._otherVillage ? G._otherVillage(l.primary === 'haven' ? l.subordinate : l.primary) : null; return ov ? Math.round(ov.opinion || 0) : null; } catch (e) { warn('tw call op', e); return null; } })()]); } catch (e) { warn('tw call links', e); }
      const ids = []; try { for (const l of (G.hierarchyState ? G.hierarchyState() : [])) if (l && l.status === 'active') ids.push(l); } catch (e) { warn('tw call ids', e); }
      const before = mu(); const r = c0.apply(this, arguments);
      // After the call: each of those links' trust and status (a refusal
      // costs trust -8; does an alliance end from it?).
      let la = []; try { la = ids.map(l => [Math.round(l.trust || 0), String(l.status || '')]); } catch (e) { warn('tw call after', e); }
      try { TW.calls.push({ day, tid: String(tid), links: ls, linksAfter: la, before, after: mu(), ret: r == null ? 0 : 1 }); } catch (e) { warn('tw call', e); }
      return r; }; }
  // v2: each payment also records what it took off the old debt (arrears
  // before minus after), so the bot's "paydebt" can be told apart.
  const twArr = id => { try { const l = (G.hierarchyState ? G.hierarchyState() : []).find(x => x && x.id === id); return l ? (l.arrears || 0) : 0; } catch (e) { warn('tw arr', e); return 0; } };
  { const p0 = G.payTribute; if (typeof p0 === 'function') G.payTribute = function (id) { const before = pk(), a0 = twArr(id); const r = p0.apply(this, arguments); try { TW.pays.push([(G.state.scholar || {}).day || 0, Math.round(before - pk()), String(id || ''), Math.round(a0 - twArr(id))]); } catch (e) { warn('tw pay', e); } return r; }; }
  const twSample = () => {
    const day = (G.state.scholar || {}).day || 0;
    let links = []; try { links = G.hierarchyState ? G.hierarchyState() : []; } catch (e) { warn('tw links', e); }
    for (const l of links) {
      if (l && l.primary === 'haven' && l.status === 'active') TW.over.push([day, String(l.subordinate), Math.round(l.arrears || 0), Math.round(l.trust || 0)]);
      if (!l || l.subordinate !== 'haven' || l.status !== 'active') continue;
      let st = null; try { st = G._succTrustOf ? Math.round(G._succTrustOf(l)) : null; } catch (e) { warn('tw succ', e); }
      TW.days.push([day, String(l.primary), Math.round(l.tributeKcalPerWeek || 0), Math.round(l.arrears || 0), Math.round(l.trust || 0), day - (l.day || 0), st]);
      const s = l.lastSettle; if (s && !seenSettle[l.id + ':' + s.week]) { seenSettle[l.id + ':' + s.week] = 1; TW.settles.push(Object.assign({ day, primary: String(l.primary) }, s)); }
    }
  };
  // ---- gsprobe2 (w8 2026-12-25): the bed ledger, read only. Each bed is
  // tagged when sown (sower, whether the sower has garden magic, seed source
  // and kcal, winter, under glass); every harvest adds its kcal (plotYieldKcal
  // just before gardenHarvestTaken) and harvest labour; each keeper garden day
  // is one person-day, spent as the game spends it (harvest and sow labour to
  // those beds, the rest split over the sown beds); the player's garden
  // ticks (384 a day) go to the bed sown, harvested or, for tending, to all
  // sown beds. Seed kcal is netted out. Winter = season(day).id 'winter'.
  const GB = (() => {
    const tag = new Map(), beds = [], faults = [];
    const dnow = () => (G.state.scholar || {}).day || 0;
    const mag = id => { try { return !!G.gardenMagicPlan(id); } catch (e) { warn('gb magic', e); return false; } };
    const winter = d => { try { return ((G.season(d) || {}).id) === 'winter'; } catch (e) { warn('gb season', e); return false; } };
    const why = id => { try { const r = typeof G.gardenSowReasons === 'function' ? G.gardenSowReasons(id) : null; return r ? ['trade', 'magic', 'learned'].filter(k => r[k]).join('+') || 'none' : 'unknown'; } catch (e) { warn('gb why', e); return 'unknown'; } };
    const glass = p => { try { return !!G.gardenUnderGlass(p); } catch (e) { warn('gb glass', e); return false; } };
    const live = () => { try { return G.gardenPlots().filter(p => p.pid && !p.dead && tag.has(p)); } catch (e) { warn('gb plots', e); return []; } };
    const seedKcal = (pid, units) => { const pl = (G.data.plants || []).find(x => x.id === pid) || {}; return Math.max(0, pl.caloriesPerUnit || 0) * units; };
    let who = null, harvested = [], sownNow = [];
    const tagNew = (before, sower, src) => {
      for (const p of G.gardenPlots()) {
        if (!p.pid || p.dead || before.has(p) && before.get(p) === p.pid + ':' + p.plantedDay) continue;
        const d = dnow(), m = sower === G.villagerId ? mag(G.villagerId) : mag(sower);
        const units = (((G.data.gardening || {}).sowing || {}).seedUnits) || 2;
        const b = { i: beds.length, pid: p.pid, sower: sower === G.villagerId ? 'player' : String(sower), magic: m ? 1 : 0, day: d,
          why: sower === G.villagerId ? null : why(sower), winter: winter(d) ? 1 : 0, glass: glass(p) ? 1 : 0, seed: src || 'pack', seedKcal: src === 'gathered' ? 0 : seedKcal(p.pid, units),
          seedDays: 0, labour: 0, kcal: 0, harvests: 0, assistedHarvests: 0, winterHarvestsPlain: 0 };
        tag.set(p, b); beds.push(b); sownNow.push(b);
        if (b.winter && !b.magic && !b.glass) faults.push(['sown', d, b.i, b.sower, b.pid]);
      }
    };
    const snap = () => new Map(G.gardenPlots().map(p => [p, p.pid + ':' + p.plantedDay]));
    const vs = G.villagerSowPlot;
    G.villagerSowPlot = function (vid) {
      const before = snap(); sownNow = [];
      const r = vs.apply(this, arguments);
      try { if (r) { const src = /from the wild/.test(r) ? 'gathered' : /own store/.test(r) ? 'carried' : /from the pantry/.test(r) ? 'pantry' : 'pantry-old';
        tagNew(before, vid, src); const sw = this.gardenLastSeedWork || 0;
        for (const b of sownNow) { b.labour += this.gardenLabour(b.pid, 'sow') + sw; b.seedDays = sw; } } } catch (e) { warn('gb vsow', e); }
      return r;
    };
    const ps = G.sowPlot;
    G.sowPlot = function () {
      const before = snap(), t0 = this._absTick(); sownNow = [];
      const r = ps.apply(this, arguments);
      try { if (r) { tagNew(before, this.villagerId, 'pack'); for (const b of sownNow) b.labour += Math.max(0, this._absTick() - t0) / 384; } } catch (e) { warn('gb psow', e); }
      return r;
    };
    const ht = G.gardenHarvestTaken;
    G.gardenHarvestTaken = function (plot) {
      try { const b = tag.get(plot); if (b) { const k = Math.max(0, this.plotYieldKcal(plot) || 0), d = dnow();
        b.kcal += k; b.harvests++; harvested.push(b); if (who === 'keeper') b.labour += this.gardenLabour(plot, 'harvest');
        const assisted = !!(this.gardenHarvestOrigin(plot) || {}).assisted || !!(this.gardenHarvestOrigin(plot) || {}).legacyAssisted;
        if (assisted) b.assistedHarvests++;
        if (winter(d) && !assisted && !glass(plot)) { b.winterHarvestsPlain++; faults.push(['harvested', d, b.i, b.sower, b.pid, Math.round(k)]); } } } catch (e) { warn('gb taken', e); }
      return ht.apply(this, arguments);
    };
    const hg = G.harvestGarden;
    G.harvestGarden = function () {
      const t0 = this._absTick(), w0 = who; who = 'player'; harvested = [];
      try { return hg.apply(this, arguments); }
      finally { who = w0; try { const t = Math.max(0, this._absTick() - t0) / 384; if (harvested.length) for (const b of harvested) b.labour += t / harvested.length; } catch (e) { warn('gb pharvest', e); } }
    };
    const tg = G.tendGarden;
    if (tg) G.tendGarden = function () {
      const t0 = this._absTick();
      try { return tg.apply(this, arguments); }
      finally { try { const t = Math.max(0, this._absTick() - t0) / 384, L = live(); if (L.length) for (const b of L) b.labour += t / L.length; } catch (e) { warn('gb tend', e); } }
    };
    const ro = G.resolveOneAssignment;
    G.resolveOneAssignment = function (vid, a) {
      if (!a || a.task !== 'garden') return ro.apply(this, arguments);
      const w0 = who; who = 'keeper'; harvested = []; sownNow = [];
      const spent0 = new Map(beds.map(b => [b, b.labour]));
      try { return ro.apply(this, arguments); }
      finally {
        who = w0;
        try { let used = 0; for (const b of beds) used += b.labour - (spent0.get(b) || 0);
          const L = live(), rest = Math.max(0, 1 - used); if (L.length) for (const b of L) b.labour += rest / L.length; } catch (e) { warn('gb keeper', e); }
      }
    };
    const fh = G.placeLoreVillagerHaul, forage = {};
    if (fh) G.placeLoreVillagerHaul = function (vid, away, kcal) {
      try { const f = forage[vid] = forage[vid] || { kcal: 0, days: 0 }; f.kcal += Math.max(0, Math.round(kcal) || 0); f.days += Math.max(1, (away && away.duration) || 4) / 4; } catch (e) { warn('gb forage', e); }
      return fh.apply(this, arguments);
    };
    const offers = [];
    const ko = G.gardenKeeperOffer;
    if (ko) G.gardenKeeperOffer = function () { const r = ko.apply(this, arguments); try { if (r) offers.push([dnow(), String(r.holder), String(r.keeper), r.gave ? 1 : 0]); } catch (e) { warn('gb offer', e); } return r; };
    return { out() {
      const fd = (((G.data.characterGen || {}).workFood || {}).kcalPerPart || 0) * 3;
      for (const b of beds) { const f = forage[b.sower === 'player' ? G.villagerId : b.sower]; b.ownForageDay = f && f.days > 0 ? Math.round(f.kcal / f.days) : null;
        b.labour = +b.labour.toFixed(3); b.kcal = Math.round(b.kcal); b.seedDays = +b.seedDays.toFixed(3); }
      return { forageDay: fd, beds, faults, offers };
    } };
  })();
  A.startRoster = residents().length;
  openDay();
  try { if (wrapped.setup) wrapped.setup(G, ctx); } catch (e) { warn('setup', e); }
  await quietLog(() => runDays(G, wrapped, { days, ctx }));

  // ---- read the world ----
  const v = v0(), tel = G.state.telemetry || [];
  const count = (pred, key) => { const c = {}; for (const e of tel) if (pred(e)) { const k = key(e); c[k] = (c[k] || 0) + 1; } return c; };
  for (const [id, n] of Object.entries(npcUses(tel))) A.npcUse[id] = (A.npcUse[id] || 0) + n;
  for (const [k, n] of Object.entries(A.castBy)) if (k !== 'player') { const held = ablOf(k).find(a => a === 'green_thumb' || a === 'green_whisper') || 'green_thumb'; A.npcUse[held] = (A.npcUse[held] || 0) + n; }
  const deaths = tel.filter(e => e.type === 'death');
  const human = deaths.filter(e => e.player || e.kind === 'villager' || e.kind === 'person' || e.kind === 'player');
  // SCATTERED, BY CAUSE: in the 14 days before the end, did raids take at
  // least half of the most the stores held (raid-emptied), did violence kill
  // a quarter of the people (eaters-killed), or neither (shortage)?
  const scatterCause = (() => {
    const re = G.state.runEnd; if (!(re && re.why === 'scattered')) return null;
    const end = re.day || G.state.scholar.day; const w0 = end - 14;
    let took = 0; for (const [d, k] of Object.entries(A.hPill || {})) if (+d > w0 && +d <= end) took += k;
    const ser = (A.hSeries || []).filter(x => x[0] > w0 && x[0] <= end);
    const maxP = Math.max(1, ...ser.map(x => x[1]).concat([0]));
    const r0 = ((A.hSeries || []).find(x => x[0] >= w0) || [0, 0, 1])[2] || 1;
    const quiet = /starv|thirst|dehydrat|hunger|famine/i;
    const killed = human.filter(e => (e.day == null || (e.day > w0 && e.day <= end)) && !quiet.test(String(e.cause || ''))).length;
    return { cause: took >= 0.5 * maxP ? 'raid-emptied' : (killed >= 0.25 * r0 ? 'eaters-killed' : 'shortage'), took: Math.round(took), maxPantry: maxP, killed, roster14: r0 };
  })();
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
    seed, policy: policyName, arm, days,
    day: G.state.scholar.day, over: runOutcome(G).over, won: runOutcome(G).won,
    alive, startRoster: A.startRoster, maxRoster: A.maxRoster, communityLost: alive === 0 || villageLost, aliveRaw, runEnd: runEnd ? (runEnd.reason + (runEnd.why ? ':' + runEnd.why : '')) : null,
    // A Haven lost to famine: its people scattered after the shared stores
    // stood empty (game.js endDay famine clock, runEnd why 'scattered').
    famineLost: villageLost && !!(runEnd && runEnd.why === 'scattered'),
    asks: Object.assign({}, ((G.state.havenLifeLog || {}).answers) || {}),
    leanOnset: A.leanOnset || null,
    putBy: (() => { const a = ((G.state.havenLifeLog || {}).answers) || {}; return { told: a['putby:putby'] || 0, later: a['putby:later'] || 0, called: !!((G.state.village || {}).putByCall) }; })(),
    humanDeaths: human.length, deathCauses: count(e => e.type === 'death' && (e.player || e.kind === 'villager' || e.kind === 'person' || e.kind === 'player'), e => String(e.cause || '?')),
    hungry: A.hungry, residentDays: A.residentDays, lowPantryDays: A.lowPantryDays, sampleDays: A.sampleDays,
    start, leanDays: A.leanDays,
    pantryEnd: Math.round(G.pantryKcal ? G.pantryKcal() : 0), fedKcal: A.fedKcal,
    pantryShare: { mean: A.sampleDays ? +(A.pantryShareSum / A.sampleDays).toFixed(4) : 0, max: +A.pantryShareMax.toFixed(4) }, plentyDays: A.plentyDays, maxHungryDays: A.maxHungryDays,
    raids: Object.assign({}, ((G.state.village || {}).raidStats) || {}),
    // hunger panel (w8 2026-12-23): tribute and raid counts, read only.
    tribute: (() => { const c = {}; try { for (const l of (((G.state.rivals || {}).log) || [])) if (/^tribute-/.test(l.kind)) { const k = l.kind.slice(8) + ':' + (l.cause || 'rank') + (l.lapsed ? ':lapsed' : ''); c[k] = (c[k] || 0) + 1; } } catch (e) { warn('tribute', e); } return c; })(),
    raidNights: A.hRaid || 0, raidNews: A.hRaidNews || {}, famineAsks: A.hAsks || [], series: A.hSeries || [], raidFill: { n: A.hFillN || 0, kcal: A.hFill || 0 }, gorgeKcal: A.hGorge || 0, drive: A.hDrive || null, scatterCause, pillageKcal: Object.values(A.hPill || {}).reduce((t, k) => t + k, 0),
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
    bedLedger: GB.out(),
    told: A.told, heard, abilityDefs,
    cover: A.cover, bn: A.bn,
    dx: DX,
    tw: Object.assign({}, TW, { titans: (() => { try { const t = G.state.titans || {}; return { slain: Object.keys(t.slain || {}), musters: Object.fromEntries(Object.entries(t.musters || {}).map(([k, m]) => [k, { allies: (m.allies || []).length, haven: (m.haven || []).length, day: m.day }])) }; } catch (e) { warn('tw titans', e); return null; } })(), asks: Object.fromEntries(Object.entries(((G.state.havenLifeLog || {}).answers) || {}).filter(([k]) => /^tributeweek|^counter|^tribute/.test(k))), bot: Object.fromEntries(Object.entries(polCtx || {}).filter(([k]) => /^plTributeWeek|^plCounterWalk/.test(k))) }),
    ledger: LG,
    water: Object.assign({}, W, { creekDrinks: polCtx.plCreekDrinks || 0, creekRefused: polCtx.plCreekRefused || 0, redirects: (v.cisternRedirects || 0), coldRedirects: (v.cisternColdRedirects || 0) }),
    bear: (() => {
      // BEARER: deaths by cause, hungry nights, days from a spell's last
      // hungry night back to full health, Haven hunger spells, and the last
      // 12 days before each bearer starvation death with that day's acts.
      const rows = A.bear;
      const bd = deaths.filter(e => e.player || e.kind === 'player').map(e => ({ day: e.day, cause: String(e.cause || '?'), who: e.id || e.vid || null }));
      const rec = [];
      for (let i = 0; i < rows.length; i++) {
        const r = rows[i], nx = rows[i + 1];
        if (!(r[5] > 0) || !nx || nx[5] > 0 || nx[1] !== r[1]) continue;
        let got = null, why = 'end';
        for (let j = i + 1; j < rows.length; j++) { const q = rows[j]; if (q[1] !== r[1]) { why = 'mantle'; break; } if (q[5] > 0) { why = 'hungry again'; break; } if (q[2] >= q[3]) { got = q[0] - r[0]; break; } }
        rec.push(got != null ? { from: r[0], days: got } : { from: r[0], censored: why });
      }
      const traces = bd.filter(x => /starv/i.test(x.cause)).map(x => ({ death: x, days: rows.filter(r => r[0] > x.day - 12 && r[0] <= x.day).map(r => ({ row: r, acts: A.acts[r[0]] || {} })) }));
      const hv = rows.map(r => r[10]);
      const spells = []; let inSp = false;
      for (let i = 0; i < hv.length; i++) { if (hv[i] > 0 && !inSp) { inSp = true; spells.push({ from: rows[i][0], to: null }); } else if (hv[i] === 0 && inSp) { inSp = false; spells[spells.length - 1].to = rows[i][0]; } }
      return { cols: 'day,id,hp,max,weak,hungerNights,kcal,pantry,carried,atHaven,havenHungryDays', trip: A.trip, weakGain: A.weakGain, under60Nights: A.weakGain.length, deaths: bd, hungryNights: rows.filter(r => r[5] > 0).length, recovery: rec, spells, traces };
    })(),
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
module.exports = { probe, runOutcome, ARMS, POLICY_ARMS, honorsArm, readPressure, npcUses, FED };
