// policies/reference-chaos.js — the CHAOS reference player (2026-11-19).
//
// Steve 2026-11-19: "Chaos must actually be a viable strategy- how does it
// get you to the table?" This is the reference bot (every R rule and the
// ambition layer) playing the chaos road on the same screens a player has
// (src/js/roads.js). It makes no friends on purpose: it never proposes a
// link, covenant, trade or alliance, so every rung it climbs is chaos's.
//
//   C1 PLUNDER. From day 20, with 5+ people, a war party against a known
//      village Haven is not bound to, not already in disorder, preferring
//      one it has not hit yet; answered PLUNDER. At most once every 8 days.
//   C2 FEUDS. With 3,000+ kcal, set two known neighbours against each other
//      (realm-mates first: it breaks the realm), at most once every 6 days.
//   C3 THE CROWN. The Broken Crown is claimed (ctx.refNationalAnswer).
//   C4 KEEP IT BURNING. Once national by chaos, a deed at least every 12
//      days so the crown holds (C1/C2 cadence, forced when due).
//   C5 BAIT THE TITANS. A located titan is led through rivals (distinct
//      fires, the game's cooldowns) until it needs no more blades than
//      Haven can commit; reference's R36/R62 commit Haven's own and march.
//   Never burns its fuel: no plunder under 5 people or in famine, no feud
//   with a fire under 4 people or in famine (the region must outlive the
//   crown, which holds only while neighbours are in disorder).
//   C6 THE STORM DOOR. At the Table, the Storm is preferred
//      (ctx.capDoorPref).
//
// Counters: ctx.chaos* (chaosSummary). Randomness: none of its own.
'use strict';
const { reference, referenceSummary } = require('./reference');
const A = require('./ambition');

function bump(ctx, k, n) { ctx[k] = (ctx[k] || 0) + (n == null ? 1 : n); }
function bumpMap(ctx, k, key) { const m = ctx[k] || (ctx[k] = {}); m[key] = (m[key] || 0) + 1; }
function note(ctx, msg) {
  const a = ctx.capErrors || (ctx.capErrors = []);
  if (a.length < 40) a.push('chaos ' + String(msg).slice(0, 150));
}
function guard(ctx, name, fn) {
  if (process.env.REFERENCE_OFF && (',' + process.env.REFERENCE_OFF + ',').indexOf(',' + name + ',') >= 0) return undefined;
  try { return fn(); } catch (e) { note(ctx, name + ': ' + (e && e.message)); return undefined; }
}
const has = (Game, fn) => typeof Game[fn] === 'function';
const S = (Game) => Game.state.scholar || {};
const V = (Game) => Game.state.village || {};
const day = (Game) => S(Game).day || 0;
const inFight = (Game) => !!(Game.tbfight && !Game.tbfight.over);
const busy = (Game) => !!(Game.over || inFight(Game) || Game.state.activeContest || S(Game).tableChoices);
function pantryKcal(Game) { return (V(Game).pantry || []).reduce((t, i) => t + (i.kcalEach || 0) * (i.units || 1), 0); }
function atHaven(Game) { return has(Game, 'playerAtHaven') ? !!Game.playerAtHaven() : false; }
function rosterN(Game) { return (V(Game).roster || []).length; }
const knows = (Game, v) => !has(Game, 'knowsVillage') || Game.knowsVillage(v, has(Game, 'playerKnowerId') ? Game.playerKnowerId() : undefined);
function lastDeedDay(Game) { const l = (Game.roadsState ? Game.roadsState().chaosLog : []) || []; return l.length ? l[l.length - 1].day : -1e9; }
function crownDue(Game) { return !!Game.state.chaosRealm && day(Game) - lastDeedDay(Game) >= 12; }

// C1
function plunder(Game, ctx) {
  const st = Game.state;
  if (st.pendingRaid && has(Game, 'answerRaid')) {
    const r = Game.answerRaid('plunder');
    bump(ctx, r && r.kind === 'plunder' ? 'chaosPlunders' : 'chaosPlunderFailed');
    return;
  }
  if (busy(Game) || !has(Game, 'raidVillage') || !has(Game, 'linkWith') || day(Game) < 20 || S(Game).exiled) return;
  if (rosterN(Game) < 5 || !atHaven(Game)) return;
  if (!crownDue(Game) && ctx._chaosRaidDay != null && day(Game) - ctx._chaosRaidDay < 8) return;
  const hit = {}; (Game.chaosVictimsEver ? Game.chaosVictimsEver() : []).forEach(id => { hit[id] = 1; });
  const t = (st.otherVillages || []).filter(v => v && v.id !== 'haven' && !v.extinct && knows(Game, v) && !Game.linkWith(v.id) && (v.population | 0) >= 5 && !v.famine && !(v.disarray && (v.disarray.until | 0) > day(Game)))
    .sort((a, b) => ((hit[a.id] ? 1 : 0) - (hit[b.id] ? 1 : 0)) || ((b.pantryKcal || 0) - (a.pantryKcal || 0)))[0];
  if (!t) { bump(ctx, 'chaosRaidNoTarget'); return; }
  ctx._chaosRaidDay = day(Game);
  const r = Game.raidVillage(t.id);
  bump(ctx, r ? 'chaosRaidsMustered' : 'chaosRaidsRefused');
  if (r) plunder(Game, ctx);
}
// C2
function feuds(Game, ctx) {
  if (busy(Game) || !has(Game, 'sowFeud') || !has(Game, 'feudPairs') || S(Game).exiled) return;
  if (pantryKcal(Game) < 3000) return;
  if (!crownDue(Game) && ctx._chaosFeudDay != null && day(Game) - ctx._chaosFeudDay < 6) return;
  const fps = has(Game, 'foreignPolities') ? Game.foreignPolities() : [];
  const pol = (id) => { const p = fps.find(f => f.primary === id || (f.subs || []).indexOf(id) >= 0); return p ? p.primary : null; };
  // Never burn the fuel: a fire too small or starving is left to recover.
  const alive = (id) => { const v = (Game.state.otherVillages || []).find(x => x.id === id); return !!v && (v.population | 0) >= 4 && !v.famine; };
  const pairs = Game.feudPairs().filter(([a, b]) => !(Game.linkWith(a) || Game.linkWith(b)) && alive(a) && alive(b));
  if (!pairs.length) { bump(ctx, 'chaosFeudNoPair'); return; }
  const fresh = (id) => (Game.villageInDisorder && Game.villageInDisorder(id)) ? 0 : 1;
  pairs.sort((x, y) => ((pol(y[0]) && pol(y[0]) === pol(y[1]) ? 4 : 0) + fresh(y[0]) + fresh(y[1])) - ((pol(x[0]) && pol(x[0]) === pol(x[1]) ? 4 : 0) + fresh(x[0]) + fresh(x[1])));
  ctx._chaosFeudDay = day(Game);
  const r = Game.sowFeud(pairs[0][0], pairs[0][1]);
  bump(ctx, r && r.ok ? 'chaosFeuds' : r && r.caught ? 'chaosFeudsCaught' : 'chaosFeudsFailed');
  if (r && r.brokePolity) bump(ctx, 'chaosRealmsBroken');
}
// C5
function baitTitans(Game, ctx) {
  if (busy(Game) || !has(Game, 'baitTitan') || !has(Game, 'titanCast') || !has(Game, 'titanNeed')) return;
  const ts = Game.state.titans || {};
  for (const tid of Object.values(Game.titanCast() || {})) {
    if ((ts.slain || {})[tid] || !((ts.omens || {})[tid] && ts.omens[tid].stage >= 2)) continue;
    const rd = has(Game, 'titanCallReadiness') ? Game.titanCallReadiness(tid) : null;
    const can = rd ? (rd.alliesProj || 0) + (rd.havenProj || 0) : 3;
    if (Game.titanNeed(tid) <= can) continue;
    const tgt = Game.baitTargets(tid)[0];
    if (!tgt) { bump(ctx, 'chaosBaitNoTarget'); continue; }
    const r = Game.baitTitan(tid, tgt);
    if (r && r.ok) bumpMap(ctx, 'chaosBaits', tid);
  }
}

function chaosSummary(ctx) {
  const out = {};
  for (const [k, v] of Object.entries(ctx || {})) if (k.indexOf('chaos') === 0 && (typeof v === 'number' || (v && typeof v === 'object' && !Array.isArray(v)))) out[k] = v;
  return out;
}

// No friends: the link verbs say no while reference's rules run.
function friendless(Game, fn) {
  const names = ['proposeLink', 'proposeCovenant', 'proposeTrade', 'proposeAlliance'];
  const saved = {};
  for (const n of names) if (typeof Game[n] === 'function') { saved[n] = Game[n]; Game[n] = function () { return null; }; }
  try { return fn(); } finally { for (const n of Object.keys(saved)) Game[n] = saved[n]; }
}

const referenceChaos = Object.assign({}, reference, {
  id: 'reference-chaos',
  desc: 'reference (every R rule + the ambition layer) on the chaos road: no links, plunder, sown feuds, broken realms, baited titans, the Broken Crown and the Storm door',
  setup(Game, ctx) {
    ctx.refNationalAnswer = (G, pn) => (pn.shape === 'chaos' ? 'claim' : null); // C3
    ctx.capDoorPref = { storm: 6 }; // C6
    return reference.setup(Game, ctx);
  },
  diagnostics(ctx) {
    const d = reference.diagnostics(ctx);
    return Object.assign({}, d, { profile: 'reference-chaos', mode: 'reference-chaos', chaos: chaosSummary(ctx) });
  },
  upkeep(Game, ctx) {
    return friendless(Game, () => reference.upkeep(Game, ctx));
  },
  daily(Game, ctx) {
    friendless(Game, () => reference.daily(Game, ctx));
    if (Game.over || inFight(Game)) return;
    guard(ctx, 'plunder', () => plunder(Game, ctx));
    guard(ctx, 'feuds', () => feuds(Game, ctx));
    guard(ctx, 'baitTitans', () => baitTitans(Game, ctx));
  },
});

module.exports = { referenceChaos, chaosSummary, plunder, feuds, baitTitans, friendless, referenceSummary, ambitionSummary: A.ambitionSummary };
