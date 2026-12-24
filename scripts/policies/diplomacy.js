// policies/diplomacy.js — the play-loop player who works the neighbours.
// The coordinator's census (2026-12-23): no bot formed leagues, trade
// routes or raids within 120 days, so those systems had no eval coverage.
// This bot plays every day the way the play-loop bot does (playloop.js,
// the same screens and SURFACE), and adds the neighbours, read only off
// what a player is shown:
//   - at a neighbour's fire (its village card, betrayal.js villageCard):
//     study their codex when the card offers it (they know your face),
//     share a day's food when the pack carries it and Haven's stores are
//     deep, before the play loop's own talk;
//   - at Haven's fire (havenGatherings, the neighbours rows): a village
//     whose row says "They think well of us" is asked into a covenant
//     (a league of equals) until two stand, then a trade league (routes);
//     one proposal an evening, the same village once a fortnight;
//   - a village whose row says "They think poorly of us" is mustered
//     against when Haven is the bigger fire (its card says "N people";
//     Haven's own roster) and the stores carry three days of a party away;
//     with Haven's stores under two days, any neighbour that does not think
//     well of us and is the smaller fire (their stores carried home, the
//     party plunders and leaves); at most one war party a month;
//   - a villager who raises a link to a neighbour (the talk's "All right.
//     Let's ask them.", bond-initiation.js) makes Haven that village's
//     head; the play loop says yes to every raise, and every neighbour it
//     knew was bound that way (132 head links in 32 runs, census
//     2026-12-23), so no village was left free for a league. Once Haven
//     holds a link (a grain row at its fire) a raise is answered "Not them.
//     Not now.", the same conversation's other choice;
//   - the asks (havenAsks): a rival's envoy is paid when Haven can carry
//     the tribute a week and stay deep, else sent home; a war party offers
//     terms first and strikes only with three fighters or more, else
//     withdraws; a counter-offer is accepted; a league's call for help is
//     answered with people when Haven has them, else refused aloud.
// Hidden numbers (opinion, trust, standing scores, their stores) are never
// read: only the rows, cards and the evening header's pantry days. No coin
// (Steve 2026-12-17, "very few things in this should be 'dice' driven").
'use strict';
const PL = require('./playloop');

const { playloop, SURFACE } = PL;
const surface = PL.field.surface;

const HEAD_MAX = 1, COVENANTS = 2, PROPOSE_GAP = 14, MUSTER_GAP = 30, DEEP_DAYS = 6, SHARE_DAYS = 8, PARTY_MIN = 3;

function bump(ctx, k, n) { ctx[k] = (ctx[k] || 0) + (n == null ? 1 : n); }
function note(ctx, msg) { (ctx.dpErrors = ctx.dpErrors || []).push(msg); if (ctx.dpErrors.length > 50) ctx.dpErrors.shift(); }
const today = P => (P.st().scholar || {}).day || 0;
const pantryDays = P => { const st = P.status() || {}; return st.pantryDays == null ? 0 : st.pantryDays; };
const rosterNow = P => (P.status() || {}).rosterCount || 0;
const peopleOn = card => { const m = /(\d+) people/.exec((card && card.sub) || ''); return m ? +m[1] : null; };

// At a neighbour's fire: the card's courting buttons, once a visit.
function courtAtFire(P, ctx, villageId) {
  const tv = villageId || (ctx.plToday && ctx.plToday.target && ctx.plToday.target.village);
  if (!tv) return;
  const seen = ctx.dpFireDay || (ctx.dpFireDay = {});
  if (seen[tv] === today(P)) return;
  const card = P.villageCard(tv);
  if (!card || !(card.actions || []).length) return; // not at their fire yet
  seen[tv] = today(P);
  const has = id => (card.actions || []).find(a => a.id === id);
  const studied = ctx.dpStudied || (ctx.dpStudied = {});
  if (has('study') && !studied[tv]) { P.villageCardAction(tv, 'study', {}); studied[tv] = today(P); bump(ctx, 'dpStudy'); }
  const share = (card.actions || []).find(a => a.id === 'sharefood' && a.giftKcal === 700);
  if (share && pantryDays(P) >= SHARE_DAYS) { P.villageCardAction(tv, 'sharefood', { giftKcal: 700 }); bump(ctx, 'dpShareFood'); }
  bump(ctx, 'dpFires');
}

// At Haven's fire: the neighbours rows.
function neighbours(P, ctx) {
  const gs = P.havenGatherings() || [];
  const row = id => gs.find(y => y.id === id && y.ok !== false);
  const d = today(P);
  const known = gs.filter(y => /^bow:/.test(y.id)).map(y => ({ vid: y.id.slice(4), sub: y.sub || '' }));
  bump(ctx, 'dpKnownSeen', known.length);
  const asked = ctx.dpAsked || (ctx.dpAsked = {});
  const leagues = ctx.dpLeagues || (ctx.dpLeagues = { covenant: 0, trade: 0 });
  const press = (x, k) => { const r = P.havenGatherDo(x.id); bump(ctx, 'dp_' + k); if (r && r.ok) bump(ctx, 'dpOk_' + k); return r; };
  // The links Haven holds, by the rows they bring: a covenant shows the
  // league granary rows; every link a grain row.
  leagues.covenant = Math.max(leagues.covenant, gs.some(y => /^pool:/.test(y.id)) ? 1 : 0);
  // Warm: one proposal an evening.
  for (const k of known.filter(n => /think well of us/.test(n.sub))) {
    if (d - (asked[k.vid] ?? -99) < PROPOSE_GAP) continue;
    const kind = leagues.covenant < COVENANTS ? 'covenant' : 'trade';
    const x = row(kind + ':' + k.vid) || row((kind === 'covenant' ? 'trade:' : 'covenant:') + k.vid);
    if (!x) continue;
    asked[k.vid] = d;
    press(x, x.id.split(':')[0]);
    // The row is gone once bound (havenGatherings offers proposals only to
    // villages Haven is not linked with): that is how a player knows.
    const after = (P.havenGatherings() || []);
    if (!after.some(y => y.id === x.id)) { leagues[x.id.split(':')[0]]++; bump(ctx, 'dpFormed_' + x.id.split(':')[0]); }
    break;
  }
  // Cold: a war party, when Haven is the bigger fire and can spare the days.
  const last = ctx.dpMusterDay == null ? -99 : ctx.dpMusterDay;
  const hungry = pantryDays(P) < 2;
  if (d - last >= MUSTER_GAP && (pantryDays(P) >= 3 || hungry)) {
    // Cold first; with Haven's stores nearly bare, any neighbour that does
    // not think well of us (their stores carried home).
    const targets = known.filter(n => /think poorly of us/.test(n.sub)).concat(hungry ? known.filter(n => !/think (well|poorly) of us/.test(n.sub)) : []);
    for (const k of targets) {
      const x = row('muster:' + k.vid);
      const theirs = peopleOn(P.villageCard(k.vid));
      if (!x || theirs == null || rosterNow(P) <= theirs) continue;
      ctx.dpMusterDay = d;
      press(x, 'muster');
      ctx.dpMusterHungry = hungry;
      break;
    }
  }
}

// The asks the neighbours bring, answered before the play loop's evening.
function envoys(P, ctx) {
  const seen = {};
  for (let i = 0; i < 4 && !P.over() && !P.inCombat(); i++) {
    const a = (P.havenAsks() || []).find(x => !seen[x.id] && ['tribute', 'warparty', 'counter', 'link'].includes(x.kind));
    if (!a) return;
    seen[a.id] = 1;
    const open = (a.choices || []).filter(c => c.ok !== false);
    const by = id => open.find(c => c.id === id);
    let c = null;
    if (a.kind === 'tribute') {
      const m = /~([\d,]+) kcal a week/.exec(a.text || ''), kcal = m ? +m[1].replace(/,/g, '') : null;
      const st = P.status() || {}, per = st.pantryDays > 0 ? (P.view.pantryKcal() || 0) / st.pantryDays : 0;
      // Paid when a week's tribute leaves Haven deep (its days after paying).
      c = (kcal != null && per > 0 && pantryDays(P) - kcal / per >= DEEP_DAYS && by('pay')) || by('refuse');
    } else if (a.kind === 'warparty') {
      const m = /: (\d+) fighter/.exec(a.text || ''), n = m ? +m[1] : 0;
      const tried = ctx.dpTermsTried || (ctx.dpTermsTried = {});
      if (!tried[a.id] && by('terms')) { tried[a.id] = today(P); c = by('terms'); }
      else c = (ctx.dpMusterHungry && n >= 2 && by('plunder')) || (n >= PARTY_MIN && by('strike')) || by('withdraw');
    } else if (a.kind === 'counter') {
      c = by('accept');
    } else if (a.kind === 'link') {
      if (by('send')) c = rosterNow(P) >= 6 ? by('send') : by('refuse');
      else continue; // the play loop answers the link's other asks
    }
    if (!c) continue;
    const r = P.havenAnswer(a.id, c.id);
    bump(ctx, 'dpAsk_' + a.kind + '_' + c.id);
    if (r && r.ok) bump(ctx, 'dpAskOk_' + a.kind);
  }
}

// The talk's raise: the play loop picks the conversation's first new
// choice; this player, once Haven holds HEAD_MAX links, takes the raise's
// decline on the same screen instead.
function raiseAnswer(P, vid, choiceId, ctx) {
  if (choiceId !== 'link:accept') return choiceId;
  const held = (P.havenGatherings() || []).filter(y => /^grain:/.test(y.id)).length;
  const ts = P.havenTalkState(vid);
  const no = ts && (ts.choices || []).find(c => c.id === 'link:decline');
  if (held >= HEAD_MAX && no) { bump(ctx, 'dpRaiseDeclined'); return 'link:decline'; }
  bump(ctx, 'dpRaiseAccepted');
  return choiceId;
}

const diplomacy = Object.assign({}, playloop, {
  id: 'diplomacy',
  desc: 'the play loop plus the neighbours: courts at their fires, covenants and trade leagues with the warm, a war party against the cold when Haven is the bigger fire, and the envoys, calls and war parties answered, all read off the rows and cards a player sees',
  SURFACE,
  honorsArms: [],
  setup(Game, ctx) {
    const r = playloop.setup(Game, ctx);
    // The conversation screen's reply button (havenLife.js havenTalkReply),
    // answered by this player's reading of the raise.
    const reply = Game.havenTalkReply;
    if (typeof reply === 'function' && !reply.dpWrapped) {
      const wrapped = function (vid, choiceId) {
        let c = choiceId;
        try { c = raiseAnswer(surface(Game), vid, choiceId, ctx); } catch (e) { note(ctx, 'raise: ' + e.message); }
        return reply.call(this, vid, c);
      };
      wrapped.dpWrapped = true;
      Game.havenTalkReply = wrapped;
    }
    // The village card's buttons (betrayal.js villageCardAction): when the
    // play loop sits to talk at a neighbour's fire, this player first
    // studies and shares on the same card (courtAtFire).
    const act = Game.villageCardAction;
    if (typeof act === 'function' && !act.dpWrapped) {
      const wrappedAct = function (villageId, actionId, opts) {
        if (actionId === 'talk') { try { courtAtFire(surface(Game), ctx, villageId); } catch (e) { note(ctx, 'court: ' + e.message); } }
        return act.call(this, villageId, actionId, opts);
      };
      wrappedAct.dpWrapped = true;
      Game.villageCardAction = wrappedAct;
    }
    return r;
  },
  daily(Game, ctx) {
    const P = surface(Game);
    try {
      if (!P.over() && !P.inCombat() && P.journeyAtHome() && !P.st().journey) { neighbours(P, ctx); envoys(P, ctx); }
    } catch (e) { note(ctx, 'neighbours: ' + e.message); }
    return playloop.daily(Game, ctx);
  },
});

function diplomacySummary(ctx) {
  const out = {};
  for (const [k, v] of Object.entries(ctx || {})) if (/^dp[A-Z_]/.test(k) && typeof v === 'number') out[k] = v;
  return out;
}

module.exports = { diplomacy, diplomacySummary, courtAtFire, neighbours, envoys, raiseAnswer, HEAD_MAX, COVENANTS, PROPOSE_GAP, MUSTER_GAP };
