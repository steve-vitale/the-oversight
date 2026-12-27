// preload, read only (w12 2026-12-27): every Calm press, what it met, and
// how it ended. Writes only $PKGOUT.
const H = require(process.env.ROOT + '/scripts/sim-harness.js'), fs = require('fs'); const L = H.loadGame;
H.loadGame = async function (...a) {
  const r = await L.apply(this, a); const G = r.Game || r;
  const R = { presses: [], encCalm: [], warn: 0, holders: 0 };
  const day = () => ((G.state || {}).scholar || {}).day || 0;
  const wrapU = () => { const o = G.useAbility; if (typeof o !== 'function' || o.__calm) return; const w = function (ab, act, t) {
      let fight = null; try { fight = !!(G.inCombat && G.inCombat()); } catch (e) { R.warn++; }
      const res = o.apply(this, arguments);
      try { if (ab === 'animal_ken' && act === 'calm_beast') R.presses.push({ d: day(), fight, t: t == null ? null : String(t), ok: res !== false && res != null }); } catch (e) { R.warn++; }
      return res; }; w.__calm = 1; G.useAbility = w; };
  wrapU();
  const oe = G.encCalm; if (typeof oe === 'function') G.encCalm = function () { const res = oe.apply(this, arguments); try { R.encCalm.push({ d: day(), done: res && res.done || null, why: res && res.why || null }); } catch (e) { R.warn++; } return res; };
  const oa = G.advancePart; if (typeof oa === 'function') G.advancePart = function () { wrapU(); try { const s = G.state.scholar || {}; const ab = s.abilities || {}; if (ab.animal_ken) R.holders = Math.max(R.holders, 1); } catch (e) { R.warn++; } return oa.apply(this, arguments); };
  process.on('exit', () => { try { fs.writeFileSync(process.env.PKGOUT, JSON.stringify(R)); } catch (e) { console.error('calm-probe write', e); } });
  return r;
};
