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
  const keys = ['TABLE_LATE_SIT', 'TABLE_JUDGE'], was = {};
  for (const k of keys) { was[k] = process.env[k]; delete process.env[k]; }
  Object.assign(process.env, env);
  try { return fn(); } finally { for (const k of keys) { if (was[k] == null) delete process.env[k]; else process.env[k] = was[k]; } }
}

console.log('The bots\' Table judgment');
ok(LATE_DAY === 125, 'the late sit is at day 125');
ok(withEnv({}, () => priceReady(game({ day: 40, open: 5 }))) === false, 'a weak price on day 40: the bot waits');
ok(withEnv({}, () => priceReady(game({ day: 40, open: 20 }))) === true, 'a price at the bar: the bot sits');
ok(withEnv({}, () => priceReady(game({ day: LATE_DAY, open: 5 }))) === true, 'day 125 with a weak price: the late sit takes the seat');
ok(withEnv({ TABLE_LATE_SIT: '0' }, () => priceReady(game({ day: LATE_DAY + 10, open: 5 }))) === false, 'TABLE_LATE_SIT=0: no late sit, the bot keeps waiting on a weak price');
ok(withEnv({ TABLE_LATE_SIT: '0' }, () => priceReady(game({ day: LATE_DAY + 10, open: 20 }))) === true, 'TABLE_LATE_SIT=0: a strong price still sits');
ok(withEnv({ TABLE_JUDGE: '0', TABLE_LATE_SIT: '0' }, () => priceReady(game({ day: 10, open: 0 }))) === true, 'TABLE_JUDGE=0 still sits the day it opens');

console.log(`\ntest-table-judgment: ${pass} passed, ${fail} failed`);
process.exitCode = fail ? 1 : 0;
