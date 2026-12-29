#!/usr/bin/env node
// test-playloop-seat-home.js: when the seat row says "Return to Haven to take
// your seat" and the sit rule would sit, the play loop goes in by its own
// routes and takes the seat. At Haven it uses the hall's way back in (gardenDo
// 'inside'). Away with no walk under way it uses "Head home" (journeyWalk(true)).
// Seed 63132 (knowing evidence 2026-12-29) never sat because nothing did this.
// The cases with no reason to go in leave the evening as it was:
// - the rule would wait,
// - the block is something else,
// - a walk is already under way.
// PL_NOSEATHOME=1 is the old bot (the control). The stub Haven is a fixture;
// standingRows is the policy's own function.
// Usage: node scripts/test-playloop-seat-home.js
'use strict';
const path = require('path');
const PL = require(path.join(path.resolve(__dirname, '..'), 'scripts', 'policies', 'playloop.js'));
let pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; process.stdout.write('ok - ' + name + '\n'); }
  else { fail++; process.stdout.write('FAIL - ' + name + (extra ? ' :: ' + extra : '') + '\n'); }
}
function withEnv(k, v, fn) { const was = process.env[k]; if (v == null) delete process.env[k]; else process.env[k] = v; try { return fn(); } finally { if (was == null) delete process.env[k]; else process.env[k] = was; } }
const HOME_WHY = 'Return to Haven to take your seat.';
// o: { atHome, judge, why, journey, walkArrives }
function haven(o) {
  const st = { calls: [], inside: false, atHome: !!o.atHome };
  const blocked = () => !st.inside;
  const P = {
    st: () => ({ scholar: { day: 130, insideHaven: st.inside }, journey: o.journey ? {} : null }),
    over: () => false, inCombat: () => false,
    status: () => ({ rosterCount: 28 }), reserve: () => ({ warning: false, kcal: 50000, remaining: 3 }),
    tableJudge: () => { st.calls.push('judge'); return !!o.judge; },
    journeyAtHome: () => st.atHome,
    journeyWalk: (home) => { st.calls.push('walk:' + home); if (o.walkArrives) { st.atHome = true; return { stop: 'home' }; } return { stop: 'nohome' }; },
    gardenDo: (id) => { st.calls.push('garden:' + id); if (id === 'inside' && st.atHome) { st.inside = true; return true; } return false; },
    havenGatherings: () => [{ id: 'table:seat', ok: o.why === HOME_WHY ? !blocked() : false, why: o.why === HOME_WHY ? (blocked() ? HOME_WHY : '') : o.why, sub: 'A lesser seat today. Today the table would hear you out.' }],
    havenGatherDo: (id) => { st.calls.push('do:' + id); return { ok: false }; },
  };
  return { P, st };
}
function run(o, env) {
  return withEnv('PL_NOSEATHOME', env, () => { const h = haven(o); const ctx = {}; PL.table.standingRows(h.P, ctx); return { calls: h.st.calls, ctx, inside: h.st.inside }; });
}
const sat = r => r.calls.includes('do:table:seat');

const a = run({ atHome: true, judge: true, why: HOME_WHY });
ok('at Haven, outside the hall: goes in by the hall\'s way back in, then takes the seat',
  a.calls.indexOf('garden:inside') >= 0 && a.calls.indexOf('garden:inside') < a.calls.indexOf('do:table:seat') && a.ctx.plTableHome === 1 && a.ctx.plTableHomeIn === 1, JSON.stringify(a.calls));
const b = run({ atHome: false, judge: true, why: HOME_WHY, walkArrives: true });
ok('away, no walk under way: heads home, goes in, takes the seat',
  b.calls.includes('walk:true') && b.calls.includes('garden:inside') && sat(b) && b.ctx.plTableHomeWalk === 1, JSON.stringify(b.calls));
const c = run({ atHome: true, judge: false, why: HOME_WHY });
ok('the sit rule would wait: the bot does not go in for the seat', !c.calls.includes('garden:inside') && !sat(c) && !c.ctx.plTableHome, JSON.stringify(c.calls));
const d = run({ atHome: true, judge: true, why: 'Finish the current encounter before taking your seat.' });
ok('another block (an encounter): no going in, no seat', !d.calls.includes('garden:inside') && !sat(d) && !d.ctx.plTableHome, JSON.stringify(d.calls));
const e = run({ atHome: false, judge: true, why: HOME_WHY, journey: true });
ok('a walk already under way is not restarted', !e.calls.some(x => /^walk:/.test(x)) && !sat(e), JSON.stringify(e.calls));
const f = run({ atHome: false, judge: true, why: HOME_WHY, walkArrives: false });
ok('no way home: the walk is tried, counted, and the seat is not pressed blocked', f.calls.includes('walk:true') && f.ctx.plNoWayHome === 1 && !sat(f), JSON.stringify(f.calls));
const g = run({ atHome: true, judge: true, why: HOME_WHY }, '1');
ok('control PL_NOSEATHOME=1: the old bot never goes in, and the seat is never taken', !g.calls.includes('garden:inside') && !sat(g), JSON.stringify(g.calls));
console.log(`seat-home: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
