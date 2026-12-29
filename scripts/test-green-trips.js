#!/usr/bin/env node
// Other parties' trips on the map (the agreed sketch's trip markers).
// Game.tripMarkers() lists Haven's people out on trips of their own
// (village.away, set by villager-agency.js startExpedition) at their own map
// node (npcNode), and places a marker only on ground the bearer has seen.
// The world inset carries the names on the cells it shows.
// Usage: node scripts/test-green-trips.js
'use strict';
const K = require('./godpath/lib');
const T = K.reporter('green-trips');

(async () => {
  const G = await K.load({ seed: Number(process.env.TEST_SEED || 7) });
  K.newRun(G);
  T.ok('the field can list who is out on a trip', typeof G.tripMarkers === 'function');
  if (typeof G.tripMarkers !== 'function') return T.done();
  const v = G.state.village, s = G.state.scholar;
  const hx = v.px ?? 4, hy = v.py ?? 4;
  T.ok('a fresh run: nobody is out', G.tripMarkers().length === 0, G.tripMarkers());

  const live = (v.roster || []).filter(id => id !== G.villagerId && !(G.getPerson(id) || {}).dead);
  const [a, b, c, d] = live;
  T.ok('the run has four of Haven\'s people to send out', !!d, live.length);
  if (!d) return T.done();

  T.section('a trip of their own');
  G.startExpedition(a, hx, hy, false, { tx: Math.min(8, hx + 2), ty: hy, duration: 8 });
  T.ok('the expedition marks them away', !!(v.away && v.away[a]), v.away);
  let m = G.tripMarkers();
  const node = G.npcNode(a);
  const ma = m.find(k => k.vid === a);
  T.ok('they are listed, at their own map node, with the trip\'s purpose', ma && ma.nx === node.nx && ma.ny === node.ny && ma.purpose === 'expedition' && ma.name && ma.name !== 'Someone', ma);
  T.ok('the marker says why they are out, in the game\'s own words', ma && ma.reason === G.awayReasonSentence(a), ma);

  T.section('only on ground you have seen');
  // A tile the bearer has never seen.
  let fog = null;
  for (let y = 0; y <= 8 && !fog; y++) for (let x = 0; x <= 8 && !fog; x++) if (!G.mapSeen(x, y) && Math.max(Math.abs(x - G.map.px), Math.abs(y - G.map.py)) <= 2) fog = { x, y };
  T.ok('there is unseen ground within the inset', !!fog, fog);
  if (!fog) return T.done();
  G.npcSetNode(a, fog.x, fog.y);
  m = G.tripMarkers().find(k => k.vid === a);
  T.ok('on unseen ground they are out, but not placed', m && m.seen === false, m);
  const cellAt = () => { const w = G.worldInset(2); for (const row of w.rows) for (const cl of row) if (cl.x === fog.x && cl.y === fog.y) return cl; return null; };
  T.ok('the inset shows nobody on the fog', cellAt() && cellAt().trips.length === 0, cellAt());
  (s.seenTiles = s.seenTiles || {})[fog.x + ',' + fog.y] = { k: 'v' };
  m = G.tripMarkers().find(k => k.vid === a);
  T.ok('once that ground is seen they are placed there', m && m.seen === true, m);
  T.ok('the inset names them on that cell', cellAt() && cellAt().trips.includes(m.name), cellAt());

  T.section('who is not a trip of Haven\'s');
  v.away[b] = { nx: hx, ny: hy, purpose: 'leave', sinceDay: s.day, sincePart: 0, duration: 4 };
  v.away[c] = { nx: hx, ny: hy, purpose: 'forage', sinceDay: s.day, sincePart: 0, duration: 4 };
  G.partyState().followers.push(c);
  v.away[d] = { nx: hx, ny: hy, purpose: 'water', sinceDay: s.day, sincePart: 0, duration: 4 };
  G.getPerson(d).dead = true;
  m = G.tripMarkers().map(k => k.vid);
  T.ok('one who walked away for good is not on a trip', !m.includes(b), m);
  T.ok('one travelling with you is with you, not on a trip', !m.includes(c), m);
  T.ok('the dead are not on a trip', !m.includes(d), m);
  T.ok('the one on the trek still is', m.includes(a), m);
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
