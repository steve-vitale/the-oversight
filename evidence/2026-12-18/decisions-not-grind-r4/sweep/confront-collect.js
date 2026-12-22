// Confront cause collector (w13 r4 sweep, scratch). One bot run; at every
// daily hook, for each person whose card offers Confront, records the causes
// confrontRead uses (raw honest view, trust, confronter temperament, story
// distortion); and records each actual confront press the same way.
//   ROOT=<tree> node confront-collect.js <seed> <days> <policy> <out.json>
const path = require('path'), fs = require('fs');
const ROOT = process.env.ROOT || path.resolve(__dirname, '../../../..');
const { loadGame, setupGame, quietLog, runDays } = require(path.join(ROOT, 'scripts/sim-harness'));
const SV = require(path.join(ROOT, 'scripts/sim-value-probe'));
const seed = +process.argv[2], days = +process.argv[3] || 150, pol = process.argv[4] || 'playloop', out = process.argv[5];
(async () => {
  const base = SV.policyFor(pol);
  const { Game: G } = await loadGame({ seed, fullTelemetry: false });
  await quietLog(() => setupGame(G, null));
  const R = { seed, pol, offers: [], presses: [], temper: null };
  const cause = (vid, g) => {
    const r = G.repOf(vid) || {};
    return { d: G.state.scholar.day, vid, honest: r.honest || 0, trust: ((G.state.village.trust || {})[vid] || 10), temper: G.npcTemper ? G.npcTemper(G.villagerId) : 'steady', dist: (g && g.distortion) || 0, clears: G.confrontRead(vid, g).clears };
  };
  const cg = G.confrontGossip;
  G.confrontGossip = function (vid) { const g = G.confrontStory(vid); if (g) R.presses.push(cause(vid, g)); return cg.apply(this, arguments); };
  const seen = new Set();
  const sample = () => {
    try {
      for (const vid of Object.keys((G.state.village || {}).trust || {})) {
        const g = G.confrontStory(vid); if (!g) continue;
        const key = vid + '|' + (g.day) + '|' + (g.action);
        if (seen.has(key)) continue; seen.add(key);   // one offer row per story per teller, its first evening
        R.offers.push(cause(vid, g));
      }
    } catch (e) { R.err = String(e.message); }
  };
  const policy = Object.assign({}, base);
  const dl = base.daily;
  policy.daily = function () { const r = dl.apply(base, arguments); sample(); return r; };
  await quietLog(() => runDays(G, policy, { days }));
  R.temper = G.npcTemper ? G.npcTemper(G.villagerId) : null;
  R.end = { day: G.state.scholar.day, over: !!G.over, won: !!G.won };
  fs.writeFileSync(out, JSON.stringify(R));
})().catch(e => { console.error(e && e.stack || e); process.exit(1); });
