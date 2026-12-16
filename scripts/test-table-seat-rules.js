#!/usr/bin/env node
// test-table-seat-rules.js — the Table's pricing rules on the real Game:
//   1. The lesser seat asks for the late war (Steve 2026-11-16: "Early
//      sitting should probably be harder"): two kinds of wave 4 and one of
//      wave 5 faced, on top of waves 1-3, contests, crises, scale, stage.
//   2. A path's minSeat floor holds: a full-seat path is unearned, strength
//      0, from a lesser seat.
//   3. Waiting has a cost (Steve 2026-10-14: "waiting should have a cost"):
//      overtime docks an earned path's strength, not an unearned one's.
// The deed/ladder readers are pinned so each rule is isolated; tableSeat,
// tableEarnedPaths and the floor/overtime arithmetic are the game's own.
// Usage: node scripts/test-table-seat-rules.js   Exit 0 pass, 1 fail. No repo writes.
'use strict';
const path = require('path');
const { loadGame, setupGame } = require(path.join(__dirname, 'sim-harness'));

let pass = 0, fail = 0;
function check(name, cond, extra) {
  if (cond) { pass++; console.log('  PASS ' + name); }
  else { fail++; console.log('  FAIL ' + name + (extra ? ' — ' + extra : '')); }
}
function pinned(Game, stubs, fn) {
  const prev = {};
  for (const k of Object.keys(stubs)) { prev[k] = Object.prototype.hasOwnProperty.call(Game, k) ? Game[k] : undefined; Game[k] = stubs[k]; }
  try { return fn(); }
  finally { for (const k of Object.keys(stubs)) { if (prev[k] === undefined) delete Game[k]; else Game[k] = prev[k]; } }
}

(async () => {
  const { Game } = await loadGame({ seed: 20261215 });
  await setupGame(Game);

  console.log('== the lesser seat asks for the late war ==');
  {
    const faced = (w4, w5) => {
      const f = {};
      let n = 0;
      const add = (wave, count) => { for (let i = 0; i < count; i++) f['m' + (n++)] = wave; };
      add(1, 4); add(2, 4); add(3, 3); add(4, w4); add(5, w5);
      return f;
    };
    const seatWith = (w4, w5) => pinned(Game, {
      deedGateReady: () => ({ ok: false }),
      _ladderSeatRead: () => ({ live: 1, peak: 1, counted: 1, line: '', capstone: null }),
      deedState: () => ({ wavesFaced: faced(w4, w5), contestsSurvived: 3 }),
      progState: () => ({ crises: { a: 1, b: 1 }, sentimentTaught: true }),
      scaleRank: () => 'regional',
      integrationStage: () => 2,
    }, () => Game.tableSeat());
    const all = seatWith(2, 1);
    check('everything met: lesser seat', all.seat === 'lesser', JSON.stringify(all.detail));
    check('no wave 5 faced: no seat', seatWith(2, 0).seat === 'none');
    check('one wave 4 kind: no seat', seatWith(1, 1).seat === 'none');
    check('no late war at all: no seat', seatWith(0, 0).seat === 'none');
  }

  // A test path whose own prereq always says earned at strength 60.
  Game.tableRegisterPath({ id: '__test_full_only', name: 'the Test', minSeat: 'full',
    seatWhy: 'test: needs the full seat', prereq: () => ({ earned: true, strength: 60, why: 'test' }) });
  Game.tableRegisterPath({ id: '__test_unearned', name: 'the Unearned', minSeat: 'lesser',
    prereq: () => ({ earned: false, strength: 30, why: 'test' }) });
  const paths = (seat, penalty) => pinned(Game, {
    tableSeat: () => ({ seat, detail: {} }),
    tableAscended: () => [],
    overtimeStanding: () => ({ penalty }),
  }, () => Game.tableEarnedPaths());
  const pick = (list, id) => list.find(p => p.id === id) || {};

  console.log('== a path\'s seat floor holds ==');
  {
    const lesser = pick(paths('lesser', 0), '__test_full_only');
    check('full-seat path from a lesser seat: unearned', lesser.earned === false, JSON.stringify(lesser));
    check('full-seat path from a lesser seat: strength 0', lesser.strength === 0, String(lesser.strength));
    check('floor is explained', lesser.why === 'test: needs the full seat', lesser.why);
    const full = pick(paths('full', 0), '__test_full_only');
    check('control: from the full seat it is earned at 60', full.earned === true && full.strength === 60, JSON.stringify(full));
  }

  console.log('== waiting docks earned standing ==');
  {
    const list = paths('full', 20);
    check('earned path docked by overtime: 60 - 20', pick(list, '__test_full_only').strength === 40, String(pick(list, '__test_full_only').strength));
    check('unearned path not docked', pick(list, '__test_unearned').strength === 30, String(pick(list, '__test_unearned').strength));
  }

  console.log(pass + ' passed, ' + fail + ' failed');
  process.exit(fail === 0 ? 0 : 1);
})().catch(err => { console.error(err); process.exit(1); });
