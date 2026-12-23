'use strict';
// scatter-seek.js: how a bot plays the scattering (src/js/scatter.js; Steve
// 2026-12-16: "... get auto added to a party and hope they can find a New
// Haven that will adopt them before they die to monsters or starve.").
// A player on the road reads the scatter screen: the havens they know and
// what each might say (scatterOutlook), walks to the most hopeful one, and
// asks at its fire through its card ("Ask them to take you in", with food
// when the pack can spare it). This module reads only that list and that
// card; never the score behind the words.
//
// target(Game, ctx): the haven to walk to: fewest named troubles first
//   (scatterPeril), then "will take you in", then
//   "likely", "might", "only if you bring food", nearest first; a haven that
//   turned the party away is skipped.
// seekClassic(Game, ctx, walkTo): the classic bots (capable and those built
//   on it): walk there, ask at the fire. Returns true while scattered (the
//   day is the road's, not the ruin's).
// seekPlan(P, ctx): the play-loop bot's dawn: the Visit route to the target.
// askHere(P, ctx, villageId): at the target's fire, press the card's ask.
// Counted in ctx (sc_*).

const WORD_RANK = { 'will take you in': 0, 'likely to take you in': 1, 'might take you in': 2, 'only if you bring food': 3, 'unlikely to': 4, 'will turn you away': 5, 'turned you away': 9 };
function bump(ctx, k) { ctx[k] = (ctx[k] || 0) + 1; }

function target(list) {
  const ok = (list || []).filter(o => o && (WORD_RANK[o.word] == null || WORD_RANK[o.word] < 9));
  // A player reads the trouble the screen names at each fire (a beast at
  // their door, hunger, a feud: scatterPeril) before the word.
  ok.sort((a, b) => ((a.peril || []).length - (b.peril || []).length) || (WORD_RANK[a.word] || 0) - (WORD_RANK[b.word] || 0) || a.dist - b.dist);
  return ok[0] || null;
}
function giftFor(pack) { return pack >= 1500 ? 700 : 0; }

function cardAsk(card) {
  const acts = (card && card.actions) || [];
  return acts.filter(a => a && a.id === 'askin');
}

function seekClassic(Game, ctx, walkTo) {
  if (!Game.scatterActive || !Game.scatterActive()) return false;
  if (Game.over || (Game.tbfight && !Game.tbfight.over)) return true;
  bump(ctx, 'sc_days');
  const t = target(Game.scatterOutlook());
  if (!t) { bump(ctx, 'sc_noTarget'); return true; }
  const far = () => Math.abs(Game.map.px - t.x) + Math.abs(Game.map.py - t.y);
  if (far() > 1) { try { walkTo(Game, t.x, t.y); } catch (e) { bump(ctx, 'sc_walkErr'); } bump(ctx, 'sc_walks'); }
  if (Game.over || (Game.tbfight && !Game.tbfight.over)) return true;
  if (far() > 1) { bump(ctx, 'sc_unreached'); return true; }
  const asks = cardAsk(Game.villageCard(t.id));
  if (!asks.length) { bump(ctx, 'sc_noAsk'); return true; }
  let pack = 0;
  try { pack = Game.playerPackKcal ? Game.playerPackKcal() : 0; } catch (e) { pack = 0; }
  // A hungry haven's card sizes the food that opens the door: lay it down.
  const sized = asks.find(x => (x.giftKcal || 0) > 0 && x.giftKcal !== 700);
  const g = giftFor(pack);
  const a = sized || asks.find(x => (x.giftKcal || 0) === g) || asks[0];
  const r = Game.villageCardAction(t.id, 'askin', { giftKcal: a.giftKcal || 0 });
  bump(ctx, 'sc_ask_' + String(r));
  return true;
}

function seekPlan(P, ctx) {
  if (!P.scatterActive || !P.scatterActive()) return null;
  bump(ctx, 'sc_days');
  const t = target(P.scatterOutlook());
  if (!t) { bump(ctx, 'sc_noTarget'); return null; }
  const vk = (P.journeyKinds() || []).find(k => k.id === 'visit');
  const plan = vk && vk.plans.find(p => p.target && p.target.village === t.id);
  if (plan) { bump(ctx, 'sc_journeys'); return { id: 'visit', plans: [plan] }; }
  // At their fire already, or the way is not known yet: ask here, or forage.
  bump(ctx, 'sc_noRoute');
  return null;
}

function askHere(P, ctx, villageId) {
  if (!P.scatterActive || !P.scatterActive()) return false;
  const asks = cardAsk(P.villageCard(villageId));
  if (!asks.length) { bump(ctx, 'sc_noAsk'); return false; }
  // The card offers food only when the pack holds it: offer it.
  const a = asks.find(x => (x.giftKcal || 0) > 0) || asks[0];
  const r = P.villageCardAction(villageId, 'askin', { giftKcal: a.giftKcal || 0 });
  bump(ctx, 'sc_ask_' + String(r));
  return true;
}

function scatterSummary(ctx) {
  const out = {};
  for (const [k, v] of Object.entries(ctx || {})) if (k.indexOf('sc_') === 0 && typeof v === 'number') out[k] = v;
  return out;
}

module.exports = { target, seekClassic, seekPlan, askHere, scatterSummary, WORD_RANK };
