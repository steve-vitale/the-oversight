// preload, read only (w12 2026-12-26): sh2-panel, for the rebuilt send-home's 16.
// At each dusk (first villagerMealDay call of a day): companion person-dusks
// (party + followers), and of those the ones whose card would show "Send them
// home to help" (sendHomeNeed non-null; B only) by need. Wraps sendHome (sent,
// need, runs owed), sendHomeTripMade (runs made while held) and
// sendHomeRefusal (refusals said, one per person per day). Calls only
// sendHomeNeed, which reads state. Same file under both arms; functions that
// do not exist in A are skipped. Writes only $PKGOUT.
const H = require(process.env.ROOT + '/scripts/sim-harness.js'), fs = require('fs'); const L = H.loadGame;
H.loadGame = async function (...a) {
  const r = await L.apply(this, a); const G = r.Game || r;
  const R = { companionDusks: 0, rowDusks: 0, rowByNeed: {}, sends: [], tripsMade: 0, refusals: 0, maxCompanions: 0, warn: 0 };
  const day = () => ((G.state || {}).scholar || {}).day || 0;
  const wrap = (n, f) => { const o = G[n]; if (typeof o === 'function') G[n] = function () { return f.call(this, o, arguments); }; };
  let dusk = -1;
  wrap('villagerMealDay', function (o, x) {
    try {
      const d = day();
      if (d !== dusk) {
        dusk = d;
        const v = G.state.village || {};
        const w = Array.from(new Set([].concat(v.party || [], v.followers || [])));
        R.companionDusks += w.length; R.maxCompanions = Math.max(R.maxCompanions, w.length);
        if (typeof G.sendHomeNeed === 'function') for (const id of w) { const n = G.sendHomeNeed(id); if (n) { R.rowDusks++; R.rowByNeed[n] = (R.rowByNeed[n] || 0) + 1; } }
      }
    } catch (e) { R.warn++; }
    return o.apply(this, x);
  });
  wrap('sendHome', function (o, x) {
    const res = o.apply(this, x);
    try { if (res && res.ok) { const rec = ((G.state.village || {}).sentHome || {})[x[0]] || {}; R.sends.push({ d: day(), need: rec.need || null, owed: rec.owed || 0 }); } } catch (e) { R.warn++; }
    return res;
  });
  wrap('sendHomeTripMade', function (o, x) {
    let before = 0; try { before = ((((G.state.village || {}).sentHome || {})[x[0]]) || {}).made || 0; } catch (e) { R.warn++; }
    const res = o.apply(this, x);
    try { const after = ((((G.state.village || {}).sentHome || {})[x[0]]) || {}).made || 0; R.tripsMade += after - before; } catch (e) { R.warn++; }
    return res;
  });
  const said = new Set();
  wrap('sendHomeRefusal', function (o, x) {
    const res = o.apply(this, x);
    try { if (res) { const k = x[0] + '@' + day(); if (!said.has(k)) { said.add(k); R.refusals++; } } } catch (e) { R.warn++; }
    return res;
  });
  process.on('exit', () => { fs.writeFileSync(process.env.PKGOUT, JSON.stringify(R)); });
  return r;
};
