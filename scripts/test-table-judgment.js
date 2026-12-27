#!/usr/bin/env node
'use strict';
// test-table-judgment.js: when the bots take the Table seat
// (scripts/policies/table-judgment.js, priceReady).
//
// The 2026-12-17 review found run length set by the bots' own day-125 sit
// (LATE_DAY). TABLE_LATE_SIT=0 switches that sit off so a panel can measure
// the game without it; the strong-price sit stays. A stand-in game gives the
// door prices, so each case reads only the judgment.
const { priceReady, LATE_DAY } = require('./policies/table-judgment.js');

let pass = 0, fail = 0;
function ok(cond, msg) { if (cond) { pass++; console.log('  ok   ' + msg); } else { fail++; console.log('  FAIL ' + msg); } }

function game({ day, open, barAdd = 20 }) {
  return {
    state: { scholar: { day } },
    data: { tableBeats: { price: { barAdd } } },
    tableEarnedPaths: () => [{ id: 'beloved', earned: true }, { id: 'feared', earned: false }],
    tablePrice: () => ({ open }),
  };
}
function withEnv(env, fn) {
  const keys = ['TABLE_LATE_SIT', 'TABLE_JUDGE', 'TABLE_SIT_RULE', 'TABLE_SEEN_READ'], was = {};
  for (const k of keys) { was[k] = process.env[k]; delete process.env[k]; }
  Object.assign(process.env, env);
  try { return fn(); } finally { for (const k of keys) { if (was[k] == null) delete process.env[k]; else process.env[k] = was[k]; } }
}

console.log('The bots\' Table judgment');
ok(LATE_DAY === 125, 'the late sit is at day 125');
const P = { TABLE_SIT_RULE: 'price' };
ok(withEnv(P, () => priceReady(game({ day: 40, open: 5 }))) === false, 'price rule: a weak price on day 40: the bot waits');
ok(withEnv(P, () => priceReady(game({ day: 40, open: 20 }))) === true, 'price rule: a price at the bar: the bot sits');
ok(withEnv(P, () => priceReady(game({ day: LATE_DAY, open: 5 }))) === true, 'price rule: day 125 with a weak price: the late sit takes the seat');
ok(withEnv({ TABLE_SIT_RULE: 'price', TABLE_LATE_SIT: '0' }, () => priceReady(game({ day: LATE_DAY + 10, open: 5 }))) === false, 'TABLE_LATE_SIT=0: no late sit, the bot keeps waiting on a weak price');
ok(withEnv({ TABLE_SIT_RULE: 'price', TABLE_LATE_SIT: '0' }, () => priceReady(game({ day: LATE_DAY + 10, open: 20 }))) === true, 'TABLE_LATE_SIT=0: a strong price still sits');
ok(withEnv({ TABLE_SIT_RULE: 'price', TABLE_JUDGE: '0', TABLE_LATE_SIT: '0' }, () => priceReady(game({ day: 10, open: 0 }))) === true, 'TABLE_JUDGE=0 still sits the day it opens');

// The arm that reads only the seat row. The stand-in throws on any read of a
// price or a door's standing, so a rule that peeks fails here.
{
  const { STALL_DAYS } = require('./policies/table-judgment.js');
  const peek = () => { throw new Error('read a price no player has seen'); };
  const seen = () => { const g = { state: { scholar: { day: 40 } }, tableEarnedPaths: peek, tablePrice: peek, tableDoorLine: peek, row: { seat: 'lesser', doors: ['a'], ready: true } }; Object.defineProperty(g, 'data', { get: peek }); g.tablePreview = () => g.row; return g; };
  const sits = (g, d, row) => { g.state.scholar.day = d; Object.assign(g.row, row || {}); try { return withEnv({ TABLE_SIT_RULE: 'seen' }, () => priceReady(g)); } catch (e) { return e.message; } };
  let g = seen();
  ok(sits(g, 40, { seat: 'full' }) === true, 'seen: a full seat with a door open is taken, and no price is read');
  g = seen();
  ok(sits(g, 40, { seat: 'full', doors: [] }) === false, 'seen: no door open, no sit');
  g = seen();
  ok(sits(g, 40) === false && sits(g, 40 + STALL_DAYS - 1) === false, 'seen: a lesser seat waits');
  ok(sits(g, 40 + STALL_DAYS) === true, 'seen: a lesser seat that has not improved for ' + STALL_DAYS + ' days is taken');
  g = seen(); sits(g, 40);
  ok(sits(g, 45, { doors: ['a', 'b'] }) === false && sits(g, 45 + STALL_DAYS - 1) === false && sits(g, 45 + STALL_DAYS) === true, 'seen: another door open starts the wait again');
  g = seen(); sits(g, 40); g.state = { scholar: { day: 40 } };
  ok(sits(g, 40 + STALL_DAYS) === false, 'seen: a new run remembers nothing of the last');
  g = seen(); sits(g, 40);
  ok(sits(g, 60, { ready: false }) === false, 'seen: a seat that cannot be taken is not');
  let msg = ''; try { withEnv({ TABLE_SIT_RULE: 'sean' }, () => priceReady(seen())); } catch (e) { msg = e.message; }
  ok(/only rules/.test(msg), 'a misspelt rule is an error, not a silent default');
  // DESIGN CHANGE ON PURPOSE (the lead, 2026-12-26): the default is now the
  // seat row. With no rule set, a game that throws on any price read still
  // gets an answer; the old default read the price and threw (control).
  const dflt = (g, d) => { g.state.scholar.day = d; try { return withEnv({}, () => priceReady(g)); } catch (e) { return e.message; } };
  g = seen();
  ok(dflt(g, 40) === false && dflt(g, 40 + STALL_DAYS) === true, 'the default reads only the seat row: no price is read, and a stalled lesser seat is taken');
  g = seen(); g.row.seat = 'full';
  ok(dflt(g, 40) === true, 'the default takes a full seat with a door open on sight');
  let old = ''; g = seen(); g.state.scholar.day = 40; try { withEnv(P, () => priceReady(g)); } catch (e) { old = e.message; }
  ok(/no player has seen/.test(old), 'control: the price rule on the same game reads the hidden price');

  // THE SEAT READ (the lead, 2026-12-26): when the row carries the read
  // (table.js tableSeatRead), the seen bot reads those words only.
  const HEAR = 'Today the table would hear you out.', EITHER = 'Today it could go either way.', NOT = 'Today the table would not be moved.';
  const GROW = ' Your case is still growing.', STOP = ' Your case has stopped growing; waiting only costs.';
  g = seen();
  ok(sits(g, 40, { seat: 'full', read: EITHER + GROW }) === false, 'read: a full seat waits while the case is still growing (no price read)');
  g = seen();
  ok(sits(g, 40 + 3 * STALL_DAYS, { read: NOT + GROW }) === false, 'read: a lesser seat waits past the stall while the case is still growing');
  g = seen();
  ok(sits(g, 40, { read: EITHER + STOP }) === true && (g = seen(), sits(g, 40, { read: NOT + STOP })) === true, 'read: stopped growing, the bot sits with what it has');
  g = seen();
  ok(sits(g, 40, { read: HEAR + GROW }) === true, 'read: the table would hear it out, so it sits now');
  g = seen();
  ok(sits(g, 40, { read: NOT + GROW, losses: 1 }) === true, 'read: someone lost to the wait, so it stops waiting');
  g = seen();
  ok(sits(g, 40, { read: HEAR + GROW, doors: [] }) === false, 'read: no door open, still no sit');
  g = seen();
  Object.assign(g.row, { seat: 'full', read: EITHER + GROW });
  const ctl = withEnv({ TABLE_SIT_RULE: 'seen', TABLE_SEEN_READ: '0' }, () => priceReady(g));
  ok(ctl === true, 'control: with the read ignored (TABLE_SEEN_READ=0) the same full seat is taken on sight');
}

console.log(`\ntest-table-judgment: ${pass} passed, ${fail} failed`);
process.exitCode = fail ? 1 : 0;
