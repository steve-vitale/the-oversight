// usage: node syn-probe.js ROOT SEED DAYS  -> per-day line: day pantryKcal roster | player synergies | villager synergies
'use strict';
const path = require('path');
const ROOT = process.argv[2], seed = +process.argv[3], days = +(process.argv[4] || 90);
const { loadGame, setupGame, quietLog, runDays } = require(path.join(ROOT, 'scripts', 'sim-harness.js'));
const pmod = require(path.join(ROOT, 'scripts', 'policies', 'capable.js'));
const policy = pmod.capable || pmod;
(async () => {
  const { Game: G } = await loadGame({ seed, fullTelemetry: true });
  await quietLog(() => setupGame(G, 'Columbus, Ohio'));
  const lines = [];
  const wrapped = Object.assign({}, policy, {
    daily(Gm, ctx) {
      const r = policy.daily ? policy.daily.call(policy, Gm, ctx) : undefined;
      const s = Gm.state.scholar || {}, v = Gm.state.village || {};
      const ns = {}; for (const [k, a] of Object.entries(v.npcSynergies || {})) if ((a || []).length) ns[k.slice(-4)] = a.join('+');
      const pk = (v.pantry || []).reduce((t, i) => t + (i.kcalEach || 0) * (i.units || 1), 0);
      lines.push([s.day, pk, (v.roster || []).length, (s.activeSynergies || []).join('+'), JSON.stringify(ns), (s.godhood && (s.godhood.active || []).join('+')) || ''].join(' | '));
      return r;
    },
  });
  if (policy.setup) wrapped.setup = policy.setup.bind(policy);
  await quietLog(() => runDays(G, wrapped, { days, ctx: {} }));
  process.stdout.write(lines.join('\n') + '\n');
})().catch(e => { console.error(e); process.exit(1); });
