// preload, read only (w12 2026-12-26): per dusk, Haven's open asks (id, kind), pantry, hungry count. Writes $CARDOUT.
const H = require(process.env.ROOT + '/scripts/sim-harness.js'), fs = require('fs'); const L = H.loadGame;
H.loadGame = async function (...a) {
  const r = await L.apply(this, a); const G = r.Game || r; const out = []; let dusk = -1;
  const o = G.villagerMealDay;
  G.villagerMealDay = function () {
    try { const d = G.state.scholar.day; if (d !== dusk) { dusk = d; const v = G.state.village || {};
      let asks = []; try { asks = (G.havenAsks() || []).map(x => x.kind + ':' + String(x.id).slice(0, 30)); } catch (e) { asks = ['ERR ' + e.message]; }
      const pend = Object.keys(G.state).filter(k => /^pending/.test(k) && G.state[k]).join(',');
      out.push({ d, pantry: Math.round((v.pantry || []).reduce((n, i) => n + (i.kcalEach || 0) * (i.units || 1), 0)), n: (v.roster || []).length, asks, pend, begs: (G.state.otherVillages || []).filter(x => x && x.begging).length }); } } catch (e) { out.push({ err: String(e) }); }
    return o.apply(this, arguments);
  };
  process.on('exit', () => fs.writeFileSync(process.env.CARDOUT, JSON.stringify(out)));
  return r;
};
