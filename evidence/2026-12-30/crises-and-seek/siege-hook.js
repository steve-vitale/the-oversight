// preload, read-only: TRACE=<dir>. Why the siege and blood-on-air crises fire or not: every raid launch and its aid
// crisis, how the crisis resolves, every village raid at Haven's treeline and its answer, every contest death,
// every crisis fired, and raidState().log at the end.
const M = require('module'), fs = require('fs'), path = require('path');
const A = process.argv, ai = k => { const i = A.indexOf(k); return i >= 0 ? A[i + 1] : null; };
const CHILD = A.includes('--child');
const D = path.join(process.env.TRACE, path.basename(ai('--root') || 'root') + '-' + (ai('--seed') || 'x'));
if (CHILD) fs.mkdirSync(D, { recursive: true });
let G = null;
const day = () => { try { return G.state.scholar.day; } catch (e) { return -1; } };
const put = o => { try { fs.appendFileSync(path.join(D, 'siege.jsonl'), JSON.stringify(Object.assign({ day: day() }, o)) + '\n'); } catch (e) { console.error('[sh put]', e.message); } };
function wrap(g, name, before, after) {
  const f = g[name]; if (typeof f !== 'function') { put({ t: 'nofn', name }); return; }
  g[name] = function () {
    let pre = null; try { pre = before ? before.apply(this, arguments) : null; } catch (e) { console.error('[sh ' + name + ' pre]', e.message); }
    const r = f.apply(this, arguments);
    try { if (after) after.call(this, r, pre, arguments); } catch (e) { console.error('[sh ' + name + ']', e.message); }
    return r;
  };
}
function arm(g) {
  wrap(g, 'denRaidLaunch', null, function (r) { if (r) put({ t: 'denLaunch', den: r.den && r.den.key, mid: r.den && r.den.mid, n: (r.raiders || []).length }); });
  wrap(g, 'raiseAidCrisis', function () { const c = this.aidCrisis && this.aidCrisis(); return c ? { open: true, raiders: !!c.raiders, name: c.name } : null; },
    function (r, pre, a) { put({ t: 'raise', name: a[0], wave: a[1], ok: !!r, blockedBy: r ? null : pre }); });
  wrap(g, 'resolveAidCrisis', function () { const c = this.aidCrisis && this.aidCrisis(); return c ? { raiders: !!c.raiders, name: c.name, since: c.sinceDay } : null; },
    function (r, pre, a) { put({ t: 'resolve', how: a[0], crisis: pre }); });
  wrap(g, '_vaStageRaidDefense', null, function (r, pre, a) { put({ t: 'vRaid', v: a[0] && a[0].id, pending: !!this.state.pendingRaidDefense }); });
  wrap(g, 'answerRaidDefense', null, function (r, pre, a) { put({ t: 'vAnswer', how: a[0], out: r }); });
  wrap(g, '_cxKillContestant', null, function (r, pre, a) { put({ t: 'contestDeath', pid: a[0], contest: a[1] || null }); });
  wrap(g, 'fireCrisis', function (k) { const pg = this.progState(); return !!(pg && pg.crises && pg.crises[k]); }, function (r, pre, a) { put({ t: 'crisis', kind: a[0], fired: !!r, already: pre }); });
  wrap(g, 'endRun', null, null);
}
const orig = M._load;
M._load = function (req) {
  const r = orig.apply(this, arguments);
  if (/sweep-compare/.test(req) && r && r.POLICY_REGISTRY && r.POLICY_REGISTRY.playloop && !r.POLICY_REGISTRY.playloop.__sh) {
    const pl = r.POLICY_REGISTRY.playloop, os = pl.setup;
    r.POLICY_REGISTRY.playloop = Object.assign({}, pl, { __sh: 1, setup(g, ctx) { G = g; const o = os ? os.call(this, g, ctx) : undefined; if (!g.__sh) { g.__sh = 1; arm(g); } return o; } });
  }
  return r;
};
process.on('exit', () => { try { if (G) put({ t: 'end', log: G.raidState ? G.raidState().log : null, crises: Object.keys((G.progState().crises) || {}), contests: ((G.state.village || {}).contestsHeld) || null }); } catch (e) { console.error('[sh end]', e.message); } });
