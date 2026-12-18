#!/usr/bin/env node
'use strict';
// dprobe.js (depth audit, w7 2026-12-18): fun-probe.js plus depth-hook.js. fun-probe.js: one seeded whole run, recorded for the laws of fun and
// replayability (docs/FUN-LAWS.md, scripts/fun-eval.js).
//
// It keeps everything sim-value-probe.js records (reach, picks, gained,
// deaths, fights, outcome) and adds, without changing the run:
//   trace      one row per game day: the bearer's bars (HP, food, water),
//              the pantry, the people, the wave, the season, the fights and
//              deaths of the day, the deliberate actions, the decisions the
//              screens offered and what was new that day (content and
//              knowledge seen for the first time)
//   decisions  per decision type: how many times the screens offered two or
//              more options, which options were offered, which was taken
//   firsts     the day each decision of a type was first made after a day,
//              for the branch arm
//
// A decision is read off the screens the policy itself reads: the menu
// functions (journeyKinds, standoffRead, fightChoices, areaActions, ...) are
// wrapped to remember what they last returned, and the press that follows
// (journeyStart, standoffStrike, fightChoose, areaDo, ...) is the pick. The
// observer never calls a menu itself, never draws randomness and never writes
// Game.state, so the run is the run (scripts/test-fun-laws.js proves the
// whole state is the same with and without it).
//
// Experiment arms (never on by default; each changes the run on purpose):
//   DICE_BURN=<n> [DICE_AT=<day>]   draw and discard n dice right after the
//                     start (or at the first moment of game day <day>): the
//                     same world and the same player, different dice
//   BRANCH_OFFER=<day>:<rank>       at the first System offer on or after
//                     <day>, take the offered card at <rank> instead of the
//                     policy's pick
//   NO_FOOD_DAYS=1                  the dawn never offers a forage or hunt
//                     day (journeyKinds without them): does Haven eat
//                     without the player's own food days?
//   PLAYLOOP_FORCE_KIND / PLAYLOOP_FORCE_STANDOFF are read by the play-loop
//                     policy itself (scripts/policies/playloop.js)
//   STOP_DAY=<day>    end the loop at that game day (branch runs need only
//                     the days after the decision; the outcome is no ending)
//
//   SEED=33001 POLICY=playloop DAYS=150 [SIM_LANDING=varied] OUT=D:/x.json node scripts/fun-probe.js
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { loadGame, setupGame, quietLog, runDays } = require('./sim-harness');
const SV = require('./sim-value-probe');
const L = require('./lib/sim-value-lib');
const ROOT = path.resolve(__dirname, '..');
const warn = (where, e) => console.warn('[fun-probe] ' + where + ': ' + (e && e.message || e));

// The screens' menus: what each returns, as option keys. `map` turns what a
// press passes (an id, a raw label) into its option key; `sub` holds menus
// inside a menu (each of Haven's asks has its own answers).
const clean = (x) => String(x || '').replace(/[\d(].*$/, '').trim().toLowerCase();
const keyed = (list, id, key) => ({ keys: list.map(key), map: Object.fromEntries(list.map(x => [String(id(x)), key(x)])) });
const MENUS = {
  journeyKinds: (r) => keyed((r || []).filter(k => k && k.plans && k.plans.length), k => k.id, k => k.id),
  standoffRead: (r) => ({ keys: r ? ['strike', 'leave'] : [], map: {} }),
  fightChoices: (r) => keyed(r && r.mine ? (r.choices || []) : [], c => c.id, c => String(c.group || c.id).split(':')[0]),
  areaActions: (r) => keyed(r || [], a => a.raw || a.label, a => clean(a.label)),
  fieldChoices: (r) => keyed(r || [], c => c.id, c => String(c.group || c.id)),
  counterOptions: (r) => ({ keys: r ? (r.options || []).filter(o => !o.blocked).map(o => String(o.verb)).concat(r.putAway ? ['putaway'] : []) : [], map: {} }),
  gardenChoices: (r) => keyed(r ? (r.choices || []).filter(c => c.ok) : [], c => c.id, c => String(c.id)),
  havenAsks: (r) => ({ keys: [], map: {}, sub: Object.fromEntries((r || []).map(a => [String(a.id), (a.choices || []).filter(c => c && c.ok !== false).map(c => String(c.id))])), kind: Object.fromEntries((r || []).map(a => [String(a.id), String(a.kind || a.id)])) }),
  havenGatherings: (r) => keyed(Array.isArray(r) ? r : (r && r.list) || [], g => g.id || g.kind, g => String(g.kind || g.id)),
  landmarkHereActions: (r) => keyed((r || []).filter(a => a.ok !== false), a => a.id, a => String(a.id)),
  heldHereActions: (r) => keyed((r || []).filter(a => a.ok !== false || a.id === 'fight'), a => a.id, a => String(a.id)),
  feedOptions: (r) => keyed(Array.isArray(r) ? r : (r && r.options) || [], o => o.id || o.kind, o => String(o.kind || o.id)),
};
// The presses: decision type, the menu they answer, and what they pass to
// name the pick (mapped to its option key through the menu's map).
const PRESSES = {
  journeyStart: { type: 'day', menu: 'journeyKinds', pick: (a) => (a[0] && a[0].kind) || 'plan' },
  journeyStay: { type: 'day', menu: 'journeyKinds', pick: () => 'stay', extra: 'stay' },
  standoffStrike: { type: 'standoff', menu: 'standoffRead', pick: () => 'strike' },
  standoffWalkOut: { type: 'standoff', menu: 'standoffRead', pick: () => 'leave' },
  standoffMove: { type: 'standoff', menu: 'standoffRead', pick: (a) => (a[0] === 'back' ? 'leave' : 'move') },
  fightChoose: { type: 'fight', menu: 'fightChoices', pick: (a) => a[0] },
  areaDo: { type: 'place', menu: 'areaActions', pick: (a) => a[2] },
  fieldDo: { type: 'place', menu: 'fieldChoices', pick: (a) => a[0] },
  counterDo: { type: 'home', menu: 'counterOptions', pick: (a) => a[0] },
  gardenDo: { type: 'home', menu: 'gardenChoices', pick: (a) => a[0] },
  havenGatherDo: { type: 'haven', menu: 'havenGatherings', pick: (a) => a[0] },
  landmarkAct: { type: 'landmark', menu: 'landmarkHereActions', pick: (a) => a[1] },
  heldAct: { type: 'held', menu: 'heldHereActions', pick: (a) => a[1] },
  feedIt: { type: 'feed', menu: 'feedOptions', pick: (a) => a[1] },
};
// Presses read off Game.state at the moment (no menu function).
const STATE_PRESSES = {
  chooseAbility: { type: 'offer' },
  keepAbilities: { type: 'offer' },
  contestChoose: { type: 'contest' },
};
// Presses with no menu we can count (classic fight grid, talk, the Table):
// an event a player answers; options unknown.
const OPEN_PRESSES = {
  tbPlayerStrike: 'fight', tbPlayerMove: 'fight', tbPlayerWait: 'fight', tbPlayerShout: 'fight', tbPlayerOfferFood: 'fight',
  useAbility: 'fight', activateAbility: 'fight', standGround: 'fight',
  convoTurn: 'talk', havenTalkReply: 'talk', talkTo: 'talk', havenPersonDo: 'haven', chooseTableOption: 'table',
};
// Other deliberate actions (counted, never decisions): the rest of the play
// loop's presses and the engine's player verbs (sim-harness VERB_CAT).
const ACTIONS = ['journeyWalk', 'journeyEnd', 'fireEvening', 'clearBlockage', 'startCombat', 'eat', 'drinkWater', 'villageCardAction',
  'placeSkillDo', 'fieldStoreDo', 'havenTalkEnd', 'eatOne', 'cookFood', 'takeFromPantry', 'takeFromPantryBulk', 'donateToPantry', 'stockPantry',
  'fillWater', 'boilWater', 'treatDisease', 'treatVillager', 'useMedicine', 'tendVillager', 'setTrap', 'craft', 'makePlot', 'sowPlot', 'readBook',
  'sortBag', 'endConvo', 'askAbout', 'teachPlant', 'teachVillager', 'assignTask', 'proposeTrade', 'travelTo', 'pathStep', 'beginPathWalk',
  'hostFeast', 'corpseTakeItem', 'corpseLootAll', 'rallyVillage', 'doAction'];

// The press ledger names a press by its function and, where the function
// takes one, the verb or label it was given (the counter's verb, the place
// action's label). Ids are cut to their kind (vote:x -> vote).
const VERB_ARG = { counterDo: 0, fieldDo: 0, areaDo: 2, doAction: 0, villageCardAction: 0, fieldStoreDo: 0, placeSkillDo: 0, havenGatherDo: 0, landmarkAct: 1, heldAct: 1, feedIt: 1, fightChoose: 0, havenPersonDo: 1, assignTask: 1 };
const verbKind = (v) => (v == null ? '' : String(typeof v === 'object' ? (v.kind || v.id || v.verb || '') : v).toLowerCase().replace(/[:|].*$/, '').replace(/[_ -]?\d+$/, '').slice(0, 40));

// What is new today: keys the run has not seen before, by group.
// content: things the world shows you; knowledge: things you learn.
const NOVELTY = {
  content: (G, cat) => {
    const S = G.state || {}, s = S.scholar || {}, out = [];
    for (const k of Object.keys(((S.codex || {}).monsters) || {})) out.push('monster:' + k);
    if (G.pendingMonsterId) out.push('monster:' + G.pendingMonsterId);
    for (const k of Object.keys(S.firedEvents || {})) out.push('event:' + k);
    for (const k of Object.keys(S.contestsSeen || {})) out.push('contest:' + k);
    for (const k of Object.keys(((S.stageBeats || {}).stages) || {})) out.push('stage:' + k);
    for (const k of Object.keys(((S.titans || {}).omens) || {})) out.push('titan:' + k);
    for (const p of (S.pois || [])) if (p && p.known) out.push('landmark:' + p.kind);
    for (const m of (((S.wayfarers || {}).met) || [])) if (m) out.push('wayfarer:' + m.arch);
    for (const c of (s.abilityChoices || [])) { const id = c && (c.id || c); if (id) out.push('offer:' + id); }
    for (const a of (s.abilities || [])) { const id = a && (a.id || a); if (id) out.push('ability:' + id); }
    for (const v of (S.otherVillages || [])) if (v && v.known) out.push('village:' + v.id);
    const items = [].concat(s.inventory || [], Object.values(s.equipped || {}));
    for (const it of items) { const c = it && L.canonicalItem(it, cat); if (c && c.id) out.push('item:' + c.id); }
    return out;
  },
  knowledge: (G) => {
    const C = (G.state || {}).codex || {}, out = [];
    for (const g of ['plants', 'skills', 'techniques', 'animals', 'recipes']) for (const k of Object.keys(C[g] || {})) out.push(g + ':' + k);
    return out;
  },
};

// The whole saved state, less the wall-clock pacing record (state.pacing
// keeps real milliseconds and differs between any two runs).
function stateHash(G) {
  try { return crypto.createHash('sha1').update(JSON.stringify(G.state, (k, v) => (k === 'pacing' ? undefined : v))).digest('hex').slice(0, 16); }
  catch (e) { return 'unhashable:' + e.message; }
}

// observeFun(G, cat): the decision, action and daily-trace observer.
function observeFun(G, cat) {
  const F = { inPolicy: 0, nest: 0, quiet: 0, menus: {}, days: {}, decisions: {}, seen: { content: new Set(), knowledge: new Set() }, trace: [], telAt: 0, firsts: {}, ledger: {}, ledgerDays: {} };
  const day = () => ((G.state && G.state.scholar) || {}).day || 0;
  const today = () => {
    const d = day();
    return F.days[d] || (F.days[d] = { acts: 0, dec: {}, opts: {}, open: {} });
  };
  const dtype = (t) => F.decisions[t] || (F.decisions[t] = { n: 0, two: 0, options: 0, avail: {}, picks: {}, unknownMenu: 0 });
  const record = (type, options, pick) => {
    const T = dtype(type), D = today();
    T.n++;
    if (options == null) { T.unknownMenu++; D.open[type] = (D.open[type] || 0) + 1; return 'open'; }
    const uniq = [...new Set(options)];
    if (uniq.length < 2) return 'single';
    T.two++; T.options += uniq.length;
    for (const o of uniq) T.avail[o] = (T.avail[o] || 0) + 1;
    T.picks[pick] = (T.picks[pick] || 0) + 1;
    D.dec[type] = (D.dec[type] || 0) + 1;
    D.opts[type] = (D.opts[type] || 0) + uniq.length;
    if (F.firsts[type] == null) F.firsts[type] = [];
    if (F.firsts[type].length < 400) F.firsts[type].push([day(), pick, uniq.length]);
    return 'decision';
  };
  // Where the press was made: in a fight, at Haven (the journey's home) or away.
  const where = () => {
    try { if (G.inCombat && G.inCombat()) return 'fight'; if (G.journeyAtHome && G.journeyAtHome()) return 'haven'; } catch (e) { warn('where', e); }
    return 'away';
  };
  const ledger = (fn, a, cls, verb) => {
    const v = verb != null ? verbKind(verb) : (VERB_ARG[fn] != null ? verbKind(a[VERB_ARG[fn]]) : '');
    const k = where() + '|' + fn + '|' + v + '|' + cls;
    F.ledger[k] = (F.ledger[k] || 0) + 1;
    const dd = F.ledgerDays[day()] || (F.ledgerDays[day()] = {});
    dd[k] = (dd[k] || 0) + 1;
  };
  // Count a press as a deliberate action only when the policy made it (not
  // the harness's own waits and strikes, not game code calling itself).
  const wrapDo = (fn, onPress) => {
    const d = Object.getOwnPropertyDescriptor(G, fn);
    if (!d || typeof d.value !== 'function' || !d.writable) return;
    const orig = d.value;
    G[fn] = function () {
      const mine = F.inPolicy > 0 && F.nest === 0 && !F.quiet;
      if (mine) { try { today().acts++; const c = onPress ? onPress(arguments) : null; ledger(fn, arguments, (c && c.cls) || 'action', c ? c.verb : null); } catch (e) { warn('press ' + fn, e); } }
      F.nest++;
      try { return orig.apply(this, arguments); } finally { F.nest--; }
    };
  };
  for (const [fn, keys] of Object.entries(MENUS)) {
    const d = Object.getOwnPropertyDescriptor(G, fn);
    if (!d || typeof d.value !== 'function' || !d.writable) continue;
    const orig = d.value;
    G[fn] = function () {
      const r = orig.apply(this, arguments);
      if (F.inPolicy > 0 && F.nest === 0) { try { F.menus[fn] = Object.assign(keys(r), { fresh: true }); } catch (e) { warn('menu ' + fn, e); } }
      return r;
    };
  }
  for (const [fn, P] of Object.entries(PRESSES)) wrapDo(fn, (a) => {
    const m = F.menus[P.menu];
    if (!m || !m.fresh) return { cls: m ? 'repeat' : 'nomenu' }; // a repeat press on a menu already answered: an action, not a decision
    m.fresh = false;
    const raw = P.pick(a);
    const pick = (m.map && m.map[String(raw)]) || (P.type === 'place' ? clean(raw) : String(raw));
    return { cls: record(P.type, P.extra ? m.keys.concat([P.extra]) : m.keys, pick), verb: VERB_ARG[fn] == null ? pick : null };
  });
  // Each of Haven's asks is its own decision among its answers.
  wrapDo('havenAnswer', (a) => {
    const m = F.menus.havenAsks;
    const opts = m && m.sub && m.sub[String(a[0])];
    const kind = (m && m.kind && m.kind[String(a[0])]) || a[0];
    if (!opts || (m.done || (m.done = {}))[a[0]]) return { cls: 'repeat', verb: kind };
    m.done[a[0]] = 1;
    return { cls: record('haven', opts, String(a[1])), verb: kind };
  });
  wrapDo('chooseAbility', (a) => {
    const ch = (((G.state || {}).scholar || {}).abilityChoices || []).map(c => (c && (c.id || c)));
    const rank = ch.indexOf(a[0]);
    return { cls: record('offer', ch.map((_, i) => 'rank' + i).concat(['keep']), rank >= 0 ? 'rank' + rank : 'other') };
  });
  wrapDo('keepAbilities', () => {
    const ch = (((G.state || {}).scholar || {}).abilityChoices || []);
    return { cls: record('offer', ch.map((_, i) => 'rank' + i).concat(['keep']), 'keep') };
  });
  wrapDo('contestChoose', (a) => {
    const ac = (G.state || {}).activeContest;
    const phase = ac && (ac.phases || [])[ac.phaseIdx || 0];
    const open = ((phase && phase.choices) || []).filter(c => c && !c.locked);
    const key = (c, i) => String((c && (c.kind || c.stat || c.id)) || 'c' + i);
    const c = (phase && phase.choices || [])[a[0]];
    return { cls: record('contest', open.map(key), c ? key(c, a[0]) : 'other') };
  });
  for (const [fn, type] of Object.entries(OPEN_PRESSES)) wrapDo(fn, () => ({ cls: record(type, null, null) }));
  for (const fn of ACTIONS) wrapDo(fn, null);

  const quietly = (fn) => { F.quiet++; try { return fn(); } finally { F.quiet--; } };
  const sample = () => quietly(() => {
    const S = G.state || {}, s = S.scholar || {}, v = S.village || {}, d = day();
    const tel = S.telemetry || [];
    let fights = 0, deaths = 0, bearerDeaths = 0, losses = 0;
    for (let i = F.telAt; i < tel.length; i++) {
      const e = tel[i];
      if (!e) continue;
      if (e.type === 'combat_start' || e.type === 'fight_finish') fights++;
      else if (e.type === 'death' && e.kind !== 'monster') { deaths++; if (e.player) bearerDeaths++; }
      else if (e.type === 'combat_end' && e.result === 'lost') losses++;
    }
    F.telAt = tel.length;
    const nov = {};
    for (const [g, fn] of Object.entries(NOVELTY)) {
      let n = 0;
      try { for (const k of fn(G, cat)) if (!F.seen[g].has(k)) { F.seen[g].add(k); n++; } } catch (e) { warn('novelty ' + g, e); }
      nov[g] = n;
    }
    let cap = 2400, wave = null, season = null;
    try { if (G.kcalCap) cap = G.kcalCap() || 2400; } catch (e) { warn('kcalCap', e); }
    try { if (G.unlockedWave) wave = G.unlockedWave(); } catch (e) { warn('wave', e); }
    try { if (G.season) season = (G.season(d) || {}).id || null; } catch (e) { warn('season', e); }
    const pantry = (v.pantry || []).reduce((t, i) => t + ((i && i.kcalEach) || 0) * ((i && i.units) || 1), 0);
    const pack = (s.inventory || []).reduce((t, i) => t + ((i && i.kcalEach) || 0) * ((i && i.units) || 0), 0);
    const roster = (v.roster || []).length;
    // One row per sample; a harness day can cover more than one game day
    // (the play loop's day out, then the night): the row sums them (span).
    const from = F.lastD == null ? 0 : F.lastD + 1;
    const D = { acts: 0, dec: {}, opts: {}, open: {} };
    for (const [k, x] of Object.entries(F.days)) {
      if (Number(k) < from || Number(k) > d) continue;
      D.acts += x.acts;
      for (const f of ['dec', 'opts', 'open']) for (const [t, n] of Object.entries(x[f])) D[f][t] = (D[f][t] || 0) + n;
    }
    const span = Math.max(1, d - (F.lastD == null ? 0 : F.lastD));
    F.lastD = d;
    F.trace.push({
      d, span, wave, season, bearer: G.villagerId || null,
      hp: Math.round(s.health == null ? 100 : s.health), food: Math.round(100 * (s.kcal || 0) / cap) / 100, water: Math.round(s.hydration == null ? 100 : s.hydration),
      pantry: Math.round(pantry), pack: Math.round(pack), roster, hungry: Math.floor(v.hungryDays || 0), scattered: !!v.scattered,
      abil: (s.abilities || []).length, fights, deaths, bearerDeaths, losses,
      acts: D.acts, dec: Object.assign({}, D.dec), opts: Object.assign({}, D.opts), open: Object.assign({}, D.open), nov,
    });
  });
  const finish = () => ({ trace: F.trace, decisions: F.decisions, firsts: F.firsts, seenTotals: { content: F.seen.content.size, knowledge: F.seen.knowledge.size }, ledger: F.ledger, ledgerDays: F.ledgerDays });
  return { F, sample, finish, quietly };
}

// Wrap the policy's own hooks so presses made from them count as the
// player's. Only hooks the policy has are wrapped (a hook the harness finds
// missing stays missing).
function wrapPolicy(base, F, onDaily) {
  const policy = Object.assign({}, base);
  for (const h of ['setup', 'upkeep', 'daily', 'fight', 'contest', 'pending']) {
    if (typeof base[h] !== 'function') continue;
    policy[h] = function () {
      F.inPolicy++;
      let r;
      try { r = base[h].apply(base, arguments); } finally { F.inPolicy--; }
      if (h === 'daily' && onDaily) onDaily();
      return r;
    };
  }
  return policy;
}

function burnDice(n) { for (let i = 0; i < n; i++) Math.random(); }

async function probe({ seed, policy: policyName, days, origin, observer = true, landing, diceBurn = 0, diceAt = 0, branchOffer = null, stopDay = 0, noFoodDays = false }) {
  const cat = L.catalog(ROOT);
  let base; try { base = SV.policyFor(policyName); } catch (e) { base = require('./policies/' + policyName)[policyName]; if (!base) throw e; }
  const { Game: G } = await loadGame({ seed, fullTelemetry: true, landing: landing || undefined });
  await quietLog(() => setupGame(G, origin || null));
  const startSeason = (() => { try { return G.season ? (G.season(1) || {}).id : null; } catch (e) { return null; } })();
  if (diceBurn && !diceAt) burnDice(diceBurn);
  const sv = observer ? SV.observe(G, cat) : null;
  const fo = observer ? observeFun(G, cat) : null;
  const dh = observer ? require('./depth-hook').depthObserve(G, fo.F) : null;
  // The branch arm (an experiment, installed outside the observer so the
  // observer records what was actually taken).
  const branch = { applied: null };
  if (branchOffer) {
    const [bd, br] = String(branchOffer).split(':').map(Number);
    const ca = G.chooseAbility;
    G.chooseAbility = function (id) {
      const s = (G.state && G.state.scholar) || {};
      const ch = (s.abilityChoices || []).map(c => (c && (c.id || c)));
      if (branch.applied == null && (s.day || 0) >= bd && ch.length) {
        branch.applied = { day: s.day, own: ch.indexOf(id), forced: br, options: ch.length, ok: br < ch.length };
        if (br < ch.length) { const a = [].slice.call(arguments); a[0] = ch[br]; return ca.apply(this, a); }
      }
      return ca.apply(this, arguments);
    };
  }
  if (noFoodDays && typeof G.journeyKinds === 'function') {
    const jk = G.journeyKinds;
    G.journeyKinds = function () { const r = jk.apply(this, arguments); return Array.isArray(r) ? r.filter(k => k && k.id !== 'forage' && k.id !== 'hunt') : r; };
  }
  const F = fo ? fo.F : { inPolicy: 0 };
  let lastCtx = null, burned = false;
  let stopped = null;
  const policy = wrapPolicy(base, F, () => {
    if (sv) { try { sv.sample(); } catch (e) { warn('sv sample', e); } }
    if (fo) { try { fo.sample(); } catch (e) { warn('fun sample', e); } }
    if (dh) dh.sample();
    // Branch runs need only the days after the decision: stop the loop at
    // game day <stopDay> (the run's outcome is then not an ending).
    if (stopDay && !G.over && ((G.state.scholar || {}).day || 0) >= stopDay) { stopped = G.state.scholar.day; G.over = true; }
  });
  if (diceBurn && diceAt) {
    // the first policy hook of game day <diceAt>: before its dawn decision
    const hook = typeof policy.upkeep === 'function' ? 'upkeep' : 'daily';
    const up = policy[hook];
    policy[hook] = function (Gm) {
      if (!burned && ((Gm.state.scholar || {}).day || 0) >= diceAt) { burned = true; burnDice(diceBurn); }
      return up ? up.apply(this, arguments) : undefined;
    };
  }
  const dl = policy.daily;
  policy.daily = function (Gm, ctx) { lastCtx = ctx; return dl ? dl.apply(this, arguments) : undefined; };
  const res = await quietLog(() => runDays(G, policy, { days }));
  const fp = Object.assign({}, { day: G.state.scholar.day, over: !!G.over, won: !!G.won, tel: (G.state.telemetry || []).length, bearer: G.villagerId, state: stateHash(G) });
  if (!observer) return { seed, policy: policyName, fingerprint: fp };
  try { sv.sample(); } catch (e) { warn('final sample', e); }
  const out = SV.finish(G, sv.A, cat, days, { seed, policy: policyName, origin, endReason: res && res.endReason });
  out.fingerprint = fp;
  Object.assign(out, fo.finish());
  Object.assign(out, dh.finish());
  out.landingMode = landing || 'fixed';
  out.startSeason = startSeason;
  out.arm = { diceBurn, diceAt, branchOffer, branch: branch.applied, stopDay, stopped, noFoodDays: !!noFoodDays };
  out.counters = {};
  for (const [k, v] of Object.entries(lastCtx || {})) if (typeof v === 'number' && Number.isFinite(v)) out.counters[k] = v;
  out.pacing = res && res.pacing ? { totalDeliberate: res.pacing.totalDeliberate, meanDeliberatePerDay: res.pacing.meanDeliberatePerDay } : null;
  return out;
}

if (require.main === module) {
  const e = process.env;
  probe({
    seed: Number(e.SEED || 7), policy: e.POLICY || 'capable', days: Number(e.DAYS || 60), origin: e.ORIGIN || null,
    observer: e.NO_OBSERVER !== '1', landing: e.SIM_LANDING || null, diceBurn: Number(e.DICE_BURN || 0), diceAt: Number(e.DICE_AT || 0), noFoodDays: e.NO_FOOD_DAYS === '1',
    branchOffer: e.BRANCH_OFFER || null, stopDay: Number(e.STOP_DAY || 0),
  })
    .then(out => { const s = JSON.stringify(out); if (e.OUT) fs.writeFileSync(e.OUT, s); else process.stdout.write(s + '\n'); })
    .catch(err => { console.error(err && err.stack || err); process.exit(1); });
}
module.exports = { probe, observeFun, wrapPolicy, MENUS, PRESSES, NOVELTY, stateHash };
