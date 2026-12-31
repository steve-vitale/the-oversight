#!/usr/bin/env node
// The compass's Walk home pays for the walk (journeys.js leg_costs_walking):
// each tile walked home is a leg, JOURNEY_LEG_STEPS ticks and as many
// walking steps' kcal, the price journeyLeg charges. Before 2026-12-30 it
// crossed tiles through travelTo for nothing: a free ride home.
// Usage: node scripts/test-walkhome-pays-legs.js
'use strict';
const K = require('./godpath/lib');
const T = K.reporter('walkhome-pays-legs');
(async () => {
  const G = await K.load({ seed: Number(process.env.TEST_SEED || 7) });
  K.newRun(G);
  G.state.worldMonsters = [];
  const s = G.state.scholar, v = G.state.village || {}, hx = v.px ?? 4, hy = v.py ?? 4;
  // Two tiles out by plain travel (setup only).
  for (let i = 0; i < 2; i++) { const x = G.map.px, y = G.map.py; for (const [dx, dy] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) { if (Math.abs(x + dx - hx) + Math.abs(y + dy - hy) <= i) continue; G.travelTo(x + dx, y + dy); if (G.map.px !== x || G.map.py !== y) break; } }
  const out = Math.abs(G.map.px - hx) + Math.abs(G.map.py - hy);
  T.ok('set up away from Haven', out >= 1, JSON.stringify({ at: [G.map.px, G.map.py], hx, hy }));
  s.dayTicks = 0; G.dayPart = 0; s.kcal = 2000; s.animal = null;
  const t0 = s.dayTicks, k0 = s.kcal;
  const r = G.walkHome();
  const leg = G.JOURNEY_LEG_STEPS, step = G.walkStepKcal();
  T.ok('the leg is the journeys price, 8 ticks', leg === 8, String(leg));
  T.ok('Walk home walked at least one tile', r.steps >= 1, JSON.stringify(r));
  T.ok('each tile walked home took a leg of time', s.dayTicks - t0 === r.steps * leg, JSON.stringify({ ticks: s.dayTicks - t0, steps: r.steps }));
  // Walking kcal only: eating does not happen inside walkHome; the clock may
  // charge nothing else in 16-24 ticks at dawn (no day end crossed).
  T.ok('each tile walked home cost a leg of walking kcal', Math.round(k0 - s.kcal) >= r.steps * leg * step, JSON.stringify({ kcal: k0 - s.kcal, want: r.steps * leg * step }));
  T.done();
})();
