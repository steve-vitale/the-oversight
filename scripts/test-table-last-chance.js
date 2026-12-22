#!/usr/bin/env node
'use strict';
// The play-loop bot takes the Table seat as a last chance (C13,
// scripts/policies/playloop.js tableLastChance). The shared judgment
// (table-judgment.js) waits for a strong door (the play loop does not take its
// day-125 sit); a play-loop Haven usually falls first, so the seat it waited
// for was never taken. The bot now sits while the seat is still there when
// Haven is down to five people or on the last empty night before the
// scattering: the dangers the game shows. (2026-12-17: the old third read, a
// pantry under two days and fewer people than a week ago, was dropped on
// purpose, a guess at danger and not the game's clock; its case now waits.)
// The seat is a standing row at the fire (Steve 2026-12-17), driven through
// the bot's own standingRows with a stand-in for the game's surface, so each
// case reads what the bot pressed.
const { table } = require('./policies/playloop.js');

let pass = 0, fail = 0;
function ok(cond, msg) { if (cond) { pass++; console.log('  ok   ' + msg); } else { fail++; console.log('  FAIL ' + msg); } }

function evening({ judge = false, roster, pantry, day = 40, hist = {}, seatOk = true, strict = false, reserve = null }) {
  const pressed = [];
  const P = {
    over: () => false, inCombat: () => false, inTableFight: () => false,
    havenGatherings: () => [{ id: 'table:seat', group: 'table', label: 'Take your seat at the Table', ok: seatOk }],
    tableJudge: () => judge,
    reserve: () => reserve,
    status: () => ({ rosterCount: roster, pantryDays: pantry }),
    st: () => ({ scholar: { day } }),
    havenGatherDo: (id) => { pressed.push(id); return { ok: true }; },
  };
  const ctx = { plRosterHist: hist };
  const was = process.env.PL_TABLE_STRICT;
  if (strict) process.env.PL_TABLE_STRICT = '1'; else delete process.env.PL_TABLE_STRICT;
  try { table.standingRows(P, ctx); } finally { if (was == null) delete process.env.PL_TABLE_STRICT; else process.env.PL_TABLE_STRICT = was; }
  return { pressed, ctx };
}

console.log('The play-loop bot takes the Table seat as a last chance');
let r = evening({ roster: 12, pantry: 10 });
ok(!r.pressed.length && r.ctx.plTableWaits === 1, 'a full, fed Haven still waits for the shared judgment');
r = evening({ roster: 4, pantry: 10 });
ok(r.pressed.join() === 'table:seat' && r.ctx.plTableLastChance === 1, 'down to four people: the bot takes the seat, counted as a last chance');
r = evening({ roster: 5, pantry: 10 });
ok(r.pressed.join() === 'table:seat', 'five people is the line: taken');
r = evening({ roster: 6, pantry: 10 });
ok(!r.pressed.length, 'six people and a pantry: waits');
r = evening({ roster: 9, pantry: 1, day: 40, hist: { 33: 12 } });
ok(!r.pressed.length, 'pantry under two days and fewer people than a week ago: waits (not the game\'s clock)');
r = evening({ roster: 9, pantry: 3, day: 40, hist: { 33: 12 } });
ok(!r.pressed.length, 'losing people with three days of food: waits');
r = evening({ roster: 12, pantry: 1, day: 40, hist: { 33: 12 } });
ok(!r.pressed.length, 'hungry but nobody lost this week: waits');
r = evening({ roster: 38, pantry: 0, day: 40, hist: { 33: 38 }, reserve: { kcal: 0, nights: 2, limit: 3, remaining: 1, warning: true } });
ok(r.pressed.join() === 'table:seat', 'the last empty night before the scattering, 38 people and none lost: taken');
r = evening({ roster: 38, pantry: 0, day: 40, hist: { 33: 38 }, reserve: { kcal: 0, nights: 1, limit: 3, remaining: 2, warning: true } });
ok(!r.pressed.length, 'empty bins with two empty nights left: waits (Havens recover from this and win)');
r = evening({ roster: 38, pantry: 0, day: 40, hist: { 33: 38 }, reserve: { kcal: 900, nights: 2, limit: 3, remaining: 1, warning: true, replenished: true } });
ok(!r.pressed.length, 'food came in on the last night: waits');
r = evening({ roster: 9, pantry: 1, day: 40, hist: {} });
ok(!r.pressed.length, 'no week-old count to compare: waits');
r = evening({ roster: 0, pantry: 0 });
ok(!r.pressed.length, 'no one left to sit: waits');
r = evening({ judge: true, roster: 12, pantry: 10 });
ok(r.pressed.join() === 'table:seat' && !r.ctx.plTableLastChance, 'the shared judgment says go: taken, not counted as a last chance');
r = evening({ roster: 4, pantry: 10, seatOk: false });
ok(!r.pressed.length, 'a seat that is not ready is never pressed, last chance or not');
r = evening({ roster: 4, pantry: 10, strict: true });
ok(!r.pressed.length && r.ctx.plTableWaits === 1, 'PL_TABLE_STRICT=1 keeps the shared judgment alone (the A/B arm)');

// The evening looks at the fire's standing rows every night, after the asks
// (the seat is no longer an ask, so a bot that read only the asks would never
// sit).
{
  let x = 7;
  const was = global.__policyRandom;
  global.__policyRandom = () => (x = (x * 16807) % 2147483647) / 2147483647;
  const pressed = [];
  const P = {
    over: () => false, inCombat: () => false, inTableFight: () => false,
    havenAsks: () => [], havenPeople: () => [],
    havenGatherings: () => [{ id: 'table:seat', group: 'table', label: 'Take your seat at the Table', ok: true }],
    havenGatherDo: (id) => { pressed.push(id); return { ok: true }; },
    tableJudge: () => true, reserve: () => null,
    status: () => ({ rosterCount: 12, pantryDays: 10 }),
    st: () => ({ scholar: { day: 40 } }),
  };
  const ctx = {};
  try { table.evening(P, ctx); } finally { global.__policyRandom = was; }
  ok(pressed.includes('table:seat') && ctx.plTableSeat === 1, 'the evening reads the fire\'s standing seat row and sits when the judgment says go');
}

console.log(`\ntable-last-chance: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
