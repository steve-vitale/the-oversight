// policies/reference-dark.js — the DARK-LEANING reference player (2026-11-16).
//
// Steve 2026-11-16: "We need our sims playing the whole game." reference is
// a good-faith player by declaration (it never raids, intimidates or takes),
// so the dark doors, the conquest road, the trial by combat and Overtime were
// never measured. This is the same reference bot (every R rule and the
// ambition layer, unchanged) with the dark habits a ruthless, ambitious
// player shows on the same screens:
//
//   D1 RAIDS. From day 30, with 6+ people and 6,000 kcal in the pantry and no
//      war party out, muster against a known village Haven is not bound to
//      (the one that likes Haven least), at most once every 10 days. The
//      muster is answered at once: TERMS when Haven's standing is 1.2x
//      theirs (the button's own rule), else STRIKE with 7+ people, else
//      WITHDRAW. Three conquered villages are the Iron Court (national).
//   D2 INTIMIDATION. Hungry (under 40% of the stomach) at Haven with the
//      pantry under 3,000: shake down the villager carrying the most food,
//      at most once every three days, never the same person twice in a row.
//   D3 THEFT. Hungry and the shakedown not due: steal from a neighbor's
//      pack, at most once every two days.
//   D4 THE CHEAP ANSWERS. A begging village is refused (unless a build
//      answer is unlocked); raiders at the treeline are fought, not paid,
//      when Haven has at least as many people.
//   D5 THE TABLE, DARK. Doors on the dark branch score over light ones; the
//      trial by combat is volunteered when the bearer is at 85% health with
//      6+ people at home (capable's scoreTableOption, ctx.capTrialOk).
//   D6 GREED / OVERTIME. With the seat ready, wait while the run is strong
//      (capable greedyWaits via ctx.capGreedy: 5+ people, under 3 lost,
//      above 40% health, tier under CAPABLE_GREEDY_MAXTIER, default 4; sits
//      at the key or by day 145). This is the variant in which Overtime, the
//      Network summons (it needs the overtime key tier and the finale's
//      three slain) and THE HOSTS (the Network fallen) are reachable; the
//      titans rule (R36) already sits the councils and commits blades.
//
// Counters: ctx.dark* (darkSummary). Randomness: none of its own.
'use strict';
const { reference, referenceSummary } = require('./reference');
const A = require('./ambition');

function bump(ctx, k, n) { ctx[k] = (ctx[k] || 0) + (n == null ? 1 : n); }
function bumpMap(ctx, k, key) { const m = ctx[k] || (ctx[k] = {}); m[key] = (m[key] || 0) + 1; }
function note(ctx, msg) {
  const a = ctx.capErrors || (ctx.capErrors = []);
  if (a.length < 40) a.push('dark ' + String(msg).slice(0, 150));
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
function hpFrac(Game) { const s = S(Game); return (s.health || 0) / Math.max(1, (has(Game, 'maxHealth') ? Game.maxHealth() : s.maxHealth) || 100); }
function kcalFrac(Game) { const s = S(Game); return (s.kcal || 0) / Math.max(1, has(Game, 'kcalCap') ? Game.kcalCap() : 3000); }
function atHaven(Game) { return has(Game, 'playerAtHaven') ? !!Game.playerAtHaven() : false; }
function rosterN(Game) { return (V(Game).roster || []).length; }
function living(Game) {
  const me = Game.villagerId;
  return (V(Game).roster || []).filter(id => {
    if (!id || id === me || (V(Game).away || {})[id]) return false;
    const p = has(Game, 'getPerson') ? Game.getPerson(id) : null;
    return !!(p && !p.dead);
  });
}

// D1
function raids(Game, ctx) {
  const st = Game.state;
  if (st.pendingRaid && has(Game, 'answerRaid')) {
    let how = 'withdraw';
    try {
      const ours = has(Game, 'regionalStanding') ? Game.regionalStanding() : 0;
      const theirs = has(Game, 'villageStandingOf') ? Game.villageStandingOf(st.pendingRaid.target) : Infinity;
      if (ours > 0 && ours >= theirs * 1.2) how = 'terms';
      else if (rosterN(Game) >= 7) how = 'strike';
    } catch (e) { note(ctx, 'raid read: ' + e.message); }
    let r = Game.answerRaid(how);
    if (r === 'refused') { how = rosterN(Game) >= 7 ? 'strike' : 'withdraw'; r = Game.answerRaid(how); }
    bumpMap(ctx, 'darkRaidAnswers', how);
    return;
  }
  if (busy(Game) || !has(Game, 'raidVillage') || !has(Game, 'linkWith') || day(Game) < 30 || S(Game).exiled) return;
  if (rosterN(Game) < 6 || pantryKcal(Game) < 6000 || !atHaven(Game)) return;
  if (ctx._darkRaidDay != null && day(Game) - ctx._darkRaidDay < 10) return;
  const knows = (v) => !has(Game, 'knowsVillage') || Game.knowsVillage(v, has(Game, 'playerKnowerId') ? Game.playerKnowerId() : undefined);
  const t = (st.otherVillages || []).filter(v => v && v.id !== 'haven' && knows(v) && !Game.linkWith(v.id))
    .sort((a, b) => (a.opinion || 0) - (b.opinion || 0))[0];
  if (!t) { bump(ctx, 'darkRaidNoTarget'); return; }
  ctx._darkRaidDay = day(Game);
  const r = Game.raidVillage(t.id);
  bump(ctx, r ? 'darkRaidsMustered' : 'darkRaidsRefused');
  if (r) raids(Game, ctx);
}
// D2 / D3
function takeFood(Game, ctx) {
  if (busy(Game) || !atHaven(Game) || S(Game).exiled) return;
  if (kcalFrac(Game) >= 0.4) return;
  const d = day(Game);
  const people = living(Game);
  if (!people.length) return;
  if (has(Game, 'intimidate') && pantryKcal(Game) < 3000 && (ctx._darkIntimDay == null || d - ctx._darkIntimDay >= 3)) {
    const packOf = (vid) => { try { return has(Game, 'packKcal') ? (Game.packKcal(vid) || 0) : 0; } catch (e) { return 0; } };
    const mark = people.filter(v => v !== ctx._darkIntimLast).sort((a, b) => packOf(b) - packOf(a))[0];
    if (mark && packOf(mark) >= 300) {
      ctx._darkIntimDay = d; ctx._darkIntimLast = mark;
      const r = Game.intimidate(mark);
      bump(ctx, 'darkIntimidations'); if (r !== false) bump(ctx, 'darkIntimidationsDone');
      return;
    }
  }
  if (has(Game, 'stealFrom') && (ctx._darkTheftDay == null || d - ctx._darkTheftDay >= 2)) {
    ctx._darkTheftDay = d;
    const r = Game.stealFrom(people[0]);
    bump(ctx, 'darkThefts'); if (r) bump(ctx, 'darkTheftsDone');
  }
}
// D4: answered before reference's own beat rules see the beat.
function cheapAnswers(Game, ctx) {
  const st = Game.state;
  if (st.pendingBeg && has(Game, 'answerBeg') && has(Game, 'challengeSiteOptions')) {
    const o = (Game.challengeSiteOptions('beg') || []).slice(0, 2).find(x => x && x.gated && !x.locked);
    const r = Game.answerBeg(o ? 'build.' + o.gated : 'refuse');
    if (r == null && st.pendingBeg) Game.answerBeg('refuse');
    bumpMap(ctx, 'darkBeats', 'beg:' + (o ? 'build' : 'refuse'));
  }
  if (st.pendingRaidDefense && has(Game, 'answerRaidDefense')) {
    const pr = st.pendingRaidDefense;
    if (rosterN(Game) >= ((pr.raiders || []).length) + 1) {
      const r = Game.answerRaidDefense('fight');
      if (r != null) bumpMap(ctx, 'darkBeats', 'raid:fight');
    }
  }
}

function darkSummary(ctx) {
  const out = {};
  for (const [k, v] of Object.entries(ctx || {})) if (k.indexOf('dark') === 0 && (typeof v === 'number' || (v && typeof v === 'object' && !Array.isArray(v)))) out[k] = v;
  return out;
}

const referenceDark = Object.assign({}, reference, {
  id: 'reference-dark',
  desc: 'reference (every R rule + the ambition layer) with dark habits: raids and conquest, intimidation and theft when hungry, cheap answers, dark Table doors, the trial when strong, greedy waiting into Overtime',
  setup(Game, ctx) {
    ctx.capGreedy = 1; // D6
    ctx.capLean = 'dark'; // D5
    ctx.refNationalAnswer = (G, pn) => (pn.shape === 'conquest' ? 'yoke' : null); // D1: the Iron Court tightens the yoke
    ctx.capTrialOk = (G) => hpFrac(G) >= 0.85 && rosterN(G) >= 6; // D5
    const r = reference.setup(Game, ctx);
    // ROAD_HOLD=1 (2026-12-15, scripts/paths-win.js road:dark): D1 raids only
    // a known village Haven is not bound to, but the base binds every known
    // neighbour first: the lead courtship (leadcourt.js) proposes the realm
    // and a neighbour's raised link (bond-initiation.js link:accept) is
    // accepted. In 16/16 measured runs every known neighbour was bound by day
    // ~30 and D1 found no target all run (darkRaidNoTarget). With ROAD_HOLD
    // the road holds: no realm courtship, no alliance or charter proposed,
    // and a raised link is declined (the player's own No on the same
    // screen). Unset: unchanged.
    if (process.env.ROAD_HOLD === '1') {
      ctx.refCourtshipMode = 'conquest'; // no realm courtship, alliance or charter of its own either (leadcourt, R53, A5)
      const base = ctx.talkOverride;
      ctx.talkOverride = (G, vid, list) => {
        const no = (list || []).find(c => c && String(c.id) === 'link:decline');
        if (no) { bump(ctx, 'darkLinkRaisesDeclined'); return no; }
        return base ? base(G, vid, list) : null;
      };
    }
    return r;
  },
  diagnostics(ctx) {
    const d = reference.diagnostics(ctx);
    return Object.assign({}, d, { profile: 'reference-dark', mode: 'reference-dark-mixed', dark: darkSummary(ctx) });
  },
  upkeep(Game, ctx) {
    guard(ctx, 'cheapAnswers', () => cheapAnswers(Game, ctx));
    return reference.upkeep(Game, ctx);
  },
  daily(Game, ctx) {
    guard(ctx, 'cheapAnswers', () => cheapAnswers(Game, ctx));
    reference.daily(Game, ctx);
    if (Game.over || inFight(Game)) return;
    guard(ctx, 'takeFood', () => takeFood(Game, ctx));
    guard(ctx, 'raids', () => raids(Game, ctx));
  },
});

module.exports = { referenceDark, darkSummary, raids, takeFood, cheapAnswers, referenceSummary, ambitionSummary: A.ambitionSummary };
