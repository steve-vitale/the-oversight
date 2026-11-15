// policies/competent-baseline.js — `competent` as a fair plain baseline (2026-11-14).
//
// What was unfair about the old `competent` as a baseline (measured on seeds
// 190391-190406, 150 days, evidence/2026-11-14/reference-bot.md):
//   - It never kept a promise because it never answered one: villagers asked
//     it favors (share food, tend a wound, haul water, forage together) and
//     every ask sat open until it expired. 0 kept / 0 broken in 16 runs. The
//     Table reads kept promises as a light signal; the baseline had none.
//   - It wore weapons and armor (gearUp) but nothing else it found: boots,
//     gloves, coats and hats stayed in the pack, and a keepsake left the pack
//     only if the bearer started with it on.
//
// What this layer adds, and nothing more:
//   1. A favor asked that can be done on the spot (share food, tend) is done.
//      A promised joint outing, if one is ever promised, is walked (the same
//      rule the reference player uses: reference.js R14).
//   2. Wearable finds go on when their slot is empty (reference.js R28), and
//      keepsakes fill free accessory slots, highest bond first (capable's
//      wearKeepsakes; no swapping).
//
// Everything else is competent.js, untouched: no fleeing through the edge,
// no ability scoring, no beat answers, no Table reading. It stays the plain
// player. The old object is still exported by competent.js and registered as
// `competent-legacy`; every policy that layers on competent.js (capable,
// risk-aware, kind, …) still layers on the unchanged file.
'use strict';
const { competent } = require('./competent');
const { wearKeepsakes } = require('./capable');
const { favorRoad, wearFinds } = require('./reference');

function note(ctx, where, e) {
  const a = ctx.baselineErrors || (ctx.baselineErrors = []);
  ctx.baselineErrorCount = (ctx.baselineErrorCount || 0) + 1;
  if (a.length < 20) a.push(where + ': ' + String(e && e.message).slice(0, 120));
}
function fair(Game, ctx) {
  try { favorRoad(Game, ctx); } catch (e) { note(ctx, 'favorRoad', e); }
  try { wearFinds(Game, ctx); } catch (e) { note(ctx, 'wearFinds', e); }
  try { wearKeepsakes(Game, ctx); } catch (e) { note(ctx, 'wearKeepsakes', e); }
}
const competentBaseline = Object.assign({}, competent, {
  id: 'competent',
  desc: 'competent.js + does the favors it is asked, keeps a promised outing, wears what it finds (the fair plain baseline)',
  upkeep(Game, ctx) { fair(Game, ctx); return competent.upkeep(Game, ctx); },
  daily(Game, ctx) { fair(Game, ctx); return competent.daily(Game, ctx); },
  diagnostics(ctx) {
    const pick = (re) => Object.fromEntries(Object.entries(ctx || {}).filter(([k, v]) => re.test(k) && (typeof v === 'number' || (v && typeof v === 'object' && !Array.isArray(v)))));
    return { version: 1, profile: 'competent-baseline', errors: [...((ctx && ctx.baselineErrors) || []), ...((ctx && ctx.capErrors) || [])],
      counters: pick(/^(refFavor|refOuting|refGear|refDoor|capKeepsakesWorn)/) };
  },
});

module.exports = { competentBaseline };
