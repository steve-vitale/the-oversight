// preload, read only (w12 2026-12-27): Haven's wood day by day around
// threats: the pile before and after the upkeep day, what was cut and
// burned, the muster, the yard, the nearest wave-4+ monster and its walk.
// Writes only $PKGOUT.
const H = require(process.env.ROOT + '/scripts/sim-harness.js'), fs = require('fs'); const L = H.loadGame;
H.loadGame = async function (...a) {
  const r = await L.apply(this, a); const G = r.Game || r;
  const R = { days: [], warn: 0 };
  const near = () => { try { const v = G.state.village || {}, hx = v.px ?? 4, hy = v.py ?? 4; let best = null;
    for (const m of (G.worldMonsters ? G.worldMonsters() || [] : [])) { if (!m || (m.hp != null && m.hp <= 0)) continue; const def = (G.data.monsters || []).find(d => d.id === m.id) || {}; if ((def.wave || 1) < 4) continue;
      const d = Math.max(Math.abs((m.tx ?? hx) - hx), Math.abs((m.ty ?? hy) - hy)); if (!best || d < best.d) best = { d, id: m.id, wave: def.wave }; } return best; } catch (e) { R.warn++; return null; } };
  const o = G.havenUpkeepDay; if (typeof o === 'function') G.havenUpkeepDay = function () {
    const v = G.state.village || {}; const w0 = v.wood || 0; let fuel0 = null; try { fuel0 = G.havenFuelLogs(); } catch (e) { R.warn++; }
    const pre = { d: G.state.scholar.day, w0, fuel0, must: !!v.shelterMustered, yard: (() => { try { return G.havenWoodlotOpen(); } catch (e) { R.warn++; return null; } })(), m: near(), season: (() => { try { const s = G.season(); return s && s.id; } catch (e) { return null; } })() };
    const out = o.apply(this, arguments);
    try { R.days.push(Object.assign(pre, { w1: v.wood || 0, cut: out.cut, burned: out.burned, cold: !!out.cold, cause: out.coldCause || null, workers: (out.workers || []).length, siege: out.siege || null, mended: out.mended || 0 })); } catch (e) { R.warn++; }
    return out; };
  process.on('exit', () => { try { fs.writeFileSync(process.env.PKGOUT, JSON.stringify(R)); } catch (e) { console.error('wood-probe', e); } });
  return r;
};
