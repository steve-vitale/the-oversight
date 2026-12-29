// preload, read-only: TRACE=<dir>. Which crises a run weathers and on what day (progState().crises, read each day,
// plus every noteCrisis call with its kind), and the seat's short list on each change.
const M = require('module'), fs = require('fs'), path = require('path');
const A = process.argv, ai = k => { const i = A.indexOf(k); return i >= 0 ? A[i + 1] : null; };
const CHILD = A.includes('--child');
const D = path.join(process.env.TRACE, path.basename(ai('--root') || 'root') + '-' + (ai('--seed') || 'x'));
if (CHILD) fs.mkdirSync(D, { recursive: true });
let G = null, last = '';
const put = o => fs.appendFileSync(path.join(D, 'crises.jsonl'), JSON.stringify(o) + '\n');
function tick() {
  try {
    const pg = G.progState(), cr = Object.keys((pg && pg.crises) || {}).sort();
    let short = null; try { const s = G.tableSeat(); short = s.seat === 'none' ? G.lesserShort(s.detail) : s.seat; } catch (e) { short = 'err ' + e.message; }
    const k = JSON.stringify([cr, short]);
    if (k !== last) { last = k; put({ t: 'day', day: G.state.scholar.day, crises: cr, short }); }
  } catch (e) { console.error('[ch]', e.message); }
}
const orig = M._load;
M._load = function (req) {
  const r = orig.apply(this, arguments);
  if (/sweep-compare/.test(req) && r && r.POLICY_REGISTRY && r.POLICY_REGISTRY.playloop && !r.POLICY_REGISTRY.playloop.__ch) {
    const pl = r.POLICY_REGISTRY.playloop, os = pl.setup;
    r.POLICY_REGISTRY.playloop = Object.assign({}, pl, { __ch: 1, setup(g, ctx) { G = g; const o = os ? os.call(this, g, ctx) : undefined;
      if (!g.__ch) { g.__ch = 1;
        const ns = g.npcSynergyTick; if (ns) g.npcSynergyTick = function () { const x = ns.apply(this, arguments); tick(); return x; };
        const nc = g.noteCrisis; if (nc) g.noteCrisis = function (kind) { try { put({ t: 'note', day: G.state.scholar.day, kind }); } catch (e) { console.error('[ch note]', e.message); } return nc.apply(this, arguments); };
      } return o; } });
  }
  return r;
};
