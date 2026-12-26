'use strict';
// fight-ledger.js: every fight begun has an ending on record, and no fight is
// begun again over one still going (w15 2026-12-24; the lead's check). It
// reads only: it wraps the ways a fight starts and the one way it ends.
//   const L = ledger(G); ... L.read() -> { begun, ended, on, open, again, refused, worst }; L.clear()
// begun: fights that really started (a refused start is not one).
// ended: tbEnd closed it, or it was let go with its result written (dissolved).
// on: 1 when the fight on now is still going.
// open: begun, not the fight on now, and never ended: a fault.
// again: begun while another was still going: a fault.
// refused: starts that gave no fight, by where you stood and what it was: the
//   most at one place in one day is worst (a trap reads as a high number).
const STARTS = ['startCombat', 'startAlienCombat', 'startBetrayalCombat', 'startVillageUprising'];
module.exports = function ledger(G) {
  const fights = new Map(), refused = {};
  let again = [], deep = 0;
  const day = () => ((G.state && G.state.scholar) || {}).day;
  const at = () => (G.map ? G.map.px + ',' + G.map.py : '?');
  const name = (f) => (f.fighters || []).filter(x => x.kind === 'monster' || x.kind === 'hostile' || x.kind === 'alien').map(x => (x.mdef && x.mdef.id) || x.villagerId || x.alienPid || x.key).join('+');
  const note = (was) => {
    const f = G.tbfight;
    if (!f || f === was || fights.has(f)) return false;
    if (was && fights.has(was) && !fights.get(was).ended && !was.over) again.push({ day: day(), at: at(), over: name(was), now: name(f) });
    fights.set(f, { day: day(), at: at(), who: name(f), ended: 0 });
    return true;
  };
  for (const k of STARTS) {
    const o = G[k];
    if (typeof o !== 'function') continue;
    G[k] = Object.assign(function (what) {
      const was = G.tbfight; deep++;
      let r;
      try { r = o.apply(this, arguments); } finally { deep--; }
      const began = note(was);
      if (!began && !deep && !(G.tbfight && G.tbfight !== was)) {
        const key = day() + ' ' + at() + ' ' + k + ' ' + (typeof what === 'string' ? what : (what && (what.id || what.pid)) || '');
        refused[key] = (refused[key] || 0) + 1;
      }
      return r;
    }, o);
  }
  const e = G.tbEnd;
  G.tbEnd = Object.assign(function (result) {
    const f = G.tbfight;
    if (f && !fights.has(f)) note(null);
    const r = e.apply(this, arguments);
    const x = f && fights.get(f);
    if (x && !x.ended && (f.over || G.tbfight !== f)) { x.ended = 1; x.result = String(result); }
    return r;
  }, e);
  return {
    clear() { fights.clear(); for (const k of Object.keys(refused)) delete refused[k]; again = []; },
    read() {
      const all = [...fights.entries()], now = G.tbfight;
      for (const [f, x] of all) if (!x.ended && f.over && f.result) { x.ended = 1; x.result = String(f.result); }
      const list = Object.entries(refused).sort((a, b) => b[1] - a[1]);
      return {
        begun: all.length, ended: all.filter(([, x]) => x.ended).length,
        on: all.some(([f, x]) => f === now && !f.over && !x.ended) ? 1 : 0,
        open: all.filter(([f, x]) => !x.ended && !(f === now && !f.over)).map(([, x]) => x),
        again, refused: list.reduce((n, x) => n + x[1], 0), worst: list[0] ? { where: list[0][0], times: list[0][1] } : null,
      };
    },
  };
};
