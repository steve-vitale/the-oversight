#!/usr/bin/env node
// test-village-roads-playloop.js (world lane 2026-12-28): standing at another
// village's fire, the place screen says what the roads did to it (roads.js):
// a feud with a neighbour (villageFeuding) or a village burned and leaderless
// (ov.disarray, from Haven's plunder or a titan led through), one phrase
// under the place name. Only where the village card is (a fire the bearer
// has seen): if you don't know, it doesn't show.
// Real game (sim-harness) and the real screen (scripts/lib/playloop-html.js).
// PREPARED: the bearer stands at the first village (journey state set, the
// engine's own checkVillageProximity); a feud pushed into roadsState().feuds
// and a disarray record set as roads.js writes them.
// Usage: node scripts/test-village-roads-playloop.js [seed]
'use strict';
const path = require('path');
const { loadGame, setupGame, quietLog } = require(path.join(__dirname, 'sim-harness.js'));
const PH = require(path.join(__dirname, 'lib', 'playloop-html.js'));
let pass = 0, fail = 0;
const ok = (name, cond, extra) => { if (cond) { pass++; console.log('ok - ' + name); } else { fail++; console.log('FAIL - ' + name + (extra ? ' :: ' + extra : '')); } };

(async () => {
  const { Game: G } = await loadGame({ seed: Number(process.argv[2]) || 7 });
  await quietLog(() => setupGame(G, 'Columbus, Ohio'));
  const [ov, o2, o3] = G.state.otherVillages;
  const day = () => G.state.scholar.day || 0;
  G.state.journey = { kind: 'explore', path: [{ x: ov.x, y: ov.y }], at: 1, start: { x: G.map.px, y: G.map.py } };
  G.map.px = ov.x; G.map.py = ov.y;
  await quietLog(() => G.checkVillageProximity());
  const line = () => { const m = PH.render(G).match(/data-pl-roadwhy>([^<]*)</); return m ? m[1] : ''; };
  ok('scene: at their fire, the village card is on the place screen', /data-pl-vc=/.test(PH.render(G)) && !!G.villageCard(ov.id));
  ok('control: a village at peace says nothing of the roads', line() === '');
  // A feud elsewhere is not theirs.
  const feuds = G.roadsState().feuds;
  feuds.push({ a: o2.id, b: o3.id, day: day(), until: day() + 30 });
  ok('control: a feud between two other villages is not said here', line() === '', line());
  feuds.length = 0;
  feuds.push({ a: o2.id, b: ov.id, day: day(), until: day() + 30 });
  ok('at feud: said under the place name, naming the other village', line() === `At feud with ${o2.name}: they raid each other`, line());
  feuds[0] = { a: ov.id, b: o3.id, day: day(), until: day() + 30 };
  ok('either side of the feud: it names the other village, never their own', line() === `At feud with ${o3.name}: they raid each other`, line());
  feuds[0].until = day();
  ok('a feud that has run out is not said', line() === '', line());
  feuds.length = 0;
  ov.disarray = { until: day() + 30, by: 'haven', day: day() };
  ok('burned and in disarray: said', /^Burned and in disarray/.test(line()), line());
  ov.disarray.until = day();
  ok('disarray over: not said', line() === '', line());
  // From a fire the bearer has not seen (the card's own fog gate), nothing.
  ov.disarray.until = day() + 30;
  const seen0 = G.mapSeen, hive0 = G.hiveSight;
  G.mapSeen = () => null; G.hiveSight = () => false;
  ok('control: a fire the bearer has not seen says nothing', line() === '', line());
  G.mapSeen = seen0; G.hiveSight = hive0;
  ok('one phrase, never a press', !/<button[^>]*data-pl-roadwhy/.test(PH.render(G)) && (PH.render(G).match(/data-pl-roadwhy/g) || []).length === 1);

  console.log(`\ntest-village-roads-playloop: ${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
