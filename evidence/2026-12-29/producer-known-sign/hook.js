// preload, read-only: TRACE=<dir>. Per case: hearth-cold nights (and why),
// Producer raids (a den raid with a wave-5 raider), Producer contacts noted
// as sign (met/evaded/gave-room), village-known signs, win-plan stats, and
// the first day a Producer was faced. Changes no state.
const M = require('module'), fs = require('fs'), path = require('path');
const A = process.argv, ai = k => { const i = A.indexOf(k); return i >= 0 ? A[i + 1] : null; };
const CHILD = A.includes('--child');
const D = path.join(process.env.TRACE, path.basename(ai('--root') || 'root') + '-' + (ai('--seed') || 'x'));
if (CHILD) fs.mkdirSync(D, { recursive: true });
let G = null;
const out = { prodRaids: [], contacts: {}, contactDays: {}, knownKinds: {} };
const day = () => { try { return G.state.scholar.day; } catch (e) { return null; } };
const w5 = mid => { try { return ((G.data.monsters || []).find(d => d.id === mid) || {}).wave === 5; } catch (e) { return false; } };
function wrap(g) {
  if (!g || g.__kh) return; g.__kh = 1;
  const dl = g.denRaidLaunch;
  if (dl) g.denRaidLaunch = function () { const r = dl.apply(this, arguments); try { if (r && (r.raiders || []).some(m => m && w5(m.id))) out.prodRaids.push(day()); } catch (e) { console.error('[kh] raid', e.message); } return r; };
  const ns = g.winPlanNoteSighting;
  if (ns) g.winPlanNoteSighting = function (mid, vid, kind, allies, seen, place) {
    try { if (w5(mid)) { const k = (place && place.known) ? 'known:' + kind : kind; out.contacts[k] = (out.contacts[k] || 0) + 1; if (!(place && place.known)) { out.contactDays[day()] = 1; } } } catch (e) { console.error('[kh] ns', e.message); }
    return ns.apply(this, arguments);
  };
}
process.on('exit', () => {
  if (!CHILD || !G) return;
  try {
    const v = (G && G.state && G.state.village) || {};
    const uw = v.upkeepWork || {};
    out.day = day(); out.coldNights = uw.coldNights || 0; out.coldCauses = uw.coldCauses || {};
    out.winPlanStats = v.winPlanStats || {};
    out.contactDays = Object.keys(out.contactDays).length;
    fs.writeFileSync(path.join(D, 'known.json'), JSON.stringify(out));
  } catch (e) { console.error('[kh] write', e.message); }
});
const orig = M._load;
M._load = function (req) {
  const r = orig.apply(this, arguments);
  if (/sweep-compare/.test(req) && r && r.POLICY_REGISTRY && r.POLICY_REGISTRY.playloop && !r.POLICY_REGISTRY.playloop.__kh) {
    const pl = r.POLICY_REGISTRY.playloop, os = pl.setup;
    r.POLICY_REGISTRY.playloop = Object.assign({}, pl, { __kh: 1, setup(g, ctx) { G = g; const o = os ? os.call(this, g, ctx) : undefined; wrap(g); return o; } });
  }
  return r;
};
