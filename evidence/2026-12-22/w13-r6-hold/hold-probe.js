// Refusal-hold isolation probe (w13 r6). One playloop run, loaded as
// goals-probe loads it (policies/playloop.js, Columbus, SIM_LANDING from env).
// HOLD=off: the failing control (applicationHeld always false), else as is.
// Records accepts, refusals, residents per day, starvation deaths, outcome,
// asks shown per evening, and for every refused person a daily trace.
//   ROOT=<tree> HOLD=on|off SIM_LANDING=varied node hold-probe.js <seed> <days> <out.json>
const path = require('path'), fs = require('fs');
const ROOT = process.env.ROOT || path.resolve(__dirname, '../../..');
const { loadGame, setupGame, quietLog, runDays } = require(path.join(ROOT, 'scripts/sim-harness'));
const seed = +process.argv[2], days = +process.argv[3] || 120, out = process.argv[4];
(async () => {
  const pmod = require(path.join(ROOT, 'scripts/policies/playloop.js'));
  const base = pmod.playloop || pmod;
  const { Game: G } = await loadGame({ seed, fullTelemetry: false });
  await quietLog(() => setupGame(G, 'Columbus, Ohio'));
  if (process.env.HOLD === 'off') G.applicationHeld = () => false;
  const day = () => (G.state.scholar || {}).day || 0;
  const R = { seed, hold: process.env.HOLD || 'on', accepted: 0, refused: 0, appsShown: 0, starved: 0, resDays: 0, nDays: 0, asksShown: 0, evenings: 0, perPerson: {}, trace: {}, refusals: [] };
  const pd = () => { try { return G.pantryDaysEstimate(); } catch (e) { return null; } };
  const room = () => { try { return G.growthStatus().room; } catch (e) { return null; } };
  const ovOf = id => ((G.state.otherVillages) || []).find(o => o && o.id === id) || null;
  const acc = G.acceptApplication; G.acceptApplication = function (id) { const r = acc.apply(this, arguments); if (r) R.accepted++; return r; };
  const ref = G.refuseApplication; G.refuseApplication = function (id) {
    const a = (G.mshipState().applications || []).find(x => x.id === id);
    if (a) {
      R.refused++; R.perPerson[a.faceId] = (R.perPerson[a.faceId] || 0) + 1;
      let fsOk = null; try { fsOk = !!G.foodSupports(1).ok; } catch (e) { /* */ }
      R.refusals.push({ d: day(), id: a.faceId, v: a.fromVillage, cause: a.cause, asks: G.applicationAsks ? G.applicationAsks(a) : null, pantryDays: pd(), room: room(), foodOk: fsOk });
      if (!R.trace[a.faceId]) R.trace[a.faceId] = { v: a.fromVillage, from: day(), rows: [] };
      R.trace[a.faceId].last = { d: day(), asks: G.applicationAsks ? G.applicationAsks(a) : null };
    }
    return ref.apply(this, arguments);
  };
  const hv = G.hurtVillager; if (hv) G.hurtVillager = function (vid, dmg, cause) { const was = !!((G.getPerson(vid) || {}).dead); const r = hv.apply(this, arguments); if (!was && cause === 'starvation' && ((G.getPerson(vid) || {}).dead)) R.starved++; return r; };
  const seenApp = {};
  const askIds = new Set();
  const snapAsks = () => { try { for (const q of (G.havenAsks() || [])) askIds.add(q.kind + ':' + q.id); } catch (e) { /* */ } };
  const thresh = () => { try { return G._applyRules().threshold || 1; } catch (e) { return 1; } };
  const evening = () => {
    R.evenings++; R.asksShown += askIds.size; askIds.clear();
    const m = G.mshipState();
    for (const a of (m.applications || [])) { const k = a.id + '@' + a.day; if (!seenApp[k]) { seenApp[k] = 1; R.appsShown++; } }
    const roster = (G.state.village.roster || []).filter(id => id !== G.villagerId);
    R.resDays += roster.length; R.nDays++;
    // the refused, today
    const pdays = pd(), rm = room();
    let fsOk = null; try { fsOk = !!G.foodSupports(1).ok; } catch (e) { /* */ }
    let drawn = {}; try { for (const d of G.migrantDrawn()) drawn[d.id] = 1; } catch (e) { /* */ }
    const pending = {}; for (const a of (m.applications || []).concat(m.arrivals || [])) pending[a.faceId] = 1;
    const ta = m.turnedAway || {};
    for (const [fid, T] of Object.entries(R.trace)) {
      if (T.done) continue;
      const ov = ovOf(T.v); const p = ov && (ov.roster || []).find(x => x && x.id === fid);
      const row = { d: day(), alive: !!(p && p.alive !== false), res: p ? +(+p.leaveResolve || 0).toFixed(2) : null, over: p ? (+p.leaveResolve || 0) >= thresh() : false, drawn: !!drawn[T.v], pending: !!pending[fid], pantryDays: pdays == null ? null : Math.round(pdays), room: rm, foodOk: fsOk };
      if (p && G.genApplicant && G.applicationAsks) {
        const mo = G.applicantMotives ? null : null;
        const app = G.genApplicant({ ov, face: p, cause: (T.last && T.last.asks || '').split('|')[0] || 'name' });
        const asks = G.applicationAsks(app);
        row.same = asks === (T.last && T.last.asks);
        const mine = ta['p:' + fid], home = ta['v:' + T.v];
        row.heldBy = (mine && mine.asks === asks) ? 'person' : (home && home.asks === asks) ? 'village' : null;
        if (!row.same) row.diff = diffAsks(T.last.asks, asks);
      }
      if (!p || p.alive === false) T.done = true;
      T.rows.push(row);
    }
  };
  function diffAsks(a, b) { const A = String(a).split('|'), B = String(b).split('|'), names = ['cause', 'reasons', 'famine', 'trouble', 'ties'], o = []; for (let i = 0; i < 5; i++) if (A[i] !== B[i]) o.push(names[i]); return o; }
  const policy = Object.assign({}, base);
  const dl = base.daily; policy.daily = function () { snapAsks(); const r = dl.apply(base, arguments); snapAsks(); evening(); return r; };
  await quietLog(() => runDays(G, policy, { days }));
  R.end = { day: day(), over: !!G.over, won: !!G.won, lost: !!G.over && !G.won };
  R.maxPerPerson = Math.max(0, ...Object.values(R.perPerson));
  fs.writeFileSync(out, JSON.stringify(R));
})().catch(e => { console.error(e && e.stack || e); process.exit(1); });
