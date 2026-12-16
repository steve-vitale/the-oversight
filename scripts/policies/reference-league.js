'use strict';
// reference-league (2026-11-20): the reference bot on the LEAGUE road.
//
// The cooperative road has two shapes at the national rung (hierarchy.js
// _nationalPolity): a realm Haven heads (lead), or a league of equals
// (covenant) / a charter of traders (trade). The reference bot only ever
// courted the realm, so covenants, the shared granary, mutual defense,
// trade calls, the charter and both league national beats were never
// played (census 2026-11-20: proposeCovenant, answerDefenseCall,
// drawLeaguePool and the league answers had zero calls in 36 runs).
//
// This bot keeps every reference rule, but Haven never proposes itself as
// anyone's head. Instead it courts neighbours with food until they know
// Haven, proposes covenants (equals), then trade charters, answers the
// calls those links bring, and at the national beat founds the pool (or
// swears the war-pact when Haven is the stronger fire) or signs the
// charter. Every verb is a player's verb with its real cost.
const { reference, referenceSummary } = require('./reference');
const A = require('./ambition');

const has = (Game, fn) => typeof Game[fn] === 'function';
const S = (Game) => Game.state.scholar || {};
const V = (Game) => Game.state.village || {};
const day = (Game) => S(Game).day || 0;
const inFight = (Game) => !!(Game.tbfight && !Game.tbfight.over);
const busy = (Game) => !!(Game.over || inFight(Game) || Game.state.activeContest || S(Game).tableChoices);
const pantryKcal = (Game) => { try { return Game.pantryKcal ? Game.pantryKcal() : 0; } catch (e) { return 0; } };
const bump = (ctx, k, n) => { ctx[k] = (ctx[k] || 0) + (n || 1); };
const guard = (ctx, name, fn) => { try { fn(); } catch (e) { (ctx.leagueErrors = ctx.leagueErrors || []).push(name + ': ' + String(e && e.message).slice(0, 120)); } };
const knows = (Game, v) => !has(Game, 'knowsVillage') || Game.knowsVillage(v, has(Game, 'playerKnowerId') ? Game.playerKnowerId() : undefined);

// L1 courtship: a neighbour that barely knows Haven gets food, weekly,
// while the pantry can carry it. L2: a known neighbour is offered a
// covenant until three stand, then a trade charter.
function court(Game, ctx) {
  if (busy(Game) || day(Game) < 20 || !has(Game, 'hierarchyState')) return;
  const links = (Game.hierarchyState() || []).filter(l => l && l.status === 'active');
  const peers = (kind) => links.filter(l => l.kind === kind).length;
  const linked = (vid) => links.some(l => l.a === vid || l.b === vid || l.primary === vid || l.subordinate === vid);
  const cands = (Game.state.otherVillages || []).filter(v => v && v.id !== 'haven' && !v.extinct && knows(Game, v) && !linked(v.id));
  ctx._leagueCool = ctx._leagueCool || {};
  bump(ctx, 'leagueCourtChecks');
  if (!cands.length) { bump(ctx, 'leagueNoKnownUnlinkedNeighbor'); return; }
  for (const v of cands.sort((a, b) => (b.opinion || 0) - (a.opinion || 0))) {
    if ((ctx._leagueCool[v.id] || -99) + 7 > day(Game)) continue;
    if ((v.opinion || 0) < 10) {
      if (has(Game, 'aidVillage') && pantryKcal(Game) > 12000) { ctx._leagueCool[v.id] = day(Game); Game.aidVillage(v.id, 2000); bump(ctx, 'leagueCourtGifts'); return; }
      continue;
    }
    ctx._leagueCool[v.id] = day(Game);
    const kind = peers('covenant') < 3 ? 'covenant' : (peers('trade') < 3 ? 'trade' : null);
    if (!kind) return;
    const before = new Set((Game.hierarchyState() || []).map(l => l.id));
    const r = kind === 'covenant' ? (has(Game, 'proposeCovenant') && Game.proposeCovenant(v.id)) : (has(Game, 'proposeTrade') && Game.proposeTrade(v.id));
    bump(ctx, kind === 'covenant' ? 'leagueCovenantAsks' : 'leagueTradeAsks');
    // 'counter' is a negotiation, not a formed link. Read actual membership.
    const formed = (Game.hierarchyState() || []).some(l => !before.has(l.id) && l.status === 'active' && l.kind === kind && (l.a === v.id || l.b === v.id));
    if (formed) bump(ctx, kind === 'covenant' ? 'leagueCovenantsFormed' : 'leagueTradesFormed');
    else bump(ctx, r === 'counter' ? 'leagueCounters' : 'leagueProposalRefusals');
    return;
  }
  // The same paid, known-neighbor visit used by the reference controller.
  // Gifts alone do not establish the courtship knowledge/opinion we need.
  A.courtAFire(Game, ctx);
}

// L3: answer what a league asks. Mutual defense is answered with people
// when Haven can spare them; the shared granary is drawn in famine.
function answerLeague(Game, ctx) {
  if (busy(Game) || !has(Game, 'hierarchyState')) return;
  for (const l of (Game.hierarchyState() || [])) {
    if (!l || l.status !== 'active') continue;
    if (l.pendingDefense && has(Game, 'answerDefenseCall')) {
      const how = (V(Game).roster || []).length >= 6 ? 'send' : 'refuse';
      Game.answerDefenseCall(l.id, how); bump(ctx, how === 'send' ? 'leagueDefenseSent' : 'leagueDefenseRefused');
    }
  }
  const pool = Game.state.leaguePoolKcal || 0;
  if (pool > 0 && pantryKcal(Game) < 2000 && has(Game, 'drawLeaguePool')) { Game.drawLeaguePool(Math.min(pool, 6000)); bump(ctx, 'leaguePoolDraws'); }
}

function leagueSummary(ctx) {
  const out = {};
  for (const [k, v] of Object.entries(ctx || {})) if (k.indexOf('league') === 0 && typeof v === 'number') out[k] = v;
  return out;
}

const referenceLeague = Object.assign({}, reference, {
  id: 'reference-league',
  desc: 'reference (every R rule + the ambition layer) on the league road: no realm, covenants and trade charters, mutual defense, the shared granary and the league national beats',
  setup(Game, ctx) {
    ctx.refCourtshipMode = 'peer';
    // L4: the national beat. A league founds its pool (or, when Haven is
    // the stronger fire, swears the war-pact); a charter is signed.
    ctx.refNationalAnswer = (G, pn) => {
      if (pn.shape === 'covenant') return ((V(G).roster || []).length >= 10 ? 'pact' : 'pool');
      if (pn.shape === 'trade') return 'sign';
      return null;
    };
    const r = reference.setup(Game, ctx);
    // ROAD_HOLD=1 (2026-12-15, scripts/paths-win.js road:league): a neighbour
    // who raises a village link (bond-initiation.js link:accept) makes Haven
    // that village's HEAD (proposeLink), the realm this bot never proposes.
    // In 16/16 measured runs every known neighbour was bound that way by day
    // ~30, so no covenant was ever possible. With ROAD_HOLD the raise is
    // declined (the player's own No on the same screen). Unset: unchanged.
    if (process.env.ROAD_HOLD === '1') {
      const base = ctx.talkOverride;
      ctx.talkOverride = (G, vid, list) => {
        const no = (list || []).find(c => c && String(c.id) === 'link:decline');
        if (no) { bump(ctx, 'leagueLinkRaisesDeclined'); return no; }
        return base ? base(G, vid, list) : null;
      };
    }
    return r;
  },
  diagnostics(ctx) {
    const d = reference.diagnostics(ctx);
    return Object.assign({}, d, { profile: 'reference-league', mode: 'reference-league', league: leagueSummary(ctx), errors:[...(d.errors||[]),...(ctx.leagueErrors||[])].slice(0,40) });
  },
  daily(Game, ctx) {
    reference.daily(Game, ctx);
    if (Game.over || inFight(Game)) return;
    guard(ctx, 'court', () => court(Game, ctx));
    guard(ctx, 'answerLeague', () => answerLeague(Game, ctx));
  },
});

module.exports = { referenceLeague, leagueSummary, court, answerLeague, referenceSummary, ambitionSummary: A.ambitionSummary };
