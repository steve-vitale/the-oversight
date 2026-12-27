#!/usr/bin/env node
'use strict';
// sim-value-probe.js: one seeded whole run, recorded for the sim-value evals
// (scripts/sim-value.js; docs/EVALUATION.md, "What the sims can tell us").
//
// It records, without changing the run:
//   reach    for every catalog group (scripts/lib/sim-value-lib.js GROUPS):
//            which items the run reached, by measure ({id: count})
//   picks    the System ability offers the bearer saw and what they took
//   gained   the first day the bearer held each ability, synergy, path,
//            subclass, god and build type
//   deaths   every human death (day, wave, cause, bearer or not)
//   fights   every fight the bearer stood in (wave, result, HP lost, kills,
//            loot) between combat_start and combat_end
//   outcome  won, days survived, Haven kept, how the run ended
//
// Read-only: every wrapper passes arguments, `this` and the return value
// through, draws no randomness and writes nothing into Game.state.
// scripts/test-sim-value.js proves neutrality on a real run (same end with
// and without the observer).
//
//   SEED=27001 POLICY=reference DAYS=150 OUT=D:/x.json node scripts/sim-value-probe.js
// ORIGIN pins the start (default: the seed draws it, as the campaign tools do).
const fs = require('fs');
const path = require('path');
const { loadGame, setupGame, quietLog, runDays, landingOf } = require('./sim-harness');
const { npcUses } = require('./goals-probe');
const L = require('./lib/sim-value-lib');
const ROOT = path.resolve(__dirname, '..');

function policyFor(name) {
  const { POLICY_REGISTRY } = require('./sweep-compare');
  const p = POLICY_REGISTRY[name];
  if (!p) throw Error('unknown policy ' + name);
  return p;
}
const warn = (where, e) => console.warn('[sim-value-probe] ' + where + ': ' + (e && e.message || e));
const idOf = (a) => (a && typeof a === 'object' ? (a.id || a.itemId || null) : a);

// observe(G, cat): install the read-only wrappers; returns {sample, finish}.
function observe(G, cat) {
  const A = { quiet: 0, observable: [], calls: {}, offered: {}, picked: {}, playerUse: {}, beats: {}, held: {}, playerHeld: {}, syn: {}, items: {}, foods: {}, other: {}, fightCtx: {}, coheld: {}, pending: {}, gods: {}, playerGods: {}, wave: {}, lean: {} };
  const day = () => ((G.state && G.state.scholar) || {}).day || 0;
  const first = (box, id, d) => { if (id != null && box[id] == null) box[id] = d == null ? day() : d; };
  // The ontology census: a call to any function a system provides.
  const fnSys = {};
  for (const s of cat.systems) for (const fn of s.fns) (fnSys[fn] = fnSys[fn] || []).push(s.id);
  for (const fn of Object.keys(fnSys)) {
    const d = Object.getOwnPropertyDescriptor(G, fn);
    if (!d || typeof d.value !== 'function' || !d.writable || Object.keys(d.value).length) continue;
    const orig = d.value, sys = fnSys[fn];
    G[fn] = function () { if (!A.quiet) for (const s of sys) A.calls[s] = (A.calls[s] || 0) + 1; return orig.apply(this, arguments); };
    for (const s of sys) if (!A.observable.includes(s)) A.observable.push(s);
  }
  // APPLIED (w10 2026-12-27): a held modifier that changed one of the
  // player's values (game.js modTarget's watch; the game never sets it).
  // The observer's own reads are not counted.
  A.applied = {};
  G._modWatch = (target, mods) => { if (A.quiet) return; for (const m of mods) if (m && m.gift) A.applied[m.gift] = (A.applied[m.gift] || 0) + 1; };
  const playerAbilities = () => ((G.state.scholar || {}).abilities || []).map(idOf).filter(Boolean);
  const offers = () => { for (const c of ((G.state.scholar || {}).abilityChoices || [])) first(A.offered, idOf(c)); };
  const ca = G.chooseAbility;
  if (typeof ca === 'function') G.chooseAbility = function (id) {
    offers();
    const before = playerAbilities().includes(id);
    const r = ca.apply(this, arguments);
    if (!before && playerAbilities().includes(id)) first(A.picked, id);
    return r;
  };
  const ua = G.useAbility;
  if (typeof ua === 'function') G.useAbility = function (id) {
    const r = ua.apply(this, arguments);
    const base = String(id).split('.')[0]; // a skill's action comes as skill.action
    if (r === true || (r && r.ok === true)) A.playerUse[base] = (A.playerUse[base] || 0) + 1;
    return r;
  };
  const bo = G.beatOf;
  if (typeof bo === 'function') G.beatOf = function () {
    const r = bo.apply(this, arguments);
    if (r && r.tag) A.beats[r.tag] = (A.beats[r.tag] || 0) + 1;
    return r;
  };
  // The observer's own reads are not the game's calls.
  const quietly = (fn) => { A.quiet++; try { return fn(); } finally { A.quiet--; } };
  // What the bearer brought to each fight, read as it starts (the fight's own
  // record only counts monsters): the party beside them, the build the System
  // had named, the abilities and god they held. Keyed by the telemetry index
  // of the combat_start, so finish() pairs them exactly.
  const tl = G.tele;
  if (typeof tl === 'function') G.tele = function (type) {
    const r = tl.apply(this, arguments);
    if (type === 'combat_start') quietly(() => {
      try {
        const tel = (G.state && G.state.telemetry) || [], i = tel.length - 1;
        if (i < 0 || !tel[i] || tel[i].type !== 'combat_start') return;
        const F = G.tbfight, GP = (globalThis.Scattering || {}).Godpath;
        const party = F && F.fighters ? F.fighters.filter(x => x && x.kind === 'villager' && x.alive !== false).length : 0;
        const cls = GP && GP.godpathClass ? GP.godpathClass('player') : null;
        const build = cls && !cls.lapsed ? cls.path + (cls.subclass ? '/' + cls.subclass : '') : null;
        let god = null;
        if (G.holderGod) god = G.holderGod('player') || null;
        A.fightCtx[i] = { party, build, abilities: playerAbilities().length, god };
      } catch (e) { warn('fight context', e); }
    });
    return r;
  };
  const abilitySet = new Set(cat.groups.abilities);
  // A god's final ability is held by holding the god (game.js synergyLegLevel:
  // unlock.type 'ascension'), never as a slot: phoenix_clause for unkillable.
  const godFinal = Object.entries(cat.godFinal || {});
  const legHeld = (l, min) => {
    const s = G.state.scholar || {};
    if (((G.data && G.data.synergies) || []).some(x => x.id === l)) return (s.synergies || []).includes(l);
    if (l.startsWith('tech:')) return !!(((G.state.codex || {}).techniques || {})[l.slice(5)]);
    if (l.startsWith('skill:')) return ((((G.state.codex || {}).skills || {})[l.slice(6)]) || {}).level >= min;
    if (l.startsWith('item:')) { const e = s.equipped || {}; return [e.melee, e.ranged, e.weapon, e.armor, e.torso, e.head, e.hands, e.legs, e.feet].some(x => x && (x.itemId === l.slice(5) || x.id === l.slice(5))); }
    return typeof G.synergyLegLevel === 'function' ? (G.synergyLegLevel(l) || 0) >= min : false;
  };
  const sample = () => quietly(() => {
    const s = G.state.scholar || {}, v = G.state.village || {}, d = day();
    // Lean days (2026-12-17 review: no fixed landing ever saw one): each
    // game day seen, lean or not, by the game's own read.
    if (A.lean[d] == null && typeof G.isLeanSeason === 'function') A.lean[d] = G.isLeanSeason(d) ? 1 : 0;
    offers();
    for (const id of playerAbilities()) { first(A.playerHeld, id, d); A.held[id] = (A.held[id] || 0) + 1; }
    for (const list of Object.values(v.npcAbilities || {})) for (const a of (list || [])) { const id = idOf(a); if (id) A.held[id] = (A.held[id] || 0) + 1; }
    for (const id of (s.activeSynergies || [])) first(A.syn, idOf(id), d);
    // Days the bearer holds every leg of an undiscovered synergy at once (the
    // game's own leg tests, game.js recomputeActiveSynergies): held together
    // and never found is a play or gate gap; never held together is a build gap.
    for (const syn of ((G.data && G.data.synergies) || [])) {
      if (!syn || !syn.id || (s.synergies || []).includes(syn.id)) continue;
      const min = syn.minLevel || 1;
      if ((syn.requires_any || [syn.requires || []]).some(p => p.length && p.every(l => legHeld(l, min)))) A.coheld[syn.id] = (A.coheld[syn.id] || 0) + 1;
    }
    const items = [].concat(s.inventory || [], s.prepStash || [], Object.values(s.equipment || {}), Object.values(s.equipped || {}));
    // Count by canonical id (itemId, plantId, base id), never display name.
    for (const it of items) {
      const c = L.canonicalItem(it, cat);
      if (!c || !c.id) continue;
      const box = c.group === 'foods' ? A.foods : c.group === 'items' ? A.items : A.other;
      box[c.id] = (box[c.id] || 0) + 1;
      if (c.group === 'foods' && cat._itemSet && cat._itemSet.has(c.id)) A.items[c.id] = (A.items[c.id] || 0) + 1;
    }
    if (G.pendingMonsterId) A.pending[G.pendingMonsterId] = (A.pending[G.pendingMonsterId] || 0) + 1;
    try {
      if (G.holderGod) {
        const pg = G.holderGod('player');
        if (pg) { first(A.playerGods, pg, d); A.gods[pg] = (A.gods[pg] || 0) + 1; }
        for (const [aid, god] of godFinal) if (pg === god) { first(A.playerHeld, aid, d); A.held[aid] = (A.held[aid] || 0) + 1; }
        for (const id of (v.roster || [])) {
          if (id === G.villagerId) continue;
          const g = G.holderGod(id);
          if (g) { A.gods[g] = (A.gods[g] || 0) + 1; for (const [aid, god] of godFinal) if (g === god) A.held[aid] = (A.held[aid] || 0) + 1; }
        }
      }
    } catch (e) { warn('holderGod', e); }
    try { if (G.unlockedWave) A.wave[d] = G.unlockedWave(); } catch (e) { warn('wave', e); }
    // Human skills on the ability list (the skill lane) are held as skills.
    try {
      if (G.skillLaneEntries) for (const e of G.skillLaneEntries()) { const id = idOf(e); if (id) { first(A.playerHeld, id, d); A.held[id] = (A.held[id] || 0) + 1; } }
    } catch (e) { warn('skillLaneEntries', e); }
    for (const list of Object.values(v.npcSkills || {})) for (const k of (list || [])) { const id = idOf(k); if (abilitySet.has(id)) A.held[id] = (A.held[id] || 0) + 1; }
  });
  return { A, sample, quietly };
}

// fingerprint(G): what the run came to, for the neutrality proof.
function fingerprint(G) {
  const S = G.state;
  return { day: S.scholar.day, over: !!G.over, won: !!G.won, tel: (S.telemetry || []).length, pantry: Math.round(G.pantryKcal ? G.pantryKcal() : 0), hp: S.scholar.health, roster: ((S.village || {}).roster || []).length, bearer: G.villagerId };
}

// finish(G, A, cat, days): read the world at the end into the run record.
function finish(G, A, cat, days, meta) {
  const S = G.state, s = S.scholar || {}, tel = S.telemetry || [];
  const inc = (box, id, n) => { if (id == null) return; box[id] = (box[id] || 0) + (n == null ? 1 : n); };
  const R = {};
  for (const [g, spec] of Object.entries(L.GROUPS)) { R[g] = {}; for (const m of spec.measures) R[g][m] = {}; }
  const byType = {};
  for (const e of tel) inc(byType, e.type);
  // used(id, n): an ability use, by its catalog id (w10 2026-12-27). A
  // villager cast told by its action (settle_debt) credits its ability; the
  // pseudo-abilities 'god' (god verbs, godverbs.js godActionDef) and
  // 'keepsake' (a worn keepsake's action, keepsakes.js) are verbs, not
  // abilities.json entries, and are counted apart. Anything else unknown
  // stays uncatalogued, so a gap still shows.
  const abilitySet0 = new Set(cat.groups.abilities || []), verbs = {};
  const used = (id, n) => {
    if (abilitySet0.has(id)) inc(R.abilities.used, id, n);
    else if ((cat.actionOwner || {})[id]) inc(R.abilities.used, cat.actionOwner[id], n);
    else if (id === 'god' || id === 'keepsake') inc(verbs, id, n);
    else inc(R.abilities.used, id, n);
  };
  // monsters
  for (const id of Object.keys(((S.codex || {}).monsters) || {})) inc(R.monsters.met, id);
  for (const [id, n] of Object.entries(A.pending)) inc(R.monsters.met, id, n);
  const titanByMonster = {};
  for (const [k, m] of Object.entries(cat.titanMonster)) titanByMonster[m] = k;
  for (const e of tel) {
    if (e.type === 'combat_start' && e.vs) { inc(R.monsters.fought, e.vs); inc(R.monsters.met, e.vs); if (titanByMonster[e.vs]) inc(R.titans.fought, titanByMonster[e.vs]); }
    else if (e.type === 'fight_finish' && e.mid) { inc(R.monsters.fought, e.mid); inc(R.monsters.met, e.mid); }
    else if (e.type === 'death' && e.kind === 'monster' && e.who) inc(R.monsters.killed, e.who);
    else if (e.type === 'death' && e.kind !== 'monster') { const mid = cat.monsterName[String(e.cause || '').toLowerCase()]; if (mid) inc(R.monsters.killedPeople, mid); }
    else if (e.type === 'synergy_active' && e.id) inc(R.synergies.active, e.id);
    else if (e.type === 'villager_synergy' && e.synergy) inc(R.synergies.villager, e.synergy);
    else if (e.type === 'track_synergy' && e.synergy) inc(R.synergies.track, e.synergy);
    else if (e.type === 'class_recognized') {
      inc(R.paths.recognized, e.path); if (e.subclass) inc(R.subclasses.recognized, e.subclass);
      if (e.who === 'player') { inc(R.paths.playerRecognized, e.path); if (e.subclass) inc(R.subclasses.playerRecognized, e.subclass); }
    }
    else if (e.type === 'god_verb' && e.god) inc(R.gods.verbUsed, e.god);
    else if (e.type === 'godpath_deed' && cat.godDeed && cat.godDeed[e.event]) inc(R.gods.deed, cat.godDeed[e.event]);
    else if (e.type === 'god_aspirant_wake' && e.god) inc(R.gods.active, e.god);
    else if (e.type === 'contest_end' && e.outcome === 'won' && e.id) inc(R.contests.won, e.id);
    else if (e.type === 'challenge_beat_open' && e.kind === 'crisis') inc(R.crises.opened, e.id);
    else if (e.type === 'loot_dropped' || e.type === 'challenge_item' || e.type === 'broadcast_item_prize') inc(R.items.dropped, e.id);
    else if (e.type === 'ability_used' && e.ok !== false && e.id) used(String(e.id).split('.')[0]);
    else if (e.type === 'trigger' && e.kind === 'ability' && e.id) used(e.id);
  }
  for (const [id, n] of Object.entries(npcUses(tel))) used(id, n);
  for (const [id, n] of Object.entries(A.playerUse)) used(id, n);
  for (const [id, n] of Object.entries(A.held)) inc(R.abilities.held, id, n);
  for (const [id, n] of Object.entries(A.applied || {})) inc(R.abilities.applied, id, n);
  for (const id of Object.keys(A.playerHeld)) inc(R.abilities.playerHeld, id);
  for (const id of Object.keys(A.offered)) inc(R.abilities.offered, id);
  for (const id of Object.keys(A.picked)) inc(R.abilities.picked, id);
  for (const id of Object.keys(A.syn)) inc(R.synergies.active, id);
  for (const [id, n] of Object.entries(A.coheld || {})) inc(R.synergies.coheld, id, n);
  for (const [id, n] of Object.entries(A.gods)) inc(R.gods.active, id, n);
  // titans
  const T0 = S.titans || {};
  for (const k of Object.keys(T0.omens || {})) inc(R.titans.omen, k);
  for (const k of Object.keys(T0.musters || {})) inc(R.titans.mustered, k);
  for (const k of Object.keys(T0.slain || {})) inc(R.titans.slain, k);
  for (const k of Object.keys(R.titans.fought)) inc(R.titans.omen, k);
  for (const [id, n] of Object.entries(S.contestsSeen || {})) inc(R.contests.fired, id, n);
  for (const [id, e] of Object.entries(S.firedEvents || {})) inc(R.events.fired, id, (e && e.count) || 1);
  for (const k of Object.keys(S.challengeDone || {})) { const m = /^crisis:(.+)$/.exec(k); if (m) inc(R.crises.answered, m[1]); }
  for (const k of Object.keys(((S.stageBeats || {}).stages) || {})) inc(R.stages.reached, k);
  // the Table
  const T = (s.prog && s.prog.table) || {};
  try {
    A.quiet = (A.quiet || 0) + 1; // reading the Table after the run is not a call the game made
    if (G.tableEarnedPaths && T.phase) for (const p of G.tableEarnedPaths()) if (p.earned) inc(R.doors.earned, p.id);
  } catch (e) { warn('tableEarnedPaths', e); }
  if (T.path) { inc(R.doors.chosen, T.path); inc(R.doors.earned, T.path); }
  const won = !!(G.won || S.won);
  if (won && T.path) inc(R.doors.won, T.path);
  if (T.ending && T.ending.selector) inc(R.codas.ending, T.ending.selector);
  for (const p of (S.pois || [])) { if (p.known) inc(R.landmarks.known, p.kind); if (p.done) inc(R.landmarks.worked, p.kind); }
  for (const m of (((S.wayfarers || {}).met) || [])) { inc(R.wayfarers.met, m.arch); if (m.choice && m.choice !== 'ignored') inc(R.wayfarers.answered, m.arch); }
  for (const [k, n] of Object.entries(A.beats)) inc(R.beats.spoken, k, n);
  for (const [k, n] of Object.entries(A.items)) inc(R.items.held, k, n);
  for (const [k, n] of Object.entries(A.foods || {})) inc(R.foods.held, k, n);
  for (const [k, n] of Object.entries(byType)) inc(R.signals.emitted, k, n);
  for (const [k, n] of Object.entries(A.calls)) inc(R.systems.called, k, n);

  // what the bearer gained, by first day
  const gained = { ability: Object.assign({}, A.playerHeld), synergy: Object.assign({}, A.syn), path: {}, subclass: {}, god: Object.assign({}, A.playerGods), build: {} };
  for (const e of tel) if (e.type === 'class_recognized' && e.who === 'player') {
    if (gained.path[e.path] == null) gained.path[e.path] = e.day;
    if (e.subclass && gained.subclass[e.subclass] == null) gained.subclass[e.subclass] = e.day;
    const b = e.path + (e.subclass ? '/' + e.subclass : '');
    if (!Object.keys(gained.build).length) gained.build[b] = e.day;
  }

  // deaths and fights
  const waveOn = (d) => { let w = 1; for (const [k, v] of Object.entries(A.wave)) if (Number(k) <= d) w = v; return w; };
  const deaths = [];
  for (const e of tel) if (e.type === 'death' && (e.player || e.kind === 'villager' || e.kind === 'person' || e.kind === 'player')) {
    deaths.push({ day: e.day, wave: e.wave || waveOn(e.day), cause: String(e.cause || '?'), bearer: !!e.player, kind: e.kind });
  }
  const fights = [];
  for (let i = 0; i < tel.length; i++) {
    const e = tel[i];
    if (e.type !== 'combat_start') continue;
    const f = { day: e.day, wave: e.wave || waveOn(e.day), vs: e.vs, result: null, hpLost: 0, kills: 0, deaths: 0, bearerDied: false, loot: 0, lootTier: 0, pack: e.pack || 0, allies: null, build: null, abilities: null, god: null };
    let j = i + 1, end = null, endIdx = -1;
    for (; j < tel.length; j++) {
      const x = tel[j];
      if (x.type === 'combat_start') break;
      if (x.type === 'combat_end') { end = x; endIdx = j; f.result = x.result; f.hpLost = Math.max(0, (e.php || 0) - (x.php || 0)); continue; }
      if (end && (x.day !== end.day || j - endIdx > 15)) break;
      if (x.type === 'death' && x.kind === 'monster' && !end) f.kills++;
      else if (x.type === 'death' && x.kind !== 'monster' && !end) { f.deaths++; if (x.player) { f.bearerDied = true; f.hpLost = Math.max(f.hpLost, e.php || 0); } }
      else if (x.type === 'loot_dropped') { f.loot++; f.lootTier += x.tier || 1; }
    }
    if (!end) f.result = 'unfinished';
    const cx = (A.fightCtx || {})[i];
    if (cx) { f.allies = cx.party; f.build = cx.build; f.abilities = cx.abilities; f.god = cx.god; }
    fights.push(f);
  }
  // villagers' field fights: won when the monsters' HP ran out, down when the villager's did
  const fieldFights = [];
  for (const e of tel) if (e.type === 'fight_finish') {
    const last = (e.roundsDetail || [])[(e.roundsDetail || []).length - 1] || {};
    fieldFights.push({ day: e.day, wave: e.wave || waveOn(e.day), mid: e.mid, won: (last.mHpTotalEnd ?? last.mHpEnd ?? 1) <= 0, down: (last.vHpEnd ?? 1) <= 0, party: (e.fighters || []).length });
  }
  // outcome
  const runEnd = S.runEnd || null;
  const villageLost = !!G.villageLost || !!(runEnd && runEnd.reason === 'village-lost');
  const endDay = (runEnd && runEnd.day) || s.day || 0;
  const over = !!G.over;
  const lastDeaths = villageLost ? deaths.filter(d => d.day > endDay - 14).map(d => d.cause) : [];
  const rs = tel.find(e => e.type === 'region_start') || {};
  return {
    seed: meta.seed, policy: meta.policy, days, origin: meta.origin || null,
    region: rs.region || S.region || null, landing: rs.landing || S.startLocation || null,
    // Where and when the run landed (harness landingOf), and its lean days.
    start: meta.start || null,
    // An arm label and the bot switches it ran under (sim-value.js SV_ARM;
    // table-judgment.js TABLE_LATE_SIT, playloop.js PL_TABLE_STRICT).
    arm: process.env.SV_ARM || null,
    knobs: Object.fromEntries(['TABLE_LATE_SIT', 'PL_TABLE_STRICT', 'TABLE_JUDGE', 'TABLE_SIT_RULE'].filter(k => process.env[k] != null).map(k => [k, process.env[k]])),
    lean: { days: Object.values(A.lean || {}).filter(x => x === 1).length, seen: Object.keys(A.lean || {}).length },
    outcome: {
      won, over, days: Math.min(days, over ? endDay : days), gameDay: over ? endDay : (s.day || 0), havenKept: !villageLost, endReason: meta.endReason || null,
      runEnd: runEnd ? runEnd.reason + (runEnd.why ? ':' + runEnd.why : '') : null, lostWhy: villageLost ? (runEnd && runEnd.why) || '?' : null,
      lastDeaths, tableResult: T.result || null, tablePath: T.path || null, finalWave: waveOn(endDay),
    },
    fingerprint: fingerprint(G),
    observableSystems: (A.observable || []).slice().sort(),
    reach: R, verbs, picks: { offered: A.offered, picked: A.picked }, gained, deaths, fights, fieldFights,
  };
}

async function probe({ seed, policy: policyName, days, origin, observer = true }) {
  const cat = L.catalog(ROOT);
  const base = policyFor(policyName);
  const { Game: G, manifest: man } = await loadGame({ seed, fullTelemetry: true });
  await quietLog(() => setupGame(G, origin || null));
  const start = observer ? landingOf(G, man) : null;
  const obs = observer ? observe(G, cat) : null;
  const policy = Object.assign({}, base);
  let lastCtx = null;
  if (obs) policy.daily = function (Gm, ctx) {
    lastCtx = ctx;
    const r = base.daily ? base.daily.call(base, Gm, ctx) : undefined;
    try { obs.sample(); } catch (e) { warn('sample', e); }
    return r;
  };
  const res = await quietLog(() => runDays(G, policy, { days }));
  if (!obs) return { seed, policy: policyName, fingerprint: fingerprint(G) };
  try { obs.sample(); } catch (e) { warn('final sample', e); }
  const out = finish(G, obs.A, cat, days, { seed, policy: policyName, origin, start, endReason: res && res.endReason });
  // The policy's own counters (numbers only): what the bot tried.
  out.counters = {};
  out.policyErrors = [];
  for (const [k, v] of Object.entries(lastCtx || {})) {
    if (typeof v === 'number' && Number.isFinite(v)) out.counters[k] = v;
    else if (/Errors$/.test(k) && Array.isArray(v)) out.policyErrors.push(...v.slice(0, 10).map(x => k + ': ' + String(x).slice(0, 160)));
  }
  return out;
}

if (require.main === module) {
  const seed = Number(process.env.SEED || 7), days = Number(process.env.DAYS || 60);
  probe({ seed, policy: process.env.POLICY || 'capable', days, origin: process.env.ORIGIN || null, observer: process.env.NO_OBSERVER !== '1' })
    .then(out => { const s = JSON.stringify(out); if (process.env.OUT) fs.writeFileSync(process.env.OUT, s); else process.stdout.write(s + '\n'); })
    .catch(e => { console.error(e && e.stack || e); process.exit(1); });
}
module.exports = { probe, observe, finish, policyFor };
