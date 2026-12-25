// AS RUN (w9, 2026-12-24): committed exactly as w8's hunger panel ran it (the
// failed hunger 64: seeds 79301-79364, 120 days, SIM_LANDING=varied, ARM=none,
// base lead/next cf4615110d, HPF agent/w8-hunger 99752f64f3, run by
// scripts/hprobe2.js from w8's scratch copy D:/owtmp/w8/share). Only this
// header was added, so the results that rest on it can be repeated. Its
// eating is capable's (competent.js competentEat).
// capable-answers (w8 2026-12-23, hunger panel arm): the capable bot, plus
// answering a neighbour's envoy the way a careful player would: pay when
// Haven still holds AFFORD_DAYS of its measured burn after paying, else send
// them home. Everything else is the capable bot unchanged.
'use strict';
const base = require('./capable');
const cap = base.capable;
const AFFORD_DAYS = 5; // the play-loop bot's own affordability line
function answer(G, ctx) {
  let qs = [];
  try { qs = G.rivalDemands ? G.rivalDemands() : []; } catch (e) { console.warn('[capable-answers] demands', e && e.message); return; }
  for (const q of qs) {
    let have = 0, burn = 0;
    try { have = G.pantryKcalLive ? G.pantryKcalLive() : (G.pantryKcal ? G.pantryKcal() : 0); } catch (e) { console.warn('[capable-answers] have', e && e.message); }
    try { burn = G.pantryDaysEstimate ? (have / Math.max(0.01, G.pantryDaysEstimate() || 0)) : 0; } catch (e) { burn = 0; }
    if (!(burn > 0)) { const n = ((G.state.village || {}).roster || []).length + 1; burn = n * 2000; }
    const pay = have - q.kcal >= AFFORD_DAYS * burn;
    try { G.answerRivalDemand(q.villageId, pay ? 'pay' : 'refuse'); ctx.caPaid = (ctx.caPaid || 0) + (pay ? 1 : 0); ctx.caRefused = (ctx.caRefused || 0) + (pay ? 0 : 1); } catch (e) { console.warn('[capable-answers] answer', e && e.message); }
  }
}
// THE WEEK'S TRIBUTE CARD (w8 2026-12-25, the lead's rule, fidelity only):
// a careful player answers the week when it is due. Pay when Haven keeps
// AFFORD_DAYS of its measured burn after paying; under 3 nights now, send
// someone to ask for time (the card's other answer, hands, when a hard
// master offers no time); otherwise pay part. Before this the bot never
// answered, so every week was silence.
const ASK_UNDER = 3;
function answerWeeks(G, ctx) {
  let due = [];
  try { due = G.tributeWeekDue ? G.tributeWeekDue() : []; } catch (e) { console.warn('[capable-answers] weeks', e && e.message); return; }
  for (const l of due) {
    let card = null;
    try { card = G.tributeWeekCard(l); } catch (e) { console.warn('[capable-answers] card', e && e.message); continue; }
    const by = id => (card.choices || []).find(c => c.id === id && c.ok);
    let nights = 0, burn = 0;
    try { nights = G.pantryDaysEstimate ? (G.pantryDaysEstimate() || 0) : 0; } catch (e) { console.warn('[capable-answers] nights', e && e.message); }
    try { burn = nights > 0 ? G._tributeShelf() / nights : 0; } catch (e) { console.warn('[capable-answers] burn', e && e.message); }
    if (!(burn > 0)) { const n = ((G.state.village || {}).roster || []).length + 1; burn = n * 2000; }
    const owed = Math.max(0, Math.round((l.tributeKcalPerWeek || 0) - ((l.tributeWeek === G._week()) ? (l.tributePaidKcal || 0) : 0)));
    let shelf = 0; try { shelf = G._tributeShelf(); } catch (e) { console.warn('[capable-answers] shelf', e && e.message); }
    let pick = null;
    if (by('pay') && shelf - owed >= AFFORD_DAYS * burn) pick = 'pay';
    else if (nights < ASK_UNDER) pick = by('time') ? 'time' : by('hands') ? 'hands' : null;
    else pick = by('part') ? 'part' : null;
    if (!pick) { ctx.caWeekSilent = (ctx.caWeekSilent || 0) + 1; continue; }
    try { const r = G.answerTributeWeek(l.id, pick); const k = 'caWeek_' + pick + (r && r.ok ? '' : '_refused'); ctx[k] = (ctx[k] || 0) + 1; } catch (e) { console.warn('[capable-answers] answer week', e && e.message); }
  }
}
const pol = Object.assign({}, cap, {
  daily(G, ctx) { const r = cap.daily.call(cap, G, ctx); answer(G, ctx); answerWeeks(G, ctx); return r; },
});
module.exports = { 'capable-answers': pol, sense: { AFFORD_DAYS, ASK_UNDER, answerWeeks } };
