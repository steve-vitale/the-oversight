// w9: observer for the patch-reach 16. Only reads. Records into OUT + '.pr':
// every areaPrepare with an animal or monster on the place (walked), whether it
// reached the patch, the steps it took, and every stay line's ending; food
// that came into the pack from field work; journeys by kind.
'use strict';
const fs = require('fs'), path = require('path');
const H = require(path.join(process.env.TREE, 'scripts', 'sim-harness.js'));
let G = null;
const out = { walked: 0, walkedOk: 0, walkedNoWay: 0, walkSteps: 0, cutShort: 0, noWayLine: 0, stays: 0, fieldKcal: 0, fieldUnits: 0, noWayRecords: 0, trips: {} };
const packFood = () => { let k = 0, u = 0; for (const it of ((G.state.scholar || {}).inventory || [])) { if (!it) continue; const n = it.units == null ? 1 : it.units; if ((it.kcalEach || 0) > 0) k += it.kcalEach * n; else if (it.foodKind) u += n; } return { k, u }; };
const load0 = H.loadGame;
H.loadGame = async function () {
  const r = await load0.apply(this, arguments); G = r.Game;
  const ap = G.areaPrepare;
  G.areaPrepare = function (cx, cy) {
    const s = G.state.scholar, px = s.mx ?? 4, py = s.my ?? 4;
    let walking = false;
    try { const sd = G.standoffRead ? G.standoffRead() : null; walking = Math.max(Math.abs(cx - px), Math.abs(cy - py)) > 1 && !!((sd && sd.shown) || (s.animal && s.animal.mx != null)); } catch (e) { console.warn('[pr] prep', e.message); }
    const t0 = s.dayTicks || 0;
    const res = ap.apply(this, arguments);
    try {
      if (walking) {
        out.walked++; if (res) out.walkedOk++;
        out.walkSteps += Math.max(0, (s.dayTicks || 0) - t0);
        if (!res && G.areaNoWay && G.areaNoWay()) out.walkedNoWay++;
      }
    } catch (e) { console.warn('[pr] prep2', e.message); }
    return res;
  };
  for (const v of ['cellInteract', 'doAction']) {
    const o = G[v];
    G[v] = function () {
      const b = packFood(); const res = o.apply(this, arguments);
      try { const a = packFood(); out.fieldKcal += Math.max(0, a.k - b.k); out.fieldUnits += Math.max(0, a.u - b.u); } catch (e) { console.warn('[pr] food', e.message); }
      return res;
    };
  }
  const say = G.say;
  G.say = function (m) {
    try { const t = String((m && m.text) || m || ''); if (/^You (work \d+ patch|look the ground over)/.test(t)) { out.stays++; if (/cuts the work short/.test(t)) out.cutShort++; if (/No way through to the green/.test(t)) out.noWayLine++; } } catch (e) { console.warn('[pr] say', e.message); }
    return say.apply(this, arguments);
  };
  const js = G.journeyStart;
  G.journeyStart = function (p) { try { const k = (p && p.kind) || '?'; out.trips[k] = (out.trips[k] || 0) + 1; } catch (e) { console.warn('[pr] trip', e.message); } return js.apply(this, arguments); };
  return r;
};
process.on('exit', () => {
  try { out.noWayRecords = Object.values((G && G.state.places) || {}).filter(p => p && p.noWay).length; fs.writeFileSync(process.env.OUT + '.pr', JSON.stringify(Object.assign({ seed: +process.env.SEED, policy: process.env.POLICY, arm: process.env.PR_ARM }, out))); } catch (e) { console.warn('[pr] exit', e.message); }
});
