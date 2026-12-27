// Preload for the tribute 64's forced set (w8 2026-12-25; a prepared scene,
// both arms alike): on the first endDay at or after day 8 Haven is sworn to
// the first other village at 5,000 kcal a week, and that master is made one
// of three: FORCE=hungry (in famine, a fifth of a night a head), hard (a
// hotheaded leader, 10 nights in store) or kindly (a gentle leader, 10
// nights in store). Nothing else is touched. It changes the game on purpose:
// it puts every run where the tribute rules act.
let real; const KIND = process.env.FORCE || 'hungry', DAY = +(process.env.FORCE_DAY || 8);
Object.defineProperty(globalThis, 'Scattering', { configurable: true, get() { return real; }, set(v) { real = v; hook(); } });
function hook() {
  let g; if (!real || Object.getOwnPropertyDescriptor(real, 'Game')) { if (real && real.Game) wrap(real.Game); return; }
  Object.defineProperty(real, 'Game', { configurable: true, enumerable: true, get() { return g; }, set(v) { g = v; wrap(v); } });
}
function wrap(G) {
  if (!G || G.__force) return;
  if (!wrap.later) { wrap.later = true; setImmediate(() => wrap(G)); return; }
  if (typeof G.endDay !== 'function') { console.error('[force] no endDay'); return; }
  G.__force = true; const e0 = G.endDay; let done = false;
  G.endDay = function () {
    try {
      const day = (G.state.scholar || {}).day || 0;
      if (!done && day >= DAY) {
        const ov = (G.state.otherVillages || []).find(o => o && !o.extinct);
        if (ov) {
          const l = G._formLink(ov.id, { asSubordinate: true, tributeKcalPerWeek: 5000 }, null);
          const pop = Math.max(1, ov.population | 0);
          const f = G.ensureFaces ? G.ensureFaces(ov) : null;
          if (KIND === 'hungry') { ov.famine = true; ov.pantryKcal = Math.round(0.2 * pop * 2000); }
          else { ov.famine = false; ov.pantryKcal = 10 * pop * 2000; if (f) f.leaderTemper = KIND === 'hard' ? 'hotheaded' : 'gentle'; }
          done = !!l;
          console.error('[force] ' + KIND + ' day ' + day + ' ' + ov.id + ' ' + (l && l.id));
        }
      }
    } catch (e) { console.error('[force] ' + e.message); }
    return e0.apply(this, arguments);
  };
}
