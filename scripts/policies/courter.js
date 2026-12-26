'use strict';
// courter: the courting style (w10 2026-12-25, the lead's order after the
// courting 16). The play-loop bot as it is, with three habits of a player who
// wants to meet neighbours as equals. It reads only what the cards show:
//   1. A villager's link idea. When the card offers "Meet them as equals" and
//      Haven is not going hungry that week (the pantry line holds 7 days), it
//      takes equals. Otherwise, while no understanding with them holds, it
//      answers "Not them. Not now." and keeps courting. Once an understanding
//      holds (the card offers no equals), the play loop answers as before.
//   2. At a neighbour's fire it shares a day's food while they are wary (the
//      card offers food and no codex) and the pantry holds the week. A share
//      raises their trust, and trust is what opens their codex; once the codex
//      is offered, food adds nothing toward equals (betrayal.js
//      villageShareFood moves trust only), so it stops. Once a visit, and not
//      to a village Haven has an understanding or a link with.
//   3. The feast at Haven's fire to a neighbour that thinks well of Haven is
//      the play loop's own (eveningAsks).
// playloop.js and capable.js are unchanged: the style is a filter on the
// talk card's answers (the play loop's evening talk and capable's held
// conversations, which answer most link ideas and rank "Bind them" first),
// the held conversation's chooser hook, and one card action at the fire, put
// between the play loop and the game.
const PL = require('./playloop');

const WEEK = 7;
const SHARE_KCAL = 700;

function pantryDays(Game) {
  try { const st = (Game._fullStatus || Game.status).call(Game); return st && st.pantryDays != null ? st.pantryDays : 0; } catch (e) { return 0; }
}
function bump(ctx, k, n) { ctx[k] = (ctx[k] || 0) + (n == null ? 1 : n); }

// courtPick(Game, choices): the link answer a courting player gives, read off
// the answers, or null to leave them to the play loop.
function courtPick(Game, choices) {
  const ids = (choices || []).map(c => c && c.id);
  if (!ids.some(id => /^link:/.test(String(id)))) return null;
  const eq = ids.includes('link:equals'), no = ids.includes('link:decline');
  const bind = choices.find(c => c && c.id === 'link:accept');
  // "Never equals after" on the bind answer: equals is still to be won.
  const stillToWin = !!bind && /Never equals after/.test(bind.label || '');
  if (eq && pantryDays(Game) >= WEEK) return 'link:equals';
  if ((eq || stillToWin) && no) return 'link:decline';
  return null;
}
// The answers on the talk card, as the courting player would have them: the
// link answers it would not give are not on its list.
function courtAnswers(Game, ctx, choices) {
  const pick = courtPick(Game, choices);
  if (!pick) return choices;
  return choices.filter(c => !/^link:/.test(String(c && c.id)) || c.id === pick);
}
// The held conversation's own chooser hook (conversation-pages.js
// ctx.talkOverride): the courting player answers the link idea first.
function talkOverride(Game, vid, list) {
  const pick = courtPick(Game, list);
  return pick ? (list.find(c => c && c.id === pick) || null) : null;
}

// One share at a neighbour's fire, before whatever the play loop does there.
function shareFirst(Game, ctx, vid) {
  const day = ((Game.state || {}).scholar || {}).day || 0;
  const done = (ctx.crShared = ctx.crShared || {});
  if (done[vid] === day) return;
  done[vid] = day;
  let card = null;
  try { card = Game.villageCard(vid); } catch (e) { return; }
  const acts = (card && card.actions) || [];
  const share = acts.find(a => a.id === 'sharefood' && a.available !== false);
  if (!share || acts.some(a => a.id === 'study') || pantryDays(Game) < WEEK) return;
  try { if (Game.isAllied && Game.isAllied('haven', vid)) return; if (Game.linkWith && Game.linkWith(vid)) return; } catch (e) { return; }
  const kcal = Math.min(SHARE_KCAL, share.giftKcal || SHARE_KCAL);
  Game.villageCardAction(vid, 'sharefood', { giftKcal: kcal });
  bump(ctx, 'crShare'); bump(ctx, 'crShareKcal', kcal);
}

// The game, as the play loop sees it under this style.
function seen(Game, ctx) {
  return new Proxy(Game, {
    get(t, k) {
      if (k === 'convoChoices') return (...a) => { const l = t.convoChoices(...a); return Array.isArray(l) ? courtAnswers(t, ctx, l) : l; };
      if (k === 'convoTurn') return (vid, id, ...a) => { if (id === 'link:equals') bump(ctx, 'crEquals'); if (id === 'link:decline') bump(ctx, 'crNotNow'); return t.convoTurn(vid, id, ...a); };
      if (k === 'havenTalkState') return (...a) => { const ts = t.havenTalkState(...a); return ts && Array.isArray(ts.choices) ? Object.assign({}, ts, { choices: courtAnswers(t, ctx, ts.choices) }) : ts; };
      if (k === 'villageCardAction') return (vid, id, o) => {
        if (id !== 'sharefood') shareFirst(t, ctx, vid);
        else {
          // Once a visit: the play loop's own share after the style's is not made.
          const day = ((t.state || {}).scholar || {}).day || 0, done = (ctx.crShared = ctx.crShared || {});
          if (done[vid] === day) { bump(ctx, 'crShareSkipped'); return null; }
          done[vid] = day;
        }
        return t.villageCardAction(vid, id, o);
      };
      const v = t[k];
      return typeof v === 'function' ? v.bind(t) : v;
    },
  });
}

const courter = Object.assign({}, PL.playloop, {
  id: 'courter',
  desc: 'the play loop, courting: equals when offered and the week is fed, not now while equals is still to be won, food shared at a wary neighbour\'s fire when the week is fed',
});
for (const k of Object.keys(PL.playloop)) {
  if (typeof PL.playloop[k] !== 'function') continue;
  courter[k] = function (Game, ctx, ...rest) {
    if (ctx && typeof ctx === 'object' && !ctx.talkOverride) ctx.talkOverride = talkOverride;
    return PL.playloop[k].call(PL.playloop, Game && typeof Game === 'object' ? seen(Game, ctx || {}) : Game, ctx, ...rest);
  };
}

module.exports = { courter, courtPick, courtAnswers, talkOverride, shareFirst, WEEK };
