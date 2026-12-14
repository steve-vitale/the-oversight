#!/usr/bin/env node
'use strict';
// Proof: trail-talk pool restarts every FAVOR (journey-social r314
// Arm C; the r314 pilot TRAIL NO-GO — max recurrence 5 on seed 45877).
//
// THE DEFECT: r297 persisted the used-set on the favor, so one favor's
// outings walk the pool continuously — but every NEW favor (Ingrid,
// then Carlos, then Wren, then Andre on 45877) restarts at index 0.
// Pool[0] "Two pairs of eyes, twice the ground..." served 5x in one
// seed, pool[2] 4x. Per-villager carry cannot fix it: the speakers
// differ. What repeats is what the PLAYER hears.
//
// THE FIX: scholar-level carry — the used-set lives per temperament
// pool on village state (v.trailTalkUsedByPool), seeded into and
// written back from each favor/run, so the pool walks continuously
// across favors and speakers and resets only on exhaustion. A new
// run/village starts fresh (r297 control holds).
//
// PROOF SHAPE (godpath lib, r297 trail-persist shape): npcTemper
// stubbed to 'steady' (fallback pool) to isolate the carry mechanism
// from temperament assignment; the wild panel verifies unstubbed.
// Three favors (three villagers) x 3 talks in ONE run. Fixed: first
// 8 talks all distinct, max recurrence <= 2. RED on base: each favor
// serves indices 0,1,2 — max recurrence 3, first-8 distinct 3.
// Usage: node scripts/test-journey-social-life-r314-trail-carry-20261205.js
const K = require('./godpath/lib');
const T = K.reporter('journey-social-life-r314-trail-carry');

function stageFavor(G, vid) {
  const v = G.state.village, s = G.state.scholar;
  G.map.px = v.px ?? 4; G.map.py = v.py ?? 4;
  s.mx = 4; s.my = 4; s.insideHaven = false;
  v.nodePos = { ...v.nodePos, [vid]: { nx: G.map.px, ny: G.map.py } };
  v.positions = { ...v.positions, [vid]: { mx: 4, my: 5 } };
  v.npcInside = { ...v.npcInside, [vid]: false };
  v.away = {};
  const favor = G.convoBuildFavor(vid, { kind: 'forage_help', hunger: 90, health: 40, severity: 2, water: 0 });
  G.convoStoreFavor(favor);
  favor.state = 'promised';
  favor.forageRun = {
    bearer: G.villagerId, startedDay: s.day || 0,
    playerHaul: [], partnerHaul: [], forageCount: 0,
    talked: false, talkCount: 0, returned: false, deliveredKcal: 0,
  };
  return favor;
}

(async () => {
  const G = await K.load({ seed: 314100 });
  K.newRun(G);
  const v = G.state.village;
  const vids = v.roster.filter(id => id !== G.villagerId && !G.getPerson(id).dead).slice(0, 3);
  T.ok('staged three live villagers', vids.length === 3, 'vids=' + vids.join(','));
  const origTemper = G.npcTemper;
  G.npcTemper = () => 'steady';
  const lines = [];
  try {
    for (const vid of vids) {
      const favor = stageFavor(G, vid);
      for (let press = 1; press <= 3; press++) {
        let res = null;
        try { res = G.performForageTalk(vid, favor); } catch (e) { res = { ok: false, line: 'ERR ' + (e && e.message) }; }
        T.ok(`favor ${vid} talk ${press} speaks`, !!(res && res.ok && res.line), (res && res.line ? String(res.line).slice(0, 120) : '(none)'));
        if (res && res.line) lines.push(String(res.line));
      }
    }
  } finally { G.npcTemper = origTemper; }
  T.ok('collected 9 trail lines across 3 favors', lines.length === 9, 'n=' + lines.length);
  const counts = {};
  for (const l of lines) counts[l] = (counts[l] || 0) + 1;
  const max = Math.max(0, ...Object.values(counts));
  T.ok('first 8 talks across favors are all distinct', new Set(lines.slice(0, 8)).size === 8, 'distinct-in-first-8=' + new Set(lines.slice(0, 8)).size);
  T.ok('max recurrence across 3 favors <= 2 (pool walks on)', max <= 2, 'max=' + max);
  for (const [l, n] of Object.entries(counts).sort((a, b) => b[1] - a[1])) {
    if (n > 1) console.log('    TRAIL LINE x' + n + ' :: ' + String(l).slice(0, 140));
  }
  T.done();
})().catch(e => { console.error('HARNESS ERROR', e); process.exit(1); });
