// policies/ambition.js — the AMBITION layer of the reference bot (2026-11-16).
//
// Steve 2026-11-16: "We need our sims playing the whole game." Earlier: "Are
// our simulations acting like players and trying for higher grade victories?"
//
// A 64-seed coverage audit of reference (capable + one rule per system)
// found a bot that survives well and takes the first seat the Table offers:
// no god intent in the draft (classes in 4/64 runs), no capstone ever
// delivered, wave-5 work left to chance, no peer bonds proposed (so the
// trade charter could never exist) and a full-seat hold that let go at the
// first standing shortfall. This module is the ambitious player's plan,
// written as plain rules a person reads off the screen. Every read is the
// game's own (godpath.js holderJobPaths / godpathClass / godpathDeedStatus,
// ladder.js ladderCapstoneReady, table.js tablePreview, progression.js
// deedGateReady / deedState, hierarchy.js knowsVillage / linkWith); nothing
// here reimplements a game rule or reads a hidden roll.
//
//   A1 GOD INTENT. Before a class is named, pick the path the bearer is
//      already leaning to: held magic abilities first (3 per ability), the
//      old job's path next (2), and a small tie-break toward paths whose
//      deed this bot can actually work (explorer, socialite, drifter,
//      survivalist, miser, caregiver), and a lean of -2 off the forager
//      (harvest_fed measured out of reach, see A3). Locked once two abilities of it are held or on
//      day 15; a named class always wins. The draft then prefers, in order,
//      the chosen subclass's payoff, the rest of that subclass, the rest of
//      the path (capable's own ctx.capOfferPriority hook, which also swaps
//      out an off-path ability when the slots are full).
//   A2 DRAFT FOR THE PATH. A level-up sheet with nothing on the path is
//      rerolled once while the stomach stays above reserve after paying
//      (the same reserve capable's own reroll rule uses).
//   A3 WORK THE DEED. The named god's deed, where a player's plain act does
//      it, read from paths.<p>.god.deed.event (godpathDeedHint is kept in
//      ctx.ambDeedHint): Voice of the Relay claims the office; All-Seeing
//      teaches a plant they discovered in the field to someone who does not
//      know it; the Between walks the late-war hunt (A6) at a wave-3+ kind
//      bigger than the bearer and lets capable's flee carry it out. The act
//      deeds (harvest_fed, apex_hunt, outmatched_kill, death_refused,
//      ward_rescue) are worked by the A3 block below (AMBITION_DEEDS=0 off).
//   A4 CAPSTONES. Buy the feast bundle from the pantry (8,000 kcal) when the
//      pantry can carry it with a week of village meals behind it; deliver
//      the feast embassy or the trade charter once the lesser seat is ready
//      and either reads ready (they cost nothing at delivery; the delivery
//      opens the Table's mercy window, which belongs before the seat);
//      deliver the military tribute (two living veterans) only when it is
//      the last thing the full seat wants, or when every other bar but the
//      wave-5 pair is met.
//   A5 PEER BONDS. From day 20, once a day, propose a trade charter to a
//      known village Haven is not bound to and that knows Haven's name
//      (opinion 10+), at most once per village per 10 days, while the LEAD
//      road has under two subordinates (one road, so the bonds add up).
//      Three seasoned charters are the Charter national beat (the base
//      already signs it), which is national standing and the trade-charter
//      capstone in one.
//   A6 THE LATE WAR. While the full seat still wants wave-4 (3 kinds) or
//      wave-5 (2 kinds) and that wave walks the map: once a day, fit and in
//      daylight (80% health, half a stomach), walk at most five nodes to a
//      kind not yet faced and start the fight. An engagement is recorded the
//      moment the fight starts ("fleeing still counts"); capable's flee
//      takes the bearer out when it is outmatched.
//   A6b VETERANS. Wave 4 unlocked and wave 5 held for want of two living
//      wave-4 veterans: go back for a wave-4 KILL (weakest kind, party along,
//      committed). AMBITION_VETS=0 off.
//   A7 CONTESTS. Until three contests are survived, step into the light
//      unless hurt (under 45%, or an extreme billing under 70%).
//   A8 HOLD FOR THE FULL SEAT. With the lesser seat ready, hold while the
//      full seat's shortfall keeps moving (any line of it changed in the
//      last 21 days), the village holds (6+ people, under 3 lost waiting,
//      overtime under 3 weeks) and the day is under 130. A stalled
//      shortfall, a weak village or the late day let the base sit (price
//      judgment still applies).
//
// Counters: ctx.amb* (ambitionSummary). Errors: ctx.capErrors via note().
// No randomness of its own.
'use strict';
const C = require('./competent');

function bump(ctx, k, n) { ctx[k] = (ctx[k] || 0) + (n == null ? 1 : n); }
function bumpMap(ctx, k, key) { const m = ctx[k] || (ctx[k] = {}); m[key] = (m[key] || 0) + 1; }
function note(ctx, msg) {
  const a = ctx.capErrors || (ctx.capErrors = []);
  ctx.ambErrorCount = (ctx.ambErrorCount || 0) + 1;
  if (a.length < 40) a.push('amb ' + String(msg).slice(0, 150));
}
function guard(ctx, name, fn) {
  if (process.env.AMBITION_OFF && (',' + process.env.AMBITION_OFF + ',').indexOf(',' + name + ',') >= 0) return undefined;
  try { return fn(); } catch (e) { note(ctx, name + ': ' + (e && e.message)); return undefined; }
}
const has = (Game, fn) => typeof Game[fn] === 'function';
const S = (Game) => Game.state.scholar || {};
const V = (Game) => Game.state.village || {};
const day = (Game) => S(Game).day || 0;
const inFight = (Game) => !!(Game.tbfight && !Game.tbfight.over);
const busy = (Game) => !!(Game.over || inFight(Game) || Game.state.activeContest || S(Game).tableChoices);
function pantryKcal(Game) { return (V(Game).pantry || []).reduce((t, i) => t + (i.kcalEach || 0) * (i.units || 1), 0); }
function hpFrac(Game) { const s = S(Game); return (s.health || 0) / Math.max(1, (has(Game, 'maxHealth') ? Game.maxHealth() : s.maxHealth) || 100); }
function kcalFrac(Game) { const s = S(Game); return (s.kcal || 0) / Math.max(1, has(Game, 'kcalCap') ? Game.kcalCap() : 3000); }
function atHaven(Game) { return has(Game, 'playerAtHaven') ? !!Game.playerAtHaven() : false; }
function rosterN(Game) { return (V(Game).roster || []).length; }
function oncePer(ctx, key, stamp) { const k = '_ambOnce_' + key; if (ctx[k] === stamp) return false; ctx[k] = stamp; return true; }

// ---------- A1 GOD INTENT ----------
const WORKABLE = { explorer: 1, socialite: 1, drifter: 1, survivalist: 1, miser: 1, caregiver: 1 };
// harvest_fed measured out of reach at the village sizes the game grows
// (2026-11-16: 400 kcal of the bearer's own harvest to each of 12-30
// neighbors, someone away on every measured day); the lean steers off the
// forager unless its abilities are already held. AMBITION_UNWORKABLE=0 off.
const UNWORKABLE = { forager: 2 };
function gp(Game) { return (Game.data && Game.data.godpaths) || null; }
function magicOf(Game, id) {
  const d = ((Game.data || {}).abilities || []).find(a => a && a.id === id);
  return d && d.lane === 'magic' && d.path ? d : null;
}
function heldIds(Game) {
  return (S(Game).abilities || []).map(e => (e && (e.evolvedFrom || e.id)) || e).filter(Boolean);
}
function pathCounts(Game) {
  const c = {}, subs = {};
  for (const id of heldIds(Game)) {
    const d = magicOf(Game, id);
    if (!d) continue;
    c[d.path] = (c[d.path] || 0) + 1;
    if (d.subclass) { subs[d.path] = subs[d.path] || {}; subs[d.path][d.subclass] = (subs[d.path][d.subclass] || 0) + 1; }
  }
  return { c, subs };
}
// A1 FORCED (2026-12-15, scripts/paths-win.js: "Is game winnable from all
// potential paths?"): AMBITION_PATH=<god path> makes that path the bot's
// intent from day one and keeps it even when the game names another class
// (the draft keeps swapping toward it); AMBITION_SUB picks the subclass.
// AMBITION_PATH=none / physical are the no-god-path arms (guardSheet below).
// Unset, nothing here changes: the ordinary ambition rules run.
function forcedPath(Game) {
  const f = process.env.AMBITION_PATH;
  if (!f || f === 'none' || f === 'physical') return null;
  const D = gp(Game);
  if (!D || !D.paths || !D.paths[f]) throw Error('AMBITION_PATH names no god path: ' + f);
  return f;
}
function choosePath(Game, ctx) {
  const D = gp(Game);
  if (!D || !D.paths) return null;
  const forced = forcedPath(Game);
  if (forced) {
    const subs = Object.keys((D.paths[forced] || {}).subclasses || {});
    const want = process.env.AMBITION_SUB;
    if (want && subs.indexOf(want) < 0) throw Error('AMBITION_SUB is not a subclass of ' + forced + ': ' + want);
    let sub = want || null;
    if (!sub) {
      let cls = null;
      try { cls = has(Game, 'godpathClass') ? Game.godpathClass('player') : null; } catch (e) { cls = null; }
      if (cls && !cls.lapsed && cls.path === forced && cls.subclass) sub = cls.subclass;
      else {
        const sb = pathCounts(Game).subs[forced] || {};
        sub = Object.keys(sb).sort((a, b) => sb[b] - sb[a])[0] || ctx.ambSub || subs[0] || null;
      }
    }
    ctx._ambLocked = 1;
    return { path: forced, sub, why: 'forced' };
  }
  let cls = null;
  try { cls = has(Game, 'godpathClass') ? Game.godpathClass('player') : null; } catch (e) { cls = null; }
  if (cls && !cls.lapsed && cls.path) return { path: cls.path, sub: cls.subclass, why: 'class' };
  const { c, subs } = pathCounts(Game);
  if (ctx.ambPath && ctx._ambLocked) {
    const sb = subs[ctx.ambPath] || {};
    const sub = Object.keys(sb).sort((a, b) => sb[b] - sb[a])[0] || ctx.ambSub || null;
    return { path: ctx.ambPath, sub, why: 'locked' };
  }
  let jobs = [];
  try { jobs = has(Game, 'holderJobPaths') ? (Game.holderJobPaths('player') || []) : []; } catch (e) { jobs = []; }
  let best = null;
  for (const p of Object.keys(D.paths)) {
    const sc = 3 * (c[p] || 0) + (jobs.indexOf(p) >= 0 ? 2 : 0) + (WORKABLE[p] ? 0.5 : 0) - (process.env.AMBITION_UNWORKABLE !== '0' && deedsGate(Game) && UNWORKABLE[p] ? UNWORKABLE[p] : 0);
    if (!best || sc > best.sc) best = { p, sc };
  }
  if (!best) return null;
  const sb = subs[best.p] || {};
  let sub = Object.keys(sb).sort((a, b) => sb[b] - sb[a])[0] || null;
  if (!sub) sub = Object.keys((D.paths[best.p] || {}).subclasses || {})[0] || null;
  if ((c[best.p] || 0) >= 2 || day(Game) >= 15) ctx._ambLocked = 1;
  return { path: best.p, sub, why: (c[best.p] ? 'held' : (jobs.indexOf(best.p) >= 0 ? 'job' : 'lean')) };
}
function priorityFor(Game, path, sub) {
  const D = gp(Game);
  const pdef = (D.paths || {})[path] || {};
  const pay = ((pdef.subclasses || {})[sub] || {}).payoff;
  const all = ((Game.data || {}).abilities || []).filter(a => a && a.lane === 'magic' && a.path === path);
  const out = [];
  if (pay) out.push(pay);
  // A2b SYNERGY PARTNERS (2026-11-17, the build is the gate): ascension needs
  // rules.capstone.synergiesNeeded discovered synergies that use an ability
  // of this path. Draft the missing legs of the path's synergies that are
  // one ability from complete, right after the payoff. AMBITION_SYN=0 off.
  if (process.env.AMBITION_SYN !== '0') for (const id of synergyPartners(Game, path)) if (out.indexOf(id) < 0) out.push(id);
  for (const a of all) if (a.subclass === sub && out.indexOf(a.id) < 0) out.push(a.id);
  for (const a of all) if (out.indexOf(a.id) < 0) out.push(a.id);
  return out;
}
// synergyPartners(Game, path): ability legs missing from this path's
// undiscovered synergies, nearest-complete first (one missing leg before two).
// MAGIC WITH MAGIC (2026-12-18): when the rule counts only all-magic leg
// sets (rules.capstone.synergyLegs 'magic'), a builder who reads the
// ascension hint (it names only those) drafts only the legs of those sets
// (synergyPartners), requires_any sets included.
function pathGodReq(Game, path) {
  const D = gp(Game), god = ((((D || {}).paths || {})[path] || {}).god) || {};
  let gh = null;
  try { const GH = (globalThis.Scattering || {}).Godhood; gh = GH && GH.byId ? GH.byId(god.id) : null; } catch (e) { gh = null; }
  return (gh && gh.requires) || {};
}
function pathSynergyIds(Game, path) {
  return pathGodReq(Game, path).synergies || [];
}
function synergyPartners(Game, path) {
  const ids = new Set(pathSynergyIds(Game, path));
  const found = new Set(S(Game).synergies || []);
  const held = new Set(heldIds(Game));
  const abil = new Set((((Game.data || {}).abilities) || []).map(a => a && a.id));
  const rows = [];
  const req = pathGodReq(Game, path);
  const magicOnly = req.synergyLegs === 'magic';
  for (const sy of ((Game.data || {}).synergies || [])) {
    if (!ids.has(sy.id) || found.has(sy.id)) continue;
    if (magicOnly) {
      for (const set of ((req.magicSynergySets || {})[sy.id] || [])) {
        const miss = set.filter(l => !held.has(l) && abil.has(l));
        if (miss.length && miss.length <= 2) rows.push({ miss, n: miss.length });
      }
      continue;
    }
    const legs = (sy.requires || []).map(l => String(l)).filter(l => !l.includes(':'));
    if (legs.length !== (sy.requires || []).length || legs.some(l => !abil.has(l))) continue; // ability legs only
    const miss = legs.filter(l => !held.has(l));
    if (!miss.length || miss.length > 2) continue;
    rows.push({ miss, n: miss.length });
  }
  rows.sort((a, b) => a.n - b.n);
  const out = [];
  for (const r of rows) for (const id of r.miss) if (out.indexOf(id) < 0) out.push(id);
  return out;
}
function godIntent(Game, ctx) {
  _ambGame = Game;
  if (process.env.AMBITION_INTENT === '0') return;
  const mode = process.env.AMBITION_PATH;
  if (mode === 'none' || mode === 'physical') { ctx.ambPath = null; ctx.capOfferPriority = null; ctx.offerGuard = (G) => guardSheet(G, ctx, mode); if (mode === 'physical') ctx.capCourt = courtFree; guardSheet(Game, ctx, mode); return; }
  const pick = choosePath(Game, ctx);
  if (!pick) return;
  if (ctx.ambPath !== pick.path) { if (ctx.ambPath) bump(ctx, 'ambPathChanges'); ctx.ambPathWhy = pick.why; ctx.ambPathDay = day(Game); }
  ctx.ambPath = pick.path; ctx.ambSub = pick.sub;
  ctx.capOfferPriority = priorityFor(Game, pick.path, pick.sub);
  if (pick.why === 'forced') ctx.offerGuard = (G) => guardSheet(G, ctx, 'forced', pick.path);
  const { c } = pathCounts(Game);
  ctx.ambPathHeld = c[pick.path] || 0;
  try { const cls = Game.godpathClass && Game.godpathClass('player'); if (cls && !cls.lapsed && !ctx.ambClassDay) { ctx.ambClassDay = day(Game); ctx.ambClass = cls.path + ':' + cls.subclass; } } catch (e) { note(ctx, 'class read: ' + e.message); }
}

// COURT THE FREE (2026-12-17, coordinator Q1 b): the physical bearer wants a
// physical heir, and the village hands the System to whoever trusts the
// bearer most (ledger.js playerDeath). So once the System is here, the
// evening's talk (capable.js capableTalk, ctx.capCourt) seeks out the people
// who hold no magic, the ones who refused it (tracks.json systemRefusal).
// What a player sees: who holds an ability and who does not. COURT_FREE=0
// turns it off (the counterfactual).
const COURT_BONUS = 120;
function holdsMagic(Game, vid) {
  const held = (V(Game).npcAbilities || {})[vid] || [];
  return held.some(a => { const id = (a && (a.evolvedFrom || a.id)) || a; const d = has(Game, 'abilityDef') ? Game.abilityDef(id) : null; return !!(d && d.lane === 'magic'); });
}
function courtFree(Game, vid) {
  if (process.env.COURT_FREE === '0' || !Game.state.systemArrived) return 0;
  return holdsMagic(Game, vid) ? 0 : COURT_BONUS;
}
// The gift half. Past 90, trust moves one point at a time and only for a
// real meal (game.js trustGainProgressive; giveFood's deed scales with the
// meal), and a village's favourites sit at 90 together, so talk alone never
// lifts a magic-free person above them (evidence/2026-12-17/court-free).
// Once a day at Haven, while the most trusting magic-free person present
// trusts the bearer no more than the most trusting magic holder, the bearer
// gives them a meal from the pack, when fed enough to spare it.
function courtGift(Game, ctx) {
  if (!ctx.capCourt || process.env.COURT_FREE === '0' || !Game.state.systemArrived) return;
  if (busy(Game) || !atHaven(Game) || !has(Game, 'giveFood') || kcalFrac(Game) < 0.5) return;
  if (!oncePer(ctx, 'courtgift', day(Game))) return;
  const tr = V(Game).trust || {}, me = Game.villagerId, at = (id) => (tr[id] == null ? 10 : tr[id]);
  let held = -1;
  for (const id of (has(Game, 'npcIds') ? Game.npcIds() : [])) if (id !== me && holdsMagic(Game, id)) held = Math.max(held, at(id));
  const free = harvestNeighbors(Game).present.filter(id => !holdsMagic(Game, id)).sort((a, b) => at(b) - at(a))[0];
  if (!free || at(free) > held) return;
  bump(ctx, 'ambCourtTries');
  if (!ownFoodFirst(Game, ctx)) { bump(ctx, 'ambCourtNoFood'); return; } // the bearer's own food, never the pot's
  if (Game.giveFood(free, 'meal')) bump(ctx, 'ambCourtGifts');
}

// A1 THE COMMITTED SHEET (2026-12-15, paths-win.js): one rule for every
// pick while a path is forced or refused.
//   forced    the path's own offer first (priorityFor order; a full sheet
//             swaps out an off-path ability, else a lower-priority one, else
//             keeps); otherwise only a pick that does not let the game name
//             a class on another path (godpath.js classify after the pick).
//   none      takes magic, but never a pick that would let the game name a
//             class (godpath.js classify on the build after the pick).
//   physical  takes no magic at all (human skills still teach).
// A sheet with nothing allowed is kept (level-up), or left waiting (any
// other offer: the game has no decline for it; forced takes its best
// instead, since a waiting sheet holds back every later level-up).
// ctx.offerGuard hands every pick (capable, competent) to this rule.
// Counters ambGuard*.
function sheetSig(ch) { return JSON.stringify((ch || []).map(c => c && c.id)); }
function ruleHolds(Game, mode, ids, forced) {
  if (mode === 'physical') return !ids.some(id => ((has(Game, 'abilityDef') ? Game.abilityDef(id) : null) || {}).lane === 'magic');
  const G = (globalThis.Scattering || {}).Godpath;
  if (!G || typeof G.classify !== 'function') throw Error('Godpath.classify missing');
  const c = G.classify(ids);
  return mode === 'forced' ? (!c || c.path === forced) : !c;
}
function guardSheet(Game, ctx, mode, forced) {
  const s = S(Game), ch = s.abilityChoices;
  if (!ch || !ch.length || !has(Game, 'chooseAbility')) { ctx.offerHold = null; return; }
  if (ctx.offerHold && ctx.offerHold === sheetSig(ch)) return;
  ctx.offerHold = null;
  if (mode === 'forced' && ctx._ambSeenSig !== sheetSig(ch)) { // evidence: how often the path is even offered
    ctx._ambSeenSig = sheetSig(ch);
    bump(ctx, 'ambGuardSheets');
    bump(ctx, 'ambGuardPathCards', ch.filter(o => { const d = has(Game, 'abilityDef') ? Game.abilityDef(o.id) : null; return d && d.lane === 'magic' && d.path === forced; }).length);
  }
  const held = heldIds(Game);
  const isLevel = has(Game, 'isLevelUpSheet') && Game.isLevelUpSheet();
  const full = (s.abilities || []).length >= (has(Game, 'abilitySlots') ? Game.abilitySlots() : 6);
  const skill = (id) => has(Game, 'isSkillLane') && Game.isSkillLane(id);
  const score = (id, o) => (has(Game, 'buildScore') ? Game.buildScore('player', id, o) : 0);
  // A skill teaches a human competence and takes no slot: always allowed.
  const sk = ch.find(o => skill(o.id));
  if (sk) { Game.chooseAbility(sk.id); bump(ctx, 'ambGuardSkill'); return; }
  if (mode === 'forced') {
    const pri = ctx.capOfferPriority || [];
    const pref = pri.find(id => ch.some(o => o.id === id) && held.indexOf(id) < 0);
    if (pref && !full) { Game.chooseAbility(pref); bump(ctx, 'ambGuardPathPicked'); return; }
    if (pref && isLevel) {
      const entries = (s.abilities || []).map(e => typeof e === 'string' ? { id: e, base: e } : { id: e.id, base: e.evolvedFrom || e.id });
      const rank = (id) => { const i = pri.indexOf(id); return i < 0 ? Infinity : i; };
      const godKit = has(Game, 'buildGodKit') ? Game.buildGodKit('player') : new Set(); // a god keeps its kit
      const out = entries.filter(e => e.id !== 'fusion_reactor' && !godKit.has(e.base) && rank(e.base) > rank(pref))
        .sort((a, b) => (rank(b.base) - rank(a.base)) || (score(a.base, { without: a.base }) - score(b.base, { without: b.base })))[0];
      if (out) { Game.chooseAbility(pref, out.id); bump(ctx, 'ambGuardPathSwapped'); return; }
      if (has(Game, 'keepAbilities')) { Game.keepAbilities(); bump(ctx, 'ambGuardKept'); return; }
    }
  }
  if (!full) {
    const ok = ch.filter(o => ruleHolds(Game, mode, held.concat([o.id]), forced));
    if (ok.length) {
      let best = null;
      for (const o of ok) { const sc = score(o.id, { onSheet: true }); if (!best || sc > best.sc) best = { o, sc }; }
      Game.chooseAbility(best.o.id);
      bump(ctx, 'ambGuardPicked');
      return;
    }
  } else if (isLevel && has(Game, 'buildDecide')) {
    const godKit = has(Game, 'buildGodKit') ? Game.buildGodKit('player') : new Set(); // a god keeps its kit
    const mine = held.filter(id => id !== 'fusion_reactor' && !godKit.has(id));
    // A build that breaks the rule now (a successor arrives with their own
    // named class) takes any swap that mends it; otherwise only a better one.
    const broken = !ruleHolds(Game, mode, held, forced);
    let best = null;
    for (const o of ch) {
      const osc = score(o.id, { onSheet: true });
      for (const r of mine) {
        if (!ruleHolds(Game, mode, held.filter(h => h !== r).concat([o.id]), forced)) continue;
        if (mode === 'forced' && (ctx.capOfferPriority || []).indexOf(r) >= 0) continue; // never trade a path piece away off-path
        const rsc = score(r, { without: r });
        if ((broken || osc > rsc + 1) && (!best || osc - rsc > best.gain)) best = { id: o.id, r, gain: osc - rsc };
      }
    }
    if (best) {
      const entry = (s.abilities || []).find(e => ((e && (e.evolvedFrom || e.id)) || e) === best.r);
      Game.chooseAbility(best.id, (entry && entry.id) || best.r);
      bump(ctx, 'ambGuardSwapped');
      return;
    }
  }
  if (isLevel && has(Game, 'keepAbilities')) { Game.keepAbilities(); bump(ctx, 'ambGuardKept'); return; }
  if (mode === 'forced' && !full) {
    let best = null;
    for (const o of ch) { const sc = score(o.id, { onSheet: true }); if (!best || sc > best.sc) best = { o, sc }; }
    if (best) { Game.chooseAbility(best.o.id); bump(ctx, 'ambGuardForcedGift'); return; }
  }
  ctx.offerHold = sheetSig(ch);
  bump(ctx, 'ambGuardHeld');
}

// ---------- A2 DRAFT FOR THE PATH ----------
function draftForPath(Game, ctx) {
  if (!ctx.ambPath || !has(Game, 'rerollOffers') || !has(Game, 'draftStatus') || !has(Game, 'isLevelUpSheet')) return;
  const s = S(Game), ch = s.abilityChoices;
  if (!ch || !ch.length || !Game.isLevelUpSheet()) return;
  const key = String(ch[0].src) + '|' + ch[0].level;
  if (ctx._ambDraftKey === key) return; // one reroll per sheet, ours or capable's
  const held = heldIds(Game);
  const pri = ctx.capOfferPriority || [];
  if (ch.some(o => pri.indexOf(o.id) >= 0 && held.indexOf(o.id) < 0)) return; // the path is on the sheet
  ctx._ambDraftKey = key;
  const st = Game.draftStatus() || {};
  const cap = has(Game, 'kcalCap') ? Game.kcalCap() : 3000;
  const reserve = Math.max(1200, cap * 0.5);
  if (!(st.reroll && st.reroll.ok && (s.kcal || 0) - (st.reroll.kcal || 0) >= reserve)) { bump(ctx, 'ambDraftOffPathKept'); return; }
  // capable's own reroll rule must not spend a second reroll on this sheet
  ctx._capDraftKey = key; ctx._capDraftRerolled = true; ctx._capDraftBanished = false;
  if (Game.rerollOffers()) { bump(ctx, 'ambDraftRerolls'); if ((S(Game).abilityChoices || []).some(o => pri.indexOf(o.id) >= 0)) bump(ctx, 'ambDraftRerollHits'); }
}

// ---------- A3 WORK THE DEED ----------
function workTheDeed(Game, ctx) {
  if (busy(Game) || !deedsGate(Game)) return;
  let cls = null;
  try { cls = has(Game, 'godpathClass') ? Game.godpathClass('player') : null; } catch (e) { cls = null; }
  if (!cls || cls.lapsed) return;
  const D = gp(Game) || {};
  const god = (((D.paths || {})[cls.path] || {}).god) || {};
  let st = null;
  try { st = has(Game, 'godpathDeedStatus') ? Game.godpathDeedStatus(Game.villagerId, god.id) : null; } catch (e) { st = null; }
  if (st && st.complete) { if (!ctx.ambDeedDay) { ctx.ambDeedDay = day(Game); ctx.ambDeedGod = god.id; } return; }
  const ev = (god.deed || {}).event;
  try { ctx.ambDeedHint = String((has(Game, 'godpathDeedHint') && Game.godpathDeedHint('player')) || '').slice(0, 120); } catch (e) { note(ctx, 'deed hint: ' + e.message); }
  ctx.ambDeedEvent = ev || null;
  // The Between: escape a fresh monster that opens above the bearer's full
  // capacity. The late-war walk (A6) is that act; while the deed is open it
  // may also pick a wave-3+ kind already faced.
  ctx._ambEscapeHunt = ev === 'outmatched_escape' ? 1 : 0;
  if (ev === 'relay_office') {
    if (has(Game, 'switchboardAvailable') && Game.switchboardAvailable() && has(Game, 'claimRelay') && rosterN(Game) >= 4 && oncePer(ctx, 'relay', day(Game))) {
      const r = Game.claimRelay(); bumpMap(ctx, 'ambDeedActs', 'relay:' + r);
    }
  } else if (ev === 'field_truth_shared') {
    const disc = ((V(Game).godpathFieldDiscoveries || {})[Game.villagerId]) || {};
    const pids = Object.keys(disc);
    if (!pids.length || !atHaven(Game) || !has(Game, 'teachPlant') || !oncePer(ctx, 'teach', day(Game))) return;
    const me = Game.villagerId;
    for (const vid of (V(Game).roster || [])) {
      if (!vid || vid === me || (V(Game).away || {})[vid]) continue;
      const p = has(Game, 'getPerson') ? Game.getPerson(vid) : null;
      if (!p || p.dead) continue;
      Game.teachPlant(vid, pids[0]); bumpMap(ctx, 'ambDeedActs', 'teach');
      break;
    }
  }
}

// ---------- A3 WORK THE DEED: the act-based deeds (2026-11-16) ----------
// The deed, read from the class the game names now (godpathClass) and the
// game's own person-owned ledger (godpathDeedStatus / village.godpathDeeds).
// AMBITION_DEEDS=0 turns every rule in this block off (the control arm);
// AMBITION_OFF names single rules (deedUpkeep, deedFight, harvestFeed).
//   harvest_fed   (Living Garden): at Haven each evening, hand every present
//                 neighbor a meal of the bearer's own harvest until they have
//                 eaten 400 kcal of it today (the game's harvestIntake read),
//                 own food first in the pack (a leading stack that is not the
//                 bearer's goes to the pantry; own food comes back out of the
//                 pantry when the pack has none). Short of own food by day, a
//                 forage trip (competent's own) before noon.
//   apex_hunt     (Apex Predator) / outmatched_kill (One-Person Army): once a
//                 day, fit (95% health, half a stomach) and in daylight, walk
//                 at most six nodes to a monster whose health range
//                 tops the bearer's whole health bar (largest draw over it,
//                 smallest within 10%) and whose largest is under 3.5x it
//                 (4.5x for a Pack Hunt holder), and fight it committed (no
//                 turn-one walk-away; the low-health flee holds to 12%). The solo
//                 route needs the bearer alone: the formal party is asked to
//                 stay home (dismissFromParty) and no one is invited while the
//                 deed is open. A Pack Hunt holder keeps the party; capable's
//                 plan already sics the pack on the strongest foe.
//   death_refused (the Unkillable): while a refusal of the bearer's own is
//                 ready (Second Wind unspent today, Molt this week, Ember
//                 Heart with the food in a fight) the bearer holds the line:
//                 no low-health or losing-race flee, so the killing blow can
//                 land and be refused. The moment the ledger shows the refusal
//                 the fight is left (forced flee) and the day is lived low:
//                 no hunts, no late war, until the dawn the deed needs.
//   care_survived / ward_rescue / outmatched_escape: the base and A6 already
//                 play the acts (mending, lifeline, aegis link, the late-war
//                 escape); counted here so the card shows them.
// Counters: ambDeedTry {event: n}, ambDeedDone {event: day}, ambHarvest*,
// ambDeedHunt*, ambRefusal*, ambGate (the class god's gates at the end).
// THE BUILD IS THE GATE (Steve 2026-11-17): the deeds gate ascension only
// when godpaths.json rules.capstone.deedGates is true, so the deed rules
// (their fights and walks) run only then.
const deedsOn = () => process.env.AMBITION_DEEDS !== '0' && deedsGate();
let _ambGame = null;
function deedsGate(Game) {
  const G = Game || _ambGame || ((globalThis.Scattering || {}).Game);
  const D = G && G.data && G.data.godpaths;
  return !!(D && D.rules && D.rules.capstone && D.rules.capstone.deedGates);
}
function deedInfo(Game) {
  let cls = null;
  try { cls = has(Game, 'godpathClass') ? Game.godpathClass('player') : null; } catch (e) { cls = null; }
  if (!cls || cls.lapsed) return null;
  const god = ((((gp(Game) || {}).paths || {})[cls.path] || {}).god) || {};
  const ev = (god.deed || {}).event || null;
  let st = null;
  try { st = has(Game, 'godpathDeedStatus') ? Game.godpathDeedStatus(Game.villagerId, god.id) : null; } catch (e) { st = null; }
  return { cls, god, ev, st: st || {} };
}
function deedBook(Game, ev) { return ((((V(Game).godpathDeeds || {})[Game.villagerId]) || {})[ev]) || null; }
function noteDeedDone(Game, ctx, info) {
  if (!info || !info.ev || !info.st.complete) return;
  const done = ctx.ambDeedDone || (ctx.ambDeedDone = {});
  if (done[info.ev] == null) done[info.ev] = day(Game);
}
function clearFightKnobs(Game, ctx) {
  if (inFight(Game)) return;
  if (ctx._ambDeedFight) {
    const f = ctx._ambDeedFight; ctx._ambDeedFight = null;
    bumpMap(ctx, 'ambDeedHuntResult', String((f && f.result) || '?'));
  }
  if (ctx._ambVetFight) {
    const f = ctx._ambVetFight; ctx._ambVetFight = null;
    bumpMap(ctx, 'ambVetResult', String((f && f.result) || '?'));
    const vets = veterans(Game);
    if (vets > (ctx._ambVetBefore | 0)) bump(ctx, 'ambVetKills', vets - (ctx._ambVetBefore | 0));
  }
  if (ctx._ambHuntCommitSet) { ctx._huntCommit = false; ctx._w5Commit = false; ctx._ambHuntCommitSet = false; }
  ctx._capNoOutmatchFlee = null; ctx._capNoRaceFlee = null; ctx._capLowHpFlee = null; ctx._capLowHpFleeFight = null; ctx._ambForceFlee = null;
}
function commitFight(ctx, f, opts) {
  ctx._huntCommit = true; ctx._ambHuntCommitSet = true;
  if (opts && opts.w5) ctx._w5Commit = true;
  if (opts && opts.noOutmatch) ctx._capNoOutmatchFlee = f;
}

// harvest_fed: the evening round at Haven.
const HARVEST_MIN = 400;
function mineShare(Game, it) { const sh = (it && it.harvestShares) || {}; return sh[Game.villagerId] || 0; }
function giftable(Game, it) {
  return it && (it.kcalEach || 0) > 0 && (it.units || 0) > 0 && !it.bonded && !(has(Game, 'isSpoiled') && Game.isSpoiled(it));
}
function harvestNeighbors(Game) {
  const v = V(Game), me = Game.villagerId, out = { present: [], away: 0 };
  for (const id of (v.roster || [])) {
    if (!id || id === me) continue;
    const p = has(Game, 'vpOf') ? Game.vpOf(id) : null;
    if (!p || p.dead || ((v.health || {})[id] != null && v.health[id] <= 0)) continue;
    if ((v.away || {})[id]) out.away++; else out.present.push(id);
  }
  return out;
}
function fromMeToday(Game, vid) {
  const rec = (((V(Game).harvestIntake || {})[day(Game)]) || {})[vid];
  return (rec && rec.harvestKcal && rec.harvestKcal[Game.villagerId]) || 0;
}
function ownKcal(Game) {
  const inv = (S(Game).inventory || []).filter(it => giftable(Game, it)).reduce((t, it) => t + it.kcalEach * it.units * mineShare(Game, it), 0);
  const pan = (V(Game).pantry || []).filter(it => giftable(Game, it)).reduce((t, it) => t + it.kcalEach * (it.units || 1) * mineShare(Game, it), 0);
  return { inv, pan, all: inv + pan };
}
// Put a stack of the bearer's own food at the front of what giveFood takes
// (it takes edible stacks in pack order). Returns false when none can be.
function ownFoodFirst(Game, ctx) {
  for (let guard = 0; guard < 8; guard++) {
    const inv = S(Game).inventory || [];
    const idx = inv.findIndex(it => giftable(Game, it));
    if (idx < 0) break;
    if (mineShare(Game, inv[idx]) >= 0.99) return true;
    const ch = has(Game, 'pantryDonationOptions') ? Game.pantryDonationOptions(idx) : { ok: false };
    if (!ch.ok || ch.maxUnits < (inv[idx].units || 1)) { bump(ctx, 'ambHarvestBlockedStack'); return false; }
    const lead = inv[idx];
    Game.donateToPantry(idx, lead.units || 1); bump(ctx, 'ambHarvestStowed');
    if ((S(Game).inventory || []).indexOf(lead) >= 0) return false; // refused
  }
  // the pack holds no edible food: bring the bearer's own back from the pantry
  if (!has(Game, 'takeFromPantry')) return false;
  const pan = V(Game).pantry || [];
  const pi = pan.findIndex(it => giftable(Game, it) && mineShare(Game, it) >= 0.99);
  if (pi < 0) return false;
  const before = (S(Game).inventory || []).length;
  for (let k = 0; k < 3; k++) { const pan2 = V(Game).pantry || []; const j = pan2.findIndex(it => giftable(Game, it) && mineShare(Game, it) >= 0.99); if (j < 0) break; Game.takeFromPantry(j); }
  bump(ctx, 'ambHarvestTakenBack');
  const inv = S(Game).inventory || [];
  const idx = inv.findIndex(it => giftable(Game, it));
  return idx >= 0 && mineShare(Game, inv[idx]) >= 0.99 && inv.length >= before;
}
function harvestFeed(Game, ctx) {
  if (!deedsOn() || busy(Game) || !atHaven(Game) || !has(Game, 'giveFood')) return;
  const info = deedInfo(Game);
  if (!info || info.ev !== 'harvest_fed' || info.st.complete) return;
  if (!oncePer(ctx, 'harvestfeed', day(Game))) return;
  bumpMap(ctx, 'ambDeedTry', 'harvest_fed');
  const nb = harvestNeighbors(Game);
  if (nb.away) bump(ctx, 'ambHarvestAwayDays');
  bump(ctx, 'ambHarvestNeighborDays', nb.present.length + nb.away);
  let fed = 0, short = false;
  for (const vid of nb.present) {
    let got = fromMeToday(Game, vid);
    for (let tries = 0; got < HARVEST_MIN && tries < 5 && !short; tries++) {
      if (!ownFoodFirst(Game, ctx)) { short = true; break; }
      const r = Game.giveFood(vid, 'meal');
      bump(ctx, 'ambHarvestGifts');
      const now = fromMeToday(Game, vid);
      if (!r || now <= got) { bump(ctx, 'ambHarvestGiftNoCredit'); break; }
      got = now;
    }
    if (got >= HARVEST_MIN) fed++;
  }
  bump(ctx, 'ambHarvestPeopleFed', fed);
  bump(ctx, 'ambHarvestPeopleShort', nb.present.length - fed);
  if (short) bump(ctx, 'ambHarvestOutOfFood');
  if (fed === nb.present.length && !nb.away && nb.present.length) bump(ctx, 'ambHarvestAllFedDays');
  const streak = (((V(Game).godpathHarvestFeed || {})[Game.villagerId]) || {}).streak || 0;
  if (streak > (ctx.ambHarvestBestStreak | 0)) ctx.ambHarvestBestStreak = streak;
}
function harvestForage(Game, ctx) {
  if (!C.forageTripSeedFirst || Game.dayPart >= 2 || hpFrac(Game) < 0.6 || kcalFrac(Game) < 0.3) return;
  const nb = harvestNeighbors(Game);
  const want = (nb.present.length + nb.away) * HARVEST_MIN;
  const have = ownKcal(Game).all;
  if (have >= want) return;
  if (!oncePer(ctx, 'harvestforage', day(Game) + ':' + Game.dayPart)) return;
  const before = have;
  C.forageTripSeedFirst(Game, ctx);
  bump(ctx, 'ambHarvestForageTrips');
  const gain = ownKcal(Game).all - before;
  if (gain > 0) bump(ctx, 'ambHarvestForagedKcal', Math.round(gain));
}

// apex_hunt / outmatched_kill: a bigger beast, fresh, met fit.
function deedHunt(Game, ctx, walkAndFight, info) {
  if (!walkAndFight || !has(Game, 'worldMonsters')) return;
  if (hpFrac(Game) < 0.95 || kcalFrac(Game) < 0.5 || Game.dayPart >= 2) return;
  if (!oncePer(ctx, 'deedhunt', day(Game))) return;
  const pmax = has(Game, 'maxHealth') ? Game.maxHealth() : 100;
  const pack = info.ev === 'apex_hunt' && has(Game, 'hasAbility') && Game.hasAbility('pack_hunt');
  // the bigger beasts that walk the map by the time a class is named are
  // wave 3 (260-420 health against a 100-110 bar): measured 2026-11-16, no
  // wave-1/2 beast over the bar was within reach on the hunter's days
  const cap = pmax * (pack ? 4.5 : 3.5);
  const uw = has(Game, 'unlockedWave') ? Game.unlockedWave() : 1;
  const px = Game.map.px, py = Game.map.py, cands = [];
  for (const m of (Game.worldMonsters() || [])) {
    if (!m || !m.id || m.tx == null) continue;
    const md = ((Game.data || {}).monsters || []).find(x => x && x.id === m.id);
    if (!md || (md.wave || 1) > uw) continue;
    const hp = Array.isArray(md.hp) ? md.hp : [+md.hp || 0, +md.hp || 0];
    // the smallest draw over the whole bar is a sure fit; a range that only
    // tops it (the largest draw over, the smallest within 10%) is a fair try:
    // the game compares the actual opening body
    const lo = Math.min.apply(null, hp), hi = Math.max.apply(null, hp);
    if (!(hi > pmax && lo > pmax * 0.9) || hi > cap) continue;
    let t = null; try { t = Game.tileAt(m.tx, m.ty); } catch (e) { t = null; }
    if (t && (t.type === 'haven' || t.isHaven)) continue;
    const dist = Math.abs(m.tx - px) + Math.abs(m.ty - py);
    if (dist > 6) continue;
    cands.push({ m, dist, hp: hi, sure: lo > pmax ? 0 : 1 });
  }
  if (!cands.length) {
    bump(ctx, 'ambDeedHuntNoTarget');
    // what was on the map instead (wave:kind within six nodes), for the card
    for (const m of (Game.worldMonsters() || [])) {
      if (!m || m.tx == null || Math.abs(m.tx - px) + Math.abs(m.ty - py) > 6) continue;
      const md = ((Game.data || {}).monsters || []).find(x => x && x.id === m.id);
      bumpMap(ctx, 'ambDeedHuntNearby', 'w' + ((md && md.wave) || '?') + (md && monHp(md) > pmax ? ':big' : ':small'));
    }
    return;
  }
  cands.sort((a, b) => (a.sure - b.sure) || (a.dist - b.dist) || (a.hp - b.hp));
  const tg = cands[0];
  // alone, unless the pack is the route
  if (!pack && has(Game, 'partyMembers') && has(Game, 'dismissFromParty')) {
    for (const id of (Game.partyMembers() || [])) { const r = Game.dismissFromParty(id); if (r && r.ok) bump(ctx, 'ambDeedHuntDismissed'); }
  }
  ctx._ambNoParty = pack ? 0 : 1;
  bumpMap(ctx, 'ambDeedTry', info.ev);
  bump(ctx, 'ambDeedHuntSorties');
  const r = walkAndFight(Game, ctx, tg.m);
  if (inFight(Game)) {
    ctx._ambDeedFight = Game.tbfight; commitFight(ctx, Game.tbfight, { noOutmatch: true });
    const side = (Game.tbfight.fighters || []).filter(x => x && ['player', 'villager', 'ally'].indexOf(x.kind) >= 0).length;
    bumpMap(ctx, 'ambDeedHuntFights', tg.m.id + (side > 1 ? ':with' + (side - 1) : ':solo'));
  } else bumpMap(ctx, 'ambDeedHuntMiss', String(r && typeof r === 'object' ? 'nofight' : r));
}

// death_refused: is a refusal of the bearer's own ready for this blow?
function refusalReady(Game, f) {
  const s = S(Game);
  if (!has(Game, 'hasAbility') || (Game.state.phoenixLink && Game.state.phoenixLink.bearerIsPlayer !== false)) return false;
  const syn = has(Game, 'hasSynergy') && Game.hasSynergy('refuses_death') ? 2 : 1;
  if (Game.hasAbility('second_wind') && ((s.secondWindDay === s.day) ? (s.secondWindUses || 1) : 0) < syn) return true;
  const week = Math.floor((s.day || 0) / 7);
  if (Game.hasAbility('molt') && ((s.moltWeek === week) ? (s.moltUses || 1) : 0) < syn) return true;
  if (f && Game.hasAbility('ember_heart') && !f._emberUsed) {
    const cost = (has(Game, 'abilityLevel') && Game.abilityLevel('ember_heart') >= 3) ? 450 : 600;
    if ((s.kcal || 0) >= cost) return true;
  }
  return false;
}
// The fight prelude (every player turn): reference's fightVerbs runs after.
function deedFight(Game, ctx) {
  if (!deedsOn()) return false;
  const f = Game.tbfight;
  if (!f || f.over) return false;
  const info = deedInfo(Game);
  if (info && info.ev === 'ward_rescue' && !info.st.complete) return wardPress(Game, ctx, f);
  if (!info || info.ev !== 'death_refused' || info.st.complete) return false;
  if (deedBook(Game, 'death_refused')) {
    // refused: get out, live to the dawn
    if (ctx._ambForceFlee !== f) { ctx._ambForceFlee = f; bump(ctx, 'ambRefusalWithdrawals'); }
    ctx._ambLieLow = day(Game);
    return false;
  }
  if (refusalReady(Game, f)) {
    if (ctx._capLowHpFleeFight !== f) { bump(ctx, 'ambRefusalHeldLine'); bumpMap(ctx, 'ambDeedTry', 'death_refused'); }
    ctx._capLowHpFlee = 0; ctx._capLowHpFleeFight = f; ctx._capNoRaceFlee = f;
    commitFight(ctx, f);
  }
  return false;
}
// ward_rescue (the Undying Ward): early in a fight with an ally beside the
// bearer, link the ally nearest a foe (Aegis Link) so a blow meant for them
// lands on the bearer; capable's plan otherwise links only an ally already
// under 60%. Once a fight, while the bearer stands above half health.
function wardPress(Game, ctx, f) {
  if (ctx._ambWardFight === f || !Game.tbIsPlayerTurn || !Game.tbIsPlayerTurn()) return false;
  const p = has(Game, 'tbFighter') ? Game.tbFighter('p') : null;
  if (!p || p.acted || (p.hp || 0) < (p.maxHp || 100) * 0.5 || (S(Game).kcal || 0) < 700) return false;
  let acts = [];
  try { acts = (Game.activatableAbilities ? Game.activatableAbilities() : []) || []; } catch (e) { acts = []; }
  const a = acts.find(x => x && x.abilityId === 'aegis_link' && x.available && x.combat);
  if (!a) return false;
  const live = x => x && x.alive !== false && !x.fled && (x.hp || 0) > 0;
  const foes = (f.fighters || []).filter(x => live(x) && (x.kind === 'monster' || x.kind === 'hostile'));
  const allies = (f.fighters || []).filter(x => live(x) && (x.kind === 'villager' || x.kind === 'ally'));
  if (!foes.length || !allies.length) return false;
  const d = (x, y) => Math.max(Math.abs(x.mx - y.mx), Math.abs(x.my - y.my));
  const near = x => Math.min.apply(null, foes.map(m => d(m, x)));
  const ally = allies.slice().sort((x, y) => near(x) - near(y))[0];
  ctx._ambWardFight = f;
  bumpMap(ctx, 'ambDeedTry', 'ward_rescue');
  let ok = false;
  try { ok = Game.useAbility(a.abilityId, a.actionId, ally.key); } catch (e) { note(ctx, 'ward link: ' + e.message); }
  bump(ctx, ok ? 'ambWardLinks' : 'ambWardLinkRefused');
  return !!ok && (!Game.tbfight || Game.tbfight.over || !Game.tbIsPlayerTurn());
}
// Upkeep (between fights): stale knobs, lie-low, foraging and the hunts.
function deedUpkeep(Game, ctx, walkAndFight) {
  clearFightKnobs(Game, ctx);
  if (!deedsOn() || busy(Game)) return;
  const info = deedInfo(Game);
  if (!info) { ctx._ambNoParty = 0; return; }
  noteDeedDone(Game, ctx, info);
  if (info.st.complete) { ctx._ambNoParty = 0; return; }
  if (info.ev === 'death_refused' && deedBook(Game, 'death_refused')) {
    if (ctx._ambLieLowCounted !== day(Game)) { ctx._ambLieLowCounted = day(Game); bump(ctx, 'ambRefusalLieLowDays'); }
    ctx._ambLieLow = day(Game);
    return;
  }
  if (ctx._ambLieLow === day(Game)) return;
  if (info.ev === 'harvest_fed') { guard(ctx, 'harvestForage', () => harvestForage(Game, ctx)); return; }
  if (info.ev === 'apex_hunt' || info.ev === 'outmatched_kill') { guard(ctx, 'deedHunt', () => deedHunt(Game, ctx, walkAndFight, info)); return; }
  ctx._ambNoParty = 0;
}
// End-of-day read of the class god's gates (godhood.js godhoodCloseness).
function gateSnapshot(Game, ctx) {
  const info = deedInfo(Game);
  if (!info || !info.god.id) return;
  noteDeedDone(Game, ctx, info);
  let G = null;
  try { G = (globalThis.Scattering || {}).Godhood || null; } catch (e) { G = null; }
  let cl = null;
  try {
    const gh = G && (G.byId ? G.byId(info.god.id) : (G.godhoods ? G.godhoods().find(g => g.id === info.god.id) : null));
    cl = gh && G.godhoodCloseness ? G.godhoodCloseness(S(Game), gh, day(Game)) : null;
  } catch (e) { note(ctx, 'gate read: ' + e.message); cl = null; }
  ctx.ambGate = { day: day(Game), god: info.god.id, deed: info.ev, deedDone: !!info.st.complete,
    kit: cl ? cl.kit + '/' + cl.needKit : null, payoff: cl ? !!cl.coreHit : null, floor: cl ? !!cl.dayOk : null, classOk: cl ? !!cl.classOk : null,
    syn: cl && cl.needSyn != null ? (cl.synCount | 0) + '/' + cl.needSyn : null };
}

// A6b VETERANS: wave 5 waits on two living wave-4 veterans (standing.js
// waveUnlockReady(5).short 'veterans'; ladder.js countLivingVeterans: a
// living villager or the bearer with a wave-4+ kill in waveKillLog). The
// late war stops at "faced"; this goes back for the KILL: once a day, full
// health (95%) and half a stomach, in daylight, walk at most five nodes to the
// weakest wave-4 kind on the map, with the party (anyone's killing blow makes a
// veteran), and fight committed (no turn-one walk-away, 12% low-health flee).
function veterans(Game) {
  try { const r = has(Game, 'waveUnlockReady') ? Game.waveUnlockReady(5) : null; return (r && r.veterans) | 0; } catch (e) { return 0; }
}
function vetHunt(Game, ctx, walkAndFight) {
  if (process.env.AMBITION_VETS === '0' || !walkAndFight || busy(Game) || !has(Game, 'waveUnlockReady') || !has(Game, 'worldMonsters')) return;
  if (ctx._ambLieLow === day(Game)) return;
  const uw = has(Game, 'unlockedWave') ? Game.unlockedWave() : 1;
  if (uw !== 4) return;
  let rd = null;
  try { rd = Game.waveUnlockReady(5); } catch (e) { rd = null; }
  if (!rd || (rd.short || []).indexOf('veterans') < 0) return;
  if (hpFrac(Game) < 0.95 || kcalFrac(Game) < 0.5 || Game.dayPart >= 2) return;
  if (!oncePer(ctx, 'vethunt', day(Game))) return;
  const px = Game.map.px, py = Game.map.py, cands = [];
  for (const m of (Game.worldMonsters() || [])) {
    if (!m || !m.id || m.tx == null) continue;
    const md = ((Game.data || {}).monsters || []).find(x => x && x.id === m.id);
    if (!md || (md.wave || 1) !== 4) continue;
    let t = null; try { t = Game.tileAt(m.tx, m.ty); } catch (e) { t = null; }
    if (t && (t.type === 'haven' || t.isHaven)) continue;
    const dist = Math.abs(m.tx - px) + Math.abs(m.ty - py);
    if (dist > 5) continue;
    cands.push({ m, dist, hp: monHp(md) });
  }
  if (!cands.length) { bump(ctx, 'ambVetNoTarget'); return; }
  cands.sort((a, b) => (a.hp - b.hp) || (a.dist - b.dist));
  const tg = cands[0];
  bump(ctx, 'ambVetHunts');
  ctx._ambVetBefore = veterans(Game);
  const r = walkAndFight(Game, ctx, tg.m);
  if (inFight(Game)) { ctx._ambVetFight = Game.tbfight; commitFight(ctx, Game.tbfight, { w5: true, noOutmatch: true }); bumpMap(ctx, 'ambVetFights', tg.m.id); }
  else bumpMap(ctx, 'ambVetMiss', String(r && typeof r === 'object' ? 'nofight' : r));
}

// ---------- A4 CAPSTONES ----------
function fullMissing(pv) {
  return String((pv && pv.fullShortfall) || '').replace(/^[^:]*:\s*/, '').replace(/\.$/, '').split(';').map(x => x.trim()).filter(Boolean);
}
function capstones(Game, ctx) {
  if (busy(Game) || !has(Game, 'ladderCapstoneReady') || !has(Game, 'ladderDeliverCapstone')) return;
  const pg = has(Game, 'progState') ? Game.progState() : {};
  if (pg.ladderCapstone || pg.tableDone) return;
  // The delivery opens the Table's mercy window (table.js tableActive: no
  // raid or roaming monster kills villagers from delivery to the finale),
  // which the design places "between the delivery and the seat". So the
  // capstone waits until the lesser seat is ready: a delivery on day 15
  // would freeze the world for the rest of the run (measured 2026-11-16).
  let pv0 = null;
  try { pv0 = has(Game, 'tablePreview') ? Game.tablePreview() : null; } catch (e) { pv0 = null; }
  const seatNear = !!(pv0 && pv0.ready);
  const fe = Game.ladderCapstoneReady('feast_embassy') || {};
  // the bundle, bought outright from the pantry
  if (!fe.ready && fe.reason === 'no-bundle-feast' && day(Game) >= 30 && atHaven(Game) && has(Game, 'feastBundleBuyOut')) {
    const reserve = Math.max(6000, rosterN(Game) * 1500);
    if (pantryKcal(Game) >= 8000 + reserve) {
      const r = Game.feastBundleBuyOut() || {};
      bump(ctx, r.ok ? 'ambBundleBought' : 'ambBundleRefused');
    }
  }
  if (!seatNear) { bump(ctx, 'ambCapstoneWaitsForSeat'); return; }
  for (const kind of ['feast_embassy', 'trade_charter']) {
    const rd = Game.ladderCapstoneReady(kind) || {};
    if (!rd.ready) { bumpMap(ctx, 'ambCapstoneWhy', kind + ':' + rd.reason); continue; }
    const r = Game.ladderDeliverCapstone(kind) || {};
    if (r.ok) { bump(ctx, 'ambCapstoneDelivered'); ctx.ambCapstoneKind = kind; ctx.ambCapstoneDay = day(Game); return; }
    bumpMap(ctx, 'ambCapstoneRefused', kind + ':' + r.reason);
  }
  const mt = Game.ladderCapstoneReady('military_tribute') || {};
  if (!mt.ready || (mt.payable | 0) < 2) { bumpMap(ctx, 'ambCapstoneWhy', 'military_tribute:' + (mt.ready ? 'unpayable' : mt.reason)); return; }
  const miss = fullMissing(pv0);
  if (!miss.length || !miss.every(m => /capstone|wave-5/.test(m))) { bump(ctx, 'ambTributeHeld'); return; }
  const r = Game.ladderDeliverCapstone('military_tribute') || {};
  if (r.ok) { bump(ctx, 'ambCapstoneDelivered'); ctx.ambCapstoneKind = 'military_tribute'; ctx.ambCapstoneDay = day(Game); }
  else bumpMap(ctx, 'ambCapstoneRefused', 'military_tribute:' + r.reason);
}

// ---------- A5 PEER BONDS ----------
function peerBonds(Game, ctx) {
  if (ctx.refCourtshipMode === 'peer' || ctx.refCourtshipMode === 'conquest') return;
  if (busy(Game) || !has(Game, 'proposeTrade') || !has(Game, 'knowsVillage') || !has(Game, 'linkWith')) return;
  const st = Game.state, d = day(Game);
  if (d < 20 || st.pendingCounter || st.pendingAccord || st.pendingNational || st.nationalLive || st.globalLive) return;
  if (S(Game).exiled || !atHaven(Game) || pantryKcal(Game) < 6000) return;
  let links = [];
  try { links = (has(Game, 'hierarchyState') ? Game.hierarchyState() : []) || []; } catch (e) { links = []; }
  const active = links.filter(l => l && l.status === 'active');
  if (active.filter(l => l.primary === 'haven').length >= 2) return; // the LEAD road is the one being built
  if (active.filter(l => l.kind === 'trade').length >= 3) return;
  if (!oncePer(ctx, 'peer', d)) return;
  const cool = ctx._ambPeerCool || (ctx._ambPeerCool = {});
  const cands = (st.otherVillages || []).filter(v => v && v.id !== 'haven' && Game.knowsVillage(v, has(Game, 'playerKnowerId') ? Game.playerKnowerId() : undefined)
    && !Game.linkWith(v.id) && (v.opinion || 0) >= 10 && !((cool[v.id] || -99) + 10 > d))
    .sort((a, b) => (b.opinion || 0) - (a.opinion || 0));
  const t = cands[0];
  if (!t) { bump(ctx, 'ambPeerNoTarget'); courtAFire(Game, ctx); return; }
  cool[t.id] = d;
  const r = Game.proposeTrade(t.id);
  bump(ctx, 'ambPeerProposals');
  bumpMap(ctx, 'ambPeerResults', r == null ? 'declined' : (typeof r === 'string' ? r : 'formed'));
}

// A5b COURTSHIP: no village knows Haven well enough for a charter, so walk
// to the nearest known, unlinked one (at most 6 nodes, fit, daylight) once a
// week and sit at its fire (studyVillageCodex: +3 the first time, +2 a visit
// after, a week apart, to 15). The walk home is the base policy's job.
function courtAFire(Game, ctx) {
  if (process.env.AMBITION_COURT === '0' || !has(Game, 'studyVillageCodex') || !C.walkTo) return;
  if (hpFrac(Game) < 0.8 || kcalFrac(Game) < 0.5) return;
  const d = day(Game), last = ctx._ambCourtDay;
  if (last != null && d - last < 7) return;
  const px = Game.map.px, py = Game.map.py, kid = has(Game, 'playerKnowerId') ? Game.playerKnowerId() : undefined;
  const cands = (Game.state.otherVillages || []).filter(v => v && v.id !== 'haven' && v.codex && Number.isFinite(v.x)
    && Game.knowsVillage(v, kid) && !Game.linkWith(v.id) && (v.opinion || 0) > -20 && (v.opinion || 0) < 15)
    .map(v => ({ v, dist: Math.abs(v.x - px) + Math.abs(v.y - py) })).filter(o => o.dist <= 6)
    .sort((a, b) => a.dist - b.dist);
  const t = cands[0] && cands[0].v;
  if (!t) { bump(ctx, 'ambCourtNoTarget'); return; }
  ctx._ambCourtDay = d;
  try { C.walkTo(Game, t.x, t.y); } catch (e) { note(ctx, 'court walk: ' + e.message); return; }
  if (busy(Game) || Math.abs(t.x - Game.map.px) + Math.abs(t.y - Game.map.py) > 2) { bump(ctx, 'ambCourtShort'); return; }
  const before = t.opinion || 0;
  Game.studyVillageCodex(t.id);
  bump(ctx, 'ambCourtVisits');
  if ((t.opinion || 0) > before) bump(ctx, 'ambCourtWarmed');
}

// ---------- A6 THE LATE WAR ----------
function monHp(md) { const h = md && md.hp; return Array.isArray(h) ? Math.min.apply(null, h) : (+h || 0); }
const LATE_BAR = { 4: 3, 5: 2 }; // deedGateReady: 3 kinds of wave 4, 2 of wave 5
function lateWar(Game, ctx, walkAndFight) {
  if (process.env.AMBITION_LATEWAR === '0') return;
  if (ctx._ambLieLow === day(Game)) return; // A3: a refused death waits for its dawn
  if (busy(Game) || !walkAndFight || !has(Game, 'worldMonsters') || !has(Game, 'deedGateReady')) return;
  const pg = has(Game, 'progState') ? Game.progState() : {};
  if (pg.tableDone) return;
  const g = Game.deedGateReady() || {};
  const uw = has(Game, 'unlockedWave') ? Game.unlockedWave() : 1;
  const short = {};
  if (uw >= 4 && (g.w4 | 0) < LATE_BAR[4]) short[4] = 1;
  if (uw >= 5 && (g.w5 | 0) < LATE_BAR[5]) short[5] = 1;
  const escape = !!ctx._ambEscapeHunt;
  if (!short[4] && !short[5] && !escape) return;
  if (hpFrac(Game) < 0.8 || kcalFrac(Game) < 0.5 || Game.dayPart === 3) return;
  if (!oncePer(ctx, 'latewar', day(Game))) return;
  const faced = ((Game.deedState && Game.deedState()) || {}).wavesFaced || {};
  const px = Game.map.px, py = Game.map.py;
  const cands = [];
  for (const m of (Game.worldMonsters() || [])) {
    if (!m || !m.id || m.tx == null) continue;
    const md = ((Game.data || {}).monsters || []).find(x => x && x.id === m.id);
    const w = (md && md.wave) || 1;
    const forBar = short[w] && !faced[m.id];
    const forDeed = escape && w >= 3 && w <= uw && monHp(md) > (has(Game, 'maxHealth') ? Game.maxHealth() : 100);
    if (!forBar && !forDeed) continue;
    let t = null;
    try { t = Game.tileAt(m.tx, m.ty); } catch (e) { t = null; }
    if (t && (t.type === 'haven' || t.isHaven)) continue;
    const dist = Math.abs(m.tx - px) + Math.abs(m.ty - py);
    if (dist > 5) continue;
    cands.push({ m, w, dist });
  }
  if (!cands.length) { bump(ctx, 'ambLateWarNoTarget'); return; }
  cands.sort((a, b) => (a.dist - b.dist) || (a.w - b.w));
  const tg = cands[0];
  bump(ctx, 'ambLateWarSorties');
  const r = walkAndFight(Game, ctx, tg.m);
  if (r === 'noticed' || r === 'ambushed' || (r && r.fighting)) { bumpMap(ctx, 'ambLateWarFights', 'w' + tg.w); }
  else bumpMap(ctx, 'ambLateWarMiss', String(r));
}

// ---------- A7 CONTESTS ----------
// Returns true when it answered the participate/refuse screen.
function enterContest(Game, ctx) {
  const ac = Game.state && Game.state.activeContest;
  if (!ac || ac.phase === 'done' || inFight(Game)) return false;
  if (ac.participant && ac.participant !== 'player') return false;
  const phase = (ac.phases || [])[ac.phaseIdx || 0];
  const chs = (phase && phase.choices) || [];
  const refuseIdx = chs.findIndex(ch => ch && ch.next === 'REFUSE');
  if (refuseIdx < 0) return false;
  const survived = ((Game.deedState && Game.deedState()) || {}).contestsSurvived | 0;
  if (survived >= 3) return false; // the base's own judgment from here
  let risk = 'medium';
  try { const c = (has(Game, 'contestPool') ? Game.contestPool() : []).find(x => x && x.id === ac.contestId); risk = (c && c.risk) || 'medium'; } catch (e) { risk = 'medium'; }
  const hp = hpFrac(Game);
  if (hp < 0.45 || (risk === 'extreme' && hp < 0.7)) { bump(ctx, 'ambContestStoodDown'); return false; }
  const go = chs.findIndex((ch, i) => i !== refuseIdx && ch && !ch.locked);
  if (go < 0) return false;
  Game.contestChoose(go);
  bump(ctx, 'ambContestEntered'); bumpMap(ctx, 'ambContestRisk', risk);
  return true;
}

// ---------- A8 HOLD FOR THE FULL SEAT ----------
const HOLD_LASTDAY = 130, HOLD_STALL = 21;
function holdFull(Game, ctx, pv, missing) {
  if (process.env.AMBITION_HOLD === '0') return false;
  if (!pv || pv.fullReady || pv.key || !missing.length) return false;
  const d = day(Game);
  const sig = missing.join(';');
  if (ctx._ambMissSig !== sig) { ctx._ambMissSig = sig; ctx._ambMissDay = d; bump(ctx, 'ambHoldProgress'); }
  let why = null;
  if (d >= HOLD_LASTDAY) why = 'late';
  else if ((pv.overtime | 0) >= 3) why = 'overtime';
  else if ((pv.losses | 0) >= 3) why = 'losses';
  else if (rosterN(Game) < 6) why = 'roster';
  else if (hpFrac(Game) < 0.4) why = 'hurt';
  else if (d - (ctx._ambMissDay || d) > HOLD_STALL) why = 'stalled';
  if (why) { bumpMap(ctx, 'ambHoldReleased', why); return false; }
  bump(ctx, 'ambHoldDays'); if (ctx.ambHoldFirstDay == null) ctx.ambHoldFirstDay = d;
  ctx.ambHoldMissing = missing.map(m => m.replace(/different |monsters |the full seat asks for /g, '')).slice(0, 6);
  return true;
}

function ambitionSummary(ctx) {
  const out = {};
  for (const [k, v] of Object.entries(ctx || {})) if (k.indexOf('amb') === 0 && (typeof v === 'number' || typeof v === 'string' || (v && typeof v === 'object'))) out[k] = v;
  // the base's Table-road counters these rules steer (capable tableRoad)
  for (const k of ['capFullSeatHolds', 'capPriceWaits', 'capGreedyWaits', 'capGreedyMaxTier', 'capSeatDay', 'capSeatKind', 'capCapstoneDelivered']) if (ctx && ctx[k] != null) out[k] = ctx[k];
  return out;
}

module.exports = { godIntent, courtFree, courtGift, draftForPath, workTheDeed, harvestFeed, deedUpkeep, deedFight, gateSnapshot, vetHunt, refusalReady, capstones, peerBonds, courtAFire, lateWar, enterContest, holdFull, ambitionSummary, choosePath, priorityFor, fullMissing, guard };
