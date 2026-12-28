#!/usr/bin/env node
// test-haven-network-line.js: the Network's march is told where the Table's
// seat is, in the play loop as in the classic Haven panel (app.js otLine,
// network-campaign.js networkStatus; world lane, goal C7, 2026-12-28).
// The seat row (havenLife.js havenGatherings 'table:seat') carries
// networkStatus' own words once the Network is summoned; before that,
// nothing of it shows ("If you don't know, it doesn't show").
// Mutant: haven-network-line-dropped.
'use strict';
const K = require('./godpath/lib');
const T = K.reporter('haven-network-line');

(async () => {
  const G = await K.load({ seed: Number(process.env.TEST_SEED || 7) });
  K.newRun(G);
  G.state.systemArrived = true;
  // The seat as tablePreview gives it once the Table is set (a prepared scene).
  G.tablePreview = () => ({ seat: 'middling', doors: ['the long road'], ready: true, overtime: 1, standingCost: 2, read: '' });
  const seat = () => (G.havenGatherings() || []).find(x => x.id === 'table:seat');
  T.ok('before the Network is summoned, the seat says nothing of it', !!seat() && !/Network/.test(seat().sub) && G.networkStatus() === null, seat() && seat().sub);
  const c = G.networkCampaign();
  c.summoned = true;
  const ns = G.networkStatus();
  T.ok('summoned, networkStatus has a line', !!ns, ns);
  const s = seat();
  const body = String(ns).replace(/^\S*\s*THE NETWORK — /, '');
  T.ok('the seat row carries the march in networkStatus\' own words', !!s && s.sub.includes('The Network: ' + body), s && s.sub);
  c.done = true;
  T.ok('when the Network is off the air, the seat says so', /off the air/.test(seat().sub), seat().sub);
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
