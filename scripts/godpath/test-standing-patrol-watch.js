#!/usr/bin/env node
// test-standing-patrol-watch.js: a standing patrol ask is the watch, not a
// trip (w13 2026-12-18, w5's finding: a villager with a standing patrol ask
// was sent exploring on a trip of their own the same day, npcNodeTravel, and
// missed the night patrol; in w5's probe they were out 3 of the first 8
// parts). The standing ask binds them all day (villager-brain
// assignFeedCandFor); its errand is now Haven's watch (vbrainAlignObjective
// ASSIGN patrol), so:
// 1. over the first three days no standing patroller is out on a trip;
// 2. at each night part every standing patroller is home at Haven (not
//    away, at the Haven node) and on the night watch (village.nightWatch);
// 3. the patrol is worked (a patrol deed or report each day).
// Failing control (a child process, one harness per process): the same
// probe with the ASSIGN feeder off (vbrainDisableAssignCands) finds the
// patrollers out on trips, so the probe can see the defect.
// Mutant: standing-patrol-is-the-watch in scripts/mutants.json.
// Usage: node scripts/godpath/test-standing-patrol-watch.js [seed]
'use strict';
const path = require('path');
const { execFileSync } = require('child_process');
const K = require('./lib');

async function probe(seed, control) {
  const G = await K.load({ seed });
  await K.newRun(G);
  if (control) G.vbrainDisableAssignCands = true;
  const lines = []; G.say = t => lines.push(String(t));
  const v = G.state.village, s = G.state.scholar;
  v.trust = v.trust || {};
  const pats = [];
  for (const id of (v.roster || [])) {
    if (pats.length >= 3) break;
    if (id === G.villagerId || !G.getPerson(id) || G.getPerson(id).dead) continue;
    v.trust[id] = 90;
    G.assignTask(id, 'patrol');
    if (((v.assignments || {})[id] || {}).task === 'patrol') pats.push(id);
  }
  const home = { x: v.px != null ? v.px : 4, y: v.py != null ? v.py : 4 };
  let parts = 0, awayParts = 0, nights = 0, nightHome = 0, watched = 0, nightOk = 0;
  const trips = {};
  for (let k = 0; k < 3000 && s.day <= 3 && !G.over; k++) {
    const p0 = G.dayPart, d0 = s.day;
    G.tickAction(16);
    if (G.dayPart === p0 && s.day === d0) continue;
    parts++;
    const standing = pats.filter(id => ((v.assignments || {})[id] || {}).task === 'patrol');
    for (const id of standing) {
      const a = (v.away || {})[id];
      if (a) { awayParts++; trips[a.purpose || '?'] = (trips[a.purpose || '?'] || 0) + 1; }
    }
    const isHome = id => !(v.away || {})[id] && (() => { const n = G.npcNode ? G.npcNode(id) : null; return !n || (n.nx === home.x && n.ny === home.y); })();
    // Into the night part: every standing patroller is home at Haven.
    if (G.dayPart === 3) { nights++; if (standing.every(isHome)) nightHome++; }
    // Out of it: the night's watch was posted (resolveAssignments nightWatch,
    // written at the night part) with each of them on it.
    if (p0 === 3) { const w = v.nightWatch || {}; watched++; if (w.day === d0 && standing.every(id => (w.ids || []).includes(id))) nightOk++; }
  }
  const atHome = pats.filter(id => { const n = G.npcNode ? G.npcNode(id) : null; return !n || (n.nx === home.x && n.ny === home.y); }).length;
  const patrolled = lines.filter(l => /patrols?\b|on patrol|the watch/i.test(l)).length;
  return { pats: pats.length, parts, awayParts, trips, nights, nightHome, watched, nightOk, atHome, patrolled };
}

(async () => {
  const seed = Number(process.argv[2]) || 7;
  if (process.argv[3] === 'control') { console.log('RESULT ' + JSON.stringify(await probe(seed, true))); return; }
  const T = K.reporter('standing-patrol-watch');
  const r = await probe(seed, false);
  T.ok('three standing patrollers asked', r.pats === 3, JSON.stringify(r));
  T.ok('no standing patroller is out on a trip of their own over three days', r.parts >= 12 && r.awayParts === 0, JSON.stringify(r));
  T.ok('each night part every standing patroller is home at Haven', r.nights >= 3 && r.nightHome === r.nights, JSON.stringify(r));
  T.ok('each night\'s watch is posted with every standing patroller on it', r.watched >= 2 && r.nightOk === r.watched, JSON.stringify(r));
  T.ok('they are at Haven at the end', r.atHome === r.pats, JSON.stringify(r));
  T.ok('the patrol is worked', r.patrolled >= 3, JSON.stringify(r));
  let c = null;
  try {
    const out = execFileSync(process.execPath, [__filename, String(seed), 'control'], { encoding: 'utf8', maxBuffer: 64 << 20 });
    const m = /RESULT (.*)/.exec(out); c = m ? JSON.parse(m[1]) : null;
  } catch (e) { console.warn('[test] control run', e && e.message); }
  T.ok('failing control: without the standing binding the same probe finds patrollers out on trips', !!c && c.awayParts > 0, JSON.stringify(c));
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
