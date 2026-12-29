// preload, read-only: TRACE=<dir>. Each day (npcSynergyTick), the w5seek plans on change:
// holder, stage, seekWaves, w5first, target, party; the errand stats; the seat's short list.
const M = require('module'), fs = require('fs'), path = require('path');
const A = process.argv, ai = k => { const i = A.indexOf(k); return i >= 0 ? A[i + 1] : null; };
const CHILD = A.includes('--child');
const D = path.join(process.env.TRACE, path.basename(ai('--root') || 'root') + '-' + (ai('--seed') || 'x'));
if (CHILD) fs.mkdirSync(D, { recursive: true });
let G = null, last = '';
const STATS = ['w5seekRetargets', 'w5seekStanddowns', 'initStamps', 'holderSuccStamps', 'partyDepartures', 'deedpartyLaunches', 'meetDirectedLaunches', 'w5seekContacts', 'deedpartyResidualBlocks', 'w5seekOnePartyKeeps'];
function tick() {
  try {
    const v = G.state.village || {}, wp = v.winPlan || {};
    const plans = Object.keys(wp).filter(id => wp[id] && wp[id].w5seek).map(id => ({ id, st: wp[id].stage, w: wp[id].seekWaves || null, f: !!wp[id].w5first, t: wp[id].target || null, p: (wp[id].party || []).length }));
    let short = null; try { const s = G.tableSeat(); short = s.seat === 'none' ? G.lesserShort(s.detail) : s.seat; } catch (e) { short = 'err ' + e.message; }
    const k = JSON.stringify([plans, short]);
    if (k !== last) { last = k; const ws = v.winPlanStats || {}; const st = {}; for (const n of STATS) st[n] = ws[n] | 0;
      fs.appendFileSync(path.join(D, 'plans.jsonl'), JSON.stringify({ day: G.state.scholar.day, short, plans, st }) + '\n'); }
  } catch (e) { console.error('[ph]', e.message); }
}
const orig = M._load;
M._load = function (req) {
  const r = orig.apply(this, arguments);
  if (/sweep-compare/.test(req) && r && r.POLICY_REGISTRY && r.POLICY_REGISTRY.playloop && !r.POLICY_REGISTRY.playloop.__ph) {
    const pl = r.POLICY_REGISTRY.playloop, os = pl.setup;
    r.POLICY_REGISTRY.playloop = Object.assign({}, pl, { __ph: 1, setup(g, ctx) { G = g; const o = os ? os.call(this, g, ctx) : undefined;
      const ns = g.npcSynergyTick; if (ns && !g.__ph) { g.__ph = 1; g.npcSynergyTick = function () { const x = ns.apply(this, arguments); tick(); return x; }; } return o; } });
  }
  return r;
};
