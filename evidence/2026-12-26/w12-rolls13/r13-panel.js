// preload, read only (w12 2026-12-26): r13-panel, for rolls 1-3's 16.
// Wraps objDeferChore (trips given up for the day: count by the chore they
// keep, B only) and vbrainNearBest (a tightened step: found or none, B only).
// At each dusk (first villagerMealDay of a day): pantry kcal per living
// resident (mean, lowest). Same file under both arms; functions absent in A
// are skipped. Writes only $PKGOUT.
const H = require(process.env.ROOT + '/scripts/sim-harness.js'), fs = require('fs'); const L = H.loadGame;
H.loadGame = async function (...a) {
  const r = await L.apply(this, a); const G = r.Game || r;
  const R = { deferred: 0, byChore: {}, nearBest: 0, nearNone: 0, perHead: { n: 0, sum: 0, min: null }, warn: 0 };
  const day = () => ((G.state || {}).scholar || {}).day || 0;
  const wrap = (n, f) => { const o = G[n]; if (typeof o === 'function') G[n] = function () { return f.call(this, o, arguments); }; };
  wrap('objDeferChore', function (o, x) { const res = o.apply(this, x); try { R.deferred++; const c = (res || x[0] || {}).chore || '?'; R.byChore[c] = (R.byChore[c] || 0) + 1; } catch (e) { R.warn++; } return res; });
  wrap('vbrainNearBest', function (o, x) { const res = o.apply(this, x); try { if (res) R.nearBest++; else R.nearNone++; } catch (e) { R.warn++; } return res; });
  let dusk = -1;
  wrap('villagerMealDay', function (o, x) {
    try { const d = day(); if (d !== dusk) { dusk = d; const v = G.state.village || {};
      const living = (v.roster || []).filter(id => { const p = G.getPerson ? G.getPerson(id) : null; return p && !p.dead; }).length;
      const k = G.pantryKcal ? G.pantryKcal() : 0;
      if (living > 0) { const ph = k / living; R.perHead.n++; R.perHead.sum += ph; R.perHead.min = R.perHead.min == null ? ph : Math.min(R.perHead.min, ph); } } } catch (e) { R.warn++; }
    return o.apply(this, x);
  });
  process.on('exit', () => { R.perHead.mean = R.perHead.n ? Math.round(R.perHead.sum / R.perHead.n) : null; R.perHead.min = R.perHead.min == null ? null : Math.round(R.perHead.min); fs.writeFileSync(process.env.PKGOUT, JSON.stringify(R)); });
  return r;
};
