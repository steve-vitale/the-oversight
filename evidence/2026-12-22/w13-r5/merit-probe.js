// Merit-claim and fire-row probe (w13 r5, read-only measurement).
// Each day after the bot's evening: how close Haven is to each condition of
// darkPulls _darkStatusTick's merit claim, and the fire's rows (id, open or
// blocked) with how many evenings each has stood without a press.
//   ROOT=<tree> node merit-probe.js <seed> <days> <policy> <out.json>
const path = require('path'), fs = require('fs');
const ROOT = process.env.ROOT || path.resolve(__dirname, '../../..');
const { loadGame, setupGame, quietLog, runDays } = require(path.join(ROOT, 'scripts/sim-harness'));
const SV = require(path.join(ROOT, 'scripts/sim-value-probe'));
const seed = +process.argv[2], days = +process.argv[3] || 150, pol = process.argv[4] || 'playloop', out = process.argv[5];
(async () => {
  const base = SV.policyFor(pol);
  const { Game: G } = await loadGame({ seed, fullTelemetry: false });
  await quietLog(() => setupGame(G, null));
  const day = () => (G.state.scholar || {}).day || 0;
  const R = { seed, pol, merit: [], fire: [], goals: {}, leadsEver: 0, challenges: 0, meritAsks: 0 };
  let inPol = 0; const pressed = {};
  const gd = G.havenGatherDo; G.havenGatherDo = function (id) { if (inPol) pressed[String(id).replace(/:\w{6,}$/, '')] = day(); return gd.apply(this, arguments); };
  const ham = G.havenAsks; let lastMeritSeen = -1;
  const K = (((G.darkCfg ? G.darkCfg() : G.data.darkPulls) || {}).kinds || {}).status || { meritBy: 1.15 };
  const stand = {};   // fire row -> evenings shown in a row without a press
  const sample = () => {
    const v = G.state.village || {};
    const away = v.away || {};
    const home = (v.roster || []).filter(id => id && id !== G.villagerId && !away[id] && !(G.deadMarked && G.deadMarked(id)) && !((G.getPerson(id) || {}).dead));   // darkPulls residents()
    const leads = Object.entries(v.taskLeads || {}).filter(([t, h]) => h && home.includes(h));
    if (leads.length) R.leadsEver++;
    const gl = {}; let wanters = 0, freeWanters = 0, bestRatio = 0, eligible = 0;
    for (const c of home) {
      const g = G.npcGoal ? G.npcGoal(c) : null; gl[g || 'none'] = (gl[g || 'none'] || 0) + 1;
      if (g !== 'lead' && g !== 'prove') continue; wanters++;
      if (Object.values(v.taskLeads || {}).includes(c)) continue; freeWanters++;
      for (const [task, holder] of leads) {
        if (holder === c) continue;
        const mc = +G.villagerCompetence(c, task) || 0, mh = +G.villagerCompetence(holder, task) || 0;
        const r = mc / Math.max(0.01, mh); if (r > bestRatio) bestRatio = r;
        if (r >= (K.meritBy || 1.15)) eligible++;
      }
    }
    for (const [k, n] of Object.entries(gl)) R.goals[k] = (R.goals[k] || 0) + n;
    let shown = false; try { shown = (ham.call(G) || []).some(q => q.kind === 'merit'); } catch (e) { /* */ }
    if (shown) R.meritAsks++;
    if (v.challenge) R.challenges++;
    R.merit.push([day(), home.length, leads.length, wanters, freeWanters, +bestRatio.toFixed(3), eligible, shown ? 1 : 0]);
    // fire rows
    let L = []; try { const gs = G.havenGatherings(); L = Array.isArray(gs) ? gs : (gs && gs.list) || []; } catch (e) { /* */ }
    const now = {};
    for (const g of L) { const id = String(g.id).replace(/:\w{6,}$/, '') + (g.ok === false ? ':blocked' : ''); const full = String(g.id); now[full] = 1; stand[full] = pressed[String(g.id).replace(/:\w{6,}$/, '')] === day() ? 0 : (stand[full] || 0) + 1; }
    for (const k of Object.keys(stand)) if (!now[k]) delete stand[k];
    R.fire.push([day(), L.map(g => [String(g.id), g.ok === false ? 0 : 1, String(g.label || '').slice(0, 60), stand[String(g.id)] || 0])]);
  };
  const policy = Object.assign({}, base);
  for (const hk of ['setup', 'upkeep', 'daily', 'fight', 'contest', 'pending']) {
    if (typeof base[hk] !== 'function') continue;
    policy[hk] = function () { inPol++; let r; try { r = base[hk].apply(base, arguments); } finally { inPol--; } if (hk === 'daily') sample(); return r; };
  }
  await quietLog(() => runDays(G, policy, { days }));
  R.end = { day: day(), over: !!G.over, won: !!G.won };
  fs.writeFileSync(out, JSON.stringify(R));
})().catch(e => { console.error(e && e.stack || e); process.exit(1); });
