// Refusal probe (w13 r5, scratch): every application shown, every answer,
// and whether a refused person (or village) returns with nothing changed.
//   ROOT=<tree> node refuse-probe.js <seed> <days> <policy> <out.json>
const path = require('path'), fs = require('fs');
const ROOT = process.env.ROOT || path.resolve(__dirname, '../../..');
const { loadGame, setupGame, quietLog, runDays } = require(path.join(ROOT, 'scripts/sim-harness'));
const SV = require(path.join(ROOT, 'scripts/sim-value-probe'));
const seed = +process.argv[2], days = +process.argv[3] || 150, pol = process.argv[4] || 'playloop', out = process.argv[5];
(async () => {
  const base = SV.policyFor(pol);
  const { Game: G } = await loadGame({ seed, fullTelemetry: false });
  await quietLog(() => setupGame(G, null));
  const R = { seed, pol, apps: [], answers: [] };
  const day = () => (G.state.scholar || {}).day || 0;
  const world = (app) => {
    const ov = ((G.state.otherVillages) || []).find(o => o.id === app.fromVillage) || {};
    let room = null, food = null, ties = null;
    try { room = G.growthStatus().room; } catch (e) { /* */ }
    try { food = !!G.foodSupports(1).ok; } catch (e) { /* */ }
    try { ties = G._havenTiesOf(app.fromVillage); } catch (e) { /* */ }
    return { famine: !!ov.famine, trouble: !!(G.villageInDisorder && G.villageInDisorder(ov.id)), room, food, ties, roster: (G.state.village.roster || []).length, cause: app.cause };
  };
  const seen = {};
  const sample = () => {
    const m = G.mshipState ? G.mshipState() : {};
    for (const a of (m.applications || [])) { if (seen[a.id + '@' + a.day]) continue; seen[a.id + '@' + a.day] = 1; R.apps.push({ d: day(), id: a.faceId, v: a.fromVillage, w: world(a) }); }
  };
  for (const fn of ['acceptApplication', 'refuseApplication']) {
    const o = G[fn]; G[fn] = function (id) { const m = G.mshipState(); const a = (m.applications || []).find(x => x.id === id); if (a) R.answers.push({ d: day(), id: a.faceId, v: a.fromVillage, c: fn === 'acceptApplication' ? 'accept' : 'refuse', w: world(a) }); return o.apply(this, arguments); };
  }
  R.asks = {}; const ha = G.havenAnswer; G.havenAnswer = function (id, c) { try { const q = (G.havenAsks() || []).find(x => String(x.id) === String(id)); if (q) { const k = q.kind + ':' + c; R.asks[k] = (R.asks[k] || 0) + 1; } } catch (e) { /* */ } return ha.apply(this, arguments); };
  const policy = Object.assign({}, base); const dl = base.daily; policy.daily = function () { sample(); const r = dl.apply(base, arguments); sample(); return r; };
  await quietLog(() => runDays(G, policy, { days }));
  R.end = { day: day(), over: !!G.over, won: !!G.won };
  fs.writeFileSync(out, JSON.stringify(R));
})().catch(e => { console.error(e && e.stack || e); process.exit(1); });
