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
const pol = Object.assign({}, cap, {
  daily(G, ctx) { const r = cap.daily.call(cap, G, ctx); answer(G, ctx); return r; },
});
module.exports = { 'capable-answers': pol };
