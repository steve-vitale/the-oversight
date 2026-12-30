// preload, read-only: TRACE=<dir>. While a w5seek plan sits in 'party'/'hunt': the seat detail (w3/w5), which
// win-plan counters moved that day (the launch paths' blocks and tries), and the plan's own try-day stamps.
const M = require('module'), fs = require('fs'), path = require('path');
const A = process.argv, ai = k => { const i = A.indexOf(k); return i >= 0 ? A[i + 1] : null; };
const CHILD = A.includes('--child');
const D = path.join(process.env.TRACE, path.basename(ai('--root') || 'root') + '-' + (ai('--seed') || 'x'));
if (CHILD) fs.mkdirSync(D, { recursive: true });
let G = null, prev = {};
const put = o => fs.appendFileSync(path.join(D, 'w3c.jsonl'), JSON.stringify(o) + '\n');
function tick() {
  try {
    const v = G.state.village || {}, wp = v.winPlan || {}, ws = v.winPlanStats || {};
    const delta = {}; for (const k in ws) if ((ws[k] | 0) !== (prev[k] | 0)) delta[k] = (ws[k] | 0) - (prev[k] | 0);
    prev = Object.assign({}, ws);
    const plans = Object.keys(wp).filter(k => wp[k] && wp[k].w5seek).map(k => { const p = wp[k]; return { id: k, st: p.stage, w: p.seekWaves, nw: p.needWave, sl: p.signLaunchTryDay, fc: p.firstContactTryDay, dp: p.deedpartyAskDay, party: (p.party || []).length, held: p.windowHeldDays }; });
    if (!plans.length) return;
    let det = null; try { const s = G.tableSeat(); det = { seat: s.seat, w3: s.detail.w3, w5: s.detail.w5 }; } catch (e) { det = 'err ' + e.message; }
    put({ day: G.state.scholar.day, det, plans, delta, mdl: v.meetDirectedLastDay, fcl: v.firstContactLastDay });
  } catch (e) { console.error('[w3c]', e.message); }
}
const orig = M._load;
M._load = function (req) {
  const r = orig.apply(this, arguments);
  if (/sweep-compare/.test(req) && r && r.POLICY_REGISTRY && r.POLICY_REGISTRY.playloop && !r.POLICY_REGISTRY.playloop.__w3c) {
    const pl = r.POLICY_REGISTRY.playloop, os = pl.setup;
    r.POLICY_REGISTRY.playloop = Object.assign({}, pl, { __w3c: 1, setup(g, ctx) { G = g; const o = os ? os.call(this, g, ctx) : undefined;
      const ns = g.npcSynergyTick; if (ns && !g.__w3c) { g.__w3c = 1; g.npcSynergyTick = function () { const x = ns.apply(this, arguments); tick(); return x; }; } return o; } });
  }
  return r;
};
