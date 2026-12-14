#!/usr/bin/env node
// Proof: FAVOR-END EVENT-SITTING SCAN — the r299 driver finds a
// bearer-ended urgent favor from the LEDGER (journey-deepening r299,
// Arm B, r293 metric-review instrument fix).
//
// r293's Q1 read UNTESTED-in-the-wild nine straight runs: the driver's
// sampled convo days end at day 80 while DAYCAP is 100, so bearer-end
// shapes in days 81–100 never met a sitting. The fix is a daily event
// sitting (answerFavorEnd): once per dawn, sit with the holder of a
// bearer-ended urgent favor. The scan MUST read the LEDGER favor
// directly: outside a sitting, Game.convoFavorEndUrgent reads
// convoGet(vid).want.favor first, and a stale want can point at an
// evicted favor whose run already moot-closed — masking a live urgent
// ledger favor (case E below proves the divergence).
// GREEN: the scan agrees with the game function on the straight shapes
// (bearer dead / holder alive -> true; live run -> false; returned run
// -> false; water scholar-bearer -> false) and reads the ledger, not the
// stale want, when they disagree. Staging mirrors
// test-journey-deepening-r287-bearerend-20261127.js. Fixture seeds are
// test fixtures, not a panel band. Uses the shared harness
// (scripts/sim-harness). Exits nonzero on failure.
'use strict';
const fs = require('fs');
const path = require('path');
const assert = require('assert');
const { loadGame, setupGame } = require('./sim-harness');
const ROOT = path.join(__dirname, '..');

let pass = 0;
function check(name, cond, extra) {
  assert(cond, name + (extra ? ' :: ' + extra : ''));
  pass++;
  console.log('  ok ' + name);
}
function freshDriver() {
  const p = require.resolve('./journey-deepening-r299-20261128.js');
  delete require.cache[p];
  return require(p);
}

async function freshGame(seed) {
  const { Game } = await loadGame({ seed, mode: 'mvc', fullTelemetry: true });
  await setupGame(Game);
  const day0 = (Game.state.scholar || {}).day || 0;
  const living = ((Game.state.village || {}).roster || []).filter(id => {
    if (String(id) === String(Game.villagerId)) return false;
    try { return !(Game.getPerson(id) || {}).dead; } catch (e) { return true; }
  });
  const v = Game.state.village || {};
  const home = (Number.isFinite(v.px) && Number.isFinite(v.py)) ? { x: v.px, y: v.py } : { x: 4, y: 4 };
  if (Number.isFinite(v.px) && Number.isFinite(v.py)) { Game.map.px = v.px; Game.map.py = v.py; }
  Game.dayPart = 0;
  function promisedFavor(vid, kind) {
    const f = { id: 'test-' + kind + '-' + String(vid), vid, kind, goal: kind, task: 'test ' + kind,
      state: 'asked', askedDay: day0 - 7, deadline: (day0 - 7) + 2, line: '"test"', short: 'test' };
    Game.convoStoreFavor(f);
    const r = Game.convoFavorCommit(vid, f);
    return { f, r };
  }
  function placeAdjacent(vid) {
    const vv = Game.state.village || {}, s = Game.state.scholar || {};
    vv.nodePos = vv.nodePos || {}; vv.nodePos[vid] = { nx: home.x, ny: home.y };
    vv.positions = vv.positions || {};
    vv.positions[vid] = { mx: Game.map.px, my: Game.map.py };
    vv.npcInside = vv.npcInside || {}; vv.npcInside[vid] = false;
    s.insideHaven = false;
    if (vv.away) delete vv.away[vid];
  }
  function liveRun(vid, f) {
    f.forageRun = { bearer: Game.villagerId, startedDay: day0,
      playerHaul: [{ itemId: 'test-venison-r299', name: 'Test venison', kcalEach: 100, units: 2, edible: true }],
      partnerHaul: [{ itemId: 'test-venison-r299', name: 'Test venison', kcalEach: 75, units: 2, edible: true }],
      forageCount: 1, talked: false, talkCount: 0, returned: false, deliveredKcal: 0 };
    placeAdjacent(vid);
    return f.forageRun;
  }
  function liveWaterRun(vid, f) {
    f.waterRun = { bearer: Game.villagerId, startedDay: day0,
      target: { x: home.x + 1, y: home.y },
      partnerWater: [{ liters: 2, quality: 'clean' }], returned: false };
    placeAdjacent(vid);
    return f.waterRun;
  }
  function strandRun(vid, f, predecessorId) {
    const p = ((Game.state.village || {}).promises || {})[vid];
    if (p) { p.kept = 'released'; p.inherited = true; }
    f.state = 'asked';
    const run = f.forageRun || f.waterRun;
    if (run) run.bearer = predecessorId;
    return run;
  }
  function killPerson(id) {
    const p = Game.getPerson(id);
    if (p) p.dead = true;
    return p;
  }
  return { Game, day0, living, home, promisedFavor, liveRun, liveWaterRun, strandRun, killPerson };
}

async function main() {
  const D = freshDriver();
  const predecessor = (t) => t.living[1] || t.living[0];
  const driverSrc = fs.readFileSync(path.join(ROOT, 'scripts/journey-deepening-r299-20261128.js'), 'utf8');

  // A: the 109603 shape — forage, dead predecessor bearer, living holder.
  {
    const t = await freshGame(109698);
    const Game = t.Game;
    const vid = t.living[0];
    const pred = predecessor(t);
    const c = t.promisedFavor(vid, 'forage_help');
    t.liveRun(vid, c.f);
    t.strandRun(vid, c.f, pred);
    t.killPerson(pred);
    check('A1 scan finds the bearer-ended run', D.favorEndUrgentLedger(Game, vid) === true);
    check('A2 game function agrees (no stale want)', Game.convoFavorEndUrgent(vid) === true);
  }

  // B: healthy live run — bearer is the current scholar, holder alive.
  {
    const t = await freshGame(109698);
    const Game = t.Game;
    const vid = t.living[0];
    const c = t.promisedFavor(vid, 'forage_help');
    t.liveRun(vid, c.f);
    check('B1 scan ignores a healthy live run', D.favorEndUrgentLedger(Game, vid) === false);
    check('B2 game function agrees', Game.convoFavorEndUrgent(vid) === false);
  }

  // C: bearer dead but the run already returned — nothing to close.
  {
    const t = await freshGame(109698);
    const Game = t.Game;
    const vid = t.living[0];
    const pred = predecessor(t);
    const c = t.promisedFavor(vid, 'forage_help');
    t.liveRun(vid, c.f);
    t.strandRun(vid, c.f, pred);
    t.killPerson(pred);
    c.f.forageRun.returned = true;
    c.f.forageRun.returnedDay = t.day0;
    check('C1 scan ignores a returned run', D.favorEndUrgentLedger(Game, vid) === false);
  }

  // D: water — scholar-as-bearer has no r81 mirror (false); dead
  // predecessor bearer is urgent (true).
  {
    const t = await freshGame(109699);
    const Game = t.Game;
    const vid = t.living[0];
    const c = t.promisedFavor(vid, 'water_haul');
    t.liveWaterRun(vid, c.f);
    check('D1 scan ignores water with the scholar as bearer', D.favorEndUrgentLedger(Game, vid) === false);
    const pred = predecessor(t);
    t.strandRun(vid, c.f, pred);
    t.killPerson(pred);
    check('D2 scan finds water with a dead predecessor bearer', D.favorEndUrgentLedger(Game, vid) === true);
  }

  // E: STALE-WANT DIVERGENCE — the ledger holds a NEW live urgent favor
  // while the holder's last sitting want points at the OLD evicted favor
  // (its run already moot-closed). The game function read outside a
  // sitting follows the stale want and misses the shape; the driver scan
  // reads the ledger and finds it. This is why the scan is ledger-direct.
  {
    const t = await freshGame(109698);
    const Game = t.Game;
    const vid = t.living[0];
    const pred = predecessor(t);
    // Old favor: stored first, run returned (evicted + moot-closed shape).
    const old = t.promisedFavor(vid, 'forage_help');
    t.liveRun(vid, old.f);
    old.f.forageRun.returned = true;
    old.f.forageRun.mooted = true;
    old.f.state = 'moot';
    // New favor: overwrites the ledger (the r269 eviction), live run,
    // bearer dead predecessor.
    const c = t.promisedFavor(vid, 'forage_help');
    // promisedFavor re-stores under the same vid with a new id — but the
    // helper builds the same id for the same kind+vid, so force a fresh id.
    c.f.id = 'test-forage_help-' + String(vid) + '-new';
    Game.convoStoreFavor(c.f);
    t.liveRun(vid, c.f);
    t.strandRun(vid, c.f, pred);
    t.killPerson(pred);
    check('E0 ledger holds the new favor', Game.convoGetFavor(vid) === c.f);
    // Plant the stale want: the last sitting's want still favors the old one.
    const conv = Game.convoGet(vid);
    conv.want = { id: 'ask_favor', favor: old.f };
    check('E1 game function misses the shape (stale want)', Game.convoFavorEndUrgent(vid) === false);
    check('E2 driver scan finds it (ledger-direct)', D.favorEndUrgentLedger(Game, vid) === true);
  }

  // F: holder dead — the Arm A dawn sweep moot-closes the run, so the
  // scan has nothing to sit for.
  {
    const t = await freshGame(109698);
    const Game = t.Game;
    const vid = t.living[0];
    const c = t.promisedFavor(vid, 'forage_help');
    t.liveRun(vid, c.f);
    t.killPerson(vid);
    const closed = Game.convoCloseDeadHolderRuns();
    check('F0 sweep closed the dead-holder run', closed === 1, 'closed=' + JSON.stringify(closed));
    check('F1 scan ignores the moot-closed run', D.favorEndUrgentLedger(Game, vid) === false);
  }

  // J: JOURNAL vs SITTING (Q5u, r293 watch) — for a bearer-ended run,
  // the promise is RELEASED by the mantle handoff when the bearer
  // (the scholar) dies (ledger.js), so the notebook shows a 'released'
  // row with NO requirements line — the feared mismatch (journal
  // showing the non-ending "not your promise" line while the sitting
  // offers the cancel) cannot occur. The sitting's ending is the only
  // surface that offers the close, and it agrees with the journal:
  // no kept-promise credit. Pins the resolution, not the fear.
  {
    const t = await freshGame(109698);
    const Game = t.Game;
    const vid = t.living[0];
    const pred = predecessor(t);
    const c = t.promisedFavor(vid, 'forage_help');
    t.liveRun(vid, c.f);
    t.strandRun(vid, c.f, pred);
    t.killPerson(pred);
    const ending = Game.forageFavorAction(vid, c.f, true);
    const rows = Game.journalPromises(vid, Game.journalPerson(vid));
    const row = rows.find(r => r.favorId === c.f.id);
    check('J1 journal has the favor row', !!row, 'rows=' + rows.length);
    check('J2 journal row is released (mantle handoff)', row && row.status === 'released', 'status=' + (row && row.status));
    check('J3 journal shows no requirements line for the released row', row && !row.requirements, 'req=' + JSON.stringify(row && row.requirements));
    check('J4 the sitting ending line exists (cancel is the live close)', ending && ending.ready === true && typeof ending.reason === 'string' && ending.reason.length > 0, 'ending=' + JSON.stringify(ending && ending.reason));
    console.log('  journal-status: ' + JSON.stringify(row && row.status) + ' ending-reason: ' + JSON.stringify(ending && ending.reason));
  }

  // G: code pins — the daily loop calls the event sitting, the sitting
  // takes the first urgent holder only (one per day), and the scan is
  // exported for this test.
  check('G1 daily calls the favor-end sitting', /answerFavorEnd\(G, ctx\)/.test(driverSrc));
  check('G2 sitting takes the first urgent holder', /const vid = holders\[0\];/.test(driverSrc));
  check('G3 scan is exported', /favorEndUrgentLedger/.test(driverSrc) && /module\.exports = \{[^}]*favorEndUrgentLedger/.test(driverSrc));
  check('G4 scan reads the ledger favor', /favorLedger.*\[vid\]/.test(driverSrc));
  check('G5 sitting is logged as a favor-end sitting', /q1FavorEnd: true/.test(driverSrc));

  console.log('PASS test-journey-deepening-r299-favorend: ' + pass + ' checks');
}

main().catch(e => { console.error('CRASH', e && e.stack || e); process.exit(1); });
