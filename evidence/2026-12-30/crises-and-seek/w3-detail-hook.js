// preload, read-only: TRACE=<dir>. The lone-w3 wait in detail: every villagersHeard call on an unfaced wave-3 kind
// (who, how many, cover, senses, heard or why not), every expedition leg ground the errand party stands on next to one,
// and the errand launches (winPlanLaunchParty) with where they aim.
const M = require('module'), fs = require('fs'), path = require('path');
const A = process.argv, ai = k => { const i = A.indexOf(k); return i >= 0 ? A[i + 1] : null; };
const CHILD = A.includes('--child');
const D = path.join(process.env.TRACE, path.basename(ai('--root') || 'root') + '-' + (ai('--seed') || 'x'));
if (CHILD) fs.mkdirSync(D, { recursive: true });
let G = null, W = null;
const waveOf = id => { if (!W) { W = {}; for (const m of (G.data.monsters || [])) W[m.id] = m.wave | 0; } return W[id] || 0; };
const day = () => { try { return G.state.scholar.day; } catch (e) { return -1; } };
const put = o => fs.appendFileSync(path.join(D, 'w3b.jsonl'), JSON.stringify(Object.assign({ day: day() }, o)) + '\n');
const unfaced = id => { try { const f = (G.deedState().wavesFaced) || {}; return waveOf(id) === 3 && !f[id]; } catch (e) { return false; } };
function arm(g) {
  const vh = g.villagersHeard;
  g.villagersHeard = function (m, mdef, ids) {
    const r = vh.apply(this, arguments);
    try { if (m && unfaced(m.id)) put({ t: 'heard', mid: m.id, at: [m.tx, m.ty], ids, r, stance: m.stance || null, den: m.broodOf || null }); } catch (e) { console.error('[w3b heard]', e.message); }
    return r;
  };
  const lp = g.winPlanLaunchParty;
  if (lp) g.winPlanLaunchParty = function () {
    const r = lp.apply(this, arguments);
    try { put({ t: 'launch', args: Array.prototype.slice.call(arguments, 0, 2).map(x => typeof x === 'object' ? (x && (x.id || x.target || null)) : x), r: r && typeof r === 'object' ? { ok: r.ok, why: r.why, to: r.to || r.dest || null } : r }); } catch (e) { console.error('[w3b launch]', e.message); }
    return r;
  };
  const ns = g.npcSynergyTick;
  if (ns) g.npcSynergyTick = function () {
    const x = ns.apply(this, arguments);
    try {
      const v = G.state.village || {}, hx = v.px != null ? v.px : 4, hy = v.py != null ? v.py : 4;
      const ms = (G.worldMonsters ? G.worldMonsters() : []).filter(m => m && (m.hp || 0) > 0 && unfaced(m.id));
      if (ms.length && day() % 5 === 0) put({ t: 'where', ms: ms.map(m => ({ id: m.id, at: [m.tx, m.ty], d: Math.max(Math.abs(m.tx - hx), Math.abs(m.ty - hy)), stance: m.stance || null, den: m.broodOf || null })),
        plans: Object.keys(v.winPlan || {}).filter(k => v.winPlan[k] && v.winPlan[k].w5seek).map(k => ({ id: k, st: v.winPlan[k].stage, w: v.winPlan[k].seekWaves, party: (v.winPlan[k].party || []).length })),
        out: (() => { const ex = (G.agencyState().exped) || {}; return Object.keys(ex).map(k => ({ vid: k, to: [ex[k].tx, ex[k].ty], meet: ex[k].meetSign ? [ex[k].meetSign.x, ex[k].meetSign.y, ex[k].meetSign.mid] : null })); })() });
    } catch (e) { console.error('[w3b tick]', e.message); }
    return x;
  };
}
const orig = M._load;
M._load = function (req) {
  const r = orig.apply(this, arguments);
  if (/sweep-compare/.test(req) && r && r.POLICY_REGISTRY && r.POLICY_REGISTRY.playloop && !r.POLICY_REGISTRY.playloop.__w3b) {
    const pl = r.POLICY_REGISTRY.playloop, os = pl.setup;
    r.POLICY_REGISTRY.playloop = Object.assign({}, pl, { __w3b: 1, setup(g, ctx) { G = g; const o = os ? os.call(this, g, ctx) : undefined; if (!g.__w3b) { g.__w3b = 1; arm(g); } return o; } });
  }
  return r;
};
