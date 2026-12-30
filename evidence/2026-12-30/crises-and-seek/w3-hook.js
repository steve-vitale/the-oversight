// preload, read-only: TRACE=<dir>. While the seat is short of w3: which wave-3 kinds are faced, which unfaced
// wave-3 kinds stand in the world and how far from Haven, what sign the village holds of them, and the plans.
const M = require('module'), fs = require('fs'), path = require('path');
const A = process.argv, ai = k => { const i = A.indexOf(k); return i >= 0 ? A[i + 1] : null; };
const CHILD = A.includes('--child');
const D = path.join(process.env.TRACE, path.basename(ai('--root') || 'root') + '-' + (ai('--seed') || 'x'));
if (CHILD) fs.mkdirSync(D, { recursive: true });
let G = null, W = null;
function waveOf(id) { if (!W) { W = {}; for (const m of (G.data.monsters || [])) W[m.id] = m.wave | 0; } return W[id] || 0; }
function tick() {
  try {
    let short = null; try { const s = G.tableSeat(); short = s.seat === 'none' ? G.lesserShort(s.detail) : s.seat; } catch (e) { short = 'err ' + e.message; }
    const d = G.state.scholar.day;
    if (!Array.isArray(short) || short.indexOf('w3') < 0) { if (d % 10 === 0) put({ day: d, short }); return; }
    const v = G.state.village || {}, hx = v.px != null ? v.px : 4, hy = v.py != null ? v.py : 4;
    const faced = ((G.deedState && G.deedState()) || {}).wavesFaced || {};
    const f3 = Object.keys(faced).filter(k => faced[k] === 3);
    const ms = (G.worldMonsters ? G.worldMonsters() : []).filter(m => m && (m.hp || 0) > 0 && waveOf(m.id) === 3);
    const world = ms.map(m => ({ id: m.id, d: Math.max(Math.abs(m.tx - hx), Math.abs(m.ty - hy)), faced: f3.indexOf(m.id) >= 0, den: m.broodOf || null }));
    const signs = (v.meetSigns || []).filter(s => waveOf(s.mid) === 3).map(s => ({ mid: s.mid, age: d - s.day, told: !!s.told, known: !!s.known }));
    const wp = v.winPlan || {}; const plans = Object.keys(wp).filter(k => wp[k] && wp[k].w5seek).map(k => ({ id: k, st: wp[k].stage, w: wp[k].seekWaves || null, t: wp[k].target || null }));
    const unl = (G.state.waves || {}).unlocked || G.state.unlockedWave || null;
    put({ day: d, short, f3, world, signs, plans, unl, worldN: (G.worldMonsters ? G.worldMonsters() : []).length });
  } catch (e) { console.error('[w3]', e.message); }
}
const put = o => fs.appendFileSync(path.join(D, 'w3.jsonl'), JSON.stringify(o) + '\n');
const orig = M._load;
M._load = function (req) {
  const r = orig.apply(this, arguments);
  if (/sweep-compare/.test(req) && r && r.POLICY_REGISTRY && r.POLICY_REGISTRY.playloop && !r.POLICY_REGISTRY.playloop.__w3) {
    const pl = r.POLICY_REGISTRY.playloop, os = pl.setup;
    r.POLICY_REGISTRY.playloop = Object.assign({}, pl, { __w3: 1, setup(g, ctx) { G = g; const o = os ? os.call(this, g, ctx) : undefined;
      const ns = g.npcSynergyTick; if (ns && !g.__w3) { g.__w3 = 1; g.npcSynergyTick = function () { const x = ns.apply(this, arguments); tick(); return x; }; } return o; } });
  }
  return r;
};
