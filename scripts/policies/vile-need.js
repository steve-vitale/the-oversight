'use strict';
// VILE NEED (w10 2026-12-27, the lead's follow-up 4 of the ability census;
// VILENEED=1, off by default): a reason drawn from need to press the three
// "vile" abilities no bot pressed (evidence/2026-12-27/ability-census).
//   thief.steal_pantry     hungry (under 40% of the food cap) with the
//                          pantry in reach and food in it: a lift, within
//                          the day's share no theft at all
//   grave_robber.rob_grave a body in reach (the action's own gate) and the
//                          bearer short of gear: bare hands or no torso
//   scarecrow.stage_injury a snare of the bearer's set and none staged yet,
//                          and food short (under 60% of the cap): the next
//                          catch is made certain
// The ability must be offered and available; a refusal is left as it is.
// Reads only; presses through the game's own useAbility.
const KEYS = ['thief.steal_pantry', 'grave_robber.rob_grave', 'scarecrow.stage_injury'];
const on = () => process.env.VILENEED === '1';
function kcalFrac(G) {
  const s = (G.state || {}).scholar || {};
  let cap = 3000; try { cap = G.kcalCap ? G.kcalCap() : cap; } catch (e) { console.warn('[vile-need] cap', e.message); }
  return (s.kcal || 0) / Math.max(1, cap);
}
function playerSnares(G) {
  let n = 0;
  for (const row of ((G.map || {}).tiles || [])) for (const t of row) for (const tr of ((t && t.traps) || [])) if (tr && !tr.owner) n++;
  return n;
}
const WANT = {
  'thief.steal_pantry': (G) => {
    const v = (G.state || {}).village || {};
    let access = 'none'; try { access = G.havenStoresAccess ? G.havenStoresAccess() : 'none'; } catch (e) { console.warn('[vile-need] access', e.message); }
    const food = (v.pantry || []).some(it => it && (it.kcalEach || 0) * (it.units || 0) > 0);
    return access !== 'none' && food && kcalFrac(G) < 0.4;
  },
  'grave_robber.rob_grave': (G) => {
    const eq = ((G.state || {}).scholar || {}).equipped || {};
    let bare = false; try { bare = !!(G.equippedWeapon && G.equippedWeapon().unarmed); } catch (e) { console.warn('[vile-need] weapon', e.message); }
    return bare || !eq.torso;
  },
  'scarecrow.stage_injury': (G) => !((G.state || {}).scholar || {}).stagedInjury && playerSnares(G) > 0 && kcalFrac(G) < 0.6,
};
const want = (G, key) => !!(on() && WANT[key] && WANT[key](G));
// press(G, ctx): for a bot with no screen of its own (capable): each one
// offered, available and wanted, once a day.
function press(G, ctx) {
  if (!on()) return 0;
  let acts = [];
  try { acts = (G.activatableAbilities ? G.activatableAbilities() : []) || []; } catch (e) { console.warn('[vile-need] list', e.message); return 0; }
  let n = 0;
  for (const a of acts) {
    const key = a && a.abilityId && a.actionId ? a.abilityId + '.' + a.actionId : null;
    if (!key || !KEYS.includes(key) || !a.available || !want(G, key)) continue;
    let r = null;
    try { r = G.useAbility(a.abilityId, a.actionId); } catch (e) { console.warn('[vile-need] ' + key, e.message); }
    const ok = r === true || (r && r.ok === true);
    ctx.vileNeed = ctx.vileNeed || {};
    const k = key + (ok ? '' : ':refused');
    ctx.vileNeed[k] = (ctx.vileNeed[k] || 0) + 1;
    if (ok) n++;
  }
  return n;
}
module.exports = { KEYS, on, want, press, WANT };
