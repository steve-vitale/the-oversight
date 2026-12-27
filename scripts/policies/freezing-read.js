// policies/freezing-read.js (w9 2026-12-27, the lead's order): the capable
// bot reads the freezing warning the player sees on the sleep button
// (Game.sleepPreview().warn, "A freezing night ...") and avoids sleeping
// exposed when it can, as a player would: home if Haven is the next node
// over, else a packed tent pitched beside it, else a fire it can light, fed
// until it lasts till dawn, with fallen branches gathered beside you first
// when nothing in the pack burns (fuel-ahead.js). Engine verbs only
// (travelTo, pitchTent, makeFire, feedFire, gatherFallen); the policy draws
// no randomness. It reads nothing the screen does not show: the warning, the
// bed's name, what is in the pack, the trees beside you.
// Counters go to ctx.freezeRead (warned, home, tent, fireMade, fireFailed,
// fed, lasted, exposed, noFuel, noTime, errors).
'use strict';

const FA = require('./fuel-ahead');
const WARN = /A freezing night/;

function store(ctx) {
  return (ctx.freezeRead = ctx.freezeRead || { warned: 0, home: 0, tent: 0, fireMade: 0, fireFailed: 0, fed: 0, lasted: 0, exposed: 0, noFuel: 0, noTime: 0, errors: 0, errorList: [] });
}
function err(st, where, e) {
  st.errors++;
  if (st.errorList.length < 10) st.errorList.push(where + ': ' + String((e && e.message) || e).slice(0, 120));
}
function warned(Game) {
  const p = Game.sleepPreview ? Game.sleepPreview() : null;
  return { p, on: !!(p && WARN.test(p.warn || '')) };
}
// ticks left before the day rolls over (tickAction ends the day at 512)
function ticksLeft(Game) {
  const T = (Game.TIME && Game.TIME.TICKS_PER_DAY) || 512;
  return T - ((Game.state.scholar || {}).dayTicks || 0);
}
function around(Game, test) {
  const s = Game.state.scholar, px = s.mx ?? 4, py = s.my ?? 4;
  const detail = Game.genDetail(Game.map.px, Game.map.py) || [];
  for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
    const x = px + dx, y = py + dy;
    if (x < 0 || y < 0 || x > 8 || y > 8) continue;
    const cell = detail[y] && detail[y][x];
    if (test(cell, x, y, dx === 0 && dy === 0)) return { cx: x, cy: y };
  }
  return null;
}
function myFire(Game) {
  return around(Game, (c, x, y) => c === 'fire' && Game.playerFireAt && Game.playerFireAt(x, y));
}

function answerFreezingNight(Game, ctx) {
  const st = store(ctx);
  try {
    if (Game.over || (Game.tbfight && !Game.tbfight.over) || Game.pendingEncounter) return;
    let w = warned(Game);
    if (!w.on) return;
    st.warned++;
    const s = Game.state.scholar, v = Game.state.village || {};
    // 1. home, when Haven is the next node over: the hall is shelter
    const hx = v.px != null ? v.px : 4, hy = v.py != null ? v.py : 4;
    if (Math.max(Math.abs(Game.map.px - hx), Math.abs(Game.map.py - hy)) === 1) {
      try { Game.travelTo(hx, hy); } catch (e) { err(st, 'home', e); }
      if (Game.over) return;
      w = warned(Game);
      if (Game.map.px === hx && Game.map.py === hy && !w.on) { st.home++; return; }
      if (!w.on) return;
    }
    // 2. a packed tent, pitched on clear ground beside you
    if (w.p.quality === 'ground' && (s.inventory || []).some(i => i.kind === 'tent' && (i.units || 0) > 0)) {
      if (ticksLeft(Game) > 48 + 10) {
        const spot = around(Game, (c, x, y, self) => !self && ['dirt', 'grass', 'clearing', 'path'].indexOf(c) >= 0);
        if (spot) { try { Game.pitchTent(spot.cx, spot.cy); } catch (e) { err(st, 'tent', e); } }
        w = warned(Game);
        if (!w.on) { st.tent++; return; }
      } else st.noTime++;
    }
    // 3. a fire: light one if there is none, then feed it to last till dawn
    if (w.p.quality === 'ground' && !myFire(Game)) {
      // Nothing that burns: gather fallen branches beside you first
      // (fuel-ahead.js), leaving the time a fire takes.
      if (!(Game.fireFuel && Game.fireFuel())) FA.gatherForFire(Game, ctx, () => !!Game.fireFuel(), 48 + 10);
      if (!(Game.fireFuel && Game.fireFuel())) { st.noFuel++; st.exposed++; return; }
      let tries = 0;
      while (!myFire(Game) && tries++ < 2 && Game.fireFuel() && ticksLeft(Game) > 48 + 10 && !Game.over) {
        const spot = around(Game, (c, x, y, self) => !self && Game.fireGroundOK(c));
        if (!spot) break;
        try { Game.makeFire(spot.cx, spot.cy); } catch (e) { err(st, 'makeFire', e); break; }
        if (myFire(Game)) st.fireMade++; else st.fireFailed++;
      }
    }
    let feeds = 0;
    while (myFire(Game) && !Game.fireLastsTillDawn() && ticksLeft(Game) > 8 + 10 && feeds++ < 8 && !Game.over) {
      // Out of fuel with the fire short of dawn: gather another branch.
      if (!Game.feedFuel()) FA.gatherForFire(Game, ctx, () => !!Game.feedFuel(), 8 + 10);
      if (!Game.feedFuel()) break;
      const f = myFire(Game);
      if (!f) break;
      try { Game.feedFire(f.cx, f.cy); } catch (e) { err(st, 'feedFire', e); break; }
      st.fed++;
    }
    w = warned(Game);
    if (!w.on) st.lasted++;
    else st.exposed++;
  } catch (e) { err(st, 'answer', e); }
}

module.exports = { answerFreezingNight, WARN };
