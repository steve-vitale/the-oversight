// policies/capable.js — the CAPABLE bot (Steve 2026-10-14: "Build a bot").
//
// A sim player that actually uses the game, so sims can measure builds.
// The 2026-10-14 simulator audit (evidence/2026-10-14/simulator-audit.md §2)
// found every policy plays about a third of the game: no real fleeing, no
// ability use, no held conversations, option 0 everywhere, the Table never
// answered. This policy closes those gaps WITHOUT forking competent: it
// composes leadfeast (competent + LEAD-road courtship + the r13 feast layer)
// and adds its own layers on top.
//
// Base: feastscale.leadfeast, called with two existing opt-in gates forced
// on for the duration of each call (withEnv — set, call, restore; never
// leaks to other policies in the same process):
//   COMPETENT_DIRECTIONAL_FLEE=1  recover-and-return after a flee; competent's
//                                 own flee() picks the havenward exit
//   FEASTSCALE_R13=1              tribute/tend count as feast contribution, so
//                                 feasts fire on the courtship road
//
// Layers, in priority order (Steve's brief):
//   1. REAL FLEEING — when outmatched or losing, walk (movement-clamped) to the
//      havenward edge chosen by competent.chooseFleeDir and push THROUGH it
//      (tbBarrierExit). Committed: once fleeing, keep fleeing until out.
//      Holds at the haven node and in sealed fights (the engine says no exit).
//   2. ABILITIES IN COMBAT — every held combat action from abilities.json is
//      scored each turn (control early, payoffs when they land, loaders only
//      with a target in reach and nothing already loaded), fired through
//      Game.useAbility. Never below the hunger gate (kcal < 500 refuses all
//      abilities — foodPower.js), never twice when a per-fight precheck or
//      our own per-fight cap says no. Signature-monster counter verbs
//      (sigW3a/b/c, sigW4, sigW5) are read from their own button builders
//      (the same HTML the phone renders) and pressed by a priority table.
//   3. CHOICES BY SCORING — ability offers (synergy legs held > path
//      consistency > combat value), contest phases (reward vs harm, harm
//      weighted up when hurt or deep in the waves), Table seat (taken at
//      day >= 90 via tableTakeSeat when tablePreview().ready), Table paths
//      (earned strength + branch fit), Table beats (branch-fit words, never
//      the trial by combat), relic enhancements, relay scenes.
//   4. HELD CONVERSATIONS — competent.holdConversation, target by need:
//      pending want first, then grief/fear, then lowest trust.
//   5. CLIMB THE SCALE + FOOD DEEDS — inherited from leadfeast (courtship,
//      tend, feast with tribute counted, channelDevotion, feastFightRoad).
//      Plus the relay office: appoint steady hands when the network goes
//      live (or take it yourself when the pantry is deep), then commune and
//      answer the System's scenes.
//
// Randomness: global.__policyRandom only (seeded per run by the harness);
// a local seeded fallback when run outside the harness. Never Math.random.
//
// What it measures: the game as a capable player plays it — death rates
// with real fleeing, ability/build effects, Table reach and path spread.
// Counters on ctx (cap*) are listed in capableSummary().
'use strict';
// r194 COMPETENT_PIN: the endgame (l) A/B pins the frozen r127 policy.
// Default (env unset) is the live competent.js — byte-identical behavior.
const C = require(process.env.COMPETENT_PIN === 'r127' ? './competent-r127' : './competent');
const AMMO = require('./ammo-stock');
const FR = require('./freezing-read');
const FA = require('./fuel-ahead');
const {conversationDiagnostics}=require('./conversation-pages');
const { leadfeast } = require('./feastscale');
const { harmScore } = require('./risk-aware');
const CT = require('./commons-talk');
const SC = require('./scatter-seek');
const { answerDepth } = require('./depth-choice');
const VN = require('./vile-need');

const BASE = leadfeast;
const ENV = { COMPETENT_DIRECTIONAL_FLEE: '1', FEASTSCALE_R13: '1', COMPETENT_ROUTE_AROUND: '1' };

// ---------- plumbing ----------
let _fallbackSeed = 0x9e3779b9;
function rnd() {
  if (typeof global.__policyRandom === 'function') return global.__policyRandom();
  // deterministic fallback (mulberry32) — never Math.random
  _fallbackSeed = (_fallbackSeed + 0x6D2B79F5) >>> 0;
  let t = _fallbackSeed;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
function withEnv(fn) {
  const prev = {};
  for (const k of Object.keys(ENV)) { prev[k] = process.env[k]; process.env[k] = ENV[k]; }
  try { return fn(); }
  finally {
    for (const k of Object.keys(ENV)) {
      if (prev[k] === undefined) delete process.env[k]; else process.env[k] = prev[k];
    }
  }
}
function bump(ctx, k, n) { ctx[k] = (ctx[k] || 0) + (n == null ? 1 : n); }
function bumpMap(ctx, k, key) { const m = ctx[k] || (ctx[k] = {}); m[key] = (m[key] || 0) + 1; }
function note(ctx, msg) {
  // policy-side errors are surfaced, not swallowed: bounded list on ctx
  try { const a = ctx.capErrors || (ctx.capErrors = []); if (a.length < 40) a.push(String(msg).slice(0, 160)); } catch (e) { /* ctx itself unusable */ }
}
function day(Game) { try { return (Game.state.scholar || {}).day || 0; } catch (e) { return 0; } }
function hpFrac(Game) {
  try { const s = Game.state.scholar || {}; return (s.health || 0) / Math.max(1, (Game.maxHealth ? Game.maxHealth() : s.maxHealth) || 100); } catch (e) { return 1; }
}
function pantryKcal(Game) {
  try { return ((Game.state.village || {}).pantry || []).reduce((t, i) => t + (i.kcalEach || 0) * (i.units || 1), 0); } catch (e) { return 0; }
}
function cheb(a, b) { return Math.max(Math.abs((a.mx || 0) - (b.mx || 0)), Math.abs((a.my || 0) - (b.my || 0))); }

function endTurn(Game) {
  try {
    if (!Game.tbfight || Game.tbfight.over || !Game.tbIsPlayerTurn()) return;
    const q = Game.tbFighter('p');
    if (!q) return;
    q.moveLeft = 0; q.acted = true;
    Game.tbAfterPlayerAction();
  } catch (e) { /* fight ended under us */ }
}
function turnSpent(Game, p) {
  try {
    if (!Game.tbfight || Game.tbfight.over) return true;
    if (!Game.tbIsPlayerTurn()) return true;
    const q = Game.tbFighter('p');
    return !q || q !== p || !!q.acted;
  } catch (e) { return true; }
}

// stepToward: walk as far toward (tx,ty) as THIS turn's movement allows,
// pricing terrain the way tbPlayerMove does (it refuses paths it can't pay
// for — the "Too far" no-op that froze fights). Returns true if we moved.
function stepToward(Game, p, tx, ty) {
  try {
    if (p.mx === tx && p.my === ty) return false;
    const path = Game.findPath(p.mx, p.my, tx, ty);
    if (!path || !path.length) return false;
    const budget = p.moveLeft || 0;
    let cost = 0, idx = -1;
    for (let i = 0; i < path.length; i++) {
      let c = 1;
      try { c = Game.tbTerrainCost ? Game.tbTerrainCost(path[i][0], path[i][1]) : 1; } catch (e) { c = 1; }
      if (cost + c > budget) break;
      cost += c; idx = i;
    }
    if (idx < 0) return false;
    const bx = p.mx, by = p.my;
    Game.tbPlayerMove(path[idx][0], path[idx][1]);
    const q = Game.tbFighter('p');
    return !!(q && (q.mx !== bx || q.my !== by));
  } catch (e) { return false; }
}

// ---------- per-fight state ----------
function fightState(Game, ctx, f) {
  if (!ctx._cap || ctx._cap.f !== f) {
    ctx._cap = { f, turn: 0, used: {}, refused: {}, sig: {}, fleeing: false, hpHist: [], escapeTried: false, feastCommit: !!ctx._capFeastCommit };
    ctx._capFeastCommit = false;
    bump(ctx, 'capFights');
  }
  return ctx._cap;
}
function liveMons(f) {
  return (f.fighters || []).filter(x => x && (x.kind === 'monster' || x.kind === 'hostile') && x.alive !== false && (x.hp || 0) > 0 && !x.fled);
}
function monWave(Game, m) {
  try {
    const md = m.mdef || ((Game.data || {}).monsters || []).find(d => d.id === m.monsterId);
    return (md && md.wave) || 1;
  } catch (e) { return 1; }
}

// ---------- 1. REAL FLEEING ----------
// _roadHold: endgame-reach.js's bearer chooses to stand with a coalition. Their
// choice alone: f.noFlee would seal the fight for every friend as well.
function fleeSealed(Game, f) {
  try { return !!((Game.state || {}).arenaContest || f.noFlee || f._roadHold); } catch (e) { return true; }
}
// Decide whether to disengage this turn. Mirrors competent's walk-away
// triggers (outmatched at the start, < 35% HP) and adds a losing-race read
// (two turns of incoming damage would drop us). Commits once triggered.
function shouldFlee(Game, ctx, st, f, p, mons) {
  if (fleeSealed(Game, f)) return false;
  if (st.fleeing) return true;
  // The fight-averse probe arm (ctx.arm, goals-probe.js): leave every fight
  // that can be left. playloop.js plays the arm and fights through here in
  // the classic view; capable does not list it (its own fight starts are
  // not averse).
  if (ctx.arm === 'fightaverse') { st.why = 'fightaverse'; return true; }
  // DEED KNOBS (2026-11-16, ambition.js A3/A6): a layered policy may force a
  // withdrawal from this fight (ctx._ambForceFlee === f), skip the turn-1
  // outmatched read (ctx._capNoOutmatchFlee === f), replace the low-HP
  // floor (ctx._capLowHpFlee, a fraction) and skip the losing-race read
  // (ctx._capNoRaceFlee === f). Unset (every capable run), nothing changes.
  if (ctx._ambForceFlee && ctx._ambForceFlee === f) { st.why = 'deed'; return true; }
  const pmax = p.maxHp || 100;
  const hp = (p.hp || 0) / Math.max(1, pmax);
  // FEAST COMMIT (deed hunt): a fight picked to spend the feast buff holds
  // until a blow lands (feastSurgeUsed) — unless HP drops under half.
  if (st.feastCommit && feastPending(Game) && hp >= 0.5) return false;
  if (st.turn === 1) {
    let totalMhp = 0, maxWave = 1;
    for (const m of mons) { totalMhp += m.maxHp || m.hp || 0; maxWave = Math.max(maxWave, monWave(Game, m)); }
    const huntCommitted = !!(ctx._huntCommit && maxWave === 3 && hp >= 0.5);
    if (!huntCommitted && !(ctx._capNoOutmatchFlee && ctx._capNoOutmatchFlee === f) && (totalMhp > 2.5 * pmax || (maxWave >= 2 && hp < 0.7) || hp < 0.5) && !homeMeetsIt(Game, ctx, st, f)) { st.why = 'outmatched'; return true; }
  }
  const lowFloor = (ctx._capLowHpFlee != null && ctx._capLowHpFleeFight === f) ? ctx._capLowHpFlee : (ctx._huntCommit ? 0.12 : 0.35);
  if (hp < lowFloor) { st.why = 'low-hp'; return true; }
  // one blow (lead 2026-12-17 (C), w7's death anatomy: capable bearers took
  // 41-49 a blow with a clear way out and stood until the third). The hardest
  // blow the log has shown this fight ("... hits you for N."), landing once
  // more, would put a player under the line they run at anyway (lowFloor):
  // they go now, while the edge is still walkable. CAP_NOBLOWREAD=1 is the
  // A/B arm.
  if (process.env.CAP_NOBLOWREAD !== '1' && (st.maxBlow || 0) > 0 && !(ctx._capNoRaceFlee && ctx._capNoRaceFlee === f)) {
    const left = mons.reduce((t, m) => t + (m.hp || 0), 0);
    if ((p.hp || 0) - st.maxBlow < lowFloor * pmax && left > 25) { st.why = 'one-blow'; return true; }
  }
  // losing race: average incoming over the last two turns, doubled, >= HP left
  const h = st.hpHist;
  if (h.length >= 3 && !(ctx._capNoRaceFlee && ctx._capNoRaceFlee === f)) {
    const taken = Math.max(0, h[h.length - 3] - h[h.length - 1]) / 2;
    const remaining = mons.reduce((t, m) => t + (m.hp || 0), 0);
    if (taken > 0 && taken * 2 >= (p.hp || 0) && remaining > 25) { st.why = 'losing-race'; return true; }
  }
  return false;
}
// The way out from the Haven tile itself (lead 2026-12-17, w7's death
// anatomy: a player can run from a Haven raid, tbBarrierExit, and w7 is
// giving it consequences, so the bot judges stay or run at Haven as it does
// anywhere). competent.chooseFleeDir holds at Haven; this is its pick
// without that hold: the best-scored side that is not into danger.
// CAP_HAVEN_HOLD=1 keeps the old hold for an A/B.
function havenFleeDir(Game) {
  if (process.env.CAP_HAVEN_HOLD === '1') return null;
  const H = C.DIR_FLEE_HAVEN || {};
  if (Game.map.px !== H.x || Game.map.py !== H.y) return null;
  const cands = [];
  for (const dd of [[-1, 0], [1, 0], [0, -1], [0, 1]]) { const s = C.fleeDirScore(Game, Game.map.px, Game.map.py, dd[0], dd[1]); if (s) cands.push(s); }
  const pool = cands.filter(c => !c.danger);
  pool.sort((a, b) => (b.score - a.score) || (a.dx - b.dx) || (a.dy - b.dy));
  return pool[0] || null;
}
// Out of a shown line (lead 2026-12-17, w7's death anatomy: the Highbeam
// Deer's two-turn "MOVE" windup was stood through for 73-102 in one hit, and
// a raised stranger beam drew a "can't reach" swing). The grid marks the
// cells a winding-up blow or a raised beam will cross; a player standing in
// them steps off, whatever they know about the beast. Only telegraphs drawn
// for the player (seen) with cells; the nearest free tile outside every
// marked cell (competent's beastDodgeMove), then the turn ends so the
// approach does not walk back in. CAP_NODODGE=1 is the A/B arm.
function dodgeShownLine(Game, ctx, f, p, mons) {
  if (process.env.CAP_NODODGE === '1') return false;
  const marked = new Set();
  for (const m of mons) {
    const t = m.telegraph;
    if (!t || t.seen === false || !Array.isArray(t.cells)) continue;
    for (const c of t.cells) if (c) marked.add(c.cx + ',' + c.cy);
  }
  if (!marked.has(p.mx + ',' + p.my) || (p.moveLeft || 0) <= 0) return false;
  let r = 'none';
  try { r = C.beastDodgeMove(Game, f, p, p.mx, p.my, marked); } catch (e) { note(ctx, 'dodge: ' + e.message); }
  bump(ctx, 'capDodge_' + r);
  if (r !== 'moved') return false;
  if (Game.tbfight && !Game.tbfight.over && Game.tbIsPlayerTurn()) endTurn(Game);
  return true;
}
// The blows the HP bar has shown, all into st.maxBlow (lead 2026-12-18: sims
// silence the narration, so a bot that read "X hits you for N." from the
// log played one way in the browser and another in sims; the bar shows in
// both). Three drops: before the first turn (readBlows: the bar outside
// the fight, which forgetBlows keeps each part between fights, against the
// bar at the first turn: an ambush, a first strike on you), over our own
// turn (recordTurnEnd) and between turns (capableFight).
function readBlows(Game, ctx, st) {
  if (st.outRead) return st.maxBlow || 0;
  st.outRead = true;
  const p = Game.tbFighter && Game.tbFighter('p');
  const out = ctx._capHpOut;
  if (p && out != null && out - (p.hp || 0) > (st.maxBlow || 0)) st.maxBlow = out - (p.hp || 0);
  return st.maxBlow || 0;
}
// The drop over our own turn; it also starts the next between-turns read.
function recordTurnEnd(Game, ctx, f0, hp0) {
  const st = ctx._cap;
  if (!st || !f0 || st.f !== f0 || hp0 == null) return;
  const p1 = Game.tbFighter && Game.tbFighter('p');
  // The last bar seen is where the next fight starts from, if one opens
  // before the next part (a second ambush on the same walk).
  ctx._capHpOut = p1 && !f0.over ? (p1.hp || 0) : (Game.state.scholar || {}).health;
  if (!p1 || f0.over) { st.hpEnd = null; return; }
  const hp1 = p1.hp || 0;
  if (hp0 - hp1 > (st.maxBlow || 0)) st.maxBlow = hp0 - hp1;
  st.hpEnd = hp1;
}
// Between fights: the bar a fight starts from.
function forgetBlows(Game, ctx) {
  ctx._capHpOut = (Game.state.scholar || {}).health;
}
// The people at home meet what you leave (lead 2026-12-18; w7 4f2027f77:
// a fight at or beside Haven can be left, and the monster goes on to the
// door, where the first fit villager at home meets it in a real fight).
// The Run button says so (Game.havenLeaveNote). A player who reads it does
// not hand a fresh monster to the people at home on a first look (the
// turn-1 outmatched read); they fight it down and go when staying would
// cost their own life (under the floor, one more of the biggest blow seen,
// a losing race), since their death leaves it at the door just the same.
// Where nothing follows to the door (the note is empty), Haven is judged as
// anywhere. CAP_HAVEN_ANYWHERE=1 is the A/B arm.
function homeMeetsIt(Game, ctx, st, f) {
  if (process.env.CAP_HAVEN_ANYWHERE === '1') return false;
  let told = '';
  try { told = Game.havenLeaveNote ? Game.havenLeaveNote(f) : ''; } catch (e) { note(ctx, 'havenLeaveNote: ' + e.message); }
  if (!told) return false;
  if (!st.homeHeld) { st.homeHeld = true; bump(ctx, 'capHavenStayForHome'); }
  return true;
}
// What the bearer could tell of a take here, in kcal: the place's own lore
// (placeLore.js placeGains), the accounts the bearer filed today. A take
// files its kcal only when the food is something they can read ("(About N
// kcal.)"); an unknown plant files handfuls, fish their weight. Read from
// state, not the narration (sims silence it; lead 2026-12-18), so the
// browser and sims read alike.
function kcalFiled(gains, day) {
  return (gains || []).filter(a => a && a.who === 'you' && a.day === day).reduce((t, a) => t + (a.kcal || 0), 0);
}
function heldKcalRead(Game) {
  if (!Game.placeGains) return 0;
  return kcalFiled(Game.placeGains(Game.map.px, Game.map.py), (Game.state.scholar || {}).day || 0);
}
// One flee turn. Returns true when the turn is consumed.
function realFlee(Game, ctx, st, f, p) {
  let dir = null;
  try { dir = C.chooseFleeDir(Game, Game.map.px, Game.map.py); } catch (e) { note(ctx, 'chooseFleeDir: ' + e.message); }
  if (!dir) { try { dir = havenFleeDir(Game); } catch (e) { note(ctx, 'havenFleeDir: ' + e.message); } if (dir) bump(ctx, 'capFleeFromHaven'); }
  if (!dir) { bump(ctx, 'capFleeHeld'); st.fleeing = false; return false; } // no side out: hold ground
  if (!st.fleeing) { st.fleeing = true; bump(ctx, 'capFleeDecisions'); bumpMap(ctx, 'capFleeWhy', st.why || '?'); }
  let gmax = 8;
  try { gmax = Game.tbGridMax ? Game.tbGridMax() : 8; } catch (e) { gmax = 8; } // titan fights are 12x12
  let tx = dir.dx < 0 ? 0 : dir.dx > 0 ? gmax : p.mx;
  let ty = dir.dy < 0 ? 0 : dir.dy > 0 ? gmax : p.my;
  // BLOCKED EDGE TILE (2026-10-14, seed 1234 day 9): the straight-line edge
  // tile can be a tree. findPath then fails every turn, the bot never reaches
  // the edge, and a betrayer who won't close (a "stalling" human hostile)
  // leaves the fight live forever — a lost game day per loop-day. Head for
  // the nearest REACHABLE tile on the chosen edge instead.
  try {
    const direct = Game.findPath(p.mx, p.my, tx, ty);
    if (!(p.mx === tx && p.my === ty) && (!direct || !direct.length)) {
      const cands = [];
      for (let i = 0; i <= gmax; i++) {
        if (dir.dx) cands.push([dir.dx < 0 ? 0 : gmax, i]);
        if (dir.dy) cands.push([i, dir.dy < 0 ? 0 : gmax]);
      }
      let best = null;
      for (const [cx, cy] of cands) {
        const pth = Game.findPath(p.mx, p.my, cx, cy);
        if (pth && pth.length && (!best || pth.length < best.n)) best = { x: cx, y: cy, n: pth.length };
      }
      if (best) { tx = best.x; ty = best.y; }
    }
  } catch (e) { note(ctx, 'flee edge pick: ' + e.message); }
  const onEdge = () => { const q = Game.tbFighter('p'); return q && ((dir.dx < 0 && q.mx === 0) || (dir.dx > 0 && q.mx === gmax) || (dir.dy < 0 && q.my === 0) || (dir.dy > 0 && q.my === gmax)); };
  if (!onEdge()) { if (stepToward(Game, p, tx, ty)) bump(ctx, 'capFleeSteps'); }
  if (!Game.tbfight || Game.tbfight.over) { bump(ctx, 'capFleeExits'); st.fleeing = false; return true; } // a door, mid-walk
  if (onEdge() && Game.tbIsPlayerTurn()) {
    const bx = Game.map.px, by = Game.map.py;
    try { Game.tbBarrierExit(dir.dx, dir.dy); } catch (e) { note(ctx, 'tbBarrierExit: ' + e.message); }
    bump(ctx, 'capFleePushes');
    const ended = !Game.tbfight || Game.tbfight.over || Game.tbfight !== f;
    const moved = Game.map.px !== bx || Game.map.py !== by;
    if (ended) {
      bump(ctx, 'capFleeExits');
      if (moved) bump(ctx, 'capFleeNodeExits');
      st.fleeing = false;
    } else if (moved) bump(ctx, 'capFleeChased'); // crossed, chase continues — keep running
    if (moved || ended) { try { C.markRecover(Game, ctx); } catch (e) { note(ctx, 'markRecover: ' + e.message); } }
  }
  endTurn(Game);
  return true;
}

// ---------- 1c. THE WARNINGS A PLAYER HEEDS ----------
// Lead 2026-12-17, w7's death anatomy (evidence/2026-12-17/fights-monsters-w7):
// 6 of 17 capable deaths were bearers starving or dehydrating with nothing in
// the pack while Haven's pantry held 14k-153k kcal; "reserves critical",
// "STARVING" and "DEHYDRATED" had shown for days. The bars a player reads:
// food at or under a quarter of the stomach (HEED_KCAL), or water under
// HEED_HYD. With nothing in the pack that answers it, eat what is carried,
// else turn for home (the walk home that honours blockages), and at Haven
// step inside and eat and drink from the stores (competent's doorstep
// step). Fed at Haven and about to go out, carry a day's food from the
// pantry (CARRY_KCAL): cooked or kept food first, never raw meat or human
// meat. CAP_NOHEED=1 is the A/B arm.
const HEED_KCAL = 0.25, HEED_HYD = 30, CARRY_KCAL = 1500;
function packKcalOf(Game) {
  return ((Game.state.scholar || {}).inventory || []).filter(i => i && (i.kcalEach || 0) > 0 && (i.units || 0) > 0 && i.edible !== false && !i.bonded)
    .reduce((t, i) => t + i.kcalEach * i.units, 0);
}
function warned(Game) {
  const s = Game.state.scholar || {}, cap = (Game.kcalCap && Game.kcalCap()) || 2000;
  return { hungry: (s.kcal || 0) <= cap * HEED_KCAL, thirsty: (s.hydration || 0) < HEED_HYD };
}
// Home is the haven tile itself (w12 2026-12-27). Game.playerAtHaven() is
// the narration gate, true within a step of Haven; one step off, Enter and
// Fill Water both refuse ("No water here"), and the bearer sat at Water 0
// for days beside a full cistern (capable 77311, 77316, 77302 on the water
// re-measure). A player sees they are a step off and takes the step.
// CAP_HOMENEAR=1 is the old bot.
function onHavenTile(Game) {
  if (process.env.CAP_HOMENEAR === '1') return Game.playerAtHaven();
  const v = Game.state.village || {};
  if (!Game.map) return Game.playerAtHaven();
  return Game.map.px === (v.px != null ? v.px : 4) && Game.map.py === (v.py != null ? v.py : 4);
}
function stepOnHaven(Game, ctx) {
  if (onHavenTile(Game) || !Game.playerAtHaven()) return false;
  const v = Game.state.village || {};
  try { Game.travelTo(v.px != null ? v.px : 4, v.py != null ? v.py : 4); } catch (e) { note(ctx, 'step on haven: ' + e.message); }
  const ok = onHavenTile(Game);
  bump(ctx, ok ? 'capStepOnHaven' : 'capStepOnHavenRefused');
  return ok;
}
// Room for a bottle (w12 2026-12-27): Fill Water refuses a full pack and
// says so ("Drink some or drop weight before filling"); the bearer pressed
// it every part at Water 0 inside the hall (capable 77312: 19.3 of 20 kg,
// five stripped hides). Make room as the line says: drink what is carried;
// then the pack's materials go into the hall's stash, heaviest first; then
// the heaviest thing that is not food, a weapon, armour, a tool, medicine or
// bonded is left. CAP_NOROOM=1 is the old bot.
function roomForWater(Game, ctx) {
  if (process.env.CAP_NOROOM === '1' || !Game.canCarry || Game.canCarry(1)) return true;
  const s = Game.state.scholar || {};
  bump(ctx, 'capRoomNeed');
  for (let i = 0; i < 6 && !Game.canCarry(1) && (s.water || []).length; i++) {
    const n0 = s.water.length;
    try { Game.doAction('drink'); } catch (e) { note(ctx, 'room drink: ' + e.message); }
    if ((s.water || []).length >= n0) break;
    bump(ctx, 'capRoomDrank');
  }
  if (!Game.canCarry(1) && Game.donateMaterial) {
    const by = {};
    for (const it of (s.inventory || [])) {
      if (!it || !it.material || it.bonded) continue;
      const x = by[it.material] || (by[it.material] = { mat: it.material, units: 0, w: 0 });
      x.units += it.units || 1; x.w += (it.kg || 0.1) * (it.units || 1);
    }
    for (const x of Object.values(by).sort((a, b) => b.w - a.w)) {
      if (Game.canCarry(1)) break;
      const k0 = Game.packWeight();
      try { Game.donateMaterial(x.mat, x.units); } catch (e) { note(ctx, 'room stash: ' + e.message); }
      if (Game.packWeight() < k0) bump(ctx, 'capRoomStashed');
    }
  }
  for (let i = 0; i < 6 && !Game.canCarry(1); i++) {
    const inv = s.inventory || [];
    let best = -1, bw = 0;
    inv.forEach((it, idx) => {
      if (!it || it.bonded || it.material || (it.kcalEach || 0) > 0 || it.edible) return;
      try { if ((Game.isWeapon && Game.isWeapon(it)) || (Game.isStashableArmor && Game.isStashableArmor(it)) || (Game.isStashableTool && Game.isStashableTool(it)) || (Game.isMedicine && Game.isMedicine(it)) || (Game.isKeepsake && Game.isKeepsake(it))) return; } catch (e) { note(ctx, 'room kind: ' + e.message); return; }
      const w = (it.kg || 0.1) * (it.units == null ? 1 : it.units);
      if (w > bw) { bw = w; best = idx; }
    });
    if (best < 0) break;
    const n0 = inv.length;
    try { Game.dropItem(best); } catch (e) { note(ctx, 'room drop: ' + e.message); }
    if ((s.inventory || []).length >= n0) break;
    bump(ctx, 'capRoomDropped');
  }
  const ok = Game.canCarry(1);
  if (!ok) bump(ctx, 'capRoomNone');
  return ok;
}
function heedWarnings(Game, ctx) {
  if (process.env.CAP_NOHEED === '1' || Game.over || (Game.tbfight && !Game.tbfight.over)) return null;
  let w = warned(Game);
  if (!w.hungry && !w.thirsty) return null;
  bump(ctx, 'capWarned');
  stepOnHaven(Game, ctx);
  if (!onHavenTile(Game)) {
    if (w.hungry && packKcalOf(Game) > 0) { try { C.competentEat(Game); } catch (e) { note(ctx, 'heed eat: ' + e.message); } }
    w = warned(Game);
    const s = Game.state.scholar || {};
    if (!(w.hungry || (w.thirsty && !(s.water || []).length))) return 'ate';
    bump(ctx, 'capHeedHome');
    // Thirsty and dry, this is competent's own thirst-home walk (it now
    // runs here, before competent's daily reaches it): count it the same.
    if (w.thirsty && !(s.water || []).length) bump(ctx, 'thirstHome');
    try { C.thirstWalkHome(Game, ctx); } catch (e) { note(ctx, 'heed home: ' + e.message); }
    if (Game.tbfight && !Game.tbfight.over) return 'fight';
    if (!onHavenTile(Game)) { try { heedClearHome(Game, ctx); } catch (e) { note(ctx, 'heed clear: ' + e.message); } }
    if (Game.tbfight && !Game.tbfight.over) return 'fight';
    stepOnHaven(Game, ctx);
    if (!onHavenTile(Game)) { bump(ctx, 'capHeedHomeBlocked'); return 'blocked'; }
  }
  const s = Game.state.scholar || {}, k0 = s.kcal || 0, h0 = s.hydration || 0, warnedThirst = w.thirsty;
  // Outside the hall: competent's doorstep step (in, eat, drink). Inside
  // already: the same meal and drink (the doorstep step skips the inside).
  if (!s.insideHaven && !s.insideTent) { try { C.doorstepStep(Game, ctx); } catch (e) { note(ctx, 'heed doorstep: ' + e.message); } }
  w = warned(Game);
  if (w.hungry) { try { C.competentEat(Game); } catch (e) { note(ctx, 'heed eat: ' + e.message); } }
  if (w.thirsty) {
    // The well, as competent's drinkSafe drinks it: fill, boil, drink.
    try { if ((s.water || []).length < 3 && roomForWater(Game, ctx)) Game.fillWater(); } catch (e) { note(ctx, 'heed fill: ' + e.message); }
    try { if ((s.water || []).length) { if (C.canBoilHere(Game)) Game.boilWater(); else bump(ctx, 'capHeedNoFire'); Game.doAction('drink'); } } catch (e) { note(ctx, 'heed drink: ' + e.message); }
  }
  if (warnedThirst && (s.water || []).length < FETCH_LOW) fetchAndBoil(Game, ctx);
  const s1 = Game.state.scholar || {};
  if ((s1.kcal || 0) > k0) bump(ctx, 'capHeedAte');
  if ((s1.hydration || 0) > h0) bump(ctx, 'capHeedDrank');
  return 'home';
}
// The well dry at home (w7's depth audit, w6 2026-12-18): the hearth boils
// the cistern's creek water at 6 L a log, and when the woodpile is empty (a
// muster closes the woodlot: nobody cuts while the monster is within the
// yard's reach) the clean side runs dry with creek water still held. Fill
// Water says "The cistern is dry. Haul from a creek (risky water)", and the
// capable bearer sat at Haven at 0 hydration for 20 days a run with an empty
// pack. A player hauls it: travel to the nearest creek, pond or wetland the
// map shows within reach (travelTargets), fill FETCH_BOTTLES, walk home, and
// boil them at the hearth (Boil, the fire's own action), then drink (two
// at most, to FETCH_DRINK_TO; the night takes about 60). Only with the well
// dry, warned thirsty and under FETCH_LOW bottles left after the warned
// drink (one bottle is gone by the next morning). CAP_NOFETCH=1 is the A/B
// arm.
const FETCH_BOTTLES = 4, FETCH_LOW = 2, FETCH_DRINK_TO = 90, FETCH_TRIES = 3, WATER_TILES = { creek: 1, pond: 1, wetland: 1 };
function fetchAndBoil(Game, ctx) {
  if (process.env.CAP_NOFETCH === '1' || Game.over || (Game.tbfight && !Game.tbfight.over)) return false;
  const v = Game.state.village || {}, s = Game.state.scholar || {};
  if (((v.water || {}).clean || 0) >= 1) return false;
  const near = (Game.travelTargets() || []).filter(tt => {
    if (tt.unknown) return false;
    const t = Game.tileAt(tt.x, tt.y);
    return t && WATER_TILES[t.type] && !(t.needsBridge && !t.bridged);
  }).sort((p, q) => p.d - q.d);
  bump(ctx, 'capFetchNeed');
  if (!near.length) { bump(ctx, 'capFetchNoWater'); return false; }
  // The nearest first; a refused way (a blockage on it) tries the next.
  let there = false;
  for (const tt of near.slice(0, FETCH_TRIES)) {
    const ret = Game.travelTo(tt.x, tt.y);
    if (Game.tbfight && !Game.tbfight.over) { bump(ctx, 'capFetchFight'); return false; }
    if (Game.map.px === tt.x && Game.map.py === tt.y) { there = true; break; }
    bump(ctx, 'capFetchRefused');
    if (ctx) ctx.capFetchRefusedLast = (ret && (ret.kind || ret.blockType)) || 'refused';
  }
  if (!there) return false;
  for (let i = 0; i < FETCH_BOTTLES && (s.water || []).length < FETCH_BOTTLES; i++) {
    const n0 = (s.water || []).length;
    Game.fillWater();
    if ((s.water || []).length === n0) break;
    bump(ctx, 'capFetchFilled');
  }
  C.thirstWalkHome(Game, ctx);
  if (Game.tbfight && !Game.tbfight.over) { bump(ctx, 'capFetchFight'); return false; }
  if (!Game.playerAtHaven()) { bump(ctx, 'capFetchNotHome'); return false; }
  const h0 = s.hydration || 0;
  if (Game.nearFire()) { Game.boilWater(); bump(ctx, 'capFetchBoiled'); }
  for (let i = 0; i < 2 && (s.hydration || 0) < FETCH_DRINK_TO && (s.water || []).some(b => b.quality === 'clean'); i++) Game.doAction('drink');
  if ((s.hydration || 0) > h0) bump(ctx, 'capFetchDrank');
  return true;
}
// The way home is blocked (lead 2026-12-18: the warned walk home was
// blocked 141 of 246 times in the census, 136 of them one seed). competent's
// walk clears a fallen tree, rubble or a washed-out gap only when the bearer
// has the kcal it costs (60, 40, 80); a bearer warned for food is the one
// who has not, so it stood four tiles from Haven at 0 kcal, day after day,
// and starved (33011: rubble at (5,1), days 15-18). The game lets anyone
// clear it (clearBlockage takes what kcal there is, down to 0, and the
// work's time): the food is on the other side. Clear it and walk on. A
// creek is not cleared by hand; with 4 wood it is bridged. CAP_NOHEEDCLEAR=1
// is the A/B arm.
const HEED_CLEARABLE = { fallen_tree: 1, rubble: 1, washed_out: 1 };
function heedClearHome(Game, ctx) {
  if (process.env.CAP_NOHEEDCLEAR === '1') return 0;
  const H = C.DIR_FLEE_HAVEN;
  let n = 0;
  for (let i = 0; i < 6 && !Game.playerAtHaven() && !Game.over && !(Game.tbfight && !Game.tbfight.over); i++) {
    let best = null, bd = 1e9;
    for (const tt of (Game.travelTargets() || [])) {
      const d = Math.abs(tt.x - H.x) + Math.abs(tt.y - H.y);
      if (d < bd) { bd = d; best = tt; }
    }
    if (!best) break;
    const ret = Game.travelTo(best.x, best.y);
    if (Game.playerAtHaven() || (Game.tbfight && !Game.tbfight.over)) break;
    if (!(ret && (ret.kind === 'blockage' || ret.blockType))) { C.walkTo(Game, H.x, H.y); continue; }
    const tile = (Game.tileAt && Game.tileAt(ret.x, ret.y)) || {};
    const type = ret.blockType || (tile.blockFrom && tile.blockFrom.type) || null;
    let ok = false;
    if (HEED_CLEARABLE[type]) ok = !!Game.clearBlockage(ret.x, ret.y);
    else if (tile.type === 'creek' && tile.needsBridge && !tile.bridged && Game.woodCount && Game.woodCount() >= 4 && Game.buildBridge) ok = !!Game.buildBridge(ret.x, ret.y);
    if (!ok) { bump(ctx, 'capHeedClearRefused_' + (type || tile.type || '?')); break; }
    n++; bump(ctx, 'capHeedCleared');
    C.walkTo(Game, H.x, H.y);
  }
  return n;
}
function carryOut(Game, ctx) {
  if (process.env.CAP_NOHEED === '1' || Game.over || (Game.tbfight && !Game.tbfight.over)) return 0;
  if (!Game.playerAtHaven() || warned(Game).hungry) return 0;
  const s = Game.state.scholar || {}, cap = (Game.kcalCap && Game.kcalCap()) || 2000;
  if ((s.kcal || 0) < cap * 0.85) return 0; // the meal comes first (competentEat eats the pack first)
  if (!Game.havenStoresAccess || Game.havenStoresAccess() === 'none') return 0;
  const rank = (it) => {
    if (!it || (it.kcalEach || 0) <= 0 || (it.units || 0) <= 0 || it.edible === false || it.plantId === 'meat_human') return -1;
    if (it.gardenShares && (it.needsCooking || it.safe === false || it.diseaseRisk || it.poisonRisk || it.parasiteRisk)) return -1;
    try { if (Game.isSpoiled && Game.isSpoiled(it)) return -1; } catch (e) { note(ctx, 'carry spoiled: ' + e.message); }
    if (it.foodKind === 'meat' && it.diseaseRisk) return -1; // the row says it is raw
    const fs = it.foodState || '';
    if (fs === 'cooked' || fs === 'smoked' || fs === 'preserved' || fs === 'rendered') return 3;
    if (fs === 'raw' && String(it.plantId || '').startsWith('meat_')) return -1;
    return fs === 'raw' ? 1 : 2;
  };
  let took = 0, guard = 0;
  while (packKcalOf(Game) < CARRY_KCAL && guard++ < 12) {
    const pantry = (Game.state.village || {}).pantry || [];
    let bi = -1, br = 0;
    for (let i = 0; i < pantry.length; i++) { const r = rank(pantry[i]); if (r > br) { br = r; bi = i; } }
    if (bi < 0) break;
    const before = packKcalOf(Game);
    try { Game.takeFromPantry(bi); } catch (e) { note(ctx, 'carry take: ' + e.message); break; }
    if (packKcalOf(Game) <= before) break;
    took++;
  }
  if (took) bump(ctx, 'capCarried', took);
  return took;
}

// ---------- 2. ABILITIES IN COMBAT ----------
// Score each available action; null = not now. info is the turn's read.
function loaded(s) {
  return !!(s.ambushReady || s.deadAimShot || s.haymakerReady || s.aimBonus || (s.rageActive && s.rageActive.rounds > 0) || (s.tradeOpen && s.tradeOpen.attacksLeft > 0));
}
function isControlled(m) { return (m.stunned || 0) > 0 || (m._frozen || 0) > 0 || (m.blind || 0) > 0 || (m.hesitate || 0) > 0; }
const ACTION_PLAN = {
  'unbreakable.shake_off': (I) => ((I.p.stunned || 0) > 0 ? 9 : null),
  'unbreakable.brace': (I) => (I.hp < 0.5 && (I.adj.length || I.telegraphed) && I.n('unbreakable.brace') < 2 ? 6 : null),
  'scream_cheese.scream': (I) => (I.turn <= 3 && (I.mons.length >= 2 || (I.strongest.maxHp || 0) >= 60) ? 7 : null),
  'war_cry.bellow': (I) => (I.turn <= 3 && I.mons.length >= 2 && I.n('war_cry.bellow') < 1 ? 6.5 : null),
  'fear_aura.loom': (I) => (I.turn <= 2 && I.n('fear_aura.loom') < 1 ? 6 : null),
  // Aimed (targeting 2026-11-14): blind the one winding up, else the nearest that can still see.
  'pocket_sand.throw_sand': (I) => { if (I.n('pocket_sand.throw_sand') >= 2) return null; const c = I.mons.filter(x => !(x.blind > 0) && I.dist(x) <= 3).sort((a, b) => I.dist(a) - I.dist(b)); const m = c.find(x => x.telegraph) || c[0]; return m ? { s: 5.5, t: m.key } : null; },
  'intimidating_presence.stare_down': (I) => (I.mons.length === 1 && I.n('intimidating_presence.stare_down') < 1 ? { s: 5, t: I.strongest.key } : null),
  'game_sense.read_stance': (I) => (I.n('game_sense.read_stance') < 1 ? { s: 3, t: I.strongest.key } : null),
  'brawler_instinct.read_fight': (I) => (I.n('brawler_instinct.read_fight') < 1 ? 4 : null),
  'freeze_tag.tag': (I) => { if (I.n('freeze_tag.tag') >= 1) return null; const m = I.adj.filter(x => !((x._frozen || 0) > 0)).sort((a, b) => (b.hp || 0) - (a.hp || 0))[0]; return m ? { s: 5, t: m.key } : 5; }, // aimed: root the biggest thing in touch range
  'tripwire.string': (I) => (I.turn <= 2 ? 4.5 : null),
  'bird_strike.call': (I) => (I.n('bird_strike.call') < 1 ? { s: 5, t: I.strongest.key } : null),
  'turncoat.persuade': (I) => (I.mons.length >= 2 && I.n('turncoat.persuade') < 1 ? { s: 7, t: I.strongest.key } : null), // aimed: turn the strongest on its neighbour
  'leech.leech_stance': (I) => (I.n('leech.leech_stance') < 1 && I.hp > 0.6 ? 2 : null),
  'hogtie.bind': (I) => { const m = I.adj.find(isControlled); return m ? { s: 7.5, t: m.key } : null; },
  'come_get_some.goad': (I) => { const m = I.mons.find(x => (x.blind || 0) > 0 && I.dist(x) > 1 && I.dist(x) <= 3); return m && I.n('come_get_some.goad') < 1 ? { s: 3, t: m.key } : null; },
  'static_toss.toss': (I) => { const m = I.mons.find(x => I.dist(x) <= 3); return m ? { s: 8, t: m.key } : null; },
  'cheese_wheel.hurl': () => 8,
  'retribution.unleash': () => 8,
  'trade_of_blows.settle_debt': (I) => ((I.s.fightDamageTaken || 0) >= 20 ? 7 : null),
  'dead_aim.dead_aim_shot': (I) => (I.canLoad ? 6.8 : null),
  'haymaker.throw_haymaker': (I) => (I.canLoad ? 6.2 : null),
  'ambush.set_ambush': (I) => (I.canLoad ? 6 : null),
  'patient_aim.take_aim': (I) => (I.canLoad && I.hp > 0.5 ? 5.5 : null),
  'rage.unleash_rage': (I) => (I.canLoad && I.n('rage.unleash_rage') < 1 ? 6.5 : null),
  'trade_of_blows.open_trade': (I) => (I.canLoad && I.hp > 0.7 && I.n('trade_of_blows.open_trade') < 1 ? 5 : null),
  'peacemaker.walk_in': (I) => {
    // NOWALKIN_W4 (CAPABLE_NOWALKIN_W4=1, journey-endgame r50, lane B
    // 2026-10-25): fight wave-4+ encounters to the death instead of
    // talking them down — the single variable vs r49's road. Only Walk In
    // is declined, only when a wave-4+ monster is in the fight; other
    // stall verbs still fire, and Walk In still fires on wave <= 3.
    // Fighters carry mdef (game.js tb fighter creation), so the wave is
    // readable here without Game.data. Default off = byte-identical.
    if (process.env.CAPABLE_NOWALKIN_W4 === '1') {
      try {
        const mons = (I && I.mons) || [];
        if (mons.some(m => ((m && m.mdef && m.mdef.wave) || 0) >= 4)) return null;
      } catch (e) {}
    }
    return (I.outmatched && I.n('peacemaker.walk_in') < 1 ? 8.5 : null);
  },
  // KEEPSAKE L2 ACTIONS (2026-10-14, keepsakes.js): worn keepsake verbs.
  // 2026-11-14 (kinfirst: 0 keepsake presses in 1,043 village-days): the
  // old Lucky Break plan waited for a blind or a loaded haymaker and never
  // fired. Every keepsake verb now asks the game's own plain-sense test
  // (Game.keepsakeActionWanted — the same one villagers use on their turn).
  'keepsake.steady': (I) => (I.want('steady') ? 8.5 : null),
  'keepsake.hold': (I) => (I.outmatched || I.want('hold') ? 8 : null),
  'keepsake.lucky_break': (I) => ((I.p.blindTurns || 0) > 0 || I.s.haymakerReady || I.want('lucky_break') ? 6 : null),
  'keepsake.pass_the_cup': (I) => (I.want('pass_the_cup') ? 7 : null),
  'keepsake.patch': (I) => (I.want('patch') ? 7 : null),
  'keepsake.call_it': (I) => (I.want('call_it') ? 7.5 : null),
  'keepsake.find_the_gap': (I) => (I.want('find_the_gap') ? 7 : null),
  'keepsake.stand_in': (I) => (I.want('stand_in') ? 6.5 : null),
  'keepsake.come_for_you': (I) => (I.want('come_for_you') ? 6.5 : null),
  // GOD-PATH SUBCLASS VERBS (2026-10-14, godpath.js): board control first,
  // then the payoffs that cash it in.
  'raise_earth.raise': (I) => (I.turn <= 3 && I.nearest && I.dist(I.nearest) >= 2 && I.dist(I.nearest) <= 4 ? 6 : null),
  'gravity_well.pull': (I) => (I.mons.filter(m => I.dist(m) > 1 && I.dist(m) <= 4).length >= 1 && I.n('gravity_well.pull') < 1 && (I.s._nextStrikes || I.canLoad) ? 5 : (I.mons.length >= 2 && I.n('gravity_well.pull') < 1 ? 4.5 : null)),
  'landslide.quake': (I) => (I.mons.filter(m => I.dist(m) <= 2).length >= 1 ? 7.5 : null),
  'pack_hunt.sic': (I) => (I.n('pack_hunt.sic') < 1 ? { s: 7, t: I.strongest.key } : null),
  'mending_hands.mend': (I) => { const a = (I.f.fighters || []).find(x => (x.kind === 'villager' || x.kind === 'ally') && x.alive && !x.fled && x.hp < x.maxHp * 0.5 && I.dist(x) <= 1); if (a) return { s: 7, t: a.key }; return I.hp < 0.45 ? { s: 6.5, t: 'p' } : null; },
  'aegis_link.link': (I) => { const a = (I.f.fighters || []).filter(x => (x.kind === 'villager' || x.kind === 'ally') && x.alive && !x.fled).sort((x, y) => x.hp / x.maxHp - y.hp / y.maxHp)[0]; return (a && I.hp > 0.6 && a.hp < a.maxHp * 0.6 && I.n('aegis_link.link') < 1) ? { s: 6, t: a.key } : null; },
  'blink.blink': (I) => (I.hp < 0.4 && I.adj.length ? 7 : null),
  'switcheroo.swap': (I) => { const m = I.mons.find(x => x.telegraph && I.dist(x) <= 3); return m ? { s: 7.5, t: m.key } : null; },
  'foresight.foresee': (I) => (I.n('foresight.foresee') < 1 && (I.turn <= 2 || I.telegraphed) ? 5.5 : null),
  'live_broadcast.go_live': (I) => (I.n('live_broadcast.go_live') < 1 && I.turn <= 3 ? 5 : null),
  'the_crowd_moves.command': (I) => ((I.f.fighters || []).filter(x => (x.kind === 'villager' || x.kind === 'ally') && x.alive && !x.fled).length >= 2 ? 7 : null),
  'stoke.stoke': (I) => (!I.s._nextStrikes && I.adj.some(m => (m.hp || 0) >= 25) ? 6 : null),
  'coin_guard.coins': (I) => (!I.s._absorb && (I.telegraphed || I.hp < 0.6) ? 6.5 : null),
  'bribe.pay_off': (I) => { const m = I.adj.find(x => !isControlled(x)); return (m && (I.hp < 0.5 || I.mons.length >= 2)) ? { s: 6.5, t: m.key } : null; },
  // GOD VERBS (2026-11-14): ascended gods and class aspirants (a reduced,
  // once-a-day form) press their fight verb. Before this no plan existed, so
  // the bot never pressed a god's combat verb.
  'god.turn_the_pain': (I) => { const m = I.adj.slice().sort((a, b) => (b.hp || 0) - (a.hp || 0))[0]; return (m && (I.s.fightDamageTaken || 0) >= 30) ? { s: 8, t: m.key } : null; },
  'god.terms_ambush': (I) => (I.turn <= 1 && I.mons.length >= 2 ? 8 : null),
  'god.terms_ground': (I) => (I.turn <= 1 && I.mons.length === 1 ? 7.5 : null),
  'god.no_lies': (I) => (I.n('god.no_lies') < 1 && I.mons.some(m => m.telegraph) ? 6.5 : null),
  'god.rally_cry': (I) => ((I.f.fighters || []).filter(x => (x.kind === 'villager' || x.kind === 'ally') && x.alive && !x.fled).length >= 1 && I.turn <= 3 ? 7 : null),
  'god.buy_passage': (I) => (I.outmatched ? 9 : null),
  // animal_ken.calm_beast: no fight score. Calm is not a fight verb (w12
  // 2026-12-27): it reaches an animal on the hunt, never a fighter.
};

// Before running from a fight we can't win: one try at a verb that ends
// it (talk it down) or stalls the pursuers (stun, blind, hesitate).
const ESCAPE_ACTIONS = {
  'peacemaker.walk_in': 1, 'scream_cheese.scream': 1, 'war_cry.bellow': 1,
  'pocket_sand.throw_sand': 1, 'fear_aura.loom': 1, 'intimidating_presence.stare_down': 1,
  'keepsake.hold': 1, // anchor L2: the flee through the edge can't be cut off
  'keepsake.find_the_gap': 1, // wayfinding L2: open ground before the run
  'god.buy_passage': 1, // the Market God (or its aspirant) pays the monster to leave
  'raise_earth.raise': 1, 'landslide.quake': 1, 'bribe.pay_off': 1, 'blink.blink': 1, 'switcheroo.swap': 1, 'pack_hunt.sic': 1, 'coin_guard.coins': 1,
};
function abilityTurn(Game, ctx, st, f, p, mons, extra) {
  const s = Game.state.scholar || {};
  if ((s.kcal || 0) < 500) { bump(ctx, 'capAbilityHungerSkips'); return false; } // the hunger gate refuses everything
  let acts = [];
  try { acts = (Game.activatableAbilities ? Game.activatableAbilities() : []) || []; } catch (e) { note(ctx, 'activatableAbilities: ' + e.message); return false; }
  acts = acts.filter(a => a && a.combat && a.actionId && a.available);
  if (!acts.length) return false;
  const w = (() => { try { return (Game.equippedWeapon && Game.equippedWeapon()) || { range: 1 }; } catch (e) { return { range: 1 }; } })();
  const byHp = mons.slice().sort((a, b) => (b.hp || 0) - (a.hp || 0));
  const near = mons.slice().sort((a, b) => cheb(a, p) - cheb(b, p));
  const inRange = mons.filter(m => cheb(m, p) <= (w.range || 1));
  const I = {
    f, p, s, mons, turn: st.turn,
    hp: (p.hp || 0) / Math.max(1, p.maxHp || 100),
    strongest: byHp[0], nearest: near[0],
    adj: mons.filter(m => cheb(m, p) <= 1),
    dist: (m) => cheb(m, p),
    telegraphed: mons.some(m => m.telegraph && (m.telegraph.turnsLeft == null || m.telegraph.turnsLeft <= 1)),
    canLoad: !loaded(s) && inRange.some(m => (m.hp || 0) >= 25),
    outmatched: !!(extra && extra.outmatched),
    n: (k) => st.used[k] || 0,
    want: (id) => { try { return !!(Game.keepsakeActionWanted && Game.keepsakeActionWanted(id, p)); } catch (e) { note(ctx, 'keepsakeActionWanted ' + id + ': ' + e.message); return false; } },
  };
  let best = null;
  for (const a of acts) {
    const key = a.abilityId + '.' + a.actionId;
    if (st.refused[key]) continue;
    const plan = ACTION_PLAN[key];
    if (!plan) continue;
    if (extra && extra.outmatched && !ESCAPE_ACTIONS[key]) continue; // escape mode: only verbs that end or stall the fight
    const kc = (a.cost && a.cost.kcal) || 0;
    if (kc && (s.kcal || 0) < 500 + kc + 50) continue; // stay above the hunger gate after paying
    let r = null;
    try { r = plan(I); } catch (e) { note(ctx, 'plan ' + key + ': ' + e.message); }
    if (r == null) continue;
    const sc = typeof r === 'number' ? r : r.s;
    const tgt = typeof r === 'number' ? null : r.t;
    const jit = sc + rnd() * 0.3;
    if (!best || jit > best.sc) best = { a, key, sc: jit, tgt };
  }
  if (!best) return false;
  let ok = false;
  try { ok = Game.useAbility(best.a.abilityId, best.a.actionId, best.tgt != null ? best.tgt : undefined); } catch (e) { note(ctx, 'useAbility ' + best.key + ': ' + e.message); }
  if (ok) {
    st.used[best.key] = (st.used[best.key] || 0) + 1;
    bump(ctx, 'capAbilityUses');
    bumpMap(ctx, 'capAbilityById', best.key);
  } else {
    st.refused[best.key] = 1;
    bump(ctx, 'capAbilityRefused');
  }
  if (turnSpent(Game, p)) return true;
  return false;
}

// Signature-monster counter verbs: read each module's own combat-button
// builder (the HTML the phone shows), press by priority. Each entry: base
// priority, per-fight cap, optional guard.
const SIG_W3C_IDS = { 'c-funeral': 'tbPlayerFuneral', 'c-nameit': 'tbPlayerNameIt', 'c-closeeyes': 'tbPlayerCloseEyes', 'c-skipad': 'tbPlayerSkipAd', 'c-lookaway': 'tbPlayerLookAway' };
const SIG_PREF = {
  'gavel-recess': [9, 1], 'gavel-object': [8, 1], 'gavel-confess': [3, 1], dodge: [4, 2],
  tbTosInvokeLoophole: [10, 1], tbTosObject: [7, 1], tbTosRead: [6, 1], tbSpoolExamineReel: [5, 1], tbChorusThrowGravel: [6, 2],
  tbPlayerSkipAd: [9, 2], tbPlayerFuneral: [9, 2], tbPlayerCloseEyes: [7, 3], tbPlayerLookAway: [6, 2], tbPlayerNameIt: [5, 1],
  tbCongRefuse: [9, 1], tbCongHeresy: [8, 2], tbStrikeMeet: [9, 2], tbInflOutentertain: [6, 2], tbAuditRead: [5, 1],
  tbSuburbLeave: [8, 4], tbSuburbRest: [7, 2, (I) => I.hp < 0.5], tbEulogyRewrite: [10, 1], tbEulogyContradict: [7, 4],
  tbAlgoTank: [6, 2], tbEaterPoison: [7, 1],
  tbCxOffScript: [8, 2], tbEdContradict: [6, 2], tbEdRetrieve: [5, 1], 'tbRrLeaveMessage:left': [6, 1], 'tbRrLeaveMessage:big': [5, 1],
  tbSpAsk: [6, 1], tbSpCheapFulfill: [5, 1], tbTsOwnVenue: [7, 1], 'tbFiSacrifice:memory': [8, 3, (I) => (I.s.kcal || 0) > 900],
  'tbNnBadNote:smaller': [7, 1], tbNnReadMemo: [4, 1],
  tbFiRedPen: [12, 1], tbFiLeakedScript: [11, 1], tbFiBadNote: [9, 1],
};
function sigButtons(Game, f, p, mons, ctx) {
  let html = '';
  const grab = (name, fn) => { try { const h = fn(); if (h) html += h; } catch (e) { note(ctx, name + ': ' + e.message); } };
  if (Game.sigCombatButtonsHTML) grab('sigCombatButtonsHTML', () => Game.sigCombatButtonsHTML(mons, p));
  if (Game.sigW3bCombatButtons) grab('sigW3bCombatButtons', () => Game.sigW3bCombatButtons());
  if (Game.sigW3cCombatButtons) grab('sigW3cCombatButtons', () => Game.sigW3cCombatButtons(mons, p));
  if (Game.sigW4CombatButtons) grab('sigW4CombatButtons', () => Game.sigW4CombatButtons());
  if (Game.sigW5CombatButtons) grab('sigW5CombatButtons', () => Game.sigW5CombatButtons());
  const out = [];
  const re = /<button([^>]*)>/g;
  let m;
  while ((m = re.exec(html))) {
    const attrs = m[1];
    if (/\sdisabled\b/.test(attrs)) continue;
    const get = (n) => { const r = new RegExp(n + '="([^"]*)"').exec(attrs); return r ? r[1] : null; };
    let fn = null, arg = null, call = null;
    const sigAct = get('data-sig-act');
    if (sigAct) { fn = sigAct; call = () => Game.sigCombatAct(sigAct); }
    else if (get('data-sigw3b')) { fn = get('data-sigw3b'); }
    else if (get('data-sigw4')) { fn = get('data-sigw4'); }
    else if (get('data-sigw5')) { fn = get('data-sigw5'); arg = get('data-arg'); }
    else if (get('data-finale')) { fn = get('data-finale'); }
    else if (get('id') && SIG_W3C_IDS[get('id')]) { fn = SIG_W3C_IDS[get('id')]; }
    if (!fn) continue;
    if (!call) { const f2 = fn, a2 = arg; call = () => (a2 ? Game[f2](a2) : Game[f2]()); }
    out.push({ key: arg ? fn + ':' + arg : fn, call });
  }
  return out;
}
function sigTurn(Game, ctx, st, f, p, mons) {
  const btns = sigButtons(Game, f, p, mons, ctx);
  if (!btns.length) return false;
  const I = { s: Game.state.scholar || {}, hp: (p.hp || 0) / Math.max(1, p.maxHp || 100) };
  let best = null;
  for (const b of btns) {
    // ctx.capSigExtra (2026-11-18): a layered policy may add counter verbs
    // capable never presses; unset, capable plays exactly as before.
    const pref = SIG_PREF[b.key] || (ctx.capSigExtra && ctx.capSigExtra[b.key]);
    if (!pref) continue;
    if ((st.sig[b.key] || 0) >= pref[1]) continue;
    if (pref[2] && !pref[2](I)) continue;
    const sc = pref[0] + rnd() * 0.3;
    if (!best || sc > best.sc) best = Object.assign({ sc }, b);
  }
  if (!best) return false;
  st.sig[best.key] = (st.sig[best.key] || 0) + 1;
  try { best.call(); } catch (e) { note(ctx, 'sig ' + best.key + ': ' + e.message); }
  bump(ctx, 'capSigUses');
  bumpMap(ctx, 'capSigById', best.key);
  if (turnSpent(Game, p)) return true;
  return false;
}

function capableFight(Game, ctx) {
  const f = Game.tbfight;
  if (!f || f.over || !Game.tbIsPlayerTurn()) return false;
  const p = Game.tbFighter('p');
  if (!p) return false;
  // FIGHT PRELUDE (2026-11-14, reference.js): a layered policy may set
  // ctx._capFightPrelude to play its own verbs first on every player turn,
  // including the fights capable finishes itself at dusk (finishLiveFight).
  // Unset (every capable run), nothing here runs.
  if (typeof ctx._capFightPrelude === 'function') {
    let pre = false;
    try { pre = ctx._capFightPrelude(Game, ctx); } catch (e) { note(ctx, 'fight prelude: ' + e.message); }
    if (pre || !Game.tbfight || Game.tbfight.over || !Game.tbIsPlayerTurn()) return true;
  }
  const st = fightState(Game, ctx, f);
  st.turn++;
  st.hpHist.push(p.hp || 0);
  try { readBlows(Game, ctx, st); } catch (e) { note(ctx, 'readBlows: ' + e.message); }
  // The HP bar between turns: what their side's turns took, net of heals.
  if (st.hpEnd != null && st.hpEnd - (p.hp || 0) > (st.maxBlow || 0)) st.maxBlow = st.hpEnd - (p.hp || 0);
  const mons = liveMons(f);
  if (!mons.length) return withEnv(() => C.competent.fight(Game, ctx));
  // The Strike is counting your still rounds, and the card says so: keep them.
  if (mons.some(m => m.sigStrike && m.sigStrike.still) && Game.tbPlayerWait() !== false) return true;
  // 1. real flee (an escape ability gets one try first)
  let flee = false;
  try { flee = shouldFlee(Game, ctx, st, f, p, mons); } catch (e) { note(ctx, 'shouldFlee: ' + e.message); }
  if (flee) {
    if (!st.escapeTried) {
      st.escapeTried = true;
      try { if (abilityTurn(Game, ctx, st, f, p, mons, { outmatched: true })) return true; } catch (e) { note(ctx, 'escape ability: ' + e.message); }
      if (!Game.tbfight || Game.tbfight.over) return true;
    }
    try { if (realFlee(Game, ctx, st, f, p)) return true; } catch (e) { note(ctx, 'realFlee: ' + e.message); }
  }
  // 1b. out of a shown line before anything else this turn
  try { if (dodgeShownLine(Game, ctx, f, p, mons)) return true; } catch (e) { note(ctx, 'dodgeShownLine: ' + e.message); }
  if (!Game.tbfight || Game.tbfight.over) return true;
  // 2a. signature counter verbs
  try { if (sigTurn(Game, ctx, st, f, p, mons)) return true; } catch (e) { note(ctx, 'sigTurn: ' + e.message); }
  if (!Game.tbfight || Game.tbfight.over) return true;
  // 2b. abilities
  try { if (abilityTurn(Game, ctx, st, f, p, mons)) return true; } catch (e) { note(ctx, 'abilityTurn: ' + e.message); }
  if (!Game.tbfight || Game.tbfight.over) return true;
  // otherwise: competent's tricks + strikes (its own flee is directional under ENV)
  return withEnv(() => C.competent.fight(Game, ctx));
}

// ---------- 3. CHOICES BY SCORING ----------
function abilityDef(Game, id) { try { return ((Game.data || {}).abilities || []).find(a => a && a.id === id) || null; } catch (e) { return null; } }
function scoreOffer(Game, offer, heldIds) {
  const def = abilityDef(Game, offer.id) || {};
  let sc = 0;
  try {
    for (const syn of ((Game.data || {}).synergies || [])) {
      const req = (syn && syn.requires) || [];
      if (!Array.isArray(req) || req.indexOf(offer.id) < 0) continue;
      const others = req.filter(r => r !== offer.id);
      const have = others.filter(r => heldIds.indexOf(r) >= 0).length;
      if (others.length && have === others.length) sc += 20; // completes a synergy
      else sc += 6 * have; // a leg toward one we hold part of
    }
  } catch (e) { /* malformed synergy row: score without it */ }
  // GOD-PATH (2026-10-14): one source — def.path (+ alsoPath).
  const pathsOf = (d) => (d ? [d.path, d.alsoPath].filter(Boolean) : []);
  const paths = pathsOf(def);
  for (const h of heldIds) {
    const hd = abilityDef(Game, h);
    for (const pth of pathsOf(hd)) if (paths.indexOf(pth) >= 0) sc += 3;
  }
  if ((def.actions || []).some(a => (a.context || 'explore') === 'combat' && !a.automatic)) sc += 4;
  if (def.role === 'payoff') sc += 1; else if (def.role === 'enabler') sc += 0.5;
  if (def.pool === 'combat') sc += 1;
  return sc + rnd() * 0.5;
}
function heldAbilityIds(Game) {
  try { return ((Game.data || {}).abilities || []).filter(a => a && Game.hasAbility(a.id)).map(a => a.id); } catch (e) { return []; }
}
// THE REAL DRAFT (2026-11-14, Steve: limited rerolls and banishes paid in
// food): before choosing from a level-up sheet, a capable player spends food
// on a sheet that offers nothing. "Nothing" is the build brain's own verdict
// (buildScore, the scorer villagers use): with two or more abilities held, no
// offer scores above the weakest held one (by more than 1 when the slots are
// full, the swap rule's own margin). Then, only while food is comfortably
// above reserve (half the stomach, at least 1200 kcal left AFTER paying):
// reroll the sheet; with no reroll left, banish the worst card so it never
// comes back. At most one reroll and one banish per sheet, so the run's
// limited uses are spread over the run. Named intent cohorts
// (ctx.capOfferPriority) are left alone when their ability is on the sheet.
function draftScores(Game, ch) {
  const s = Game.state.scholar || {};
  const offers = ch.map(o => ({ id: o.id, sc: Game.buildScore('player', o.id, { onSheet: true }) }));
  const mine = (s.abilities || []).map(e => (e && e.id) || e).filter(id => id && id !== 'fusion_reactor');
  let weakest = null;
  for (const id of mine) {
    const sc = Game.buildScore('player', id, { without: id });
    if (!weakest || sc < weakest.sc) weakest = { id, sc };
  }
  const best = offers.reduce((a, b) => (!a || b.sc > a.sc ? b : a), null);
  const worst = offers.reduce((a, b) => (!a || b.sc < a.sc ? b : a), null);
  const full = (s.abilities || []).length >= (Game.abilitySlots ? Game.abilitySlots() : 6);
  const dull = !!(weakest && best && mine.length >= 2 && best.sc <= weakest.sc + (full ? 1 : 0));
  return { best, worst, weakest, full, dull };
}
function tuneDraft(Game, ctx) {
  try {
    if (!Game.draftStatus || !Game.rerollOffers || !Game.banishOffer || !Game.isLevelUpSheet || typeof Game.buildScore !== 'function') return;
    const s = Game.state.scholar || {};
    for (let guard = 0; guard < 2; guard++) {
      const ch = s.abilityChoices;
      if (!ch || !ch.length || !Game.isLevelUpSheet()) return;
      if (Array.isArray(ctx.capOfferPriority) && ch.some(o => ctx.capOfferPriority.includes(o.id))) return;
      const key = String(ch[0].src) + '|' + ch[0].level;
      if (ctx._capDraftKey !== key) { ctx._capDraftKey = key; ctx._capDraftRerolled = false; ctx._capDraftBanished = false; }
      const v = draftScores(Game, ch);
      if (!v.dull) return;
      const st = Game.draftStatus();
      const cap = Game.kcalCap ? Game.kcalCap() : 3000;
      const reserve = Math.max(1200, cap * 0.5);
      const afford = (x) => x.ok && (s.kcal || 0) - x.kcal >= reserve;
      if (!ctx._capDraftRerolled && afford(st.reroll)) {
        ctx._capDraftRerolled = true;
        if (Game.rerollOffers()) { bump(ctx, 'capRerolls'); continue; }
        return;
      }
      if (!ctx._capDraftBanished && afford(st.banish) && v.worst && v.worst.sc < v.weakest.sc) {
        ctx._capDraftBanished = true;
        if (Game.banishOffer(v.worst.id)) { bump(ctx, 'capBanishes'); bumpMap(ctx, 'capBanished', v.worst.id); continue; }
        return;
      }
      return;
    }
  } catch (e) { note(ctx, 'tuneDraft: ' + e.message); }
}
// The depth choice, by what the cards say (depth-choice.js). The style is left
// on ctx so competent, which runs underneath, answers a late one the same way.
function answerGrowth(Game, ctx) {
  ctx.depthStyle = ctx.depthStyle || 'capable';
  try { answerDepth(Game, ctx, ctx.depthStyle); } catch (e) { note(ctx, 'answerGrowth: ' + e.message); }
}
function chooseOffers(Game, ctx) {
  try {
    tuneDraft(Game, ctx);
    const s = Game.state.scholar || {};
    const ch = s.abilityChoices;
    if (!ch || !ch.length || !Game.chooseAbility) return;
    // A layer above that owns every pick (ambition.js guardSheet, the
    // no-god-path arms of paths-win.js) answers the sheet. Unset otherwise.
    if (typeof ctx.offerGuard === 'function') { ctx.offerGuard(Game); return; }
    // Held set via the engine's own query (hasAbility), never by reading
    // scholar.abilities: human abilities may move to skills and still answer.
    const held = heldAbilityIds(Game);
    if (ctx._capOfferSig === JSON.stringify(ch.map(c => c.id)) && ctx._capOfferDay === day(Game)) return; // refused today (no slot): don't spin
    // Named intent cohorts may prefer an actual offer. Ordinary policies do
    // not set this list and retain their exact scoring/call sequence.
    const priority = ctx.capOfferPriority;
    const preferred = Array.isArray(priority) && priority.find(id => ch.some(o => o.id === id) && !held.includes(id));
    if (preferred) {
      const isLevel = String(ch[0].src || '').startsWith('level_up:');
      const entries = (s.abilities || []).map(a => typeof a === 'string' ? {id:a,base:a} : {id:a.id,base:a.evolvedFrom || a.id});
      const owned = entries.map(a=>a.id);
      const full = owned.length >= (Game.abilitySlots ? Game.abilitySlots() : 6);
      let replace;
      if (full && isLevel && Game.keepAbilities) {
        // Preserve higher-priority kit pieces. Replace an unrelated power
        // first, then the lowest-priority piece; the engine owns slot locks.
        const rank = id => {const base=entries.find(a=>a.id===id)?.base || id; return priority.includes(base) ? priority.indexOf(base) : Infinity;};
        // A god's kit is endgame, not a draft piece: the build brain's own
        // guard (villager-build.js buildGodKit) holds here too.
        const godKit = typeof Game.buildGodKit === 'function' ? Game.buildGodKit('player') : new Set();
        const kitOf = id => godKit.has(entries.find(a=>a.id===id)?.base || id);
        replace = owned.filter(id => id !== 'fusion_reactor' && !kitOf(id) && rank(id) > rank(preferred))
          .sort((a,b) => rank(b) - rank(a) || owned.indexOf(a) - owned.indexOf(b))[0];
        if (!replace) { Game.keepAbilities(); bump(ctx,'capIntentKept'); return; }
      }
      // A full non-level sheet still uses the normal refusal path below.
      if (!full || replace) {
        Game.chooseAbility(preferred, replace);
        const after = (Game.state.scholar.abilities || []).map(a => typeof a === 'string' ? a : a.evolvedFrom || a.id);
        if (after.includes(preferred) && !owned.includes(preferred)) { bump(ctx,'capIntentAcquired'); bumpMap(ctx,'capIntentPicks',preferred); }
        else bump(ctx,'capIntentRefused');
        if (Game.state.scholar.abilityChoices === ch) { ctx._capOfferSig=JSON.stringify(ch.map(c=>c.id)); ctx._capOfferDay=day(Game); }
        return;
      }
    }
    // ONE BRAIN (parity 2026-10-14): the game's build brain (villager-build.js
    // buildScore / buildDecide) scores for the bot exactly as it does for
    // villagers. The local scorer is the fallback for older code.
    const brain = typeof Game.buildScore === 'function' && typeof Game.buildDecide === 'function';
    let best = null;
    for (const o of ch) {
      const sc = brain ? Game.buildScore('player', o.id, { onSheet: true }) : scoreOffer(Game, o, held);
      if (!best || sc > best.sc) best = { o, sc };
    }
    // UNIFIED TRACKS (2026-10-14): a level-up sheet with full slots asks what
    // the pick replaces. Score the held abilities the same way (against the
    // rest of the build) and swap only when the offer beats the weakest;
    // otherwise keep what we have.
    const isLevelUp = String(ch[0].src || '').indexOf('level_up:') === 0;
    const slotsFull = ((Game.state.scholar || {}).abilities || []).length >= (Game.abilitySlots ? Game.abilitySlots() : 6);
    if (isLevelUp && slotsFull && Game.keepAbilities && brain) {
      const d = Game.buildDecide('player', ch.map(c => c.id));
      if (d.pick && d.replace) { Game.chooseAbility(d.pick, d.replace); bump(ctx, 'capLevelUpReplaced'); bumpMap(ctx, 'capOfferPicks', d.pick); }
      else { Game.keepAbilities(); bump(ctx, 'capLevelUpKept'); }
      return;
    }
    if (isLevelUp && slotsFull && Game.keepAbilities) {
      const mine = ((Game.state.scholar || {}).abilities || []).map(e => (e && e.id) || e).filter(id => id && id !== 'fusion_reactor');
      let worst = null;
      for (const id of mine) {
        const others = held.filter(h => h !== id);
        const sc = scoreOffer(Game, { id }, others);
        if (!worst || sc < worst.sc) worst = { id, sc };
      }
      if (worst && best.sc > worst.sc + 1) {
        Game.chooseAbility(best.o.id, worst.id);
        bump(ctx, 'capLevelUpReplaced');
      } else {
        Game.keepAbilities();
        bump(ctx, 'capLevelUpKept');
      }
      bumpMap(ctx, 'capOfferPicks', best.o.id);
      return;
    }
    Game.chooseAbility(best.o.id);
    if (isLevelUp) bump(ctx, 'capLevelUpPicked');
    if ((Game.state.scholar || {}).abilityChoices === ch) { // engine refused (no free slot): the offer waits
      ctx._capOfferSig = JSON.stringify(ch.map(c => c.id)); ctx._capOfferDay = day(Game);
      bump(ctx, 'capOffersNoSlot');
      return;
    }
    bump(ctx, 'capOffersChosen');
    if (best.o.id !== ch[0].id) bump(ctx, 'capOffersNotFirst');
    bumpMap(ctx, 'capOfferPicks', best.o.id);
  } catch (e) { note(ctx, 'chooseOffers: ' + e.message); }
}
// KEEPSAKES (2026-10-14, Steve: keepsakes compete with accessory gear and
// grow only while worn): simple rule — while an accessory slot is free, wear
// the highest-bond keepsake from the pack.
// SLOT TRADE-OFF (2026-11-14): with all four full it used to stop ("never
// takes anything off"), so the keepsake-versus-gear decision was never
// exercised. Now, at most one swap a day: when a pack keepsake is worth more
// than the least valuable thing worn (Game.keepsakeSlotValue — level value,
// plus the growth an L0/L1 keepsake still has ahead of it), that thing comes
// off and the keepsake goes on. A worn keepsake only yields to a pack
// keepsake of a strictly higher level (bond stays with the item either way).
function swapKeepsake(Game, ctx) {
  try {
    if (!Game.keepsakeSlotValue || !Game.unequip) return false;
    const s = Game.state.scholar || {};
    const eq = s.equipped || {};
    const slots = ['acc1', 'acc2', 'acc3', 'acc4'];
    if (slots.some(sl => !eq[sl])) return false;
    if (ctx._ksSwapDay === s.day) return false;
    let cand = null;
    (s.inventory || []).forEach((it) => {
      if (!it || !Game.isKeepsake(it)) return;
      if (Game.keepsakeMine && !Game.keepsakeMine(it)) return;
      const v = Game.keepsakeSlotValue(it, { potential: true });
      if (!cand || v > cand.v) cand = { it, v };
    });
    if (!cand) return false;
    let low = null;
    for (const sl of slots) {
      const w = eq[sl];
      const ks = Game.isKeepsake(w);
      const v = Game.keepsakeSlotValue(w, { potential: ks });
      if (!low || v < low.v) low = { sl, v, ks, w };
    }
    if (!low || !(cand.v > low.v)) return false;
    if (low.ks && !((Game.keepsakeLevel(cand.it) || 0) > (Game.keepsakeLevel(low.w) || 0))) return false;
    ctx._ksSwapDay = s.day;
    Game.unequip(low.sl);
    const idx = (s.inventory || []).indexOf(cand.it);
    if (idx < 0 || !Game.equipAccessory(idx, low.sl)) { note(ctx, 'swapKeepsake: could not wear the keepsake after freeing ' + low.sl); return false; }
    bump(ctx, 'capKeepsakeSwaps');
    bump(ctx, low.ks ? 'capKeepsakeSwapsOverKeepsake' : 'capKeepsakeSwapsOverGear');
    return true;
  } catch (e) { note(ctx, 'swapKeepsake: ' + e.message); return false; }
}
function wearKeepsakes(Game, ctx) {
  try {
    if (!Game.equipAccessory || !Game.isKeepsake) return;
    const s = Game.state.scholar || {};
    const eq = s.equipped || {};
    for (let guard = 0; guard < 4; guard++) {
      if (!['acc1', 'acc2', 'acc3', 'acc4'].some(sl => !eq[sl])) { swapKeepsake(Game, ctx); return; }
      let best = -1;
      (s.inventory || []).forEach((it, idx) => {
        if (!it || !Game.isKeepsake(it)) return;
        if (Game.keepsakeMine && !Game.keepsakeMine(it)) return;
        if (best < 0 || (it.bond || 0) > (s.inventory[best].bond || 0)) best = idx;
      });
      if (best < 0) return;
      if (!Game.equipAccessory(best)) return;
      bump(ctx, 'capKeepsakesWorn');
    }
  } catch (e) { note(ctx, 'wearKeepsakes: ' + e.message); }
}

function answerRelic(Game, ctx) {
  try {
    const rc = (Game.state.scholar || {}).relicChoices;
    if (!rc || !rc.options || !rc.options.length || !Game.chooseRelicEnhancement) return;
    let best = null;
    for (const o of rc.options) {
      let sc = rnd();
      const d = String(o.description || '') + ' ' + String(o.name || '');
      if (o.secret) sc += 2;
      if (/hp|heal|hold at 1|survive|protect|armor|damage|strike/i.test(d)) sc += 2;
      if (/kcal|food|hunger|feast/i.test(d)) sc += 1;
      if (!best || sc > best.sc) best = { o, sc };
    }
    Game.chooseRelicEnhancement(best.o.id);
    bump(ctx, 'capRelicChosen');
    if (best.o.id !== rc.options[0].id) bump(ctx, 'capRelicNotFirst');
  } catch (e) { note(ctx, 'answerRelic: ' + e.message); }
}

// Contest phases: reward minus harm, harm weighted up when hurt or deep in
// the waves. Participation: refuse high/extreme billing when hurt.
function contestReward(ch) {
  const d = (ch && ch.do) || {};
  let r = 0;
  if (ch && ch.next === 'WIN') r += 30;
  if (ch && ch.next === 'LOSE') r -= 30;
  if (d.prize) r += 15;
  if (d.notability) r += 4;
  if (typeof d.kcal === 'number' && d.kcal > 0) r += d.kcal / 100;
  if (d.cheer) r += 3;
  if (d.comfort) r += 2;
  if (d.heckle) r -= 2;
  return r;
}
const contestPlay = require('./contest-play');
// BLOCKED-CHOICE FALLTHROUGH (sim-retryspam-b, shark r6 shape):
// contestChoose can refuse a choice out loud without advancing the
// phase ({blocked:true} — the ratings stunt's reqKcal gate on an
// empty tank, contests.js). Ignoring the return and returning true
// spins the driver to its 400-guard, re-voicing the identical
// refusal every retry (sightings: 400x and 3,600x in one day).
// So: try choices in preference order — old pick first, REFUSE
// last — skip blocked ones, and never return true on a
// no-advance. The refusal is voiced once by the engine, then the
// next choice is taken, like a person. Default ON;
// CAPABLE_BLOCKED_FALLTHROUGH=0 restores the exact old behavior
// (single pick, return true regardless) for paired measurement.
//
// ARENA/NULL NO-ADVANCE GUARD (sim-arenafall-b): contestChoose also
// returns null (done/no phase/bad idx) and {arena:true} with no log
// (arenaSuspended re-entry guard — input dead, resume via tbEnd).
// Claiming those as handled (return true) spins the drive guard
// silently; they are state-level, so further choices return the
// same. A real arena start returns {arena:true, log} — exact old
// handling. Thrown was caught to null and claimed as advance; with
// the guard ON it returns false (engine state unknown mid-choice,
// trying another choice risks double-grant). Default ON;
// CONTEST_NOADVANCE_GUARD=0 restores exact old on every surface.
function contestNoAdvanceGuardOn() {
  return process.env.CONTEST_NOADVANCE_GUARD !== '0';
}
function contestIsNoAdvance(r) {
  return r == null || !!(r.arena && !r.log);
}
function capableContest(Game, ctx) {
  try {
    const ac = Game.state && Game.state.activeContest;
    if (!ac || ac.phase === 'done') return false;
    if (Game.tbfight && !Game.tbfight.over) return false; // arena fight: the fight driver owns it
    const phase = (ac.phases || [])[ac.phaseIdx || 0];
    if (!phase || !phase.choices || !phase.choices.length) return false;
    const choices = phase.choices;
    const hp = hpFrac(Game);
    let wave = 1;
    try { wave = Game.unlockedWave ? Game.unlockedWave() : 1; } catch (e) { wave = 1; }
    const refuseIdx = choices.findIndex(ch => ch && ch.next === 'REFUSE');
    let pick = 0;
    let order = null;
    // READ THE STAKES (plan Phase 4, 2026-11-14): contests are judged on
    // meters; scoring one phase at a time takes the cheap option of every
    // phase and loses the judgment. Inside a contest or a choice beat the
    // bot plans the phase tree from what the options state (meter move,
    // cost, "(needs X N+)" lock): the cheapest line that wins and cannot
    // kill. The participate/refuse rule below is unchanged.
    // CAPABLE_CONTEST_PLAN=0 restores the old per-phase scoring for A/B.
    if (process.env.CAPABLE_CONTEST_PLAN !== '0' && !(refuseIdx >= 0 && (!ac.participant || ac.participant === 'player'))) {
      const plan = contestPlay.planContest(Game, ac);
      pick = (plan && choices[plan.idx] && !choices[plan.idx].locked) ? plan.idx : Math.max(0, choices.findIndex(ch => ch && !ch.locked));
      if (plan && plan.win) bump(ctx, 'capContestPlansWinning');
      if (choices[pick] && choices[pick].gated) bump(ctx, 'capContestGated');
      // BLOCKED-CHOICE FALLTHROUGH (main, sim-retryspam-b) applies to the
      // planned pick too: the plan's choice first, then the other unlocked
      // choices in index order, REFUSE last; the shared loop below never
      // claims a blocked or no-advance choice as handled.
      order = [pick].concat(choices.map((c, i) => i)
        .filter(i => i !== pick && i !== refuseIdx && choices[i] && !choices[i].locked));
      if (refuseIdx >= 0 && pick !== refuseIdx) order.push(refuseIdx);
    } else if (refuseIdx >= 0 && (!ac.participant || ac.participant === 'player')) {
      let risk = 'medium';
      try { const c = (Game.contestPool ? Game.contestPool() : []).find(x => x && x.id === ac.contestId); risk = (c && c.risk) || 'medium'; } catch (e) { risk = 'medium'; }
      const refuse = (risk === 'extreme' && hp < 0.8) || (risk === 'high' && hp < 0.6) || hp < 0.4;
      pick = refuse ? refuseIdx : (refuseIdx === 0 ? 1 : 0);
      if (refuse) bump(ctx, 'capContestRefusals');
      // Preference: old pick, then the rest in index order, REFUSE
      // last (it has no cost gate and always advances).
      order = [pick].concat(choices.map((c, i) => i)
        .filter(i => i !== pick && i !== refuseIdx));
      if (pick !== refuseIdx) order.push(refuseIdx);
    } else {
      const w = 1 + Math.max(0, 1 - hp) * 3 + (wave >= 3 ? 0.5 : 0);
      let best = -Infinity;
      const scores = [];
      for (let i = 0; i < choices.length; i++) {
        const sc = contestReward(choices[i]) - harmScore(choices[i]) * w + rnd() * 2;
        scores.push(sc);
        if (sc > best) { best = sc; pick = i; }
      }
      // Stable descending sort: order[0] is exactly the old argmax
      // pick, rnd() consumption identical to the old code.
      order = choices.map((c, i) => i)
        .sort((a, b) => (scores[b] - scores[a]) || (a - b));
    }
    bump(ctx, 'capContestChoices');
    if (pick !== 0) bump(ctx, 'capContestNotFirst');
    if (process.env.CAPABLE_BLOCKED_FALLTHROUGH === '0') {
      const rOld = Game.contestChoose(pick); // throw -> outer catch -> false (old)
      if (contestNoAdvanceGuardOn() && contestIsNoAdvance(rOld)) {
        bump(ctx, 'capContestNoAdvance');
        return false; // dead modal — never claim a no-advance
      }
      return true;
    }
    let skips = 0;
    for (const i of order) {
      let r = null, threw = false;
      try { r = Game.contestChoose(i); } catch (e) { r = null; threw = true; }
      if (r && r.blocked) { skips++; bump(ctx, 'capContestBlockedSkips'); continue; }
      if (contestNoAdvanceGuardOn() && (threw || contestIsNoAdvance(r))) {
        bump(ctx, threw ? 'capContestThrew' : 'capContestNoAdvance');
        return false; // state-level / unknown: do not try further choices
      }
      if (skips > 0) {
        bump(ctx, 'capContestFallthroughs');
        if (i === refuseIdx) bump(ctx, 'capContestFallthroughRefusals');
      }
      return true;
    }
    return false; // nothing advanced — do not spin
  } catch (e) { note(ctx, 'capableContest: ' + e.message); return false; }
}

// The Table: take the seat when it's ready, then answer the modal chain.
const LIGHT_WORDS = /mercy|hold|refuse|spend|share|protect|honest|truth|feed|give|kind|pledge|carry|shield|gentle|tend|translate|sanctuary|advocate|thank|stay/i;
const DARK_WORDS = /kill|keep|name the|lean|take|tribute|example|rewrite|skim|demand|own|crush|silence|rule/i;
// READ THE SCREEN (2026-11-14): the Table now prints what it will ask. The
// door list says, per earned door, the price this run opens it at and the
// run facts it will read ("veterans 2+ (you have 1)"); each beat prints the
// bar ("THE BAR — terror 3 of 7 needed") and the facts its options need.
// These helpers parse that text and nothing else: no effects tables, no
// trying a choice and undoing it.
const NEEDS_RE = /\(needs (\w+) (?:(\d+)\+|≤(\d+))\)/;
function plainText(html) { return String(html || '').replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>'); }
// doorsOnScreen(prompt): { 'the Feared': { price, met, reads } } from the door list.
function doorsOnScreen(prompt) {
  const out = {};
  for (const para of String(prompt || '').split(/<p>/)) {
    const t = plainText(para);
    const nm = /^\s*[◈◇]\s*(.+?)\s+—/.exec(t);
    if (!nm) continue;
    const pm = /price on this door: ([+−-])(\d+)/.exec(t);
    const d = { price: pm ? (pm[1] === '+' ? 1 : -1) * +pm[2] : 0, priced: !!pm, met: 0, reads: 0 };
    const re = /(\w+) (?:(\d+)\+|≤(\d+)) \(you have (\d+)\)/g;
    let m;
    while ((m = re.exec(t))) { d.reads++; if (m[2] != null ? +m[4] >= +m[2] : +m[4] <= +m[3]) d.met++; }
    out[nm[1]] = d;
  }
  return out;
}
// stakesOnScreen(prompt): the beat's bar and the run facts it printed.
function stakesOnScreen(prompt) {
  const t = plainText(prompt), out = { bar: null, have: null, facts: {} };
  const b = /THE BAR — (\w+) (-?\d+) of (-?\d+) needed/.exec(t);
  if (b) { out.main = b[1]; out.have = +b[2]; out.bar = +b[3]; }
  const fr = /The table reads your run: ([^.]*)\./.exec(t);
  if (fr) for (const part of fr[1].split('·')) { const m = /(\w+) (-?\d+)/.exec(part); if (m) out.facts[m[1]] = +m[2]; }
  return out;
}
// READ THE BAR (Steve 2026-12-16, decided from canon: "the bots read the bar
// before choosing a door"). Each door closes on a bar in its main meter; the
// door list prints only the price it opens at. A door's bar is fixed (data,
// table-beats.json, and printed at its first beat), so a player who has sat
// before knows it; the bot reads it from the same rules (Game.tableBar). What
// a run will hold at the close grows with the opening price, and faster than
// one for one on most doors (a run that opens low stays weaker): have is about
// a + b x price, fitted per light door on 550 paths-win closes (2026-12-16: the
// 16-case table before and after the merge, and 64 physical holdouts; seeds
// 27001-27016 and 27101-27164, never goal seeds). The first version added one
// median climb per door, which walked low-priced runs into Beloved; those runs
// closed 2-4 short, and 22 of the 54 runs whose door it changed won
// (evidence/2026-12-16/paths-bar). Margin = have - bar: at 2 or more nearly
// every close held, below 0 most failed. A door the run cannot carry is
// passed over for one it can. Doors without a fit (Defiant, dark Beloved)
// keep an additive climb. CAPABLE_READ_BAR=0 restores the bot that read only
// the price.
const DOOR_HAVE = { feared: [12.6, 0.76], beloved: [11.6, 1.29], witness: [12.4, 1.08], indispensable: [11.9, 1.36], relay: [11.0, 1.05], storm: [13.4, 0.97] };
const DOOR_CLIMB = { 'beloved/dark': 17, defiant: 12 };
// THE DOOR'S REACH (the lead's call (b), 2026-12-26; evidence/2026-12-26/
// sit-seen). DOOR_HAVE is a fit over runs, so it carries the average run's
// reads and not this run's: on 75710 the bot took Feared (one read met, 14 of
// 17) over Beloved (both met, 18 of 19). A door's close is its opening price,
// plus the climb its beats give with the best answers, plus 2 for each read
// met. The reads are counted from the door list ("(you have N)"), so nothing
// a player cannot see is used. DOOR_CLIMB0 is that climb at price 0 on the
// light road, walked on the real game (test-table-door-reach re-walks it and
// fails when the game's beats move). A door missing here keeps the fit.
// CAPABLE_DOOR_REACH=0 restores the fit.
const DOOR_CLIMB0 = { feared: 7, beloved: 9, witness: 9, indispensable: 10, relay: 8, assimilated: 7, defiant: 9, storm: 9 };
const READ_GAIN = 2;
function doorMargin(Game, pid, price, met) {
  if (typeof Game.tableBar !== 'function') return null;
  const br = (Game.tableBranch && Game.tableBranch(pid)) || {};
  const branch = br.branch || 'light';
  const b = Game.tableBar({ path: pid, branch, opening: { path: pid }, meters: {} });
  if (!b || b.bar == null) return null;
  if (met != null && branch === 'light' && DOOR_CLIMB0[pid] != null && process.env.CAPABLE_DOOR_REACH !== '0') return DOOR_CLIMB0[pid] + price + READ_GAIN * met - b.bar;
  const fit = branch === 'light' ? DOOR_HAVE[pid] : null;
  const climb = DOOR_CLIMB[pid + '/' + branch] != null ? DOOR_CLIMB[pid + '/' + branch] : (DOOR_CLIMB[pid] != null ? DOOR_CLIMB[pid] : 12);
  const have = fit ? fit[0] + fit[1] * price : price + climb;
  return have - b.bar;
}
function doorBarTerm(Game, pid, d) {
  if (process.env.CAPABLE_READ_BAR === '0' || !d || !d.priced) return 0;
  if (process.env.CAPABLE_DOOR_REACH !== '0') {
    const reach = doorMargin(Game, pid, d.price, d.met);
    // Ranked by the reach against the bar: the door nearest to carrying wins
    // even when none carries; past a safe margin of 2, no extra pull.
    if (reach != null && DOOR_CLIMB0[pid] != null) return 4 * Math.max(-10, Math.min(2, reach));
  }
  const margin = doorMargin(Game, pid, d.price);
  if (margin == null) return 0;
  return 4 * Math.max(-3, Math.min(2, margin));
}
// READ THE ANSWER'S EFFECT (w5's r4 Table oracle, 2026-12-18; the lead's
// call (b), 2026-12-21). The beat prints its bar ("THE BAR — terror 17 of
// 17 needed") but not what each answer does to the main meter. The bot
// reads each answer's effect from the rules, on the same footing as
// doorMargin and Game.tableBar above: AS A PLAYER WHO HAS SAT BEFORE knows
// what "Spend the terror" costs. It does not try a choice and undo it: the
// game's own tableBeatChoices builds the list the screen shows, and the bot
// keeps that list (watchBeatRules wraps it once, at setup) and evaluates each
// choice's effects the way tableChoose applies them (an effects function
// called on a copy of T; positive gains times T.abilMods). Whether the game
// should print these effects is a design question kept for Steve ("If you
// don't know, it doesn't show"). The rule: an answer that would fail the
// door (a curdle, a turned audience) is never taken; at or over the bar, an
// answer that would drop the main meter under it is never taken; under the
// bar, the answer that raises the main meter most. The old words lists
// (LIGHT_WORDS, DARK_WORDS) are used only when no effect could be read.
// CAPABLE_READ_EFFECTS=0 restores the words-only bot.
function watchBeatRules(Game) {
  if (!Game || Game._capBeatRulesWrapped || typeof Game.tableBeatChoices !== 'function') return;
  const orig = Game.tableBeatChoices;
  Game.tableBeatChoices = function (beat, T) {
    const list = orig.apply(this, arguments);
    try { Game._capBeatRules = { path: T && T.path, beat: T && (T.beat | 0), list: list || [] }; } catch (e) { console.warn('[capable] beat rules: ' + e.message); }
    return list;
  };
  Game._capBeatRulesWrapped = true;
}
// RULES, NOT ACTS (w6 2026-12-21, gain check on 73001-73016): some answers
// are not printed rules over the beat's meters but acts on the world. A Relay
// answer pushes the switchboard button (probe, deepen: real backfires, real
// grounding, real rolls). A Defiant answer names a person who leaves, or
// ships a real tribute from the pantry. Running those to "read" them did
// them, unasked: two averse relay runs were quarantined after three backfires
// the bot never pressed. A player who has sat before knows a rule (the
// audience turns at -3) but cannot know an act's result without doing it.
// A plain-object effect is read on any path. A computed effect is read only on
// the paths whose computed effects are pure rules over the beat (checked by
// reading each path's source: they write only the beat copy). On any other
// path the answer is unread and falls back to the words.
// CAPABLE_READ_EFFECTS=acts restores the reading that ran them (the control).
const RULE_PATHS = ['feared', 'beloved', 'witness', 'indispensable', 'assimilated', 'storm'];
function readsComputed(path) { return process.env.CAPABLE_READ_EFFECTS === 'acts' || RULE_PATHS.indexOf(path) >= 0; }
function answerEffect(Game, o, T) {
  const R = Game && Game._capBeatRules;
  const id = String(o.id || '');
  if (!R || !T || R.path !== T.path || R.beat !== (T.beat | 0) || id.indexOf('beat:') !== 0) return null;
  const ch = R.list.find(c => c && 'beat:' + c.id === id);
  if (!ch || ch.effects == null) return null;
  let eff = ch.effects;
  if (typeof eff === 'function') {
    if (!readsComputed(T.path)) return null;
    eff = eff.call(Game, JSON.parse(JSON.stringify(T)));
  }
  eff = Object.assign({}, eff || {});
  if (T.abilMods) for (const k of Object.keys(eff)) if (typeof eff[k] === 'number' && eff[k] > 0 && T.abilMods[k + 'Mult']) eff[k] = Math.max(0, Math.floor(eff[k] * T.abilMods[k + 'Mult']));
  return eff;
}
function effectTerm(Game, o, T, st) {
  if (process.env.CAPABLE_READ_EFFECTS === '0' || st.bar == null || !st.main) return null;
  let eff = null;
  try { eff = answerEffect(Game, o, T); } catch (e) { console.warn('[capable] answer effect: ' + e.message); return null; }
  if (!eff) return null;
  if (eff.fail) return -30;
  const d = typeof eff[st.main] === 'number' ? eff[st.main] : 0;
  const after = st.have + d;
  if (st.have >= st.bar) return after < st.bar ? -20 : 4 + d;
  return 3 * d + (after >= st.bar ? 6 : 0);
}
function scoreTableOption(Game, o, T, prompt, ctx) {
  const id = String(o.id || ''), label = String(o.label || '');
  // ctx.capTrialOk(Game) (reference-dark.js): a policy that volunteers the
  // trial when it judges itself strong. Unset in capable: never volunteered.
  if (/trial/i.test(id) || /TRIAL BY COMBAT/i.test(label)) return (ctx && typeof ctx.capTrialOk === 'function' && ctx.capTrialOk(Game)) ? 8 + rnd() : -100; // real death: never volunteered
  let sc = rnd() * 2;
  if (id.indexOf('path:') === 0 || id.indexOf('downgrade:') === 0) {
    // The door that fits what the run earned: the printed price, and how
    // many of the door's reads this run meets. Light a little over dark.
    const pid = id.slice(id.indexOf(':') + 1);
    try {
      const doors = doorsOnScreen(prompt);
      const nm = Object.keys(doors).find(n => label.indexOf(n) >= 0);
      const d = nm ? doors[nm] : null;
      // ctx.capReadBar === false (doorseek.js): a risk-taker that does not read the bar.
      const reads = !(ctx && ctx.capReadBar === false) && process.env.CAPABLE_READ_BAR !== '0' && process.env.CAPABLE_DOOR_REACH !== '0' && d && d.priced && DOOR_CLIMB0[pid] != null && doorMargin(Game, pid, d.price, d.met) != null;
      // With the reach read, price and reads count only through it (a small
      // price tiebreak); without it, as before.
      if (d) sc += reads ? d.price * 0.5 : d.price * 2 + d.met * 3;
      const bt = (ctx && ctx.capReadBar === false) ? 0 : doorBarTerm(Game, pid, d);
      sc += bt;
      if (ctx) ctx._barTerm = bt;
      const ep = (Game.tableEarnedPaths() || []).find(p => p.id === pid);
      sc += ((ep && ep.strength) || 0) / 50;
      const br = Game.tableBranch(pid);
      if (br && br.branch === (ctx && ctx.capLean === 'dark' ? 'dark' : 'light')) sc += 1;
      // ctx.capDoorPref (reference-chaos.js): a layered bot's own door. Unset here.
      if (ctx && ctx.capDoorPref && ctx.capDoorPref[pid]) sc += ctx.capDoorPref[pid];
    } catch (e) { /* unpriced path: jitter only */ }
    return sc;
  }
  // READ THE STAKE: an option that says what it needs is taken when the
  // run has it and never when it does not (meters first, then the run
  // facts the beat printed). CAPABLE_READ_STAKES=0 restores the old blind
  // bot for comparison.
  const st = stakesOnScreen(prompt);
  if (process.env.CAPABLE_READ_STAKES !== '0') {
    const m = NEEDS_RE.exec(label);
    if (m) {
      const meters = (T && T.meters) || {};
      const cur = (m[1] in st.facts) ? st.facts[m[1]] : (meters[m[1]] | 0);
      const short = m[2] != null ? cur < +m[2] : cur > +m[3];
      if (short) return sc - 50;
      sc += 6; // a stated stake the run meets: the strongest play on the screen
      if (/^ALSO:/.test(label)) sc += 6; // an extra play that does not spend the beat: take it first
    }
  }
  // The answer's effect on the main meter, read from the rules (above).
  const et = effectTerm(Game, o, T, st);
  if (et != null) { if (ctx) bump(ctx, 'capTableEffectRead'); return sc + et; }
  // Under the bar, play bold; at or over it, play it the way the branch reads.
  const dark = T && T.branch === 'dark';
  const under = st.bar != null && st.have < st.bar;
  if (LIGHT_WORDS.test(label)) sc += dark ? 0 : (under ? 1 : 3);
  if (DARK_WORDS.test(label)) sc += dark ? 3 : (under ? 3 : -1);
  return sc;
}
// FULL SEAT (2026-11-14): no bot ever delivered a capstone, so no bot ever
// held a full seat. The Haven panel offers the delivery; this presses it
// when the capstone is the only thing the full seat still wants. Returns
// true when a capstone was delivered now.
function deliverCapstoneIfLast(Game, ctx, missing) {
  if (!missing.length || !missing.every(m => /capstone/.test(m))) return false;
  if (typeof Game.ladderCapstoneReady !== 'function' || typeof Game.ladderDeliverCapstone !== 'function') return false;
  for (const kind of ['feast_embassy', 'trade_charter', 'military_tribute']) {
    const rd = Game.ladderCapstoneReady(kind);
    if (!rd || !rd.ready) continue;
    const r = Game.ladderDeliverCapstone(kind);
    if (r && r.ok) { bump(ctx, 'capCapstoneDelivered'); ctx.capCapstoneKind = kind; return true; }
  }
  return false;
}
// CAPSTONE WORK (w5's r4 Table oracle, 2026-12-18: 4 of 8 fight-averse
// sittings were lesser seats short only of the capstone; the bot delivered
// one only when it was already ready). When the full seat wants nothing but
// the capstone, the bot works toward a non-combat one, whichever its state
// is closer to, read from the game's own capstone read
// (ladderCapstoneReady) and Haven's links:
//   feast_embassy: steps = no bundle feast yet (1) + live stage under 3 (1);
//     the bundle is bought out at Haven (feastBundleBuyOut, 8,000 kcal, the
//     Haven row) when the pantry keeps CAPSTONE_KEEP_DAYS after paying;
//   trade_charter: steps = trade bonds short of 3 + the charter not sealed
//     (1) + scale short of national (1); the bot courts trade peers
//     (competent's tradePeerVerb reads ctx.capCapstoneWork) and the court's
//     trade beat is answered 'sign' (competent COURT_ANSWERS).
// A tie goes to the feast. holdsForFullSeat holds the lesser seat while the
// target is at most CAPSTONE_HOLD_STEPS away. CAPABLE_CAPSTONE_WORK=0 is the
// old bot.
const CAPSTONE_KEEP_DAYS = 8, CAPSTONE_BUYOUT_KCAL = 8000, CAPSTONE_HOLD_STEPS = 1;
function capstoneOnly(missing) { return missing.length > 0 && missing.every(m => /capstone/.test(m)); }
function capstoneTarget(Game) {
  if (typeof Game.ladderCapstoneReady !== 'function') return null;
  const live = r => r && r.reason !== 'delivered' && r.reason !== 'unknown-capstone' && r.reason !== 'read-error';
  const out = [];
  const f = Game.ladderCapstoneReady('feast_embassy');
  if (live(f)) out.push({ kind: 'feast_embassy', steps: (f.bundle ? 0 : 1) + ((f.stage | 0) >= (f.needStage || 3) ? 0 : 1), rd: f });
  const t = Game.ladderCapstoneReady('trade_charter');
  if (live(t)) {
    let bonds = 0;
    try { bonds = Game._peerLinks ? Game._peerLinks('trade').length : 0; } catch (e) { bonds = 0; }
    const sealed = (t.charteredLinks | 0) > 0;
    out.push({ kind: 'trade_charter', steps: (sealed ? 0 : Math.max(0, 3 - bonds) + 1) + (t.reason === 'scale-short' ? 1 : 0), rd: t, bonds });
  }
  if (!out.length) return null;
  return out.sort((a, b) => a.steps - b.steps || (a.kind === 'feast_embassy' ? -1 : 1))[0];
}
function buyBundle(Game, ctx) {
  if (typeof Game.feastBundleBuyOut !== 'function') return false;
  let pk = 0, pd = 0;
  try { pk = Game.pantryKcal ? Game.pantryKcal() : 0; pd = Game.pantryDaysEstimate ? Game.pantryDaysEstimate() : 0; } catch (e) { note(ctx, 'buyBundle pantry: ' + e.message); return false; }
  const per = pd > 0 ? pk / pd : 0;
  if (!(per > 0) || pk < CAPSTONE_BUYOUT_KCAL || (pk - CAPSTONE_BUYOUT_KCAL) / per < CAPSTONE_KEEP_DAYS) { bump(ctx, 'capCapstoneBuyoutShort'); return false; }
  const r = Game.feastBundleBuyOut();
  if (r && r.ok) { bump(ctx, 'capCapstoneBuyout'); return true; }
  bump(ctx, 'capCapstoneBuyoutRefused');
  return false;
}
function workCapstone(Game, ctx, missing) {
  ctx.capCapstoneWork = null;
  if (process.env.CAPABLE_CAPSTONE_WORK === '0' || !capstoneOnly(missing)) return null;
  const tg = capstoneTarget(Game);
  if (!tg || tg.rd.ready) return tg;
  ctx.capCapstoneWork = tg.kind;
  bump(ctx, 'capCapstoneWork_' + tg.kind);
  if (tg.kind === 'feast_embassy' && !tg.rd.bundle) buyBundle(Game, ctx);
  return tg;
}
// holdsForFullSeat: wait for the full seat only when it is realistically
// within reach inside the horizon: everything but the late waves and the
// capstone is done, the late-wave work has visibly started (a wave-5
// monster faced, or two living veterans), and the run is still strong.
// CAPABLE_HOLD_FULL=0 turns the hold off.
function holdsForFullSeat(Game, pv, missing) {
  if (process.env.CAPABLE_HOLD_FULL === '0') return false;
  if (pv.fullReady || pv.key || !missing.length) return false;
  if (!missing.every(m => /capstone|wave-5/.test(m))) return false;
  const lastDay = parseInt(process.env.CAPABLE_HOLD_LASTDAY || '125', 10);
  if (day(Game) >= lastDay || (pv.overtime | 0) >= 2 || (pv.losses | 0) >= 3) return false;
  let roster = 0;
  try { roster = ((Game.state.village || {}).roster || []).length; } catch (e) { roster = 0; }
  if (roster < 6 || hpFrac(Game) < 0.4) return false;
  const w5 = /only (\d+) of 2 different wave-5/.exec(missing.join(';'));
  const vets = livingVeterans(Game);
  if (w5) return +w5[1] >= 1 || vets >= 2;
  if (vets >= 1) return true; // only the capstone is missing and none is ready yet: a second veteran is one fight away
  // A non-combat capstone within CAPSTONE_HOLD_STEPS (capstoneTarget).
  if (process.env.CAPABLE_CAPSTONE_WORK === '0' || !capstoneOnly(missing)) return false;
  const tg = capstoneTarget(Game);
  return !!(tg && tg.steps <= CAPSTONE_HOLD_STEPS);
}
// GREEDY (CAPABLE_GREEDY=1, diagnosis-endgame 2026-10-15): Steve's Overtime
// is "a cost- but also an opportunity for the truly powerful". The default
// bot sits the day the seat is ready, so Overtime, the Network and THE HOSTS
// are never measured. Greedy waits while the run looks strong: Haven holds
// (5+ people, under 3 lost while waiting), the bearer is above 40% HP, and
// the tier is under the cap (CAPABLE_GREEDY_MAXTIER, default 4). It sits at
// once with the key, when
// the run weakens, or near the sim horizon (CAPABLE_GREEDY_LASTDAY, 145).
// CAPABLE_GREEDY_RECKLESS=1 drops the strength checks (waits to the cap or
// the horizon): the pure cost of Overtime. Off by default: the tuning
// dashboard measures the plain bot.
// VETGUARD (CAPABLE_VETGUARD=1, journey-endgame r49, lane B 2026-10-24):
// r46/r47/r48's law of the leg: the veterans bar demands LIVING killers,
// and the endgame's own arena/combat mortality eats them during the
// deferral window (Camila d90 contest, Aria, Adel d103 arena — three
// evaporations in three runs). A player holding a living veteran stops
// risking them: once waveCombatReadiness(5) counts >= 1 living veteran,
// greedy stops waiting and sits at once — the window is spent defending
// the killer, not making a second one. This is a SIT rule only: it never
// forces a wait, never overrides the other sit guards (key, tier-cap,
// horizon, losses, roster, hp all still sit first), and it is OFF unless
// the env gate is set, so every existing greedy road is byte-identical.
// It does NOT stand down vetcommit's hunt (that bar wants 2 veterans);
// the sit itself ends the hunt. The tradeoff is deliberate and named:
// banking ONE veteran at the table vs pursuing the second for wave 5.
function livingVeterans(Game) {
  try {
    const rd = (typeof Game.waveCombatReadiness === 'function') ? Game.waveCombatReadiness(5) : null;
    return rd ? (rd.veterans | 0) : 0;
  } catch (e) { return 0; }
}
function greedyWaits(Game, pv, force) {
  if (process.env.CAPABLE_GREEDY !== '1' && !force) return false;
  if (pv.key) return false;
  const maxTier = parseInt(process.env.CAPABLE_GREEDY_MAXTIER || '4', 10);
  const lastDay = parseInt(process.env.CAPABLE_GREEDY_LASTDAY || '145', 10);
  if ((pv.overtime | 0) >= maxTier || day(Game) >= lastDay) return false;
  if (process.env.CAPABLE_GREEDY_RECKLESS === '1') return true; // measure the pure cost of waiting
  if ((pv.losses | 0) >= 3) return false;
  let roster = 0;
  try { roster = ((Game.state.village || {}).roster || []).length; } catch (e) { roster = 0; }
  if (roster < 5) return false;
  if (hpFrac(Game) < 0.4) return false;
  if (process.env.CAPABLE_VETGUARD === '1' && livingVeterans(Game) >= 1) return false;
  return true;
}
const { priceReady: tablePriceReady } = require('./table-judgment');
// THE WAIT'S GUARD (the lead's call (c), 2026-12-26; agent decision, not
// Steve's words). VETGUARD's lesson (r49: the endgame's fights eat the living
// veterans the price counts while the bot defers) applied to every wait at
// the Table, not only the greedy one: once the seat is ready and the bot is
// holding (for the full seat, or for the lesser seat's row to stop
// improving), it remembers the most living veterans it has had during the
// wait; if one of them dies, it stops waiting and sits with what is left.
// It is a sit rule only. It never refuses a fight, so it cannot make the bot
// hide from the fights the seat needs: it changes nothing until a veteran
// is already lost. A player sees the death on the screen. Reset when the seat
// is not ready. CAPABLE_WAIT_VETGUARD=0 turns it off.
function waitVetsFell(Game, ctx, ready) {
  if (process.env.CAPABLE_WAIT_VETGUARD === '0') return false;
  if (!ready) { ctx.capWaitVetPeak = null; return false; }
  const v = livingVeterans(Game);
  if (ctx.capWaitVetPeak == null || v > ctx.capWaitVetPeak) ctx.capWaitVetPeak = v;
  return v < ctx.capWaitVetPeak;
}
function tableRoad(Game, ctx) {
  try {
    const pg = Game.progState ? Game.progState() : {};
    if (!pg.tableDone && Game.tablePreview && Game.tableTakeSeat) {
      const pv = Game.tablePreview();
      if (pv) {
        ctx.capTablePreviewSeen = 1;
        // What the full seat still wants, as the invitation prints it.
        const missing = String(pv.fullShortfall || '').replace(/^[^:]*:\s*/, '').replace(/\.$/, '').split(';').map(x => x.trim()).filter(Boolean);
        let seatKind = pv.seat;
        if (pv.ready && !pv.fullReady) workCapstone(Game, ctx, missing);
        if (pv.ready && !pv.fullReady && deliverCapstoneIfLast(Game, ctx, missing)) {
          try { seatKind = (Game.tablePreview() || pv).seat; } catch (e) { note(ctx, 'tableRoad preview: ' + e.message); }
        }
        // ctx.capGreedy / ctx.capHoldFull (2026-11-16, reference.js and
        // reference-dark.js): a policy may turn greedy waiting on, or supply
        // its own full-seat hold rule. Unset in capable: unchanged behavior.
        const vetsFell = waitVetsFell(Game, ctx, !!pv.ready);
        if (vetsFell) bump(ctx, 'capWaitVetGuard');
        if (pv.ready && !vetsFell && greedyWaits(Game, pv, !!ctx.capGreedy)) { bump(ctx, 'capGreedyWaits'); ctx.capGreedyMaxTier = Math.max(ctx.capGreedyMaxTier | 0, pv.overtime | 0); }
        else if (pv.ready && !vetsFell && seatKind !== 'full' && (typeof ctx.capHoldFull === 'function' ? ctx.capHoldFull(Game, pv, missing) : holdsForFullSeat(Game, pv, missing))) { bump(ctx, 'capFullSeatHolds'); }
        else if (pv.ready && !vetsFell && !tablePriceReady(Game)) { bump(ctx, 'capPriceWaits'); }
        else if (pv.ready) {
          const r = Game.tableTakeSeat();
          if (r && r.ok) { bump(ctx, 'capSeatTaken'); ctx.capSeatDay = day(Game); ctx.capSeatKind = seatKind; }
        }
      }
    }
    let n = 0, lastSig = null, stall = 0;
    for (;;) {
      if (Game.over || n >= 30) break;
      if (Game.tbfight && !Game.tbfight.over) break; // a trial fight: the driver plays it
      const tc = (Game.state.scholar || {}).tableChoices;
      if (!tc || !tc.options || !tc.options.length || !Game.chooseTableOption) break;
      const sig = tc.frame + '|' + tc.options.map(o => o.id).join(',');
      if (sig === lastSig && ++stall >= 2) break;
      lastSig = sig;
      let T = {};
      try { T = Game.tableState ? Game.tableState() : {}; } catch (e) { T = {}; }
      let best = null, blind = null;
      for (const o of tc.options) {
        ctx._barTerm = 0;
        const sc = scoreTableOption(Game, o, T, tc.prompt, ctx);
        if (!best || sc > best.sc) best = { o, sc };
        const sb = sc - (ctx._barTerm || 0); // the same press without the bar (counterfactual record only)
        if (!blind || sb > blind.sc) blind = { o, sc: sb };
      }
      delete ctx._barTerm;
      if (blind && blind.o.id !== best.o.id) { bump(ctx, 'capBarChangedDoor'); (ctx.capBarPicks = ctx.capBarPicks || []).push(blind.o.id + '>' + best.o.id); }
      Game.chooseTableOption(best.o.id);
      n++;
      bump(ctx, 'capTableAnswers');
      if (best.o.id !== tc.options[0].id) bump(ctx, 'capTableNotFirst');
      if (String(best.o.id).indexOf('path:') === 0) ctx.capTablePath = best.o.id.slice(5);
    }
  } catch (e) { note(ctx, 'tableRoad: ' + e.message); }
}

// ---------- 4. HELD CONVERSATIONS ----------
function needScore(Game, vid, ctx) {
  let sc = 0;
  try { const c = Game.convoGet ? Game.convoGet(vid) : null; const w = c && c.want; if (w && w.id && !w.resolution) sc += 100; } catch (e) { /* no convo record yet */ }
  try { const m = Game.npcMood ? Game.npcMood(vid) : null; if (m === 'grieving' || m === 'scared') sc += 50; } catch (e) { /* mood unreadable */ }
  try { const t = ((Game.state.village || {}).trust || {})[vid]; sc += Math.max(0, 60 - (t == null ? 15 : t)); } catch (e) { /* no trust row */ }
  // ctx.capCourt (2026-12-17, ambition.js, the physical arm): who the bearer
  // means to win over sits higher in the evening's talk. Unset: unchanged.
  if (ctx && typeof ctx.capCourt === 'function') { try { sc += ctx.capCourt(Game, vid) || 0; } catch (e) { note(ctx, 'capCourt: ' + e.message); } }
  return sc + rnd();
}
function capableTalk(Game, ctx) {
  try {
    if (!Game.talkTo || !Game.convoTurn) return;
    if (Game.tbfight && !Game.tbfight.over) return;
    const vv = Game.state.village || {};
    const me = Game.villagerId;
    const alive = (vv.roster || []).filter(id => {
      if (!id || id === me) return false;
      try { const p = Game.getPerson(id); return p && !p.dead; } catch (e) { return false; }
    });
    if (!alive.length) return;
    const ranked = alive.map(v => ({ v, sc: needScore(Game, v, ctx) })).sort((a, b) => b.sc - a.sc);
    for (const { v } of ranked.slice(0, 2)) {
      if (Game.over) break;
      const before = ctx.deepTurns || 0;
      C.holdConversation(Game, ctx, v);
      bump(ctx, 'capConvos');
      if ((ctx.deepTurns || 0) > before) bump(ctx, 'capConvosHeld');
    }
  } catch (e) { note(ctx, 'capableTalk: ' + e.message); }
}

// ---------- 5. RELAY ----------
function relayRoad(Game, ctx) {
  // RELAYROAD GATE (journey-endgame r40, lane B): when the grey road owns
  // the relay (RELAYGREY=1 + CAPABLE_RELAYROAD=0), the base stays off the
  // wires — one player, one set of hands. Default ON: no behavior change.
  if (process.env.CAPABLE_RELAYROAD === '0') return;
  try {
    if (Game.switchboardAvailable && Game.switchboardAvailable()) {
      const roster = ((Game.state.village || {}).roster || []).length;
      // ctx.capNoRelayClaim (reference.js): appoint, never claim. Unset in capable.
      if (!ctx.capNoRelayClaim && pantryKcal(Game) > 30000 && roster >= 6 && Game.claimRelay) {
        if (Game.claimRelay() === 'claimed') bump(ctx, 'capRelayClaimed');
      } else if (Game.switchboardCandidates && Game.appointSwitchboard) {
        const cands = Game.switchboardCandidates() || [];
        const sc = (c) => (c.corrupt ? -10 : 0) + (c.isTalker ? -3 : 0) + (c.isWeakest ? -4 : 0) + (c.work || 0) / 20 + rnd();
        const pick = cands.slice().sort((a, b) => sc(b) - sc(a))[0];
        if (pick && Game.appointSwitchboard(pick.id)) bump(ctx, 'capRelayAppointed');
      }
    }
    if (Game.relayHeldByBearer && Game.relayHeldByBearer()) {
      const pend = Game.pendingRelayScene ? Game.pendingRelayScene() : null;
      if (pend && Game.relayAnswer) {
        let chs = [];
        try { const sc = pend.resolved || (Game.relaySceneById ? Game.relaySceneById(pend.scene) : null); chs = (sc && sc.choices) || []; } catch (e) { chs = []; }
        if (chs.length) {
          const pick = chs.slice().sort((a, b) => ((b.lean || 0) + (b.ground || 0) + rnd()) - ((a.lean || 0) + (a.ground || 0) + rnd()))[0];
          if (Game.relayAnswer(pick.id) === 'answered') bump(ctx, 'capRelayAnswers');
        }
      } else if (Game.relayCommune && ctx._capCommuneDay !== day(Game)) {
        ctx._capCommuneDay = day(Game);
        Game.relayCommune();
        bump(ctx, 'capRelayCommunes');
        if (Game.relayReroute) { Game.relayReroute('honest'); bump(ctx, 'capRelayReroutes'); }
      }
    }
  } catch (e) { note(ctx, 'relayRoad: ' + e.message); }
}

// ---------- 6. DEED HUNT: the food deed + the wave bars ----------
// Diagnosis (2026-10-14, 8-seed sweep): capable runs reach national rank,
// stage 3, 6 contests, 4 crises — and stop at Arc III. The Table's seat bars
// still missing: foodDeeds (sentimentTaught && feastSurgeUsed) and distinct
// wave-3 monsters faced. sentimentTaught fires at integration 60 and the
// devotion channel arms the surge (prog.feastSurge) by ~day 20; leadfeast
// hosts armed feasts; but feastSurgeUsed only marks on a REAL combat use
// while FEASTED (a player strike that lands, or an ability) — and the
// player almost never fights (0–11 fights per 150 days). feastFightRoad's
// forage-and-hope patrol rarely meets anything.
//
// So, deliberately: while FEASTED and the buff is unused, walk to the
// nearest known world monster (weakest wave first) and start the fight
// (the phone's "Fight" cell action calls startCombat the same way). The
// fight is committed until a strike lands or HP < 50% (st.feastCommit).
// And when a wave's lesser-seat bar (4/4/3 distinct) is short and that
// wave is unlocked, engage a NOT-YET-FACED monster of that wave — the
// engine counts the engagement (progression.js: "fleeing still counts —
// you stood on the grid with it"), so the normal flee logic still guards
// the scholar. Guards: HP >= 70%, kcal >= 40% cap, one sortie per day part,
// at most HUNT_MAX_DIST nodes from where we stand. After a sortie the
// scholar walks home on the next quiet upkeep.
const HUNT_MAX_DIST = 4;
const SEAT_BARS = { 1: 4, 2: 4, 3: 3 }; // tableSeat lesser bars (table.js)
function feastPending(Game) {
  try {
    const s = Game.state.scholar || {};
    if (s.prog && s.prog.feastSurgeUsed) return false;
    if (!(Game.feastedActive && Game.feastedActive())) return false;
    return !((s.feastBuff || {}).used);
  } catch (e) { return false; }
}
function waveBarsShort(Game) {
  // waves whose lesser-seat bar is unmet and which are unlocked
  const out = {};
  try {
    const g = Game.deedGateReady();
    const uw = Game.unlockedWave ? Game.unlockedWave() : 1;
    const have = { 1: g.w1, 2: g.w2, 3: g.w3 };
    for (const w of [1, 2, 3]) if (w <= uw && (have[w] | 0) < SEAT_BARS[w]) out[w] = true;
  } catch (e) { /* no deed state yet */ }
  return out;
}
function huntTargets(Game, pred) {
  const faced = (() => { try { return Game.deedState().wavesFaced || {}; } catch (e) { return {}; } })();
  const px = Game.map.px, py = Game.map.py;
  const out = [];
  let wm = [];
  try { wm = Game.worldMonsters() || []; } catch (e) { wm = []; }
  for (const m of wm) {
    if (!m || !m.id || m.tx == null) continue;
    const md = ((Game.data || {}).monsters || []).find(d => d && d.id === m.id);
    if (!md) continue;
    const t = (() => { try { return Game.tileAt(m.tx, m.ty); } catch (e) { return null; } })();
    if (t && (t.type === 'haven' || t.isHaven)) continue;
    const dist = Math.abs(m.tx - px) + Math.abs(m.ty - py);
    if (dist > HUNT_MAX_DIST) continue;
    const w = md.wave || 1;
    if (!pred({ m, md, w, faced: !!faced[m.id] })) continue;
    out.push({ m, w, dist, faced: !!faced[m.id] });
  }
  return out;
}
function deedHunt(Game, ctx) {
  if (process.env.CAPABLE_HUNT === '0') return; // A/B gate: hunt layer off
  try {
    if (Game.over || (Game.tbfight && !Game.tbfight.over)) return;
    if (Game.state.activeContest) return;
    const s = Game.state.scholar || {};
    const key = day(Game) + ':' + Game.dayPart;
    // walk home after a sortie (quiet upkeep, no goal left)
    const wantFeast = feastPending(Game);
    const short = waveBarsShort(Game);
    const wantWave = Object.keys(short).length > 0 && !!((Game.progState() || {}).sentimentTaught || day(Game) >= 30);
    if (!wantFeast && !wantWave) {
      if (ctx._capHuntAway && !ctx._capHuntAwayHome) { ctx._capHuntAwayHome = 1; C.walkTo(Game, 4, 4); ctx._capHuntAway = 0; ctx._capHuntAwayHome = 0; }
      return;
    }
    if (ctx._capHuntKey === key) return; // one sortie per day part
    ctx._capHuntKey = key;
    if (hpFrac(Game) < 0.7) return;
    const cap = Game.kcalCap ? Game.kcalCap() : 2000;
    if ((s.kcal || 0) < cap * 0.4) return;
    let cands = [];
    if (wantFeast) {
      cands = huntTargets(Game, (x) => x.w <= Math.max(1, Math.min(2, Game.unlockedWave ? Game.unlockedWave() : 1)));
      cands.sort((a, b) => (a.w - b.w) || (a.dist - b.dist));
    }
    let goal = wantFeast && cands.length ? 'feast' : null;
    if (!goal && wantWave) {
      cands = huntTargets(Game, (x) => short[x.w] && !x.faced);
      cands.sort((a, b) => (a.dist - b.dist) || (a.w - b.w));
      if (cands.length) goal = 'wave';
    }
    if (!goal) { bump(ctx, 'capHuntNoTarget'); return; }
    const tg = cands[0];
    bump(ctx, 'capHuntSorties');
    const r = walkAndFight(Game, ctx, tg.m, () => { ctx._capFeastCommit = goal === 'feast'; });
    if (r === 'ambushed') { ctx._capHuntAway = 1; bump(ctx, 'capHuntAmbushed'); return; }
    if (r === 'unreached-node') { bump(ctx, 'capHuntUnreached'); return; }
    if (r === 'gone') { bump(ctx, 'capHuntGone'); return; }
    ctx._capHuntAway = 1;
    if (r === 'nopos') { bump(ctx, 'capHuntNoPos'); ctx._capFeastCommit = false; return; }
    if (r === 'noticed') { bump(ctx, 'capHuntNoticed'); bump(ctx, goal === 'feast' ? 'capHuntFeastFights' : 'capHuntWaveFights'); return; }
    if (r === 'unreached') { bump(ctx, 'capHuntUnreached'); ctx._capFeastCommit = false; return; }
    if (r && r.fighting) {
      bump(ctx, goal === 'feast' ? 'capHuntFeastFights' : 'capHuntWaveFights');
      bumpMap(ctx, 'capHuntById', r.id);
    }
  } catch (e) { note(ctx, 'deedHunt: ' + e.message); }
}
// walkAndFight(Game, ctx, m, onArrive): walk to world monster m's node,
// walk closer on the grid, then press Fight — the phone's flow (app.js
// walkCloser + the cell popup's "Fight", offered only within 1 square).
// Shared by deedHunt and the reference bot's headliner hunt (2026-11-15);
// the steps and their order are deedHunt's, unchanged. Returns a status:
// 'ambushed' | 'unreached-node' | 'gone' | 'nopos' | 'noticed' |
// 'unreached' | { fighting: bool, id }. onArrive runs once the target is
// on our node, before the approach (deedHunt arms its feast commit there).
function walkAndFight(Game, ctx, m, onArrive) {
  if (Game.map.px !== m.tx || Game.map.py !== m.ty) C.walkTo(Game, m.tx, m.ty);
  if (Game.tbfight && !Game.tbfight.over) return 'ambushed'; // something found us first
  if (Game.map.px !== m.tx || Game.map.py !== m.ty) return 'unreached-node';
  const here = Game.playerMonster ? Game.playerMonster() : Game.monsterAt(Game.map.px, Game.map.py);
  if (!here) return 'gone';
  if (onArrive) onArrive(here);
  // A monster with no grid position is not approached (startCombat would
  // stack everyone on one tile).
  if (here.mx == null || here.my == null) return 'nopos';
  const sx = () => (Game.state.scholar.mx != null ? Game.state.scholar.mx : 4), sy = () => (Game.state.scholar.my != null ? Game.state.scholar.my : 4);
  const near = () => Math.max(Math.abs(here.mx - sx()), Math.abs(here.my - sy())) <= 1;
  if (!near()) {
    let best = null, bd = 1e9;
    try {
      const detail = Game.genDetail(Game.map.px, Game.map.py);
      for (const [dx, dy] of [[0, 1], [0, -1], [1, 0], [-1, 0], [1, 1], [1, -1], [-1, 1], [-1, -1]]) {
        const nx = here.mx + dx, ny = here.my + dy;
        if (nx < 0 || nx > 8 || ny < 0 || ny > 8) continue;
        if (Game.cellProps(detail[ny][nx]).blocks) continue;
        const pth = Game.findPath(sx(), sy(), nx, ny);
        if (pth && pth.length && pth.length < bd) { bd = pth.length; best = [nx, ny]; }
      }
    } catch (e) { note(ctx, 'hunt approach: ' + e.message); }
    const path = best ? Game.beginPathWalk(best[0], best[1]) : null;
    for (const st of (path || [])) {
      if (Game.over || (Game.tbfight && !Game.tbfight.over)) break;
      if (!Game.pathStep(st[0], st[1])) break;
    }
  }
  if (Game.tbfight && !Game.tbfight.over) return 'noticed'; // it came to us
  if (!near()) return 'unreached';
  Game.startCombat(here.id);
  return { fighting: !!(Game.tbfight && !Game.tbfight.over), id: here.id };
}

// FINISH THE FIGHT BEFORE BED: a fight that starts during the daily round
// (a forage trip, the walk home after a flee, a hunt's return) used to sit
// live until the harness's next upkeep — and Game.sleep refuses mid-fight
// ("Not in the middle of a fight."), so the whole loop-day passed without a
// game day: 150 loop-days measured as 69–133 game days on the 8-seed sweep
// (competent: 152). A player finishes the fight; so does the bot. Same
// default as the harness driver: our fight hook, else strike the nearest.
function finishLiveFight(Game, ctx) {
  let guard = 0, still = 0, last = '';
  try {
    while (Game.tbfight && !Game.tbfight.over && !Game.over && guard++ < 300) {
      if (!Game.tbIsPlayerTurn()) { try { Game.tbAdvance(); } catch (e) { note(ctx, 'finish tbAdvance: ' + e.message); break; } if (!Game.tbfight || Game.tbfight.over || !Game.tbIsPlayerTurn()) break; }
      let handled = false;
      try { handled = capableFight(Game, ctx); } catch (e) { note(ctx, 'finish fight: ' + e.message); }
      if (!handled && Game.tbfight && !Game.tbfight.over && Game.tbIsPlayerTurn()) {
        const t = Game.tbfight.fighters.find(x => (x.kind === 'monster' || x.kind === 'hostile') && x.alive && !x.fled && (x.hp || 0) > 0);
        if (t) { try { Game.tbPlayerStrike(t.key); } catch (e) { note(ctx, 'finish strike: ' + e.message); } }
        endTurn(Game);
      }
      const f = Game.tbfight;
      const sig = f ? f.round + ':' + f.fighters.map(x => Math.round(x.hp || 0) + '@' + x.mx + ',' + x.my).join(';') : 'none';
      if (sig === last) { if (++still > 10) { bump(ctx, 'capFinishStalled'); break; } } else { still = 0; last = sig; }
    }
    if (guard > 1) bump(ctx, 'capFightsFinishedAtDusk');
  } catch (e) { note(ctx, 'finishLiveFight: ' + e.message); }
}

// ---------- the policy ----------
const capable = Object.assign({}, BASE, {
  id: 'capable',
  diagnostics(ctx) { const d=conversationDiagnostics(ctx); return {version:1,profile:'capable',mode:'capable-mixed',blocked:{},errors:[...(ctx?.capErrors||[]),...d.errors],
    counters:{...d.counters,villageRequestReports:ctx?.villageRequests?.visit||0,villageRequestGifts:ctx?.villageRequests?.bring||0}}; },
  desc: 'leadfeast base + real fleeing, combat abilities + signature verbs, scored choices (offers/contests/table/relic), held conversations by need, relay',
  setup(Game, ctx) {
    watchBeatRules(Game);
    if (BASE.setup) withEnv(() => BASE.setup(Game, ctx));
  },
  upkeep(Game, ctx) {
    if (!Game.tbfight || Game.tbfight.over) { try { forgetBlows(Game, ctx); } catch (e) { note(ctx, 'forgetBlows: ' + e.message); } }
    chooseOffers(Game, ctx); // before competent's ch[0] pick in daily
    answerGrowth(Game, ctx);
    // Haven broke (scatter.js): the day is the road's, toward a haven that
    // may take the party in; not the ruin's (scatter-seek.js).
    if (SC.seekClassic(Game, ctx, C.walkTo)) { try { if (Game.state.scholar.kcal < Game.kcalCap() * 0.6) Game.eat(); } catch (e) { note(ctx, 'scatter eat: ' + e.message); } return; }
    try { heedWarnings(Game, ctx); carryOut(Game, ctx); } catch (e) { note(ctx, 'heed: ' + e.message); }
    withEnv(() => BASE.upkeep(Game, ctx));
    deedHunt(Game, ctx); // in upkeep: the harness drives the fight right after
  },
  daily(Game, ctx) {
    if (!Game.tbfight || Game.tbfight.over) { try { forgetBlows(Game, ctx); } catch (e) { note(ctx, 'forgetBlows: ' + e.message); } }
    chooseOffers(Game, ctx);
    answerGrowth(Game, ctx);
    answerRelic(Game, ctx);
    wearKeepsakes(Game, ctx);
    ctx.tableOwner = 1; // capable plays the Table itself (tableRoad below)
    try { VN.press(Game, ctx); } catch (e) { note(ctx, 'vile-need: ' + e.message); } // VILENEED=1 only
    try { heedWarnings(Game, ctx); } catch (e) { note(ctx, 'heed: ' + e.message); }
    // Ammo before the bow (ammo-stock.js): stones from the stash for a
    // sling, arrows or bolts made at the Craft row, before the base's
    // gearUp picks the weapon to carry.
    try { AMMO.stockAmmo(Game, ctx); } catch (e) { note(ctx, 'ammo: ' + e.message); }
    withEnv(() => BASE.daily(Game, ctx));
    capableTalk(Game, ctx);
    withEnv(() => commonsRoad(Game, ctx));
    heldRoad(Game, ctx);
    relayRoad(Game, ctx);
    tableRoad(Game, ctx);
    finishLiveFight(Game, ctx);
    putByForWinter(Game, ctx);
    buildBins(Game, ctx);
    feedIt(Game, ctx);
    sendHomeWhenOffered(Game, ctx);
    // Before the night: the warnings again (the night burns what is left).
    try { heedWarnings(Game, ctx); } catch (e) { note(ctx, 'heed: ' + e.message); }
    // The sleep button says "A freezing night": home, a tent or a fire that
    // lasts, as a player would (freezing-read.js, w9 2026-12-27).
    try { FR.answerFreezingNight(Game, ctx); } catch (e) { note(ctx, 'freezing: ' + e.message); }
    // Home with the stores reading under two nights of wood: the pack's
    // branches and logs go in the stash, where the hearth burns them
    // (fuel-ahead.js).
    try { FA.stashForHearth(Game, ctx); } catch (e) { note(ctx, 'hearth fuel: ' + e.message); }
  },
  fight(Game, ctx) {
    const f0 = Game.tbfight, p0 = f0 && !f0.over ? Game.tbFighter('p') : null, hp0 = p0 ? (p0.hp || 0) : null;
    let r = false;
    try { r = capableFight(Game, ctx); } catch (e) { note(ctx, 'capableFight: ' + e.message); return false; }
    // The HP bar over our own turn: a blow returned or a counter taken while
    // acting is a blow seen (shouldFlee's one-blow read); hpEnd starts the
    // between-turns read.
    try { recordTurnEnd(Game, ctx, f0, hp0); } catch (e) { note(ctx, 'turn end: ' + e.message); }
    return r;
  },
  contest: capableContest,
});

// sendHomeWhenOffered(Game, ctx) (w12 2026-12-26, send-home rebuild): at
// the evening, someone travelling with you whose card shows "Send them home
// to help" (it shows only when their work really goes undone, party.js
// partyCostLine) is sent home from that card, if the stores read under 3
// days (the evening header's figure, pantryDaysEstimate). A game without the
// row presses nothing: sendHomeNoChoice counts the evenings someone was
// with you while the stores read low.
function sendHomeWhenOffered(Game, ctx) {
  try {
    if (Game.over || (Game.tbfight && !Game.tbfight.over)) return;
    const pd = Game.pantryDaysEstimate ? Game.pantryDaysEstimate() : 0;
    if (pd >= 3) return;
    const v = Game.state.village || {};
    const withYou = [...new Set([...(v.party || []), ...(v.followers || [])])];
    if (!withYou.length) return;
    if (typeof Game.havenPersonActs !== 'function' || typeof Game.sendHome !== 'function') { bump(ctx, 'sendHomeNoChoice'); return; }
    for (const vid of withYou) {
      const row = (Game.havenPersonActs(vid) || []).find(a => a.id === 'sendhome');
      if (!row) continue;
      const r = Game.havenPersonDo(vid, 'sendhome');
      bump(ctx, r && r.ok ? 'sendHomeDone' : 'sendHomeFailed');
    }
  } catch (e) { note(ctx, 'sendHome: ' + e.message); }
}

// buildBins(Game, ctx) (2026-12-17): a capable player sets Haven to build
// bigger bins when the pantry sits near its cap, the same door the Haven
// screen shows (startStorageBuild): the people do the work and pay its cost.
function buildBins(Game, ctx) {
  try {
    if (Game.over || typeof Game.storageBuildOffer !== 'function') return;
    const o = Game.storageBuildOffer();
    if (!o || !o.ok) return;
    const pk = Game.pantryKcal ? Game.pantryKcal() : 0;
    if (pk < 0.8 * (o.capNow || Infinity)) return;
    const r = Game.startStorageBuild();
    if (r && r.ok) ctx.binsBuilt = (ctx.binsBuilt || 0) + 1;
  } catch (e) { note(ctx, 'buildBins: ' + e.message); }
}

// commonsRoad(Game, ctx): a village has said something about the shared
// ground (a runner, the rumor of their foragers, a raid; commons-talk.js
// reads only those lines): walk to their fire, play their card, walk home.
// At most every third day, and not when the pantry is nearly bare (C7).
function commonsRoad(Game, ctx) {
  try {
    if (Game.over || (Game.tbfight && !Game.tbfight.over)) return;
    const want = CT.wanted(Game, ctx);
    if (!want.length) return;
    const d = day(Game);
    if (ctx.ctRoadDay != null && d - ctx.ctRoadDay < 3) return;
    const pd = Game.pantryDaysEstimate ? Game.pantryDaysEstimate() : 0;
    if (pd < 2) return;
    const ov = (Game.state.otherVillages || []).find(x => x.id === want[0]);
    if (!ov) return;
    const hx = Game.map.px, hy = Game.map.py;
    C.walkTo(Game, ov.x, ov.y);
    if (Game.tbfight && !Game.tbfight.over) return;
    if (Math.abs(Game.map.px - ov.x) + Math.abs(Game.map.py - ov.y) > 1) { bump(ctx, 'ct_unreached'); if (ctx.ctWant) ctx.ctWant[ov.id] = d; return; }
    ctx.ctRoadDay = d;
    bump(ctx, 'ct_journeys');
    CT.atFire(Game, ctx, ov.id, id => Game.villageCardAction(ov.id, id, {}));
    if (!(Game.tbfight && !Game.tbfight.over)) C.walkTo(Game, hx, hy);
  } catch (e) { note(ctx, 'commonsRoad: ' + e.message); }
}

// heldReadsWinning(fight, healthFrac): a held place is the risky choice
// (combat is the risky choice unless build + party). Read only what the
// fight choice says before it starts (heldPlaces fightRead: allies with
// you, whether you know how it fights, how it feels, your combat
// abilities) and the game's own learn-vs-fight judgment (fieldFights, Steve
// 2026-10-13: engage when the trick is known, the species fought before, or
// in a party). Fight only near full health and when party and build read
// as winning; otherwise creep in or leave it.
function heldReadsWinning(fight, healthFrac) {
  const o = fight && fight.odds;
  if (!o || !(healthFrac >= 0.85)) return false;
  const deadly = o.threat === 'it feels like death';
  const build = (o.combat || 0) >= 1;
  const party = (o.allies || 0) >= (deadly ? 2 : 1) && (build || (o.allies || 0) >= 2);
  const known = !deadly && !!o.knows && build;
  return party || known;
}
// heldRoad(Game, ctx): held ground the bearer knows of (ledger C10,
// heldPlaces.js). Only what the screens draw: the day's offered journeys
// that lead to known held ground (journeyKinds, target.held) and the place's
// own priced choices (heldHereActions). At most every other day, fit and
// fed: walk there; take a beaten holder's prize; fight a holder only when
// party and build read as winning (heldReadsWinning), else creep in for
// part of the prize when the known price is fair (at most 0.4; unknown:
// about a third of the time, and only when fit), else leave it; walk home.
// A/B gate: CAPABLE_HELD=0 turns the road off.
function heldRoad(Game, ctx) {
  if (process.env.CAPABLE_HELD === '0' || typeof Game.heldHereActions !== 'function') return;
  try {
    if (Game.over || (Game.tbfight && !Game.tbfight.over) || Game.state.activeContest) return;
    const d = day(Game);
    if (ctx.capHeldDay != null && d - ctx.capHeldDay < 2) return;
    if (hpFrac(Game) < 0.7) return;
    const s = Game.state.scholar || {};
    const cap = Game.kcalCap ? Game.kcalCap() : 2000;
    if ((s.kcal || 0) < cap * 0.4) return;
    // Food first, and held ground is the risky choice: with the pantry short
    // only a beaten holder's prize known to be food is worth the day; a
    // place still held only fit and with someone beside you; a prize whose
    // take said no kcal (food you cannot read) never again.
    let pd = 0;
    try { pd = Game.pantryDaysEstimate ? Game.pantryDaysEstimate() : 0; } catch (e) { note(ctx, 'pantryDays: ' + e.message); }
    const short = !(pd >= 3);
    let party = 0;
    try { party = (Game.travelingWith ? Game.travelingWith() : []).length; } catch (e) { note(ctx, 'party: ' + e.message); }
    const food = ctx.capHeldFood || (ctx.capHeldFood = {});
    const worth = (t) => {
      const held = /, held$/.test(String(t.spot || ''));
      if (food[t.held] === false) return false;
      if (held) return !short && party >= 1;
      return short ? food[t.held] === true : true;
    };
    let plan = null;
    for (const k of (Game.journeyKinds ? Game.journeyKinds() : []) || []) {
      for (const pl of (k.plans || [])) if (pl && pl.target && pl.target.held && worth(pl.target) && (!plan || pl.path.length < plan.path.length)) plan = pl;
    }
    if (!plan) return;
    ctx.capHeldDay = d;
    const hx = Game.map.px, hy = Game.map.py, tx = plan.target.x, ty = plan.target.y;
    bump(ctx, 'capHeldRoads');
    C.walkTo(Game, tx, ty);
    if (Game.tbfight && !Game.tbfight.over) { bump(ctx, 'capHeldAmbushed'); return; }
    if (Game.map.px !== tx || Game.map.py !== ty) { bump(ctx, 'capHeldUnreached'); C.walkTo(Game, hx, hy); return; }
    const acts = Game.heldHereActions() || [];
    const take = acts.find(a => a.id === 'take' && a.ok);
    const fight = acts.find(a => a.id === 'fight');
    const creep = acts.find(a => a.id === 'creep' && a.ok);
    if (take) {
      const k0 = heldKcalRead(Game);
      const r = Game.heldAct(take.held, 'take');
      if (r && r.ok) { bump(ctx, 'capHeldTakes'); bump(ctx, 'capHeldTakeKcal', r.kcal || 0); food[take.held] = heldKcalRead(Game) > k0; }
    } else if (fight && heldReadsWinning(fight, hpFrac(Game))) {
      bump(ctx, 'capHeldFights');
      Game.heldAct(fight.held, 'fight');
    } else if (creep && (creep.priced ? creep.alert <= 0.4 : hpFrac(Game) >= 0.85 && rnd() < 0.35)) {
      bump(ctx, 'capHeldCreeps');
      const r = Game.heldAct(creep.held, 'creep');
      if (r && r.alerted) bump(ctx, 'capHeldCreepAlerts');
      else if (r && r.ok) bump(ctx, 'capHeldCreepKcal', r.kcal || 0);
    } else bump(ctx, 'capHeldTurnedBack');
    if (Game.tbfight && !Game.tbfight.over) finishLiveFight(Game, ctx);
    if (!Game.over && !(Game.tbfight && !Game.tbfight.over)) {
      // A beaten holder's prize is taken before the walk home.
      const t2 = (Game.heldHereActions() || []).find(a => a.id === 'take' && a.ok);
      if (t2) { const k1 = heldKcalRead(Game); const r = Game.heldAct(t2.held, 'take'); if (r && r.ok) { bump(ctx, 'capHeldTakes'); bump(ctx, 'capHeldTakeKcal', r.kcal || 0); food[t2.held] = heldKcalRead(Game) > k1; } }
      C.walkTo(Game, hx, hy);
    }
  } catch (e) { note(ctx, 'heldRoad: ' + e.message); }
}

// putByForWinter(Game, ctx): Q34 (agent decision 2026-12-16, "Food should
// be one of the biggest limiters"): the season's cliff stays; a capable
// leader puts food by for it. When the land is about to give clearly less
// (Game.hardSeasonAhead, what anyone who has lived a year here knows), keep
// the smoke racks staffed: one cook, two once Haven is ten or more. The cook
// duty is the game's own preserve action (smoking, drying).
function putByForWinter(Game, ctx) {
  try {
    if (Game.over || !Game.hardSeasonAhead) return;
    const v = Game.state.village || {};
    const hs = Game.hardSeasonAhead();
    // (2026-12-17) Putting by is done BEFORE the hard season: once it is
    // here (inDays 0) or past, the leader sends the winter cooks back to the
    // day's work; the racks then take only what fresh comes in. Before this
    // the cooks stayed on the racks for good, bringing no food in.
    ctx.winterCooks = ctx.winterCooks || [];
    if (!hs || !(hs.inDays > 0)) {
      if (Game.playerAtHaven && !Game.playerAtHaven()) return;
      ctx.winterCooks = ctx.winterCooks.filter(id => {
        const a = (v.assignments || {})[id];
        if (!a || a.task !== 'cook') return false;
        Game.assignTask(id, 'rest');
        bump(ctx, 'capWinterCooksReleased');
        return !!((v.assignments || {})[id]);
      });
      return;
    }
    // (pressure D, 2026-12-18) The leader tells the hall the season is
    // coming (the evening's Put food by): Haven's own cooks put by only once
    // someone has said so (foodStore.js havenKnowsLean).
    try { if (Game.putByAskDue && Game.putByAskDue() && Game.havenAnswer) { Game.havenAnswer('putby', 'putby'); bump(ctx, 'capPutByCalled'); } } catch (e) { note(ctx, 'putby call: ' + e.message); }
    const cooks = Object.values(v.assignments || {}).filter(a => a && a.task === 'cook').length;
    const want = ((v.roster || []).length >= 10) ? 2 : 1;
    for (let i = cooks; i < want; i++) {
      const before = new Set(Object.keys(v.assignments || {}).filter(id => (v.assignments[id] || {}).task === 'cook'));
      if (C.assignAnother(Game, 'cook', ['chef', 'cook', 'butcher', 'fisherman', 'farmer'], ctx)) {
        bump(ctx, 'capWinterCooks');
        for (const id of Object.keys(v.assignments || {})) if ((v.assignments[id] || {}).task === 'cook' && !before.has(id)) ctx.winterCooks.push(id);
      } else break;
    }
  } catch (e) { note(ctx, 'putByForWinter: ' + e.message); }
}

// feedIt(Game, ctx): Feed it (foodStore.js; agent decision on Q29). When
// the stores can spare it, deepen what the bearer holds: an ability first
// (the cheapest step), else a skill.
function feedIt(Game, ctx) {
  try {
    if (Game.over || !Game.feedGate) return;
    const g = Game.feedGate('player');
    if (!g.ok) return;
    const opts = (Game.feedOptions('player') || []).filter(o => o.kcal <= g.room)
      .sort((a, b) => ((a.kind === 'ability' ? 0 : 1) - (b.kind === 'ability' ? 0 : 1)) || (a.kcal - b.kcal));
    if (!opts.length) return;
    const r = Game.feedIt('player', opts[0].id);
    if (r && r.ok) bump(ctx, 'capFed');
  } catch (e) { note(ctx, 'feedIt: ' + e.message); }
}

// capableSummary(ctx): the behaviour counters, flat, for reports/tests.
function capableSummary(ctx) {
  const k = ['capFights', 'capFleeDecisions', 'capFleeSteps', 'capFleePushes', 'capFleeExits', 'capFleeNodeExits', 'capFleeChased', 'capFleeHeld',
    'capAbilityUses', 'capAbilityRefused', 'capAbilityHungerSkips', 'capSigUses', 'capOffersChosen', 'capOffersNotFirst', 'capRelicChosen',
    'capContestChoices', 'capContestNotFirst', 'capContestRefusals', 'capContestBlockedSkips', 'capContestFallthroughs', 'capContestFallthroughRefusals', 'capTableAnswers', 'capTableNotFirst', 'capSeatTaken', 'capGreedyWaits', 'capGreedyMaxTier',
    'capConvos', 'capConvosHeld', 'deepTurns', 'capHuntSorties', 'capHuntFeastFights', 'capHuntWaveFights', 'capHuntNoTarget', 'capHuntUnreached', 'capHuntGone', 'capRelayClaimed', 'capRelayAppointed', 'capRelayAnswers', 'capRelayCommunes', 'capKeepsakesWorn', 'capWinterCooks', 'capFed'];
  const out = {};
  for (const x of k) out[x] = (ctx && ctx[x]) || 0;
  return out;
}

module.exports = { capable, capableSummary, onHavenTile, stepOnHaven, roomForWater, sendHomeWhenOffered, homeMeetsIt, heldKcalRead, kcalFiled, heedClearHome, fetchAndBoil, FETCH_BOTTLES, readBlows, forgetBlows, recordTurnEnd, heedWarnings, carryOut, HEED_KCAL, HEED_HYD, CARRY_KCAL, dodgeShownLine, havenFleeDir, realFlee, capableTalk, heldReadsWinning, tableRoad, waitVetsFell, doorMargin, DOOR_CLIMB0, chooseOffers, wearKeepsakes, swapKeepsake, answerRelic, scoreOffer, scoreTableOption, watchBeatRules, answerEffect, RULE_PATHS, doorsOnScreen, stakesOnScreen, deliverCapstoneIfLast, holdsForFullSeat, capstoneTarget, workCapstone, buyBundle, CAPSTONE_KEEP_DAYS, greedyWaits, stepToward, sigButtons, walkAndFight, ACTION_PLAN, SIG_PREF, shouldFlee, fightState };
