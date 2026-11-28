#!/usr/bin/env node
'use strict';
// Proof: trail-talk pool restarts every outing (journey-social-life r297,
// Arm A; the r283 TRAIL NO-GO — max recurrence 5 on seed 45855).
//
// THE DEFECT: `talkLine` (`src/js/favor-forage.js`) keeps `r.talkUsed` on
// the forageRun ONLY. Every outing starts a fresh run, so the pool walks
// 0,1,2 again — pool[0] ("Two pairs of eyes, twice the ground...") is
// served once per outing, pool[2] once per outing. On a 5-outing seed
// that is exactly the observed 5x. Adding lines alone cannot move the
// bar: the first line of ANY pool size is still served once per outing.
//
// THE FIX (r297 Arm A): the used-set persists on the FAVOR
// (`f.trailTalkUsed`, seeded from the run's set, written back to both),
// so the pool walks continuously across outings of the same favor and
// resets only on exhaustion; pools widen 6 -> 8.
//
// PROOF SHAPE (godpath lib): one favor, 3 outings x 3 talks, fresh
// forageRun per outing (the same replacement a real forage_start
// performs), no forage presses so the kcal slots stay stable and every
// pool line is a fixed string. Fixed: first 8 talks all distinct, max
// recurrence across 9 talks <= 2. Unfixed: lines 0,1,2 x3 each.
// Usage: node scripts/test-journey-social-life-r297-trail-persist-20261128.js
const K = require('./godpath/lib');
const T = K.reporter('journey-social-life-r297-trail-persist');

function freshRun(G) {
  const v = G.state.village, s = G.state.scholar;
  const vid = v.roster.find(id => id !== G.villagerId && !G.getPerson(id).dead);
  if (!vid) throw new Error('no live non-scholar villager');
  G.map.px = v.px ?? 4; G.map.py = v.py ?? 4;
  s.mx = 4; s.my = 4; s.insideHaven = false;
  v.nodePos = { ...v.nodePos, [vid]: { nx: G.map.px, ny: G.map.py } };
  v.positions = { ...v.positions, [vid]: { mx: 4, my: 5 } };
  v.npcInside = { ...v.npcInside, [vid]: false };
  v.away = {};
  const favor = G.convoBuildFavor(vid, { kind: 'forage_help', hunger: 90, health: 40, severity: 2, water: 0 });
  G.convoStoreFavor(favor);
  favor.state = 'promised';
  return { v, s, vid, favor };
}
function newOuting(G, favor) {
  favor.forageRun = {
    bearer: G.villagerId, startedDay: G.state.scholar.day || 0,
    playerHaul: [], partnerHaul: [], forageCount: 0,
    talked: false, talkCount: 0, returned: false, deliveredKcal: 0,
  };
}
function countMax(lines) {
  const counts = {};
  for (const l of lines) counts[l] = (counts[l] || 0) + 1;
  return { distinct: Object.keys(counts).length, max: Math.max(0, ...Object.values(counts)), counts };
}

(async () => {
  const G = await K.load({ seed: 297100 });

  T.section('1. Three outings x three talks on one favor — the pool walks on, never restarts');
  K.newRun(G);
  const { vid, favor } = freshRun(G);
  T.ok('staged a live forage favor with a live run', !!favor && favor.kind === 'forage_help', 'vid=' + vid);
  const lines = [];
  for (let outing = 1; outing <= 3; outing++) {
    newOuting(G, favor);
    for (let press = 1; press <= 3; press++) {
      let res = null;
      try { res = G.performForageTalk(vid, favor); } catch (e) { res = { ok: false, line: 'ERR ' + (e && e.message) }; }
      T.ok(`outing ${outing} talk ${press} speaks`, !!(res && res.ok && res.line), (res && res.line ? String(res.line).slice(0, 120) : '(none)'));
      if (res && res.line) lines.push(String(res.line));
    }
  }
  T.ok('collected 9 trail lines', lines.length === 9, 'n=' + lines.length);
  const { distinct, max, counts } = countMax(lines);
  T.ok('first 8 talks are all distinct lines', new Set(lines.slice(0, 8)).size === 8, 'distinct-in-first-8=' + new Set(lines.slice(0, 8)).size);
  T.ok('max recurrence across 9 talks <= 2 (the pool walks on)', max <= 2, 'max=' + max + ' distinct=' + distinct);
  for (const [l, n] of Object.entries(counts).sort((a, b) => b[1] - a[1])) {
    if (n > 1) console.log('    TRAIL LINE x' + n + ' :: ' + String(l).slice(0, 140));
  }

  T.section('2. Control — a fresh favor starts its pool at the top (no cross-favor leak)');
  K.newRun(G);
  const f2 = freshRun(G);
  const lines2 = [];
  newOuting(G, f2.favor);
  for (let press = 1; press <= 2; press++) {
    const res = G.performForageTalk(f2.vid, f2.favor);
    if (res && res.line) lines2.push(String(res.line));
  }
  T.ok('a new favor serves 2 distinct lines on its first outing', new Set(lines2).size === 2, JSON.stringify(lines2.map(l => l.slice(0, 60))));

  T.done();
})().catch(e => { console.error('HARNESS ERROR', e); process.exit(1); });
