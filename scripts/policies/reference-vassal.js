'use strict';
// reference-vassal (2026-12-16): the reference bot on the VASSAL road.
//
// Agent decision Q24 (2026-12-16): "build a vassal-road bot so bowing to a
// neighbour is played in simulation". The whole-game census
// (evidence/2026-11-20/whole-game/README.md) found no current bot that bows:
// a primary's demands, tribute, the calls a primary's realm makes and the
// Binding (the belong road's national beat) never fired in the sims.
//
// Converted, not new: the courtship is belongseek.js's (2026-10-12, on the
// old competent/scalecourt base), ported onto the reference controller the
// way reference-league.js ported the league road: propose Haven as the
// SUBORDINATE of the strongest known fire (the primary of the largest
// foreign realm first), answer the counter honestly, pay the week's tribute
// first (arrears 0 is the Binding's bar), honour the primary's calls, ride
// the consolidator once (belongseek v3: never break a bond the bearer cannot
// re-court, only when the re-court clears the bar), and at the Binding swear
// (or serve when the pantry is thin). Every verb is a player's verb with its
// real cost.
//
// What this bot gives up (the road it is not on): Haven heads no realm,
// proposes no alliance and no charter of its own (ctx.refCourtshipMode
// 'peer' turns off the reference bot's realm courtship, R53 alliances and
// A5 charters), and a neighbour who raises a village link (which would make
// Haven their HEAD, bond-initiation.js link:accept) is declined, the
// player's own No on the same screen (as reference-league's ROAD_HOLD).
// Everything else the reference bot does is unchanged.
const { reference, referenceSummary } = require('./reference');
const A = require('./ambition');

const has = (Game, fn) => typeof Game[fn] === 'function';
const S = (Game) => Game.state.scholar || {};
const day = (Game) => S(Game).day || 0;
const inFight = (Game) => !!(Game.tbfight && !Game.tbfight.over);
const busy = (Game) => !!(Game.over || inFight(Game) || Game.state.activeContest || S(Game).tableChoices);
const pantryKcal = (Game) => { try { return Game.pantryKcal ? Game.pantryKcal() : 0; } catch (e) { return 0; } };
const bump = (ctx, k, n) => { ctx[k] = (ctx[k] || 0) + (n || 1); };
const bumpMap = (ctx, k, key) => { const m = ctx[k] || (ctx[k] = {}); m[key] = (m[key] || 0) + 1; };
const guard = (ctx, name, fn) => { try { fn(); } catch (e) { (ctx.vassalErrors = ctx.vassalErrors || []).push(name + ': ' + String(e && e.message).slice(0, 120)); } };
const canPropose = (Game) => { const s = S(Game); return !s.exiled && !s.joinedVillage; };
const standingOf = (Game, vid) => { try { return Game.villageStandingOf ? (Game.villageStandingOf(vid) || 0) : 0; } catch (e) { return 0; } };

// The Haven-subordinate link (the belong road's bond), if any.
function subLink(Game) {
  if (!has(Game, 'hierarchyState')) return null;
  return (Game.hierarchyState() || []).find(l => l && l.status === 'active' && l.subordinate === 'haven' && !l.kind) || null;
}

// belongseek detScore: the deterministic part of judgeLink for an
// asSubordinate offer (38 + min(20, rep/2) + opinion/2 + 10 + 8 generous).
function detScore(Game, targetId, trib) {
  const ov = (Game.state.otherVillages || []).find(v => v && v.id === targetId);
  const opinion = ov ? (ov.opinion || 0) : 0;
  let repS = 0;
  try { const rep = Game.representative && Game.representative(); if (rep) repS = rep.standing || 0; } catch (e) { repS = 0; }
  return 38 + Math.min(20, repS / 2) + opinion / 2 + 10 + ((trib >= 3000 && opinion >= 5) ? 8 : 0);
}

// belongseek pickTarget: the primary of the largest known foreign realm,
// else the strongest known fire; never one already linked or with a shut door.
function pickTarget(Game) {
  const kid = has(Game, 'playerKnowerId') ? Game.playerKnowerId() : undefined;
  const known = (Game.state.otherVillages || []).filter(v => v && v.id !== 'haven' && !v.extinct &&
    (!has(Game, 'knowsVillage') || Game.knowsVillage(v, kid)) && !(has(Game, 'linkWith') && Game.linkWith(v.id)) && (v.opinion || 0) > -15);
  if (!known.length) return null;
  let fps = [];
  try { fps = (has(Game, 'foreignPolities') && Game.foreignPolities()) || []; } catch (e) { fps = []; }
  for (const f of fps.filter(f => f && f.primary && (f.subs || []).length).sort((a, b) => (b.subs || []).length - (a.subs || []).length)) {
    const v = known.find(x => x.id === f.primary);
    if (v) return v;
  }
  return known.sort((a, b) => standingOf(Game, b.id) - standingOf(Game, a.id))[0] || null;
}

const TRIBUTE_OFFER = 5000; // belongseek's offer; the counter band names max(offer, 6000)

// V1 the counter: accept when the pantry can carry six weeks of their terms;
// otherwise walk rather than promise what Haven cannot pay (belongseek).
function answerCounter(Game, ctx) {
  const c = Game.state.pendingCounter;
  if (!c || !c.asSubordinate || c.kind || !has(Game, 'answerCounter')) return;
  const trib = c.tributeKcalPerWeek || 6000;
  const how = pantryKcal(Game) > Math.max(30000, trib * 6) ? 'accept' : 'walk';
  Game.answerCounter(how);
  bumpMap(ctx, 'vassalCounter', how);
}

// V2 courtship: from day 20, one bond at a time, a week between knocks on
// the same door. The food behind the words is the reference bot's own
// codex visits (ambition A5b courtAFire) while opinion is short.
function court(Game, ctx) {
  if (day(Game) < 20 || !has(Game, 'proposeLink')) return;
  if (busy(Game)) { bump(ctx, 'vassalCourtBusy'); return; }
  if (!canPropose(Game)) { bump(ctx, 'vassalCourtCannot'); return; }
  const st = Game.state;
  // A first accord left waiting blocks every new proposal (coverage
  // 2026-12-16: 0 proposals in 16 runs, the accord pending for weeks). The
  // player answers it on the same screen: a gift when the pantry carries
  // it, else Haven's face at their fire.
  if (st.pendingAccord && has(Game, 'answerAccord')) {
    const how = pantryKcal(Game) > 6000 ? 'gift' : 'visit';
    Game.answerAccord(how);
    bumpMap(ctx, 'vassalAccord', how);
  }
  if (subLink(Game)) return;
  if (st.pendingCounter || st.pendingAccord || st.pendingNational) { bumpMap(ctx, 'vassalCourtPending', st.pendingCounter ? 'counter' : st.pendingAccord ? 'accord' : 'national'); return; }
  if (pantryKcal(Game) <= 12000) { bump(ctx, 'vassalCourtPoor'); return; }
  const t = pickTarget(Game);
  if (!t) { bump(ctx, 'vassalNoTarget'); A.courtAFire(Game, ctx); return; }
  const cool = ctx._vassalCool || (ctx._vassalCool = {});
  if ((cool[t.id] || -99) + 7 > day(Game)) return;
  // after a switch, no cold ask into a likely decline (belongseek v3)
  if (ctx.vassalSwitched && detScore(Game, t.id, TRIBUTE_OFFER) < 50) { bump(ctx, 'vassalRetryWaiting'); A.courtAFire(Game, ctx); return; }
  cool[t.id] = day(Game);
  const r = Game.proposeLink(t.id, { asSubordinate: true, tributeKcalPerWeek: TRIBUTE_OFFER });
  bump(ctx, 'vassalProposals');
  const formed = subLink(Game);
  if (formed) { bump(ctx, 'vassalBonds'); ctx.vassalBondDay = ctx.vassalBondDay || day(Game); ctx.vassalPrimary = formed.primary; }
  else bumpMap(ctx, 'vassalProposalResults', r === 'counter' ? 'counter' : 'declined');
  if (r === 'counter') answerCounter(Game, ctx);
  if (!formed && subLink(Game)) { bump(ctx, 'vassalBonds'); ctx.vassalBondDay = ctx.vassalBondDay || day(Game); ctx.vassalPrimary = subLink(Game).primary; }
}

// V3 the bond's weekly life: tribute first (when the pantry can carry two
// weeks of it), the primary's calls honoured, and the record kept.
function serve(Game, ctx) {
  const link = subLink(Game);
  if (!link) return;
  const week = has(Game, '_week') ? Game._week() : 0;
  const once = ctx._vassalDay !== day(Game);
  ctx._vassalDay = day(Game);
  if (once) {
    bump(ctx, 'vassalBondDays');
    if ((link.arrears || 0) > 0) bump(ctx, 'vassalArrearsDays');
  }
  ctx.vassalTrustMax = Math.max(ctx.vassalTrustMax || 0, link.trust || 0);
  if (link.tributePaidWeek !== week && ctx._vassalPaidWeek !== week && has(Game, 'payTribute')) {
    const trib = link.tributeKcalPerWeek || 4000;
    if (pantryKcal(Game) > trib * 2) {
      const paid = Game.payTribute(link.id);
      ctx._vassalPaidWeek = week;
      bump(ctx, (link.tributePaidWeek === week) ? 'vassalTributeWeeksPaid' : 'vassalTributeShort');
      bump(ctx, 'vassalTributeKcal', paid || 0);
    } else if (ctx._vassalPoorWeek !== week) { ctx._vassalPoorWeek = week; bump(ctx, 'vassalTributeUnpaidWeeks'); }
  }
  if (link.pendingDemand && has(Game, 'answerDemand')) {
    const kind = link.pendingDemand.kind;
    Game.answerDemand(link.id, true);
    bumpMap(ctx, 'vassalDemands', kind);
  }
  if (link.pendingDefense && has(Game, 'answerDefenseCall')) { Game.answerDefenseCall(link.id, 'send'); bump(ctx, 'vassalDefenseCalls'); }
  if (link.pendingTradeCall && has(Game, 'answerTradeCall')) { Game.answerTradeCall(link.id, 'send'); bump(ctx, 'vassalTradeCalls'); }
  // the Binding's bar, read as the engine reads it (hierarchy.js _belongPolity)
  try {
    const bp = has(Game, '_belongPolity') ? Game._belongPolity() : null;
    if (bp && (bp.size || 0) >= 4 && (link.trust || 0) >= 50 && !(link.arrears > 0) && day(Game) - (link.day || 0) >= 14) {
      if (!ctx.vassalBindingReadyDay) ctx.vassalBindingReadyDay = day(Game);
      if (once) bump(ctx, 'vassalBindingReadyDays');
    }
    if (bp) ctx.vassalRealmSizeMax = Math.max(ctx.vassalRealmSizeMax || 0, bp.size || 0);
  } catch (e) { (ctx.vassalErrors = ctx.vassalErrors || []).push('binding bar: ' + e.message); }
}

// V4 ride the consolidator (belongseek, v3 gates): once, after day 55 and
// 21 days of bond, when another fire's realm holds 4+ while ours is short,
// walk away cleanly and court the rising power, but only when the bearer
// can propose and the re-court clears the bar (det 55; 45 after day 85).
function rideConsolidator(Game, ctx) {
  if (ctx.vassalSwitched || day(Game) < 55 || !has(Game, 'foreignPolities') || !has(Game, 'breakLink')) return;
  const link = subLink(Game);
  if (!link || day(Game) - (link.day || 0) < 21) return;
  let ourSize = 0, best = null, bestSize = 0;
  for (const f of (Game.foreignPolities() || [])) {
    if (!f || !f.primary) continue;
    const sz = 2 + (f.subs || []).length;
    if (f.primary === link.primary) ourSize = sz;
    if (sz > bestSize) { bestSize = sz; best = f; }
  }
  if (!best || best.primary === link.primary || bestSize < 4 || ourSize >= 4) return;
  if (!canPropose(Game)) { bump(ctx, 'vassalSwitchBlockedExile'); return; }
  const det = detScore(Game, best.primary, TRIBUTE_OFFER);
  if (det < 55 && day(Game) < 85) { bump(ctx, 'vassalSwitchWaiting'); return; }
  if (det < 45) { bump(ctx, 'vassalSwitchBlockedScore'); return; }
  Game.breakLink(link.id, 'walked');
  ctx.vassalSwitched = link.primary + '->' + best.primary;
  (ctx._vassalCool = ctx._vassalCool || {})[best.primary] = -99;
}

function vassalSummary(ctx) {
  const out = {};
  for (const [k, v] of Object.entries(ctx || {})) if (k.indexOf('vassal') === 0 && k !== 'vassalErrors') out[k] = v;
  return out;
}

const referenceVassal = Object.assign({}, reference, {
  id: 'reference-vassal',
  desc: 'reference (every R rule + the ambition layer) on the vassal road: Haven bows to the strongest known fire, pays tribute, honours the primary\'s calls, rides the consolidator once and swears (or serves) at the Binding',
  setup(Game, ctx) {
    ctx.refCourtshipMode = 'peer'; // no realm, alliance or charter of Haven's own (see header)
    ctx.refNationalAnswer = (G, pn) => {
      const shape = pn.shape || (pn.led ? 'lead' : 'belong');
      bumpMap(ctx, 'vassalNationalStaged', shape);
      if (shape !== 'belong') return null;
      const how = pantryKcal(G) >= 5000 ? 'swear' : 'serve';
      bumpMap(ctx, 'vassalBinding', how);
      if (!ctx.vassalBindingDay) ctx.vassalBindingDay = day(G);
      return how;
    };
    const r = reference.setup(Game, ctx);
    const base = ctx.talkOverride;
    ctx.talkOverride = (G, vid, list) => {
      const no = (list || []).find(c => c && String(c.id) === 'link:decline');
      if (no) { bump(ctx, 'vassalHeadshipDeclined'); return no; }
      return base ? base(G, vid, list) : null;
    };
    return r;
  },
  diagnostics(ctx) {
    const d = reference.diagnostics(ctx);
    return Object.assign({}, d, { profile: 'reference-vassal', mode: 'reference-vassal', vassal: vassalSummary(ctx), errors: [...(d.errors || []), ...(ctx.vassalErrors || [])].slice(0, 40) });
  },
  daily(Game, ctx) {
    // the bond's own mail first, so the reference bot's thresholds (it
    // honours a demand only on 8,000 kcal, walks a counter under 6,000)
    // never answer for the vassal
    guard(ctx, 'counter', () => answerCounter(Game, ctx));
    guard(ctx, 'serve', () => serve(Game, ctx));
    reference.daily(Game, ctx);
    if (Game.over || inFight(Game)) return;
    guard(ctx, 'ride', () => rideConsolidator(Game, ctx));
    guard(ctx, 'court', () => court(Game, ctx));
    guard(ctx, 'serve2', () => serve(Game, ctx));
  },
});

module.exports = { referenceVassal, vassalSummary, subLink, detScore, pickTarget, court, serve, answerCounter, rideConsolidator, referenceSummary };
