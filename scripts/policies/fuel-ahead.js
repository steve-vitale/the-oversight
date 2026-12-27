// policies/fuel-ahead.js (w9 2026-12-27, the lead's order): fuel before a
// freezing night. The freeze-read 16s found the bot's fire answer starved
// for fuel (capable 93213: 23 warned nights exposed, every one for want of
// fuel; it never gathered deadfall first, and a player could). Two answers,
// each from what the screen shows and through the game's own verbs:
//
// 1. Out on a freezing night (the sleep button's "A freezing night"
//    warning, read by freezing-read.js): with nothing in the pack that
//    burns, or not enough to feed the fire till dawn, gather fallen
//    branches from a tree beside you (Gather fallen, gatherFallen: no tool,
//    16 ticks, one or two branches) before lighting or feeding. At most
//    GATHERS presses a night, and only while the day has time for the fire
//    as well.
// 2. The hearth short of wood: when Haven's stores read under HEARTH_DAYS
//    nights of wood (havenStoresDays().wood, the stores panel's own "wood
//    for ..."; the game's own hearth warning comes at fire.warnDays, 2), a
//    cold night in the hall is coming whenever the night freezes. Out on a
//    place: gather fallen branches there for the hearth (playloop's
//    outings). Home in the hall: put the pack's branches and logs in the
//    stash (donateMaterial), where the hearth burns them (havenFuelLogs).
//
// The policy draws no randomness (gatherFallen's yield is the game's).
// Counters: ctx.fuelAhead (fieldGathers, fieldBranches, fieldNoDeadfall,
// fieldNoTime, outGathers, outBranches, hearthShort, stashed,
// stashedBranches, stashedLogs, errors).
'use strict';

const GATHERS = 6;          // presses a night for the field fire
const OUT_GATHERS = 6;      // presses a place for the hearth
const HEARTH_DAYS = 2;      // the game's own fire.warnDays
const GATHER_TICKS = 16;    // gatherFallen's action clock

function store(ctx) {
  return (ctx.fuelAhead = ctx.fuelAhead || { fieldGathers: 0, fieldBranches: 0, fieldNoDeadfall: 0, fieldNoTime: 0, outGathers: 0, outBranches: 0, hearthShort: 0, stashed: 0, stashedBranches: 0, stashedLogs: 0, errors: 0, errorList: [] });
}
function err(st, where, e) {
  st.errors++;
  if (st.errorList.length < 10) st.errorList.push(where + ': ' + String((e && e.message) || e).slice(0, 120));
}
function ticksLeft(Game) {
  const T = (Game.TIME && Game.TIME.TICKS_PER_DAY) || 512;
  return T - ((Game.state.scholar || {}).dayTicks || 0);
}
// A tree beside you: the cells the board offers Gather fallen on.
function deadfallNear(Game) {
  const s = Game.state.scholar, px = s.mx ?? 4, py = s.my ?? 4;
  const detail = Game.genDetail(Game.map.px, Game.map.py) || [];
  for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
    const x = px + dx, y = py + dy;
    if (x < 0 || y < 0 || x > 8 || y > 8) continue;
    const c = detail[y] && detail[y][x];
    if (c === 'tree' || c === 'bigtree') return { cx: x, cy: y };
  }
  return null;
}
// Gather fallen beside you until enough() or GATHERS presses, while more
// than reserve ticks are left for the fire's own work.
function gatherForFire(Game, ctx, enough, reserve) {
  const st = store(ctx);
  let n = 0;
  try {
    while (!enough() && n < GATHERS && !Game.over && !(Game.tbfight && !Game.tbfight.over)) {
      if (ticksLeft(Game) <= reserve + GATHER_TICKS) { st.fieldNoTime++; break; }
      const c = deadfallNear(Game);
      if (!c) { st.fieldNoDeadfall++; break; }
      const b0 = Game.materialCount('branch');
      Game.gatherFallen(c.cx, c.cy);
      const got = Game.materialCount('branch') - b0;
      if (!(got > 0)) break;
      n++; st.fieldGathers++; st.fieldBranches += got;
    }
  } catch (e) { err(st, 'gatherForFire', e); }
  return n;
}
// The stores panel's wood, in nights (null when nothing burns).
function hearthShort(Game) {
  let sd = null;
  try { sd = Game.havenStoresDays ? Game.havenStoresDays() : null; } catch (e) { console.warn('[fuel-ahead] stores days', e && e.message); }
  return !!(sd && sd.wood != null && sd.wood < HEARTH_DAYS);
}
function atHaven(Game) {
  try { return !!(Game.playerAtHaven ? Game.playerAtHaven() : (Game.playerTile() || {}).type === 'haven'); } catch (e) { console.warn('[fuel-ahead] at haven', e && e.message); return false; }
}
// Home with the hearth short: the pack's branches and logs go in the stash.
// keep: material -> units held back (a weapon's ammo).
function stashForHearth(Game, ctx, keep) {
  const st = store(ctx);
  if (Game.over || (Game.inCombat && Game.inCombat()) || !atHaven(Game) || !hearthShort(Game)) return 0;
  st.hearthShort++;
  let n = 0;
  for (const mat of ['wood', 'branch']) {
    try {
      const have = mat === 'wood' ? Game.woodCount() : Game.materialCount(mat);
      const give = have - ((keep && keep[mat]) || 0);
      if (!(give > 0)) continue;
      const before = mat === 'wood' ? Game.woodCount() : Game.materialCount(mat);
      Game.donateMaterial(mat, give);
      const after = mat === 'wood' ? Game.woodCount() : Game.materialCount(mat);
      if (after < before) { n++; st.stashed++; if (mat === 'wood') st.stashedLogs += before - after; else st.stashedBranches += before - after; }
    } catch (e) { err(st, 'stash ' + mat, e); }
  }
  return n;
}

module.exports = { gatherForFire, hearthShort, stashForHearth, deadfallNear, store, GATHERS, OUT_GATHERS, HEARTH_DAYS, GATHER_TICKS };
