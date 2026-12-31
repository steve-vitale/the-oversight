#!/usr/bin/env node
// Haven in its own view (the agreed sketch: Haven on screen "Both").
// Game.havenView() is Haven from anywhere: each living person but the
// bearer counted once (home, out, with you, gone), everyone out on a trip
// named even past what the bearer has seen, its stores by the header's one
// rule (pantryDaysEstimate) and its hungry nights (pantryReserveStatus).
// Usage: node scripts/test-green-haven-view.js
'use strict';
const K = require('./godpath/lib');
const T = K.reporter('green-haven-view');

(async () => {
  const G = await K.load({ seed: Number(process.env.TEST_SEED || 7) });
  K.newRun(G);
  T.ok('the field can show Haven in its own view', typeof G.havenView === 'function');
  if (typeof G.havenView !== 'function') return T.done();
  const v = G.state.village, s = G.state.scholar;
  const live = (v.roster || []).filter(id => id !== G.villagerId && !(G.getPerson(id) || {}).dead);
  const sum = h => h.people.home + h.people.out + h.people.withYou + h.people.gone;
  let h = G.havenView();
  T.ok('at Haven: here, and everyone is home', h.atHaven && h.dist === 0 && h.people.home === live.length && sum(h) === live.length, h);
  T.ok('its stores by the header\'s one rule', h.nights === G.pantryDaysEstimate(), { view: h.nights, header: G.pantryDaysEstimate() });
  T.ok('its water as Haven holds it', h.water.clean === Math.round((v.water || {}).clean || 0), h.water);

  const [a, b, c] = live;
  const hx = v.px ?? 4, hy = v.py ?? 4;
  G.startExpedition(a, hx, hy, false, { tx: Math.min(8, hx + 3), ty: hy, duration: 12 });
  v.away[b] = { nx: hx, ny: hy, purpose: 'leave', sinceDay: s.day, sincePart: 0, duration: 4 };
  G.partyState().followers.push(c);
  // the trekker on ground never seen
  let fog = null;
  for (let y = 0; y <= 8 && !fog; y++) for (let x = 0; x <= 8 && !fog; x++) if (!G.mapSeen(x, y)) fog = { x, y };
  if (fog) G.npcSetNode(a, fog.x, fog.y);
  h = G.havenView();
  T.ok('each person counted once: one out, one gone, one with you', h.people.out === 1 && h.people.gone === 1 && h.people.withYou === 1 && sum(h) === live.length, h.people);
  const name = G.firstRef(a);
  T.ok('the one out is named, even past what you have seen', h.trips.length === 1 && h.trips[0].name === name && h.trips[0].seen === false, h.trips);

  T.section('from away');
  const x0 = G.map.px, y0 = G.map.py;
  for (const [dx, dy] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) { G.travelTo(x0 + dx, y0 + dy); if (G.map.px !== x0 || G.map.py !== y0) break; }
  h = G.havenView();
  const hv = G.homeVector();
  T.ok('away, Haven is still in view, with the way back', !h.atHaven && h.dist === hv.dist && h.arrow === hv.arrow && h.dist >= 1, h);

  T.section('hungry nights');
  v.hungryDays = 2;
  h = G.havenView();
  const rs = G.pantryReserveStatus();
  T.ok('hungry nights as the reserve counts them', h.hungryNights === (rs.warning ? rs.nights : 0) && h.hungryNights === 2 && h.graceNights === rs.limit, { h: h.hungryNights, rs });
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
