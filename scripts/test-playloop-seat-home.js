#!/usr/bin/env node
// test-playloop-seat-home.js: when the seat row says "Return to Haven to take
// your seat" and the sit rule would sit, the play loop goes in by its own
// routes and takes the seat. At Haven it uses the hall's way back in (gardenDo
// 'inside'). Away with no walk under way it uses "Head home" (journeyWalk(true)).
// Seed 63132 (knowing evidence 2026-12-29) never sat on long's h4 game because
// nothing did this.
//
// The judgment is the real one. The stub Game feeds the policy's own surface()
// (playloop.js field.surface), so P.tableJudge/P.tableJudgeAway run
// table-judgment.js seenReady on the row's words. The first form of this test
// (b8e0aebf75) stubbed tableJudge. It passed while the real rule answered
// false on every blocked row (seenReady required pv.ready), so the step never
// fired. Only the Haven is stubbed now.
//
// Cases with no reason to go in leave the evening as it was:
//   - the rule would wait (still growing, nothing presses);
//   - the block is something else;
//   - a walk is already under way.
// PL_NOSEATHOME=1 is the old bot (the control).
// Usage: node scripts/test-playloop-seat-home.js
'use strict';
const path = require('path');
const ROOT = path.resolve(__dirname, '..');
const PL = require(path.join(ROOT, 'scripts', 'policies', 'playloop.js'));
let pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; process.stdout.write('ok - ' + name + '\n'); }
  else { fail++; process.stdout.write('FAIL - ' + name + (extra ? ' :: ' + extra : '') + '\n'); }
}
function withEnv(k, v, fn) {
  const was = process.env[k];
  if (v == null) delete process.env[k]; else process.env[k] = v;
  try { return fn(); } finally { if (was == null) delete process.env[k]; else process.env[k] = was; }
}
const HOME_WHY = 'Return to Haven to take your seat.';
const HEAR = 'Today the table would hear you out. Your case is still growing.';
const WAIT = 'Today the table would not be moved. Your case is still growing.';
// o: { atHome, read, why, journey, walkArrives, roster }
function haven(o) {
  const st = { calls: [], inside: false, atHome: !!o.atHome };
  const blockWhy = () => (o.why === HOME_WHY ? (st.inside ? '' : HOME_WHY) : o.why);
  const G = {
    state: { scholar: { day: 130 }, journey: o.journey ? {} : null, village: { roster: [] } },
    data: {},
    log: [],
    status: () => ({ rosterCount: o.roster || 28 }),
    over: false,
    inCombat: () => false,
    pantryReserveStatus: () => ({ warning: false, kcal: 50000, remaining: 3 }),
    tablePreview: () => ({ seat: 'lesser', doors: ['Beloved'], ready: !blockWhy(), why: blockWhy() || '', read: o.read, losses: 0, overtime: 0 }),
    havenGatherings: () => { const tp = G.tablePreview(); return [{ id: 'table:seat', ok: tp.ready, why: tp.why, sub: tp.read }]; },
    havenGatherDo: id => { st.calls.push('do:' + id); return { ok: false }; },
    journeyAtHome: () => st.atHome,
    journeyWalk: home => { st.calls.push('walk:' + home); if (o.walkArrives) { st.atHome = true; return { stop: 'home' }; } return { stop: 'nohome' }; },
    gardenDo: id => { st.calls.push('garden:' + id); if (id === 'inside' && st.atHome) { st.inside = true; return true; } return false; },
  };
  return { G, st };
}
function run(o, env) {
  return withEnv('PL_NOSEATHOME', env, () => withEnv('TABLE_SIT_RULE', null, () => {
    const h = haven(o);
    const P = PL.field.surface(h.G);
    if (typeof P.reserve !== 'function') P.reserve = () => h.G.pantryReserveStatus();
    if (typeof P.over !== 'function') P.over = () => false;
    const ctx = {};
    PL.table.standingRows(P, ctx);
    return { calls: h.st.calls, ctx };
  }));
}
const sat = r => r.calls.includes('do:table:seat');

const a = run({ atHome: true, read: HEAR, why: HOME_WHY });
ok('at Haven, outside the hall, the row would hear you out: goes in by the hall\'s way back in, then takes the seat',
  a.calls.indexOf('garden:inside') >= 0 && a.calls.indexOf('garden:inside') < a.calls.indexOf('do:table:seat') && a.ctx.plTableHome === 1 && a.ctx.plTableHomeIn === 1, JSON.stringify(a.calls));
const b = run({ atHome: false, read: HEAR, why: HOME_WHY, walkArrives: true });
ok('away, no walk under way: heads home, goes in, takes the seat',
  b.calls.includes('walk:true') && b.calls.includes('garden:inside') && sat(b) && b.ctx.plTableHomeWalk === 1, JSON.stringify(b.calls));
const c = run({ atHome: true, read: WAIT, why: HOME_WHY });
ok('the real rule would wait (not moved, still growing, nothing presses): no going in, no seat',
  !c.calls.includes('garden:inside') && !sat(c) && !c.ctx.plTableHome, JSON.stringify(c.calls));
const d = run({ atHome: true, read: HEAR, why: 'Finish the current encounter before taking your seat.' });
ok('another block (an encounter): no going in, no seat', !d.calls.includes('garden:inside') && !sat(d) && !d.ctx.plTableHome, JSON.stringify(d.calls));
const d2 = run({ atHome: true, read: HEAR, why: 'Finish the current encounter before taking your seat.', roster: 3 });
ok('another block on the last chance (3 left): the last chance does not send the bot home for a block a walk cannot clear', !d2.calls.includes('garden:inside') && !d2.ctx.plTableHome, JSON.stringify(d2.calls));
const e = run({ atHome: false, read: HEAR, why: HOME_WHY, journey: true });
ok('a walk already under way is not restarted', !e.calls.some(x => /^walk:/.test(x)) && !sat(e), JSON.stringify(e.calls));
const f = run({ atHome: false, read: HEAR, why: HOME_WHY, walkArrives: false });
ok('no way home: the walk is tried and counted, and the blocked seat is not pressed',
  f.calls.includes('walk:true') && f.ctx.plNoWayHome === 1 && !sat(f), JSON.stringify(f.calls));
const g = run({ atHome: true, read: HEAR, why: HOME_WHY }, '1');
ok('control PL_NOSEATHOME=1: the old bot never goes in, and the seat is never taken', !g.calls.includes('garden:inside') && !sat(g), JSON.stringify(g.calls));
const h = run({ atHome: true, read: HEAR, why: '' });
ok('already in the hall (row ready): it sits as before, with no walk', sat(h) && !h.calls.includes('garden:inside') && !h.ctx.plTableHome, JSON.stringify(h.calls));
console.log(`seat-home: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
