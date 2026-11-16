#!/usr/bin/env node
// test-table-invite-20261014.js — the Table seat (Steve 2026-10-14):
// "relative until actually entering it when it locks" + "Make it an option
// in haven once unlocked" (no daily prompt).
'use strict';
const K = require('./godpath/lib');
const T = K.reporter('table-seat');
(async () => {
  const Game = await K.load({ seed: 1017 });
  K.newRun(Game);
  const s = Game.state.scholar, pg = Game.progState();
  Game.state.systemArrived = true;
  let seatNow = 'lesser';
  Game.tableSeat = () => ({ seat: seatNow, detail: {} });
  Game.tableEarnedPaths = () => [{ id: 'feared', name: 'Feared', earned: true, why: 'test' }];
  // NO SPOILERS (Steve 2026-10-14: "Not just greyed out before 90,
  // nonexistent."): before the invitation exists, the Table does not. The
  // day-90 floor itself was lifted on purpose (Steve 2026-11-16: "if they
  // are strong enough to win they should be allowed to go early"), so the
  // invitation, not the calendar, is what makes the Table exist.
  pg.tableWaiting = false;
  const said = K.captureSays(Game);
  s.day = 50; // tableAnnounce runs only once invited (dawn driver); nothing else may surface it
  T.ok('no invitation: no announcement, no modal, nothing started', !pg.tableAnnounced && !s.tableChoices && !pg.tableDone && !said.some(l => /table/i.test(l)), said.join(' | '));
  T.ok('no invitation: no Haven preview (the table does not exist yet)', Game.tablePreview() === null);
  T.ok('no invitation: the seat cannot be taken', Game.tableTakeSeat().ok === false && !pg.tableDone);
  pg.tableWaiting = true;
  Game.tableAnnounce(); Game.tableAnnounce();
  T.ok('day 50, invited: announced exactly once (no day floor)', said.filter(l => /TABLE IS SET/.test(l)).length === 1 && pg.tableAnnounced === true, said.join(' | '));
  said.restore();
  let pv = Game.tablePreview();
  T.ok('day 50, invited: Haven preview exists (lesser seat, Feared door)', pv && pv.seat === 'lesser' && pv.doors[0] === 'Feared', JSON.stringify(pv));
  seatNow = 'full'; s.day = 95;
  pv = Game.tablePreview();
  T.ok('the preview re-prices live (now a full seat)', pv && pv.seat === 'full', JSON.stringify(pv));
  const r = Game.tableTakeSeat();
  T.ok('taking the seat locks the table (tableDone, phase paths, seat full)',
    r.ok && pg.tableDone === true && Game.tableState().phase === 'paths' && Game.tableState().seat === 'full');
  T.ok('no preview once seated', Game.tablePreview() === null);
  T.done();
})().catch(e => { console.error(e); process.exitCode = 2; });
