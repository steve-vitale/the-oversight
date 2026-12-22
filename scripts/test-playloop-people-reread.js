#!/usr/bin/env node
// test-playloop-people-reread.js: the play loop reads each person's card
// rows again after a press, as the screen redraws (w13's r4 audit: two
// people share a story; confronting A spends it, B's Confront row is gone,
// and the old bot pressed it anyway: 112 no-change presses a player could not
// make). PL_PEOPLE_STALE=1 is the old bot (the control). Stub card; the
// policy function is the real one.
// Usage: node scripts/test-playloop-people-reread.js
'use strict';
const path = require('path');
const PL = require(path.join(path.resolve(__dirname, '..'), 'scripts', 'policies', 'playloop.js'));
let pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; process.stdout.write('ok - ' + name + '\n'); }
  else { fail++; process.stdout.write('FAIL - ' + name + (extra ? ' :: ' + extra : '') + '\n'); }
}
function withEnv(k, v, fn) { const was = process.env[k]; if (v == null) delete process.env[k]; else process.env[k] = v; try { return fn(); } finally { if (was == null) delete process.env[k]; else process.env[k] = was; } }
// Two people who both know one story: either may be confronted until one is.
function card() {
  const st = { story: true, presses: [] };
  const row = vid => ({ vid, acts: [{ id: 'talk', ok: true }].concat(st.story ? [{ id: 'confront', ok: true }] : []) });
  const P = {
    st: () => ({ scholar: { day: 9 }, village: { needs: {} } }),
    havenPeople: () => [row('a'), row('b')],
    havenPersonDo: (vid, id) => {
      st.presses.push(vid + ':' + id);
      if (id === 'confront') { if (!st.story) return { ok: false, why: 'not now' }; st.story = false; return { ok: true }; }
      return { ok: id === 'talk' };
    },
    havenTalkState: () => null,
  };
  return { P, st };
}
const run = (env) => withEnv('PL_PEOPLE_STALE', env, () => { const c = card(); const ctx = {}; PL.sense.people(c.P, ctx, 10); return { presses: c.st.presses, ctx }; });
const n = run(null);
ok('A is confronted; B, whose row is gone, is talked to instead', n.presses.join(',') === 'a:confront,b:talk' && n.ctx.plPersonReread >= 1, JSON.stringify(n));
const o = run('1');
ok('control PL_PEOPLE_STALE=1: B\'s vanished Confront row is pressed (the no-change press)', o.presses.join(',') === 'a:confront,b:confront', JSON.stringify(o));
console.log(`${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
