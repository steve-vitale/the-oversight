// w5-r5 late-war deeds probe (tp.js from r4 plus deed receipts and a measurement-only LW_WEIGHTS override) (measurement only; scratch, D:). Runs the real goals-probe in a
// frozen tree (ROOT), capturing the Game to read the Table's own receipts and the run's state.
// Env: ROOT, SEED, POLICY, DAYS, OUT, SIM_LANDING=varied, TP_ARM (none|strong).
const path = require('path'), fs = require('fs');
const ROOT = process.env.ROOT;
const H = require(path.join(ROOT, 'scripts/sim-harness.js'));
let G = null;
const lg = H.loadGame;
H.loadGame = async function (o) { const r = await lg.apply(this, arguments); G = r.Game; if (process.env.LW_WEIGHTS) { try { Object.assign(G.data.tableBeats.price.lateWar, JSON.parse(process.env.LW_WEIGHTS)); } catch (e) { console.warn('[tp] LW', e.message); } } instrument(G); return r; };
const policyName = process.env.POLICY || 'capable';
const pmod = require(path.join(ROOT, 'scripts/policies', policyName + '.js'));
const policy = pmod[policyName] || pmod;
let pctx = null;
const pd = policy.daily;
policy.daily = function (Gm, ctx) { pctx = ctx; return pd.apply(this, arguments); };
const GP = require(path.join(ROOT, 'scripts/goals-probe.js'));
const warn = (w, e) => console.warn('[tp] ' + w + ': ' + (e && e.message || e));
const TL = { announceDay: null, sit: null, walks: [], fails: [], choices: [], samples: [], deaths: [], scatter: null, strongActs: [] };
const dayNow = () => ((G.state || {}).scholar || {}).day || 0;
function snap() {
  const s = G.state.scholar || {}, v = G.state.village || {};
  const o = { day: dayNow() };
  try { o.roster = (v.roster || []).filter(id => { const p = G.getPerson && G.getPerson(id); return p && !p.dead; }).length; } catch (e) { warn('roster', e); }
  try { o.pantry = Math.round(G.pantryKcal()); } catch (e) { warn('pantry', e); }
  try { o.hungryDays = v.hungryDays || 0; } catch (e) { warn('hd', e); }
  try { o.facts = G.tableRunFacts(); } catch (e) { warn('facts', e); }
  try { const st = G.tableSeat(); o.seat = st.seat; o.seatDetail = st.detail; } catch (e) { warn('seat', e); }
  try { o.ladder = G._ladderSeatRead(); } catch (e) { warn('ladder', e); }
  try { o.cls = G.godpathClass ? G.godpathClass('player') : null; } catch (e) { warn('cls', e); }
  try { o.lean = G.godpathLean ? G.godpathLean('player') : null; } catch (e) { warn('lean', e); }
  try { o.abilities = (s.abilities || []).map(a => (a && a.id || a) + ':' + ((a && a.level) | 0)); } catch (e) { warn('ab', e); }
  try { o.road = G.runRoad ? G.runRoad() : null; } catch (e) { warn('road', e); }
  try { o.hp = s.health; } catch (e) { warn('hp', e); }
  try { if (G.tableLateWarVeterans) { const lv = G.tableLateWarVeterans(), la = G.tableLateWarAnswered(); o.lw = { vets: lv.ids.length, by: lv.by, ans: la, deeds: ((G.state.lateWar || {}).deeds || []).length, answered: ((G.state.lateWar || {}).answered || []).slice(-30) }; o.lwDeedKinds = {}; for (const d of ((G.state.lateWar || {}).deeds || [])) o.lwDeedKinds[d.deed] = (o.lwDeedKinds[d.deed] || 0) + 1; } } catch (e) { warn('lw', e); }
  try { if (G.state.lateWar) { const rs = (G.state.village || {}).roster || []; o.lwRaw = { d: G.state.lateWar.deeds.map(d => [d.who, d.deed, d.wave, d.day]), a: G.state.lateWar.answered.map(a => [a.how, a.wave, a.day]), living: rs.filter(id => { const p = G.vpOf(id); return p && !p.dead; }).concat([G.villagerId]), killers: G.livingVeteranIds(5) }; } } catch (e) { warn('lwraw', e); }
  try { o.kills45 = (G.state.waveKillLog || []).filter(e => (e.w | 0) >= 4).length; } catch (e) { warn('k45', e); }
  return o;
}
function doors() {
  const out = [];
  try {
    for (const p of (G.tableEarnedPaths() || [])) {
      const d = { id: p.id, earned: !!p.earned, strength: p.strength | 0 };
      if (p.earned) {
        try { const pr = G.tablePrice(p.id); d.open = pr.open; d.terms = pr.terms.map(t => t.fact + '=' + t.have + ':' + t.n).join(' '); } catch (e) { warn('price', e); }
        try { const br = G.tableBranch(p.id); d.branch = br.branch; d.band = br.band || null; } catch (e) { warn('branch', e); }
        try { const b = G.tableBar({ path: p.id, branch: d.branch || 'light', opening: { path: p.id }, meters: {} }); d.bar = b ? b.bar : null; d.main = b ? b.main : null; } catch (e) { warn('bar', e); }
      }
      out.push(d);
    }
  } catch (e) { warn('doors', e); }
  return out;
}
function instrument(Gm) {
  const wrap = (fn, before, after) => { const o = Gm[fn]; if (typeof o !== 'function') return; Gm[fn] = function () { if (TL._searching) return o.apply(this, arguments); let pre; try { pre = before && before.apply(this, arguments); } catch (e) { warn(fn + ' pre', e); } const r = o.apply(this, arguments); try { after && after.call(this, pre, arguments, r); } catch (e) { warn(fn + ' post', e); } return r; }; };
  wrap('tableScene', () => ({ done: !!(Gm.progState().tableDone), d: dayNow() }), function (pre) {
    const T = Gm.tableState();
    if (!pre.done && Gm.progState().tableDone && !TL.sit) TL.sit = { day: pre.d, seat: T.seat, doors: doors(), snap: snap() };
  });
  wrap('tableAnnounce', null, function () { if (TL.announceDay == null && Gm.progState().tableAnnounced) TL.announceDay = dayNow(); });
  wrap('tableStartPath', (pid) => ({ pid, failedBefore: (Gm.tableState().failedDoors || []).slice() }), function (pre) {
    const T = Gm.tableState();
    TL.walks.push({ path: pre.pid, day: dayNow(), branch: T.branch, band: T.band || null, failedBefore: pre.failedBefore, opening: T.opening ? { open: T.opening.open, terms: T.opening.terms } : null, meters0: Object.assign({}, T.meters) });
  });
  wrap('tableFail', (reason) => { const T = Gm.tableState(); return { path: T.path, beat: T.beat | 0, reason: String(reason || ''), meters: Object.assign({}, T.meters), day: dayNow() }; }, function (pre) { TL.fails.push(pre); });
  wrap('tableChoose', (id) => { const T = Gm.tableState(); return { path: T.path, beat: T.beat | 0, id: String(id), opts: (((Gm.state.scholar || {}).tableChoices || {}).options || []).map(o => o.id) }; }, function (pre) { pre.meters = Object.assign({}, Gm.tableState().meters); TL.choices.push(pre); });
  wrap('tableResolveFinal', (id) => ({ id: String(id), path: Gm.tableState().path }), function (pre) { TL.final = pre; });
}
// Strong-player arm hook (filled in by strong.js when TP_ARM=strong).
if (process.env.TP_ARM && process.env.TP_ARM !== 'none') require(path.join(__dirname, 'arm-' + (process.env.TP_ARM === 'strong' ? 'strongp' : process.env.TP_ARM) + '.js'))({ policy, getG: () => G, TL, doors, snap });
const pd2 = policy.daily;
policy.daily = function (Gm, ctx) {
  const r = pd2.apply(this, arguments);
  try { const d = dayNow(); if (d % 10 === 0 && !TL.samples.some(x => x.day === d)) TL.samples.push(snap()); } catch (e) { warn('sample', e); }
  return r;
};
(async () => {
  const seed = Number(process.env.SEED), days = Number(process.env.DAYS || 200);
  const out = await GP.probe({ seed, policyName, days, arm: 'none' });
  const T = G.tableState();
  const keep = ['capPriceWaits', 'capFullSeatHolds', 'capSeatDay', 'capSeatKind', 'capSeatTaken', 'capTablePath', 'capBarChangedDoor', 'capBarPicks', 'capCapstoneDelivered', 'capTablePreviewSeen', 'plTableWaits', 'plTableLastChance', 'capGreedyWaits'];
  const cx = {};
  for (const k of Object.keys(pctx || {})) if (keep.includes(k) || /^(cap|pl)Table|Seat|Price/.test(k)) { const v = pctx[k]; if (typeof v !== 'object' || Array.isArray(v)) cx[k] = v; }
  out.tp = {
    root: process.env.ROOT_ID || null, arm: process.env.TP_ARM || 'none',
    runEndFull: G.state.runEnd || null, scatter: G.state.scatter ? { day: G.state.scatter.day, cause: G.state.scatter.cause, adoptedDay: G.state.scatter.adoptedDay, ended: G.state.scatter.ended } : null,
    table: { seat: T.seat || null, result: T.result || null, winTier: T.winTier || null, path: T.path || null, branch: T.branch || null, failedDoors: T.failedDoors || [], closes: T.closes || [], fails: T.fails || [], phase: T.phase || null },
    tl: TL, end: snap(), endDoors: doors(), ctx: cx,
  };
  fs.writeFileSync(process.env.OUT, JSON.stringify(out));
})().catch(e => { console.error(e && e.stack || e); process.exit(1); });
