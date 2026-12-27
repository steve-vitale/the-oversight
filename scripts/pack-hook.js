'use strict';
// pack-hook.js: what people pack, carry over, eat and lose, and how a run
// stood with the Table when it stopped. A counter for sims; it reads and never
// changes a run.
//
// It replaces a private counter whose supper field was never written, so the
// pack 64s (evidence/2026-12-26/pack-64b) could not say how much of supper came
// out of a pack. test-pack-hook.js fails if any food field here stays empty.
//
// Usage: const E = require('./pack-hook').attach(Game);   // then play
//        E.table = require('./pack-hook').tableEnd(Game);  // after the run
// Fields, kcal unless said: packs (count), drawn, kept (carried into the next
// pack), lost (thrown away), away {meals, kcal}, home {suppers, kcal}: supper
// at Haven eaten out of a pack; both null on a build where that cannot happen.
// suppers (count) and ate: every villager's day of eating, home or away.
function attach(G) {
  const E = { packs: 0, drawn: 0, kept: 0, lost: 0, away: { meals: 0, kcal: 0 }, home: null, suppers: 0, ate: 0, errs: 0, firstErr: null };
  const err = e => { E.errs++; E.firstErr = E.firstErr || String(e.stack).slice(0, 400); };
  const pack = vid => ((G.state.village || {}).pack || {})[vid];
  const wrap = (name, f) => { const g = G[name]; if (typeof g === 'function') G[name] = f(g); else (E.missing = E.missing || []).push(name); };
  wrap('packKcal', g => function (vid) {
    let was, had = 0, good = 0;
    try { was = pack(vid); had = was ? was.kcal : 0; good = this.packLeft ? this.packLeft(vid) : 0; } catch (e) { err(e); }
    const x = g.apply(this, arguments);
    try { const now = pack(vid); if (now !== was) { E.packs++; E.kept += good; E.lost += had - good; E.drawn += now.kcal - good; } } catch (e) { err(e); }
    return x;
  });
  let inMeal = 0;
  wrap('packMeal', g => function () {
    inMeal++;
    let x = 0;
    try { x = g.apply(this, arguments); } finally { inMeal--; }
    if (x > 0) { E.away.meals++; E.away.kcal += x; }
    return x;
  });
  // Outside packMeal, the only one who eats from a pack is somebody home at supper.
  if (typeof G.packEat === 'function') {
    E.home = { suppers: 0, kcal: 0 };
    wrap('packEat', g => function () { const x = g.apply(this, arguments); if (!inMeal && x > 0) { E.home.suppers++; E.home.kcal += x; } return x; });
  }
  wrap('settleGifts', g => function (who, ate, need) { if (who !== 'player' && need > 0) { E.suppers++; E.ate += ate || 0; } return g.apply(this, arguments); });
  return E;
}

// tableEnd(G): why a run that did not win had not: was a door open, was the
// seat there, and how far short of the bots' price was the best one. A price
// no player sees; it explains a bot, not a player.
function tableEnd(G) {
  try {
    const J = require('./policies/table-judgment'), day = ((G.state || {}).scholar || {}).day || 0;
    const pv = typeof G.tablePreview === 'function' ? G.tablePreview() : null, best = J.bestOpen(G);
    const add = ((((G.data || {}).tableBeats || {}).price || {}).barAdd | 0) || 0;
    return { day, won: !!G.won, over: !!G.over, ready: !!(pv && pv.ready), seat: (pv && pv.seat) || null, doors: ((pv && pv.doors) || []).length,
      best, need: add - J.SLACK, short: best ? Math.max(0, add - J.SLACK - best.open) : null, late: day >= J.LATE_DAY };
  } catch (e) { return { error: String(e.stack).slice(0, 300) }; }
}
module.exports = { attach, tableEnd };
